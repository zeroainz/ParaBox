const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({offline:true,viewport:{width:1360,height:920},acceptDownloads:true}),errors=[];
  p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.message));
  const click=id=>p.click('#'+id),select=(id,v)=>p.selectOption('#'+id,v);
  const valid=async()=>assert.equal(await p.textContent('#error'),'');
  async function download(id){
   const wait=p.waitForEvent('download');await click(id);const d=await wait;
   return fs.readFileSync(await d.path());
  }
  await p.goto(require('node:url').pathToFileURL(path.resolve(process.env.PIN_APP||path.join(__dirname,'../index.html'))).href);
  await valid();await select('language','it');await click('gear-pins');
  assert.equal(await p.inputValue('#pinType'),'round');
  for(const type of ['flatD','bevel','split','m3','m4','round']){
   await select('pinType',type);await valid();
   const screw=type.startsWith('m');
   assert.equal(await p.isVisible('#gear-keepers'),!screw);
   assert.equal(await p.isVisible('#screwGap'),screw);
   if(!screw){
    await click('inspectPin');assert(await p.isVisible('#leaveDetail'));
    if(type==='bevel'&&process.env.PIN_CAPTURE){
     await p.locator('#gear-pins').evaluate(e=>e.scrollIntoView({block:'start'}));await p.waitForTimeout(300);
     await p.screenshot({path:process.env.PIN_CAPTURE});
    }
    await click('leaveDetail');
   }else assert((await p.textContent('#pinData')).includes(type==='m3'?'3,4':'4,4'));
   if(screw){
    const original=await p.textContent('#pinData');
    await select('hingeEnd',type==='m4'?'through':'tap');await valid();
    assert.notEqual(await p.textContent('#pinData'),original);
    await select('hingeEnd','auto');await valid();
   }
   const cfg=await download('save');assert.equal(JSON.parse(cfg).pinType,type);
   if(type!=='round')assert.equal(JSON.parse(cfg).version,13);
   if(type==='m4'){
    await select('pinType','round');
    await p.setInputFiles('#load',{name:'pins.json',mimeType:'application/json',buffer:cfg});
    await p.waitForFunction(()=>document.getElementById('pinType').value==='m4');await valid();
   }
   await click('export');await select('format','stl');await select('part','all');
   const data=await download('download');
   if(process.env.PIN_SAMPLES)fs.writeFileSync(path.join(process.env.PIN_SAMPLES,'ParaBox-'+type+'.zip'),data);
   assert.equal(data.includes(Buffer.from('hingePin')), !screw);
   assert.equal(data.includes(Buffer.from('clip_x8.stl')), !screw);
   if(type==='split')assert(data.includes(Buffer.from('hingePin_split_x4.stl')));
   await click('export');await select('format','step');await select('part','all');
   const cad=await download('download');assert(cad.includes(Buffer.from('MANIFOLD_SOLID_BREP')));
   await p.reload();await valid();assert.equal(await p.inputValue('#pinType'),type);await click('gear-pins');
   console.log('OK export and reload',type);
  }
  await select('pinType','m4');await p.fill('#screwGap','0.3');await p.locator('#screwGap').blur();await valid();
  assert((await p.textContent('#pinData')).includes('4,3'));
  await click('pins');await valid();assert(!await p.isVisible('#pinType'));await click('pins');
  await p.setViewportSize({width:350,height:780});
  for(const lang of ['en','it','ru','de','fr','es']){
   await select('language',lang);await valid();
   assert(await p.evaluate(()=>document.querySelector('aside').scrollWidth<=document.querySelector('aside').clientWidth+1),lang);
  }
  await click('reset');await valid();assert.equal(await p.inputValue('#pinType'),'round');
  assert.deepEqual(errors,[]);console.log('OK mobile, six languages, custom fit and reset');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
