const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
vm.runInThisContext('const messages='+JSON.stringify(require('./dictionaries.cjs')));
for(const f of ['i18n','template','model','shell','flat','handle','modular','organizer','dock','pins','mesh','bed'])
 vm.runInThisContext(fs.readFileSync(__dirname+'/'+f+'.js','utf8'),{filename:f});
const bed=usableBed(defaultBed);
assert.deepEqual(bed,{w:250,h:250});
assert(!validBed({width:180,depth:200,inset:90}));
const rect=(x,y)=>[[0,0],[x,0],[x,y],[0,y]];
assert(chooseAngle(rect(250,250),bed).fits);
assert(!chooseAngle(rect(251,250),bed).fits);
assert.equal(chooseAngle(rect(200,100),{w:100,h:200}).angle,Math.PI/2);
const diagonal=chooseAngle(rect(340,13),bed);
assert(diagonal.fits&&Math.abs(diagonal.angle-Math.PI/4)<1e-6);
assert(!chooseAngle(rect(341,14),bed).fits);
const items=build(initial).map(b=>onBed(b,bed)),pages=packBeds(items,bed);
assert(pages.length>1&&pages.flatMap(v=>v.items).length===items.length);
for(const page of pages)for(const a of page.items){
 assert(a.fits&&Math.abs(a.x)+a.w/2<=125+bedEps&&Math.abs(a.y)+a.h/2<=125+bedEps);
 for(const b of page.items)if(a!==b)assert(Math.abs(a.x-b.x)>=(a.w+b.w)/2+4-bedEps||Math.abs(a.y-b.y)>=(a.h+b.h)/2+4-bedEps);
}
const base=items[0].part,small={w:190,h:215},rot=onBed(base,small);
assert(rot.fits&&rot.angle===Math.PI/2);
const dv=new DataView(orientedSTL(rot.tris));
for(let i=84;i<dv.byteLength;i+=50)for(const k of [12,24,36]){
 assert(Math.abs(dv.getFloat32(i+k,true))<=95&&Math.abs(dv.getFloat32(i+k+4,true))<=107.5&&dv.getFloat32(i+k+8,true)>=0);
}
const large=build({...start250(initial),l:191.48,w:277.48,stack:'dock',lidStyle:'flat'});
const pages2=packBeds(large.map(b=>onBed(b,bed)),bed);
assert(pages2[0].outside&&pages2[0].items.length===1);
assert(large.every(b=>onBed(b,{w:300,h:300}).fits));
console.log('OK diagonal fit, margins, spacing, rotated STL and oversized stack');

const full=start250(initial);
assert.deepEqual([full.l,full.w,full.mount],[241.48,227.48,'none']);
for(const lidStyle of ['classic','flat'])for(const l of stock.l.slice(0,5))for(const w of stock.w.slice(0,5))for(const bolt of [3,4]){
 const p=standardCase({...full,l,w,lidStyle,fixings:JSON.stringify([{foot:boltDefaults(bolt),spring:boltDefaults(bolt)}])});
 const bodies=build(p);
 assert(bodies.every(b=>onBed(b,bed).fits));
 for(const b of bodies.slice(0,2)){
  const v=onBed(b,bed);
  assert(Math.abs(v.w-l-(b.kind===1&&isFlat(p)?7.4:8.52))<1e-5);
  assert(Math.abs(v.h-w-22.52)<1e-5);
 }
 const pts=bodies.flatMap(mesh).flat(),[a,b]=range(pts,1);
 if(w===full.w)assert(b-a>250,'Detached hardware may project outside the plate after assembly');
}
assert(!onBed(build(full)[0],{w:249.99,h:250}).fits);
console.log('OK all footprints up to 250 mm with both lids and M3/M4 hardware');

// Measure actual shell meshes and the inner floor and roof at all 100 footprints.
let count=0;
for(const l of stock.l)for(const w of stock.w)for(const lidStyle of ['classic','flat']){
 const h=stock.h[count%20],t=stock.t[(count*7+1)%20],p=standardCase({...start250(initial),l,w,h,t,lidStyle,mixed:true});
 const parts=build(p);
 for(const b of parts.slice(0,2)){
  const v=mesh(b).flat(),span=i=>{const [a,c]=range(v,i);return c-a};
  assert(Math.abs(span(0)-outerXY(p)[0]+(b.kind&&isFlat(p)?1.12:0))<1e-6);
  assert(Math.abs(span(1)-outerXY(p)[1])<1e-6);
  if(!b.kind||!isFlat(p)){
   const inner=b.faces.find(f=>f.id===(b.kind?11787:11540));
   assert(Math.abs(inner.g[1][2]-(b.kind?h+t+2.4:2.4))<1e-6);
  }
 }
 const g=dockPlan(p);assert.equal(g.xs.length,outerXY(p)[0]/50);assert.equal(g.ys.length,outerXY(p)[1]/50);
 count++;
}
console.log(count,'shell pairs checked');
