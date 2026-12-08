// All coordinates in mm. These faces go through the same STEP and STL paths
// as the original shells. No coincident or overlapping "helper" solids.
const tracks=n=>Array.from({length:n},(_,i)=>(i-(n-1)/2)*50);
function normalized(input){
 const p={...options,...modules,...input};
 if(!p.mixed)p.reverse=false;
 return p;
}
function validateDesign(p){
 if(!['classic','flat'].includes(p.lidStyle))throw Error(tr('badConfig'));
 if(!['off','dock'].includes(p.stack))throw Error(tr('retired'));
 if(docked(p)&&!stockSize(p))throw Error(tr('stockOnly'));
 validate(p);
}
function prism(b,poly,delta,omit=-1){
 const a=orient(poly,delta),z=a.map(v=>add(v,delta));
 plane(b,a.slice().reverse());plane(b,z);sleeve(b,a,z,omit);
}
function ring(x,y,z){return [[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]]}
function band(b,outer,inner,n){const f=plane(b,outer,n);cutLoop(b,f,inner);return f}
function splitAxis(span,count,text,thick){
 if(!Number.isInteger(count)||count<1||count>12)throw Error(tr('divisionLimit'));
 const weights=text.trim()?text.trim().split(/[\s,;]+/).map(Number):Array(count).fill(1);
 if(weights.length!==count||weights.some(v=>!Number.isFinite(v)||v<=0))throw Error(tr('ratioError'));
 const free=span-(count-1)*thick,sum=weights.reduce((x,y)=>x+y,0);
 const sizes=weights.map(x=>free*x/sum);
 if(sizes.some(v=>!Number.isFinite(v)||v<10))throw Error(tr('divisionLimit'));
 let at=-span/2;
 return {sizes,positions:sizes.slice(0,-1).map(v=>{at+=v+thick;return at-thick/2})};
}
function divisionPlan(p){
 if(!['grid','x','y'].includes(p.pattern))throw Error(tr('badConfig'));
 limits(p.plate,1,6,'plate');limits(p.slide,.1,.6,'slide');
 limits(p.drop,0,p.h-8,'drop');
 const x=p.pattern!=='y',y=p.pattern!=='x';
 const a=splitAxis(p.l,x?p.cols:1,x?p.splitX:'',p.plate);
 const b=splitAxis(p.w,y?p.rows:1,y?p.splitY:'',p.plate);
 if(!a.positions.length&&!b.positions.length)throw Error(tr('needPlate'));
 return {a,b,floor:2.4,height:p.h-p.drop};
}
// Twin ribs are part of the shell. The 1:1 ramp grows out of the vertical
// wall above the original 2 mm floor bevel. The top chamfer guides insertion.
function trackRib(body,wallFace,o,u,n,z0,z1){
 wallFace.trackAxis=u===X?0:1;
 const P=(x,d,z)=>add(o,add(mul(u,x),add(mul(n,d),[0,0,z])));
 const section=x=>[[0,z0],[3.4,z0+3.4],[3.4,z1-1.4],[2,z1],[0,z1]].map(([d,z])=>P(x,d,z));
 const A=section(-.85),B=section(.85);
 const a=orient(A,u),b=a.map(v=>B[A.indexOf(v)]);
 plane(body,a.slice().reverse());plane(body,b);
 for(let i=0;i<a.length;i++){
  const j=(i+1)%a.length,quad=[a[i],a[j],b[j],b[i]];
  if(quad.every(v=>Math.abs(dot(sub(v,o),n))<1e-6))cutLoop(body,wallFace,quad);
  else plane(body,quad);
 }
}
// Rectangles retain the original four numbers. Irregular regions append a
// row-major occupancy mask, starting at the front left of the bounding box.
const cellKey=(x,y)=>x+','+y;
function regionCells([x,y,w,h,mask]){
 const cells=[];
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(!mask||mask[j*w+i]==='1')cells.push([x+i,y+j]);
 return cells;
}
function cellRegion(cells){
 if(!cells.length)return null;
 const [x,u]=range(cells,0),[y,v]=range(cells,1),w=u-x+1,h=v-y+1;
 const bits=Array(w*h).fill('0');
 for(const [a,b] of cells)bits[(b-y)*w+a-x]='1';
 return bits.includes('0')?[x,y,w,h,bits.join('')]:[x,y,w,h];
}
// A printable region has a single simple outline. Reject holes, disconnected
// islands and diagonal self-contact before writing the layout or cutting guides.
function regionOutline(cells){
 const occupied=new Set(cells.map(c=>cellKey(...c))),edges=new Map();
 for(const [x,y] of cells){
  const vertices=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]];
  for(const [k,[dx,dy]] of [[0,-1],[1,0],[0,1],[-1,0]].entries()){
   if(occupied.has(cellKey(x+dx,y+dy)))continue;
   const key=cellKey(...vertices[k]);
   if(edges.has(key))return null;
   edges.set(key,vertices[(k+1)%4]);
  }
 }
 if(!edges.size)return null;
 const start=edges.keys().next().value,loop=[];
 let key=start;
 do{
  const v=edges.get(key);if(!v)return null;
  edges.delete(key);loop.push(v);key=cellKey(...v);
 }while(key!==start);
 return edges.size?null:loop;
}
function layoutOwners(data,nx,ny,error){
 if(!Array.isArray(data)||data.length>nx*ny)throw Error(tr(error));
 const ids=Array(nx*ny).fill(-1);
 data.forEach((r,id)=>{
  if(!Array.isArray(r)||![4,5].includes(r.length)||!r.slice(0,4).every(Number.isInteger))throw Error(tr(error));
  const [x,y,w,h,mask]=r;
  if(x<0||y<0||w<1||h<1||x+w>nx||y+h>ny)throw Error(tr(error));
  if(r.length===5&&(typeof mask!=='string'||mask.length!==w*h||/[^01]/.test(mask)))throw Error(tr(error));
  const cells=regionCells(r);
  if(mask&&(!regionOutline(cells)||cellRegion(cells).join()!==r.join()))throw Error(tr('shapeError'));
  for(const [a,b] of cells){
   const k=b*nx+a;if(ids[k]!==-1)throw Error(tr(error));ids[k]=id;
  }
 });
 return ids;
}


