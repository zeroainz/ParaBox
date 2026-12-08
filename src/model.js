// Keep attribution with the adapted geometry, including offline exports.
const modelCredit='ParaBox adapts Rugged Box (Parametric) by Whity, based on Tool box parametric by Yanev. Changes include browser sizing, handle mounts, pins, retainers, dividers, trays and stacking parts. https://www.printables.com/model/258431-rugged-box-parametric · CC BY-NC-SA 4.0 https://creativecommons.org/licenses/by-nc-sa/4.0/';
// ParaBox. All dimensions are millimetres. Template axes are depth, height, length.
const add=(a,b)=>a.map((x,i)=>x+b[i]), sub=(a,b)=>a.map((x,i)=>x-b[i]), mul=(a,k)=>a.map(x=>x*k),
 dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a],
 norm=a=>Math.hypot(...a),unit=a=>mul(a,1/norm(a)),key=a=>a.map(x=>Math.round(x*1e6)).join('/'),
 // A large receiver array can exceed the JS argument limit if spread into Math.min.
 range=(v,i)=>{let lo=Infinity,hi=-Infinity;for(const p of v){lo=Math.min(lo,p[i]);hi=Math.max(hi,p[i])}return [lo,hi]},
 defaults={l:120,w:70,h:30,t:20,n:2,m:2},maxCount=l=>l===41.48?1:Math.floor((l-12+1e-8)/32);
