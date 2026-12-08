// Exercise the 250 family through the public offline controls.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:1000},acceptDownloads:true}),errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  p.setDefaultTimeout(25000);
  const click=k=>p.click('#'+k),select=(k,x)=>p.selectOption('#'+k,String(x)),value=k=>p.inputValue('#'+k);
  const valid=async()=>assert.equal(await p.textContent('#error'),'');
  const save=async(id,file)=>{
   const wait=p.waitForEvent('download');await click(id);const d=await wait;
   if(process.env.SAMPLES)await d.saveAs(path.join(process.env.SAMPLES,file));
  };
  const shot=async name=>{if(process.env.CAPTURE){await p.waitForTimeout(500);await p.screenshot({path:path.join(process.env.CAPTURE,name+'.png')})}};
  const url=require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href;
  await p.goto(url);await click('gear-size');await select('family','dock');await valid();
  assert.equal(await value('mount'),'none');assert.equal(await value('bedPreset'),'a1');
  for(const k of ['l','w','h','t']){
   const values=await p.locator('#stock-'+k+' option').evaluateAll(o=>o.map(v=>+v.value));
   assert.deepEqual(values,['l','w'].includes(k)?Array.from({length:10},(_,i)=>50+i*50):Array.from({length:20},(_,i)=>10+i*10));
  }
  for(const id of ['basePrint','lidPrint'])assert.equal(await p.textContent('#'+id),'250 × 250 mm');
  assert(await p.isHidden('#resizeBed'));
  if(await p.isHidden('#mixed'))await click('gear-stack');
  await click('mixed');await valid();
  assert.equal(await value('mateCols'),'2');assert.equal(await value('mateRows'),'2');assert.equal(await p.locator('#whichBase option').count(),5);
  await save('save','ParaBox-250.json');await save('pairZip','ParaBox-250-stack.zip');
  await select('language','it');await p.locator('aside').evaluate(e=>e.scrollTop=0);await shot('ParaBox-250');
  await click('bedStatus');await select('bedPart',0);assert(await p.isHidden('#hatchNote'));await shot('ParaBox-250-piatto');
  await p.click('[data-mode=stacked]');
  await select('mateRows',0);await click('reverse');await valid();
  assert.equal(await p.locator('#whichBase option').count(),3);await click('reverse');
  await select('mateRows',2);await select('stock-t',160);await valid();
  assert.equal(await p.locator('#whichBase option').count(),3);
  await select('stock-t',20);await valid();
  await select('lidStyle','flat');await valid();assert.equal(await p.textContent('#lidPrint'),'248,88 × 250 mm');
  await select('lidStyle','classic');await click('mixed');
  for(const [l,w,h,t] of [[50,50,10,10],[50,150,30,20],[100,50,30,20],[100,100,10,10],[150,250,20,90],[300,200,90,160],[500,350,160,20],[250,250,60,20]]){
   for(const [k,v] of Object.entries({l,w,h,t}))await select('stock-'+k,v);
   await valid();
   for(const id of ['basePrint','lidPrint'])assert.equal(await p.textContent('#'+id),l+' × '+w+' mm');
   assert.equal(await p.isVisible('#resizeBed'),Math.max(l,w)>250);
  }
  await p.reload();await valid();await click('gear-size');assert.equal(await value('stock-l'),'250');
  await select('family','off');assert.equal(await value('mount'),'front');assert.equal(await value('l'),'200');
  await p.goto(url+'?demo=250');await valid();assert.equal(await p.locator('#whichBase option').count(),5);
  assert.equal(await value('lidStyle'),'classic');
  await click('gear-size');
  for(const lang of ['en','it','ru','de','fr','es']){
   await select('language',lang);await valid();await p.setViewportSize({width:320,height:740});
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('aside').scrollWidth<=document.querySelector('aside').clientWidth+1),lang);
  }
  assert.deepEqual(errors,[]);console.log('OK 50 mm grid, print footprints, shallow and tall shells, reverse, reload, ZIP and mobile');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
