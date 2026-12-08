// Top view. The rear hinge is at the top, so increasing Y goes up.
let selection=null,dragPlan=null,waitingCorner=false,planState=null;
const betweenCells=([x,y],[u,v])=>[Math.min(x,u),Math.min(y,v),Math.abs(x-u)+1,Math.abs(y-v)+1];
function atCell(e){
 const {nx,ny}=planState,r=$('planMap').getBoundingClientRect();
 if(planState.regions){
  const {xe,ye,p}=planState;
  const find=(v,edges)=>Math.max(0,Math.min(edges.length-2,edges.filter(x=>x<=v).length-1));
  return [find(((e.clientX-r.left)/r.width-.5)*p.l,xe),find(((r.bottom-e.clientY)/r.height-.5)*p.w,ye)];
 }
 const index=(v,n)=>Math.min(n-1,Math.max(0,Math.floor(v*n)));
 return [index((e.clientX-r.left)/r.width,nx),index((r.bottom-e.clientY)/r.height,ny)];
}
function placeRect(el,x,y,w,h){
 Object.assign(el.style,{left:x*100+'%',bottom:y*100+'%',width:w*100+'%',height:h*100+'%'});
}
function planNode(tag,cls,txt){
 const el=document.createElement(tag);el.className=cls;el.textContent=txt;return el;
}
let freePick=false;
function planPoint(x,y){
 const g=planState;
 return g.regions?[g.xe[x]/g.p.l+.5,g.ye[y]/g.p.w+.5]:[x/g.nx,y/g.ny];
}
function markCell(el,x,y){
 const [a,b]=planPoint(x,y),[c,d]=planPoint(x+1,y+1);
 placeRect(el,a,b,c-a,d-b);
}
function drawShape(r,cls,label){
 const cells=regionCells(r),loop=regionOutline(cells),ns='http://www.w3.org/2000/svg';
 const svg=document.createElementNS(ns,'svg'),poly=document.createElementNS(ns,'polygon');
 svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('preserveAspectRatio','none');
 svg.setAttribute('class','outline '+cls);svg.setAttribute('aria-hidden','true');
 poly.setAttribute('points',loop.map(([x,y])=>{const [a,b]=planPoint(x,y);return [100*a,100*(1-b)].join(',')}).join(' '));
 poly.setAttribute('vector-effect','non-scaling-stroke');svg.append(poly);$('planMap').append(svg);
 const tag=planNode('span','shapeTag',label);markCell(tag,...cells[0]);$('planMap').append(tag);
}
function planSelection(){
 const mark=$('planMark');if(!mark)return;
 mark.replaceChildren();mark.hidden=!selection;
 const cells=selection?regionCells(selection):[],ok=!selection||!!regionOutline(cells);
 for(const [x,y] of cells){
  const el=planNode('span','mark','');markCell(el,x,y);mark.append(el);
 }
 $('shapeNote').textContent=ok?'':tr('shapeError');
 $('joinBins').disabled=!selection||!ok;
 $('splitBins').disabled=$('emptyBins').disabled=$('clearPick').disabled=!selection;
 $('planMap').querySelectorAll('.cellPick').forEach(b=>b.setAttribute('aria-pressed',String(cells.some(v=>cellKey(...v)===b.dataset.cell))));
}
function paintCell(cell,remove){
 const cells=selection?regionCells(selection):[],key=cellKey(...cell);
 const next=cells.filter(v=>cellKey(...v)!==key);
 if(!remove)next.push(cell);
 selection=cellRegion(next);waitingCorner=false;
}
function editBins(action){
 const g=planState;if(!selection||!g)return;
 const cells=regionCells(selection),selected=new Set(cells.map(v=>cellKey(...v)));
 const next=[];
 for(const item of g.bins||g.regions){
  const all=regionCells(item),rest=all.filter(v=>!selected.has(cellKey(...v)));
  if(rest.length===all.length)next.push(item);
  else if(action!=='split'&&regionOutline(rest))next.push(cellRegion(rest));
  else for(const [x,y] of rest)next.push([x,y,1,1]);
 }
 if(action==='join'){
  if(!regionOutline(cells))return;
  next.push(selection.slice());
 }else if(action==='split')for(const [x,y] of cells)next.push([x,y,1,1]);
 if(g.bins)$('binLayout').value=JSON.stringify(next);
 else $('panelLayout').value=JSON.stringify(next.filter(r=>r[2]*r[3]>1));
 selection=null;waitingCorner=false;update();viewer.fit();
}
function pickButtons(g){
 const map=$('planMap');
 for(const [x,y] of g.all){
  const b=planNode('button','cellPick','');b.setAttribute('aria-label','X'+(x+1)+' Y'+(y+1));
  b.dataset.cell=cellKey(x,y);markCell(b,x,y);
  b.onclick=e=>{
   if(e.detail)return;
   if(freePick)paintCell([x,y],b.getAttribute('aria-pressed')==='true');
   else chooseCorner([x,y]);
   planSelection();
  };map.append(b);
 }
 const mark=planNode('span','','');mark.id='planMark';map.append(mark);planSelection();
}
function pickMode(on){
 freePick=on;selection=null;waitingCorner=false;dragPlan=null;
 if(on&&['x','y'].includes($('pattern').value)){
  const axis=$('pattern').value==='x'?'Y':'X',count=axis==='X'?'cols':'rows';
  if(+$(count).value<2){$(count).value=2;$('split'+axis).value=''}
  $('pattern').value='grid';$('pattern').dispatchEvent(new Event('change'));
 }else if(params)renderPlan(cavitySize(params));
}
function pickControls(bins){
 const linear=['x','y'].includes($('pattern').value);
 $('pickRect').setAttribute('aria-pressed',String(!freePick));
 $('pickShape').setAttribute('aria-pressed',String(freePick));
 $('pickShape').textContent=tr(linear?'angleGrid':'pickShape');
 $('planInstructions').textContent=tr(freePick?'shapeHint':bins?'binHint':'lineHint');
 $('planMap').classList.toggle('painting',freePick);
}

