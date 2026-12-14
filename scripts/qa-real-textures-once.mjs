import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
import {chromium} from '@playwright/test';
const manifest=JSON.parse(await fs.readFile('scripts/qa-texture-manifest-once.json','utf8'));
const cache=new Map();
const report={scope:'Actual mirrored vanilla PNGs; independent native Canvas flat compositing reference, 42 patterns × 16 dyes × 6 sets, 42 main comparisons and 12 multi-layer states per set. Channel tolerance 3; no exact game client rendering claim.',sets:[],errors:[]};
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
    await page.locator('[data-pattern-picker] summary').click();
    const result=await page.evaluate(async ({kind,files})=>{
     // Independently decode the source PNGs and build a native Canvas source-over reference.
     // Reference uses the declared front-face crop and published tool dye palette, not game lighting.
     const colors={white:[249,255,254],orange:[249,128,29],magenta:[199,78,189],light_blue:[58,179,218],yellow:[254,216,61],lime:[128,199,31],pink:[243,139,170],gray:[71,79,82],light_gray:[157,157,151],cyan:[22,156,156],purple:[137,50,184],blue:[60,68,170],brown:[131,84,50],green:[94,124,22],red:[176,46,38],black:[29,29,33]};
     const w=kind==='shield'?12:20,h=kind==='shield'?22:40;
     const canvas=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
     const reference=canvas(),ref=reference.getContext('2d',{willReadFrequently:true}),scratch=canvas(),sc=scratch.getContext('2d',{willReadFrequently:true});
     const source=new Map(),sourceDigests={};
     for(const f of files){
      const bytes=Uint8Array.from(atob(f.base64),x=>x.charCodeAt(0));
      const url=URL.createObjectURL(new Blob([bytes],{type:'image/png'}));const img=new Image();
      try{img.src=url;await img.decode();const full=document.createElement('canvas');full.width=img.naturalWidth;full.height=img.naturalHeight;const ctx=full.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);const data=ctx.getImageData(0,0,full.width,full.height);const digest=await crypto.subtle.digest('SHA-256',data.data);sourceDigests[f.name]=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');source.set(f.name.slice(0,-4),ctx.getImageData(1,1,w,h));}finally{URL.revokeObjectURL(url);}
     }
     const q=s=>{const e=document.querySelector(s);if(!e)throw Error('Missing '+s);return e;};
     const set=(selector,value)=>{const e=q(selector);e.value=value;e.dispatchEvent(new Event('change',{bubbles:true}));};
     const getReference=(base,layers)=>{
      ref.fillStyle='rgb('+colors[base].join(',')+')';ref.fillRect(0,0,w,h);
      for(const [name,dye] of [['base',base],...layers]){const raw=source.get(name);if(!raw)throw Error('Missing independent source '+name);const image=new ImageData(new Uint8ClampedArray(raw.data),w,h);for(let i=0;i<image.data.length;i+=4)for(let k=0;k<3;k++)image.data[i+k]=Math.round(image.data[i+k]*colors[dye][k]/255);sc.putImageData(image,0,0);ref.drawImage(scratch,0,0);}
      return ref.getImageData(0,0,w,h).data;
     };
     const stats={tileCases:0,mainCases:0,multiCases:0,comparedPixels:0,maxChannelError:0,errors:[],coverage:[],sourceDigests};
     const compare=(actual,expected,label,limit=3)=>{if(actual.length!==expected.length)throw Error('Length mismatch '+label);let max=0,bad=0;for(let i=0;i<actual.length;i++){const delta=Math.abs(actual[i]-expected[i]);max=Math.max(max,delta);if(delta>limit)bad++;}stats.comparedPixels+=actual.length/4;stats.maxChannelError=Math.max(stats.maxChannelError,max);if(bad)stats.errors.push({label,max,bad});};
     const mainPixels=()=>{const c=q('[data-preview]'),ctx=c.getContext('2d');const [x,y,s]=c.dataset.faceRect.split(',').map(Number);if(c.dataset.faceSize!==w+'x'+h)throw Error('Wrong face size');const arr=new Uint8ClampedArray(w*h*4);const block=ctx.getImageData(x,y,w*s,h*s).data;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const p=((j*s+Math.floor(s/2))*w*s+i*s+Math.floor(s/2))*4;arr.set(block.subarray(p,p+4),(j*w+i)*4);}return arr;};
     const names=Array.from(document.querySelectorAll('[data-pattern-tile]'),e=>e.dataset.patternTile);
     if(names.length!==42||Object.keys(colors).length!==16)throw Error('Case inventory mismatch');
     for(const dye of Object.keys(colors)){
      const base=dye==='white'?'black':'white';
      set('[data-base]',base);set('[data-dye]',dye);
      for(const name of names){
       const t=q('[data-pattern-tile="'+name+'"] canvas'),expected=getReference(base,[[name,dye]]);
       if(t.width!==w||t.height!==h)throw Error('Tile dimensions '+name);
       compare(t.getContext('2d').getImageData(0,0,w,h).data,expected,'tile '+name+' '+dye);
       stats.tileCases++;
      }
     }
     // Main editor independent single-layer comparisons for each pattern.
     set('[data-base]','white');set('[data-dye]','red');
     for(const name of names){
      set('[data-pattern]',name);q('[data-add]').click();
      compare(mainPixels(),getReference('white',[[name,'red']]),'main '+name);stats.mainCases++;
      const mask=source.get(name).data;let covered=0,partial=0;for(let i=3;i<mask.length;i+=4){if(mask[i])covered++;if(mask[i]>0&&mask[i]<255)partial++;}
      stats.coverage.push({name,covered,partial});if(!covered)stats.errors.push({label:name,issue:'empty front face'});
      const remove=Array.from(q('[data-layers]').querySelectorAll('button')).find(b=>b.textContent==='Remove');if(!remove)throw Error('No remove button');remove.click();
     }
     const sequences=[[['stripe_left','red'],['stripe_top','blue'],['border','black']],[['gradient','blue'],['gradient_up','yellow'],['circle','red']],[['bricks','brown'],['curly_border','black'],['flow','cyan'],['guster','lime'],['skull','white'],['cross','magenta']]];
     for(const sequence of sequences){
      const layers=[];for(const [name,dye] of sequence){set('[data-pattern]',name);set('[data-dye]',dye);q('[data-add]').click();layers.push([name,dye]);compare(mainPixels(),getReference('white',layers),'multi '+layers.map(l=>l.join(':')).join(','));stats.multiCases++;}
      while(q('[data-layers]').querySelector('.bn-layer')){const remove=Array.from(q('[data-layers]').querySelectorAll('button')).find(b=>b.textContent==='Remove');remove.click();}
     }
     return stats;
    },{kind,files:files.map(f=>({name:f.name,base64:f.buffer.toString('base64')}))});
    if(result.tileCases!==672||result.mainCases!==42||result.multiCases!==12||result.errors.length)throw Error('Full pattern mismatch '+JSON.stringify({tileCases:result.tileCases,mainCases:result.mainCases,multiCases:result.multiCases,maxChannelError:result.maxChannelError,errors:result.errors.slice(0,12),totalErrors:result.errors.length}));
    if(!await page.locator('[data-png]').isDisabled())throw Error('Texture export not disabled');
    await page.locator('[data-texture-clear]').click();
    if(await page.locator('[data-preview]').getAttribute('data-preview-mode')!=='schematic')throw Error('Clear failed');
    report.sets.push({version,kind,files:files.length,...result,status:'PASS'});
   }finally{await page.close();}
  }catch(e){report.errors.push({version,kind,message:String(e)});}
 }
}finally{await browser?.close();server.kill();report.uniqueFiles=cache.size;report.status=report.errors.length||report.sets.length!==6?'FAIL':'PASS';await fs.mkdir('qa-seo',{recursive:true});await fs.writeFile('qa-seo/banner-full-pattern-qa.json',JSON.stringify(report,null,2));console.log(JSON.stringify({...report,sets:report.sets.map(({coverage,sourceDigests,...x})=>x)}));}
if(report.status!=='PASS')process.exitCode=1;
