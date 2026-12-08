// Run on the offline build in both rendering paths.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  for(const cpu of [false,true]){
   const p=await browser.newPage({viewport:{width:1380,height:920}}),errors=[];
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   p.setDefaultTimeout(12000);
   if(cpu)await p.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...args){return t==='webgl2'?null:get.call(this,t,...args)}});
   const click=k=>p.click('#'+k),select=(k,x)=>p.selectOption('#'+k,String(x)),fill=async(k,x)=>{await p.fill('#'+k,String(x));await p.press('#'+k,'Tab')};
   const shot=async name=>{if(process.env.CAPTURE){await p.waitForTimeout(350);await p.screenshot({path:path.join(process.env.CAPTURE,name+(cpu?'-cpu':'')+'.png')})}};
   await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href);
   assert.equal(await p.evaluate(()=>!!document.querySelector('#canvas').getContext('webgl2')),!cpu);
   assert.equal(await p.inputValue('#bedPreset'),'a1');
   await select('language','it');await click('bedStatus');await click('nextPlate');await click('prevPlate');
   await select('bedPart',3);assert(await p.isDisabled('#nextPlate'));
   await shot('clip');await click('gear-size');await fill('l',280);await click('bedStatus');
   assert(await p.isVisible('#hatchNote'));await shot('outside');
   await click('export');await select('format','stl');assert(await p.isDisabled('#download'));
   await select('part',3);assert(await p.isEnabled('#download'));
   await select('part','all');await select('format','step');assert(await p.isEnabled('#download'));await click('close');
   await click('resizeBed');console.log(await p.textContent('#resizeText'));await click('applyResize');
   assert(await p.isHidden('#resizeBed'));assert(await p.isHidden('#hatchNote'));
   await click('editBed');await fill('bedWidth',205);await fill('bedDepth',300);await fill('bedInset',103);
   assert(await p.isDisabled('#acceptBed'));await fill('bedInset',2);await click('acceptBed');
   assert(await p.isHidden('#resizeBed'));
   await select('bedPart',0);await shot('rotated');await p.reload();
   assert.equal(await p.inputValue('#bedPreset'),'custom');await select('bedPreset','a1');
   await click('reset');if(await p.isHidden('#family'))await click('gear-size');
   await select('family','dock');await select('lidStyle','flat');await select('stock-w',300);
   await click('mixed');await select('mateRows',2);await p.click('[data-mode=stacked]');
   await shot('stack');await click('pairZip');await click('closeBedProblem');
   await click('resizeBed');console.log(await p.textContent('#resizeText'));await click('applyResize');
   assert.equal(await p.inputValue('#stock-w'),'250');assert(await p.isHidden('#resizeBed'));
   await click('reverse');await p.click('[data-mode=stacked]');await shot('reverse');
   assert.equal(await p.textContent('#error'),'');assert.deepEqual(errors,[]);
   console.log('OK',cpu?'software':'WebGL');await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
