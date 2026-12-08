// Positions are indexed from the front left, looking down through the case.
// The editor selects a physical base. Two identical companions may diverge.
let baseIndex=0,brush='mount',customMode=new Set();
const designsFor=p=>[p,...dockPair(p).mates];
const activeBase=p=>designsFor(p)[baseIndex]||p;
function changeMount(edit){
 const cfg=fixingData(read());
 while(cfg.length<=baseIndex)cfg.push({});
 edit(cfg[baseIndex]??={});
 $('fixings').value=JSON.stringify(cfg);update();
}
function fixingWarning(g){
 if(!g.feet.length&&!g.locks.length)return tr('bareBase');
 if(!g.locks.length||g.feet.length<(g.ys.length===1?2:4)||(g.ys.length===1?[0]:[0,1]).some(i=>new Set(g.feet.map(v=>v[i])).size<2))return tr('weakLayout');
 return '';
}
function mountProfile(kind,spec){
 const group=planNode('fieldset','mountProfile','');
 group.append(planNode('legend','',tr(kind==='foot'?'shoe':'releasePart')));
 const custom=customMode.has(baseIndex+kind)||['bore','depth'].some(k=>spec[k]!==boltDefaults(spec.bolt)[k]);
 function field(key,input){
  const l=planNode('label','',tr(key));l.htmlFor=input.id;group.append(l,input);
 }
 function select(key,opts,value,change){
  const el=document.createElement('select');el.id=kind+key;
  for(const [v,label] of opts)el.add(new Option(label,v));
  el.value=value;el.onchange=()=>change(el.value);field(key,el);
 }
 const bolts=[[3,'M3 × 6'],[4,'M4 × 6']];
 select('socketType',[...bolts,['custom',tr('customSeat')]],custom?'custom':spec.bolt,v=>{
  if(v==='custom'){customMode.add(baseIndex+kind);renderMounts(params)}
  else{customMode.delete(baseIndex+kind);changeMount(c=>c[kind]=boltDefaults(+v))}
 });
 if(custom)select('boltSize',bolts,spec.bolt,v=>changeMount(c=>c[kind]={bolt:+v,bore:Math.min(spec.bore,kind==='foot'&&+v===3?5.4:6.6),depth:spec.depth}));
 for(const [k,key,min,max] of [['bore','socketDia',2,kind==='foot'&&spec.bolt===3?5.4:6.6],['depth','socketDepth',4,6.5]]){
  const el=document.createElement('input');el.id=kind+key;el.type='number';el.step='any';el.min=min;el.max=max;el.required=true;el.value=spec[k];
  el.onchange=()=>{
   if(!el.reportValidity()){el.value=spec[k];return}
   customMode.add(baseIndex+kind);
   changeMount(c=>c[kind]={bolt:spec.bolt,bore:spec.bore,depth:spec.depth,[k]:el.valueAsNumber});
  };
  el.onkeydown=e=>{if(e.key==='Enter')el.blur()};field(key,el);
 }
 group.append(planNode('small','',boltLine(spec)));
 return group;
}
function initSeatMap(){
 const dialog=$('seatDialog'),panel=$('seatHome').closest('aside');
 let scrollTop=0;
 $('bigSeats').onclick=()=>{
  $('seatDialogBase').textContent=$('whichBase').selectedOptions[0].textContent+' · '+$('baseSize').textContent;
  scrollTop=panel.scrollTop;
  dialog.append($('seatEditor'));dialog.showModal();dialog.scrollTop=0;
 };
 $('closeSeats').onclick=()=>dialog.close();
 dialog.onclose=()=>{
  $('seatHome').append($('seatEditor'));
  panel.scrollTop=scrollTop;$('bigSeats').focus({preventScroll:true});
 };
}
function seatDots(){
 const dots=planNode('span','pair','');
 dots.setAttribute('aria-hidden','true');return dots;
}
function renderMounts(p){
 const designs=designsFor(p);
 if(baseIndex>=designs.length)baseIndex=0;
 const box=$('whichBase');box.replaceChildren();
 designs.forEach((d,i)=>{
  const above=i?!p.reverse:p.reverse;
  box.add(new Option(tr(above?'upperBox':'lowerBox')+' · '+(i?tr('companion')+' '+i:tr('mainBox')),i));
 });
 box.value=baseIndex;$('baseSize').textContent=dims(...outerXY(designs[baseIndex]));
 box.onchange=()=>{baseIndex=+box.value;renderMounts(params);if(mode==='holes'){refresh();viewer.fit(views.bottom)}remember()};
 $('viewSeats').onclick=()=>{showMode('holes');$('view').value='bottom';viewer.fit(views.bottom)};
 $('seatSTL').onclick=()=>{
  const b=baseIndex?build(activeBase(params))[0]:parts[0];
  if(allowPrint([b]))save('ParaBox-base-'+(baseIndex+1)+'.stl',binaryPart(b));
 };
 const g=dockPlan(designs[baseIndex]),area=$('seatGrid'),tools=$('seatTools');
 $('seatHint').textContent=tr('hint_'+brush);
 tools.replaceChildren();
 for(const action of ['mount','both','front','rear','none']){
  const b=planNode('button',action,tr('seat_'+action));b.dataset.brush=action;b.title=tr('hint_'+action);
  if(action!=='none')b.prepend(seatDots());
  b.setAttribute('aria-pressed',brush===action);
  b.onclick=()=>{brush=action;renderMounts(params);tools.querySelector('[data-brush="'+action+'"]').focus()};tools.append(b);
 }
 const dense=g.xs.length>5;
 area.replaceChildren();area.style.setProperty('--cols',g.xs.length*(dense?1:2));
 area.classList.toggle('dense',dense);
 // On wide bases show two full maps so even the last column stays tappable.
 const section=pt=>pt.kind==='spring'?2:dense?pt.col%2:0;
 let group=-1;
 for(const pt of [...g.points].sort((a,b)=>section(a)-section(b)||b.row-a.row||a.col-b.col)){
  const side=pt.col%2?'R':'L';
  if(group!==section(pt)){
   group=section(pt);
   const band=planNode('div','mapBand '+pt.kind,tr(pt.kind==='foot'?'shoe':'releasePart'));
   band.prepend(planNode('b','',pt.kind==='spring'?'↑':dense?(side==='L'?'←':'→'):'↔'));area.append(band);
  }
  const b=planNode('button',pt.kind+' '+pt.state,'');b.dataset.site=pt.id;
  const label=tr(pt.kind==='foot'?'shoe':'releasePart')+' '+(pt.kind==='foot'?(Math.floor(pt.col/2)+1)+' × '+(pt.row+1)+(side==='L'?' ←':' →'):pt.col+1)+' · '+tr(pt.state==='none'?'emptySeat':'seat_'+pt.state);
  b.title=label;b.setAttribute('aria-label',label);
  if(pt.kind==='foot')b.dataset.side=side;
  b.append(seatDots());
  if(pt.state==='mount'){
   const symbol=planNode('span','symbol',pt.kind==='spring'?'↑':side==='L'?'←':'→');
   symbol.setAttribute('aria-hidden','true');b.append(symbol);
  }
  b.onclick=()=>{
   changeMount(c=>{
    if(!c.sites)c.sites=Object.fromEntries(g.points.map(t=>[t.id,t.state]));
    c.sites[pt.id]=pt.state===brush?'none':brush;
   });
   area.querySelector('[data-site="'+pt.id+'"]')?.focus({preventScroll:true});
  };area.append(b);
 }
 $('autoSeats').onclick=()=>changeMount(c=>delete c.sites);
 $('clearSeats').onclick=()=>changeMount(c=>c.sites={});
 $('autoSeats').setAttribute('aria-pressed',g.hw.sites===null);
 $('seatCount').textContent=tr('mountCount',g.feet.length,g.locks.length,g.holes.length);
 const warn=fixingWarning(g);
 $('seatAlert').textContent=!warn?'':!g.feet.length&&!g.locks.length?tr('baseOnly'):tr('stackCheck');
 $('seatProfiles').replaceChildren(mountProfile('foot',g.hw.foot),mountProfile('spring',g.hw.spring));
 $('screwCount').textContent=mountList(g);
 $('stackAlert').textContent=stackWarning(p)&&!warn?tr('stackCheck'):'';
}
