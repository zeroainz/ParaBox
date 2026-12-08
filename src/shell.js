// Nominal docking sizes fix the outside interface. Free sizes fix the cavity.
// Short cavities still need the full exterior shoulder for the hinge
// and latch. Keep the seal and pin axes fixed relative to the rim.
const basePad=p=>docked(p)?Math.max(0,27-p.h):0;
const roofPad=p=>docked(p)&&!isFlat(p)?Math.max(0,20-p.t):0;
const floorDelta=p=>(p.floorSkin??2.4)-2.4+basePad(p);
const wallDelta=p=>(p.wall??2.4)-2.4;
const spanOffset=(p,d)=>({...p,l:p.l+2*d,w:p.w+2*d});
const shellSize=p=>docked(p)?p:spanOffset(p,wallDelta(p));
const cavitySize=p=>docked(p)?spanOffset(p,-wallDelta(p)):p;
const stockRib=w=>w<40?4.3:14.5+(w-70)*.2;
function stationsAt(text,count,span,fallback){
 if(!text)return fallback;
 const values=String(text).trim().split(/[\s;]+/).map((v,i)=>v==='*'?100*(fallback[i]/span+.5):Number(v.replace(',','.')));
 if(values.length!==count||values.some(v=>!(v>=0&&v<=100)))throw Error(tr('stationError'));
 return values.map(v=>(v/100-.5)*span);
}
function checkSpacing(v,end,gap,label){
 if(v.some((x,i)=>Math.abs(x)>end+1e-7||(i&&x-v[i-1]<gap-1e-7)))throw Error(tr(label)+' · '+tr('spacingError'));
 return v;
}
function hingeCenters(p){
 return checkSpacing(stationsAt(p.hingeAt,p.m,p.l,centers(p.l,p.m)),Math.max(0,p.l/2-21),32,'m');
}
function ribCenters(p,side){
 if(p.useRibs===false)return [];
 const left=side<0,n=(left?p.ribsL:p.ribsR)??2;
 if(!Number.isInteger(n)||n<0||n>32)throw Error(tr('stationError'));
 const v=Array.from({length:n},(_,i)=>p.w*((i+1)/(n+1)-.5));
 return checkSpacing(stationsAt(left?p.leftAt:p.rightAt,n,p.w,v),p.w/2-8,6,left?'ribsL':'ribsR');
}
function shiftedGeom(g,from,to){
 return g[0]==='L'?g:[g[0],add(g[1],sub(to,from)),...g.slice(2)];
}
// Rebuild shared edges once per matching pair, keeping analytic curves in STEP.
function copySurface(b,f,move){
 const loops=f.loops.map(loop=>loop.map(({e,rev})=>{
  const a=move(e.a,e),c=move(e.b,e);
  return b.edge(a,c,shiftedGeom(e.g,e.a,a),e.s,rev);
 }));
 const v=start(f.loops[0][0]);
 b.faces.push({...f,loops,g:shiftedGeom(f.g,v,start(loops[0][0]))});
}
function resizeCavity(source,p){
 const d=wallDelta(p);
 const lid=source.kind===1,pad=lid?roofPad(p):basePad(p);
 const delta=lid?(p.roof??2.4)-2.4:2.4-(p.floorSkin??2.4);
 if(!d&&!delta&&!pad)return source;
 // Walk from the floor to the sealing land. Only its inner loop moves.
 const rim=lid?11835:11524;
 const inner=new Set([source.faces.find(f=>f.id===(lid?11787:11540))]),edges=new Set();
 for(const f of inner){
  for(const o of f.loops.flat())edges.add(o.e);
  for(const g of source.faces)if(g.id!==rim&&!inner.has(g)&&g.loops.some(l=>l.some(o=>edges.has(o.e))))inner.add(g);
 }
 if(inner.size!==17)throw Error(tr('geometry'));
 const b=solid(source.name,source.kind);
 // Only vertical exterior surfaces span this cut. Translate the complete
 // foot chamfer and its radii, leaving the interior, seal and axes fixed.
 const move=([x,y,z],edge)=>{
  const skin=(lid?p.h+p.t+4.8-z:z)+pad;
  if(edges.has(edge))return [x-Math.sign(x)*d,y-Math.sign(y)*d,skin<4.6?z+(lid?-pad:pad):z];
  return [x,y,skin<4.6?z+delta:z];
 };
 for(const f of source.faces)copySurface(b,f,move);
 b.verify();return b;
}
// With zero ribs the complete side is a single extrusion of the corner
// section. Keep the two curved transitions into the foot chamfer.
function plainSide(b,f,limit){
 const o=f.loops[0].find(o=>Math.abs(start(o)[1]+limit)<1e-6&&Math.abs(end(o)[1]+limit)<1e-6);
 if(!o)throw Error(tr('geometry'));
 const a=start(o),c=end(o),shift=v=>[v[0],limit,v[2]],u=shift(a),v=shift(c);
 const {e,rev}=o;
 const loop=[b.edge(e.a,e.b,e.g,e.s,rev),b.edge(c,v,['L'],1,false),
  b.edge(shift(e.a),shift(e.b),shiftedGeom(e.g,e.a,shift(e.a)),e.s,!rev),b.edge(u,a,['L'],1,false)];
 b.faces.push({...f,loops:[loop]});
}
// Repeat the original 5 mm rib, including its curved foot and sloped shoulder.
// Re-close the outside rim and bed faces from the resulting boundary edges.
function sideWalls(source,p){
 const b=solid(source.name,source.kind),caps=[],r=stockRib(p.w),end=p.w/2-5;
 const left=ribCenters(p,-1),right=ribCenters(p,1);
 for(const f of source.faces){
  const pts=f.loops[0].map(start),[a,c]=range(pts,0),[lo,hi]=range(pts,1);
  const side=a>p.l/2-1.5?1:c<1.5-p.l/2?-1:0;
  if([11340,11661].includes(f.id)||side&&Math.abs(a-c)<1e-6&&Math.abs(Math.abs(a)-p.l/2-4.26)<1e-6&&lo<0&&hi>0){
   caps.push(f);continue;
  }
  if(!side||!pts.some(v=>Math.abs(Math.abs(v[1])-r)<2.51)){
   copySurface(b,f,v=>v);continue;
  }
  const bars=side<0?left:right;
  const map=fn=>copySurface(b,f,([x,y,z])=>[x,fn(y),z]);
  if(lo< -r-3){
   if(!bars.length)plainSide(b,f,end);
   else map(y=>y< -r-3?y:y+r+bars[0]);
  }else if(hi>r+3){
   if(bars.length)map(y=>y>r+3?y:y-r+bars.at(-1));
  }else if(lo<0&&hi>0){
   for(let i=1;i<bars.length;i++)map(y=>y<0?y+r+bars[i-1]:y-r+bars[i]);
  }else if(lo>0)for(const pos of bars)map(y=>y-r+pos);
 }
 if(caps.length!==3)throw Error(tr('geometry'));
 for(const f of caps)b.cap(f.id,f.g,f.s);
 b.verify();return b;
}
