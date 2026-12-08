// Optional end-to-end tests. Requires Playwright and Chromium.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const messages=require('./dictionaries.cjs'),html=path.resolve(__dirname,'../index.html');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const url='https://example.invalid/ParaBox/';
  const page=await browser.newPage({viewport:{width:1366,height:768},locale:'it-IT',acceptDownloads:true});
  // Serve the exact release file at a simulated Pages project path, offline.
  await page.route(url,route=>route.fulfill({path:html,contentType:'text/html; charset=utf-8'}));
  page.setDefaultTimeout(9000);
  const errors=[],requests=[];
  page.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  page.on('request',r=>requests.push(r.url()));
  const settle=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
  const shot=async name=>{if(process.env.SHOTS){await settle();await page.screenshot({path:path.join(process.env.SHOTS,name+'.png')})}};
  const download=async id=>{
   const wait=page.waitForEvent('download');await page.click(id);const file=await wait;
   return fs.readFileSync(await file.path());
  };
  await page.goto(url);
  assert.equal(await page.inputValue('#language'),'en');
  assert.match(await page.textContent('#status'),/22/);
  const sizes=()=>page.evaluate(()=>['l','w','h','t'].map(k=>document.getElementById(k).valueAsNumber));
  assert.deepEqual(await sizes(),[200,150,60,20]);assert.equal(await page.inputValue('#reach'),'18');
  await page.click('#original');assert.deepEqual(await sizes(),[120,70,30,20]);
  await page.click('#reset');assert.deepEqual(await sizes(),[200,150,60,20]);assert.equal(await page.inputValue('#reach'),'18');
  await shot('desktop');
  await page.click('[data-mode=explode]');await shot('exploded');
  await page.click('[data-mode=closed]');await settle();
  const canvas=page.locator('canvas'),box=await canvas.boundingBox();
  const drag=async button=>{
   const x=box.x+box.width/2,y=box.y+box.height/2;
   await page.mouse.move(x,y);await page.mouse.down({button});await page.mouse.move(x+55,y+34,{steps:3});await page.mouse.up({button});await settle();
  };
  const pixels=()=>canvas.evaluate(c=>c.toDataURL());
  const before=await pixels();await drag('middle');assert.ok(await pixels()===before,'middle moved the model');
  assert(await canvas.evaluate(c=>!c.dispatchEvent(new MouseEvent('mousedown',{button:1,cancelable:true,bubbles:true}))));
  const startAxes=await page.innerHTML('#axis');
  await drag('right');const moved=await pixels();assert.ok(moved!==before,'right drag did not pan');
  assert.equal(await page.innerHTML('#axis'),startAxes,'right drag rotated the model');
  const axes=()=>page.innerHTML('#axis'),oldAxes=await axes();
  await drag('left');assert.notEqual(await axes(),oldAxes);
  const rotated=await pixels();await page.mouse.wheel(0,-250);await page.waitForTimeout(200);assert.ok(await pixels()!==rotated);
  await page.click('#gear-size');
  await page.fill('#l','220');await page.press('#l','Enter');await page.waitForTimeout(250);
  await page.click('#outerMode');const size=await page.inputValue('#l');
  for(const [lang,dict] of Object.entries(messages)){
   await page.selectOption('#language',lang);
   assert.equal(await page.getAttribute('html','lang'),lang);
   assert.equal(await page.inputValue('#l'),size);
   assert.equal(await page.textContent('h1'),dict.heading);
   await page.click('#guideButton');
   assert.equal(await page.textContent('#guideTitle'),dict.guide);
   assert.match(await page.textContent('#guideContent'),/200 × 150/);
   assert.deepEqual(await page.locator('#guideContent tbody').evaluateAll(t=>t.map(b=>b.rows.length)),[5,3]);
   assert((await page.textContent('#guideContent')).includes(dict.sealHeight));
   await page.locator('.guideDrawing').evaluate(img=>img.decode());
   assert((await page.locator('#guideContent h3').count())>=6);
   assert(!(await page.textContent('#guideContent')).includes('**'));
   await page.click('#guideClose');assert.equal(await page.inputValue('#l'),size);
   assert.equal(await page.textContent('#error'),'');
   assert((await page.textContent('#measureHelp'))===dict.outerHelp);
   assert((await page.textContent('#status')).includes(dict.pieces));
   assert.equal(await page.locator('[data-t=dockIntro],[data-t=dockUse],[data-t=sessionHelp],[data-t=installPanels],[data-t=clipHow]').count(),0);
   assert.equal(await page.locator('aside .examples, aside a[href*="demo="]').count(),0);
   assert(await page.locator('#family').isVisible());assert(await page.locator('#gear-stack').isHidden());
   assert(await page.locator('#gear-division').isVisible());
   assert.equal(await page.getAttribute('#fit','title'),dict.fit);
   assert.equal(await page.evaluate(()=>all('[data-t]').filter(e=>e.textContent!==tr(e.dataset.t)).length),0);
   await page.click('#export');await page.selectOption('#format','stl');
   assert((await page.textContent('#hint')).includes(dict.zip));
   const zip=await download('#download');
   assert(zip.includes(Buffer.from(dict.release))&&zip.includes(Buffer.from('settings.json'))&&zip.includes(Buffer.from('clip_x8.stl')));
   assert(zip.includes(Buffer.from('CC BY-NC-SA 4.0')));
   await page.fill('#l','1');await page.waitForTimeout(230);
   assert((await page.textContent('#error')).includes(dict.minimum));
   assert(await page.isDisabled('#export'));
   await page.fill('#l',size);await page.waitForTimeout(260);
   assert.equal(await page.textContent('#error'),'');
   console.log('OK',lang);
  }
  const settings=await download('#save');assert.equal(JSON.parse(settings).l,220);
  await page.reload();assert.equal(await page.inputValue('#language'),'es');
  await page.setInputFiles('#load',{name:'settings.json',mimeType:'application/json',buffer:settings});
  await page.waitForFunction(()=>document.getElementById('l').value==='220');
  await page.click('#export');await page.selectOption('#format','step');
  assert((await download('#download')).includes(Buffer.from('MANIFOLD_SOLID_BREP')));
  await page.click('#gear-keepers');await page.selectOption('#detail','hinge');assert((await download('#singleKeeper')).length>100);
  await page.click('#leaveDetail');await page.click('#reset');
  await page.evaluate(()=>document.querySelectorAll('.gear[aria-expanded=false]').forEach(e=>e.click()));
  for(const [width,height,lang] of [[1920,1080,'en'],[1024,640,'de'],[736,560,'fr'],[735,640,'it'],[390,844,'ru'],[320,568,'es']]){
   await page.setViewportSize({width,height});await page.selectOption('#language',lang);
   await page.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));
   for(const mode of ['open','explode','print','closed']){
    await page.locator('[data-mode='+mode+']').click();await settle();
    const metrics=()=>page.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight,document.querySelector('canvas').clientHeight,document.querySelector('aside').scrollWidth-document.querySelector('aside').clientWidth]);
    const a=await metrics();await page.evaluate(()=>scrollTo(0,1e7));await settle();
    assert.deepEqual(await metrics(),a,'page grew while scrolling');
    assert(a[0]<=width&&a[2]>140&&a[3]<=1,JSON.stringify({width,height,mode,a}));
    if(width>735){
     assert.equal(a[1],height);
     assert(await page.evaluate(()=>{
      const panel=document.querySelector('aside');
      panel.scrollTop=panel.scrollHeight;
      return panel.scrollTop>0&&window.scrollY===0&&document.querySelector('.credit').getBoundingClientRect().bottom<=innerHeight+1;
     }));
    }
    await page.evaluate(()=>{scrollTo(0,0);document.querySelector('aside').scrollTop=0});
   }
   await page.click('#guideButton');
   assert(await page.locator('#guideDialog').evaluate(d=>d.scrollWidth<=d.clientWidth+1));
   await shot('guide'+width);await page.keyboard.press('Escape');
   await shot('size'+width);console.log('OK layout',width,height);
  }
  await page.goto(require('node:url').pathToFileURL(html).href+'?l=220&w=180&h=80&t=20');
  assert.equal(await page.inputValue('#l'),'220');assert.equal(await page.textContent('#error'),'');
  assert(requests.every(u=>u.startsWith('data:image/svg+xml;')||u.startsWith(url)||u.startsWith('file:')||u.startsWith('blob:')));
  assert.deepEqual(errors,[]);console.log('OK offline, project URL, input, exports and languages');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
