const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
vm.runInThisContext('const messages='+JSON.stringify(require('./dictionaries.cjs')));
for(const f of ['i18n','template','model','shell','flat','handle','modular','organizer','dock','pins','mesh','step'])vm.runInThisContext(fs.readFileSync(__dirname+'/'+f+'.js','utf8'),{filename:f});
const cases=[initial,defaults,{l:44,w:46,h:25.1,t:18.1,n:1,m:1},{l:210,w:120,h:65,t:20,n:5,m:2},{l:191.5,w:99,h:70,t:23,n:4,m:3},{l:100,w:62.4,h:34.7,t:19.4,n:1,m:2},{l:108,w:50,h:35,t:28,n:3,m:3}];
for(const mount of ['front','right','left','top','none'])for(const tilt of [0,45,90])cases.push({...defaults,mount,tilt,pins:true});
cases.push({...defaults,l:215,w:106,h:68,n:3,m:4,mount:'front',tilt:33,bore:4,thick:12,lug:7,arm:12,bar:18,grip:102,wire:1.1,pins:true});
cases.push({...defaults,l:170,h:48,mount:'front',pins:false,tilt:65});
cases.push({...defaults,l:220,w:180,h:80,mount:'front',pins:true});
cases.push({...defaults,pins:true,keepers:false,wire:.7});
cases.push({...defaults,pins:true,wire:1.2,keeperPull:7,keeperHook:.55});
assert.throws(()=>build({...defaults,pins:true,wire:.65,keepers:true,keeperFit:.3}));
assert.throws(()=>build({...defaults,mount:'front',pitch:62}));
assert.throws(()=>build({...defaults,pins:true,wire:2}));
assert.throws(()=>build({...defaults,n:4}));
assert.throws(()=>build({...defaults,m:1.5}));
assert.throws(()=>build({...defaults,t:10}));
assert.deepEqual([initial.l,initial.w,initial.h,initial.t],[200,150,60,20]);
assert.equal(initial.reach,18);
assert.equal(build(initial).length,22);
for(const l of [90,140,190,240,290])for(const w of [100,150,200,250,300]){
 const bolt=l===90||w===150?4:3;
 cases.push({...initial,stack:'dock',l:l+1.48,w:w-22.52,n:1,m:1,mount:'none',fixings:JSON.stringify([{foot:boltDefaults(bolt),spring:boltDefaults(7-bolt)}])});
}
const custom={foot:{bolt:4,bore:6.6,depth:6.5},spring:{bolt:4,bore:5.8,depth:5.5}};
for(const sites of [null,{}, {'F1.0':'front','F1.1':'rear',S1:'both'},Object.fromEntries(dockPlan({...initial,l:191.48,w:177.48}).points.map(t=>[t.id,'mount']))])
 cases.push({...initial,l:191.48,w:177.48,stack:'dock',fixings:JSON.stringify([{...custom,sites}])});
const single=dockPlan({...initial,l:191.48,w:177.48,fixings:JSON.stringify([{...custom,sites:{'F1.0':'front',S2:'mount'}}])});
assert.deepEqual(single.holes.map(v=>[v.x,v.y,v.spec.bore,v.spec.depth]),[[-38.9,-83.52,6.6,6.5],[20.85,-67.85,5.8,5.5],[29.15,-67.85,5.8,5.5]]);
assert.equal(single.feet.length,0);assert.equal(single.locks.length,1);
assert.throws(()=>build({...initial,l:191.48,w:177.48,stack:'dock',fixings:JSON.stringify([{foot:{bolt:3,bore:4,depth:7}}])}));
for(const pattern of ['x','y','grid'])cases.push({...initial,dividers:true,pattern,cols:5,rows:4,plate:3.2,slide:.35});
cases.push({...initial,dividers:true,w:200,rows:12,cols:12,plate:3,slide:.5});
assert.throws(()=>build({...initial,dividers:true,splitX:'1 0 1'}));
assert.throws(()=>build({...initial,dividers:true,drop:-.1}));
assert.throws(()=>build({...initial,stack:'adapter',mount:'top'}));
assert.throws(()=>build({...initial,stack:'modular',nx:6}));
cases.push({...initial,l:191.48,w:177.48,stack:'dock'}, {...initial,l:191.48,w:177.48,stack:'dock',mixed:true,reverse:true,dividers:true},
 {...initial,l:191.48,w:177.48,stack:'dock',l:91.48,w:77.48,n:1,m:1,mount:'none'},
 {...initial,l:191.48,w:177.48,stack:'dock',dividers:true,pattern:'bins',binLayout:'[[0,0,2,2],[2,0,2,1],[2,1,1,2],[0,2,1,1]]'},
 {...initial,dividers:true,pattern:'bins'}, {...initial,dividers:true,pattern:'bins',binLayout:'[[0,0,4,3]]'});
