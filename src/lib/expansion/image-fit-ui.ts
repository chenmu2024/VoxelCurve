import {DYES,DYE_COLORS,schematic,recipe,validateBanner} from '../../core/expansion/banner-v1';
import type {FitResult} from '../../core/expansion/banner-fit-v1';
export function mountImageFit(root:HTMLElement){
 const q=<T extends Element>(s:string)=>root.querySelector<T>(s)!;
 const file=q<HTMLInputElement>('#fit-file'),layers=q<HTMLInputElement>('#fit-layers'),scale=q<HTMLSelectElement>('#fit-scale'),run=q<HTMLButtonElement>('[data-fit-run]'),cancel=q<HTMLButtonElement>('[data-fit-cancel]'),status=q<HTMLElement>('[data-fit-status]'),source=q<HTMLCanvasElement>('[data-fit-source]'),output=q<HTMLCanvasElement>('[data-fit-output]');
 let worker:Worker|undefined,token=0,timer:ReturnType<typeof setTimeout>|undefined;
 function stop(){token++;worker?.terminate();worker=undefined;clearTimeout(timer);cancel.disabled=true;run.disabled=false;}
 async function start(){
  stop();const active=token,selected=file.files?.[0],maxLayers=layers.valueAsNumber,placement=scale.value;
  if(!selected){status.textContent='Choose an image first.';return;}
  if(!['image/png','image/jpeg','image/webp'].includes(selected.type)||selected.size>5*1024*1024){status.textContent='Use PNG, JPEG or WebP, at most 5 MB.';return;}
  if(!Number.isInteger(maxLayers)||maxLayers<1||maxLayers>6){status.textContent='Choose 1–6 layers.';return;}
  run.disabled=true;cancel.disabled=false;status.textContent='Decoding image locally…';
  let image:ImageBitmap|undefined;
  try{
   image=await createImageBitmap(selected);if(active!==token)return;
   if(image.width*image.height>16_000_000)throw new Error('Image exceeds the 16 megapixel decoded limit.');
   const staging=document.createElement('canvas');staging.width=12;staging.height=20;const ctx=staging.getContext('2d');if(!ctx)throw new Error('Canvas unavailable.');
   ctx.fillStyle='#fff';ctx.fillRect(0,0,12,20);const s=(placement==='cover'?Math.max:Math.min)(12/image.width,20/image.height),w=image.width*s,h=image.height*s;
   ctx.drawImage(image,(12-w)/2,(20-h)/2,w,h);const target=ctx.getImageData(0,0,12,20).data;
   const current=new Worker(new URL('../../workers/banner-fit.worker.ts',import.meta.url),{type:'module'});worker=current;status.textContent='Searching legal pattern combinations…';
   timer=setTimeout(()=>{if(active===token){stop();status.textContent='Fitting timed out. Previous result retained.';}},30000);
   current.onmessage=(e:MessageEvent<{type:'result';result:FitResult}|{type:'error';message:string}>)=>{
    if(active!==token)return;stop();
    if(e.data.type==='error'){status.textContent=e.data.message+' Previous result retained.';return;}
    try{
     const d=validateBanner(e.data.result.design),pixels=schematic(d,12,20).pixels,rec=recipe(d);
     source.getContext('2d')?.drawImage(staging,0,0);const out=output.getContext('2d');
     if(out)pixels.forEach((v,i)=>{out.fillStyle=DYE_COLORS[DYES[v]];out.fillRect(i%12,Math.floor(i/12),1,1);});
     q<HTMLElement>('[data-fit-score]').textContent=(e.data.result.similarity*100).toFixed(1)+'%';
     const list=q<HTMLElement>('[data-fit-recipe]');list.replaceChildren();
     for(const text of ['Base: '+d.base,...d.layers.map((l,i)=>(i+1)+'. '+l.dye+' '+l.pattern.replaceAll('_',' ')),Object.entries(rec?.items??{}).map(([k,v])=>v+' × '+k.replaceAll('_',' ')).join(' · ')]){const p=document.createElement('p');p.textContent=text;list.append(p);}
     const link=q<HTMLAnchorElement>('[data-fit-edit]');link.href='/minecraft-banner-maker#bn1-'+encodeURIComponent(JSON.stringify(d));link.hidden=false;
     status.textContent='Fitting complete. Review the approximation before building.';
    }catch{status.textContent='Invalid fitting result.';}
   };
   current.onerror=()=>{if(active===token){stop();status.textContent='Fitting worker failed. Previous result retained.';}};
   current.postMessage({target,maxLayers});
  }catch(err){if(active===token){stop();status.textContent=(err instanceof Error?err.message:'Unable to decode image')+' Previous result retained.';}}finally{image?.close();}
 }
 run.addEventListener('click',()=>void start());cancel.addEventListener('click',()=>{stop();status.textContent='Cancelled. Previous result retained.';});file.addEventListener('change',()=>{stop();status.textContent='Image selected. Fit to replace the previous result.';});window.addEventListener('pagehide',stop);
}
