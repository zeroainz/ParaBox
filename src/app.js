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
const names=['base','lid','seal','latch','handle','hingePin','latchPin','handlePin','clip','columnPlate','rowPlate',null,null,null,'shoe','releasePart','bin','frame'];
const groups=['base','lid','seal','latches','handle','pins',null,null,'clips','columnPlate','rowPlate',null,null,null,'shoe','releasePart','bin','frame'];
const mins={l:44,w:46,h:25.1,t:18.1,n:1,m:1};
const fields=Object.keys(mins);
for(const k of fields){
 const c=k==='n'||k==='m',input='<input type="number" id="'+k+'" value="'+initial[k]+'" min="'+mins[k]+'" max="2000" step="'+(c?1:0.1)+'" required>';
 $(c?'counts':'dims').insertAdjacentHTML('beforeend','<div class="field"><label for="'+k+'" data-t="'+k+'"></label>'+(c?'<div class="count"><button data-d="-1">−</button>'+input+'<button data-d="1">+</button></div>':'<div class="number">'+input+'<span>mm</span></div>')+'</div>');
}
function bounds(tris){
 const lo=[Infinity,Infinity,Infinity],hi=lo.map(()=>-Infinity);
 for(const t of tris)for(const p of t)for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],p[j]);hi[j]=Math.max(hi[j],p[j])}
 return {lo,hi,size:sub(hi,lo)};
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
for(const [k,[min,max]] of Object.entries({...handleBounds,...pinBounds,...keeperBounds})){
 $(k).min=min;$(k).max=max;
}
let params,bodies,parts=[],mode='closed',shown=names.map(()=>true),timer,toastTimer,external=false;
const allowance={l:8.52,w:22.79,h:2.4,t:2.4,n:0,m:0};
const convert=(v,k,sign)=>Number((v+(external?sign*allowance[k]:0)).toFixed(6));
function basis(ext,p=params){
 // Outer dimensions include the projecting tab, feet and thicker lid.
 let g;
 if(docked(p))try{g=dockPlan(p)}catch{} // Allow the user to correct invalid inputs.
 const delta=g?0:2*wallDelta(p);
 allowance.l=8.52+delta;
 allowance.w=(g?.locks.length?23.52:22.79)+delta;
 allowance.h=(p.floorSkin??2.4)+(g?dockBase+(g.feet.length?standOff+footDrop:g.locks.length?standOff+toothDrop:0):0);
 allowance.t=(p.roof??2.4)+(g?dockLid:0);
 external=ext;
 $('innerMode').setAttribute('aria-pressed',!ext);$('outerMode').setAttribute('aria-pressed',ext);
 $('measureHelp').textContent=tr(ext?'outerHelp':'innerHelp');
 for(const k of fields){
  $(k).value=convert(p[k],k,1);$(k).min=convert(mins[k],k,1);
  if(k!=='n'&&k!=='m'){$(k).max=convert(2000,k,1);$(k).step='0.01'}
 }
}
$('innerMode').onclick=()=>{basis(false);update()};$('outerMode').onclick=()=>{basis(true);update()};
const viewer=viewport($('canvas'));initCards();
function message(s){$('toast').textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',3300)}
let wasPrinting=false;
function refresh(){
 if(!parts.length)return;
 // Restore the perspective when leaving the top-down plate preview.
 const printing=mode==='print';
 if(printing!==wasPrinting){
  $('view').value=printing?'top':'iso';
  viewer.fit(views[$('view').value]);wasPrinting=printing;
 }
 if(!parts.some(p=>shown[p.kind]))shown.fill(true);
 const gripOption=$('detail').querySelector('[value=grip]');
 gripOption.hidden=gripOption.disabled=!parts.some(b=>b.kind===7);
 const pin=parts.find(b=>b.kind>=5&&b.kind<=7&&b.host===$('detail').value);
 const joint=pin?parts.filter(b=>b.kind===pin.kind&&b.host===pin.host&&b.station===pin.station):[];
 const keeper=pin&&parts.find(b=>b.kind===8&&b.host===pin.host&&b.station===pin.station);
 if(!pin)$('detail').value='all';
 $('leaveDetail').hidden=!pin;
 document.querySelector('.bottom').hidden=!!pin;
 let scene=parts;
 if(!pin){
  if(mode==='inside')scene=parts.filter(b=>[0,9,10,16,17].includes(b.kind));
  else if(mode==='stacked'&&docked(params))scene=dockScene(params,parts);
  else if(mode==='holes'&&docked(params)){
   const b=baseIndex?build(activeBase(params))[0]:parts[0];
   scene=[b.tris?b:{...b,tris:mesh(b)}];
  }

 }
 if(!scene.some(b=>shown[b.kind]))shown[0]=true;
 viewer.set(pin?joint.concat(keeper||[]):scene,shellSize(params),mode,1,pin?names.map(()=>true):shown);
 $('viewCaption').hidden=!['inside','stacked'].includes(mode);
 $('viewCaption').textContent=mode==='stacked'?$('tileData').textContent:params.dividers?$('cellData').textContent.split('\n')[0]:tr('insideView');
 if(mode==='holes'){$('viewCaption').hidden=false;$('viewCaption').textContent=$('whichBase').selectedOptions[0]?.textContent+' · '+tr('under')+' · '+$('seatCount').textContent}
 if(!$('error').textContent)$('status').textContent=measure('pieces',mode==='stacked'||mode==='holes'?scene.length:parts.length);
 $('tileData').hidden=mode==='stacked';
 $('printNote').hidden=$('bedCaption').hidden=mode!=='print';
 bedStatus();
 all('[data-mode]').forEach(e=>e.setAttribute('aria-pressed',e.dataset.mode===mode));
 all('[data-kind]').forEach(e=>{
  const source=mode==='stacked'&&docked(params)?scene:parts;
  const k=+e.dataset.kind,items=source.filter(v=>k===5?v.kind>=5&&v.kind<=7:v.kind===k);
  e.hidden=!items.length||!scene.some(v=>k===5?v.kind>=5&&v.kind<=7:v.kind===k);e.setAttribute('aria-pressed',shown[k]);
  e.lastChild.textContent=' '+(groups[k]?tr(groups[k]):'')+(items.length>1?' ×'+items.length:'');
 });
}
names.forEach((name,k)=>{
 if(!name||k===6||k===7)return;
 const e=document.createElement('button');e.dataset.kind=k;e.title=tr('isolate')+' '+tr('paintHelp');
 e.innerHTML='<span class="dot"></span> '+name;
 e.onclick=ev=>{const on=ev.shiftKey||!shown[k];if(ev.shiftKey)shown.fill(false);shown[k]=on;if(k===5)shown.fill(on,5,8);refresh();viewer.fit()};
 let touch;
 e.oncontextmenu=ev=>{ev.preventDefault();if(!$('colors').open)colorDialog(k)};
 e.onkeydown=ev=>{if(ev.key==='F2'||ev.key==='ContextMenu'||(ev.shiftKey&&ev.key==='F10')){ev.preventDefault();colorDialog(k)}};
 e.onpointerdown=ev=>{if(ev.pointerType!=='mouse')touch=setTimeout(()=>colorDialog(k),550)};
 e.onpointerup=e.onpointercancel=e.onpointerleave=()=>clearTimeout(touch);
 e.addEventListener('click',ev=>{if($('colors').open)ev.stopImmediatePropagation()},true);
 document.querySelector('.parts').append(e);
});
function lock(on){$('resizeBed').disabled=on;$('viewSeats').disabled=$('seatSTL').disabled=$('dockTest').disabled=on;$('pairZip').disabled=on;$('singleKeeper').disabled=on;$('innerMode').disabled=$('outerMode').disabled=on;$('export').disabled=$('save').disabled=on;$('led').style.background=on?'#c57527':''}
function read(){
 const p=normalized({...readClassic(),...readModules()});
  if(docked(p)&&p.dividers&&p.h===10&&p.drop>(boxesOn(p) ? .5 : 2)){
   $('drop').value=p.drop=.3;
  }
 p[p.lidStyle+'Drop']=p.drop;
 return p;
}
function panels(p){
 featurePanels(p);const top=p.mount==='top';
 $('keeperControls').hidden=!p.keepers;
 $('keeperHelp').textContent=p.keepers?'':tr('metalHint');
 $('gripControls').hidden=p.mount==='none';$('pinControls').hidden=!p.pins;
 const screw=screwSize(p);
 $('inspectPin').hidden=!!screw;$('boltDetails').hidden=!screw;
 $('hingeChoice').hidden=$('row-screwGap').hidden=!screw;$('pinDimensions').hidden=!!screw;
 $('row-bore').hidden=!!screw;
 $('pinNote').textContent=screw?'':p.pinType==='round'?'':tr(p.pinType==='split'?'gluePair':'layPin');
 $('row-axisHeight').hidden=$('row-pitch').hidden=$('row-grip').hidden=top;$('row-pilot').hidden=!top||!!screw;
 document.querySelector('label[for=lug]').textContent=tr(top?'half':'lug');
 $('tiltLabel').textContent=p.tilt+'°';
 $('pinHelp').textContent=screw?'':p.pins?(isFlat(p)&&docked(p)&&p.keepers?tr('release'):''):tr('pinOff');
}
const line=(...items)=>items.join(' · ');
const measure=(key,value)=>tr(key)+' '+value;
const listPart=k=>quantity(k)+' × '+tr(names[k]);
function clipSize(d){
 return line(measure('hole','Ø '+dims(params.wire)),measure('leg',dims(d.tongue,d.thickness)));
}
function boltDimensions(p){
 const rows=[line('M'+screwSize(p),tr('passDia')+' '+dims(screwBore(p))),
  tappedHinge(p)?line(tr('tapEar'),'Ø '+dims(threadPilot(p))):tr('nutEnd')];
 if(p.mount==='top')rows.push(line(tr('handle'),measure('pilot',dims(threadPilot(p)))));
 return [...rows,tr('hingeLimit')].join('\n');
}
function boltSummary(p){
 const m='M'+screwSize(p),span=p.arm+p.play+p.lug;
 const rows=[line(m,tr('passDia')+' '+dims(screwBore(p))),
  line(tr('m'),p.m+' × '+m,measure('span',dims(30))),
  tappedHinge(p)?line(tr('tapEar'),measure('pilot',dims(threadPilot(p))),tr('tapDirection')):tr('nutEnd'),
  tr('hingeLimit'),
  line(tr('latches'),(2*p.n)+' × '+m,measure('span',dims(30)),tr('nutEnd'))];
 if(p.mount==='top')rows.push(line(tr('handle'),'2 × '+m,measure('pilot',dims(threadPilot(p))),tr('topTap'),tr('washers',dims(p.arm))));
 else if(p.mount!=='none')rows.push(line(tr('handle'),'2 × '+m,measure('span',dims(span)),tr('nutEnd')));
 return rows.join('\n');
}
function summaries(p){
 const g=gripPlan(shellSize(p)),inside=cavitySize(p),box=bounds(parts.flatMap(x=>x.tris));
 $('height').textContent=dims(inside.l,inside.w,p.h+innerDepth(p));
 $('outer').textContent=dims(...box.size);
 for(const [i,id] of ['basePrint','lidPrint'].entries()){
  const b=bounds(parts[i].tris);$(id).textContent=dims(...b.size.slice(0,2));
 }
 $('seal').textContent=dims(...bounds(parts.find(b=>b.kind===2).tris).size);featureSummary(p);
 if(g){
  const pitch=g.top?2*g.inner:2*g.center;
  const bed=printMesh(parts.find(x=>x.kind===4).tris,4,[g.A,g.B,g.C]);
  $('gripData').textContent=[
   line(measure('opening',dims(2*g.wide)),measure(g.top?'between':'spacing',dims(pitch))),
   g.top?tr('topNote'):tr('axisHeightInfo',dims(g.depth)),
   measure('bed',dims(...bounds(bed).size))
  ].join('\n');
  $('gripWarn').textContent=(box.lo[2]<(docked(p)?-dockBase-standOff-footDrop:0)-floorDelta(p)-.01?tr('below',dims((docked(p)?-dockBase-standOff-footDrop:0)-floorDelta(p)-box.lo[2]))+' ':'')+(g.front&&p.tilt!==0?tr('frontHint'):'');
 }
 $('accessWarn').textContent=p.pins&&(p.n>2||p.m>2||(g?.front&&p.n===1))?tr('accessHint'):'';
 $('boltNotes').textContent=screwSize(p)?boltSummary(p)+'\n\n'+tr('boltUse'):'';
 $('pinData').textContent=screwSize(p)?boltDimensions(p):uniqueParts().filter(x=>x.kind>=5&&x.kind<=7)
  .map(b=>line(listPart(b.kind)+(p.pinType==='split'?' · '+tr('halfPart'):''),'Ø '+dims(b.spec.diameter,b.spec.total))).join('\n');
 const keeper=parts.find(x=>x.kind===8);
 if(keeper)$('keeperData').textContent=[
  line(listPart(8),tr('oneEach')),clipSize(keeper.keeper),
  measure('overall',dims(...bounds(printMesh(keeper.tris,8,keeper.printFrame)).size))
 ].join('\n');
 const active=$('part').value;
 $('part').replaceChildren(new Option(tr('all'),'all'));
 for(const b of uniqueParts())$('part').add(new Option(partLabel(b),partID(b)));
 $('part').value=uniqueParts().some(b=>partID(b)===active)?active:'all';
}
function update(){
 clearTimeout(timer);timer=0;const p=read();panels(p);
 const max=maxCount(shellSize(p).l);
 $('limit').textContent=max>0?tr('limit',max):tr('longer');
 for(const k of ['n','m']){
  $(k).max=Math.max(1,max)||1;$(k).previousElementSibling.disabled=p[k]<=1;$(k).nextElementSibling.disabled=p[k]>=max;
 }
 try{
  const b=build(p),q=b.map(body=>({...body,tris:mesh(body)}));
  params=p;bodies=b;parts=q;plateIndex=0;if(external)basis(true,p);summaries(p);$('planError').textContent=$('error').textContent='';refresh();remember();
  $('planMap').inert=$('planNumbers').inert=$('binButtons').inert=false;
  lock(false);
 }catch(e){
  $('planMap').inert=$('planNumbers').inert=$('binButtons').inert=true;
  $('planError').textContent=$('error').textContent=e.message;
  $('keeperData').textContent=$('gripData').textContent=$('pinData').textContent=tr('correct');
  $('gripWarn').textContent=$('accessWarn').textContent='';
  $('status').textContent=line(tr('last'),e.message);lock(true);
 }
}
function apply(input){
 baseIndex=0;selection=null;waitingCorner=false;customMode.clear();freeSize=null;lastStock=null;
 if((input.version&&input.version<7)||('binPitch' in input&&!('autoPitch' in input)))
  input={...input,legacyInset:true,autoPitch:false};
 if(!input.lidStyle&&input.dividers)input={...input,lidStyle:'classic',lidChosen:true};
 if(input.cover&&input.dividers)message(tr('oldCover'));
 if(docked(input)&&input.version&&input.version<12){
  // The old T positions have no one-to-one equivalent. Preserve material
  // and screw settings but return their maps to the automatic layout.
  const keep=v=>v&&({...v,depth:Math.max(4,v.depth)});
  const cfg=input.version===11?fixingData(input).map(v=>({foot:keep(v?.foot),spring:keep(v?.spring)})):[];
  input={...input,fixings:JSON.stringify(cfg)};message(tr('newDock'));
 }
 if(docked(input)&&!stockSize(input)){
  freeSize=sizeSnapshot({...initial,...input});
  input=standardCase(input);message(tr('snapped'));
 }
 if(docked(input)&&!input.fixings&&Number.isFinite(input.pilotDock)){
  const old={bolt:3,bore:input.pilotDock,depth:5.9};
  input={...input,fixings:JSON.stringify(Array.from({length:6},()=>({foot:old,spring:old})))};
 }
 $('detail').value='all';
 const p={...options,...modules,...input};validateDesign(normalized(p));gripPlan(shellSize(normalized(p)));setModules(p);
 basis(false,p);
 $('tilt').min=p.mount==='top'?0:-90;
 for(const k in options){if(k==='pins'||k==='keepers')$(k).checked=p[k];else $(k).value=p[k]}
 update();viewer.fit();
}
all('aside input[type=number],#tilt').forEach(e=>{e.oninput=()=>{lock(true);$('tiltLabel').textContent=$('tilt').value+'°';clearTimeout(timer);timer=setTimeout(update,e.id==='tilt'?60:160)};e.onchange=update});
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
$('inspectPin').onclick=()=>{
 $('detail').value='hinge';mode='closed';refresh();viewer.fit([.38,.46]);
};
$('hingeEnd').onchange=update;
$('pinType').onchange=$('pins').onchange=()=>{
 if(!printsPins(readClassic()))$('detail').value='all';
 shown.fill(true,5);update();viewer.fit();
};
$('overhang').onchange=refresh;
all('[data-d]').forEach(e=>e.onclick=()=>{const input=e.parentElement.querySelector('input');input.value=Math.max(+input.min,Math.min(+input.max,(input.valueAsNumber||0)+Number(e.dataset.d)));resetStations(input.id);update()});
all('[data-mode]').forEach(e=>e.onclick=()=>{mode=e.dataset.mode;if(mode==='print'){plateIndex=0;plateFilter='all'}if(['inside','stacked','print'].includes(mode))$('detail').value='all';refresh();viewer.fit();remember()});
const views={iso:[.53,.46],front:[0,0],rear:[Math.PI,0],top:[0,Math.PI/2],bottom:[0,-Math.PI/2],side:[Math.PI/2,0],left:[-Math.PI/2,0]};
$('view').onchange=()=>viewer.fit(views[$('view').value]);$('fit').onclick=()=>viewer.fit(views[$('view').value]);
$('plus').onclick=()=>viewer.zoom(1.22);$('minus').onclick=()=>viewer.zoom(1/1.22);
$('reset').onclick=()=>{$('openUpper').checked=false;lastMount='front';$('lift').value=0;$('liftValue').textContent=dims(0);$('toast').textContent='';document.querySelector('aside').scrollTop=0;mode='closed';shown.fill(true);$('view').value='iso';apply(initial);viewer.fit(views.iso)};
function save(name,content){
 const url=URL.createObjectURL(content instanceof Blob?content:new Blob([content],{type:'application/octet-stream'}));
 const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
function stem(){
 const p=params,inside=cavitySize(p),box=[[inside.l,inside.w,p.h,isFlat(p)?'flat':p.t].join('x'),p.n+'L',p.m+'H',p.mount];

 if(p.pins&&p.pinType!=='round')box.push(p.pinType);
 if(screwSize(p))box.push(tappedHinge(p)?'tap':'nut');
 if(printsPins(p))box.push(p.keepers?'pins_clips':'pins');
 if(sealHeight(p)!==modules[sealKey(p)])box.push('TPU'+sealHeight(p));
 if(docked(p))box.push('dock');
 if(boxesOn(p))box.push('bins');else if(p.dividers){const q=cavitySize(p),d=divisionPlan(q);box.push(panelRegions(q,d).regions.length+'cells',p.plate+'mm')}
 return ['ParaBox',...box].join('_');
}
$('pairZip').onclick=exportDockStack;
const settingsVersion=p=>Object.keys(sealRanges).some(k=>p[k]!=null&&p[k]!==modules[k])?14:p.pinType&&p.pinType!=='round'?13:docked(p)?12:9;
const config=()=>JSON.stringify({version:settingsVersion(params),unit:'mm',...params,colors},null,2);
const partID=b=>String(b.kind)+(b.variant?'_'+b.variant:'');
const distinct=set=>set.filter((b,i)=>set.findIndex(x=>partID(x)===partID(b))===i);
const copiesOf=(set,b)=>set.filter(x=>partID(x)===partID(b)).length;
const uniqueParts=()=>distinct(parts);
const partLabel=b=>tr(names[b.kind])+(b.spec&&b.variant?' · '+tr('type_'+b.variant):b.variant?' '+b.variant:'');
const partFile=(b,n)=>names[b.kind]+(b.variant?'_'+b.variant:'')+'_x'+n+'.stl';
const binaryPart=b=>{
 const v=bedItem(b);if(!v.fits)throw Error(tr('outsideBed'));
 return orientedSTL(v.tris);
};
const entryLabel=b=>copiesOf(parts,b)+' × '+partLabel(b);
const quantity=k=>bodies.filter(b=>b.kind===k).length;
const orientation=['flat','inverted','flex','upright','broad','vertical','vertical','vertical','noSupports','panelPrint','panelPrint',null,null,null,'sidePrint','sidePrint','flat','framePrint'];
const printAdvice=(b,p=params)=>tr(b.spec&&b.variant?(b.variant==='split'?'gluePair':'layPin'): b.kind===1&&isFlat(p)?'printFlatLid':b.kind===14&&hardwareFor(p).foot.wide?'widePrint':orientation[b.kind]);
function lidNotes(p){
 const lines=[tr(isFlat(p)?'flatLid':'classicLid'),isFlat(p)?tr('matchingBase'):''];
 lines.push(line(measure('sealHeight',dims(sealHeight(p))),measure('sealContact',dims(sealOverlap(p)))),tr('sealCheck'));
 if(screwSize(p))lines.push(boltSummary(p),tr('boltUse'));
 if(printsPins(p))lines.push(tr('type_'+p.pinType));
 if(docked(p)&&printsPins(p)&&p.keepers)lines.push(tr('release'));
 if(p.dividers)lines.push(measure('flatGap',dims(innerDepth(p)+p.drop)));
 return lines.filter(Boolean).join('\r\n');
}
function report(){
 const p=params,lines=[line('ParaBox',tr('list')),''];
 for(const b of uniqueParts()){
  lines.push(line(entryLabel(b),printAdvice(b)));
  if(b.spec)lines.push('    '+line(measure('shaft','Ø '+fmt(b.spec.diameter)),
   measure('head',dims(b.spec.head,p.capH)),measure('total',dims(b.spec.total)),measure('eye',dims(b.spec.eyeAt))));
 }
 if(p.dividers)lines.push('',tr(organizerAdvice(p)),$('cellData').textContent);
 lines.push(lidNotes(p),tr('usableArea')+' · '+bedSize());
 if(docked(p))lines.push('',dockNotes(p));
 lines.push('',tr('slicer'));
 if(!screwSize(p)&&p.mount==='top')lines.push(tr('topNote'),measure('pilot',dims(p.pilot)),tr('washers',dims(p.arm)));
 else if(!screwSize(p)&&p.mount!=='none')lines.push(tr('align'),p.pins?tr('two'):line(tr('bolts'),measure('span',dims(p.arm+p.play+p.lug))));
 if(printsPins(p)){
  if(p.pinType==='round')lines.push('',tr('pinHelp'),tr('install'));
  else lines.push('',tr(p.pinType==='split'?'gluePair':'layPin'));
  if(p.keepers)lines.push(clipSize(bodies.find(x=>x.kind===8).keeper),tr('clipHow'),tr('clipHelp'),docked(p)?'':tr('release'));
  else lines.push(measure('wire',dims(p.wire)),tr('metal'));
  if(p.pinType==='round')lines.push(tr('weak'));
  lines.push(tr('test'));
  if($('accessWarn').textContent)lines.push(tr('access'));
 }
 lines.push('',tr('share'),modelCredit);
 return lines.join('\r\n');
}
$('singleKeeper').onclick=()=>{
 const b=parts.find(x=>x.kind===8);if(!b)return;
 if(allowPrint([b]))save('ParaBox-R-clip-'+params.wire+'mm.stl',binaryPart(b));else return;
 message(line(tr('started'),measure('copies',quantity(8))));
};
$('save').onclick=()=>save(stem()+'.json',config());
$('load').onchange=async e=>{
 try{
  let p;
  try{p=JSON.parse(await e.target.files[0].text())}catch{throw Error(tr('badConfig'))}
  if(!p||![1,2,3,4,5,6,7,8,9,10,11,12,13,14].includes(p.version)||p.unit!=='mm')throw Error(tr('badConfig'));
  if(['modular','adapter'].includes(p.stack)){message(tr('retired'));return}
  if(validColors(p.colors)){colors=factoryColors.map((c,i)=>p.colors[i]||c);syncColors()}
  mode=docked(p)?'stacked':p.dividers?'inside':'closed';shown.fill(true);apply(p);if(!$('error').textContent)message(tr(docked(p)&&p.version<12?'newDock':p.version<9&&boxesOn(p)?'binShape':p.cover&&p.dividers?'oldCover':docked(p)&&!stockSize(p)?'snapped':'loaded'));
 }catch(err){message(tr('badFile')+' '+err.message)}finally{e.target.value=''}
};
function hint(){
 const cad=$('format').value==='step',whole=$('part').value==='all',b=parts.find(x=>partID(x)===$('part').value);
 $('hint').textContent=cad?tr(whole?'cadAll':'cadOne'):whole?
  tr('zip')+'\n'+line(...uniqueParts().map(entryLabel)):
  measure('copies',copiesOf(parts,b));
 const issues=cad?[]:bedIssues(whole?parts:[b]);
 $('download').disabled=issues.length>0;
 $('hint').classList.toggle('bad',issues.length>0);
 if(issues.length)$('hint').textContent=bedWarning(issues)+'\n'+tr('bedExport');
 else if(!cad)$('hint').textContent+='\n'+tr('usableArea')+' · '+bedSize()+(whole?'':'\n'+bedLabel(bedItem(b)));
}
$('format').onchange=$('part').onchange=hint;
$('export').onclick=()=>{
 $('summary').textContent=line(measure('inside',$('height').textContent),measure('pieces',bodies.length));
 hint();$('dialog').showModal();
};
$('close').onclick=()=>$('dialog').close();
$('download').onclick=()=>{
 const k=$('part').value,whole=k==='all',b=parts.find(x=>partID(x)===k),name=stem()+(whole?'':'_'+names[b.kind]+(b.variant?'_'+b.variant:''));
 if($('format').value==='step')save(name+'.step',stepFile(whole?bodies:[b],params));
 else if(!whole)save(name+'.stl',binaryPart(b));
 else save(name+'.zip',zip([...uniqueParts().map(b=>[partFile(b,copiesOf(parts,b)),binaryPart(b)]),['settings.json',config()],['assembly.txt',report()]]));
 $('dialog').close();message(tr('started'));
};
$('original').onclick=()=>{mode='closed';shown.fill(true);apply(defaults);message(tr('original'))};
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
setupColors();translatePage(preferred);
$('language').onchange=e=>{
 translatePage(e.target.value);
 try{localStorage.setItem(languageKey,language)}catch{}
 // Preserve incomplete input, camera, selected parts and open settings panels.
 update();
 if($('error').textContent&&parts.length)refresh();
};
// An optional local link can reopen a known box size without changing the
// saved defaults or overwriting an existing tab's unsaved configuration.
function validColors(v){return Array.isArray(v)&&[14,17,19,names.length].includes(v.length)&&v.every(x=>typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x))}
window.addEventListener('pagehide',()=>{if(timer)update()});
const saved=restoreSession();
if(saved.params&&!saved.params.version){
 // Older sessions predate the two independent feet per cell.
 saved.params.version=11;
 if(saved.lastStock)saved.lastStock.fixings='[]';
}
initBed(saved);
const query=new URLSearchParams(location.search),explicit=fields.some(k=>query.has(k));
if(validColors(saved.colors)){colors=factoryColors.map((c,i)=>saved.colors[i]||c);syncColors()}
lastMount=saved.lastMount||'front';
const launch=query.get('demo')||(!explicit&&!saved.params&&document.documentElement.dataset.start);
const demo=launch==='stack'?'dock':launch,example=['dividers','stack','bins','dock','250','50','angles','pins','seal'].includes(demo);
const opened=explicit||example||!saved.params?{...initial}:{...saved.params};
if(demo==='angles'){
 const shapes=[[0,0,2,2,'1110'],[2,0,3,2,'111101'],[0,2,3,2,'010111'],[3,2,2,2]];
 Object.assign(opened,{l:200,w:160,h:40,mount:'none',dividers:true,lidStyle:'flat',lidChosen:true,drop:.3,
  pattern:'bins',autoPitch:false,binPitch:40,cols:5,rows:4,panelLayout:JSON.stringify(shapes),
  binLayout:JSON.stringify([...shapes,[1,1,1,1],[3,1,1,1],[0,2,1,1],[2,2,1,1]])});
}else if(demo==='50')Object.assign(opened,standardCase({...start250(initial),l:spanFor('l',1),w:spanFor('w',1),h:30,lidStyle:'flat',lidChosen:true,drop:.3}));
else if(demo==='250')Object.assign(opened,start250(initial),{mixed:true});
else if(example&&!['pins','seal'].includes(demo)){
 Object.assign(opened,{dividers:true,lidStyle:'flat',drop:.3,plate:2.4,splitX:'1 1.6 1'});

 if(['bins','dock'].includes(demo))Object.assign(opened,{...start250(opened),l:spanFor('l',4),w:spanFor('w',4),mateRows:0,autoPitch:false,mixed:true,pattern:'bins',binLayout:'[[0,0,2,2],[2,0,2,1],[2,1,1,2],[3,1,1,1],[3,2,1,1],[0,2,2,1]]'});
}
if(example&&!['pins','seal'].includes(demo))mode=['stack','dock','250','50'].includes(demo)?'stacked':'inside';
for(const k of fields)if(query.has(k))opened[k]=Number(query.get(k));
$('openUpper').checked=!explicit&&!example&&!!saved.openUpper;
if(!explicit&&!example&&Number.isFinite(saved.lift)){$('lift').value=saved.lift;$('liftValue').textContent=dims(+$('lift').value)}
if(!explicit&&!example&&['closed','open','inside','print','explode','stacked'].includes(saved.mode))mode=saved.mode;
try{
 apply(opened);if(!parts.length)throw Error();
 if(example){
  if(['bins','dock','250','50'].includes(demo))$('gear-'+(demo==='bins'?'division':'stack')).click();
  if(demo==='seal'){$('gear-size').click();$('sealFit').scrollIntoView({block:'center',inline:'nearest'})}
  if(demo==='pins'){
   $('gear-pins').click();$('inspectPin').click();
   $('gear-pins').scrollIntoView({block:'start'});
  }
  if(demo==='angles'){$('gear-division').click();pickMode(true);$('lookInside').click()}
  if(demo==='50'){$('lift').value=47;$('lift').oninput()}
  if(['stack','dock'].includes(demo)){$('lift').value=demo==='dock'?64:36;$('lift').oninput()}
  try{const url=new URL(location.href);url.searchParams.delete('demo');history.replaceState(null,'',url)}catch{}
 }
 if(!explicit&&!example&&docked(opened)&&Number.isInteger(saved.baseIndex)&&saved.baseIndex>=0){
  baseIndex=saved.baseIndex;renderMounts(params);
  if(saved.mode==='holes'){mode='holes';$('view').value='bottom';refresh();viewer.fit(views.bottom)}
  remember();
 }
 if(!explicit&&!example){freeSize=saved.freeSize||freeSize;lastStock=saved.lastStock||null;remember()}
 if(!explicit&&!example&&saved.external&&!docked(opened)){basis(true);update()}
}catch{mode='closed';apply(initial);if(['modular','adapter'].includes(opened.stack))message(tr('retired'))}
