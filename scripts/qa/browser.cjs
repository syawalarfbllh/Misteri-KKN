// Run against a local copy of the submitted game. Each test uses a clean browser profile.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {spawn}=require('node:child_process');
async function test(browser,url,touch,full=true){
 const context=await browser.newContext({viewport:touch?{width:844,height:390}:{width:1120,height:630},isMobile:touch,hasTouch:touch});
 const page=await context.newPage();
 const errors=[];
 page.on('pageerror',e=>{console.error(e.message.slice(0,240));errors.push(e.message)});
 page.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')console.log('failed',r.url().slice(0,130),r.failure())});
 const active=key=>page.waitForFunction(key=>window.__PHASER_GAME__?.scene.isActive(key),key,{timeout:25000});
 const snap=async name=>{
   await page.waitForTimeout(360);
   if(process.env.KKN_SHOTS){const folder=resolve(process.env.KKN_SHOTS);fs.mkdirSync(folder,{recursive:true});await page.screenshot({path:resolve(folder,name+(touch?'-hp':'')+'.png')})}
 };
 const tap=async(x,y)=>{
   const canvas=await page.locator('canvas').first().boundingBox();
   const args=[canvas.x+canvas.width*x/960,canvas.y+canvas.height*y/540];
   if(touch)await page.touchscreen.tap(...args);else await page.mouse.click(...args);
   await page.waitForTimeout(240);
 };
 console.log('START',touch?'touch':'desktop',url.split('/').pop());
 try{
   await page.goto(url);await active('TitleScene');await snap('menu');
   assert.ok(await page.evaluate(()=>document.title.includes('v0.9.1')));
   if(!full){assert.deepEqual(errors,[]);return}
   if(!touch){
     await page.keyboard.press('f');await page.waitForTimeout(340);
     console.log('fullscreen',await page.evaluate(()=>!!document.fullscreenElement));
     if(await page.evaluate(()=>!!document.fullscreenElement)){await page.keyboard.press('f');await page.waitForTimeout(220)}
   }
   if(touch){await tap(225,345);await tap(246,337);}else await page.keyboard.press('a');
   await active('ArchiveScene');await tap(370,112);await snap('lencana');
   const tab=()=>page.evaluate(()=>window.__PHASER_GAME__.scene.getScene('ArchiveScene').tab);
   assert.equal(await tab(),1);
   await tap(590,112);assert.equal(await tab(),2);
   await tap(794,112);assert.equal(await tab(),3);
   await tap(810,59);await active('TitleScene');
   // Fixture for testing the menu after an ending without modifying a player's data.
   await page.evaluate(()=>{
     localStorage.setItem('kkn_suara_keenam_endings_v1',JSON.stringify(['home','rope']));
     localStorage.setItem('kkn_jejak_v1_medals',JSON.stringify(['desa','hutan','candi','simpul','kaca','titip']));
     const gate={level:3,relays:3,story:{choice:'proof',kit:'echo',rescued:true,file:{proof:[0,1,2],links:[0,1,2],naya:'truth'}},lives:3};
     localStorage.setItem('kkn_jejak_v1_gate',JSON.stringify(gate));
     for(let i=1;i<=3;i++){
       localStorage.setItem('kkn_jejak_v1_chapter_'+i,JSON.stringify({level:i,lives:3,story:{kit:i>1?'echo':null}}));
       localStorage.setItem('kkn_save_slot_v8_'+i,JSON.stringify({level:i,lives:3,schema:8,score:123*i}));
     }
   });
   const slots=()=>page.evaluate(()=>[1,2,3].map(i=>localStorage.getItem('kkn_save_slot_v8_'+i)));
   const before=await slots();
   await page.keyboard.press('a');await active('ArchiveScene');await tap(373,115);await snap('koleksi');
   await tap(802,112);await snap('perjalanan');await tap(612,443);await tap(329,414);
   await tap(580,116);await snap('bab');await tap(686,430);await snap('konfirmasi');await tap(615,413);await active('GameScene');
   await page.waitForTimeout(950);
   const state=()=>page.evaluate(()=>{const scene=window.__PHASER_GAME__.scene.getScene('GameScene');return [scene.session.variant,scene.currentLevel,scene.quest.target,scene.player.x,scene.player.y]});
   console.log('gate',await state());
   assert.deepEqual((await state()).slice(0,3),['gate',3,'verdict']);
   if(touch)await page.evaluate(()=>{const s=window.__PHASER_GAME__.scene.getScene('GameScene');s.quest.open('verdict')});
   else await page.keyboard.press('e',{delay:160});
   await active('RadioScene');await tap(481,435);
   if(!await page.evaluate(()=>window.__PHASER_GAME__.scene.isActive('CallScene')))await page.keyboard.press('3');
   await active('CallScene');await snap('radio');
   await tap(163,365);await tap(163,365);await snap('bantuan');
   await tap(775,71);await active('RadioScene');
   await page.keyboard.press('3');await active('CallScene');
   for(const i of [4,3,0,1,2])await tap(166+157*i,368);
   await active('GameScene');assert.equal((await state())[2],'goal');assert.deepEqual(await slots(),before);
   console.log('PASS radio, cancellation, five speakers, preserved slots');
   await page.reload();await active('TitleScene');await page.waitForTimeout(380);await page.keyboard.press('a');await active('ArchiveScene');
   await tap(795,113);await tap(639,444);await tap(619,415);await active('GameScene');await page.waitForTimeout(600);
   assert.deepEqual((await state()).slice(0,2),['plus',1]);assert.deepEqual(await slots(),before);
   await snap('plus');console.log('PASS Perjalanan+, preserved slots');
   assert.deepEqual(errors,[]);
 }catch(e){
   console.error('SCENES',await page.evaluate(()=>window.__PHASER_GAME__?.scene.getScenes(true).map(s=>s.sys.settings.key)));
   await snap('error');throw e;
 }finally{await context.close()}
}
(async()=>{
 const server=spawn(process.execPath,['scripts/serve.mjs'],{env:{...process.env,PORT:'0'}});
 const url=await new Promise(r=>server.stdout.once('data',data=>r(data.toString().match(/http:\/\/127.0.0.1:\d+\//)[0])));
 let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 await test(browser,url,false);await test(browser,url,true);
 await test(browser,pathToFileURL(resolve('index.html')).href,false,!!process.env.FULL_OFFLINE);
 if(process.env.SINGLE)await test(browser,pathToFileURL(resolve(process.env.SINGLE)).href,false,false);
 console.log('PASS all browser scenarios');
 }finally{await browser?.close();server.kill()}
})().catch(e=>{console.error(e.stack?.slice(-2100));process.exitCode=1});