function panelRegions(p,g){
 const nx=g.a.sizes.length,ny=g.b.sizes.length;
 const all=sequence(nx*ny,i=>[i%nx,Math.floor(i/nx),1,1]);
 let merged=[];
 try{merged=JSON.parse(p.panelLayout||'[]')}catch{throw Error(tr('badConfig'))}
 const ids=layoutOwners(merged,nx,ny,'panelBounds'),regions=merged.slice();
 all.forEach((r,i)=>{if(ids[i]<0){ids[i]=regions.length;regions.push(r)}});
 const vx=(i,j)=>i>=0&&i<nx-1&&j>=0&&j<ny&&ids[j*nx+i]!==ids[j*nx+i+1];
 const hy=(i,j)=>i>=0&&i<nx&&j>=0&&j<ny-1&&ids[j*nx+i]!==ids[(j+1)*nx+i];
 const edges=(axis,span)=>[-span/2,...axis.positions,span/2];
 return {nx,ny,all,regions,vx,hy,xe:edges(g.a,p.l),ye:edges(g.b,p.w)};
}
function guidePair(p,base,g,axis,at,side){
 const u=axis?Y:X,v=axis?X:Y,n=mul(v,-side),span=axis?p.l:p.w,o=mul(v,side*span/2);
 const face=wallAt(base,n,o,add(add(o,mul(u,at)),[0,0,g.floor+6]));
 if(!face)throw Error(tr('geometry'));
 for(const sign of [-1,1])trackRib(base,face,add(o,mul(u,at+sign*(p.plate/2+p.slide+.85))),u,n,g.floor+2.2,g.floor+g.height-.3);
}
// Partial walls meet at integral T junctions. Each connected component
// drops in as a single open frame. Straight runs can still print flat.
function frames(p,base,g,r){
 const {nx,ny,vx,hy}=r,t=p.plate/2;
 const coords=(span,d)=>[-span/2+p.slide,...d.positions.flatMap(v=>[v-t,v+t]),span/2-p.slide];
 const xs=coords(p.l,g.a),ys=coords(p.w,g.b),tiles=new Set(),out=[];
 for(let j=0;j<2*ny-1;j++)for(let i=0;i<2*nx-1;i++){
  const x=i>>1,y=j>>1;
  const wall=i%2?(j%2?vx(x,y)||vx(x,y+1)||hy(x,y)||hy(x+1,y):vx(x,y)):j%2&&hy(x,y);
  if(wall)tiles.add(i+','+j);
 }
 g.a.positions.forEach((v,i)=>{if(vx(i,0))guidePair(p,base,g,0,v,-1);if(vx(i,ny-1))guidePair(p,base,g,0,v,1)});
 g.b.positions.forEach((v,j)=>{if(hy(0,j))guidePair(p,base,g,1,v,-1);if(hy(nx-1,j))guidePair(p,base,g,1,v,1)});
 const directions=[[0,-1],[1,0],[0,1],[-1,0]];
 while(tiles.size){
  const group=new Set([tiles.values().next().value]);
  for(const key of group){
   tiles.delete(key);const [i,j]=key.split(',').map(Number);
   for(const [a,b] of directions){const next=(i+a)+','+(j+b);if(tiles.has(next))group.add(next)}
  }
  const b=solid('Divider frame '+(out.length+1),17);b.variant=String(out.length+1);
  const cells=[...group].map(k=>k.split(',').map(Number));
  const vertex=(i,j,h)=>{
   const d=h===0?2.35:0;
   const edge=(list,k)=>list[k]+(k===0?d:k===list.length-1?-d:0);
   return [edge(xs,i),edge(ys,j),g.floor+h];
  };
  for(const [i,j] of cells){
   const loop=h=>[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([x,y])=>vertex(x,y,h));
   const lo=loop(0),mid=loop(2.35),hi=loop(g.height);
   plane(b,lo.slice().reverse(),neg(Z));plane(b,hi,Z);
   directions.forEach(([a,c],k)=>{
    if(group.has((i+a)+','+(j+c)))return;
    const n=(k+1)%4;
    plane(b,[lo[k],lo[n],mid[n],mid[k]]);
    plane(b,[mid[k],mid[n],hi[n],hi[k]]);
   });
  }
  if(cells.every(v=>v[0]===cells[0][0]))b.printFrame=[Y,Z,X];
  else if(cells.every(v=>v[1]===cells[0][1]))b.printFrame=[X,Z,neg(Y)];
  b.verify();out.push(b);
 }
 base.verify();return out;
}


