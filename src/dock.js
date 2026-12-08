// Micro 50. All positions are relative to the centre of a 50 mm cell.
// The mating lid is Z=0. The foot plate and spring share a mounting plane.
const docked=p=>p.stack==='dock',dockBase=5.4,dockLid=4.2,standOff=5.1,travel=6;
const footX=13.9,footY=8.52,rootX=4.15,rootY=7.15,tabHalf=8.4;
const neckR=2.4,headR=4.2,footDrop=3.65,toothDrop=.85;
function releasePoint(v,kind,first,t){
 const slide=Math.min(1,Math.max(0,(t-10)/25)),rise=Math.max(0,t-35)*1.45;
 const flex=Math.min(1,t/10,Math.max(0,(45-t)/10));
 // End-loaded cantilever. Keep the two screw seats fixed during release.
 const u=Math.min(1,Math.max(0,(first+1-v[1])/27));
 const raise=kind===15?flex*5.7*u*u*(3-u)/2:0;
 return add(v,[0,-travel*slide,rise+raise]);
}
const seatStates=['none','mount','both','front','rear'];
const boltDefaults=n=>n===4?{bolt:4,bore:5.6,depth:4.8}:{bolt:3,bore:4,depth:4.6};
function fixingData(p){
 let v;
 try{v=JSON.parse(p.fixings||'[]')}catch{throw Error(tr('badConfig'))}
 if(!Array.isArray(v)||v.length>101)throw Error(tr('badConfig'));
 return v;
}
function hardwareFor(p){
 const cfg=fixingData(p)[0]||{};
 const spec=kind=>{
  const v=cfg[kind]||boltDefaults(3),large=v.bolt===4;
  if(![3,4].includes(v.bolt))throw Error(tr('badConfig'));
  limits(v.bore,2,kind==='foot'&&!large?5.4:6.6,'socketDia');
  limits(v.depth,4,6.5,'socketDepth');
  // Button heads, length measured under the head. Both parts leave
  // 3.6 mm inside a flush short insert. The spring has an open ledge.
  const wide=kind==='foot',grip=2.4,length=6;
  return {...v,wide,grip,length,engagement:length-grip,recess:standOff-grip,
   head:large?8.1:6.3,headHeight:large?2.3:1.9,pass:large?4.5:3.4,
   offsets:wide?[[0,-footY],[0,footY]]:[[-rootX,rootY],[rootX,rootY]]};
 };
 return {foot:spec('foot'),spring:spec('spring'),sites:cfg.sites??null};
}
function chosenSites(p,xs,ys,autoFeet,autoLocks){
 const hw=hardwareFor(p),points=[],holes=[],feet=[],locks=[];
 const addSite=(id,kind,col,row,x,y,auto)=>{
  const state=hw.sites===null?(auto?'mount':'none'):(Object.hasOwn(hw.sites,id)?hw.sites[id]:'none');
  if(!seatStates.includes(state))throw Error(tr('badConfig'));
  const spec=hw[kind];
  points.push({id,kind,col,row,x,y,state});
  if(state==='mount'){if(kind==='foot')feet.push([x,y]);else locks.push(x)}
  spec.offsets.forEach(([dx,dy],i)=>{
   if(['mount','both',i?'rear':'front'].includes(state))holes.push({x:x+dx,y:y+dy,spec,kind,id});
  });
 };
 xs.forEach((v,i)=>{
  ys.forEach((u,j)=>[-1,1].forEach((side,k)=>{
   const x=v+side*footX;
   addSite((k?'R':'F')+i+'.'+j,'foot',2*i+k,j,x,u,autoFeet.some(([a,b])=>a===x&&b===u));
  }));
  addSite('S'+i,'spring',i,0,v,ys[0],autoLocks.includes(v));
 });
 return {hw,points,holes,feet,locks};
}
// Keep the patches within the actual chamfered bottom of a one-cell case.
// At most one hole per planar tile, including the two transverse tab bores.
function drillSeats(b,f,z,{holes,xs,ys}){
 if(!holes.length)return;
 const xx=[xs[0]-17.34,...xs.flatMap((x,i)=>i?[x-25,x-9,x,x+9]:[x-9,x,x+9]),xs.at(-1)+17.34];
 const yy=[ys[0]-11.98,...ys.flatMap((y,i)=>i?[y-25,y]:[y]),ys.at(-1)+11.98];
 patchGrid(b,f,xx,yy,z,(face,i,j)=>{
  for(const {x,y,spec} of holes)if(x>xx[i]&&x<xx[i+1]&&y>yy[j]&&y<yy[j+1])
   blind(b,face,[z,z+spec.depth].map(h=>circleAt(x,y,h,spec.bore/2)));
 },1.15);
}

