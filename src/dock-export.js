function boltLine(v){
 return 'M'+v.bolt+' × 6 · '+tr('passDia')+' '+dims(v.pass)+' · '+tr('headMax')+' '+dims(v.head-.3,v.headHeight)+' · '+tr('gripLength')+' '+dims(v.grip)+' · '+tr('engagement')+' '+dims(v.engagement);
}
function mountList(g){
 return ['foot','spring'].map(k=>{
  const v=g.hw[k],n=k==='foot'?g.feet.length:g.locks.length,holes=g.holes.filter(h=>h.kind===k).length;
  return tr(k==='foot'?'shoe':'releasePart')+' · '+tr('fastenerCount',holes,2*n,v.bolt);
 }).join('\r\n');
}
function socketNotes(hw){
 return ['foot','spring'].map(k=>{
  const v=hw[k];
  return tr(k==='foot'?'shoe':'releasePart')+' · '+tr('socketDia')+' '+fmt(v.bore)+' · '+tr('socketDepth')+' '+fmt(v.depth)+' · '+boltLine(v);
 }).join('\r\n');
}
function dockNotes(p){
 const g=dockPlan(p);
 return [tr('dockIntro'),tr('fitMount'),tr('hardware'),mountList(g),socketNotes(g.hw),tr('jointFit')+' '+dims(p.keyFit),fixingWarning(g),tr('dockUse'),tr('dockWarning')].filter(Boolean).join('\r\n');
}
function exportDockStack(){
 const p=params,{mates}=dockPair(p),files=[],notes=[tr('dockMotion'),dockPair(p).deep>1?tr('rowOrder'):'',stackWarning(p)],group=p.reverse?'lower':'upper';
 const same=mates.every(v=>v.fixings===mates[0].fixings);
 const levels=[[p.reverse?'upper':'lower',p,parts,1]];
 if(same)levels.push([group,mates[0],build(mates[0]),mates.length]);
 else mates.forEach((m,i)=>levels.push([group+'-'+(i+1),m,build(m),1]));
 for(const [,,set] of levels)if(!allowPrint(set))return;
 notes.push(tr('usableArea')+' · '+bedSize());
 for(const [folder,design,set,n] of levels){
  files.push([folder+'/settings.json',JSON.stringify({...design,version:settingsVersion(design),unit:'mm',colors},null,2)]);
  notes.push(folder+' ×'+n+' · '+dims(cavitySize(design).l,cavitySize(design).w,design.h),dockNotes(design));
  if(design.dividers)notes.push(tr(organizerAdvice(design)));
  notes.push(lidNotes(design));
  for(const b of distinct(set)){
   const total=n*copiesOf(set,b);
   files.push([folder+'/'+partFile(b,total),binaryPart(b)]);
   notes.push(partLabel(b)+' ×'+total+' · '+printAdvice(b,design));
  }
 }
 files.push(['assembly.txt',[...notes,modelCredit].join('\r\n')]);
 save('ParaBox-slide-stack.zip',zip(files));
}
function dockSample(p){
 const b=solid('Micro 50 receiver test',1),a=solid('Micro 50 carrier',0);
 prism(b,ring(21,14,-6),[0,0,6]);b.printFrame=[X,Y,Z];
 prism(a,ring(21,14,standOff),[0,0,7.8]);
 const top=b.faces.find(f=>f.g[2][2]>.99),bottom=a.faces.find(f=>f.g[2][2]<-.99);
 const g=chosenSites({...p,fixings:JSON.stringify([{...fixingData(p)[0],sites:null}])},[0],[0],[[-footX,0],[footX,0]],[0]);
 receivers(b,top,0,[0],[0],p.keyFit);drillSeats(a,bottom,standOff,{...g,xs:[0],ys:[0]});
 b.verify();a.verify();
 // The same foot STL is printed twice.
 return [a,b,shoe(-footX,0,0,1,g.hw.foot),spring(0,0,0,g.hw.spring)];
}
function exportDockSample(){
 const p=activeBase(params),hw=hardwareFor(p);
 const sample=dockSample(p);if(!allowPrint(sample))return;
 const files=sample.map(b=>[partFile(b,b.kind===14?2:1),binaryPart(b)]);
 files.push(['assembly.txt',[tr('dockTest'),socketNotes(hw),tr('hardware'),tr('widePrint'),tr('sidePrint'),tr('fitMount'),tr('jointFit')+' '+dims(p.keyFit),tr('dockUse'),tr('dockWarning'),modelCredit].join('\r\n\r\n')]);
 save('ParaBox-slide-test.zip',zip(files));
}
