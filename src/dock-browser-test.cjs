// Run on the self-contained build. Set SAMPLES to keep the example exports.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:1280,height:850},acceptDownloads:true}),errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});p.setDefaultTimeout(9000);
  const url=require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href;
  const click=k=>p.click('#'+k),valid=async()=>assert.equal(await p.textContent('#error'),'');
  const download=async(k,file)=>{
   const wait=p.waitForEvent('download');await click(k);const dl=await wait;
   const buf=fs.readFileSync(await dl.path());
   if(file&&process.env.SAMPLES)fs.writeFileSync(path.join(process.env.SAMPLES,file),buf);
   return buf;
  };
  await p.goto(url);await click('dividers');await click('bigPlan');
  const input=p.locator('.spanInputs input').first();
  await input.fill('52');await input.press('Enter');await valid();assert.equal(await input.inputValue(),'52');
  const bar=await p.locator('.barX').first().boundingBox();
  await p.mouse.move(bar.x+bar.width/2,bar.y+30);await p.mouse.down();await p.mouse.move(bar.x+bar.width/2+30,bar.y+30,{steps:5});await p.mouse.up();
  assert(+await input.inputValue()>52);await valid();await click('evenPlan');await click('closePlan');
  await p.selectOption('#pattern','bins');await valid();await click('bigPlan');
  const cells=()=>p.locator('.binShape').count();assert.equal(await cells(),12);
  const r=await p.locator('#planMap').boundingBox();
  await p.mouse.move(r.x+r.width/8,r.y+r.height/6);await p.mouse.down();await p.mouse.move(r.x+r.width*3/8,r.y+r.height/2,{steps:4});await p.mouse.up();
  await click('joinBins');await valid();assert.equal(await cells(),9);
  const tap=(x,y)=>p.click('[aria-label="X'+x+' Y'+y+'"]');
  await tap(1,3);await tap(2,2);await click('splitBins');assert.equal(await cells(),12);
  await tap(1,1);await click('emptyBins');assert.equal(await cells(),11);await click('closePlan');
  await p.reload();await click('gear-division');assert.equal(await cells(),11);
  await p.uncheck('#autoPitch');await p.fill('#binPitch','70');await p.press('#binPitch','Tab');await p.waitForTimeout(250);
  assert(await p.isDisabled('#export'));await click('evenPlan');await valid();assert.equal(await cells(),4);
  await p.selectOption('#family','dock');await valid();assert.equal(await p.inputValue('#stack'),'dock');
  await p.goto(url+'?demo=dock');await valid();
  assert.equal(await cells(),6);
  await click('openUpper');await valid();await click('openUpper');
  await click('gear-size');assert(await p.isDisabled('#l'));assert.equal(await p.inputValue('#stock-l'),'200');
  assert.equal(await p.inputValue('#h'),'60');await valid();
  const sample=await download('dockTest','ParaBox-slide-test.zip');
  for(const name of ['base_x1','lid_x1','shoe_x2','releasePart_x1'])assert(sample.includes(Buffer.from(name+'.stl')),name);
  const pair=await download('pairZip','ParaBox-slide-stack.zip');
  for(const name of ['lower/bin_2x2_x1','lower/bin_1x1_x2','upper/base_x2','upper/shoe_x8','upper/releasePart_x2'])assert(pair.includes(Buffer.from(name+'.stl')),name);
  await download('save','slide.json');
  await click('reverse');await valid();const flip=await download('pairZip');
  for(const name of ['lower/base_x2','upper/shoe_x8','upper/releasePart_x2'])assert(flip.includes(Buffer.from(name+'.stl')),name);
  await click('reverse');for(const v of ['0','10','35','100'])await p.fill('#lift',v);
  await click('export');await p.selectOption('#part','16_2x2');await p.selectOption('#format','step');
  assert.equal((String(await download('download')).match(/MANIFOLD_SOLID_BREP/g)||[]).length,1);
  await p.selectOption('#family','off');await valid();
  if(await p.isHidden('#autoPitch'))await click('gear-division');
  await p.check('#autoPitch');await valid();assert.equal(await p.inputValue('#binPitch'),'50');
  await click('export');await p.selectOption('#part','all');await p.selectOption('#format','stl');
  assert((await download('download','ParaBox-trays.zip')).includes(Buffer.from('bin_2x1_x2.stl')));
  await p.goto(url+'?demo=bins');await valid();
  for(const lang of ['en','it','ru','de','fr','es']){
   await p.selectOption('#language',lang);await valid();
   for(const width of [320,390,768,1280]){
    await p.setViewportSize({width,height:780});
    const sizes=await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('aside').scrollWidth-document.querySelector('aside').clientWidth,document.querySelector('canvas').clientHeight]);
    assert(sizes[0]<=width&&sizes[1]<=1&&sizes[2]>=140,JSON.stringify({width,lang,sizes}));
   }
  }
  assert.deepEqual(errors,[]);console.log('OK planner, session, fit sample, both stacks, tray exports and six languages');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
