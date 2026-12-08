// Wheel changes are relative to the typed value. Native stepUp snaps to a
// multiple of the HTML step and would discard fine clearances such as 0.25.
const integerFields=new Set(['n','m','cols','rows','ribsL','ribsR']);
document.addEventListener('wheel',e=>{
 const input=e.target;
 if(!input.matches?.('input[type=number]:enabled')||input.readOnly||e.ctrlKey||e.metaKey||!e.deltaY||!e.cancelable)return;
 const value=input.valueAsNumber;
 if(!Number.isFinite(value))return;
 e.preventDefault();
 const step=integerFields.has(input.id)?1:.2;
 const lo=input.min===''?-Infinity:Number(input.min),hi=input.max===''?Infinity:Number(input.max);
 const next=Math.max(lo,Math.min(hi,Number((value-Math.sign(e.deltaY)*step).toFixed(10))));
 if(next===value)return;
 input.valueAsNumber=next;
 // Main fields debounce expensive mesh updates on input. Rebuilt plan and
 // insert fields commit on change, including when the pointer never focuses them.
 input.dispatchEvent(new Event('input',{bubbles:true}));
 if(!input.oninput)input.dispatchEvent(new Event('change',{bubbles:true}));
},{passive:false});

// Configuration and visibility are separate. Closing a section never
// disables its parts. Session state stores only the last valid model.
const sessionKey='parabox.modular.v2',factoryColors=['#374f62','#607e94','#0dc49a','#ff902d','#ee7024','#9aacba','#9aacba','#9aacba','#d93256','#26a69a','#e6a23c','#49738e','#49738e','#836ac8','#1f313b','#ff802a','#20ae98','#21a695'];
let colors=factoryColors.slice(),paintKind=0,lastMount='front';
const gear='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M9.6 2h4.8l.7 2.8 1.8 1 2.8-.8 2.4 4.1-2.1 2v2l2.1 2-2.4 4.1-2.8-.8-1.8 1-.7 2.6H9.6l-.7-2.6-1.8-1-2.8.8-2.4-4.1 2.1-2v-2l-2.1-2L4.3 5l2.8.8 1.8-1Z"/><circle cx="12" cy="12" r="3.5"/></svg>';
function sectionCard(el,key,toggle){
 const header=el.querySelector('.label'),title=header.querySelector('h2');
 const panel=document.createElement('div');panel.id='panel-'+key;panel.className='settings';panel.hidden=true;
 header.remove();while(el.firstChild)panel.append(el.firstChild);
 const bar=document.createElement('div');bar.className='cardBar';
 const button=document.createElement('button');button.className='gear';button.id='gear-'+key;button.setAttribute('aria-controls',panel.id);
 button.setAttribute('aria-expanded','false');button.innerHTML='<span><strong data-t="'+title.dataset.t+'"></strong><small id="brief-'+key+'"></small></span>'+gear;
 button.onclick=()=>{panel.hidden=!panel.hidden;button.setAttribute('aria-expanded',String(!panel.hidden))};
 if(toggle){
  let check=$(toggle);
  if(!check){check=document.createElement('input');check.type='checkbox';check.id=toggle}
  check.dataset.aria=title.dataset.t;bar.append(check);
 }else{const icon=header.querySelector('i');if(icon)bar.append(icon)}
 bar.append(button);el.append(bar,panel);
}
function initCards(){
 $('openUpper').onchange=()=>{mode='stacked';refresh();viewer.fit();remember()};
 for(const [count,axis] of [['cols','X'],['rows','Y']]){
  $(count).addEventListener('input',()=>{$('split'+axis).value='';$('panelLayout').value='';selection=null;waitingCorner=false});
 }
 initSizes();initPlanner();initSeatMap();$('dockTest').onclick=exportDockSample;
 for(const k of ['mixed','reverse','mateCols','mateRows'])$(k).onchange=()=>{if($('reverse').checked)$('mateRows').value=0;baseIndex=0;mode='stacked';update();viewer.fit()};
 $('pattern').addEventListener('change',()=>{
  const next=$('pattern').value;
  // Switching between trays and the grid keeps both drawings. A single
  // axis has a different cell map and cannot reuse a two-dimensional one.
  if(['x','y'].includes(next)||(['x','y'].includes(params?.pattern)&&next!=='bins'))$('panelLayout').value='';
  selection=null;waitingCorner=false;mode='inside';shown.fill(true);
 });
 const section=id=>$(id).closest('section');
 sectionCard(section('dims'),'size');
 sectionCard($('ribSection'),'ribs','useRibs');initShell();
 sectionCard($('stackSection'),'stack','useStack');
 sectionCard($('dividerSection'),'division','dividers');
 sectionCard(section('counts'),'fasteners');
 sectionCard(section('mount'),'handle','useHandle');
 const keep=document.querySelector('.keeperBlock'),own=document.createElement('section');
 section('pins').after(own);own.innerHTML='<div class="label"><h2 data-t="clips"></h2></div>';own.append(keep);
 sectionCard(own,'keepers','keepers');sectionCard(section('pins'),'pins','pins');
 $('pinLine').remove();keep.querySelector('.check').remove();
 sectionCard(section('height'),'result');
 for(let i=9;i<names.length;i++){if(!names[i])continue;const o=new Option('',i);o.dataset.t=names[i];$('part').add(o)}
 const open=k=>{if($('panel-'+k).hidden)$('gear-'+k).click()};
 $('useHandle').onchange=()=>{if($('useHandle').checked)open('handle');$('mount').value=$('useHandle').checked?lastMount:'none';$('mount').onchange()};
 $('useStack').onchange=()=>{if($('useStack').checked){open('size');open('stack')}$('stack').value=$('useStack').checked?'dock':'off';changeFamily()};

 $('lidStyle').onchange=()=>{switchLid($('lidStyle').value,true);update();viewer.fit()};
 $('dividers').onchange=()=>{
  if(!$('lidChosen').checked)switchLid($('dividers').checked?'flat':'classic',false);
  if($('dividers').checked){open('division');showMode('inside')}update();viewer.fit()};
 $('pattern').onchange=()=>{update();viewer.fit()};
 for(const k of ['splitX','splitY'])$(k).oninput=()=>{lock(true);clearTimeout(timer);timer=setTimeout(update,240)};
 $('enableDivision').onclick=()=>$('dividers').click();
 $('lift').oninput=()=>{mode='stacked';$('liftValue').textContent=docked(params)?$('lift').value+'%':dims(+$('lift').value);refresh();viewer.fit();remember()};
 $('lookInside').onclick=()=>{showMode('inside');$('view').value='top';viewer.fit(views.top)};
 $('showStack').onclick=()=>showMode('stacked');

}
function showMode(next){
 mode=next;$('detail').value='all';shown.fill(true);refresh();viewer.fit();remember();
}
// Keep the editable dimensions when moving in and out of the stock family.
let freeSize=null,lastStock=null;
function sizeSnapshot(p){
 return Object.fromEntries(['l','w','h','t','n','m','mount','tilt','pitch','axisHeight','clipAt','hingeAt','mateCols','mateRows','reverse','mixed','fixings'].map(k=>[k,p[k]]));
}
function setSize(p){
 basis(false,p);
 for(const k of ['mount','tilt','pitch','axisHeight','clipAt','hingeAt'])$(k).value=p[k]??'';
}
function changeFamily(){
 const prev={...readClassic(),...readModules()},on=$('stack').value==='dock';
 if(on){
  freeSize=sizeSnapshot(prev);
  const p=lastStock?standardCase({...prev,...lastStock}):start250(prev);
  setDockSize(p);
 }else{
  lastStock=sizeSnapshot(prev);
  setDockSize({...prev,...(freeSize||sizeSnapshot(initial))});
 }
 baseIndex=0;mode=on?'stacked':'closed';shown.fill(true);$('detail').value='all';update();viewer.fit();
}
function switchLid(style,explicit){
 const old=params?.lidStyle||'classic',gap=+$('drop').value;
 // Do not save an invalid height from the field that is about to be hidden.
 const key=sealKey({lidStyle:old}),field=$(key);
 if(!Number.isFinite(field.valueAsNumber)||!field.validity.valid)field.value=params?.[key]??modules[key];
 if(Number.isFinite(gap)&&gap>=0)$(old+'Drop').value=gap;
 $('lidStyle').value=style;$('lidChosen').checked=explicit;
 $('drop').value=$(style+'Drop').value;
 shown.fill(true);$('detail').value='all';
}
function setDockSize(p){
 setSize(p);
 for(const k of ['mateCols','mateRows','fixings'])$(k).value=p[k]??initial[k];
 for(const k of ['mixed','reverse'])$(k).checked=!!p[k];
}
function initSizes(){
 for(const [k,values] of Object.entries(stock)){
  const id='stock-'+k,wrap=planNode('div','field',''),label=planNode('label','',''),select=document.createElement('select');
  const horizontal=k==='l'||k==='w';
  label.dataset.t=horizontal?k:k==='h'?'stockH':'stockT';label.htmlFor=id;select.id=id;
  for(const v of values){
   const mm=horizontal?Math.round(v+earSize[k]):v;
   select.add(new Option(mm+' mm',mm));
  }
  select.onchange=()=>{
   const prev=read(),v=+select.value;
   const p=standardCase({...prev,[k]:horizontal?spanFor(k,v/pitchXY):v});
   if(horizontal){
    if(k==='l'&&cells(prev,k)<=2&&cells(p,k)>2){p.n=p.m=2;p.clipAt=p.hingeAt=''}
    // A changed footprint has a different map of available seats.
    p.fixings=JSON.stringify(fixingData(prev).map(c=>({...c,sites:null})));
   }
   setDockSize(p);baseIndex=0;update();viewer.fit();
  };
  wrap.append(label,select);$('stockSizes').append(wrap);
 }
 for(let n=1;n<=stock.l.length;n++){
  $('mateCols').add(new Option(n*pitchXY+' mm',n));
  $('mateRows').add(new Option(n*pitchXY+' mm',n));
 }
 $('family').onchange=()=>{if(($('family').value==='dock')!==$('useStack').checked)$('useStack').click()};
}
function sizeFields(p){
 const on=docked(p);
 $('family').value=p.stack;$('stackSection').hidden=!on;$('useStack').hidden=true;$('stockSizes').hidden=!on;$('dims').hidden=on;
 $('innerMode').parentElement.hidden=on;$('measureHelp').hidden=on;
 for(const k in stock){
  $(k).disabled=on;
  $('stock-'+k).value=k in earSize?Math.round(p[k]+earSize[k]):p[k];
 }
 const flat=isFlat(p);
 $('t').closest('.field').hidden=$('stock-t').closest('.field').hidden=flat;
 $('t').disabled=on||flat;$('stock-t').disabled=flat;
 $('flatInfo').hidden=!flat;
 $('flatInfo').textContent=tr('deckSize')+' '+dims(lidSkin(p))+' · '+tr('matchingBase');
 $('mount').querySelector('[value=top]').disabled=on;
 $('mount').querySelector('[value=front]').disabled=on&&cells(p,'l')<=2;
 $('mateRows').disabled=p.reverse;
}


