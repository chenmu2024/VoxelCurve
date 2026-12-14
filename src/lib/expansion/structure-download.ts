import type {BuildGrid} from '../../core/expansion/build-grid-v1';
import type {StructureFormat} from './structure-export-v1';
export function mountStructureDownload(root:HTMLElement,getGrid:()=>BuildGrid|undefined,status:HTMLElement){
 const buttons=Array.from(root.querySelectorAll<HTMLButtonElement>('[data-structure-format]')),cancel=root.querySelector<HTMLButtonElement>('[data-structure-cancel]')!;
 if(!buttons.length||!cancel)return;
 let worker:Worker|undefined,timer:ReturnType<typeof setTimeout>|undefined;
 function stop(){worker?.terminate();worker=undefined;clearTimeout(timer);buttons.forEach(b=>b.disabled=false);cancel.disabled=true;}
 buttons.forEach(b=>b.addEventListener('click',()=>{
  const grid=getGrid();if(!grid?.count){status.textContent='Generate a nonempty blueprint first.';return;}
  const format=b.dataset.structureFormat as StructureFormat;stop();try{const active=new Worker(new URL('../../workers/structure-export.worker.ts',import.meta.url),{type:'module'});worker=active;buttons.forEach(x=>x.disabled=true);cancel.disabled=false;status.textContent='Packing structure file locally…';
   timer=setTimeout(()=>{if(worker===active){stop();status.textContent='Export timed out.';}},30000);
   active.onmessage=(e:MessageEvent<{type:'result';bytes:Uint8Array}|{type:'error';message:string}>)=>{if(worker!==active)return;stop();if(e.data.type==='error'){status.textContent=e.data.message;return;}const url=URL.createObjectURL(new Blob([new Uint8Array(e.data.bytes).buffer],{type:'application/octet-stream'})),a=document.createElement('a');a.href=url;a.download='voxelcurve-build.'+format;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent='Experimental structure file generated. Game import not yet verified.';};
   active.onerror=()=>{if(worker===active){stop();status.textContent='Export worker failed.';}};active.postMessage({grid,format});
  }catch{stop();status.textContent='Export worker unavailable.';}
 }));
 cancel.addEventListener('click',()=>{stop();status.textContent='Export cancelled.';});window.addEventListener('pagehide',stop);
}