assert.throws(()=>build({...initial,l:191.48,w:177.48,stack:'dock',mount:'top'}));
assert.throws(()=>build({...initial,dividers:true,pattern:'bins',binLayout:'[[0,0,2,1],[1,0,1,1]]'}));
assert.throws(()=>build({...initial,stack:'dock'}));
const trays={...initial,dividers:true,pattern:'bins'};
assert.equal(binPlan(trays).s,50);
cases.push({...trays,w:200,autoPitch:false,binPitch:20,binGap:.65,binLayout:'[[0,0,10,10]]'},
 {...trays,l:203,w:153,autoPitch:false,binPitch:50,binGap:.15,binLayout:'[[0,0,3,2],[3,0,1,3]]'});
assert(padRise>=Math.SQRT2*padRun,'Four-way diagonal must rise at least 45 degrees');
assert.equal(binPlan({...trays,autoPitch:false,binPitch:45}).s,45);
cases.push({...trays,lidStyle:'flat',drop:0},{...trays,l:91.48,w:77.48,h:30,n:1,m:1,mount:'none',stack:'dock'});
for(const [pattern,layout,count] of [['x',[[0,0,2,1]],1],['y',[[0,0,1,2]],1],['grid',[[0,0,3,3]],0],['grid',[[0,0,2,1],[2,1,1,2]],1],['grid',[[0,0,1,3],[1,0,1,3],[2,0,1,3]],2]]){
 const q={...initial,dividers:true,pattern,cols:3,rows:3,panelLayout:JSON.stringify(layout),frameCount:count};
 if(pattern==='grid')q.splitX='1 2 1';
 cases.push(q);
}
assert.throws(()=>build({...initial,dividers:true,panelLayout:'[[0,0,2,1],[1,0,2,1]]'}));
const flat={...initial,lidStyle:'flat',drop:.3};
for(const mount of ['front','top','left','right','none'])cases.push({...flat,frameCount:1,mount,dividers:true,pattern:'grid',panelLayout:'[[0,0,2,1]]'});
cases.push({...flat,l:44,w:46,h:25.1,mount:'none',pins:false,n:1,m:1},
 {...flat,pins:false,n:3,m:3,mount:'none'}, {...flat,mount:'top',tilt:90,dividers:true,pattern:'bins',drop:1.25});
for(const l of [90,140,190,240])for(const w of [100,250])cases.push({...flat,stack:'dock',l:l+1.48,w:w-22.52,n:1,m:1,mount:'none',dividers:true,pattern:'bins'});
assert.throws(()=>build({...initial,lidStyle:'other'}));
const customShell={...initial,wall:4,floorSkin:5,roof:3.8,ribsL:0,ribsR:3,rightAt:'14 45 80',clipAt:'13 85',hingeAt:'22 70'};
cases.push(customShell,{...customShell,lidStyle:'flat',flatRoof:6,dividers:true,drop:.3},
 {...initial,wall:2,floorSkin:2,roof:2,useRibs:false,mount:'left'},
 {...initial,wall:6,floorSkin:8,roof:8,ribsL:1,ribsR:4,dividers:true,pattern:'bins'},
 {...customShell,l:191.48,w:177.48,stack:'dock',lidStyle:'flat',flatRoof:5},
 {...customShell,l:191.48,w:177.48,stack:'dock',dividers:true,pattern:'bins',mount:'none'},
 {...initial,lidStyle:'flat',flatRoof:3,mount:'top',wall:3,floorSkin:3});
