// Replace only the complete transverse bores of the original mounting ears.
// The lid prints upside down, so its 45-degree roofs point toward world -Z.
// Preserve the circular seat and snap profile of the separately printed clip.
function prepareBearings(b){
 const bores=b.faces.filter(f=>f.g[0]==='Y'&&[1.425,1.7].includes(f.g[4]));
 const removed=new Set();
 for(const f of bores){
  const rings=f.loops[0].filter(o=>o.e.g[0]==='C');
  const ends=rings.map(o=>{
   const face=b.faces.find(a=>a!==f&&a.loops.some(l=>l.length===1&&l[0].e===o.e));
   if(!face)throw Error(tr('geometry'));
   face.loops=face.loops.filter(l=>l[0].e!==o.e);
   return {face,point:o.e.g[1]};
  });
  for(const o of f.loops[0])removed.add(o.e);
  b.faces.splice(b.faces.indexOf(f),1);
  const d=sub(ends[1].point,ends[0].point);
  boreHole(b,ends[0].face,ends[1].face,ends[0].point,unit(d),b.kind===0?Z:neg(Z),norm(d),3.4);
 }
 for(const [k,e] of b.edges)if(removed.has(e))b.edges.delete(k);
 b.verify();
}
function roundSection(b,o,n,u,r,length){
 const c=add(o,mul(n,length)),a=add(o,mul(u,r)),d=add(c,mul(u,r));
 const circle=(v,p,rev)=>b.edge(v,v,['C',p,n,u,r],1,rev);
 const seam=rev=>b.edge(a,d,['L'],1,rev);
 b.faces.push({id:'Cilindro',g:['Y',o,n,u,r],s:1,loops:[[circle(a,o,false),seam(false),circle(d,c,true),seam(true)]]});
 return {bottom:circle(a,o,true),top:circle(d,c,false)};
}
function roundPlane(b,p,n,u,edge,holes=[]){
 const f={id:'Spallamento',g:['P',p,n,u],s:1,loops:[[edge],...holes]};b.faces.push(f);return f;
}
// The flattened eye is wholly inside the shaft diameter, so it passes through
// every bearing. The head lies flat on the bed, the eye roof rises at 45 deg.
function makePin(p,kind,name,o,n,span,nominal,host,station){
 const b=solid(name,kind),D=nominal-p.clearance,h=p.capH,r=D/2;
 const u=Math.abs(n[2])<.5?unit(cross(Z,n)):X,v=cross(n,u);
 const L=span+p.slack,half=.28*D,wide=.40*D,eye=p.wire;
 if(2*wide-eye<1.1)throw Error(tr('thinEye'));
 const mid=eye/2+.72,end=mid+eye/Math.SQRT2+.94;
 const P=(x,y,z)=>at3(o,u,x,v,y,n,z);
 const headR=(kind===7?Math.max(p.head,D+1.6):p.head)/2;
 const head=roundSection(b,P(0,0,-h),n,u,headR,h),shaft=roundSection(b,o,n,u,r,L);
 roundPlane(b,P(0,0,-h),neg(n),u,head.bottom);
 roundPlane(b,o,n,u,head.top,[[shaft.bottom]]);
 const shoulder=roundPlane(b,P(0,0,L),n,u,shaft.top);
 const rect=(z,cut)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>P(x*(wide-cut),y*(half-cut),z));
 const a=rect(L,0),c=rect(L+end-.28,0),d=rect(L+end,.28);
 cutLoop(b,shoulder,a);const walls=sleeve(b,a,c);sleeve(b,c,d);plane(b,d);
 boreHole(b,walls[2],walls[0],P(0,half,L+mid),neg(v),n,2*half,eye);
 b.printFrame=[u,v,n];b.host=host;b.station=station;b.direction=n;
 b.eye={center:P(0,0,L+mid),v,half,tip:end-mid,mid};
 b.spec={diameter:D,head:2*headR,bearing:span,eyeAt:L+mid,total:h+L+end};
 b.verify();return b;
}
function pinSet(p,g){
 for(const [k,a,b] of [['clearance',.1,.45],['wire',.65,1.2],['head',4.6,5.8],['capH',1.4,3],['slack',.2,1.2]])limits(p[k],a,b,k);
 const out=[];
 for(const [k,count] of [[5,p.m],[6,p.n]]){
  const stations=k===6?clipCenters(p):centers(p.l,count);
  if(count>1&&stations[1]-stations[0]<30+p.capH+p.slack+1.5+p.wire*1.21+1)throw Error(tr(k===5?'m':'n')+' · '+tr('crowded'));
  stations.forEach((x,j)=>{
   const s=x<0?-1:1,axis=mul(X,-s);
   if(k===5)out.push(makePin(p,k,'Hinge pin '+(j+1),[x+s*15,p.w/2+7.86,p.h+2.4],axis,30,3.4,'hinge',j));
   else for(const upper of [false,true])out.push(makePin(p,k,'Latch pin '+(upper?'upper ':'lower ')+(j+1),[x+s*15,-p.w/2-6.76,p.h+(upper?10.4:-5.6)],axis,30,3.2,upper?'upper':'lower',j));
  });
 }
 if(g&&!g.top)for(const s of [-1,1]){
  out.push(makePin(p,7,'Handle pin '+(s<0?1:2),g.local([s*(g.inner+p.arm),0,0]),mul(g.A,-s),p.arm+p.play+p.lug,p.bore,'grip',s));
 }
 return out;
}

