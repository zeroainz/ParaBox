const pinBounds={clearance:[.1,.45],wire:[.65,1.2],head:[4.6,5.8],capH:[1.4,3],slack:[.2,1.2]};
const keeperBounds={keeperFit:[.10,.30],keeperSpring:[.65,1.15],keeperHook:[.36,.65],keeperPull:[5,10]};
// Only replace complete through bores. The open snap profile on the latch
// also contains R1.6 arcs and must retain its original shape.
// Latches print with a vertical axis. Point their relief toward the top
// of the assembled clip. The classic lid prints upside down.
function prepareBearings(b,p){
 const latch=b.kind===3,up=b.kind===1?neg(Z):Z;
 const bores=b.faces.filter(f=>f.g[0]==='Y'&&(latch?f.g[4]===1.6:[1.425,1.7].includes(f.g[4]))&&
  f.loops[0].filter(o=>o.e.g[0]==='C'&&key(start(o))===key(end(o))).length===2);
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
  // Insert the hinge screw from the outside toward the centre. On a
  // centred hinge use the same right-to-left direction as the printed pin.
  let pilot=false;
  if(b.kind===0&&tappedHinge(p)&&ends[0].point[1]>0){
   const x=(ends[0].point[0]+ends[1].point[0])/2;
   pilot=hingeCenters(p).some(c=>Math.abs(x-(c+(c<0?11.9:-11.9)))<1e-5);
  }
  boreHole(b,ends[0].face,ends[1].face,ends[0].point,unit(d),up,norm(d),pilot?threadPilot(p):screwBore(p)||(p.pins&&!latch?3.4:2*f.g[4]),!!screwSize(p));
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
function uprightPin(p,kind,name,o,n,span,nominal,host,station){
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
 checkBounds(p,pinBounds);
 const out=[];
 const makePin=(...args)=>{
  if(!p.pinType||p.pinType==='round')return uprightPin(...args);
  if(p.pinType==='split')out.push(horizontalPin(...args,true));
  return horizontalPin(...args,false);
 };
 for(const [k,count] of [[5,p.m],[6,p.n]]){
  const stations=k===6?clipCenters(p):hingeCenters(p);
  if(count>1&&stations[1]-stations[0]<30+p.capH+p.slack+1.5+p.wire*1.21+1)throw Error(tr(k===5?'m':'n')+' · '+tr('crowded'));
  stations.forEach((x,j)=>{
   const s=x<0?-1:1,axis=mul(X,-s);
   if(k===5)out.push(makePin(p,k,'Hinge pin '+(j+1),[x+s*15,p.w/2+7.86,p.h+2.4+hingeRise(p)],axis,30,3.4,'hinge',j));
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
 checkBounds(p,keeperBounds);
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
 // Horizontal eyes end square. Move the spring tooth past that corner.
 const w=tongue/2,seat=half+(pin.variant ? .34 : .17),top=seat+p.keeperPull;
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
 const axis=pin.direction,up=(['lower','hinge'].includes(pin.host)||(pin.host==='upper'&&isFlat(p)&&docked(p)))?neg(pin.eye.v):pin.eye.v,flat=cross(axis,up);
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

// The selector is independent of the legacy checkbox. Disabled preserves the
// original mixed pilot/clearance holes for existing projects.
const pinTypes=['round','flatD','bevel','split','m3','m4'];
const screwSize=p=>p.pins&&['m3','m4'].includes(p.pinType)?Number(p.pinType[1]):0;
const screwBore=p=>screwSize(p)?screwSize(p)+p.screwGap:0;
const printsPins=p=>p.pins&&!screwSize(p);
const threadPilot=p=>screwSize(p)===4?3.3:2.5;
const tappedHinge=p=>!!screwSize(p)&&(p.hingeEnd==='tap'||(p.hingeEnd==='auto'&&screwSize(p)===4));
function pivotSettings(p){
 if(!screwSize(p))return p;
 if(!['auto','tap','through'].includes(p.hingeEnd))throw Error(tr('badConfig'));
 limits(p.screwGap,.2,.5,'screwGap');
 return {...p,bore:screwBore(p),pilot:threadPilot(p)};
}
// A round through hole along the print normal. The seam belongs only to
// the inside cylindrical face. Both end circles trim their respective faces.
function roundThrough(b,bottom,top,o,n,u,length,r){
 const v=add(o,mul(n,length)),a=add(o,mul(u,r)),c=add(v,mul(u,r));
 const circle=(q,t,rev)=>b.edge(t,t,['C',q,n,u,r],1,rev);
 const seam=rev=>b.edge(a,c,['L'],1,rev);
 bottom.loops.push([circle(o,a,false)]);top.loops.push([circle(v,c,true)]);
 b.faces.push({id:'Bore',g:['Y',o,n,u,r],s:-1,loops:[[circle(o,a,true),seam(false),circle(v,c,false),seam(true)]]});
}
// Extrude a circular crown between two axial stations, optionally adding
// two 45 degree flanks. Leave the underside open for one continuous sole.
function horizontalPin(p,kind,name,o,n,span,nominal,host,station,flip){
 const split=p.pinType==='split',bevel=p.pinType==='bevel',D=nominal-p.clearance,r=D/2;
 const b=solid(name+(split?(flip?' B':' A'):''),kind),u=mul(unit(cross(Z,n)),flip!==(host==='lower')?-1:1),v=cross(n,u);
 // For a wide retaining hole, broaden the foot and lift the bed cut
 // just enough to keep both flanks inside the original bearing circle.
 const half=split?r:bevel?Math.max(r*.72/1.575,p.wire/2+.21):r/Math.SQRT2;
 const h=split?0:bevel?Math.min(r*1.375/1.575,1.34*r-half):r/Math.SQRT2;
 const headR=(kind===7?Math.max(p.head,D+1.6):p.head)/2,L=span+p.slack;
 const mid=p.wire/2+.72,end=mid+p.wire/Math.SQRT2+.94,T=L+end;
 const high=(split ? .28 : .56)*D,w=(split ? .40 : bevel ? 1.16/3.15 : .335)*D;
 if(2*w-p.wire<.64)throw Error(tr('thinEye'));
 const P=(x,y,z)=>at3(o,n,x,u,y,v,z-h),line=(a,c)=>b.edge(a,c,['L'],1,false);
 const face=(x,s,loop)=>b.faces.push({id:'Pin shoulder',g:['P',P(x,0,0),n,u],s,loops:[loop]});
 function crown(x,y,R,ramp){
  const k=h+half,a=ramp?(k+Math.sqrt(2*R*R-k*k))/2:Math.sqrt(R*R-h*h),z=ramp?a-half:0;
  const A=t=>P(t,a,z),B=t=>P(t,-a,z),arc=(t,rev)=>b.edge(A(t),B(t),['C',P(t,0,h),n,u,R],1,rev);
  b.faces.push({id:'Crown',g:['Y',P(x,0,h),n,u,R],s:1,loops:[[arc(x,false),line(B(x),B(y)),arc(y,true),line(A(y),A(x))]]});
  const right=t=>P(t,ramp?half:a,0),left=t=>P(t,ramp?-half:-a,0);
  if(ramp){
   plane(b,[right(x),A(x),A(y),right(y)]);
   plane(b,[B(x),left(x),left(y),B(y)]);
  }
  return {right,left,front:t=>ramp?[line(right(t),A(t)),arc(t,false),line(B(t),left(t))]:[arc(t,false)],
   back:t=>ramp?[line(left(t),B(t)),arc(t,true),line(A(t),right(t))]:[arc(t,true)]};
 }
 const H=-p.capH,head=crown(H,0,headR,false),shaft=crown(0,L,r,bevel);
 face(H,-1,[...head.back(H),line(head.right(H),head.left(H))]);
 face(0,1,[...head.front(0),line(head.left(0),shaft.left(0)),...shaft.back(0),line(shaft.right(0),head.right(0))]);
 // The eye stays within the bearing circle. Its narrow foot follows the
 // same ramps, then vertical walls flank a truly vertical retaining hole.
 const foot=bevel?half-.025*r:w;
 const profile=[[foot,0],...(bevel?[[w,w-foot]]:[]),[w,high],[-w,high],...(bevel?[[-w,w-foot]]:[]),[-foot,0]];
 const ring=x=>profile.map(([y,z])=>P(x,y,z)),a=ring(L),c=ring(T);
 const walls=sleeve(b,a,c,a.length-1);
 plane(b,c,n);
 const back=a.slice().reverse();
 face(L,1,[...shaft.front(L),line(shaft.left(L),back[0]),...back.slice(1).map((q,i)=>line(back[i],q)),line(a[0],shaft.right(L))]);
 const sole=plane(b,[head.left(H),head.left(0),shaft.left(0),shaft.left(L),a.at(-1),c.at(-1),c[0],a[0],shaft.right(L),shaft.right(0),head.right(0),head.right(H)],neg(v));
 roundThrough(b,sole,walls[bevel?2:1],P(L+mid,0,0),v,n,high,p.wire/2);
 b.printFrame=[n,u,v];b.host=host;b.station=station;b.direction=n;b.secondHalf=flip;
 b.eye={center:P(L+mid,0,split?0:high/2),v:Z,half:split?high:high/2,tip:end-mid,mid};
 b.spec={diameter:D,head:2*headR,bearing:span,eyeAt:L+mid,total:T-H};
 b.variant=p.pinType;b.verify();return b;
}

// Preserve bearing wall thickness around M4. The tangent roof ends in
// a short bridge instead of extending its apex into the outer skin.
function compactBore(b,front,back,o,inward,up,length,diam){
 const n=neg(inward),u=cross(up,n),r=diam/2,h=r/Math.SQRT2,z=r+.18,w=2*h-z;
 const ends=[o,add(o,mul(inward,length))];
 const rings=ends.map(c=>[[-h,h],[h,h],[w,z],[-w,z]].map(([x,y])=>at3(c,u,x,up,y)));
 const [A,B,C,D]=rings[0],[E,F,G,H]=rings[1];
 const arc=(i,rev)=>b.edge(rings[i][0],rings[i][1],['C',ends[i],n,u,r],1,rev);
 const line=(a,c)=>b.edge(a,c,['L'],1,false);
 front.loops.push([arc(0,true),line(A,D),line(D,C),line(C,B)]);
 const ring=[arc(1,false),line(F,G),line(G,H),line(H,E)];
 if(back)back.loops.push(ring);
 else b.faces.push({id:'Pilot end',g:['P',ends[1],n,u],s:1,loops:[ring]});
 b.faces.push({id:'Bearing',g:['Y',o,n,u,r],s:-1,loops:[[arc(0,false),line(B,F),arc(1,true),line(E,A)]]});
 plane(b,[B,C,G,F]);plane(b,[C,D,H,G]);plane(b,[D,A,E,H]);
}
function checkScrewSpacing(p,g){
 // Adjacent joints need room for the projecting nut ends on both sides.
 const reach=screwSize(p)===4?6:5;
 for(const [xs,tail] of [[hingeCenters(p),tappedHinge(p) ? .25 : reach],[clipCenters(p),reach]])for(let i=1;i<xs.length;i++){
  const gap=xs[i]-xs[i-1]-30;
  if(gap<(xs[i-1]<0&&xs[i]>=0?2*tail:tail+3))throw Error(tr('boltSpace'));
 }
 if(g&&!g.top&&2*g.center-p.lug<2*reach)throw Error(tr('boltSpace'));
}
// Reuse the outside of the original latch and the full 16 mm axis pitch.
// Resize the open lower seat as well as the upper pivot. The lip must
// catch the shank as the latch swings out. Widen the outer spring for M4.
function screwLatch(original,p,x){
 const b=solid(original.name,3),d=screwSize(p),y=-p.w/2-6.76,z=p.h+10.4;
 const end=original.faces.find(f=>f.g[0]==='P'&&f.loops.length===2&&f.s*f.g[2][0]>.99);
 const chain=end.loops[0],local=q=>[q[1]-y,q[2]-z];
 let i=chain.findIndex(e=>norm(sub(local(start(e)),[.3925,-12.0193]))<.01);
 if(i<0)throw Error(tr('geometry'));
 const profile=[],extra=(d-3)*.52;
 for(let j=0;j<chain.length;j++){
  const edge=chain[(i+j)%chain.length];
  if(norm(sub(local(start(edge)),[3.7997,-17.25]))<.01)break;
  for(const q of samples(edge).slice(0,-1)){
   const [u,v]=local(q),k=Math.max(0,Math.min(1,(-v-6)/8));
   profile.push([u-(u< -1?extra*k:0),v-(v< -17?extra*Math.min(1,(-v-17)/2):0)]);
  }
 }
 const r=d/2+.1,lip=r-(d-.17),a=Math.asin(lip/r),stop=Math.PI*1.5;
 profile.push([3.7997,-17.25],[Math.sqrt(r*r-lip*lip)+.22,-16+lip-.035]);
 for(let j=0;j<=54;j++){
  const t=a+(-stop-a)*j/54;
  profile.push([r*Math.cos(t),-16+r*Math.sin(t)]);
 }
 const ring=t=>profile.map(([u,v])=>[x+t,y+u,z+v]);
 const left=orient(ring(-11.6),X),right=left.map(q=>add(q,[23.2,0,0]));
 const lo=plane(b,left.slice().reverse()),hi=plane(b,right);
 sleeve(b,left,right);
 roundThrough(b,lo,hi,[x-11.6,y,z],X,Y,23.2,screwBore(p)/2);
 b.verify();return b;
}
