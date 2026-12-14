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
}finally{await browser?.close();server.kill();fs.writeFileSync(out+'/report.json',JSON.stringify({releaseEnabled:release.enabled,samples:report},null,2));}
const problems=report.filter(x=>x.error||x.status!==200||x.overflow>2||x.errors?.length);
console.log('Visual evidence: '+report.length+' samples; '+problems.length+' observed issues (advisory).');
console.log(JSON.stringify(problems.map(x=>({route:x.route,width:x.width,error:x.error,overflow:x.overflow,errors:x.errors}))));
