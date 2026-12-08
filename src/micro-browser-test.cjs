// Run against the built offline app. SAMPLES and CAPTURE refresh example assets.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-background-networking']});
 try{
  const p=await browser.newPage({offline:true,viewport:{width:1440,height:1000},acceptDownloads:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const click=k=>p.click('#'+k),select=(k,x)=>p.selectOption('#'+k,String(x));
  const valid=async()=>assert.equal(await p.textContent('#error'),'');
  async function download(id,name){
   const wait=p.waitForEvent('download');await click(id);
   const item=await wait;
   if(name&&process.env.SAMPLES)await item.saveAs(path.join(process.env.SAMPLES,name));
   return fs.readFileSync(await item.path());
  }
  await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href+'?demo=50');
  await valid();
  assert.equal(await p.inputValue('#stock-l'),'50');
  assert.equal(await p.inputValue('#stock-w'),'50');
  assert.equal(await p.locator('#seatGrid button.mount').count(),3);
  assert.equal(await p.textContent('#basePrint'),'50 × 50 mm');
  if(process.env.CAPTURE){
   await p.locator('aside').evaluate(e=>e.scrollTop=0);await p.waitForTimeout(500);
   await p.screenshot({path:path.join(process.env.CAPTURE,'ParaBox-50.png')});
  }
  const settings=JSON.parse(await download('save','ParaBox-50.json'));
  assert.equal(settings.version,12);
  await click('export');await select('format','stl');
  const zip=await download('download','ParaBox-50.zip');
  for(const name of ['shoe_x2.stl','releasePart_x1.stl','M3×6'])assert(zip.includes(Buffer.from(name)),name);
  await click('export');await select('format','step');
  const step=String(await download('download'));
  assert(step.includes('Micro 50'));assert(!/NaN|undefined|Infinity/.test(step));
  await select('footsocketType',4);await select('springsocketType',4);await valid();
  await p.click('[data-brush=front]');await p.click('[data-site=S0]');await valid();
  assert.equal(await p.locator('#seatGrid button.mount').count(),2);
  await click('autoSeats');await valid();
  await p.reload();await valid();await click('gear-stack');
  assert.equal(await p.inputValue('#springsocketType'),'4');
  await click('gear-size');await select('stock-l',100);await select('stock-w',100);
  await click('mixed');await select('mateCols',1);await select('mateRows',1);await valid();
  assert.equal(await p.locator('#whichBase option').count(),3);
  await click('reverse');await valid();assert.equal(await p.locator('#whichBase option').count(),3);
  assert.deepEqual(errors,[]);console.log('OK Micro 50, individual drilling, STEP, STL, reload and both mixed stack orders');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
