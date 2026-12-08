// Orthographic CAD viewport. All display transforms are independent of exports.
const palette=[];
const spin=(p,a)=>[p[0],p[1]*Math.cos(a)-p[2]*Math.sin(a),p[1]*Math.sin(a)+p[2]*Math.cos(a)];
function displayPoint(p,k,mode,d,amount,part,angle=1.84){
 const gap=Math.max(20,Math.min(d.l,d.w*1.7)*.23)*amount;
 if(k===14||k===15)return mode==='explode'?add(p,[0,k===15?-gap:0,-gap]):p;
 if(k===16||k===17)return mode==='explode'?add(p,[0,0,d.h+gap]):p;
 const lift=d.dividers?(d.h-d.drop)*2+gap*2:0;
 if(mode==='explode'&&(k===9||k===10))return add(p,[0,0,d.h+gap+(k===10?d.h-d.drop+gap:0)]);
 if(mode==='explode'&&(k===1||k===2||k===3||part.host==='upper'||(k===4&&d.mount==='top'))&&k!==8)p=add(p,[0,0,lift]);
 if(k===8){
  const q=mode==='explode'?add(p,mul(part.release,12)):p;
  return displayPoint(q,part.parentKind,mode,d,amount,part,angle);
 }
 const hinge=[0,d.w/2+7.86,d.h+2.4+hingeRise(d)],pivot=[0,-d.w/2-6.76,d.h+10.4];
 const around=(v,o,a)=>add(o,spin(sub(v,o),a));
 if(mode==='open'&&(k===1||k===3||(k===4&&d.mount==='top')||part.host==='upper')){
  if(k===3)p=around(p,pivot,-1.25*amount);
  return around(p,hinge,-angle*amount);
 }
 if(mode==='explode'){
  if(part.secondHalf)p=add(p,mul(part.printFrame[2],6));
  const gap=Math.max(20,Math.min(d.l,d.w*1.7)*.23)*amount;
  if(k===4||k===7){
   const v=d.mount==='top'?[0,0,3.25*gap]:d.mount==='front'?[0,-1.7*gap,0]:[(d.mount==='left'?-1:1)*gap*1.55,0,0];
   return add(p,k===7?add(v,mul(part.direction,-22)):v);
  }
  if(k===5||k===6){
   const off=k===5?[0,gap*.85,gap*.4]:[0,-gap*.38,part.host==='upper'?gap*2:0];
   return add(add(p,off),mul(part.direction,-9));
  }
  return add(p,[[0,0,0],[0,0,2*gap],[0,0,gap],[0,-gap*.85,gap*.65]][k]);
 }
 return p;
}
function gpu(canvas){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,preserveDrawingBuffer:true});
 if(!gl)return null;
 function program(v,f){
  const p=gl.createProgram();
  for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
   const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(h);
   if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));
   gl.attachShader(p,h);
  }
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  return p;
 }
 const draw=program(`
 layout(location=0) in vec3 pos;layout(location=1) in vec3 normal;layout(location=2) in vec3 color;layout(location=3) in float style;
 uniform mat3 basis;uniform vec3 center,scale;uniform vec2 pan;
 out vec3 N,C,W;out vec2 xy;flat out float pattern;
 void main(){vec3 p=basis*(pos-center);gl_Position=vec4(p*scale+vec3(pan,0.),1.);N=basis*normal;W=normal;C=color;xy=pos.xy;pattern=style;}`,`
 in vec3 N,C,W;in vec2 xy;flat in float pattern;uniform vec2 bedHalf;uniform float dpi;out vec4 frag;
 void main(){
  vec3 n=normalize(N),l=normalize(vec3(-.55,.65,.58));
  float key=max(0.,dot(n,l)),sky=.5+.5*W.z;
  float rim=pow(1.-abs(n.z),3.);
  float spec=pow(max(0.,dot(n,normalize(l+vec3(0,0,1)))),28.);
  vec3 col=C*(.55+.37*sky+.28*key)+vec3(.12*rim+.18*spec+.022);
  if(bedHalf.x>0.){
   vec2 d=bedHalf-abs(xy);
   float edge=min(d.x,d.y);
   if(pattern<0.){
    if(n.z<=.001)discard;
    vec2 line=abs(mod(xy+5.,10.)-5.)/max(fwidth(xy),vec2(.0001));
    float grid=1.-smoothstep(.15,.85,min(line.x,line.y)/dpi);
    col=mix(vec3(.815,.858,.885),vec3(.57,.67,.72),grid*.65);
    if(edge<0.)col=vec3(.31,.39,.45);
    if(abs(edge)<max(.35,fwidth(edge)*dpi))col=vec3(.01,.49,.48);
   }else if(edge<-.0001){
    float stripe=step(5.,mod((gl_FragCoord.x-gl_FragCoord.y)/dpi,10.));
    col=mix(vec3(.62,.05,.11),vec3(1.,.78,.34),stripe)*(.8+.2*key);
   }
  }
  if(pattern>0.&&mod((gl_FragCoord.x-gl_FragCoord.y)/dpi,9.)<2.3)
   col=mix(col,vec3(.91,.97,1.),.48);
  frag=vec4(col,1.);
 }`);
 const post=program(`
 out vec2 uv;
 void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,0.,1.);}`,`
 in vec2 uv;uniform sampler2D rgb;uniform highp sampler2D dep;uniform vec2 pixel;uniform float ratio,dpr;out vec4 frag;
 float z(vec2 u){return texture(dep,u).r;}
 void main(){
  float h=z(uv);if(h>=1.){frag=vec4(0.);return;}
  vec3 c=texture(rgb,uv).rgb;
  float shadow=0.,edge=0.;
  for(int i=0;i<16;i++){
   float a=float(i)*2.39996,r=(2.+float(i)*1.32)*dpr;
   vec2 dir=vec2(cos(a),sin(a))*pixel;
   float x=(h-z(uv+dir*r))*ratio/r,y=(h-z(uv-dir*r))*ratio/r;
   float s=atan(x)+atan(y);
   shadow+=max(0.,s-.06)*.5;
   float v=z(uv+dir*dpr*.85);
   edge+=smoothstep(2.,6.,abs(h-v)*ratio/dpr);
  }
  c*=1.-min(.46,shadow*.052)-min(.21,edge*.02);
  frag=vec4(c,1.);
 }`);
 const fb=gl.createFramebuffer(),buf=gl.createBuffer(),tex=[gl.createTexture(),gl.createTexture()];
 const loc=(p,k)=>gl.getUniformLocation(p,k);
 let sw=0,sh=0,last=null;
 return (data,v)=>{
  const {w,h,R,U,V,center,s,depth,pan,dpr}=v;
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  if(sw!==w||sh!==h){
   sw=w;sh=h;
   tex.forEach((t,i)=>{
    gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);
    for(const f of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,f,gl.NEAREST);
    for(const f of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,f,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,i?gl.DEPTH_COMPONENT24:gl.RGBA8,w,h,0,i?gl.DEPTH_COMPONENT:gl.RGBA,i?gl.UNSIGNED_INT:gl.UNSIGNED_BYTE,null);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,i?gl.DEPTH_ATTACHMENT:gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
   });
  }
  gl.viewport(0,0,w,h);gl.enable(gl.DEPTH_TEST);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(draw);
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);if(last!==data){gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);last=data}
  for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,40,i*12)}
  gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,1,gl.FLOAT,false,40,36);
  gl.uniformMatrix3fv(loc(draw,'basis'),false,[0,1,2].flatMap(i=>[R[i],U[i],V[i]]));
  gl.uniform2fv(loc(draw,'bedHalf'),v.bed?[v.bed.w/2,v.bed.h/2]:[0,0]);gl.uniform1f(loc(draw,'dpi'),dpr);
  gl.uniform3fv(loc(draw,'center'),center);gl.uniform3f(loc(draw,'scale'),2*s/w,2*s/h,-1/depth);gl.uniform2f(loc(draw,'pan'),2*pan[0]/w,-2*pan[1]/h);
  gl.drawArrays(gl.TRIANGLES,0,data.length/10);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);gl.useProgram(post);
  for(let i=0;i<4;i++)gl.disableVertexAttribArray(i);
  gl.uniform1i(loc(post,'rgb'),0);gl.uniform1i(loc(post,'dep'),1);gl.uniform2f(loc(post,'pixel'),1/w,1/h);gl.uniform1f(loc(post,'ratio'),2*depth*s);gl.uniform1f(loc(post,'dpr'),dpr);
  gl.drawArrays(gl.TRIANGLES,0,3);
 };
}
// Software depth buffer for browsers without WebGL2.
function software(canvas){
 const ctx=canvas.getContext('2d');
 return (data,v)=>{
  const {w,h,V,project}=v,img=ctx.createImageData(w,h),z=new Float32Array(w*h).fill(-Infinity);
  for(let i=0;i<data.length;i+=30){
   const [a,b,c]=[0,10,20].map(j=>project(Array.from(data.slice(i+j,i+j+3))));
   const n=Array.from(data.slice(i+3,i+6)),light=.7+.24*n[2]+.22*Math.max(0,dot(V,n)),col=data.slice(i+6,i+9).map(x=>255*x*light+5);
   const style=data[i+9],plate=style<0;if(plate&&V[2]<=.001)continue;
   const det=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(det)<1e-9)continue;
   const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),x1=Math.min(w-1,Math.ceil(Math.max(a[0],b[0],c[0])));
   for(let y=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1])));y<=Math.min(h-1,Math.ceil(Math.max(a[1],b[1],c[1])));y++)for(let x=x0;x<=x1;x++){
    const u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/det,q=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/det;
    if(u<0||q<0||u+q>1)continue;
    const k=y*w+x,d=u*a[2]+q*b[2]+(1-u-q)*c[2];if(d>z[k]){
     z[k]=d;let rgb=col;
     if(v.bed){
      const r=1-u-q,X=u*data[i]+q*data[i+10]+r*data[i+20],Y=u*data[i+1]+q*data[i+11]+r*data[i+21];
      const edge=Math.min(v.bed.w/2-Math.abs(X),v.bed.h/2-Math.abs(Y));
      if(plate){
       const line=Math.min(Math.abs(X-10*Math.round(X/10)),Math.abs(Y-10*Math.round(Y/10)));
       rgb=Math.abs(edge)<Math.max(.35,v.dpr/v.s)?[3,125,122]:edge<0?[79,99,115]:line<.45*v.dpr/v.s?[170,190,203]:[208,219,226];
      }else if(edge<-.0001)rgb=((x+y)/v.dpr)%10<5?[157,13,28]:[255,199,87];
     }
     if(style>0&&((x+y)/v.dpr)%9<2.3)rgb=[232,247,255].map((v,j)=>.52*rgb[j]+.48*v);
     img.data.set(rgb,k*4);img.data[k*4+3]=255;
    }
   }
  }
  ctx.putImageData(img,0,0);
 };
}
function viewport(canvas){
 const paint=gpu(canvas)||software(canvas);
 let az=.53,el=.43,zoom=1,pan=[0,0],data=new Float32Array(),box=null,bed=null,frame=0,lastView=null;
 const invalidate=()=>{if(!frame)frame=requestAnimationFrame(render)};
 function set(parts,d,mode,amount,shown){
  const a=[],lo=[Infinity,Infinity,Infinity],hi=lo.map(()=>-Infinity);
  const printing=mode==='print',highlight=printing&&document.getElementById('overhang').checked;
  const visible=parts.filter(v=>shown[v.kind]);
  bed=printing?usableBed(printer):null;
  for(const part of (printing?printLayout(visible):visible))for(const tri of part.tris){
   const kind=part.kind;
   const t=printing?tri:tri.map(p=>displayPoint(p,kind,mode,d,amount,part)),n=unit(cross(sub(t[1],t[0]),sub(t[2],t[0])));
   const color=highlight&&n[2]<-Math.SQRT1_2-1e-6&&t.some(p=>p[2]>.001)?[1,.045,.035]:(part.tint||palette[kind]);
   for(const p of t){a.push(...p,...n,...color,kind===-1?-1:part.companion?1:0);for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],p[j]);hi[j]=Math.max(hi[j],p[j])}}
  }
  box={lo,hi};data=new Float32Array(a);invalidate();
 }
 function render(){
  frame=0;if(!box)return;
  const dpr=Math.min(2.5,Math.max(1.5,window.devicePixelRatio)),w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr);
  if(!w||!h)return;
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const R=[Math.cos(az),Math.sin(az),0],V=[Math.sin(az)*Math.cos(el),-Math.cos(az)*Math.cos(el),Math.sin(el)],U=cross(V,R);
  const center=mul(add(box.lo,box.hi),.5),size=sub(box.hi,box.lo),extent=v=>dot(v.map(Math.abs),size);
  const s=zoom*Math.min(w*.84/extent(R),h*.89/extent(U)),depth=norm(size)*1.1,shift=mul(pan,dpr);
  const project=p=>{const q=sub(p,center);return [w/2+shift[0]+s*dot(q,R),h/2+shift[1]-s*dot(q,U),dot(q,V)]};
  lastView={w,h,R,U,V,center,s,depth,pan:shift,dpr,project,bed};paint(data,lastView);
  const axis=document.getElementById('axis');
  axis.innerHTML=[[1,0,0],[0,1,0],[0,0,1]].map((a,i)=>{
   const x=dot(a,R),y=-dot(a,U),c=['#bf5844','#298967','#4377bf'][i];
   return '<path d="M40 40l'+x*23+' '+y*23+'" stroke="'+c+'" stroke-width="2"/><text x="'+(40+x*32)+'" y="'+(44+y*32)+'" fill="'+c+'" text-anchor="middle">'+ 'XYZ'[i]+'</text>';
  }).join('')+'<circle cx="40" cy="40" r="3" fill="#486174"/>';
  const len=10**Math.floor(Math.log10(85*dpr/s)),step=[1,2,5,10].map(x=>x*len).filter(x=>x*s<=100*dpr).at(-1)||len;
  const bar=document.getElementById('scale');bar.style.width=(step*s/dpr)+'px';bar.textContent=fmt(+step.toPrecision(3))+' mm';
 }
 function fit(view){if(view)[az,el]=view;zoom=1;pan=[0,0];invalidate()}
 const clamp=z=>Math.max(.2,Math.min(18,z)),ptr=new Map();
 canvas.oncontextmenu=e=>e.preventDefault();
 // Cancel native middle-button autoscroll before the browser starts it.
 document.addEventListener('mousedown',e=>{
  if(e.button===1&&!e.target.closest('a[href]'))e.preventDefault();
 });
 canvas.onauxclick=e=>{if(e.button===1)e.preventDefault()};
 canvas.onpointerdown=e=>{
  if(e.button!==0&&e.button!==2){e.preventDefault();return}
  e.preventDefault();canvas.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY])};
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>ptr.delete(e.pointerId);
 canvas.onpointermove=e=>{
  const a=ptr.get(e.pointerId);if(!a)return;
  const b=[e.clientX,e.clientY],[x,y]=sub(b,a);ptr.set(e.pointerId,b);
  if(ptr.size>1){const other=[...ptr.values()].find(p=>p!==b);zoom=clamp(zoom*norm(sub(b,other))/Math.max(1,norm(sub(a,other))));pan=add(pan,[x/2,y/2])}
  else if(e.buttons===2)pan=add(pan,[x,y]);
  else if(e.buttons===1){az-=x*.008;el=Math.max(-Math.PI/2,Math.min(Math.PI/2,el+y*.008))}
  invalidate();
 };
 canvas.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.0012));invalidate()};
 canvas.ondblclick=()=>fit();new ResizeObserver(invalidate).observe(canvas.parentElement);
 return {set,fit,zoom:f=>{zoom=clamp(zoom*f);invalidate()}};
}
