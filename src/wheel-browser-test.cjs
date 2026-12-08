const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({offline:true,viewport:{width:1360,height:950}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const click=id=>p.click('#'+id),val=id=>p.inputValue('#'+id);
  const wheel=async(selector,dy)=>{
   const el=p.locator(selector).first();await el.hover();await p.mouse.wheel(0,dy);await p.waitForTimeout(330);
  };
  await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href);
  await click('gear-size');await p.fill('#l','200.135');await p.press('#l','Enter');
  await wheel('#l',-120);assert.equal(await val('l'),'200.335');
  await wheel('#l',120);assert.equal(await val('l'),'200.135');
  await wheel('#wall',-100);assert.equal(await val('wall'),'2.6');
  await click('gear-fasteners');await wheel('#n',-120);assert.equal(await val('n'),'3');
  await click('editBed');await wheel('#bedInset',100);assert.equal(await val('bedInset'),'2.8');
  await p.keyboard.press('Escape');
  await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href+'?demo=dividers');
  await click('gear-division');await click('bigPlan');
  const q='#planNumbers input',before=+await p.locator(q).first().inputValue();
  await wheel(q,-100);assert(Math.abs(+await p.locator(q).first().inputValue()-before-.2)<.002);
  await click('closePlan');
  await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href+'?demo=50');
  await wheel('#footsocketDia',-120);assert.equal(await val('footsocketDia'),'4.2');
  await wheel('#keyFit',100);assert.equal(await val('keyFit'),'0.15');
  assert.equal(await p.textContent('#error'),'');assert.deepEqual(errors,[]);
  console.log('OK relative 0.2 increments, typed precision, count, plate, divider spans, inserts and limits');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
