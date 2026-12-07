const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
vm.runInThisContext('const messages='+JSON.stringify(require('./dictionaries.cjs')));
for(const f of ['i18n','template','model','handle','pins','mesh','step'])vm.runInThisContext(fs.readFileSync(__dirname+'/'+f+'.js','utf8'),{filename:f});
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
for(const p of cases){
 const bodies=build(p),pins=p.pins?p.m+2*p.n+(['front','left','right'].includes(p.mount)?2:0):0;
 const keepers=p.keepers===false?0:pins;
 assert.equal(bodies.length,3+p.n+(p.mount&&p.mount!=='none'?1:0)+pins+keepers);
 assert.equal(bodies.filter(b=>b.kind===8).length,keepers);
 let keeperShape;
 if(p===defaults)assert.deepEqual(bodies.map(b=>b.faces.length),[305,277,18,17,17]);
 const step=stepFile(bodies,p);assert.equal(step.match(/MANIFOLD_SOLID_BREP/g).length,bodies.length);assert(!/NaN|undefined|Infinity/.test(step));
 for(const b of bodies){
  const tris=mesh(b),v=new DataView(stl(tris,b.kind,b.printFrame)),edges=new Map();let volume=0;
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

