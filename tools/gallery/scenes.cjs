// Generate triangle lists from the same analytic bodies that feed STEP and STL.
// Usage from repository root: node tools/gallery/scenes.cjs output-directory
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const dir=process.argv[2];if(!dir)throw Error('Provide an output directory');
fs.mkdirSync(dir,{recursive:true});
vm.runInThisContext('const messages='+JSON.stringify(require('../../src/dictionaries.cjs')));
for(const f of ['i18n','template','model','shell','flat','handle','modular','organizer','dock','pins','mesh','view','dock-export'])
 vm.runInThisContext(fs.readFileSync(path.join(__dirname,'../../src/'+f+'.js'),'utf8'),{filename:f});
const scenes={};let rows=[];
const shift=(x,y,z)=>v=>add(v,[x,y,z]),turn=(v,a)=>[v[0]*Math.cos(a)-v[1]*Math.sin(a),v[1]*Math.cos(a)+v[0]*Math.sin(a),v[2]];
const stockMat=[0,1,2,3,4,5,6,7,8,2,2,0,0,0,5,3,15,2];
function put(b,move=v=>v,mat=stockMat[b.kind],print=false){
 let tris=mesh(b);if(print)tris=printMesh(tris,b.kind,b.printFrame);
 for(const t of tris)rows.push([mat,...t.flatMap(move),...t.map(v=>v[2])].join(' '));
}
function save(name,width,height,az,el,fill=.90,dist=1000){
 fs.writeFileSync(path.join(dir,name+'.tri'),rows.join('\n'));rows=[];
 scenes[name]=[width,height,az,el,fill,dist];
}
const shapes=[[0,0,2,2,'1110'],[2,0,3,2,'111101'],[0,2,3,2,'010111'],[3,2,2,2]];
const angles={...initial,l:200,w:160,h:40,mount:'none',dividers:true,lidStyle:'flat',lidChosen:true,drop:.3,
 pattern:'bins',autoPitch:false,binPitch:40,cols:5,rows:4,panelLayout:JSON.stringify(shapes),
 binLayout:JSON.stringify([...shapes,[1,1,1,1],[3,1,1,1],[0,2,1,1],[2,2,1,1]])};
const stock={...start250(initial),mixed:true},small=standardCase({...stock,l:41.48,w:27.48,h:30,lidStyle:'flat',mixed:false});
function show(p,offset=[0,0,0],angle=0,open=0,tint=null,lift=0){
 let j=0;
 for(const b of build(p)){
  const i=b.kind===16?j++:-1,mat=i>=0?[10,9,15,14,5,5,5,5][i]:b.kind<2&&tint!==null?tint:stockMat[b.kind];
  put(b,v=>add(offset,turn(add(open?displayPoint(v,b.kind,'open',p,1,b,open):v,[0,0,i===0?lift:0]),angle)),mat);
 }
}
show({...angles,mount:'front'},[-118,0,0],-.12,1.81,null,49);
show({...stock,l:141.48,w:127.48,n:1,m:1,mixed:false,h:50},[131,4,15],-.46);
show({...small,h:30},[146,-116,15],.22,0,9);
save('family',1540,960,12,32,.92,1220);
show(initial);save('classic',1220,820,29,30);
show(small,[0,0,15],0,1.75);save('mini',1040,900,32,31,.88,330);
show(stock,[0,0,15]);
const pair=dockPair(stock);
pair.mates.forEach((p,i)=>show(p,[pair.offsets[i],pair.depths[i],15+pair.step],0,i===3?stackAngle:0,[14,1,1,14][i]));
save('stack',1600,1030,28,30,.90,1350);
for(const pattern of ['bins','grid']){
 const p={...angles,pattern};let j=0;
 for(const b of build(p)){
  if([1,3].includes(b.kind)||b.host==='upper')continue;
  const i=b.kind===16?j++:-1;
  put(b,shift(0,0,i===0?42:b.kind===17?26:0),i>=0?[10,9,15,14,5,5,5,5][i]:stockMat[b.kind]);
 }
 save(pattern,1100,870,18,55,.89,740);
}
for(const [i,lidStyle] of ['classic','flat'].entries()){
 const p={...initial,lidStyle},set=build(p);
 put(set[1],v=>add([i?122:-122,0,0],turn([v[0],-v[1],-v[2]+lidSurface(p)],i?-.12:.12)),1);
}
save('lids',1540,680,3,38,.90,1350);
const tray=build(angles).find(b=>b.kind===16);
put(tray,v=>[v[0],-v[1],42.1-v[2]],9);
put(tray,shift(111,98,0),10);
save('pads',1280,660,12,36,.90,610);
const base=build({...stock,l:141.48,w:127.48,mixed:false,n:1,m:1});
for(const b of base.filter(b=>[0,14,15].includes(b.kind)))put(b,v=>[v[0],-v[1],v[2]*-1+(b.kind===0?0:15)],b.kind===14?9:stockMat[b.kind]);
save('under',1180,890,-27,46,.86,590);
const sample=dockSample(stock);
put(sample[1]);put(sample[0],shift(0,0,29));
put(sample[2],shift(0,0,13),9);put(sample[2],shift(2*footX,0,13),9);put(sample[3],shift(0,0,13),3);
save('lock',960,940,28,19,.86,225);
for(const [i,pinType] of ['round','flatD','bevel','split'].entries()){
 const parts=build({...initial,pinType});
 const pin=parts.find(b=>b.kind===5);
 const col=[5,9,1,10][i];
 if(!i)put(pin,([x,y,z])=>[x+73,y-82.86+13,z-62.4+2.7],col);
 else put(pin,shift(0,13-i*8,0),col,true);
 if(i===3)put(pin,shift(0,-17.5,0),col,true);
}
save('profiles',1120,850,14,58,.89,175);
const joint=build({...initial,pinType:'bevel'}).filter(b=>b.host==='hinge'&&b.station===0);
for(const b of joint)put(b,v=>[v[0]+73,v[1]-82.86,v[2]-62.4],b.kind===8?3:9);
save('keeper',1150,600,29,24,.87,115);
for(const b of build(initial)){
 const dz=b.kind===2?34:b.kind===1||b.host==='upper'||b.kind===3?91:0;
 const dx=b.direction?-b.direction[0]*14:0,dy=b.kind===4||b.host==='grip'?-34:b.host==='hinge'?13:b.host?-15:0;
 put(b,shift(dx,dy,dz));
}
save('assembly',1380,1080,26,22,.86,1010);
fs.writeFileSync(path.join(dir,'shots.json'),JSON.stringify(scenes));