function dividers(p,base){
 const g=divisionPlan(p),r=panelRegions(p,g);
 if(r.regions.length!==r.all.length)return frames(p,base,g,r);
 const {a,b,height:H}=g,out=[],gap=p.slide,T=p.plate,half=T/2+gap;
 for(const axis of [0,1]){
  const positions=(axis?b:a).positions,crossings=(axis?a:b).positions;
  const u=axis?Y:X,v=axis?X:Y,span=axis?p.l:p.w,end=span/2-gap,bevel=2.35;
  // Slot mouths face up on the first set and down on the second.
  const edge=(z,sign)=>crossings.flatMap(c=>{
   const mid=H/2+sign*gap/2;
   return [[c-half-.45,z],[c-half,z+sign*.45],[c-half,mid],[c+half,mid],[c+half,z+sign*.45],[c+half+.45,z]];
  });
  const outline=[[-end+bevel,0],...(axis?edge(0,1):[]),[end-bevel,0],[end,bevel],[end,H-.65],[end-.65,H],...(axis?[]:edge(H,-1).reverse()),[-end+.65,H],[-end,H-.65],[-end,bevel]];
  positions.forEach((at,i)=>{
   for(const side of [-1,1])guidePair(p,base,g,axis,at,side);
   const plate=solid((axis?'Row ':'Column ')+(i+1),9+axis);
   prism(plate,outline.map(([s,z])=>add(add(mul(u,at-T/2),mul(v,s)),[0,0,g.floor+z])),mul(u,T));
   plate.printFrame=[v,Z,cross(v,Z)];plate.verify();out.push(plate);
  });
 }
 base.verify();return out;
}
function build(input){
 const p=normalized(input);validateDesign(p);
 limits(p.wall,2,6,'wall');limits(p.floorSkin,2,8,'floorSkin');
 limits(p.roof,2,8,'roof');limits(p.flatRoof,3,7,'flatRoof');
 if(docked(p)&&p.floorSkin+basePad(p)+dockBase-Math.max(0,...dockPlan(p).holes.map(h=>h.spec.depth))<.99)throw Error(tr('thinFloor'));
 const parts=classicCase(shellSize(p));
 if(p.dividers){
  parts.push(...organizer(cavitySize(p),parts[0]));
 }
 if(docked(p)){
  const handle=parts.find(b=>b.kind===4);
  if(handle){
   const [lo,hi]=range(mesh(handle).flat(),2);
   if(lo < -floorDelta(p)-dockBase-standOff || hi > lidSurface(p)+standOff)throw Error(tr('handleClear'));
  }
  parts.push(...dockParts(p,parts[0],parts[1]));
 }

 return parts;
}
