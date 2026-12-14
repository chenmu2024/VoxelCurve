import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
import {chromium} from '@playwright/test';
const manifest=JSON.parse(await fs.readFile('scripts/qa-texture-manifest-once.json','utf8'));
const cache=new Map();
const report={scope:'Actual mirrored vanilla PNG inputs; browser import and flat compositing only. No client rendering claim.',sets:[],errors:[]};
const server=spawn(process.execPath,['scripts/preview-test.mjs'],{stdio:'ignore'});
let browser;
try{
 for(let i=0;i<60;i++){try{const r=await fetch('http://127.0.0.1:4321/minecraft-banner-maker');if(r.ok)break;}catch{}if(i===59)throw Error('Preview unavailable');await new Promise(r=>setTimeout(r,500));}
 browser=await chromium.launch();
 for(const set of manifest.sets){
  const {version,kind,commit,folder}=set;
  try{
   const files=[];
   for(let start=0;start<set.files.length;start+=8){
    files.push(...await Promise.all(set.files.slice(start,start+8).map(async f=>{
     if(!cache.has(f.sha)){const url='https://raw.githubusercontent.com/misode/mcmeta/'+commit+'/'+folder+'/'+f.name;const response=await fetch(url,{signal:AbortSignal.timeout(20000),redirect:'error'});if(!response.ok)throw Error('PNG HTTP '+response.status+' '+f.name);const bytes=Buffer.from(await response.arrayBuffer());if(bytes.length!==f.size||createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')!==f.sha)throw Error('Git blob integrity mismatch '+f.name);cache.set(f.sha,bytes);}
     return {name:f.name,mimeType:'image/png',buffer:cache.get(f.sha)};
    })));
   }
   const page=await browser.newPage();
   try{
    await page.goto('http://127.0.0.1:4321/minecraft-'+kind+'-maker');
    await page.locator('[data-game-version]').selectOption(version);
    await page.locator('.banner-local-textures summary').click();
    await page.locator('[data-local-textures]').setInputFiles(files);
    await page.waitForFunction(()=>document.querySelector('[data-preview]')?.getAttribute('data-preview-mode')==='local-texture'||document.querySelector('[data-texture-status]')?.textContent?.includes('previous preview retained'),{},{timeout:20000});
    const mode=await page.locator('[data-preview]').getAttribute('data-preview-mode');
    if(mode!=='local-texture')throw Error(await page.locator('[data-texture-status]').innerText());
    await page.locator('[data-base]').selectOption('white');
    await page.locator('[data-pattern]').selectOption('stripe_left');
    await page.locator('[data-dye]').selectOption('red');
    const before=await page.locator('[data-preview]').evaluate(c=>c.toDataURL());
    await page.locator('[data-add]').click();
    const after=await page.locator('[data-preview]').evaluate(c=>c.toDataURL());
    if(before===after)throw Error('No visible stripe change');
    const info=await page.locator('[data-preview]').evaluate(c=>{
     const [w,h]=c.dataset.faceSize.split('x').map(Number),[x,y,s]=c.dataset.faceRect.split(',').map(Number),ctx=c.getContext('2d');
     const rows=Array.from({length:h},(_,j)=>Array.from({length:w},(_,i)=>Array.from(ctx.getImageData(x+i*s+Math.floor(s/2),y+j*s+Math.floor(s/2),1,1).data)));
     const red=p=>p[0]>p[1]*1.4&&p[0]>p[2]*1.4;
     let left=0,right=0;for(const row of rows){for(let i=0;i<w;i++){if(red(row[i])){if(i<Math.floor(w/2))left++;else right++;}}}
     return {face:c.dataset.faceSize,leftRed:left,rightRed:right};
    });
    if(info.leftRed<=info.rightRed||!info.leftRed)throw Error('Stripe direction unexpected '+JSON.stringify(info));
    if(!await page.locator('[data-png]').isDisabled())throw Error('Texture export not disabled');
    await page.locator('[data-texture-clear]').click();
    if(await page.locator('[data-preview]').getAttribute('data-preview-mode')!=='schematic')throw Error('Clear failed');
    report.sets.push({version,kind,files:files.length,...info,status:'PASS'});
   }finally{await page.close();}
  }catch(e){report.errors.push({version,kind,message:String(e)});}
 }
}finally{await browser?.close();server.kill();report.uniqueFiles=cache.size;report.status=report.errors.length||report.sets.length!==6?'FAIL':'PASS';await fs.mkdir('qa-seo',{recursive:true});await fs.writeFile('qa-seo/banner-real-texture-inputs.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));}
if(report.status!=='PASS')process.exitCode=1;
