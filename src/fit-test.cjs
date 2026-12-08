// Sample the actual triangulated parts. Ignore tangential contact between
// bearing surfaces. Positive controls verify that the engaged joint blocks
// direct lift and that the seated tab blocks translation.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
vm.runInThisContext('const messages='+JSON.stringify(require('./dictionaries.cjs')));
for(const f of ['i18n','template','model','shell','flat','handle','modular','organizer','dock','pins','mesh','view','dock-export'])
 vm.runInThisContext(fs.readFileSync(__dirname+'/'+f+'.js','utf8'),{filename:f});
const {crosses,prep,collision,shift,prepared,checkFit}=require('./fit-helpers.cjs');
for(const bolt of [3,4])for(const keyFit of [.15,.24,.5]){
 const [base,lid,foot,tab]=dockSample({...initial,keyFit,fixings:JSON.stringify([{foot:boltDefaults(bolt),spring:boltDefaults(bolt)}])}),receiver=prep(mesh(lid));
 assert(collision(receiver,prep(shift(mesh(foot),[0,0,1]))),'Foot should catch under the lip');
 assert(collision(receiver,prep(shift(mesh(tab),[0,-1,0]))),'Tab should stop forward motion');
 for(const b of [foot,tab]){
  const tris=mesh(b);
  for(let t=0;t<=41;t+=.5){
   const moving=prep(tris.map(tri=>tri.map(v=>releasePoint(v,b.kind,0,t))));
   assert.deepEqual(collision(receiver,moving),null,'Receiver '+[keyFit,b.kind,t]);
   if(b===tab&&t<=10)assert.deepEqual(collision(prep(mesh(base)),moving),null,'Tab clearance '+[keyFit,t]);
  }
 }
 console.log('OK joint path',bolt,keyFit);
}
// Check the as-modelled blind ends, including individual reserved holes.
for(const bolt of [3,4]){
 const foot=boltDefaults(bolt),spring={...boltDefaults(7-bolt),depth:5.35};
 const sites={'F0.0':'front','F3.2':'rear','F1.1':'mount',S0:'both',S2:'mount'};
 const p=normalized({...initial,l:191.48,w:177.48,stack:'dock',fixings:JSON.stringify([{foot,spring,sites}])});
 const g=dockPlan(p),set=build(p),floor=set[0],near=(a,b)=>Math.abs(a-b)<1e-6;
 assert.equal(g.holes.length,8);
 for(const {x,y,spec} of g.holes){
  const z=-dockBase+spec.depth;
  assert(2.4-z>=1.29999);
  assert(floor.faces.some(f=>{
   const v=f.loops[0].map(start);
   return v.length===24&&v.every(q=>near(q[2],z)&&near(Math.hypot(q[0]-x,q[1]-y),spec.bore/2));
  }),'Missing or misplaced blind end');
 }
 for(const b of set.filter(b=>b.kind===14||b.kind===15)){
  const kind=b.kind===14?'foot':'spring';
  for(const h of g.holes.filter(v=>v.kind===kind&&sites[v.id]==='mount')){
   if(kind==='spring'){
    assert(b.faces.some(f=>f.g[0]==='Y'&&near(f.g[1][0],h.x)&&near(f.g[1][1],h.y)&&near(f.g[4],h.spec.pass/2)),'Spring bore');
    continue;
   }
   assert(b.faces.some(f=>f.loops.some(loop=>loop.length===24&&loop.map(start).every(q=>
    near(q[2],-dockBase)&&near(Math.hypot(q[0]-h.x,q[1]-h.y),h.spec.pass/2)))),'Screw and insert axes differ');
  }
 }
}
for(const reverse of [false,true]){
 const p=normalized({...initial,l:191.48,w:177.48,stack:'dock',mixed:true,reverse}),g=dockPlan(p),{mate,offsets}=dockPair(p),m=dockPlan(mate);
 assert.equal(offsets.length,2);
 for(const x of offsets){
  const receiver=reverse?m:g,carrier=reverse?g:m,dx=reverse?-x:x;
  const belongs=v=>receiver.xs.includes(v+dx);
  assert.equal(carrier.locks.filter(v=>belongs(v)).length,1);
  assert.equal(carrier.feet.filter(([v,y])=>(belongs(v+footX)||belongs(v-footX))&&receiver.ys.includes(y)).length,4);
 }
}
const p=normalized({...initial,dividers:true,pattern:'bins',binLayout:'[[0,0,2,2],[2,0,2,1],[2,1,1,2],[3,1,1,1],[3,2,1,1],[0,2,2,1]]'});
for(const q of [p,{...p,l:203,w:153,autoPitch:false,binPitch:50,binGap:.15},
 {...p,l:191.48,w:177.48,stack:'dock',wall:3.6,binLayout:'[[0,0,2,2]]'},
 {...p,binLayout:'[[0,0,4,3]]'}]){
 const parts=build(q),shell=prep(mesh(parts[0]));
 for(const tray of parts.filter(b=>b.kind===16))for(const z of [0,.3,1,2.1,3.6,20])
  assert.deepEqual(collision(shell,prep(shift(mesh(tray),[0,0,z]))),null);
}
console.log('OK both stack orders and tray insertion samples');
const merged={...p,pattern:'grid',rows:3,cols:3,panelLayout:'[[0,0,2,1],[2,1,1,2]]'};
for(const q of [p,merged]){
 const set=build({...q,lidStyle:'flat',drop:.3});
 for(const b of set.filter(b=>b.kind===17))for(const z of [0,.5,2,15,40])assert.deepEqual(collision(prep(mesh(set[0])),prep(shift(mesh(b),[0,0,z]))),null,'Frame insertion');
}
const big={...initial,l:191.48,w:227.48,stack:'dock',mixed:true,mateCols:2,mateRows:2},pair=dockPair(big);
assert.deepEqual(pair.offsets,[-50,50,-50,50]);assert.deepEqual(pair.depths,[-75,-75,75,75]);
const recv=prep(mesh(build(big)[1])),small=build(pair.mate),allSmall=small.flatMap(mesh);
for(let i=0;i<4;i++){
 const off=[pair.offsets[i],pair.depths[i],pair.step];
 for(const b of small.filter(b=>[14,15].includes(b.kind))){
  for(const t of [0,5,10,20,30,35,38,42]){
   const moved=mesh(b).map(tri=>tri.map(v=>add(off,releasePoint(v,b.kind,-25,t))));
   assert.deepEqual(collision(recv,prep(moved)),null,'Upper '+[i,b.kind,t]);
  }
 }
}
assert(range(allSmall.flat(),0)[1]-range(allSmall.flat(),0)[0]<100.00001);
assert(range(allSmall.flat(),1)[1]-range(allSmall.flat(),1)[0]+travel<150);
console.log('OK merged frame insertion and four release paths');
// Check the actual row separation for every classic depth, including
// the extra skin that allows a 10 mm cavity to retain the standard hinge.
for(const t of stock.t){
 const arrangement=dockPair({...big,w:477.48,t}),design=arrangement.mate,set=build(design),raw=set.map(mesh);
 if(arrangement.deep<2)continue;
 const pitch=arrangement.depths[arrangement.across]-arrangement.depths[0];
 const rear=raw.flat(2),yMin=range(rear,1)[0]+pitch,behind=prep(shift(raw.flat(),[0,pitch,0]));
 for(let i=0;i<=21;i++)for(const [k,b] of set.entries()){
  if(![1,3].includes(b.kind)&&b.host!=='upper')continue;
  const front=raw[k].map(tri=>tri.map(v=>displayPoint(v,b.kind,'open',design,i/21,b,stackAngle)));
  const near=front.filter(tri=>tri.some(v=>v[1]>=yMin));
  if(near.length)assert.deepEqual(collision(prep(near),behind),null,'Front opening with rear shut '+[t,i,b.kind]);
 }
}
console.log('OK classic lid heights and automatic row separation');
// A flat set has a raised hinge axis, a continuous print face and a
// different gasket. The flexible gasket intentionally overlaps by 0.15 mm.
const compact={...big,lidStyle:'flat',w:227.48,drop:.3},flatPair=dockPair(compact);
assert.deepEqual(flatPair.depths,[-75,-75,75,75]);
assert.equal(flatPair.step,2.4+compact.h+13+dockBase+standOff);
const positioned=(b,m,p,t,v=[0,0,0])=>prepared(m.map(tri=>tri.map(q=>add(v,displayPoint(q,b.kind,'open',p,t,b,stackAngle)))));
for(const q of [compact,{...compact,wall:4,floorSkin:4,flatRoof:6,clipAt:'14 85',hingeAt:'23 71',ribsL:0,ribsR:3},{...merged,lidStyle:'flat',mount:'top',drop:1.2},flatPair.mate]){
 const set=build(q),raw=set.map(mesh),lid=set[1],fixed=raw.map(prepared);
 for(let j=0;j<=21;j++){
  const t=j/21,L=positioned(lid,raw[1],q,t);
  set.forEach((b,i)=>{
   if(i===1||b.kind===2||b.kind===4&&q.mount==='top')return;
   const moving=b.kind===3||b.host==='upper'||b.kind===8;
   checkFit(L,moving?positioned(b,raw[i],q,t):fixed[i],'Flat lid vs '+b.name+' at '+j);
  });
 }
}
const unitCase=build(flatPair.mate),unitRaw=unitCase.map(mesh),behind=unitRaw.map(tris=>prepared(shift(tris,[0,150,0])));
for(let j=0;j<=21;j++)for(const [i,b] of unitCase.entries()){
 if(b.kind!==1&&b.kind!==3&&b.host!=='upper')continue;
 const front=positioned(b,unitRaw[i],flatPair.mate,j/21);
 for(const rear of behind)checkFit(front,rear,'Flat lid opening past the closed rear case');
}
const bottomSet=build(compact).filter(b=>[1,3,5,6,8].includes(b.kind)).map(b=>prepared(mesh(b)));
for(let i=0;i<4;i++)for(const t of [0,5,10,20,30,35,38,42]){
 const delta=[flatPair.offsets[i],flatPair.depths[i],flatPair.step];
 unitCase.forEach((b,k)=>{
  if(![0,14,15].includes(b.kind))return;
  const moving=prepared(unitRaw[k].map(tri=>tri.map(v=>add(delta,releasePoint(v,b.kind,-25,t)))));
  for(const other of bottomSet)checkFit(moving,other,'Flat stack release '+[i,t,b.name]);
 });
}
console.log('OK flat lid sweep, bearings, latches, compact rows and sliding joints');

