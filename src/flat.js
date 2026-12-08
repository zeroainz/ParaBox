// The flat lid prints with its entire inside face on the bed. Raise only
// the rear bearings of the matching base. Front latch axes stay unchanged.
const isFlat=p=>p.lidStyle==='flat',hingeRise=p=>isFlat(p)?3.6:0;
const innerDepth=p=>isFlat(p)?0:p.t;
const lidSkin=p=>isFlat(p)?(p.flatRoof??4)+(docked(p)?9:0):p.t+(p.roof??2.4)+roofPad(p);
const lidSurface=p=>p.h+2.4+lidSkin(p)+(docked(p)&&!isFlat(p)?dockLid:0);
// Heights refer to the free printed TPU section. The 2 mm groove and
// the rigid mating faces stay put. The classic bead enters by 0.9 mm.
const sealRanges={classicSeal:[1.2,1.5],flatSealHeight:[2.05,2.3]};
const sealKey=p=>isFlat(p)?'flatSealHeight':'classicSeal';
const sealHeight=p=>p[sealKey(p)]??modules[sealKey(p)];
const sealOverlap=p=>sealHeight(p)-(isFlat(p)?2:1.1);
function raisedBase(original,p){
 const b=solid(original.name,0),rim=p.h+2.4,cy=p.w/2+7.86,dz=hingeRise(p);
 const lift=v=>add(v,[0,0,dz]),shift=g=>g[0]==='L'?g:[g[0],lift(g[1]),...g.slice(2)];
 const changes=new Map(),skip=new Set(),moved=new Set();
 const samePoint=(v,w)=>norm(sub(v,w))<1e-6;
 for(const f of original.faces){
  if(f.g[0]!=='Y'||Math.abs(f.g[1][1]-cy)>1e-6||Math.abs(f.g[1][2]-rim)>1e-6)continue;
  if(f.g[4]<2){for(const o of f.loops[0])moved.add(o.e);continue}
  if(Math.abs(f.g[4]-3.4)>1e-6)continue;
  skip.add(f);
  // One end has a further 45 degree arc down to the original buttress.
  const arcs=f.loops[0].filter(o=>o.e.g[0]==='C').sort((a,c)=>samples(c).length-samples(a).length);
  const [inside,outside,split]=arcs.map(o=>start(o)[0]);
  const at=(x,y,h)=>[x,cy+y,rim+h],on=(v,x)=>[x,v[1],v[2]];
  const arc=(x,i,height)=>at(x,3.4*Math.cos(i*Math.PI/36),height+3.4*Math.sin(i*Math.PI/36));
  const arch=x=>[at(x,-3.4,0),...sequence(37,i=>arc(x,36-i,dz)),at(x,3.4,0)];
  const tail=x=>sequence(10,i=>arc(x,-i,0));
  for(const [i,chain] of [[0,arch(inside).concat(tail(inside).slice(1))],[1,arch(outside)],[2,tail(split)]]){
   const o=arcs[i];changes.set(o.e,samePoint(o.e.a,chain[0])?chain:chain.reverse());
  }
  function strip(path,x,splitLast){
   for(let i=1;i<path.length;i++){
    const a=path[i-1],c=path[i],v=[a,c];
    if(splitLast&&i===path.length-1)v.push(on(c,split));
    v.push(on(c,x),on(a,x));
    plane(b,v,[0,a[1]-cy,Math.max(0,a[2]-rim-dz)+Math.min(0,a[2]-rim)]);
   }
  }
  strip(arch(inside),outside,true);strip(tail(inside),split,false);
 }
 if(skip.size!==2*p.m)throw Error(tr('geometry'));
 for(const f of original.faces){
  if(skip.has(f))continue;
  const loops=f.loops.map(loop=>loop.flatMap(o=>{
   if(changes.has(o.e)){
    const path=changes.get(o.e).slice();if(o.rev)path.reverse();
    return path.slice(1).map((v,i)=>b.edge(path[i],v,['L'],1,false));
   }
   const {a,b:c,g,s}=o.e;
   return [moved.has(o.e)?b.edge(lift(a),lift(c),shift(g),s,o.rev):b.edge(a,c,g,s,o.rev)];
  }));
  b.faces.push({...f,g:f.g[0]==='Y'&&moved.has(f.loops[0][0].e)?shift(f.g):f.g,loops});
 }
 b.verify();return b;
}
// A flexible lip reaches the smooth lid without a protruding bead on its
// print face. The narrow crown has room to deflect within the 1.8 mm groove.
function flatSeal(p){
 const b=solid('Flat lid gasket',2),z=p.h+2.4;
 const loop=(d,h)=>rounded(0,0,p.l/2+d,p.w/2+d,z+h,5+d,16);
 const outer=loop(2.93,-2),inner=loop(1.33,-2),a=loop(2.93,-.65),c=loop(1.33,-.65);
 const tip=sealHeight(p)-2,u=loop(2.43,tip),v=loop(1.83,tip);
 sleeve(b,outer,a);sleeve(b,a,u);band(b,u,v,Z);
 sleeve(b,v,c);sleeve(b,c,inner);band(b,outer,inner,neg(Z));
 b.verify();return b;
}
function flatLid(p){
 const b=solid('Flat lid',1),z=p.h+2.4,H=lidSkin(p),a=p.l/2+3.7,c=p.w/2+3.7;
 const outline=rounded(0,0,a,c,z,8.7,12),bottom=[],top=[];
 b.printFrame=[X,Y,Z];
 const up=(v,h=H)=>add(v,[0,0,h]);
 function wall(v,w){
  // The latch rolls inside the outer edge of the thick deck. Recess the
  // front wall between the cheeks while keeping a full-width sealing land.
  if(H>4&&v[1]<0&&Math.abs(w[0]-v[0]-23.6)<1e-6){
   const L=add(v,[.06,0,0]),R=add(w,[-.06,0,0]);
   const rise=Math.min(3,(H-3)*.98),inset=rise*.65;
   const profile=q=>[up(q,3),add(up(q,3+rise),[0,inset,0]),add(up(q),[0,inset,0]),up(q)];
   const a=profile(L),c=profile(R);
   bottom.push(v,L,R);top.push(up(v),a[3],a[2],c[2],c[3]);
   plane(b,[v,L,a[0],a[3],up(v)]);plane(b,[R,w,up(w),c[3],c[0]]);
   plane(b,[L,R,c[0],a[0]]);plane(b,a,X);plane(b,c,neg(X));
   for(let i=0;i<2;i++)plane(b,[a[i],c[i],c[i+1],a[i+1]]);
   return;
  }
  bottom.push(v);top.push(up(v));plane(b,[v,w,up(w),up(v)]);
 }
 function ear(x,half,side,pilot){
  const rear=side===1,axis=rear?7.86:6.76,height=rear?hingeRise(p):8;
  const high=rear?Math.max(7.2,H):Math.max(11.8,H);
  const A=x+side*half,B=x-side*half;
  const pt=(u,d,h)=>[u,side*(p.w/2+d),z+h];
  // Extrude the whole bearing cheek so its transverse hole never crosses
  // a face seam, even when the thicker stack deck reaches above the axis.
  const profile=rear?[[3.7,0],[9.25,0],[11.26,2.01],[11.26,high-1.8],[9.46,high],[3.7,high],[3.7,H]]
   :[[3.7,0],[8.7,0],[11.26,2.56],[11.26,10.3],[9.76,high],[3.7,high],[3.7,H]];
  if(high===H)profile.pop();
  const [v,w]=[A,B].map(u=>profile.map(([d,h])=>pt(u,d,h)));
  const left=plane(b,v,mul(X,side)),right=plane(b,w,mul(X,-side));
  boreHole(b,left,right,pt(A,axis,height),mul(X,-side),Z,2*half,screwBore(p)||(pilot?2.85:3.4),!!screwSize(p));
  for(let i=1;i<v.length-1;i++)plane(b,[v[i],w[i],w[i+1],v[i+1]]);
  bottom.push(v[0],v[1],w[1]);top.push(v.at(-1));
  return w[0];
 }
 for(let i=0;i<outline.length;i++){
  let v=outline[i],w=outline[(i+1)%outline.length];
  if(Math.abs(v[1]-w[1])<1e-7&&Math.abs(v[0]-w[0])>1){
   const side=Math.sign(v[1]),tabs=side>0?hingeCenters(p).map(x=>[x,8.5])
    :clipCenters(p).flatMap(x=>[[x-13.4,1.6,!p.pins&&x>=0],[x+13.4,1.6,!p.pins&&x<0]]);
   for(const [x,half,pilot] of tabs.sort((r,s)=>side*(s[0]-r[0]))){
    wall(v,[x+side*half,v[1],z]);v=ear(x,half,side,pilot);
   }
  }
  wall(v,w);
 }
 plane(b,bottom,neg(Z));const deck=plane(b,top,Z);deck.id='flatDeck';
 if(!docked(p))flatRibs(b,deck,p);
 b.verify();return b;
}
function flatRibs(b,deck,p){
 const h=lidSurface(p),n=Math.max(1,Math.round(p.l/48)),span=p.w/2-6;
 for(const x of sequence(n,i=>(i+.5-n/2)*p.l/n)){
  if(p.mount==='top'&&Math.abs(x)>p.l/2-19)continue;
  const lo=rounded(x,0,2.2,span,h,2,4),hi=rounded(x,0,1.5,span-.7,h+2.4,1.3,4);
  cutLoop(b,deck,lo);sleeve(b,lo,hi);plane(b,hi,Z);
 }
}
function flatHandleTabs(b,p,g){
 const deck=b.faces.find(f=>f.id==='flatDeck'),z=lidSurface(p);
 for(const sign of [-1,1]){
  const x=sign*g.base,h=-g.depth+4.7,w=p.lug;
  const a=rectAt(x,0,z,4,w),c=rectAt(x,0,z+h-1.2,4,w),d=rectAt(x,0,z+h,4,w-1.2);
  cutLoop(b,deck,a);const faces=sleeve(b,a,c);sleeve(b,c,d);plane(b,d,Z);
  const side=faces.find(f=>dot(f.g[2],mul(X,sign))>.999);
  boreHole(b,side,null,[x+sign*4,0,z-g.depth],mul(X,-sign),Z,5.25,p.pilot,!!screwSize(p));
 }
 b.verify();
}