function readClassic(){
 const p=Object.fromEntries(fields.map(k=>[k,convert($(k).valueAsNumber,k,-1)]));
 for(const k in options)p[k]=typeof options[k]==='string'?$(k).value:(k==='pins'||k==='keepers')?$(k).checked:$(k).valueAsNumber;
 return p;
}
function readModules(){
 return Object.fromEntries(Object.entries(modules).map(([k,v])=>[k,typeof v==='boolean'?$(k).checked:typeof v==='number'?($(k).value===''?NaN:Number($(k).value)):$(k).value]));
}
function setModules(p){
 for(const [k,v] of Object.entries(modules)){
  if(typeof v==='boolean')$(k).checked=p[k];else $(k).value=p[k];
 }
}
function featurePanels(p){
 sizeFields(p);showShell(p);
 $('measureHelp').textContent=tr(external?'outerHelp':'innerHelp');
 $('useStack').checked=docked(p);$('useHandle').checked=p.mount!=='none';
 if(p.mount!=='none')lastMount=p.mount;
 $('gear-keepers').closest('section').hidden=!printsPins(p);
 $('enableDivision').hidden=p.dividers;$('dividerControls').hidden=!p.dividers;
 for(const k of ['cols','splitX'])$('row-'+k).hidden=p.pattern==='y';
 for(const k of ['rows','splitY'])$('row-'+k).hidden=p.pattern==='x';
 if(!docked(p)&&['stacked','holes'].includes(mode))mode='closed';
 $('brief-stack').textContent=docked(p)?dims(...outerXY(p)):tr(p.stack);
 $('brief-division').textContent=p.dividers?(p.pattern==='y'?1:p.cols)+' × '+(p.pattern==='x'?1:p.rows)+' · '+dims(p.plate):tr('off');
 $('brief-size').textContent=(docked(p)?dims(...outerXY(p),p.h):dims(cavitySize(p).l,cavitySize(p).w,p.h))+(isFlat(p)?'':' + '+dims(p.t));
 $('brief-fasteners').textContent=tr('latches')+' ×'+p.n+' · '+tr('m')+' ×'+p.m;
 $('brief-handle').textContent=$('mount').selectedOptions[0]?.textContent||'';
 $('brief-pins').textContent=p.pins?tr('type_'+p.pinType):tr('off');
 $('brief-keepers').textContent=p.keepers?tr('hole')+' '+dims(p.wire):tr('off');
 plannerFields(cavitySize(p));dockFields(p);
}
function featureSummary(design){
 const p=cavitySize(design);
 $('brief-result').textContent=$('outer').textContent;
 renderPlan(p);
 if(boxesOn(p)){
  const g=binPlan(p),types=new Map(g.bins.map(r=>[binVariant(g,r),r]));
  $('cellData').textContent=g.nx+' × '+g.ny+' · '+dims(g.s)+' · '+tr('bins')+' ×'+g.bins.length+'\n'+
   [...types].map(([name,r])=>(r[4]?name+' · '+tr('envelope'):name.replace('x',' × '))+' → '+dims(r[2]*g.s-.7,r[3]*g.s-.7,g.top-g.floor)).join('\n');
 }else if(p.dividers){
  const d=divisionPlan(p),{a,b,height}=d,r=panelRegions(p,d);
  if(r.regions.length<r.all.length){
   $('brief-division').textContent=tr('compartments')+' ×'+r.regions.length+' · '+dims(p.plate);
   const sizes=new Map();
   for(const cell of r.regions){
    const [x,y]=regionSize(p,r,cell),size=(cell[4]?tr('envelope')+' · ':'')+dims(x,y);
    sizes.set(size,(sizes.get(size)||0)+1);
   }
   $('cellData').textContent=[tr('compartments')+' ×'+r.regions.length+' · '+tr('clearSizes'),...[...sizes].map(([size,n])=>n+' × '+size),tr('panelHeight')+' '+dims(height)].join('\n');
  }else $('cellData').textContent=tr('compartments')+' ×'+r.regions.length+' · '+tr('clearSizes')+'\nX   '+a.sizes.map(fmt).join(' / ')+' mm\nY   '+b.sizes.map(fmt).join(' / ')+' mm\n'+tr('panelHeight')+' '+dims(height);
 }
 if(docked(p)){
  const {mate,copies,across,deep}=dockPair(design);
  renderMounts(design);
  $('tileData').textContent=tr('dockCount',p.reverse?copies:1,p.reverse?1:copies)+' · '+dims(...outerXY(mate),mate.h)+' · '+across+' × '+deep;
  $('rowOrder').hidden=deep<2;
 }
}
function restoreSession(){try{return JSON.parse(sessionStorage.getItem(sessionKey))||{}}catch{return {}}}
function remember(){
 if(!params)return;
 try{sessionStorage.setItem(sessionKey,JSON.stringify({params:{...params,version:settingsVersion(params)},colors,printer,external,mode,freeSize,lastStock,baseIndex,openUpper:$('openUpper').checked,lift:+$('lift').value,lastMount}))}catch{}
}
function syncColors(){
 colors.forEach((hex,k)=>{palette[k]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)});
 for(const e of all('[data-kind]'))e.querySelector('.dot').style.setProperty('--c',colors[+e.dataset.kind]);
}
function setPaint(hex){
 if(!/^#[0-9a-f]{6}$/i.test(hex))return;
 for(const k of paintKind===5?[5,6,7]:[paintKind])colors[k]=hex;
 $('paint').value=hex;syncColors();refresh();remember();
}
function colorDialog(k){
 paintKind=k;$('paint').value=colors[k];$('colorTitle').textContent=tr(groups[k]);
 $('colors').showModal();
}
function setupColors(){
 for(const hex of ['#213749','#607e94','#b7ced8','#faf8ee','#202328','#707476','#844e30','#c93649','#f07821','#ffbd42','#7ab555','#0caa92','#2597dd','#354fc4','#825bc1','#eb78a0']){
  const b=document.createElement('button');b.style.background=hex;b.title=hex;b.setAttribute('aria-label',hex);b.onclick=()=>setPaint(hex);$('swatches').append(b);
 }
 $('closeColor').onclick=()=>$('colors').close();$('paint').oninput=e=>setPaint(e.target.value);
 $('restoreColor').onclick=()=>setPaint(factoryColors[paintKind]);
 syncColors();
}