// Every selected footprint must engage the same 50 mm socket grid.
// Check both assembly directions and separated rows in the new family.
const primary={...start250(initial),mixed:true};
for(const reverse of [false,true])for(const mateCols of [2,4])for(const mateRows of reverse?[0]:[0,2]){
 const d={...primary,reverse,mateCols:mateCols===4?5:2,mateRows},pair=dockPair(d),a=dockPlan(d),b=dockPlan(pair.mate);
 assert.equal(pair.copies,(mateCols===2?2:1)*(mateRows===2?2:1));
 for(let i=0;i<pair.copies;i++){
  const lower=reverse?b:a,upper=reverse?a:b,sign=reverse?-1:1;
  const matches=(x,y)=>lower.xs.includes(x+sign*pair.offsets[i])&&lower.ys.includes(y+sign*pair.depths[i]);
  assert.equal(upper.feet.filter(([x,y])=>(matches(x+footX,y)||matches(x-footX,y))).length,4);
  assert.equal(upper.locks.filter(x=>matches(x,upper.first)).length,1);
 }
}
for(const lidStyle of ['classic','flat']){
 const d={...primary,lidStyle,roof:3,flatRoof:7},pair=dockPair(d);
 assert.deepEqual(pair.offsets,[-75,75,-75,75]);assert.deepEqual(pair.depths,[-75,-75,75,75]);
 const lower=build(d).filter(b=>[1,3,5,6,8].includes(b.kind)).map(b=>prepared(mesh(b)));
 for(const bolt of [3,4]){
  const q={...pair.mate,fixings:JSON.stringify([{foot:boltDefaults(bolt),spring:boltDefaults(bolt)}])};
  const set=build(q),fixed=set.map(mesh),first=dockPlan(q).first;
  const rear=fixed.map(v=>prepared(shift(v,[0,150,0])));
  for(let i=0;i<4;i++)for(const t of [0,5,10,15,20,25,30,35,38,42]){
   const delta=[pair.offsets[i],pair.depths[i],pair.step];
   for(const [k,b] of set.entries())if([0,14,15].includes(b.kind)){
    const moved=fixed[k].map(tri=>tri.map(v=>releasePoint(v,b.kind,first,t)));
    const moving=prepared(shift(moved,delta));
    for(const other of lower)checkFit(moving,other,'250 slide '+[lidStyle,bolt,i,t,b.name]);
    if(i===0)for(const other of rear)checkFit(prepared(moved),other,'250 row clearance');
   }
  }
  if(bolt===3)for(let j=0;j<=42;j++)for(const [i,b] of set.entries()){
   if(b.kind!==1&&b.kind!==3&&b.host!=='upper')continue;
   const front=positioned(b,fixed[i],q,j/42);
   for(const other of rear)checkFit(front,other,'250 lid opening '+[lidStyle,j,b.name]);
  }
 }
}
assert.equal(dockPair({...primary,t:30}).deep,1);
assert.equal(dockPair({...primary,t:30,mateRows:0}).mate.lidStyle,'classic');
console.log('OK 250 alignment, M3/M4 release, both stack orders and opening past the rear row');