function resizePair(values,i,other,size){
 const sum=values[i]+values[other],next=values.slice();
 next[i]=Math.max(10.001,Math.min(sum-10.001,size));next[other]=sum-next[i];return next;
}
function writeSpans(axis,values){
 $('split'+axis).value=values.map(v=>+v.toFixed(7)).join(' ');
}
function regionSize(p,{nx,ny,xe,ye},[i,j,w,h]){
 const x=xe[i]+(i?p.plate/2:0),y=ye[j]+(j?p.plate/2:0);
 return [xe[i+w]-(i+w<nx?p.plate/2:0)-x,ye[j+h]-(j+h<ny?p.plate/2:0)-y,x,y];
}
function drawRegions(p,g){
 const {regions,xe,ye}=g,map=$('planMap');
 for(const r of regions){
  if(r[4]){drawShape(r,'panel',String(regionCells(r).length));continue}
  const [i,j,w,h]=r;
  const [a,b,x,y]=regionSize(p,g,[i,j,w,h]);
  const el=planNode('span','space'+(w*h>1?' merged':''),regions.length<=16?fmt(+a.toFixed(1))+' × '+fmt(+b.toFixed(1)):'');
  placeRect(el,x/p.l+.5,y/p.w+.5,a/p.l,b/p.w);map.append(el);
 }
 pickButtons(g);
}
function drawLines(p,g){
 const map=$('planMap'),nums=$('planNumbers');map.replaceChildren();nums.replaceChildren();
 drawRegions(p,g);

 for(const [axis,d,span] of [['X',g.a,p.l],['Y',g.b,p.w]]){
  if(!d.positions.length)continue;
  d.positions.forEach((v,i)=>{
   const edges=axis==='X'?g.ye:g.xe,len=axis==='X'?p.w:p.l;
   for(let j=0;j<edges.length-1;j++){
    if(!(axis==='X'?g.vx(i,j):g.hy(j,i)))continue;
   const b=planNode('button','bar bar'+axis,'');b.dataset.axis=axis;b.dataset.i=i;
   b.setAttribute('aria-label',tr(axis==='X'?'columnPlate':'rowPlate')+' '+(i+1));
   b.style[axis==='X'?'left':'bottom']=(.5+v/span)*100+'%';
   b.style[axis==='X'?'top':'left']=(axis==='X' ? .5-edges[j+1]/len:.5+edges[j]/len)*100+'%';
   b.style[axis==='X'?'height':'width']=(edges[j+1]-edges[j])*100/len+'%';
   b.onkeydown=e=>{
    if(!['ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.key))return;e.preventDefault();
    const dx=(['ArrowUp','ArrowRight'].includes(e.key)?1:-1)*(e.shiftKey ? .1 : 1);
    writeSpans(axis,resizePair(d.sizes,i,i+1,d.sizes[i]+dx));update();
    map.querySelector('.bar'+axis+'[data-i="'+i+'"]')?.focus();
   };map.append(b);
   }
  });
  const row=planNode('div','spanInputs','');row.append(planNode('strong','',axis+' · mm'));
  d.sizes.forEach((v,i)=>{
   const label=planNode('label','',axis+(i+1)),input=document.createElement('input');
   input.type='number';input.min=10;input.step='any';input.value=+v.toFixed(3);
   input.onchange=()=>{if(Number.isFinite(input.valueAsNumber)){
    writeSpans(axis,resizePair(d.sizes,i,i===d.sizes.length-1?i-1:i+1,input.valueAsNumber));update()
   }};
   input.onkeydown=e=>{if(e.key==='Enter')input.blur()};
   label.append(input);row.append(label);
  });nums.append(row);
 }
}
function renderPlan(p){
 if(!p.dividers)return;
 const bins=boxesOn(p),map=$('planMap');
 if(['x','y'].includes(p.pattern))freePick=false;
 $('emptyBins').hidden=!bins;pickControls(bins);
 $('evenPlan').textContent=tr(bins?'resetBins':'equal');
 map.classList.toggle('bins',bins);
 if(!bins){
  const d=divisionPlan(p),g={...d,...panelRegions(p,d)};planState={p,...g};if(selection&&(selection[0]+selection[2]>g.nx||selection[1]+selection[3]>g.ny))selection=null;map.style.aspectRatio=Math.max(.6,Math.min(2,p.l/p.w));drawLines(p,g);return;
 }
 const g=binPlan(p);planState={p,...g};const {nx,ny}=g;
 if(selection&&(selection[0]+selection[2]>nx||selection[1]+selection[3]>ny))selection=null;
 map.replaceChildren();$('planNumbers').replaceChildren();map.style.aspectRatio=Math.max(.6,Math.min(2,nx/ny));
 for(const r of g.bins){
  if(r[4]){drawShape(r,'tray',binVariant(g,r).split('-')[1]);continue}
  const [x,y,w,h]=r;
  const el=planNode('span','binShape',w+' × '+h);placeRect(el,x/nx,y/ny,w/nx,h/ny);map.append(el);
 }
 pickButtons(g);
}
function chooseCorner(cell){
 if(waitingCorner&&selection){selection=betweenCells(selection,cell);waitingCorner=false}
 else{selection=[...cell,1,1];waitingCorner=true}
}
function initPlanner(){
 const map=$('planMap');
 $('pickRect').onclick=()=>pickMode(false);
 $('pickShape').onclick=()=>pickMode(true);
 $('clearPick').onclick=()=>{selection=null;waitingCorner=false;planSelection()};
 $('restorePanels').onclick=()=>{$('panelLayout').value='';selection=null;waitingCorner=false;update()};
 $('autoPitch').onchange=()=>{$('legacyInset').checked=false;update();viewer.fit()};
 $('bigPlan').onclick=()=>{$('planDialog').append($('planEditor'));$('planDialog').showModal()};
 $('closePlan').onclick=()=>$('planDialog').close();
 $('planDialog').onclose=()=>$('planHome').append($('planEditor'));
 for(const a of ['join','split','empty'])$(a+'Bins').onclick=()=>editBins(a);
 $('evenPlan').onclick=()=>{
  if($('pattern').value==='bins')$('binLayout').value='';else $('splitX').value=$('splitY').value='';
  selection=null;waitingCorner=false;update();
 };
 map.onpointerdown=e=>{
  if(e.button!==0||!planState||$('error').textContent)return;
  if(freePick){
   const start=atCell(e),remove=!!selection&&regionCells(selection).some(v=>cellKey(...v)===cellKey(...start));
   dragPlan={paint:true,last:start,remove};paintCell(start,remove);planSelection();
  }else if(!e.target.closest('.bar')){dragPlan={start:atCell(e)}}
  else{
   const bar=e.target.closest('.bar');if(!bar)return;
   const axis=bar.dataset.axis,i=+bar.dataset.i;
   dragPlan={axis,i,x:e.clientX,y:e.clientY,g:planState};
  }
  map.setPointerCapture(e.pointerId);
 };
 map.onpointermove=e=>{
  if(!dragPlan||!map.hasPointerCapture(e.pointerId))return;
  if(dragPlan.paint){
   const to=atCell(e),from=dragPlan.last;
   if(cellKey(...to)===cellKey(...from))return;
   const n=Math.max(Math.abs(to[0]-from[0]),Math.abs(to[1]-from[1]));
   for(let i=1;i<=n;i++)paintCell(from.map((v,k)=>Math.round(v+(to[k]-v)*i/n)),dragPlan.remove);
   dragPlan.last=to;planSelection();return;
  }
  if(dragPlan.start){
   const end=atCell(e);
   if(end.join()!==dragPlan.start.join())dragPlan.moved=true;
   if(dragPlan.moved){selection=betweenCells(dragPlan.start,end);planSelection()}
   return;
  }
  const {g,axis,i,x,y}=dragPlan,r=map.getBoundingClientRect(),horizontal=axis==='X';
  const d=horizontal?g.a:g.b,dx=horizontal?(e.clientX-x)*g.p.l/r.width:(y-e.clientY)*g.p.w/r.height;
  writeSpans(axis,resizePair(d.sizes,i,i+1,Math.round((d.sizes[i]+dx)*10)/10));
  renderPlan(cavitySize(read()));lock(true);
 };
 map.onpointerup=map.onpointercancel=e=>{
  if(!dragPlan)return;
  if(dragPlan.paint){dragPlan=null;return}
  if(dragPlan.start){
   if(dragPlan.moved){selection=betweenCells(dragPlan.start,atCell(e));waitingCorner=false}
   else chooseCorner(atCell(e));
   planSelection();
  }else update();
  dragPlan=null;
 };
}
function plannerFields(p){
 const bins=boxesOn(p);
 $('evenPlan').textContent=tr(bins?'resetBins':'equal');
 $('emptyBins').hidden=!bins;
 pickControls(bins);
 $('binOptions').hidden=!bins;
 $('restorePanels').hidden=bins;
 $('joinBins').textContent=tr($('joinBins').dataset.t=bins?'joinBins':'joinPanels');
 $('splitBins').textContent=tr($('splitBins').dataset.t=bins?'splitBins':'splitPanels');
 $('drop').max=p.h-(bins?9.5:8);
 $('row-drop').querySelector('label').textContent=tr(isFlat(p)?'flatGap':'drop');
 $('binPitch').disabled=p.autoPitch;
 if(bins&&p.autoPitch){try{$('binPitch').value=p.binPitch=automaticPitch(p)}catch{}}

 for(const k of ['plate','slide'])$('row-'+k).hidden=bins;
 $('splitX').closest('details').hidden=bins;
 if(bins)for(const k of ['cols','rows'])$('row-'+k).hidden=true;
 if(bins)$('brief-division').textContent=tr('bins')+' · '+dims(+$('binPitch').value);
}
function dockFields(p){
 const d=docked(p);
 if(d){
  const nx=cells(p,'l'),ny=cells(p,'w'),allowed=[];
  for(const o of $('mateCols').options){
   const n=+o.value;
   o.hidden=o.disabled=n>nx||(p.reverse&&n!==nx&&n*2>nx);
   if(!o.disabled)allowed.push(n);
  }
  if(!allowed.includes(p.mateCols))$('mateCols').value=p.mateCols=nearest(allowed,p.mateCols);
  $('mateRows').options[0].textContent=ny*pitchXY+' mm';
  for(const o of $('mateRows').options)o.hidden=o.disabled=+o.value>=ny;
  if(p.reverse||p.mateRows>=ny)$('mateRows').value=p.mateRows=0;
 }
 $('upperLidControl').hidden=!d;
 $('dockControls').hidden=!d;$('mateControls').hidden=!p.mixed;
 $('mix').hidden=!d;
 document.querySelector('[data-mode=stacked]').hidden=!d;
 $('liftValue').textContent=d?$('lift').value+'%':dims(+$('lift').value);
}
let dockCache;
function dockScene(p,parts){
 const {mates,offsets,depths,step}=dockPair(p),t=+$('lift').value;
 if(dockCache?.source!==parts){
  const cache=new Map();
  dockCache={source:parts,other:mates.map(m=>{
   if(!cache.has(m.fixings))cache.set(m.fixings,build(m).map(b=>({...b,tris:mesh(b)})));
   return cache.get(m.fixings);
  })};
 }
 const out=[];
 function place(set,x,y,up,design){
  const delta=[x,y,up?step:0],first=dockAxes(design).ys[0];
  for(const b of set){
   const opened=up&&$('openUpper').checked;
   const move=v=>{
    if(opened)v=displayPoint(v,b.kind,'open',design,1,b,stackAngle);
    return add(up?releasePoint(v,b.kind,first,t):v,delta);
   };
   out.push({...b,companion:set!==parts,tris:b.tris.map(tri=>tri.map(move)),tint:up&&b.kind<2?palette[b.kind].map(v=>Math.min(1,v*1.35)):null});
  }
 }
 place(parts,0,0,p.reverse,p);offsets.forEach((x,i)=>place(dockCache.other[i],x,depths[i],!p.reverse,mates[i]));
 return out;
}
