let printer={...defaultBed},plateIndex=0,plateFilter='all',proposal=null;
const stockBeds=[180,200,220,235,250,256,300,320,350,400,500];
const bedSize=()=>{const {w,h}=usableBed(printer);return dims(w,h)};
const bedItem=b=>onBed(b,usableBed(printer));
const bedSpan=v=>dims(v.w,v.h)+(v.angle?' · '+fmt(v.angle*180/Math.PI)+'°':'');
const bedLabel=v=>partLabel(v.part)+' · '+bedSpan(v);
function bedIssues(set){
 return distinct(set).map(bedItem).filter(v=>!v.fits);
}
function bedWarning(issues){
 return tr('outsideBed')+' · '+bedSize()+'\n'+issues.map(bedLabel).join('\n');
}
function allowPrint(set){
 const issues=bedIssues(set);
 if(!issues.length)return true;
 if(parts.includes(issues[0].part))inspectBed();
 $('bedProblem').textContent=bedWarning(issues);$('bedProblemDialog').showModal();return false;
}
function inspectBed(){
 mode='print';shown.fill(true);$('detail').value='all';plateIndex=0;plateFilter='all';
 $('view').value='top';refresh();viewer.fit(views.top);remember();
}
function bedStatus(){
 const issues=bedIssues(parts),bad=issues.length>0;
 const status=$('bedStatus');
 status.classList.toggle('bad',bad);
 status.textContent=bad?tr('outsideBed')+' ×'+issues.length:'✓ '+tr('fitsBed');
 status.title=bad?bedWarning(issues):tr('print');
 $('resizeBed').hidden=!bad;
 const v=stockBeds.find(x=>x===printer.width&&x===printer.depth&&printer.inset===0);
 const preset=printer.width===256&&printer.depth===256&&printer.inset===3?'a1':v?String(v):'custom';
 $('bedPreset').value=preset;
 $('customBedOption').textContent=preset==='custom'?bedSize():tr('customBed');
 $('editBed').title=tr('bedMargin')+' · '+dims(printer.inset);
}
function printLayout(visible){
 const selected=distinct(visible),pick=$('bedPart');
 if(!selected.some(b=>partID(b)===plateFilter))plateFilter='all';
 pick.replaceChildren(new Option(tr('all'),'all'),...selected.map(b=>new Option(bedLabel(bedItem(b)),partID(b))));
 pick.value=plateFilter;
 const items=(plateFilter==='all'?visible:selected.filter(b=>partID(b)===plateFilter)).map(bedItem);
 const pages=packBeds(items,usableBed(printer));
 plateIndex=Math.min(plateIndex,Math.max(0,pages.length-1));
 const page=pages[plateIndex]||{items:[]};
 $('plateNumber').textContent=tr('bedPage')+' '+(plateIndex+1)+' / '+pages.length;
 $('prevPlate').disabled=!plateIndex;$('nextPlate').disabled=plateIndex>=pages.length-1;
 $('hatchNote').hidden=!page.outside;
 const summary=new Map();
 for(const v of page.items){const s=bedLabel(v);summary.set(s,(summary.get(s)||0)+1)}
 $('plateNumber').title=[...summary].map(([s,n])=>n+' × '+s).join('\n');
 $('bedCaption').textContent=page.items.length===1?bedLabel(page.items[0]):[...new Set(page.items.map(v=>partLabel(v.part)))].join(' · ');
 $('bedCaption').classList.toggle('bad',!!page.outside);
 const x=printer.width/2,y=printer.depth/2,z=-.15;
 const corners=[[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]];
 return [{kind:-1,tint:[0,0,0],tris:[[corners[0],corners[1],corners[2]],[corners[0],corners[2],corners[3]]]},
  ...page.items.map(v=>({...v.part,tris:v.tris.map(t=>t.map(q=>add(q,[v.x,v.y,0])))}))];
}
function initBed(saved){
 if(validBed(saved.printer))printer={...saved.printer};
 const preset=$('bedPreset');
 for(const n of stockBeds)preset.add(new Option(n+' × '+n+' mm',n),$('customBedOption'));
 $('bedStatus').onclick=inspectBed;
 $('bedPart').onchange=e=>{plateFilter=e.target.value;plateIndex=0;refresh();viewer.fit()};
 for(const [id,step] of [['prevPlate',-1],['nextPlate',1]])$(id).onclick=()=>{plateIndex+=step;refresh();viewer.fit()};
 const input=()=>({width:+$('bedWidth').value,depth:+$('bedDepth').value,inset:+$('bedInset').value});
 function check(){
  const p=input(),ok=validBed(p)&&['bedWidth','bedDepth','bedInset'].every(k=>$(k).value!=='');
  $('acceptBed').disabled=!ok;
  const {w,h}=usableBed(p);$('usableSize').textContent=ok?tr('usableArea')+' · '+dims(w,h):tr('invalidBed');
 }
 for(const k of ['bedWidth','bedDepth','bedInset'])$(k).oninput=check;
 $('editBed').onclick=()=>{
  $('bedWidth').value=printer.width;$('bedDepth').value=printer.depth;$('bedInset').value=printer.inset;
  check();$('bedDialog').showModal();
 };
 $('bedDialog').onclose=()=>bedStatus();
 $('acceptBed').onclick=()=>{printer=input();$('bedDialog').close();inspectBed()};
 $('cancelBed').onclick=()=>$('bedDialog').close();
 preset.onchange=()=>{
  if(preset.value==='custom')return $('editBed').click();
  printer=preset.value==='a1'?{...defaultBed}:{width:+preset.value,depth:+preset.value,inset:0};
  inspectBed();
 };
 $('closeBedProblem').onclick=()=>$('bedProblemDialog').close();
 $('resizeBed').onclick=showBedProposal;
 $('cancelResize').onclick=()=>$('resizeDialog').close();
 $('applyResize').onclick=()=>{
  if(!proposal)return;
  const p=proposal,ext=external;
  $('resizeDialog').close();setModules(p);setSize(p);if(ext)basis(true,p);
  baseIndex=0;selection=null;waitingCorner=false;update();inspectBed();
 };
}
// Reduce only the two internal spans. Keep dimensions on the docking
// pitch, and verify the rebuilt solids including handles and inserts.
function smallerCase(p,bed,set){
 const shells=set.filter(b=>b.kind===0||b.kind===1).map(b=>atAngle(footprint(printMesh(b.tris||mesh(b),b.kind,b.printFrame)),0,bed));
 const extraX=Math.max(...shells.map(v=>v.w))-p.l,extraY=Math.max(...shells.map(v=>v.h))-p.w;
 const cap=(k,n)=>docked(p)?stock[k].filter(t=>t<=n+bedEps).at(-1):Math.floor((n+bedEps)*100)/100;
 const candidates=[[bed.w,bed.h],[bed.h,bed.w]].map(([w,h])=>({
  ...p,l:cap('l',Math.min(p.l,w-extraX)),w:cap('w',Math.min(p.w,h-extraY))
 })).filter(q=>(docked(q)?stockSize(q):q.l>=44&&q.w>=46)&&(q.l<p.l||q.w<p.w)).sort((a,b)=>b.l*b.w-a.l*a.w);
 for(let q of candidates){
  try{
   if(docked(q)){
    q=standardCase(q);
    if(q.mount!==p.mount)continue;
   }
   const bodies=build(q);
   if(bodies.some(b=>!onBed(b,bed).fits))continue;
   if(docked(q)){
    const checked=new Set();
    for(const m of dockPair(q).mates)if(!checked.has(m.fixings)){
     if(build(m).some(b=>!onBed(b,bed).fits))throw Error('size');
     checked.add(m.fixings);
    }
   }
   return q;
  }catch{ /* A smaller shell can invalidate a custom grip or cell layout. */ }
 }
 return null;
}
function showBedProposal(){
 const issues=bedIssues(parts);proposal=smallerCase(params,usableBed(printer),parts);
 const lines=[bedWarning(issues),''];
 if(proposal){
  const size=p=>dims(cavitySize(p).l,cavitySize(p).w,p.h);
  lines.push(tr('inside')+' · '+size(params)+' → '+size(proposal));
  if(docked(params))lines.push(tr('companionsCount')+' · '+dockPair(params).copies+' → '+dockPair(proposal).copies);
 }else lines.push(tr('manualBedFit'));
 $('resizeText').textContent=lines.join('\n');$('applyResize').hidden=!proposal;$('resizeDialog').showModal();
}