// Presets describe the footprint of the printed base including fixed ears.
// All receivers share one square pitch. The nominal cavity is stored in mm.
const stackAngle=100*Math.PI/180;
const pitchXY=50,earSize={l:8.52,w:22.52};
const spanFor=(k,n)=>Number((n*pitchXY-earSize[k]).toFixed(2));
const cells=(p,k)=>Math.round((p[k]+earSize[k])/pitchXY);
const outerXY=p=>['l','w'].map(k=>cells(p,k)*pitchXY);
const spans=k=>Array.from({length:10},(_,i)=>spanFor(k,i+1));
const depths=Array.from({length:20},(_,i)=>10*(i+1));
const stock={l:spans('l'),w:spans('w'),h:depths,t:depths};
const nearest=(values,x)=>values.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a);
const stockSize=p=>Object.entries(stock).every(([k,v])=>v.includes(p[k]));
const start250=p=>standardCase({...p,stack:'dock',l:spanFor('l',5),w:spanFor('w',5),mount:'none',tilt:0,pitch:0,axisHeight:0,mateCols:2,mateRows:2,reverse:false,fixings:'[]'});
const dockAxes=p=>({xs:tracks(cells(p,'l')),ys:tracks(cells(p,'w'))});
function standardCase(p){
 const q={...p};
 for(const [k,v] of Object.entries(stock))q[k]=nearest(v,p[k]);
 if(q.mount==='top')q.mount='none';
 if(cells(q,'l')<=2){if(q.n!==1)q.clipAt='';if(q.m!==1)q.hingeAt='';q.n=q.m=1;if(q.mount==='front')q.mount='none'}
 q.mateCols=Math.min(cells(q,'l'),q.mateCols||2);
 if(q.reverse||q.mateRows>=cells(q,'w'))q.mateRows=0;
 return q;
}
// Spread complete groups across the supporting lid, including any spare
// columns between cases. A single smaller case stays on a whole station.
function columnStarts(total,n){
 const count=Math.floor(total/n);
 return sequence(count,i=>count===1?Math.floor((total-n)/2):Math.round(i*(total-n)/(count-1)));
}