// Verify that the mirrored base template and both lids put each eye
// on its own pin's axis even when the layout is asymmetric.
for(const lidStyle of ['classic','flat']){
 const q={...customShell,lidStyle},set=build(q);
 for(const pin of set.filter(b=>b.kind===5||b.kind===6)){
  const host=pin.host==='hinge'?[set[0],set[1]]:pin.host==='upper'?[set[1],set[3+pin.station]]:[set[0]];
  for(const b of host)assert(b.faces.some(f=>f.id==='Foro a goccia'&&
   norm(cross(sub(f.g[1],pin.eye.center),pin.direction))<1e-5&&
   Math.abs(dot(sub(f.g[1],pin.eye.center),pin.direction))<pin.spec.total));
 }
}
assert.throws(()=>build({...initial,clipAt:'50 51'}));
assert.throws(()=>build({...initial,leftAt:'0 60'}));
assert.throws(()=>build({...initial,hingeAt:'82 22'}));
assert.throws(()=>build({...initial,wall:1}));
assert.deepEqual(ribCenters({...initial,ribsL:3},-1),[-37.5,0,37.5]);
assert.deepEqual([cavitySize({...customShell,stack:'dock'}).l,shellSize(customShell).l],[196.8,203.2]);
// Test the actual boundary, including the apex and both tangencies, in
// the local print frame. Clips stand on an end with the bore axis vertical.
function checkBearings(b,p){
 const holes=b.faces.filter(f=>f.id==='Foro a goccia'),handle=p.mount!=='none';
 const count=[2*(p.n+p.m)+(handle&&p.mount!=='top'?2:0),2*p.n+p.m+(p.mount==='top'?2:0),0,1,2,1,1,1][b.kind];
 if(count===undefined)return;
 assert.equal(holes.length,count,b.name);
 const up=b.kind===3?Z:b.printFrame?.[2]||(b.kind===1?neg(Z):Z);
 for(const f of holes){
  const [,o,n,,r]=f.g;
  assert(Math.abs(dot(n,up))<1e-6);
  if(b.kind===3){assert.equal(2*r,3.2);assert(Math.abs(n[0])>.999)}
  if(b.kind===4)assert.equal(2*r,p.bore);
  if(b.spec)assert.equal(2*r,p.wire);
  const arc=f.loops[0][0].e;
  const rim=b.faces.flatMap(g=>g.loops).find(l=>l.length===3&&l.some(q=>q.e===arc));
  assert(rim,b.name);
  const apex=add(o,mul(up,r*Math.SQRT2));
  assert(rim.some(q=>norm(sub(start(q),apex))<1e-6));
  for(const v of [arc.a,arc.b]){
   assert(Math.abs(norm(sub(v,o))-r)<1e-6);
   assert(Math.abs(dot(sub(v,o),up)-r/Math.SQRT2)<1e-6);
   assert(Math.abs(dot(sub(v,o),sub(apex,v)))<1e-6);
  }
 }
 if(b.kind<2){
  const pilots=holes.filter(f=>Math.abs(f.g[4]-1.425)<1e-7).length;
  if(p.mount!=='top'||p.pilot!==2.85)assert.equal(pilots,p.pins?0:b.kind===0?p.n+p.m:p.n);
 }
}
for(const h of [10,20,90,160,200])for(const lidStyle of ['classic','flat']){
 const p=standardCase({...start250(initial),l:91.48,w:77.48,h,t:h===20?10:h,lidStyle,wall:3,floorSkin:3,roof:4});
 cases.push(p,{...p,dividers:true,drop:.3,pattern:'bins'});
}
for(const l of [91.48,241.48])for(const w of [77.48,227.48])for(const lidStyle of ['classic','flat']){
 const p=standardCase({...start250(initial),l,w,lidStyle,mixed:true});
 cases.push(p,{...p,wall:4,ribsL:0,dividers:true,pattern:'bins',binLayout:'[[0,0,2,2]]',fixings:JSON.stringify([{foot:boltDefaults(4),spring:boltDefaults(4)}])});
}
for(const l of [41.48,91.48])for(const w of [27.48,77.48])for(const lidStyle of ['classic','flat']){
 const p=standardCase({...start250(initial),l,w,lidStyle});
 cases.push(p,{...p,wall:3,pins:false,ribsL:0,t:10,h:10,keyFit:.5,fixings:JSON.stringify([{...custom}])});
}
for(const raw of cases){
 const p=normalized(raw);
 const bodies=build(p),pins=p.pins?p.m+2*p.n+(['front','left','right'].includes(p.mount)?2:0):0;
 const keepers=p.keepers===false?0:pins;
 const div=p.dividers&&!boxesOn(p)?divisionPlan(cavitySize(p)):null,extra=raw.frameCount??(div?div.a.positions.length+div.b.positions.length:boxesOn(p)?binPlan(cavitySize(p)).bins.length:0);
 const attachments=docked(p)?dockPlan(p).feet.length+dockPlan(p).locks.length:0;
 assert.equal(bodies.length,3+p.n+(p.mount!=='none'?1:0)+pins+keepers+extra+attachments);
 if(isFlat(p)){
  const lid=bodies[1],tris=mesh(lid),bed=printMesh(tris,1,lid.printFrame);
  assert(Math.abs(range(tris.flat(),2)[0]-p.h-2.4)<1e-6);
  assert(bed.filter(t=>t.every(v=>v[2]<1e-6)).reduce((s,[a,b,c])=>s+norm(cross(sub(b,a),sub(c,a)))/2,0)>p.l*p.w);
  for(const b of bodies.filter(b=>[9,10,16,17].includes(b.kind)))assert(Math.abs(range(mesh(b).flat(),2)[1]-p.h-2.4+p.drop)<1e-6);
 }
 if(div)for(const b of bodies.filter(b=>b.kind===9||b.kind===10)){
  const [lo,hi]=range(mesh(b).flat(),2);
  assert(Math.abs(lo-div.floor)<1e-6&&Math.abs(hi-lo-div.height)<1e-6);
 }

 assert.equal(bodies.filter(b=>b.kind===8).length,keepers);
 let keeperShape;
 if(raw===defaults)assert.deepEqual(bodies.map(b=>b.faces.length),[321,289,18,19,19]);
 const step=stepFile(bodies,p);assert.equal(step.match(/MANIFOLD_SOLID_BREP/g).length,bodies.length);assert(!/NaN|undefined|Infinity/.test(step));
 for(const b of bodies){
  checkBearings(b,p);
  if(raw.wall&&b.kind<2){
   // A closed mesh alone does not prove that the analytic STEP supports
   // still meet their trimmed boundaries after moving the skins.
   for(const f of b.faces)for(const v of f.loops.flat().map(start)){
    const [,o,n]=f.g,d=sub(v,o);
    if(f.g[0]==='P')assert(Math.abs(dot(n,d))<1e-5,'plane '+f.id);
    if(f.g[0]==='Y')assert(Math.abs(norm(cross(d,n))-f.g[4])<1e-5,'cylinder '+f.id);
   }
   const pts=mesh(b).flat();
   if(!b.kind){
    assert(Math.abs(range(pts,2)[0]+floorDelta(p)+(docked(p)?dockBase:0))<1e-6);
    const inner=b.faces.find(f=>f.id===11486),outer=b.faces.find(f=>f.id===11354||f.id===11360);
    assert(Math.abs(inner.g[1][0]-cavitySize(p).l/2)<1e-6);
    if(outer)assert(Math.abs(outer.g[1][0]-inner.g[1][0]-p.wall)<1e-6);
   }else{
    const skin=b.faces.find(f=>f.id===(isFlat(p)?'flatDeck':11661));
    if(!docked(p))assert(Math.abs(skin.g[1][2]-lidSurface(p))<1e-6);
   }
  }
  const tris=mesh(b),v=new DataView(stl(tris,b.kind,b.printFrame)),edges=new Map();let volume=0;
  if(b.kind===15){
   for(const [a,c,d] of printMesh(tris,b.kind,b.printFrame)){
    if(Math.max(a[2],c[2],d[2])>1e-6)assert(unit(cross(sub(c,a),sub(d,a)))[2]>=-Math.SQRT1_2-1e-6,'Unsupported release tab');
   }
  }
  if(b.kind===16){
   const z=range(tris.flat(),2)[0];
   for(const [a,c,d] of tris){
    const n=unit(cross(sub(c,a),sub(d,a)));
    if(Math.max(a[2],c[2],d[2])>z+1e-6)assert(n[2]>=-Math.SQRT1_2-1e-6,'Unsupported tray underside');
   }
  }
  if(b.kind===8){
   assert(Math.hypot(b.keeper.tongue,b.keeper.thickness)<(p.wire||1));
   const shape=[...new Set(printMesh(tris,b.kind,b.printFrame).flat().map(v=>v.map(x=>Math.round(x*1e5)).join('/')))].sort().join('|');
   if(keeperShape)assert.equal(shape,keeperShape,'Every keeper must be interchangeable');
   keeperShape=shape;
  }
  assert.equal(v.getUint32(80,true),tris.length);
  for(let i=84;i<v.byteLength;i+=50){
   const [a,b,c]=[12,24,36].map(k=>[0,4,8].map(j=>v.getFloat32(i+k+j,true)));
   assert(Math.min(a[2],b[2],c[2])>=0);assert(norm(cross(sub(b,a),sub(c,a)))>1e-10);volume+=dot(a,cross(b,c))/6;
   for(const [u,w] of [[a,b],[b,c],[c,a]]){
    const k=u+'|'+w;assert(!edges.has(k),'Duplicate oriented edge '+k);edges.set(k,w+'|'+u);
   }
  }
  for(const opposite of edges.values())assert(edges.has(opposite),'Open STL edge '+opposite);
  assert(volume>0);
 }
 console.log('OK',JSON.stringify(p));
}
