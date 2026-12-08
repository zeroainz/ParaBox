// Local frames are right handed. Keep every attachment part of the parent's
// shell by trimming the existing flat wall at the exact footprint.
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],neg=v=>mul(v,-1);
const at3=(o,u,a,v,b,w=Z,c=0)=>add(o,add(mul(u,a),add(mul(v,b),mul(w,c))));
const options={mount:'none',pitch:0,axisHeight:0,grip:85,reach:32,arm:10,thick:10,bar:14,lug:6,play:.4,bore:3.4,pilot:2.6,tilt:0,pins:false,pinType:'round',hingeEnd:'auto',screwGap:.4,clearance:.25,wire:1,head:5.4,capH:2,slack:.45,keepers:true,keeperFit:.20,keeperSpring:.85,keeperHook:.50,keeperPull:6};
// Keep the original STEP dimensions separate from the startup and Reset preset.
const modules={classicSeal:1.4,flatSealHeight:2.15,useRibs:true,wall:2.4,floorSkin:2.4,roof:2.4,flatRoof:4,ribsL:2,ribsR:2,leftAt:'',rightAt:'',clipAt:'',hingeAt:'',legacyInset:false,autoPitch:true,lidStyle:'classic',lidChosen:false,classicDrop:5,flatDrop:.3,panelLayout:'',binPitch:45,binWall:1.8,binGap:.3,binLayout:'',fixings:'[]',mixed:false,reverse:false,mateCols:2,mateRows:0,dividers:false,pattern:'grid',cols:3,rows:2,plate:2,slide:.25,drop:5,splitX:'',splitY:'',stack:'off',keyFit:.24};
const initial={...defaults,...options,...modules,l:200,w:150,h:60,t:20,mount:'front',reach:18,pins:true};
function limits(v,a,b,label){if(!Number.isFinite(v)||v<a-1e-7||v>b+1e-7)throw Error(tr(label)+' · '+fmt(a)+' – '+fmt(b))}
function polygonNormal(v){return unit(v.reduce((s,p,i)=>add(s,cross(sub(p,v[0]),sub(v[(i+1)%v.length],v[0]))),[0,0,0]))}
function orient(v,n){return dot(polygonNormal(v),n)>0?v:v.slice().reverse()}
function boundary(b,v){return v.map((p,i)=>b.edge(p,v[(i+1)%v.length],['L'],1,false))}
function plane(b,v,n){
 if(n)v=orient(v,n);
 const f={id:b.name+' '+b.faces.length,g:['P',v[0],polygonNormal(v),unit(sub(v[1],v[0]))],s:1,loops:[boundary(b,v)]};
 b.faces.push(f);return f;
}
function cutLoop(b,f,v){f.loops.push(boundary(b,orient(v,mul(f.g[2],-f.s))))}
function sleeve(b,a,c,skip=-1){
 return a.map((v,i)=>{const j=(i+1)%a.length;return i===skip?null:plane(b,[v,a[j],c[j],c[i]])});
}
// A horizontal bore keeps 270 degrees of its exact circular bearing surface.
// Two tangent lines close the ceiling at 45 degrees in the part's print frame.
function boreHole(b,front,back,o,inward,up,length,diam,compact=false){
 if(compact)return compactBore(b,front,back,o,inward,up,length,diam);
 const n=neg(inward),u=cross(up,n),r=diam/2,h=r/Math.SQRT2;
 const ends=[o,add(o,mul(inward,length))];
 const profiles=ends.map(c=>[at3(c,u,-h,up,h),at3(c,u,h,up,h),add(c,mul(up,r*Math.SQRT2))]);
 const [A,B,C]=profiles[0],[D,E,F]=profiles[1];
 const arc=(i,rev)=>b.edge(profiles[i][0],profiles[i][1],['C',ends[i],n,u,r],1,rev);
 const line=(a,c)=>b.edge(a,c,['L'],1,false);
 front.loops.push([arc(0,true),line(A,C),line(C,B)]);
 const ring=[arc(1,false),line(E,F),line(F,D)];
 if(back)back.loops.push(ring);
 else b.faces.push({id:'Fondo preforo',g:['P',ends[1],n,u],s:1,loops:[ring]});
 b.faces.push({id:'Foro a goccia',g:['Y',o,n,u,r],s:-1,loops:[[arc(0,false),line(B,E),arc(1,true),line(D,A)]]});
 plane(b,[B,C,F,E]);plane(b,[C,A,D,F]);
}
function wallAt(b,n,origin,point){
 return b.faces.find(f=>f.g[0]==='P'&&dot(mul(f.g[2],f.s),n)>.99999&&Math.abs(dot(sub(f.g[1],origin),n))<1e-6&&[0,1,2].every(i=>{
  if(Math.abs(n[i])>.5)return true;
  const [a,c]=range(f.loops[0].map(start),i);return point[i]>a&&point[i]<c;
 }));
}
const handleBounds={arm:[9,18],thick:[9,16],bar:[10,28],reach:[18,160],grip:[30,400],lug:[4.5,10],play:[.15,1.5],bore:[2.8,5],pilot:[2,4],pitch:[0,1990],axisHeight:[0,2000]};
function checkBounds(p,bounds){
 for(const [k,[a,b]] of Object.entries(bounds))limits(p[k],a,b,k);
}
function gripPlan(p){
 p=pivotSettings(p);
 if(p.mount==='none')return null;
 if(!['front','left','right','top'].includes(p.mount))throw Error(tr('unknown'));
 const top=p.mount==='top',front=p.mount==='front',side=p.mount==='left'?-1:1,flatTop=top&&isFlat(p),H=isFlat(p)?lidSurface(p):p.h+p.t+4.8;
 checkBounds(p,handleBounds);limits(p.tilt,top?0:-90,90,'tilt');
 if((screwSize(p)?p.bore/2+.18:p.bore*Math.SQRT2/2)+1.15>p.thick/2-.95)throw Error(tr('thicker'));
 if(p.arm*(Math.SQRT2-1)+p.bore/2+1.3>=10)throw Error(tr('narrow'));
 const R=Math.max(4.8,p.bore*.71+1.8),tail=Math.max(5.4,p.bore/2+3.4);
 const stand=flatTop?4:top?8:Math.max(front?17.8:11,(front?9.2:1.86)+Math.hypot(tail,p.thick/2)+.65);
 const base=flatTop?p.l/2-10:front?p.w/2+2.4:p.l/2+2.4;
 const startZ=4.1+Math.max(0,2.4-((top?p.roof:p.floorSkin)??2.4));
 const minDepth=startZ+stand+R;
 const depth=flatTop?-Math.max(10,p.thick/2+5):top?startZ+stand+1.35+p.pilot/2:p.axisHeight||Math.max(minDepth,Math.min(H/2,p.h+2.4-R-.45));
 if(!top&&depth<minDepth-1e-7)throw Error(tr('minAxis',fmt(Math.ceil(minDepth*100)/100)+' mm'));
 const foot=top?startZ:depth-stand-R;
 const stop=depth+(top?Math.max(4.6,p.pilot/Math.SQRT2+1.6):R);
 if(!flatTop&&stop+.35>(top?p.t:p.h)+2.4)throw Error(tr('minHeight')+' · '+tr(top?'t':'h')+' '+fmt(Math.ceil((stop-2.05)*10)/10)+' mm');
 let rootEnd=Math.min(stop,(top?p.t:p.h)-5.25);
 if(stop-rootEnd<.02)rootEnd=stop;
 const normal=front?neg(Y):mul(X,side),axis=front?X:mul(Y,side);
 const origin=add(mul(normal,base),[0,0,0]),pivot=top?[0,0,H-depth]:add(mul(normal,base+stand),[0,0,depth]);
 let center=0,intervals=[];
 if(!top){
  const margin=p.lug/2+(front?5.7:.45),end=(front?p.l:p.w)/2-5;

  const sweep=Math.max(15,11.6+p.play+p.arm+(screwSize(p)?5:p.pins?p.capH:3)+1-5.7);
  // A symmetric handle needs both brackets clear even with asymmetric stations.
  const occupied=(front?clipCenters(p).map(x=>[Math.abs(x)-sweep,Math.max(Math.abs(x)+15,sweep-Math.abs(x))]):
   ribCenters(p,side).map(x=>[Math.abs(x)-2.5,Math.abs(x)+2.5])).sort((a,b)=>a[0]-b[0]);
  let cursor=0;
  for(const [a,b] of [...occupied,[end,end]]){
   if(a-cursor>=(cursor===0?margin:2*margin))intervals.push([Math.max(cursor===0?0:cursor+margin,8,p.lug/2+5),a-margin]);
   cursor=Math.max(cursor,b);
  }
  intervals=intervals.filter(([a,b])=>b>=a);
  if(!intervals.length)throw Error(tr(front?'noFront':'wider'));
  const target=Math.max(10,(p.grip-p.lug-2*p.play)/2);
  center=p.pitch?p.pitch/2:intervals.map(([a,b])=>Math.min(b,Math.max(a,target))).sort((a,b)=>Math.abs(a-target)-Math.abs(b-target))[0];
  if(!intervals.some(([a,b])=>center>=a-1e-7&&center<=b+1e-7))throw Error(tr('available')+' · '+intervals.map(([a,b])=>fmt(Math.ceil(200*a)/100)+'–'+fmt(Math.floor(200*b)/100)).join(' / '));
 }else{
  if(flatTop&&p.lug<3.5)throw Error(tr('smaller'));
  if(!flatTop&&[-1,1].some(s=>ribCenters(p,s).some(x=>Math.abs(x)<p.lug+2.8)))throw Error(tr('smaller'));
  if(p.pilot>=p.bore-.1)throw Error(tr('pilotSmall'));
 }
 const inner=top?base+stand+p.play:center+p.lug/2+p.play;
 const spread=top?0:Math.max(0,p.grip/2-inner);
 const flare=spread<2?0:spread;
 const wide=inner+flare,neck=front?Math.ceil(Math.max(12,30-(stand-4.36)+p.arm*(Math.SQRT2-1)+1)):10,hand=top?Math.max(depth+p.reach,Math.hypot(p.w/2+12,depth+p.thick/2)+2):neck+flare+p.reach;
 const ang=p.tilt*Math.PI/180,ca=Math.cos(ang),sa=Math.sin(ang);
 const A=top?X:axis,B=top?[0,sa,ca]:add(mul(normal,ca),mul(Z,front?-sa:sa)),C=cross(A,B);
 const local=([a,b,c])=>at3(pivot,A,a,B,b,C,c);
 return {top,front,side,H,R,tail,stand,base,depth,foot,stop,rootEnd,normal,axis,origin,pivot,center,inner,wide,neck,flare,hand,A,B,C,local};
}
function mountTabs(body,p,g){
 if(isFlat(p)&&g.top)return flatHandleTabs(body,p,g);
 const {top,H,base,stand,depth,foot,stop,rootEnd,R,normal,axis,center}=g;
 for(const sign of [-1,1]){
  const n=top?mul(X,sign):normal,u=cross(Z,n),up=top?neg(Z):Z;
  const centerPoint=top?[sign*base,0,H]:add(mul(n,base),mul(axis,sign*center));
  const half=top?p.lug:p.lug/2;
  const P=(x,y,z)=>at3(centerPoint,n,x,u,y,up,z);
  const wall=wallAt(body,n,centerPoint,P(0,0,foot+1));if(!wall)throw Error(tr('geometry'));
  const out=top?stand:stand+R;
  // The relief at the back follows the existing flare of the sealing rim.
  const profile=[[0,foot],[out,foot+out],[out,stop-1.6],[out-1.6,stop]];
  if(rootEnd<stop-.001){
   const relief=Math.min(2.45,(stop-rootEnd)*.65);
   profile.push([relief,stop],[relief,rootEnd+relief]);
  }
  profile.push([0,rootEnd]);
  const sides=[-half,half].map(y=>profile.map(([x,z])=>P(x,y,z)));
  cutLoop(body,wall,[sides[0][0],sides[1][0],sides[1].at(-1),sides[0].at(-1)]);
  const [left,right]=sides.map((v,i)=>plane(body,v,mul(u,i?1:-1)));
  let nose;
  for(let i=0;i<profile.length-1;i++){
   const [x,z]=profile[i],[a,c]=profile[i+1];
   const f=plane(body,[sides[0][i],sides[0][i+1],sides[1][i+1],sides[1][i]],add(mul(n,c-z),mul(up,x-a)));
   if(i===1)nose=f;
  }
  if(top)boreHole(body,nose,null,P(stand,0,depth),neg(n),up,5.25,p.pilot,!!screwSize(p));
  else boreHole(body,right,left,P(stand,half,depth),neg(u),up,2*half,p.bore,!!screwSize(p));
 }
 body.verify();
}
// Offset each straight section to create a continuous 45-degree bevel on
// both broad faces. The inside corners of the U are also cut diagonally.
function inset2(v,d){
 const left=([x,y])=>[-y,x];
 return v.map((p,i)=>{
  const a=left(unit(sub(p,v[(i+v.length-1)%v.length]))),b=left(unit(sub(v[(i+1)%v.length],p)));
  return add(p,mul(add(a,b),d/(1+dot(a,b))));
 });
}
function makeGrip(p,g){
 const b=solid('Handle',4),{inner:i,wide:w,hand:h,neck:k,flare:f,tail:t,local}=g;
 const a=p.arm,T=p.thick/2,bevel=.95,corner=Math.min(5,p.bar*.36),q=a*(Math.SQRT2-1);
 const outside=[[i+a-2,-t],[i+a,-t+2]];
 if(f)outside.push([i+a,k-q],[w+a,k+f-q]);
 outside.push([w+a,h+p.bar-corner],[w+a-corner,h+p.bar]);
 const inside=[[w-3,h],[w,h-3]];
 if(f)inside.push([w,k+f],[i,k]);
 inside.push([i,-t+2],[i+2,-t]);
 const reflect=v=>v.slice().reverse().map(([x,y])=>[-x,y]);
 const v=[...outside,...reflect(outside),...reflect(inside),...inside],inset=inset2(v,bevel);
 const rings=[-T,-T+bevel,T-bevel,T].map((z,j)=>(j===0||j===3?inset:v).map(([x,y])=>local([x,y,z])));
 plane(b,rings[0].slice().reverse());plane(b,rings[3]);
 sleeve(b,rings[0],rings[1]);sleeve(b,rings[1],rings[2]);sleeve(b,rings[2],rings[3]);
 for(const s of [-1,1]){
  const out=mul(g.A,s),o=local([s*(i+a),0,0]),end=local([s*i,0,0]);
  const first=wallAtGrip(b,out,o,g.B),last=wallAtGrip(b,neg(out),end,g.B);
  boreHole(b,first,last,o,neg(out),g.C,a,p.bore,!!screwSize(p));
 }
 b.printFrame=[g.A,g.B,g.C];b.verify();return b;
}
function wallAtGrip(b,n,o,along){
 const f=b.faces.find(f=>dot(f.g[2],n)>.999999&&Math.abs(dot(sub(f.g[1],o),n))<1e-6&&
  Math.min(...f.loops[0].map(e=>dot(sub(start(e),o),along)))<0&&Math.max(...f.loops[0].map(e=>dot(sub(start(e),o),along)))>0);
 if(!f)throw Error(tr('armLength'));
 return f;
}
