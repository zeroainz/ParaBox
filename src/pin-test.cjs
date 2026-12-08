const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
vm.runInThisContext('const messages='+JSON.stringify(require('./dictionaries.cjs')));
for(const f of ['i18n','template','model','shell','flat','handle','modular','organizer','dock','pins','mesh','step','bed'])
 vm.runInThisContext(fs.readFileSync(__dirname+'/'+f+'.js','utf8'),{filename:f});
function verify(b){
 b.verify();
 for(const f of b.faces)for(const v of f.loops.flat().map(start)){
  const [type,o,n,,r]=f.g;
  if(type==='P')assert(Math.abs(dot(sub(v,o),n))<1e-5,b.name+' plane '+f.id);
  if(type==='Y')assert(Math.abs(norm(cross(sub(v,o),n))-r)<1e-5,b.name+' cylinder '+f.id);
 }
 const t=mesh(b),data=new DataView(stl(t,b.kind,b.printFrame)),edges=new Map();
 let volume=0;
 for(let i=84;i<data.byteLength;i+=50){
  const [a,c,d]=[12,24,36].map(k=>[0,4,8].map(j=>data.getFloat32(i+k+j,true)));
  assert(Math.min(a[2],c[2],d[2])>=0);
  assert(norm(cross(sub(c,a),sub(d,a)))>1e-10,b.name+' degenerate '+[a,c,d]);
  volume+=dot(a,cross(c,d))/6;
  for(const [u,v] of [[a,c],[c,d],[d,a]]){
   const k=u+'|'+v;assert(!edges.has(k),b.name+' duplicate '+k);edges.set(k,v+'|'+u);
  }
  if(b.spec&&b.variant&&Math.max(a[2],c[2],d[2])>.0001){
   const normal=unit(cross(sub(c,a),sub(d,a)));
   assert(normal[2]>=-Math.SQRT1_2-.0001,b.name+' unsupported '+normal);
  }
 }
 for(const k of edges.values())assert(edges.has(k),b.name+' open '+k);
 assert(volume>0);
 return printMesh(t,b.kind,b.printFrame);
}
for(const pinType of pinTypes)for(const lidStyle of ['classic','flat']){
 const p={...initial,pinType,lidStyle},set=build(p);
 const pins=set.filter(b=>b.spec),clips=set.filter(b=>b.kind===8);
 assert.equal(pins.length,screwSize(p)?0:pinType==='split'?16:8);
 assert.equal(clips.length,screwSize(p)?0:8);
 const cad=stepFile(set,p);
 assert.equal(cad.match(/MANIFOLD_SOLID_BREP/g).length,set.length);
 assert(!/NaN|undefined|Infinity/.test(cad));
 for(const b of set){
  const t=verify(b);
  if(b.spec&&pinType!=='round'){
   assert(Math.abs(range(t.flat(),0)[1]-range(t.flat(),0)[0]-b.spec.total)<1e-6);
   const bed=t.filter(f=>f.every(q=>q[2]<1e-6)).flat();
   assert(Math.abs(range(bed,0)[1]-range(bed,0)[0]-b.spec.total)<1e-6);
   assert(b.faces.some(f=>f.id==='Bore'&&Math.abs(dot(f.g[2],b.printFrame[2]))>.9999&&f.g[4]===.5));
  }
  if(screwSize(p)&&b.kind!==2){
   const holes=b.faces.filter(f=>['Bearing','Bore'].includes(f.id));
   assert.equal(holes.length,[10,6,0,1,2][b.kind]);
   const pilots=holes.filter(f=>Math.abs(2*f.g[4]-threadPilot(p))<1e-6);
   assert.equal(pilots.length,b.kind===0&&tappedHinge(p)?p.m:0);
   for(const f of holes)if(!pilots.includes(f))assert(Math.abs(2*f.g[4]-screwBore(p))<1e-6);
  }
 }
 if(pinType==='split')for(let i=0;i<pins.length;i+=2){
  const points=b=>Array.from(new Set(printMesh(mesh(b),b.kind,b.printFrame).flat().map(key))).sort();
  assert.deepEqual(points(pins[i]),points(pins[i+1]));
  assert(norm(sub(pins[i].eye.center,pins[i+1].eye.center))<1e-6);
 }
 console.log('OK',pinType,lidStyle);
}
for(const pinType of pinTypes.slice(1)){
 for(const mount of ['left','right','top']){
  const p={...initial,pinType,mount,lidStyle:mount==='left'?'classic':'flat',screwGap:.5,clearance:.45,wire:1.2,keepers:false,thick:12,bore:4.5};
  const set=build(p);assert(!set.some(b=>b.kind===8));set.forEach(verify);
  if(mount==='top'&&screwSize(p))assert.equal(set[1].faces.filter(f=>f.id==='Bearing'&&f.g[4]===threadPilot(p)/2).length,2);
 }
 for(const lidStyle of ['classic','flat']){
  const p=standardCase({...start250(initial),pinType,l:41.48,w:27.48,h:30,lidStyle});
  assert.equal(p.pinType,pinType);build(p).forEach(verify);
 }
}
assert.throws(()=>build({...initial,pinType:'m4',screwGap:-.1}));
assert.throws(()=>build({...initial,pinType:'bad'}));
assert.equal(build({...initial,pinType:'m4',pins:false}).length,6);
console.log('OK side and lid handles, small stacks, limits and legacy switch');

