// Percentages run left to right on both long edges and front to back on
// both short edges. Empty lists follow the automatic layout after resizing.
const stationsUI=[
 ['n','clipAt','n'],['m','hingeAt','m'],
 ['ribsL','leftAt','ribsL'],['ribsR','rightAt','ribsR']
];
function resetStations(count){
 const row=stationsUI.find(v=>v[0]===count);
 if(row)$(row[1]).value='';
}
function initShell(){
 for(const [k,min,max] of [['wall',2,6],['floorSkin',2,8],['roof',2,8],['flatRoof',3,7],...Object.entries(sealRanges).map(([k,range])=>[k,...range])]){
  $('skins').insertAdjacentHTML('beforeend','<div class="field" id="skin-'+k+'"><label for="'+k+'" data-t="'+(sealRanges[k]?'sealHeight':k)+'"></label><div class="number"><input id="'+k+'" type="number" min="'+min+'" max="'+max+'" step="0.1"><span>mm</span></div></div>');
 }
 for(const k of Object.keys(sealRanges)){
  $(k).step='any';$(k).setAttribute('aria-describedby','sealFit');
 }
 for(const [count,id,label] of stationsUI){
  if(count.startsWith('ribs'))$('ribCounts').insertAdjacentHTML('beforeend','<div class="field"><label for="'+count+'" data-t="'+label+'"></label><div class="count"><button data-d="-1">−</button><input type="number" min="0" max="32" step="1" id="'+count+'"><button data-d="1">+</button></div></div>');
  $(count).addEventListener('input',()=>resetStations(count));
  $(count).closest('.field').insertAdjacentHTML('afterend','<div class="stationList" id="group-'+id+'"><input type="hidden" id="'+id+'"><div id="rows-'+id+'"></div><button class="stationReset" id="auto-'+id+'" data-t="autoStations"></button></div>');
  $('auto-'+id).onclick=()=>{$(id).value='';update()};
 }
 $('useRibs').onchange=()=>{if($('useRibs').checked&&$('panel-ribs').hidden)$('gear-ribs').click();update()};
}
function showShell(p){
 const q=shellSize(p),inside=cavitySize(p),flat=isFlat(p);
 const k=sealKey(p),[low,high]=sealRanges[k];
 $('skin-classicSeal').hidden=flat;$('skin-flatSealHeight').hidden=!flat;
 $('sealFit').textContent=fmt(low)+'–'+fmt(high)+' mm'+(Number.isFinite(sealHeight(p))?' · '+tr('sealContact')+' '+dims(sealOverlap(p)):'');
 $('skin-roof').hidden=flat;$('skin-flatRoof').hidden=!flat;
 $('ribCounts').hidden=!p.useRibs;
 $('brief-ribs').textContent=p.useRibs?p.ribsL+' / '+p.ribsR+' · '+tr('sideOrder'):tr('off');
 $('skinInfo').hidden=!docked(p);
 $('skinInfo').textContent=tr('inside')+' '+dims(inside.l,inside.w)+' · '+tr('floorSkin')+' '+dims(p.floorSkin+dockBase+basePad(p))+' · '+tr('roof')+' '+dims(flat?lidSkin(p):p.roof+dockLid+roofPad(p));
 for(const [count,id,label] of stationsUI){
  const side=count.startsWith('ribs'),span=side?q.w:q.l,n=p[count],group=$('group-'+id),rows=$('rows-'+id);
  group.hidden=!(n>0&&Number.isInteger(n)&&n<=64&&span>0);
  if(side&&!p.useRibs)continue;
  if(group.hidden)continue;
  const raw=$(id).value;
  let values;
  try{
   const v=side?ribCenters(q,count==='ribsL'?-1:1):count==='n'?clipCenters(q):hingeCenters(q);
   values=v.map(x=>100*(x/span+.5));
  }catch{
   const auto={...q,[id]:''};
   let defaults=[];
   try{defaults=side?ribCenters(auto,count==='ribsL'?-1:1):count==='n'?clipCenters(auto):hingeCenters(auto)}catch{}
   const fields=raw.trim().split(/\s+/);
   values=Array.from({length:n},(_,i)=>fields[i]&&fields[i]!=='*'?Number(fields[i]):
    defaults.length?100*(defaults[i]/span+.5):100*(i+1)/(n+1));
  }
  if(rows.children.length!==n){
   rows.replaceChildren();
   for(let i=0;i<n;i++){
    const row=document.createElement('div');row.className='stationRow';
    row.innerHTML='<span>'+(i+1)+'</span><input type="range" min="0" max="100" step=".1"><input type="number" min="0" max="100" step=".1" id="'+id+'-'+i+'"><span>%</span>';
    const [slider,number]=row.querySelectorAll('input');
    for(const e of [slider,number]){
     e.oninput=()=>{
      if(e===slider)number.value=e.value;else slider.value=e.value;
      const old=$(id).value.trim().split(/\s+/);
      const values=Array.from(rows.children,(_,j)=>old[j]||'*');
      values[i]=number.value||'NaN';$(id).value=values.join(' ');
      lock(true);clearTimeout(timer);timer=setTimeout(update,160);
     };
     e.onchange=update;
    }
    rows.append(row);
   }
  }
  Array.from(rows.children).forEach((row,i)=>{
   for(const e of row.querySelectorAll('input')){
    if(document.activeElement!==e)e.value=Number.isFinite(values[i])?+values[i].toFixed(3):'';
    if(e.type==='range'){
     const edge=side?8:21,gap=side?6:32;
     const lo=Math.max(100*edge/span,i?values[i-1]+100*gap/span:0);
     const hi=Math.min(100-100*edge/span,i+1<n?values[i+1]-100*gap/span:100);
     e.min=lo<hi?Math.ceil(lo*1000-1e-6)/1000:0;
     e.max=lo<hi?Math.floor(hi*1000+1e-6)/1000:100;
     e.step='0.001';e.value=values[i];
    }
    e.setAttribute('aria-label',tr(label)+' '+(i+1)+' (%)');
    e.title=fmt(span*values[i]/100)+' mm';
   }
  });
  $('auto-'+id).disabled=!raw;
 }
}
