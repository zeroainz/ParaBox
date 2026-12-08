// Tessellate the very same trimmed surfaces used by the STEP writer.
// Sample each shared edge once. Full circles keep a seam in parameter space.
const tau=2*Math.PI,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function samples(o){
 const e=o.e;
 if(!e.samples){
  const [t,c,n,x,r,b=r]=e.g,v=[e.a];
  if(t!=='L'){
   const y=cross(n,x),angle=p=>Math.atan2(dot(sub(p,c),y)/b,dot(sub(p,c),x)/r);
   const a=angle(e.a);let d=wrap(angle(e.b)-a);
   if(e.s*d<=1e-9)d+=e.s*tau;
   const count=Math.max(2,Math.ceil(Math.abs(d)*72/tau-1e-7));
   for(let i=1;i<count;i++){const u=a+d*i/count;v.push(add(c,add(mul(x,r*Math.cos(u)),mul(y,b*Math.sin(u)))))}
  }
  v.push(e.b);e.samples=v;
 }
 return o.rev?e.samples.slice().reverse():e.samples;
}
const turn=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x),
 same=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)<1e-8,
 dist2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
function inside(p,l){
 let yes=false;
 for(let i=0,j=l.length-1;i<l.length;j=i++){
  const a=l[i],b=l[j];
  if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)yes=!yes;
 }
 return yes;
}
function bridge(outer,hole){
 let best=Infinity,ii,jj;
 const lines=[outer,hole].flatMap(l=>l.map((p,i)=>[p,l[(i+1)%l.length]]));
 for(let i=0;i<outer.length;i++)for(let j=0;j<hole.length;j++){
  const a=outer[i],b=hole[j],d=dist2(a,b);if(d>=best)continue;
  const mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
  if(!inside(mid,outer)||inside(mid,hole))continue;
  if(lines.some(([c,e])=>c!==a&&e!==a&&c!==b&&e!==b&&turn(a,b,c)*turn(a,b,e)<=0&&turn(c,e,a)*turn(c,e,b)<=0))continue;
  best=d;ii=i;jj=j;
 }
 if(ii===undefined)throw Error(tr('geometry'));
 return [...outer.slice(0,ii+1),...hole.slice(jj),...hole.slice(0,jj+1),...outer.slice(ii)];
}
function triangulate(poly,out,id,curved){
 const eps=1e-9,sign=Math.sign(poly.reduce((s,p,i)=>s+turn({x:0,y:0},p,poly[(i+1)%poly.length]),0));
 // Keep collinear boundary nodes, including the ends of the screw bosses.
 const nodes=poly.map(v=>({v}));let count=nodes.length;
 nodes.forEach((n,i)=>{n.prev=nodes[(i+count-1)%count];n.next=nodes[(i+1)%count]});
 function score(n){
  const a=n.prev.v,b=n.v,c=n.next.v;
  if(sign*turn(a,b,c)<=eps)return Infinity;
  const minX=Math.min(a.x,b.x,c.x)-eps,maxX=Math.max(a.x,b.x,c.x)+eps,minY=Math.min(a.y,b.y,c.y)-eps,maxY=Math.max(a.y,b.y,c.y)+eps;
  for(let q=n.next.next;q!==n.prev;q=q.next){
   const p=q.v;
   if(p.x<minX||p.x>maxX||p.y<minY||p.y>maxY||same(p,a)||same(p,b)||same(p,c))continue;
   if(sign*turn(a,b,p)>=-eps&&sign*turn(b,c,p)>=-eps&&sign*turn(c,a,p)>=-eps)return Infinity;
  }
  return curved?Math.abs(a.x-c.x)+1e-7*dist2(a,c):dist2(a,c);
 }
 nodes.forEach(n=>n.score=score(n));
 while(count>2){
  let n=null,best=Infinity;
  for(const v of nodes)if(!v.gone&&v.score<best){n=v;best=v.score}
  if(!n)throw Error(tr('geometry')+' '+id);
  const a=n.prev,c=n.next;out.push([a.v.p,n.v.p,c.v.p]);n.gone=true;count--;
  if(count===2)break;
  a.next=c;c.prev=a;
  // A removed reflex point may have blocked another ear.
  for(const q of nodes)if(!q.gone&&(q===a||q===c||(!isFinite(q.score)&&sign*turn(q.prev.v,q.v,q.next.v)>eps)))q.score=score(q);
 }
}
function torus(f,out){
 const [,c,n,,,r]=f.g,l=f.loops[0],k=l.findIndex(o=>Math.abs(o.e.g[4]-r)<1e-6);
 const left=samples(l[k]),bottom=samples(l[(k+1)%4]),right=samples(l[(k+2)%4]).slice().reverse(),top=samples(l[(k+3)%4]).slice().reverse();
 const radial=p=>{const v=sub(p,c);return unit(sub(v,mul(n,dot(v,n))))};
 let prev=left;
 for(let i=1;i<bottom.length;i++){
  const u=radial(bottom[i]),col=i===bottom.length-1?right:left.map((p,j)=>{
   if(j===0)return top[i];if(j===left.length-1)return bottom[i];
   const v=sub(p,c),h=dot(v,n);return add(c,add(mul(n,h),mul(u,norm(sub(v,mul(n,h))))));
  });
  for(let j=1;j<col.length;j++)out.push([prev[j-1],prev[j],col[j]],[prev[j-1],col[j],col[j-1]]);
  prev=col;
 }
}
// Join the rectangular rib footprints in order. This avoids a generic
// hole bridge passing through a later footprint on the same wall.
function trackMesh(f,out){
 const k=f.trackAxis,n=mul(f.g[2],f.s);
 const rect=l=>l.map(start).sort((a,b)=>a[2]-b[2]||a[k]-b[k]);
 const [A,B,C,D]=rect(f.loops[0]),holes=f.loops.slice(1).map(rect).sort((a,b)=>a[0][k]-b[0][k]);
 const tri=(a,b,c)=>out.push(orient([a,b,c],n));
 let [l,,u]=holes[0];tri(A,l,u);tri(A,u,C);
 for(const [a,b,c,d] of holes){
  if(a!==l){tri(A,l,a);tri(C,u,c);tri(l,u,a);tri(u,c,a)}
  tri(A,a,b);tri(C,c,d);l=b;u=d;
 }
 tri(A,l,B);tri(C,u,D);tri(B,l,u);tri(B,u,D);
}
function mesh(body){
 const tris=[];
 for(const f of body.faces){
  const [t,c,n,x,r]=f.g,y=cross(n,x);
  if(f.trackAxis!==undefined){trackMesh(f,tris);continue}
  if(t==='T'){torus(f,tris);continue}
  const loops=f.loops.map(l=>{
   let last,angle=0;
   return l.flatMap(o=>samples(o).slice(0,-1)).map(p=>{
    const v=sub(p,c),u=dot(v,x),w=dot(v,y);
    if(t==='P')return {p,x:u,y:w};
    const a=Math.atan2(w,u);if(last!==undefined)angle+=wrap(a-last);last=a;
    return {p,x:angle*(r||1),y:dot(v,n)};
   });
  });
  triangulate(loops.reduce(bridge),tris,f.id,t!=='P');
 }
 return tris;
}
function printMesh(tris,kind,frame){
 // Place the broad flat face on the build plate. Latches lie on one end.
 const rotate=([x,y,z])=>frame?frame.map(axis=>dot([x,y,z],axis)):kind===1?[x,-y,-z]:kind===3?[y,z,x]:[x,y,z];
 const min=[Infinity,Infinity,Infinity],max=min.map(()=>-Infinity);
 for(const tri of tris)for(const p of tri)rotate(p).forEach((a,i)=>{min[i]=Math.min(min[i],a);max[i]=Math.max(max[i],a)});
 const off=[(max[0]+min[0])/2,(max[1]+min[1])/2,min[2]];
 return tris.map(tri=>tri.map(p=>sub(rotate(p),off)));
}
function stl(tris,kind,frame){
 return orientedSTL(printMesh(tris,kind,frame));
}
function orientedSTL(tris){
 const buf=new ArrayBuffer(84+50*tris.length),v=new DataView(buf);new Uint8Array(buf,0,80).set(new TextEncoder().encode("ParaBox adapts Whity printables.com/model/258431 CC BY-NC-SA 4.0"));
 v.setUint32(80,tris.length,true);let pos=84;
 for(const tri of tris){
  const [a,b,c]=tri,n=unit(cross(sub(b,a),sub(c,a)));
  // Centring symmetric trays can leave the same vertex at 0 and ±1e-14.
  // Float32 preserves those tiny offsets, leaving a seam in the STL.
  for(const x of [...n,...a,...b,...c]){v.setFloat32(pos,Math.abs(x)<1e-10?0:x,true);pos+=4}pos+=2;
 }
 return buf;
}
