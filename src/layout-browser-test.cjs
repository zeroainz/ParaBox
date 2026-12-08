// Exercise both design modes, the floor planner and the downloadable sets.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:1280,height:880},acceptDownloads:true}),errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});p.setDefaultTimeout(15000);
  const click=id=>p.click('#'+id),select=(id,v)=>p.selectOption('#'+id,String(v)),value=id=>p.inputValue('#'+id);
  const fill=async(id,v)=>{await p.fill('#'+id,String(v));await p.press('#'+id,'Tab')};
  const valid=async()=>assert.equal(await p.textContent('#error'),'');
  const download=async(id,name)=>{
   const wait=p.waitForEvent('download');await click(id);const bytes=fs.readFileSync(await (await wait).path());
   if(name&&process.env.SAMPLES)fs.writeFileSync(path.join(process.env.SAMPLES,name),bytes);
   return bytes;
  };
  await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href);
  await click('gear-size');await fill('l',203);await select('family','dock');await valid();
  for(const k of ['l','w','h','t']){
   assert(await p.isHidden('#'+k)&&await p.isDisabled('#'+k));
   assert(await p.isVisible('#stock-'+k));
  }
  assert.equal(await value('stock-l'),'250');
  await select('lidStyle','flat');assert(await p.isHidden('#stock-t'));
  await select('stock-w',250);await click('mixed');await select('mateRows',2);await valid();
  assert.equal(await p.locator('#whichBase option').count(),5);
  await select('bedPreset',300);
  const pair=await download('pairZip','ParaBox-four-stack.zip');
  for(const name of ['upper/base_x4','upper/shoe_x16','upper/releasePart_x4'])assert(pair.includes(name+'.stl'),name);
  await p.reload();await valid();await click('gear-size');assert.equal(await value('stock-w'),'250');
  await select('stock-l',100);await valid();assert.equal(await value('mount'),'none');
  await select('family','off');await valid();assert.equal(await value('l'),'203');assert.equal(await value('mount'),'front');
  await select('lidStyle','classic');await fill('t',26);
  await click('reset');if(await p.isHidden('#l'))await click('gear-size');
  await fill('t',26);await click('dividers');assert.equal(await value('lidStyle'),'flat');
  assert.equal(await value('drop'),'0.3');await fill('drop',1.3);await valid();
  await select('lidStyle','classic');assert.equal(await value('t'),'26');assert.equal(await value('drop'),'5');
  await select('lidStyle','flat');assert.equal(await value('drop'),'1.3');await fill('drop',.3);
  await select('pattern','bins');await valid();
  assert.equal(await value('binPitch'),'50');assert(await p.isDisabled('#binPitch'));
  await click('autoPitch');assert.equal(await p.locator('.binShape').count(),12);
  await click('autoPitch');await select('pattern','grid');await fill('rows',3);await valid();
  const cell=(i,j)=>p.locator('[aria-label="X'+i+' Y'+j+'"]');
  const tap=async(a,b,c,d)=>{await cell(a,b).click();await cell(c,d).click();await click('joinBins');await valid()};
  await click('bigPlan');
  const a=await cell(1,1).boundingBox(),b=await cell(2,1).boundingBox();
  await p.mouse.move(a.x+a.width/2,a.y+a.height/2);await p.mouse.down();
  await p.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:5});await p.mouse.up();
  await click('joinBins');await valid();await tap(3,2,3,3);
  assert.equal(await p.locator('.space').count(),7);await click('closePlan');
  await p.reload();await valid();await click('gear-division');assert.equal(await p.locator('.space').count(),7);
  assert.equal(await value('lidStyle'),'flat');assert.equal(await value('drop'),'0.3');
  assert.equal(await p.locator('[data-kind="18"]').count(),0);
  await click('export');await select('part','all');await select('format','stl');
  const merged=await download('download','ParaBox-merged.zip');
  assert(merged.includes('frame_')&&!merged.includes('cover_x1.stl'));
  await click('export');await select('part',1);await select('format','step');
  assert.equal((String(await download('download')).match(/MANIFOLD_SOLID_BREP/g)||[]).length,1);
  await select('lidStyle','classic');await valid();
  await p.reload();assert.equal(await value('lidStyle'),'classic');assert.equal(await value('t'),'26');
  await click('gear-division');
  await click('restorePanels');assert.equal(await p.locator('.space').count(),9);
  for(const pattern of ['x','y']){
   await select('pattern',pattern);await tap(1,1,pattern==='x'?2:1,pattern==='y'?2:1);
   assert.equal(await p.locator('.space').count(),2);
   await cell(1,1).click();await click('splitBins');await valid();assert.equal(await p.locator('.space').count(),3);
  }
  assert.deepEqual(errors,[]);console.log('OK stock sizes, four cases, automatic pitch, merged panels, both lids, clearance, session and exports');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
