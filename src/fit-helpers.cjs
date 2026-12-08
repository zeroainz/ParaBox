function crosses([a,b,c],tri){
 const ab=sub(b,a),ac=sub(c,a),n=cross(ab,ac),eps=1e-7;
 for(let i=0;i<3;i++){
  const u=tri[i],v=tri[(i+1)%3],s=dot(sub(u,a),n),t=dot(sub(v,a),n);
  if(s*t>=0||Math.min(Math.abs(s),Math.abs(t))<eps*norm(n))continue;
  const q=add(u,mul(sub(v,u),s/(s-t)));
  if([[a,b],[b,c],[c,a]].every(([x,y])=>dot(cross(sub(y,x),sub(q,x)),n)>eps*dot(n,n)))return true;
 }
 return false;
}
const prep=tris=>tris.map(t=>({t,r:[0,1,2].map(i=>range(t,i))}));
function collision(A,B){
 for(const a of A)for(const b of B){
  if(!a.r.every(([l,h],i)=>l<=b.r[i][1]&&h>=b.r[i][0]))continue;
  if(crosses(a.t,b.t)||crosses(b.t,a.t))return [a.t,b.t];
 }
 return null;
}
const shift=(tris,v)=>tris.map(t=>t.map(q=>add(q,v)));
function prepared(tris){
 const pts=tris.flat();return {r:[0,1,2].map(i=>range(pts,i)),tris:prep(tris)};
}
function checkFit(A,B,label){
 if(!A.r.every(([l,h],i)=>l<=B.r[i][1]&&h>=B.r[i][0]))return;
 const narrow=(a,b)=>a.tris.filter(t=>t.r.every(([l,h],i)=>l<=b.r[i][1]&&h>=b.r[i][0]));
 const hit=collision(narrow(A,B),narrow(B,A));if(hit)throw Error(label+' '+JSON.stringify(hit));
}
module.exports={crosses,prep,collision,shift,prepared,checkFit};
