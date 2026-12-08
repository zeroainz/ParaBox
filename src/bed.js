// All dimensions are in mm. The optional inset applies on each side.
const defaultBed={width:256,depth:256,inset:3};
function usableBed({width,depth,inset}){
 return {w:width-2*inset,h:depth-2*inset};
}
function validBed(p){
 return !!p&&[p.width,p.depth,p.inset].every(Number.isFinite)&&p.width<=3000&&p.depth<=3000&&p.inset>=0&&Math.min(p.width,p.depth)-2*p.inset>=20;
}
const bedEps=1e-6;
function footprint(tris){
 const points=new Map();
 for(const t of tris)for(const [x,y] of t)points.set(x+','+y,[x,y]);
 const sorted=[...points.values()].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 function chain(v){
  const out=[];
  for(const p of v){
   while(out.length>1){
    const a=out.at(-2),b=out.at(-1);
    if((b[0]-a[0])*(p[1]-a[1])>(b[1]-a[1])*(p[0]-a[0]))break;
    out.pop();
   }
   out.push(p);
  }
  return out.slice(0,-1);
 }
 return chain(sorted).concat(chain(sorted.reverse()));
}
function atAngle(hull,angle,bed){
 const c=Math.cos(angle),s=Math.sin(angle);
 let l=Infinity,r=-Infinity,f=Infinity,b=-Infinity,ix,jx,iy,jy;
 for(const p of hull){
  const x=c*p[0]-s*p[1],y=s*p[0]+c*p[1];
  if(x<l){l=x;ix=p}if(x>r){r=x;jx=p}
  if(y<f){f=y;iy=p}if(y>b){b=y;jy=p}
 }
 const w=r-l,h=b-f;
 return {angle,w,h,cx:(l+r)/2,cy:(f+b)/2,score:Math.max(w/bed.w,h/bed.h),
  fits:w<=bed.w+bedEps&&h<=bed.h+bedEps,ix,jx,iy,jy};
}
// Between successive hull edge directions the four support vertices
// stay fixed. The best fit is at an endpoint or where the two normalised
// spans cross. This catches narrow diagonal fits missed by degree sampling.
function chooseAngle(hull,bed){
 const first=atAngle(hull,0,bed);if(first.fits)return first;
 const side=atAngle(hull,Math.PI/2,bed);if(side.fits)return side;
 let best=first.score<=side.score?first:side;
 const angles=new Set([0,Math.PI/2,Math.PI]);
 for(let i=0;i<hull.length;i++){
  const a=hull[i],b=hull[(i+1)%hull.length],d=Math.atan2(b[1]-a[1],b[0]-a[0]);
  for(const t of [-d,Math.PI/2-d])angles.add((t+Math.PI)%Math.PI);
 }
 const sorted=[...angles].sort((a,b)=>a-b);
 const check=t=>{const v=atAngle(hull,t,bed);if(v.score<best.score-1e-12)best=v};
 for(let i=1;i<sorted.length;i++){
  const lo=sorted[i-1],hi=sorted[i];check(lo);
  const {ix,jx,iy,jy}=atAngle(hull,(lo+hi)/2,bed);
  const A=(jx[0]-ix[0])/bed.w-(jy[1]-iy[1])/bed.h;
  const B=-(jx[1]-ix[1])/bed.w-(jy[0]-iy[0])/bed.h;
  const t=(Math.atan2(-A,B)+Math.PI)%Math.PI;
  if(t>lo&&t<hi)check(t);
 }
 return best;
}
const bedCache=new WeakMap();
function onBed(part,bed){
 let cache=bedCache.get(part);
 if(!cache){
  const raw=printMesh(part.tris||mesh(part),part.kind,part.printFrame);
  cache={raw,hull:footprint(raw)};bedCache.set(part,cache);
 }
 if(cache.w===bed.w&&cache.h===bed.h)return cache.result;
 const fit=chooseAngle(cache.hull,bed),c=Math.cos(fit.angle),s=Math.sin(fit.angle);
 const tris=fit.angle===0?cache.raw:cache.raw.map(t=>t.map(([x,y,z])=>[c*x-s*y-fit.cx,s*x+c*y-fit.cy,z]));
 cache.w=bed.w;cache.h=bed.h;cache.result={...fit,part,tris};
 return cache.result;
}
// Pack non-overlapping envelopes with 4 mm between copies. Keep the exact
// same rotation as the single STL. Give each oversized part its own page.
function packBeds(items,bed){
 const gap=4,pages=[],outside=[];
 for(const item of items.slice().sort((a,b)=>b.w*b.h-a.w*a.h)){
  const {w,h}=item;
  if(!item.fits){outside.push({items:[{...item,x:0,y:0}],outside:true});continue}
  let page,slot,score=Infinity;
  for(const p of pages)for(const r of p.free){
   if(w>r.w+bedEps||h>r.h+bedEps)continue;
   const loss=r.w*r.h-w*h;
   if(loss<score){score=loss;page=p;slot=r}
  }
  if(!page){
   slot={x:0,y:0,w:bed.w,h:bed.h};page={items:[],free:[slot]};pages.push(page);
  }
  const x=slot.x,y=slot.y;
  page.items.push({...item,x:x+w/2,y:y+h/2});
  const next=[];
  for(const r of page.free){
   const right=r.x+r.w,back=r.y+r.h;
   if(x-gap>=right||y-gap>=back||x+w+gap<=r.x||y+h+gap<=r.y){next.push(r);continue}
   if(x-gap>r.x)next.push({...r,w:x-gap-r.x});
   if(y-gap>r.y)next.push({...r,h:y-gap-r.y});
   if(x+w+gap<right)next.push({...r,x:x+w+gap,w:right-x-w-gap});
   if(y+h+gap<back)next.push({...r,y:y+h+gap,h:back-y-h-gap});
  }
  page.free=next.filter((r,i)=>!next.some((s,j)=>i!==j&&s.x<=r.x&&s.y<=r.y&&s.x+s.w>=r.x+r.w&&s.y+s.h>=r.y+r.h&&(j<i||s.w>r.w||s.h>r.h)));
 }
 for(const page of pages){
  const dx=Math.max(...page.items.map(v=>v.x+v.w/2))/2,dy=Math.max(...page.items.map(v=>v.y+v.h/2))/2;
  for(const v of page.items){v.x-=dx;v.y-=dy}
 }
 return outside.concat(pages);
}