// The single-cell case uses one row, two independent feet and a transverse tab.
// Check actual print geometry and both sides of the joint throughout removal.
for(const lidStyle of ['classic','flat'])for(const bolt of [3,4]){
 const p=standardCase({...start250(initial),l:spanFor('l',1),w:spanFor('w',1),h:30,lidStyle,
  fixings:JSON.stringify([{foot:boltDefaults(bolt),spring:boltDefaults(bolt)}])});
 const g=dockPlan(p),set=build(p),raw=set.map(mesh),close=raw.map(prepared);
 assert.deepEqual([g.feet.length,g.locks.length,g.holes.length],[2,1,6]);
 for(const spec of [g.hw.foot,g.hw.spring]){
  assert.equal(spec.length,6);assert.equal(spec.engagement,3.6);
  assert(spec.depth>spec.engagement&&spec.recess>spec.headHeight);
 }
 for(const i of [0,1])for(const axis of [0,1]){
  const [a,b]=range(raw[i].flat(),axis);assert(b-a<=50.00001);
 }
 for(const [i,b] of set.entries()){
  if(b.kind===15){
   assert.equal(b.faces.filter(f=>f.id==='Foro a goccia').length,2);
   for(const [a,c,d] of printMesh(raw[i],15,b.printFrame)){
    if(Math.max(a[2],c[2],d[2])>1e-6)assert(unit(cross(sub(c,a),sub(d,a)))[2]>=-Math.SQRT1_2-1e-6);
   }
  }
  if(![14,15].includes(b.kind))continue;
  for(const t of [0,5,10,16,24,32,35,36,39]){
   const moved=raw[i].map(tr=>tr.map(v=>releasePoint(v,b.kind,0,t)));
   if(t<=10)checkFit(prepared(moved),close[0],'Micro 50 flex against base '+[lidStyle,bolt,t]);
   const above=prepared(shift(moved,[0,0,g.step]));
   for(const lower of close)checkFit(above,lower,'Micro 50 release '+[lidStyle,bolt,t,b.name]);
  }
 }
 for(let j=0;j<=16;j++){
  const t=j/16,L=positioned(set[1],raw[1],p,t);
  for(const [i,b] of set.entries())if(i!==1&&b.kind!==2)
   checkFit(L,b.kind===3||b.host==='upper'||b.kind===8?positioned(b,raw[i],p,t):close[i],'Micro 50 opening '+[lidStyle,bolt,j,b.name]);
 }
 console.log('OK Micro 50',lidStyle,bolt);
}

