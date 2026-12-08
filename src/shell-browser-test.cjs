const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:1400,height:960}}),errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  p.setDefaultTimeout(12000);
  const click=k=>p.click('#'+k),select=(k,x)=>p.selectOption('#'+k,String(x));
  const fill=async(k,x)=>{await p.fill('#'+k,String(x));await p.press('#'+k,'Tab');await p.waitForTimeout(210)};
  const valid=async()=>assert.equal(await p.textContent('#error'),'');
  const shot=async name=>{if(process.env.CAPTURE){await p.waitForTimeout(350);await p.screenshot({path:path.join(process.env.CAPTURE,name+'.png')})}};
  await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href);
  await select('language','it');await click('gear-size');
  await fill('wall',4);await fill('floorSkin',5);await fill('roof',3.6);await valid();
  assert.match(await p.textContent('#height'),/200 × 150/);
  await click('gear-fasteners');await fill('clipAt-0',14);await fill('hingeAt-1',74);await valid();
  await fill('hingeAt-1',10);assert(await p.isDisabled('#export'));await click('auto-hingeAt');await valid();
  await fill('hingeAt-1',74);await click('gear-fasteners');await click('gear-ribs');
  await fill('ribsL',0);await fill('ribsR',4);await fill('rightAt-1',35);await valid();
  await p.locator('#rightAt-1').scrollIntoViewIfNeeded();await shot('ribs');
  await p.reload();await click('gear-ribs');assert.equal(await p.inputValue('#rightAt-1'),'35');
  await click('useRibs');await valid();await click('useRibs');await click('gear-size');
  await select('lidStyle','flat');await fill('flatRoof',5);await valid();
  await select('family','dock');await valid();assert.match(await p.textContent('#height'),/238,28 × 224,28/);
  await click('dividers');await select('pattern','bins');await valid();
  await click('bedStatus');await shot('skins');
  assert.deepEqual(errors,[]);console.log('OK wall, floor, both roofs, asymmetric ribs, axis placement, validation and persistence');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