function validate(p){
 for(const k in defaults)if(!Number.isFinite(p[k]))throw Error(tr('numbers'));
 if(p.l<(docked(p)?41.48:44)||p.w<(docked(p)?27.48:46)||p.h<(docked(p)?10:25.1)||p.t<(docked(p)?10:18.1))throw Error(tr('minimum')+' · 44 × 46 · '+tr('h')+' '+fmt(25.1)+' · '+tr('t')+' '+fmt(18.1));
 if(Math.max(p.l,p.w,p.h,p.t)>2000)throw Error(tr('maximum'));
 for(const k of ['n','m'])if(!Number.isInteger(p[k])||p[k]<1||p[k]>maxCount(p.l))throw Error(tr(k)+' · '+tr('count',maxCount(p.l)));
}
// At the original length and count this places both axes at ±33.
// Leave space for the corner fillets, including on short configurations.
function centers(l,n){
 const span=Math.max(32*(n-1),l-54);
 return Array.from({length:n},(_,i)=>n===1?0:span*(i/(n-1)-.5));
}
// With a front grip, reserve the central space for the bolt heads and
// the sweep of the latches, retaining 1.2 mm before the corner blends.
function clipCenters(p){
 const auto=p.mount!=='front'||p.n===1?centers(p.l,p.n):
  Array.from({length:p.n},(_,i)=>(p.l-42.4)*(i/(p.n-1)-.5));
 return checkSpacing(stationsAt(p.clipAt,p.n,p.l,auto),Math.max(0,p.l/2-21),32,'n');
}
const start=o=>o.rev?o.e.b:o.e.a,end=o=>o.rev?o.e.a:o.e.b;
function solid(name,kind){
 const edges=new Map(),faces=[];
 function edge(a,b,g,s,rev){
  const A=key(a),B=key(b),k=[...[A,B].sort(),g[0],...(g[0]==='L'?[]:[key(g[1])])].join('|');
  let e=edges.get(k);
  if(!e){e={a,b,g,s,uses:[]};edges.set(k,e)}
  const o={e,rev:rev!==(key(e.a)!==A)};e.uses.push(o);return o;
 }
 // Close the continuous bottom skin and the sealing flange after repeating
 // modules. Their boundaries are exactly the unused sides of adjacent edges.
 function cap(id,g,s){
  const open=new Map();
  for(const e of edges.values())if(e.uses.length===1&&Math.abs(dot(sub(e.a,g[1]),g[2]))<1e-6&&Math.abs(dot(sub(e.b,g[1]),g[2]))<1e-6){
   const o={e,rev:!e.uses[0].rev};open.set(key(start(o)),o);
  }
  const loops=[];
  while(open.size){
   let o=open.values().next().value;const loop=[];
   do{if(!o)throw Error(tr('geometry')+' '+id);loop.push(o);o.e.uses.push(o);open.delete(key(start(o)));o=open.get(key(end(o)))}while(key(end(loop.at(-1)))!==key(start(loop[0])));
   loops.push(loop);
  }
  const area=l=>Math.abs(l.reduce((a,o)=>a+dot(g[2],cross(start(o),end(o))),0));
  loops.sort((a,b)=>area(b)-area(a));faces.push({id,g,s,loops});
 }
 function verify(){
  for(const e of edges.values())if(e.uses.length!==2||e.uses[0].rev===e.uses[1].rev)throw Error(tr('geometry')+' '+name);
  for(const f of faces)for(const l of f.loops)l.forEach((o,i)=>{if(key(end(o))!==key(start(l[(i+1)%l.length])))throw Error(tr('geometry')+' '+f.id)});
 }
 return {name,kind,edges,faces,edge,cap,verify};
}
function classicCase(p){
 p=pivotSettings({...options,...p});validate(p);
 limits(sealHeight(p),...sealRanges[sealKey(p)],'sealHeight');
 if(!pinTypes.includes(p.pinType))throw Error(tr('badConfig'));const plan=gripPlan(p);
 const {l,w,h,t,n,m}=p,dx=(w-70)/2,dz=(l-120)/2,H=h+t+4.8,front=clipCenters(p),back=hingeCenters(p);
 function part(index,at=0,num=0){
  const [E,F]=TEMPLATE[index],lid=index===1,dy=lid?t-20:h-30;
  const body=solid(['Base','Lid','Gasket','Latch '+num][index],index),caps=[];
  const rot=([x,y,z])=>index===0?[-z,-x,y]:lid?[z,-x,-y]:index===2?[x,y,z]:[z,x,y];
  const offset=index===0?[0,0,0]:lid?[0,0,H]:index===2?[0,0,h-30]:[at-11.6,-(w/2+6.76)-152.48666,h+10.4-60.00685];
  for(const [id,geo,s,loops] of F){
   const pts=loops.flat().flatMap(k=>E[Math.abs(k)].slice(0,2));
   const [a,b]=range(pts,0),[c,d]=range(pts,2);
   function emit(zmap=z=>z+Math.sign(z)*dz){
    function point(v){
     let [x,y,z]=v;
     if(index<2){x+=Math.sign(x)*(Math.abs(x)<20?stockRib(w)-14.5:dx);if(y>4.6)y+=dy;else y-=lid?roofPad(p):basePad(p);z=zmap(z)}
     else if(index===2){
      x+=Math.sign(x)*dz;y+=Math.sign(y)*dx;
      // Only move the upper ring. Both circular arcs and their centres
      // follow point(), preserving the exact cylindrical corner faces.
      if(z>31.1)z+=sealHeight(p)-modules.classicSeal;
     }
     return add(rot([x,y,z]),offset);
    }
    // Each curved edge moves rigidly. The only stretched surface directions
    // are in a plane or parallel to the axis of an extrusion.
    const geom=(g,v)=>g[0]==='L'?g:[g[0],add(point(v),rot(sub(g[1],v))),rot(g[2]),rot(g[3]),...g.slice(4)];
    const g=geom(geo,pts[0]);
    if([11340,11528,11661,11830].includes(id)){caps.push([id,g,s]);return}
    const ll=loops.map(loop=>loop.map(k=>{
     const [v,u,q,f]=E[Math.abs(k)];return body.edge(point(v),point(u),geom(q,v),f,k<0);
    }));
    body.faces.push({id,g,s,loops:ll});
   }
   const actual=a>29.99?front:back;
   // The base template measures X from the opposite end to the lid.
   const stations=index===0?actual.slice().reverse().map(x=>-x):actual;
   if(index>=2||!(a>29.99||b< -29.99)||c< -55.001||d>55.001||c>54.999||d< -54.999||(c< -54.999&&d>54.999)){emit();continue}
   if(c<0&&d>0){
    for(let j=1;j<stations.length;j++)emit(z=>z<0?z+33+stations[j-1]:z-33+stations[j]);
   }else if(c< -54.999)emit(z=>z< -54.999?z-dz:z+33+stations[0]);
   else if(d>54.999)emit(z=>z>54.999?z+dz:z-33+stations.at(-1));
   else {
    // Preserve the mirrored screw bores of the original outer stations.
    for(let j=0;j<stations.length;j++)if((d<0)===(stations[j]<0||stations[j]===0&&index===0))emit(z=>z-Math.sign(z)*33+stations[j]);
   }
  }
  for(const args of caps)body.cap(...args);
  body.verify();return index<2?resizeCavity(sideWalls(body,p),p):body;
 }
 const bodies=[isFlat(p)?raisedBase(part(0),p):part(0),isFlat(p)?flatLid(p):part(1),isFlat(p)?flatSeal(p):part(2),...front.map((x,i)=>part(3,x,i+1))];
 prepareBearings(bodies[0],p);
 if(!isFlat(p))prepareBearings(bodies[1],p);
 if(screwSize(p)){
  checkScrewSpacing(p,plan);
  front.forEach((x,i)=>{bodies[3+i]=screwLatch(bodies[3+i],p,x)});
 }else for(const latch of bodies.slice(3))prepareBearings(latch,p);
 if(plan){mountTabs(bodies[plan.top?1:0],p,plan);bodies.push(makeGrip(p,plan))}
 if(printsPins(p)){
  const pins=pinSet(p,plan);bodies.push(...pins);
  if(p.keepers)bodies.push(...makeKeepers(p,pins.filter(b=>!b.secondHalf)));
 }
 return bodies;
}
