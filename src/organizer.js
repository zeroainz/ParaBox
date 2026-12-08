// Each cell has its own planar patch, so a large array never needs
// intersecting triangulation bridges. The shared edges are also used in STEP.
function patchGrid(body,face,xs,ys,z,visit,bevel=0){
 const n=mul(face.g[2],face.s),X=xs.at(-1),Y=ys.at(-1);
 const outline=[...xs.slice(0,-1).map(x=>[x,ys[0],z]),...ys.slice(0,-1).map(y=>[X,y,z]),
  ...xs.slice(1).reverse().map(x=>[x,Y,z]),...ys.slice(1).reverse().map(y=>[xs[0],y,z])];
 // Clip only the four corners of the complete patch. The matching
 // corner tiles share the same diagonal edges with the surrounding face.
 const clip=poly=>!bevel?poly:poly.flatMap((q,i)=>{
  if(![xs[0],X].includes(q[0])||![ys[0],Y].includes(q[1]))return [q];
  return [-1,1].map(k=>add(q,mul(unit(sub(poly[(i+k+poly.length)%poly.length],q)),bevel)));
 });
 cutLoop(body,face,clip(outline));
 for(let j=1;j<ys.length;j++)for(let i=1;i<xs.length;i++){
  const x=xs[i-1],y=ys[j-1],u=xs[i],v=ys[j];
  visit(plane(body,clip([[x,y,z],[u,y,z],[u,v,z],[x,v,z]]),n),i-1,j-1);
 }
}
function rounded(x,y,a,b,z,r,steps=8){
 const v=[];
 for(let k=0;k<4;k++){
  const cx=x+([0,3].includes(k)?1:-1)*(a-r),cy=y+(k<2?1:-1)*(b-r);
  for(let i=0;i<=steps;i++){
   const t=(k+i/steps)*Math.PI/2;v.push([cx+r*Math.cos(t),cy+r*Math.sin(t),z]);
  }
 }
 return v;
}
const sequence=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const boxesOn=p=>p.dividers&&p.pattern==='bins';
function automaticPitch(p){
 // Only consider pitches that touch at least one cavity edge. Prefer
 // familiar mid-size cells if the area penalty stays within two percent.
 const L=p.l,W=p.w,choices=[];
 for(let x=1;x<=Math.min(100,Math.floor(L/20));x++)for(let y=1;y<=Math.min(Math.floor(100/x),Math.floor(W/20));y++){
  const s=Math.floor((Math.min(L/x,W/y,90)+1e-8)*100)/100;
  if(s<20)continue;
  const nx=Math.floor((L+1e-8)/s),ny=Math.floor((W+1e-8)/s);
  if(nx!==x||ny!==y)continue;
  choices.push({s,area:nx*ny*s*s});
 }
 if(!choices.length)throw Error(tr('binLimit'));
 const best=Math.max(...choices.map(v=>v.area));
 return choices.filter(v=>v.area>=best*.98).sort((a,b)=>Math.abs(a.s-45)-Math.abs(b.s-45)||b.area-a.area)[0].s;
}


