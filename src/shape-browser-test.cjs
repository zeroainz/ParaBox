const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({offline:true,viewport:{width:1440,height:1040},acceptDownloads:true}),errors=[];
  p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message));
  const click=id=>p.click('#'+id),select=(id,v)=>p.selectOption('#'+id,v);
  const cell=(x,y)=>p.locator('[data-cell="'+x+','+y+'"]'),tap=(x,y)=>cell(x,y).click();
  const valid=async()=>assert.equal(await p.textContent('#error'),'');
  const save=async(name,format='stl')=>{
   await click('export');await select('format',format);
   const wait=p.waitForEvent('download');await click('download');const d=await wait;
   if(name&&process.env.SAMPLES)await d.saveAs(path.join(process.env.SAMPLES,name));
   return fs.readFileSync(await d.path());
  };
  const url=require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href;
  await p.goto(url+'?demo=angles');await valid();
  assert.equal(await p.locator('.outline.tray').count(),3);
  if(process.env.CAPTURE){
   await p.locator('#planEditor').evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(400);
   await p.screenshot({path:path.join(process.env.CAPTURE,'ParaBox-angles.png')});
  }
  const zip=await save('ParaBox-angled-trays.zip');
  for(const name of ['bin_2x2-A_x1.stl','bin_3x2-B_x1.stl','bin_3x2-C_x1.stl','bin_1x1_x4.stl'])assert(zip.includes(Buffer.from(name)),name);
  assert(String(await save(null,'step')).includes('MANIFOLD_SOLID_BREP'));
  await select('pattern','grid');await valid();assert.equal(await p.locator('.outline.panel').count(),3);
  assert((await save('ParaBox-angled-dividers.zip')).includes(Buffer.from('frame_1_x1.stl')));
  await select('pattern','bins');await click('evenPlan');await click('pickShape');
  await tap(0,0);await tap(1,1);assert(await p.isDisabled('#joinBins'));
  await tap(1,0);await click('joinBins');await valid();
  await tap(2,0);await tap(3,0);await tap(2,1);await click('joinBins');await valid();
  const custom=await save();
  for(const name of ['bin_2x2-A_x1.stl','bin_2x2-B_x1.stl'])assert(custom.includes(Buffer.from(name)),name);
  await p.reload();await valid();await click('gear-division');
  assert.equal(await p.locator('.outline.tray').count(),2);
  await select('pattern','grid');assert.equal(await p.locator('.outline.panel').count(),3);
  await select('pattern','x');await click('pickShape');assert.equal(await p.inputValue('#pattern'),'grid');
  await click('bigPlan');await tap(0,0);await tap(0,1);await tap(1,1);await click('joinBins');await valid();
  assert.equal(await p.locator('.outline.panel').count(),1);
  await click('pickRect');await tap(1,1);await click('splitBins');await valid();
  assert.equal(await p.locator('.outline.panel').count(),0);
  await click('closePlan');
  await p.setViewportSize({width:340,height:760});
  for(const lang of ['en','it','ru','de','fr','es']){
   await select('language',lang);await valid();
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('aside').scrollWidth<=document.querySelector('aside').clientWidth+1),lang);
  }
  assert.deepEqual(errors,[]);console.log('OK free cell selection, invalid joins, mirror variants, frame, reload, STEP, STL and six languages');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
