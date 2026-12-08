// Run after build.cjs. Exercises the public UI, offline downloads and tab restore.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:1280,height:800},acceptDownloads:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(12000);
  await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href);
  const click=s=>p.click('#'+s),value=s=>p.inputValue('#'+s);
  const set=async(k,v)=>{await p.fill('#'+k,String(v));await p.press('#'+k,'Tab');await p.waitForTimeout(270)};
  const valid=async()=>assert.equal(await p.textContent('#error'),'');
  const download=async(k,file)=>{const wait=p.waitForEvent('download');await click(k);const dl=await wait;const buf=fs.readFileSync(await dl.path());if(process.env.SAMPLES)fs.writeFileSync(path.join(process.env.SAMPLES,file),buf);return buf};
  assert.equal(await p.locator('.gear[aria-expanded=true]').count(),0);
  assert.equal(await p.evaluate(()=>new Set([...document.querySelectorAll('[id]')].map(e=>e.id)).size===document.querySelectorAll('[id]').length),true);
  await click('gear-size');await set('l',210);await click('gear-size');
  await click('dividers');await valid();assert.equal(await p.getAttribute('[data-mode=inside]','aria-pressed'),'true');
  await set('plate',2.4);await p.click('#dividerControls summary');await set('splitX','1 2 1');
  assert.match(await p.textContent('#cellData'),/51.3 \/ 102.6 \/ 51.3/);
  await set('splitX','1 0');assert(await p.isDisabled('#export'));await set('splitX','1 2 1');await valid();
  await p.selectOption('#pattern','y');assert(await p.isHidden('[data-kind="9"]'));await p.selectOption('#pattern','grid');
  await p.click('[data-kind="9"]',{button:'right'});await p.fill('#paint','#8934fe');await click('closeColor');
  const swatch=()=>p.locator('[data-kind="9"] .dot').evaluate(e=>e.style.getPropertyValue('--c'));
  assert.equal(await swatch(),'#8934fe');
  await p.reload();await valid();assert.equal(await value('l'),'210');assert.equal(await value('plate'),'2.4');assert.equal(await swatch(),'#8934fe');
  assert.equal(await p.locator('.gear[aria-expanded=true]').count(),0);
  await click('gear-size');await set('l',200);await valid();
  await click('export');await p.selectOption('#format','stl');const setZip=await download('download','ParaBox-dividers.zip');
  assert(setZip.includes(Buffer.from('rowPlate_x1.stl')));
  await p.selectOption('#family','dock');
  await p.evaluate(()=>document.querySelectorAll('.gear[aria-expanded=false]').forEach(e=>e.click()));
  for(const lang of ['en','it','ru','de','fr','es']){
   await p.selectOption('#language',lang);await valid();
   for(const width of [320,390,768,1280]){
    await p.setViewportSize({width,height:740});
    for(const mode of ['inside','stacked','explode','print']){
     await p.click('[data-mode='+mode+']');
     const metrics=await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('aside').scrollWidth-document.querySelector('aside').clientWidth,document.querySelector('canvas').clientHeight]);
     assert(metrics[0]<=width&&metrics[1]<=1&&metrics[2]>=140,JSON.stringify({lang,width,mode,metrics}));
    }
   }
   console.log('OK',lang);
  }
  await click('reset');await valid();assert.equal(await value('stack'),'off');assert.equal(await value('l'),'200');
  assert.deepEqual(errors,[]);console.log('OK dividers, colours, session, hinged stack, exports and responsive layout');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