function binPlan(p){
 if(!p.autoPitch)limits(p.binPitch,20,90,'binPitch');limits(p.binWall,1.2,3,'binWall');
 limits(p.binGap,.15,.65,'binGap');limits(p.drop,0,p.h-9.5,'drop');
 const margin=p.legacyInset&&!p.autoPitch?8:0,s=p.autoPitch?automaticPitch(p):p.binPitch,nx=Math.floor((p.l-margin+1e-8)/s),ny=Math.floor((p.w-margin+1e-8)/s);
 if(nx<1||ny<1||nx*ny>100)throw Error(tr('binLimit'));
 const floor=2.4,top=floor+p.h-p.drop;
 const all=sequence(nx*ny,i=>[i%nx,Math.floor(i/nx),1,1]);
 let bins=all;
 if(p.binLayout){
  let data;try{data=JSON.parse(p.binLayout)}catch{throw Error(tr('badConfig'))}
  layoutOwners(data,nx,ny,'binBounds');
  bins=data;
 }
 return {s,nx,ny,floor,top,all,bins,gap:p.binGap,L:p.l,W:p.w};
}
// One continuous V between adjacent pads. With 2.4 mm run and 3.6 mm
// rise, even the diagonal at a four-way junction rises faster than 1:1.
const padRun=2.4,padRise=3.6,binInset=.35;
function gridBase(base,g){
 const {s,nx,ny,floor:z,gap,L,W}=g;
 const f=base.faces.find(f=>f.id===11540);
 if(!f)throw Error(tr('geometry'));
 // Short tapered keys locate each pad. Interrupt the keys at crossings
 // to clear the rounded outer corners of any single or merged tray.
 const half=padRun-gap,long=s/2-5.6;
 function keyOn(face,axis,at,along,a,b,height,sign=0){
  const ring=(lo,hi,len,h)=>[[lo,-len],[hi,-len],[hi,len],[lo,len]].map(([u,v])=>
   axis?[along-v,at+u,z+h]:[at+u,along+v,z+h]);
  const d=height*padRun/padRise;
  const low=ring(a,b,long,0),high=ring(a+(sign<0?0:d),b-(sign>0?0:d),long-d,height);
  cutLoop(base,face,low);sleeve(base,low,high);plane(base,high,Z);
 }
 // Keep each guide on its own patch. The short outer stops are needed
 // only when there is space between the grid and the case wall.
 function strips(n,span){
  const end=n*s/2,spare=(span-n*s)/2,outer=Math.min(half,spare-2.4);
  const stops=spare>=1.5,edge=stops?end+outer+.08:end-4;
  const cuts=[-edge],items=[];
  if(stops){items.push({at:-end,outer,sign:-1});cuts.push(-end+2.6)}
  for(let i=0;i<n;i++){
   items.push({center:(i+.5-n/2)*s});
   if(i===n-1)break;
   const at=(i+1-n/2)*s;
   cuts.push(at-2.6,at+2.6);items.push({at,sign:0});
  }
  if(stops){cuts.push(end-2.6);items.push({at:end,outer,sign:1})}
  cuts.push(edge);return {items,cuts,stops};
 }
 const xs=strips(nx,L),ys=strips(ny,W);
 if(xs.items.length===1&&ys.items.length===1)return;
 patchGrid(base,f,xs.cuts,ys.cuts,z,(tile,i,j)=>{
  const u=xs.items[i],v=ys.items[j];
  if((u.at===undefined)===(v.at===undefined))return;
  const axis=u.at===undefined?1:0,{at,sign,outer}=axis?v:u,along=(axis?u:v).center;
  const height=sign?Math.min(2.1,(outer+half-.55)*padRise/padRun):2.1;
  keyOn(tile,axis,at,along,sign<0?-outer:-half,sign>0?outer:half,height,sign);
 },xs.stops&&ys.stops?1.55:0);
 base.verify();
}
function binVariant(g,r){
 const size=r[2]+'x'+r[3];
 if(!r[4])return size;
 // Group translated copies, but never mix mirrored shapes with the same bounds.
 const masks=[...new Set(g.bins.filter(q=>q[4]).map(q=>q[2]+'x'+q[3]+'-'+q[4]))].sort();
 const index=masks.indexOf(size+'-'+r[4]);
 return size+'-'+String.fromCharCode(65+index%26)+(index>=26?Math.floor(index/26)+1:'');
}
// Each selected cell supplies its own sloping underside. At an inside
// corner the diagonal pad joins the two exposed edges with a short bevel.
// The open upper edges form the exact wall path, including every pad seam.
function makeBin(p,g,rect,id){
 const [,,w,h]=rect,{s,nx,ny,floor,top}=g,t=p.binWall,z=floor+padRise;
 const body=solid('Bin '+w+'x'+h+' '+id,16);
 body.variant=binVariant(g,rect);body.cell=rect;
 const cells=regionCells(rect),occupied=new Set(cells.map(v=>cellKey(...v)));
 const has=(i,j)=>occupied.has(cellKey(i,j));
 for(const [i,j] of cells){
  const cx=(i+.5-nx/2)*s,cy=(j+.5-ny/2)*s;
  function pad(low){
   const ring=[],height=low?floor:z;
   for(let k=0;k<4;k++){
    const sx=k===0||k===3?1:-1,sy=k<2?1:-1;
    const ex=!has(i+sx,j),ey=!has(i,j+sy);
    const px=cx+sx*(s/2-(low?padRun:ex?binInset:0)),py=cy+sy*(s/2-(low?padRun:ey?binInset:0));
    if(ex&&ey){
     const r=low?5+binInset-padRun:5;
     for(let n=0;n<=8;n++){
      const theta=(k+n/8)*Math.PI/2;
      ring.push([px+r*(Math.cos(theta)-sx),py+r*(Math.sin(theta)-sy),height]);
     }
    }else if(!ex&&!ey&&!has(i+sx,j+sy)){
     const d=low ? .25:binInset,a=[px,py-sy*d,height],b=[px-sx*d,py,height];
     ring.push(...(k%2?[b,a]:[a,b]));
    }else ring.push([px,py,height]);
   }
   return ring;
  }
  const lo=pad(true),hi=pad(false);
  plane(body,lo,neg(Z));sleeve(body,lo,hi);
 }
 const edges=new Map();
 for(const e of body.edges.values())if(e.uses.length===1){
  const o=e.uses[0];edges.set(key(end(o)),start(o));
 }
 const side=[],first=edges.keys().next().value;
 let at=first;
 do{
  const point=edges.get(at);if(!point)throw Error(tr('geometry'));
  edges.delete(at);side.push(point);at=key(point);
 }while(at!==first);
 if(edges.size)throw Error(tr('shapeError'));
 // Intersect neighbouring offset lines. This preserves thickness even at
 // re-entrant corners and keeps each pair of corresponding edges parallel.
 const left=(a,b)=>unit(cross(Z,sub(b,a))),n=side.length;
 const offsets=side.map((v,i)=>{
  const a=left(side[(i+n-1)%n],v),b=left(v,side[(i+1)%n]);
  return mul(add(a,b),1/(1+dot(a,b)));
 });
 const ring=(d,height)=>side.map((v,i)=>[v[0]+d*offsets[i][0],v[1]+d*offsets[i][1],height]);
 const fillet=Math.min(2,4.8-t),bed=ring(t+fillet,z+t);
 const levels=[side,ring(0,top-.35),ring(.35,top),ring(t-.35,top),ring(t,top-.35),ring(t,z+t+fillet),bed];
 for(let k=1;k<levels.length;k++)sleeve(body,levels[k-1],levels[k]);
 plane(body,bed,Z);
 body.verify();return body;
}

function organizer(p,base){
 if(!boxesOn(p))return dividers(p,base);
 const g=binPlan(p);gridBase(base,g);
 return g.bins.map((r,i)=>makeBin(p,g,r,i+1));
}

const organizerAdvice=p=>boxesOn(p)?'binShape':p.panelLayout&&p.panelLayout!=='[]'?'framePrint':'installPanels';