// Model the purchased hardware only in the fit test. The delivered print
// files must not include metal parts. Orient a nut flat toward the case.
const {prepared,checkFit,collision}=require('./fit-helpers.cjs');
function hardware(p){
 const d=screwSize(p),out=[];
 const rod=(o,n,l,r,count,name)=>{
  const b=solid(name,99),v=unit(cross(n,Z)),u=cross(v,n);
  const a=Array.from({length:count},(_,i)=>{
   const t=i*2*Math.PI/count;return at3(o,u,r*Math.cos(t),v,r*Math.sin(t));
  });
  prism(b,a,mul(n,l));out.push(b);
 };
 const addBolt=(o,n,span,name)=>{
  const tap=name==='hinge'&&tappedHinge(p);
  rod(add(o,mul(n,-.1)),n,tap?span-6.2:span+(d===4?6:5),d/2,48,name);
  if(tap)rod(add(o,mul(n,span-6.2)),n,6.2,threadPilot(p)/2-.02,48,name+' thread core');
  rod(add(o,mul(n,-.05)),neg(n),3,d===4?3.5:2.75,40,name+' head');
  if(!tap)rod(add(o,mul(n,span+.05)),n,d===4?4.7:4,(d===4?(name==='hinge'?6:7):5.5)/Math.sqrt(3),6,name+' nut');
 };
 for(const x of hingeCenters(p))addBolt([x+Math.sign(x)*15,p.w/2+7.86,p.h+2.4+hingeRise(p)],mul(X,-Math.sign(x)),30,'hinge');
 for(const x of clipCenters(p))for(const z of [-5.6,10.4])addBolt([x+Math.sign(x)*15,-p.w/2-6.76,p.h+z],mul(X,-Math.sign(x)),30,z<0?'lower':'upper');
 const g=gripPlan(p);
 for(const s of [-1,1])addBolt(g.local([s*(g.inner+p.arm),0,0]),mul(g.A,-s),p.arm+p.play+p.lug,'grip');
 return out;
}
for(const pinType of pinTypes.slice(1))for(const lidStyle of ['classic','flat']){
 const p={...initial,pinType,lidStyle},set=build(p);
 const moving=screwSize(p)?hardware(p):set.filter(b=>b.spec||b.kind===8);
 for(const latch of set.filter(b=>b.kind===3))for(const shell of set.slice(0,2))
  checkFit(prepared(mesh(latch)),prepared(mesh(shell)),pinType+' latch against '+shell.name);
 const fixed=set.filter(b=>b.kind<5).map(b=>[b,prepared(mesh(b))]);
 for(const b of moving){
  const A=prepared(mesh(b));
  for(const [part,B] of fixed)checkFit(A,B,[pinType,lidStyle,b.name,part.name].join(' '));
  if(b.spec)for(const keeper of moving.filter(v=>v.kind===8&&v.host===b.host&&v.station===b.station))
   checkFit(A,prepared(mesh(keeper)),b.name+' keeper');
 }
 console.log('OK assembled fit',pinType,lidStyle);
}

// Rotate hardware into the lid's frame. The nut flats stay aligned with
// the base, so the nut corners must clear the lid throughout opening.
function rotate(t,o,a){
 const c=Math.cos(a),s=Math.sin(a);
 return t.map(tri=>tri.map(q=>{const [x,y,z]=sub(q,o);return add(o,[x,c*y-s*z,s*y+c*z])}));
}
for(const pinType of ['m3','m4'])for(const lidStyle of ['classic','flat'])for(const hingeEnd of ['tap','through']){
 const p={...initial,pinType,lidStyle,hingeEnd},set=build(p),lid=prepared(mesh(set[1])),latch=prepared(mesh(set[3]));
 const hinge=[0,p.w/2+7.86,p.h+2.4+hingeRise(p)],axis=[0,-p.w/2-6.76,p.h+10.4];
 for(const b of hardware(p).filter(b=>b.name.startsWith('hinge')||b.name==='upper')){
  const raw=mesh(b);
  for(let i=0;i<=30;i++)checkFit(prepared(rotate(raw,b.name==='upper'?axis:hinge,(b.name==='upper'?1.25:1.84)*i/30)),b.name==='upper'?latch:lid,[pinType,lidStyle,i,b.name].join(' '));
 }
 const rod=mesh(hardware(p).find(b=>b.name==='lower'));
 assert(collision(prepared(rotate(rod,axis,.08)).tris,latch.tris),'The lip must catch the screw');
 checkFit(prepared(rotate(rod,axis,.4)),latch,'Released latch');
 const pilots=set[0].faces.filter(f=>f.id==='Bearing'&&Math.abs(2*f.g[4]-threadPilot(p))<1e-6);
 assert.equal(pilots.length,hingeEnd==='tap'?p.m:0);
 console.log('OK screw sweep and snap',pinType,lidStyle,hingeEnd);
}
