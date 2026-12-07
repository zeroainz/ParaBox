// Small uncompressed ZIP writer. Keeps the app usable directly from file://.
function zip(files){
 const enc=new TextEncoder(),chunks=[],dir=[];let offset=0,size=0;
 const table=Array.from({length:256},(_,v)=>{for(let j=0;j<8;j++)v=(v>>>1)^((v&1)?0xedb88320:0);return v});
 for(const [name,content] of files){
  const bytes=typeof content==='string'?enc.encode(content):new Uint8Array(content),n=enc.encode(name);
  let crc=-1;for(const b of bytes)crc=table[(crc^b)&255]^(crc>>>8);crc^=-1;
  const a=new DataView(new ArrayBuffer(30)),d=new DataView(new ArrayBuffer(46));
  a.setUint32(0,0x04034b50,true);a.setUint16(4,20,true);a.setUint16(6,2048,true);a.setUint16(12,33,true);
  for(const [i,x] of [[14,crc],[18,bytes.length],[22,bytes.length]])a.setUint32(i,x,true);a.setUint16(26,n.length,true);
  d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);new Uint8Array(d.buffer).set(new Uint8Array(a.buffer,4),6);d.setUint32(42,offset,true);
  chunks.push(a,n,bytes);dir.push(d,n);offset+=30+n.length+bytes.length;size+=46+n.length;
 }
 const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,size,true);e.setUint32(16,offset,true);
 return new Blob([...chunks,...dir,e],{type:'application/zip'});
}
const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)],dims=(...a)=>a.map(fmt).join(' × ')+' mm';
const icons={
 handle:'M3 18v-8a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v8M1 18h4m14 0h4M8 6v3h8V6',
 pin:'M5 3h14v4H5zM10 7v14h4V7M7 18h10',
 print:'M3 15v5h18v-5M6 4h12l-3 5h-6zM12 9v4M6 16h12',
 reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 ruler:'m3 16 13-13 5 5-13 13zM7 12l2 2m1-5 3 3m0-6 2 2',
 link:'M4 8h16v12H4zM8 8V4h8v4M9 12h6v4H9z',box:'m12 2 10 5.5v10L12 23 2 17.5v-10zM2 7.5 12 13l10-5.5M12 13v10',
 open:'M3 13v6l9 4 9-4v-6l-9-4zM3 13l9 4 9-4M12 17v6M3 13V3l9-2 9 5v7',layers:'m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5',
 save:'M4 3h12l4 4v14H4zM8 3v6h8V3M8 21v-7h8v7',folder:'M2 6h8l2 3h10l-2 11H3z',fit:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5M9 9h6v6H9z',plus:'M5 12h14M12 5v14',minus:'M5 12h14',close:'m5 5 14 14M19 5 5 19'
};
all('[data-i]').forEach(e=>e.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75"><path d="'+icons[e.dataset.i]+'"/></svg>'));
const names=['base','lid','seal','latch','handle','hingePin','latchPin','handlePin','clip'];
const groups=['base','lid','seal','latches','handle','pins',null,null,'clips'];
const mins={l:44,w:46,h:25.1,t:18.1,n:1,m:1};
const fields=Object.keys(mins);
for(const k of fields){
 const c=k==='n'||k==='m',input='<input type="number" id="'+k+'" value="'+initial[k]+'" min="'+mins[k]+'" max="2000" step="'+(c?1:0.1)+'" required>';
 $(c?'counts':'dims').insertAdjacentHTML('beforeend','<div class="field"><label for="'+k+'" data-t="'+k+'"></label>'+(c?'<div class="count"><button data-d="-1">−</button>'+input+'<button data-d="1">+</button></div>':'<div class="number">'+input+'<span>mm</span></div>')+'</div>');
}
// Arrange the actual STL orientations on a common Z=0 plane. This view does
// not assume a printer size, and includes every required copy.
function bounds(tris){
 const lo=[Infinity,Infinity,Infinity],hi=lo.map(()=>-Infinity);
 for(const t of tris)for(const p of t)for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],p[j]);hi[j]=Math.max(hi[j],p[j])}
 return {lo,hi,size:sub(hi,lo)};
}
function printLayout(parts){
 const pieces=parts.map(part=>{
  if(!part.bed)part.bed=printMesh(part.tris,part.kind,part.printFrame);
  return {part,size:bounds(part.bed).size};
 }).sort((a,b)=>b.size[1]-a.size[1]);
 const gap=8,width=Math.max(...pieces.map(x=>x.size[0]),Math.sqrt(pieces.reduce((s,{size:[w,h]})=>s+(w+gap)*(h+gap),0))*1.35);
 let x=0,y=0,row=0;
 return pieces.map(({part,size:[w,h]})=>{
  if(x&&x+w>width){x=0;y+=row+gap;row=0}
  const delta=[x+w/2,y+h/2,0];x+=w+gap;row=Math.max(row,h);
  return {...part,tris:part.bed.map(t=>t.map(v=>add(v,delta)))};
 });
}
const extras={
 basicGrip:{grip:1,reach:1},
 detailGrip:{pitch:1,axisHeight:1,lug:.5,arm:.5,thick:.5,bar:.5,play:.05,bore:.1,pilot:.1},
 detailKeepers:{keeperFit:.05,keeperSpring:.05,keeperHook:.05,keeperPull:.5},
 detailPins:{clearance:.05,wire:.05,head:.1,capH:.1,slack:.05}
};
for(const [group,items] of Object.entries(extras))for(const [k,step] of Object.entries(items)){
 $(group).insertAdjacentHTML('beforeend','<div class="field" id="row-'+k+'"><label for="'+k+'" data-t="'+k+'"></label><div class="number"><input type="number" id="'+k+'" step="'+step+'" value="'+options[k]+'"><span>mm</span></div></div>');
}
let params,bodies,parts=[],mode='closed',shown=names.map(()=>true),timer,toastTimer,external=false;
const allowance={l:8.52,w:22.79,h:2.4,t:2.4,n:0,m:0};
const convert=(v,k,sign)=>Number((v+(external?sign*allowance[k]:0)).toFixed(6));
function basis(ext,p=params){
 external=ext;
 $('innerMode').setAttribute('aria-pressed',!ext);$('outerMode').setAttribute('aria-pressed',ext);
 $('measureHelp').textContent=tr(ext?'outerHelp':'innerHelp');
 for(const k of fields){
  $(k).value=convert(p[k],k,1);$(k).min=convert(mins[k],k,1);
  if(k!=='n'&&k!=='m'){$(k).max=convert(2000,k,1);$(k).step='0.01'}
 }
}
$('innerMode').onclick=()=>{basis(false);update()};$('outerMode').onclick=()=>{basis(true);update()};
const viewer=viewport($('canvas'));
function message(s){$('toast').textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',3300)}
function refresh(){
 if(!parts.length)return;
 if(!parts.some(p=>shown[p.kind]))shown.fill(true);
 const gripOption=$('detail').querySelector('[value=grip]');
 gripOption.hidden=gripOption.disabled=!parts.some(b=>b.kind===7);
 const pin=parts.find(b=>b.kind>=5&&b.kind<=7&&b.host===$('detail').value);
 const keeper=pin&&parts.find(b=>b.kind===8&&b.host===pin.host&&b.station===pin.station);
 if(!keeper)$('detail').value='all';
 $('leaveDetail').hidden=!keeper;
 document.querySelector('.bottom').hidden=!!keeper;
 viewer.set(keeper?[pin,keeper]:parts,params,mode,1,keeper?names.map(()=>true):shown);
 $('printNote').hidden=mode!=='print';
 all('[data-mode]').forEach(e=>e.setAttribute('aria-pressed',e.dataset.mode===mode));
 all('[data-kind]').forEach(e=>{
  const k=+e.dataset.kind,items=parts.filter(v=>k===5?v.kind>=5&&v.kind<=7:v.kind===k);
  e.hidden=!items.length;e.setAttribute('aria-pressed',shown[k]);
  e.lastChild.textContent=' '+(groups[k]?tr(groups[k]):'')+(items.length>1?' ×'+items.length:'');
 });
}
names.forEach((name,k)=>{
 if(k===6||k===7)return;
 const e=document.createElement('button');e.dataset.kind=k;e.title=tr('isolate');
 e.innerHTML='<span class="dot" style="--c:'+['#374f62','#607e94','#0dc49a','#ff902d','#ee7024','#9aacba',null,null,'#d93256'][k]+'"></span> '+name;
 e.onclick=ev=>{const on=ev.shiftKey||!shown[k];if(ev.shiftKey)shown.fill(false);shown[k]=on;if(k===5)shown.fill(on,5,8);refresh();viewer.fit()};
 document.querySelector('.parts').append(e);
});
function lock(on){$('singleKeeper').disabled=on;$('innerMode').disabled=$('outerMode').disabled=on;$('export').disabled=$('save').disabled=on;$('led').style.background=on?'#c57527':''}
function read(){
 const p=Object.fromEntries(fields.map(k=>[k,convert($(k).valueAsNumber,k,-1)]));
 for(const k in options)p[k]=k==='mount'?$(k).value:(k==='pins'||k==='keepers')?$(k).checked:$(k).valueAsNumber;
 return p;
}
function panels(p){
 const top=p.mount==='top';
 $('keeperControls').hidden=!p.keepers;
 $('keeperHelp').textContent=tr(p.keepers?'clipHelp':'metal');
 $('gripControls').hidden=p.mount==='none';$('pinControls').hidden=!p.pins;
 $('row-axisHeight').hidden=$('row-pitch').hidden=$('row-grip').hidden=top;$('row-pilot').hidden=!top;
 document.querySelector('label[for=lug]').textContent=tr(top?'half':'lug');
 $('tiltLabel').textContent=p.tilt+'°';
 $('pinHelp').textContent=tr(p.pins?'pinHelp':'screws');
}
const line=(...items)=>items.join(' · ');
const measure=(key,value)=>tr(key)+' '+value;
const listPart=k=>quantity(k)+' × '+tr(names[k]);
function clipSize(d){
 return line(measure('hole','Ø '+dims(params.wire)),measure('leg',dims(d.tongue,d.thickness)));
}
function summaries(p){
 const g=gripPlan(p),box=bounds(parts.flatMap(x=>x.tris));
 $('height').textContent=dims(p.l,p.w,p.h+p.t);
 $('outer').textContent=dims(...box.size);
 $('seal').textContent=dims(p.l+6.06,p.w+6.06);
 if(g){
  const pitch=g.top?2*g.inner:2*g.center;
  const bed=printMesh(parts.find(x=>x.kind===4).tris,4,[g.A,g.B,g.C]);
  $('gripData').textContent=[
   line(measure('opening',dims(2*g.wide)),measure(g.top?'between':'spacing',dims(pitch))),
   g.top?tr('topNote'):tr('axisNote',dims(g.depth))+' '+tr(p.pins?'two':'bolts'),
   measure('bed',dims(...bounds(bed).size))
  ].join('\n');
  $('gripWarn').textContent=(box.lo[2]<-.01?tr('below',dims(-box.lo[2]))+' ':'')+tr(g.front?'frontNote':g.top?'extend':'sideNote');
 }
 $('accessWarn').textContent=p.pins&&(p.n>2||p.m>2||(g?.front&&p.n===1))?tr('access'):'';
 $('pinData').textContent=uniqueParts().filter(x=>x.kind>=5&&x.kind<=7)
  .map(b=>line(listPart(b.kind),'Ø '+dims(b.spec.diameter,b.spec.total))).join('\n');
 const keeper=parts.find(x=>x.kind===8);
 if(keeper)$('keeperData').textContent=[
  line(listPart(8),tr('oneEach')),clipSize(keeper.keeper),
  measure('overall',dims(...bounds(printMesh(keeper.tris,8,keeper.printFrame)).size))
 ].join('\n');
 const active=$('part').value;
 for(const e of $('part').options)e.hidden=e.disabled=e.value!=='all'&&!bodies.some(b=>b.kind===+e.value);
 if(active!=='all'&&!bodies.some(b=>b.kind===+active))$('part').value='all';
}
function update(){
 clearTimeout(timer);const p=read();panels(p);
 const max=maxCount(p.l);
 $('limit').textContent=max>0?tr('limit',max):tr('longer');
 for(const k of ['n','m']){
  $(k).max=Math.max(1,max)||1;$(k).previousElementSibling.disabled=p[k]<=1;$(k).nextElementSibling.disabled=p[k]>=max;
 }
 try{
  const b=build(p),q=b.map(body=>({...body,tris:mesh(body)}));
  params=p;bodies=b;parts=q;refresh();summaries(p);
  $('error').textContent='';$('status').textContent=line(measure('pieces',b.length),tr('updated'));lock(false);
 }catch(e){
  $('error').textContent=e.message;
  $('keeperData').textContent=$('gripData').textContent=$('pinData').textContent=tr('correct');
  $('gripWarn').textContent=$('accessWarn').textContent='';
  $('status').textContent=line(tr('last'),e.message);lock(true);
 }
}
function apply(input){
 $('detail').value='all';
 const p={...options,...input};validate(p);gripPlan(p);basis(false,p);
 $('tilt').min=p.mount==='top'?0:-90;
 for(const k in options){if(k==='pins'||k==='keepers')$(k).checked=p[k];else $(k).value=p[k]}
 update();viewer.fit();
}
all('input[type=number],#tilt').forEach(e=>{e.oninput=()=>{lock(true);$('tiltLabel').textContent=$('tilt').value+'°';clearTimeout(timer);timer=setTimeout(update,e.id==='tilt'?60:160)};e.onchange=update});
$('mount').onchange=()=>{$('tilt').min=$('mount').value==='top'?0:-90;$('tilt').value=0;$('pitch').value=0;$('axisHeight').value=0;shown.fill(true);update();viewer.fit()};
$('detail').onchange=()=>{
  if($('detail').value!=='all'){
   mode='closed';
   const side=$('detail').value==='grip'&&['left','right'].includes(params.mount);
   viewer.fit(side?[Math.PI/2-.17,.14]:[.17,.14]);
  }else viewer.fit(views[$('view').value]);
  refresh();
 };
 $('leaveDetail').onclick=()=>{$('detail').value='all';$('detail').onchange()};
 $('keepers').onchange=()=>{shown[8]=true;update()};
$('pins').onchange=()=>{shown.fill(true,5);update()};
$('quick').onclick=()=>window.innerWidth<=735?document.querySelector('.access').scrollIntoView({block:'start',behavior:'smooth'}):document.querySelector('aside').scrollTo({top:document.querySelector('.access').offsetTop-document.querySelector('aside').offsetTop,behavior:'smooth'});
$('overhang').onchange=refresh;
all('[data-d]').forEach(e=>e.onclick=()=>{const input=e.parentElement.querySelector('input');input.value=Math.max(1,(input.valueAsNumber||0)+Number(e.dataset.d));update()});
all('[data-mode]').forEach(e=>e.onclick=()=>{mode=e.dataset.mode;refresh();viewer.fit()});
const views={iso:[.53,.46],front:[0,0],rear:[Math.PI,0],top:[0,Math.PI/2],bottom:[0,-Math.PI/2],side:[Math.PI/2,0],left:[-Math.PI/2,0]};
$('view').onchange=()=>viewer.fit(views[$('view').value]);$('fit').onclick=()=>viewer.fit(views[$('view').value]);
$('plus').onclick=()=>viewer.zoom(1.22);$('minus').onclick=()=>viewer.zoom(1/1.22);
$('reset').onclick=()=>{$('toast').textContent='';document.querySelector('aside').scrollTop=0;mode='closed';shown.fill(true);$('view').value='iso';apply(initial);viewer.fit(views.iso)};
function save(name,content){
 const url=URL.createObjectURL(content instanceof Blob?content:new Blob([content],{type:'application/octet-stream'}));
 const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
const stem=()=> 'ParaBox_'+[params.l,params.w,params.h,params.t].join('x')+'_'+params.n+'L_'+params.m+'H_'+params.mount+(params.pins?(params.keepers?'_pins_clips':'_pins'):'');
const config=()=>JSON.stringify({version:3,unit:'mm',...params},null,2);
const uniqueParts=()=>bodies.filter((b,i)=>bodies.findIndex(x=>x.kind===b.kind)===i);
const quantity=k=>bodies.filter(b=>b.kind===k).length;
const orientation=['flat','inverted','flex','upright','broad','vertical','vertical','vertical','noSupports'];
function report(){
 const p=params,lines=[line('ParaBox',tr('list')),''];
 for(const b of uniqueParts()){
  lines.push(line(listPart(b.kind),tr(orientation[b.kind])));
  if(b.spec)lines.push('    '+line(measure('shaft','Ø '+fmt(b.spec.diameter)),
   measure('head',dims(b.spec.head,p.capH)),measure('total',dims(b.spec.total)),measure('eye',dims(b.spec.eyeAt))));
 }
 lines.push('',tr('slicer'));
 if(p.mount==='top')lines.push(tr('topNote'),measure('pilot',dims(p.pilot)),tr('washers',dims(p.arm)));
 else if(p.mount!=='none')lines.push(tr('align'),p.pins?tr('two'):line(tr('bolts'),measure('span',dims(p.arm+p.play+p.lug))));
 if(p.pins){
  lines.push('',tr('pinHelp'),tr('install'));
  if(p.keepers)lines.push(clipSize(bodies.find(x=>x.kind===8).keeper),tr('clipHow'),tr('clipHelp'),tr('release'));
  else lines.push(measure('wire',dims(p.wire)),tr('metal'));
  lines.push(tr('weak'),tr('test'));
  if($('accessWarn').textContent)lines.push(tr('access'));
 }
 lines.push('',tr('share'),modelCredit);
 return lines.join('\r\n');
}
$('singleKeeper').onclick=()=>{
 const b=parts.find(x=>x.kind===8);if(!b)return;
 save('ParaBox-R-clip-'+params.wire+'mm.stl',stl(b.tris,b.kind,b.printFrame));
 message(line(tr('started'),measure('copies',quantity(8))));
};
$('save').onclick=()=>save(stem()+'.json',config());
$('load').onchange=async e=>{
 try{
  let p;
  try{p=JSON.parse(await e.target.files[0].text())}catch{throw Error(tr('badConfig'))}
  if(!p||![1,2,3].includes(p.version)||p.unit!=='mm')throw Error(tr('badConfig'));
  shown.fill(true);apply(p);if(!$('error').textContent)message(tr('loaded'));
 }catch(err){message(tr('badFile')+' '+err.message)}finally{e.target.value=''}
};
function hint(){
 const cad=$('format').value==='step',whole=$('part').value==='all',k=+$('part').value;
 $('hint').textContent=cad?tr(whole?'cadAll':'cadOne'):whole?
  tr('zip')+'\n'+line(...uniqueParts().map(b=>listPart(b.kind))):
  line(tr(orientation[k]),measure('copies',quantity(k)));
}
$('format').onchange=$('part').onchange=hint;
$('export').onclick=()=>{
 $('summary').textContent=line(measure('inside',dims(params.l,params.w,params.h+params.t)),measure('pieces',bodies.length));
 hint();$('dialog').showModal();
};
$('close').onclick=()=>$('dialog').close();
$('download').onclick=()=>{
 const k=$('part').value,whole=k==='all',name=stem()+(whole?'':'_'+names[k]);
 const st=i=>{const b=parts.find(x=>x.kind===+i);return stl(b.tris,b.kind,b.printFrame)};
 if($('format').value==='step')save(name+'.step',stepFile(whole?bodies:[bodies.find(b=>b.kind===+k)],params));
 else if(!whole)save(name+'.stl',st(k));
 else save(name+'.zip',zip([...uniqueParts().map(({kind:i})=>[names[i]+'_x'+quantity(i)+'.stl',st(i)]),['settings.json',config()],['assembly.txt',report()]]));
 $('dialog').close();message(tr('started'));
};
$('original').onclick=()=>{shown.fill(true);apply(defaults);message(tr('original'))};
$('guideButton').onclick=()=>{
 const dialog=$('guideDialog');
 $('guideContent').innerHTML=guides[language];
 for(const img of $('guideContent').querySelectorAll('.guideDrawing'))img.src=guideDrawing;
 dialog.showModal();
 dialog.scrollTop=0;
};
$('guideClose').onclick=()=>$('guideDialog').close();
const languageKey='parabox.language';
let preferred='en';
try{preferred=localStorage.getItem(languageKey)||preferred}catch{}
translatePage(preferred);
$('language').onchange=e=>{
 translatePage(e.target.value);
 try{localStorage.setItem(languageKey,language)}catch{}
 // Preserve incomplete input, camera, selected parts and open settings panels.
 update();
 if($('error').textContent&&parts.length)refresh();
};
// An optional local link can reopen a known box size without changing the
// saved defaults or overwriting an existing tab's unsaved configuration.
const opened={...initial},query=new URLSearchParams(location.search);
for(const k of fields)if(query.has(k))opened[k]=Number(query.get(k));
try{apply(opened);if(!parts.length)apply(initial)}catch{apply(initial)}