// Flat R-shaped keeper. Only its straight tongue enters the pin. The outside
// leaf flexes over the end of the eye and the tooth seats beyond the far flat.
// A single size serves every pin in a given assembly.
function keeperDimensions(p,pins){
 limits(p.keeperFit,.10,.30,'keeperFit');
 limits(p.keeperSpring,.65,1.15,'keeperSpring');
 limits(p.keeperHook,.36,.65,'keeperHook');
 limits(p.keeperPull,5,10,'keeperPull');
 const available=p.wire-p.keeperFit;
 const tongue=+(available*.625).toFixed(3),thickness=+(available*.75).toFixed(3);
 if(tongue<.32||thickness<.39)throw Error(tr('thinClip'));
 const half=Math.max(.90,...pins.map(b=>b.eye.half));
 const tip=pins[0].eye.tip,mid=pins[0].eye.mid;
 if(p.keeperHook<(p.wire-tongue)/2+.09)throw Error(tr('tooth'));
 return {tongue,thickness,half,tip,mid};
}
// Soften the root of the spring in its own print plane, with no bridges.
function softenOutline(poly){
 return poly.flatMap(([x,y,r=0],i)=>{
  if(!r)return [[x,y]];
  const p=[x,y],a=poly[(i+poly.length-1)%poly.length].slice(0,2),b=poly[(i+1)%poly.length].slice(0,2);
  const trim=Math.min(r,norm(sub(a,p))*.47,norm(sub(b,p))*.47);
  const u=add(p,mul(unit(sub(a,p)),trim)),v=add(p,mul(unit(sub(b,p)),trim));
  return Array.from({length:6},(_,j)=>{
   const t=j/5;
   return add(add(mul(u,(1-t)**2),mul(p,2*t*(1-t))),mul(v,t*t));
  });
 });
}
function makeKeeper(p,pin,d){
 const b=solid('R-clip - '+pin.name,8);
 const {tongue,thickness,half,tip,mid}=d;
 const w=tongue/2,seat=half+.17,top=seat+p.keeperPull;
 const flank=tip+.20,outer=flank+p.keeperSpring,tooth=tip-p.keeperHook;
 const bottom=-seat-1.91,back=-mid+.14,pad=Math.max(.50,w+.18);
 // Orient the outline in the local print frame before extruding.
 const contour=softenOutline([
  [-w,bottom+.33],[0,bottom,.08],[w,bottom+.33],
  [w,seat,.10],[pad,seat,.12],[pad,top-1.18,.53],
  [flank,top-1.18,.53],[flank,-seat+.27,.12],
  [tooth,-seat,.065],[tooth,-seat-.26,.09],
  [flank+.16,-seat-1.22,.10],[outer,-seat-.95,.17],
  [outer,top,.75],[back,top,.76],[back,seat,.16],[-w,seat,.10]
 ]);
 const axis=pin.direction,up=['lower','hinge'].includes(pin.host)?neg(pin.eye.v):pin.eye.v,flat=cross(axis,up);
 const P=(x,y,z)=>at3(pin.eye.center,axis,x,up,y,flat,z);
 const low=orient(contour.map(([x,y])=>P(x,y,-thickness/2)),flat);
 const high=low.map(v=>add(v,mul(flat,thickness)));
 plane(b,low.slice().reverse());plane(b,high);sleeve(b,low,high);
 b.printFrame=[axis,up,flat];b.host=pin.host;b.station=pin.station;
 b.direction=axis;b.release=up;b.parentKind=pin.kind;b.keeper=d;
 b.verify();return b;
}
function makeKeepers(p,pins){
 const d=keeperDimensions(p,pins);
 // Reserve room for the two inward-facing leaves, including their flex travel.
 const positions=pins.map(pin=>({pin,tip:add(pin.eye.center,mul(pin.direction,d.tip+.20+p.keeperSpring+p.keeperHook+.15))}));
 for(let i=0;i<positions.length;i++)for(let j=0;j<i;j++){
  const a=positions[i],b=positions[j];
  if(a.pin.host!==b.pin.host)continue;
  const axis=a.pin.direction,delta=sub(b.pin.eye.center,a.pin.eye.center);
  const space=dot(delta,axis);
  const need=d.tip+.20+p.keeperSpring+p.keeperHook+.15;
  const facing=dot(axis,b.pin.direction)<0;
  if(facing&&space>0&&dot(sub(b.tip,a.tip),axis)<.25)throw Error(tr('opposed'));
  if(!facing&&Math.abs(space)<a.pin.spec.eyeAt+p.capH+need+.25)throw Error(tr('neighbour'));
 }
 return pins.map(pin=>makeKeeper(p,pin,d));
}