function dockPlan(p){
 if(p.mount==='top'||!stockSize(p))throw Error(tr('dockLimit'));
 limits(p.keyFit,.15,.5,'keyFit');
 const {xs,ys}=dockAxes(p);
 const first=ys[0],last=ys.at(-1);
 if(!Number.isInteger(p.mateCols)||p.mateCols<1||p.mateCols>10)throw Error(tr('badConfig'));
 const n=Math.min(xs.length,p.mateCols),groups=p.reverse&&p.mixed?columnStarts(xs.length,n).map(i=>xs.slice(i,i+n)):[xs];
 const locks=groups.map(v=>v[Math.floor((v.length-1)/2)]);
 const feet=groups.flatMap(v=>[v[0]-footX,v.at(-1)+footX]).flatMap(x=>[...new Set([first,last])].map(y=>[x,y]));
 return {xs,ys,first,last,...chosenSites(p,xs,ys,feet,locks),step:lidSurface(p)+floorDelta(p)+dockBase+standOff};
}
// Check each supporting lid separately when one case spans several lids.
function stackWarning(p){
 const {mates,offsets,depths}=dockPair(p),g=dockPlan(p);
 for(const [i,mate] of mates.entries()){
  const m=dockPlan(mate),lower=p.reverse?m:g,upper=p.reverse?g:m,dx=offsets[i]*(p.reverse?-1:1);
  const feet=upper.feet.filter(([x,y])=>lower.xs.some(u=>Math.abs(Math.abs(x+dx-u)-footX)<1e-6)&&lower.ys.includes(y+depths[i]));
  const locks=upper.locks.filter(x=>lower.xs.includes(x+dx));
  if(fixingWarning({feet,locks,ys:lower.ys.length<upper.ys.length?lower.ys:upper.ys}))return tr('weakLayout');
 }
 return '';
}
// Extend the original end skin, including the circular corners and ribs.
// Reuse its oriented boundary for the sides and copy the analytic curves.
function extendSkin(b,id,dz){
 const f=b.faces.find(v=>v.id===id),shift=v=>add(v,[0,0,dz]),loop=[];
 const side=(a,c)=>b.edge(a,c,['L'],1,false);
 for(const o of f.loops[0]){
  const e=o.e,a=start(o),c=end(o),A=shift(a),C=shift(c),g=e.g.slice();
  if(g[0]!=='L')g[1]=shift(g[1]);
  const top=rev=>b.edge(shift(e.a),shift(e.b),g,e.s,rev);
  loop.push(top(o.rev));
  const edges=[o,side(c,C),top(!o.rev),side(A,a)];
  const normal=unit(cross(sub(c,a),[0,0,dz]));
  const curved=g[0]==='C';
  if(!curved&&g[0]!=='L')throw Error(tr('geometry'));
  b.faces.push({id:'Skin '+b.faces.length,g:curved?['Y',g[1],Z,X,g[4]]:['P',a,normal,unit(sub(c,a))],
   s:curved?Math.sign(dot(normal,sub(a,g[1]))):1,loops:[edges]});
 }
 f.loops=[loop];f.g=[f.g[0],shift(f.g[1]),...f.g.slice(2)];b.verify();return f;
}
const circleAt=(x,y,z,r)=>sequence(24,i=>[x+r*Math.cos(i*Math.PI/12),y+r*Math.sin(i*Math.PI/12),z]);
const rectAt=(x,y,z,a,b)=>ring(a,b,z).map(v=>add(v,[x,y,0]));
function blind(b,f,rings){
 const n=mul(f.g[2],f.s),loops=rings.map(r=>orient(r,n));
 cutLoop(b,f,rings[0]);
 for(let i=1;i<loops.length;i++)sleeve(b,loops[i-1],loops[i]);
 plane(b,loops.at(-1),n);
}
// The wide entry and the neck are joined by a short shoulder. Matching
// vertex angles at each depth keep the conical faces planar in STEP.
function seat(b,f,x,y,z,c){
 const entry=headR+c+.08,shoulder=-travel+entry;
 const arc=(cy,r,a)=>sequence(13,i=>[r*Math.cos(a+i*Math.PI/12),cy+r*Math.sin(a+i*Math.PI/12)]);
 const section=(d,r)=>[...arc(-travel,entry,Math.PI),[entry,shoulder],[r+c,shoulder],
  ...arc(0,r+c,0),[-r-c,shoulder],[-entry,shoulder]].map(([u,v])=>[x+u,y+v,z-d]);
 blind(b,f,[section(0,neckR),section(1,neckR),section(2.8,headR),section(4.05,headR)]);
}
function stopSeat(b,f,x,y,z,c){
 blind(b,f,[0,1.35].map(d=>rectAt(x,y-9.525,z-d,tabHalf+c,1.075+c)));
}
function receivers(b,face,z,xs,ys,fit){
 const xx=[xs[0]-18.85,...xs.flatMap(x=>[x-9,x+9]),xs.at(-1)+18.85];
 const yy=[ys[0]-11.18,...ys.slice(1).map(y=>y-25),ys.at(-1)+5.2];
 patchGrid(b,face,xx,yy,z,(f,i,j)=>{
  // Between two cells the two outward wells share a tile.
  if(i%2)stopSeat(b,f,xs[(i-1)/2],ys[j],z,fit);
  else{
   if(i>0)seat(b,f,xs[i/2-1]+footX,ys[j],z,fit);
   if(i<2*xs.length)seat(b,f,xs[i/2]-footX,ys[j],z,fit);
  }
 },2.1);
}
function shoe(x,y,z,i,spec){
 const b=solid('Micro 50 foot '+i,14),top=z+standOff;
 const a=rounded(x,y,5.15,13.45,z,2,4),c=a.map(v=>add(v,[0,0,standOff]));
 const bottom=plane(b,a,neg(Z)),back=plane(b,c,Z);sleeve(b,orient(a,Z),orient(c,Z));
 const tiles=face=>{
  const rows=[];
  patchGrid(b,face,[x-4.6,x+4.6],[y-12.86,y-4.35,y+4.35,y+12.86],face.g[1][2],f=>rows.push(f),.85);
  return rows;
 };
 const frontTiles=tiles(bottom),backTiles=tiles(back);
 const rings=[[0,neckR],[-1.28,neckR],[-3.08,headR],[-3.5,headR],[-footDrop,headR-.15]]
  .map(([h,r])=>orient(circleAt(x,y,z+h,r),neg(Z)));
 cutLoop(b,frontTiles[1],rings[0]);
 for(let k=1;k<rings.length;k++)sleeve(b,rings[k-1],rings[k]);
 plane(b,rings.at(-1),neg(Z));
 for(const [,dy] of spec.offsets){
  const at=(h,r)=>circleAt(x,y+dy,h,r/2);
  const a=at(z,spec.head),c=at(z+spec.recess,spec.head),d=at(z+spec.recess,spec.pass),e=at(top,spec.pass);
  const row=dy<0?0:2;cutLoop(b,frontTiles[row],a);cutLoop(b,backTiles[row],e);sleeve(b,c,a);band(b,c,d,neg(Z));sleeve(b,e,d);
 }
 b.printFrame=[X,neg(Y),neg(Z)];b.verify();return b;
}
function spring(x,y,z,spec){
 const b=solid('Micro 50 release',15),ledge=standOff-spec.grip;
 // One continuous flat side on the bed. The tip is just a chamfered
 // strip. The only projection is the full-width locking tooth.
 const profile=[[-26,.65],[-25.7,.35],[-10.6,.35],[-10.6,-toothDrop],[-9.65,-toothDrop],[-8.45,.35],
  [2.8,.35],[2.8,ledge],[11.65,ledge],[11.65,standOff],[1,standOff],[1,2.1],[.4,1.5],[-25.7,1.5],[-26,1.2]];
 prism(b,profile.map(([u,v])=>[x-tabHalf,y+u,z+v]),[2*tabHalf,0,0]);
 const top=b.faces.find(f=>f.g[2][2]>.999&&Math.abs(f.g[1][2]-z-standOff)<1e-6);
 const bottom=b.faces.find(f=>f.g[2][2]<-.999&&Math.abs(f.g[1][2]-z-ledge)<1e-6);
 for(const [dx,dy] of spec.offsets)boreHole(b,top,bottom,[x+dx,y+dy,z+standOff],neg(Z),X,spec.grip,spec.pass);
 b.printFrame=[Y,Z,X];b.verify();return b;
}
function dockParts(p,base,lid){
 const g=dockPlan(p),z=-floorDelta(p)-dockBase-standOff,top=lidSurface(p);
 const lower=extendSkin(base,11340,-dockBase),upper=isFlat(p)?lid.faces.find(f=>f.id==='flatDeck'):extendSkin(lid,11661,dockLid);
 receivers(lid,upper,top,g.xs,g.ys,p.keyFit);
 drillSeats(base,lower,-floorDelta(p)-dockBase,g);
 base.verify();lid.verify();
 return [...g.feet.map(([x,y],i)=>shoe(x,y,z,i+1,g.hw.foot)),...g.locks.map(x=>spring(x,g.first,z,g.hw.spring))];
}

