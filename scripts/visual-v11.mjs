import fs from 'node:fs';
import {spawn} from 'node:child_process';
import {chromium} from '@playwright/test';
const release=JSON.parse(fs.readFileSync('V11_RELEASE.json','utf8'));
const routes=[...release.legacyPaths,...release.pages.map(p=>p.path)];
const widths=[1440,1024,768,390,320],out='qa-v11-visual',report=[];
fs.mkdirSync(out,{recursive:true});
const server=spawn(process.execPath,['scripts/preview-test.mjs'],{stdio:'inherit'});
const origin='http://127.0.0.1:4321';let browser;
try{
 for(let i=0;i<60;i++){try{if((await fetch(origin)).ok)break;}catch{}await new Promise(r=>setTimeout(r,500));}
 browser=await chromium.launch();
 for(const width of widths){
  const context=await browser.newContext({viewport:{width,height:width>=768?1000:844},deviceScaleFactor:1,isMobile:width<768,hasTouch:width<768,reducedMotion:'reduce'});
  const page=await context.newPage();
  for(const route of routes){
   const errors=[],failed=[],onError=e=>errors.push(e.message),onFailed=r=>failed.push(r.url());
   page.on('pageerror',onError);page.on('requestfailed',onFailed);
   const name=(route==='/'?'home':route.slice(1))+'-'+width,started=performance.now();
   try{
    const response=await page.goto(origin+route,{waitUntil:'networkidle',timeout:20000});
    const ready=page.locator('[data-exp-status],[data-build-status]');if(await ready.count())await page.waitForFunction(()=>!Array.from(document.querySelectorAll('[data-exp-status],[data-build-status]')).some(e=>/Calculating|Preparing/i.test(e.textContent||'')),null,{timeout:15000}).catch(()=>{});
    await page.screenshot({path:out+'/'+name+'.png',animations:'disabled',timeout:15000});
    const metrics=await page.evaluate(()=>{const doc=document.documentElement,nav=performance.getEntriesByType('navigation')[0],resources=performance.getEntriesByType('resource'),shell=document.querySelector('.tool-shell'),controls=shell?.querySelector('.controls'),preview=shell?.querySelector('.canvas-panel'),stats=shell?.querySelector('.stats');
     const box=e=>e?{x:Math.round(e.getBoundingClientRect().x),y:Math.round(e.getBoundingClientRect().y),width:Math.round(e.getBoundingClientRect().width),height:Math.round(e.getBoundingClientRect().height)}:null;
     return {viewport:innerWidth,scrollWidth:doc.scrollWidth,overflow:Math.max(0,doc.scrollWidth-innerWidth),h1:document.querySelector('h1')?.textContent,controls:box(controls),preview:box(preview),stats:box(stats),resourceCount:resources.length,jsTransfer:resources.filter(r=>/\.js(?:\?|$)/.test(r.name)).reduce((n,r)=>n+(r.transferSize||0),0),domContentLoaded:nav?.domContentLoadedEventEnd??null,load:nav?.loadEventEnd??null};});
    report.push({route,width,status:response?.status(),file:name+'.png',durationMs:Math.round(performance.now()-started),errors,failed,...metrics});
   }catch(e){report.push({route,width,error:String(e),errors,failed});}finally{page.off('pageerror',onError);page.off('requestfailed',onFailed);}
  }
  await context.close();
 }
 if(!release.enabled){
 // Reproducible mixed-material fixture for manual in-game import.
 const fixture={schemaVersion:1,overlap:'reject',components:[
  {id:'base',shape:{shape:'foundation',width:4,height:1,depth:3,filled:true,thickness:1},material:'minecraft:stone_bricks',x:0,y:0,z:0,rotation:0},
  {id:'wall',shape:{shape:'wall',width:4,height:2,depth:1,filled:true,thickness:1},material:'minecraft:oak_planks',x:0,y:1,z:0,rotation:0},
  {id:'column',shape:{shape:'wall',width:1,height:3,depth:2,filled:true,thickness:1},material:'minecraft:basalt',x:4,y:0,z:0,rotation:0}
 ]};
 const context=await browser.newContext({acceptDownloads:true,viewport:{width:1440,height:1000}}),page=await context.newPage();
 const fixtureDir=out+'/game-import-fixture';fs.mkdirSync(fixtureDir,{recursive:true});fs.writeFileSync(fixtureDir+'/project.json',JSON.stringify(fixture,null,2));
 try{
  await page.goto(origin+'/minecraft-build-planner',{waitUntil:'networkidle'});
  await page.locator('[data-build-import]').setInputFiles({name:'project.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});
  await page.waitForFunction(()=>document.querySelector('[data-build-total]')?.textContent?.includes('26 blocks'),null,{timeout:15000});
  for(const format of ['litematic','schem']){const [download]=await Promise.all([page.waitForEvent('download',{timeout:30000}),page.locator('[data-structure-format="'+format+'"]').click()]);await download.saveAs(fixtureDir+'/fixture.'+format);}
  await page.locator('[data-build-view]').selectOption('iso');await page.screenshot({path:fixtureDir+'/expected-preview.png',animations:'disabled'});
  fs.writeFileSync(fixtureDir+'/README.txt','Java 1.21.1. Import fixture.litematic in Litematica V7 and fixture.schem in a compatible WorldEdit version. Expected 5 x 3 x 3 bounds, 26 occupied blocks (12 stone bricks, 8 oak planks, 6 basalt axis=y), origin normalized to 0,0,0. Compare every block to project.json and expected-preview.png; air count 19. Test in an empty disposable world. Browser download is not real game verification.\n');
  console.log('Manual game import fixture generated: 26 blocks, both formats.');
 }catch(e){fs.writeFileSync(fixtureDir+'/error.txt',String(e));console.warn('Game import fixture failed: '+String(e));}
 await context.close();
 }else console.log('Public candidate: unverified game-format downloads intentionally unavailable; prior QA fixture retained in run 49202689004.');
}finally{await browser?.close();server.kill();fs.writeFileSync(out+'/report.json',JSON.stringify({releaseEnabled:release.enabled,samples:report},null,2));}
const problems=report.filter(x=>x.error||x.status!==200||x.overflow>2||x.errors?.length);
console.log('Visual evidence: '+report.length+' samples; '+problems.length+' observed issues (advisory).');
console.log(JSON.stringify(problems.map(x=>({route:x.route,width:x.width,error:x.error,overflow:x.overflow,errors:x.errors}))));
