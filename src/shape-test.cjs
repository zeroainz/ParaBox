const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
vm.runInThisContext('const messages='+JSON.stringify(require('./dictionaries.cjs')));
for(const f of ['i18n','template','model','shell','flat','handle','modular','organizer','dock','pins','mesh','step'])
 vm.runInThisContext(fs.readFileSync(__dirname+'/'+f+'.js','utf8'),{filename:f});
function verify(b){
 b.verify();
 const tris=mesh(b),edges=new Set(),file=new DataView(stl(tris,b.kind,b.printFrame));let volume=0;
 for(let i=84;i<file.byteLength;i+=50){
  const tri=[12,24,36].map(k=>[0,4,8].map(j=>file.getFloat32(i+k+j,true)));
  const [a,c,d]=tri,n=cross(sub(c,a),sub(d,a));
  assert(norm(n)>1e-8,'degenerate '+b.name);volume+=dot(a,cross(c,d))/6;
  if(b.kind===16&&Math.max(a[2],c[2],d[2])>1e-5)assert(unit(n)[2]>=-Math.SQRT1_2-1e-5,'overhang '+tri);
  tri.forEach((v,j)=>{const k=v+'|'+tri[(j+1)%3];assert(!edges.has(k),k);edges.add(k)});
 }
 assert(volume>0);
 for(const e of edges)assert(edges.has(e.split('|').reverse().join('|')),'open '+e);
 for(const f of b.faces)if(f.g[0]==='P')for(const o of f.loops.flat())
  assert(Math.abs(dot(sub(start(o),f.g[1]),f.g[2]))<1e-6,'nonplanar STEP '+f.id);
}
const p=normalized({...initial,mount:'none',dividers:true,autoPitch:false,binPitch:30,l:90,w:90,n:1,m:1,cols:3,rows:3});
for(const r of [[0,0,2,2,'1110'],[0,0,2,2,'0111'],[0,0,2,2,'1011'],[0,0,2,2,'1101'],[0,0,3,3,'010010111'],[0,0,3,3,'111101101'],[0,0,3,3,'110011110'],[0,0,3,3]]){
 const layout=JSON.stringify([r]);
 for(const [binWall,binPitch] of [[1.2,20],[3,30]]){
  const q={...p,pattern:'bins',binWall,binPitch,binLayout:layout};
  const b=build(q).find(b=>b.kind===16);verify(b);
  assert(!/NaN|undefined|Infinity/.test(stepFile([b],q)));
 }
 const q={...p,pattern:'grid',panelLayout:layout,splitX:'1 2 3',splitY:'2 3 1'};
 const g=panelRegions(q,divisionPlan(q));assert.equal(g.regions.length,10-regionCells(r).length);
 const parts=build(q);for(const b of parts.filter(b=>b.kind===17))verify(b);
 assert.equal(parts.some(b=>b.kind===17),!!r[4]);
}
for(const mask of ['100010001','111101111','001110111','110011000','11100000?']){
 const layout=JSON.stringify([[0,0,3,3,mask]]);
 assert.throws(()=>binPlan({...p,binLayout:layout}));
 assert.throws(()=>panelRegions({...p,panelLayout:layout},divisionPlan(p)));
}
console.log('OK irregular trays and frames, STEP planes, closed STL, slopes, invalid selections');
