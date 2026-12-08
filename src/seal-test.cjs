const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
vm.runInThisContext('const messages='+JSON.stringify(require('./dictionaries.cjs')));
for(const f of ['i18n','template','model','shell','flat','handle','modular','organizer','dock','pins','mesh','step','bed'])
 vm.runInThisContext(fs.readFileSync(__dirname+'/'+f+'.js','utf8'),{filename:f});
const near=(x,y)=>assert(Math.abs(x-y)<1e-5,x+' vs '+y);
function span(t,i){
 const a=t.flat().map(v=>v[i]);
 return [Math.min(...a),Math.max(...a)];
}
function checkSTL(t,height){
 const data=new DataView(stl(t,2)),edges=new Set(),zs=[];
 for(let i=84;i<data.byteLength;i+=50){
  const tri=[12,24,36].map(k=>[0,4,8].map(j=>data.getFloat32(i+k+j,true)));
  const [a,b,c]=tri;assert(norm(cross(sub(b,a),sub(c,a)))>1e-10);
  tri.forEach((v,j)=>{
   zs.push(v[2]);const key=v+'|'+tri[(j+1)%3];assert(!edges.has(key));edges.add(key);
  });
 }
 for(const k of edges)assert(edges.has(k.split('|').reverse().join('|')));
 near(Math.min(...zs),0);near(Math.max(...zs),height);
}
for(const base of [initial,{...start250(initial),wall:3.2,floorSkin:3.6}]){
 for(const [lidStyle,field,low,standard,high,gap] of [
  ['classic','classicSeal',1.2,1.4,1.5,1.1],['flat','flatSealHeight',2.05,2.15,2.30,2]
 ]){
  const p={...base,lidStyle,lidChosen:true};delete p.classicSeal;delete p.flatSealHeight;
  const ref=build(p).slice(0,3).map(b=>mesh(b));
  near(sealHeight(p),standard);
  for(const height of [low,standard,high,(low+high)/2]){
   const q={...p,[field]:height},bodies=build(q),g=bodies[2],t=mesh(g);
   near(sealOverlap(q),height-gap);g.verify();
   for(let i=0;i<2;i++){
    assert.deepEqual(mesh(bodies[i]),ref[i]);assert.deepEqual(span(t,i),span(ref[2],i));
   }
   if(height===standard)assert.deepEqual(t,ref[2]);
   const [z,top]=span(t,2);near(z,p.h+.4);near(top-z,height);
   for(const f of g.faces)for(const v of f.loops.flat().map(start)){
    const [type,o,n,,r]=f.g;
    if(type==='P')near(dot(sub(v,o),n),0);
    if(type==='Y')near(norm(cross(sub(v,o),n)),r);
   }
   checkSTL(t,height);assert.match(stepFile([g],q),/MANIFOLD_SOLID_BREP/);
  }
  for(const v of [low-.01,high+.01,NaN])assert.throws(()=>build({...p,[field]:v}));
 }
}
console.log('OK gasket limits, legacy defaults, rigid shells, STEP surfaces and closed flat STL in both families');
