const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:1330,height:870},acceptDownloads:true}),errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});p.setDefaultTimeout(9000);
  const url=require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href;
  const click=k=>p.click('#'+k),select=(k,v)=>p.selectOption('#'+k,String(v)),valid=async()=>assert.equal(await p.textContent('#error'),'');
  const set=async(k,v)=>{await p.fill('#'+k,v);await p.press('#'+k,'Enter');await valid()};
  const download=async(k,file)=>{
   const wait=p.waitForEvent('download');await click(k);const dl=await wait;
   const buf=fs.readFileSync(await dl.path());
   if(file&&process.env.SAMPLES)fs.writeFileSync(path.join(process.env.SAMPLES,file),buf);
   return buf;
  };
  await p.goto(url+'?demo=dock');await valid();
  assert.equal(await p.locator('#stack option').count(),0);
  assert.equal(await p.locator('#whichBase option').count(),3);
  await click('clearSeats');await valid();
  assert.match(await p.textContent('#seatCount'),/^0 .*0 .*0 /);
  await click('viewSeats');const plain=await download('seatSTL');
  await p.click('[data-brush=front]');await p.click('[data-site="F1.1"]');
  await p.click('[data-brush=rear]');await p.click('[data-site=S1]');await valid();
  assert.match(await p.textContent('#seatCount'),/^0 .*0 .*2 /);
  assert((await download('seatSTL')).length>plain.length);
  await select('whichBase','1');await select('footsocketType','4');await select('springsocketType','4');await valid();
  assert.equal(await p.inputValue('#footsocketDia'),'5.6');
  await download('dockTest','ParaBox-slide-test-M4.zip');
  await select('footsocketType','custom');await set('footsocketDia','5.85');await set('springsocketDepth','5.75');
  await select('whichBase','2');assert.equal(await p.inputValue('#footsocketDia'),'4');
  await p.click('[data-brush=both]');await p.click('[data-site="F0.0"]');await valid();
  const zip=await download('pairZip');
  for(const f of ['lower/base_x1.stl','upper-1/shoe_x4.stl','upper-2/shoe_x3.stl','5.85','5.75'])assert(zip.includes(Buffer.from(f)),f);
  assert(!zip.includes(Buffer.from('lower/shoe')));
  const settings=await download('save');
  await p.reload();await click('gear-stack');await select('whichBase','1');assert.equal(await p.inputValue('#footsocketDia'),'5.85');
  await click('reset');await p.setInputFiles('#load',{name:'case.json',mimeType:'application/json',buffer:settings});
  await p.waitForSelector('#whichBase');await select('whichBase','1');assert.equal(await p.inputValue('#springsocketDepth'),'5.75');
  await click('viewSeats');await select('language','it');await valid();
  if(process.env.CAPTURE){await p.locator('#seatGrid').evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(300);await p.screenshot({path:process.env.CAPTURE})}
  for(const lang of ['en','it','ru','de','fr','es']){
   await select('language',lang);await p.setViewportSize({width:320,height:760});await valid();
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('aside').scrollWidth<=document.querySelector('aside').clientWidth+1),lang);
  }
  // Match the narrow sidebar and verify both extremes of the grid.
  await p.goto(url+'?demo=250');await valid();
  const fits=async()=>assert(await p.locator('#seatGrid').evaluate(g=>{
   const r=g.getBoundingClientRect();
   return g.scrollWidth<=g.clientWidth&&[...g.querySelectorAll('button')].every(b=>{
    const v=b.getBoundingClientRect();return v.left>=r.left&&v.right<=r.right&&v.width>=16&&b.scrollWidth<=b.clientWidth+1;
   });
  }));
  await p.setViewportSize({width:1280,height:950});await fits();
  assert.equal(await p.locator('#seatGrid button').count(),55);
  await click('gear-size');await select('stock-l',500);await select('stock-w',500);await valid();
  assert.equal(await p.locator('#seatGrid button').count(),210);await fits();
  for(const lang of ['en','it','ru','de','fr','es']){
   await select('language',lang);await p.setViewportSize({width:320,height:740});await fits();
   await click('bigSeats');await p.waitForSelector('#seatDialog[open]');await fits();
   assert(await p.locator('#seatDialog').evaluate(e=>e.scrollWidth<=e.clientWidth));
   if(lang==='it'){
    const last=p.locator('[data-site="F9.9"]');
    for(const action of ['front','rear','both','mount','none']){
     await p.click('[data-brush="'+action+'"]');await last.click();await valid();
     assert(await last.evaluate((e,k)=>e.classList.contains(k),action));
     if(['front','rear'].includes(action)){
      const holes=await last.locator('.pair').evaluate(e=>['::before','::after'].map(p=>getComputedStyle(e,p).backgroundColor!=='rgba(0, 0, 0, 0)'));
      assert.deepEqual(holes,action==='front'?[false,true]:[true,false]);
     }
    }
   }
   if(lang==='de')await p.keyboard.press('Escape');else await click('closeSeats');
   await p.waitForSelector('#seatHome #seatGrid');await fits();
  }
  assert(await p.locator('[data-site="F9.9"]').evaluate(e=>e.classList.contains('none')));
  assert.deepEqual(errors,[]);console.log('OK individual holes, M4 sample, independent companion exports, JSON, reload and mobile');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
