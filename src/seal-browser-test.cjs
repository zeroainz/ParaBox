const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];
  p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));
  const html=path.resolve(__dirname,'../index.html'),url='https://example.test/ParaBox/';
  await p.route('**/*',r=>new URL(r.request().url()).pathname==='/ParaBox/'?r.fulfill({path:html,contentType:'text/html'}):r.abort());
  await p.goto(url+'?demo=seal');
  const field=k=>p.locator('#'+k),lid=s=>field('lidStyle').selectOption(s);
  const fill=async(k,x)=>{await field(k).fill(String(x));await field(k).press('Tab');await p.waitForTimeout(210)};
  const valid=async()=>assert.equal(await field('error').textContent(),'');
  await field('classicSeal').waitFor();await valid();
  assert.match(await field('sealFit').textContent(),/0\.3 mm/);
  if(process.env.CAPTURE){
   await p.click('[data-mode="open"]');await field('sealFit').scrollIntoViewIfNeeded();
   await p.waitForTimeout(600);await p.screenshot({path:path.join(process.env.CAPTURE,'configurator.png')});
  }
  assert.equal(await field('classicSeal').getAttribute('max'),'1.5');
  await fill('classicSeal',1.51);assert(await field('export').isDisabled());
  await fill('classicSeal',1.25);await field('classicSeal').hover();await p.mouse.wheel(0,-100);
  await p.waitForFunction(()=>document.querySelector('#seal').textContent.includes('1.45'));await valid();
  await lid('flat');assert(await field('classicSeal').isHidden());
  await fill('flatSealHeight',2.24);await valid();
  assert.match(await p.evaluate(()=>report()),/2\.24 mm/);
  await field('export').click();await field('format').selectOption('stl');
  const [zip]=await Promise.all([p.waitForEvent('download'),field('download').click()]);
  assert.match(zip.suggestedFilename(),/TPU2\.24/);
  const bytes=fs.readFileSync(await zip.path());
  assert(bytes.includes(Buffer.from('TPU gasket height'))&&bytes.includes(Buffer.from('2.24 mm')));
  const [file]=await Promise.all([p.waitForEvent('download'),field('save').click()]);
  const json=JSON.parse(fs.readFileSync(await file.path(),'utf8'));
  assert.equal(json.version,14);assert.equal(json.classicSeal,1.45);assert.equal(json.flatSealHeight,2.24);
  await p.reload();await field('gear-size').click();assert.equal(await field('flatSealHeight').inputValue(),'2.24');
  const upload=v=>field('load').setInputFiles({name:'case.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(v))});
  await upload({...json,version:9,classicSeal:undefined,flatSealHeight:undefined});
  await p.waitForFunction(()=>document.querySelector('#flatSealHeight').value==='2.15');
  assert.equal(await field('classicSeal').inputValue(),'1.4');
  await upload(json);await p.waitForFunction(()=>document.querySelector('#flatSealHeight').value==='2.24');
  await lid('classic');assert.equal(await field('classicSeal').inputValue(),'1.45');
  await fill('classicSeal',1.8);await lid('flat');await valid();
  assert.equal(await field('classicSeal').inputValue(),'1.45');
  await lid('classic');
  await p.setViewportSize({width:390,height:844});
  for(const [lang,d] of Object.entries(require('./dictionaries.cjs'))){
   await field('language').selectOption(lang);
   assert.equal(await p.textContent('label[for=classicSeal]'),d.sealHeight);
   assert((await field('sealFit').textContent()).includes(d.sealContact));
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await valid();
  }
  assert.deepEqual(errors,[]);console.log('OK gasket shortcut, wheel, validation, session, reports, JSON, legacy files and six languages');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