// Keep front edges on the same station. Load rear rows first.
function dockPair(p){
 const g=dockPlan(p),count=p.mixed?Math.min(p.mateCols,g.xs.length):g.xs.length;
 const rows=p.mixed&&!p.reverse&&p.mateRows?p.mateRows:g.ys.length;
 if(!Number.isInteger(rows)||rows<1||rows>g.ys.length)throw Error(tr('badConfig'));
 const l=spanFor('l',count),w=spanFor('w',rows);
 const mate=normalized({...p,l,w,n:p.mixed?(count<=2?1:2):p.n,m:p.mixed?(count<=2?1:2):p.m,
  ...(p.mixed?{clipAt:'',hingeAt:'',leftAt:'',rightAt:''}:{}),
  mount:p.mixed?'none':p.mount,dividers:false,mixed:false,reverse:false,mateRows:0});
 // Leave whole rows for the release tab and the sweep of the open lid.
 const gapRows=Math.max(1,Math.ceil((lidSkin(mate)+(isFlat(mate)?0:dockLid)-Math.cos(stackAngle)*rows*pitchXY+2)/pitchXY));
 const starts=columnStarts(g.xs.length,count),across=starts.length,deep=Math.floor((g.ys.length+gapRows)/(rows+gapRows));
 const copies=across*deep,axes=dockAxes(mate);
 const offsets=sequence(copies,i=>g.xs[starts[i%across]]-axes.xs[0]);
 const depths=sequence(copies,i=>g.ys[Math.floor(i/across)*(rows+gapRows)]-axes.ys[0]);
 const cfg=fixingData(p);
 const mates=offsets.map((_,i)=>({...mate,fixings:JSON.stringify([cfg[i+1]||{}])}));
 return {mate:mates[0],mates,copies,offsets,depths,across,deep,step:g.step};
}