// A corner tray must lift past the keys AND its neighbours, including the
// small tray inside a U. The same layout also exercises a connected frame.
{
 const shapes=[[0,0,2,2,'1110'],[2,0,3,2,'111101'],[0,2,3,2,'010111'],[3,2,2,2]];
 const bins=[...shapes,[1,1,1,1],[3,1,1,1],[0,2,1,1],[2,2,1,1]];
 for(const pattern of ['bins','grid']){
  const q=normalized({...initial,mount:'none',dividers:true,pattern,l:200,w:160,h:40,drop:.3,lidStyle:'flat',
   cols:5,rows:4,autoPitch:false,binPitch:40,binGap:.15,binLayout:JSON.stringify(bins),panelLayout:JSON.stringify(shapes)});
  const set=build(q),fixed=prepared(mesh(set[0])),moving=set.filter(b=>[16,17].includes(b.kind)).map(mesh);
  const neighbours=moving.map(prepared);
  for(const [i,raw] of moving.entries())for(const z of [0,.4,2.1,3.6,20,39]){
   const part=prepared(shift(raw,[0,0,z]));
   checkFit(part,fixed,'Corner insert vs case '+[pattern,i,z]);
   for(const [j,other] of neighbours.entries())if(i!==j)checkFit(part,other,'Adjacent inserts '+[i,j,z]);
  }
 }
 console.log('OK vertical removal of L, T and U trays and angled divider frame');
}
