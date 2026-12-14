import {mountStructureDownload} from './structure-download';
import {offset,spans,buildText,type Shape, type ShapeParams,type ShapeResult} from '../../core/expansion/geometry-v1';
export function mountGeometry(root:HTMLElement){
 const find=<T extends Element>(q:string)=>{const el=root.querySelector<T>(q);if(!el)throw new Error('Missing geometry control: '+q);return el;};
 const form=find<HTMLFormElement>('form'),shape=find<HTMLSelectElement>('[name=shape]'),w=find<HTMLInputElement>('[name=width]'),h=find<HTMLInputElement>('[name=height]'),d=find<HTMLInputElement>('[name=depth]'),style=find<HTMLSelectElement>('[name=style]'),thickness=find<HTMLInputElement>('[name=thickness]');
 const canvas=find<HTMLCanvasElement>('[data-exp-canvas]'),ctx=canvas.getContext('2d'),layer=find<HTMLInputElement>('[data-exp-layer]'),view=find<HTMLSelectElement>('[data-exp-view]'),status=find<HTMLElement>('[data-exp-status]'),cancel=find<HTMLButtonElement>('[data-exp-cancel]'),textBtn=find<HTMLButtonElement>('[data-exp-text]'),pngBtn=find<HTMLButtonElement>('[data-exp-png]');
 let current:ShapeResult|undefined,worker:Worker|undefined;
 function sync(){const sphere=shape.value==='sphere';h.disabled=sphere;d.disabled=sphere;if(sphere){h.value=w.value;d.value=w.value;}thickness.disabled=style.value==='filled';}
 function stop(){worker?.terminate();worker=undefined;cancel.disabled=true;}
 function generate(){
  sync();if(!form.reportValidity())return;
  const p:ShapeParams={shape:shape.value as Shape,width:w.valueAsNumber,height:h.valueAsNumber,depth:d.valueAsNumber,filled:style.value==='filled',thickness:thickness.valueAsNumber};
  stop();status.textContent='Calculating in your browser…';
  try{
   const active=new Worker(new URL('../../workers/expansion-geometry.worker.ts',import.meta.url),{type:'module'});worker=active;cancel.disabled=false;
   active.onmessage=(event:MessageEvent<{type:'result';result:ShapeResult}|{type:'error';message:string}>)=>{
    if(worker!==active)return;stop();
    if(event.data.type==='error'){status.textContent=event.data.message+' Previous blueprint preserved.';return;}
    current=event.data.result;layer.max=String(current.params.height-1);layer.value=String(Math.min(Number(layer.value),current.params.height-1));
    status.textContent='Blueprint ready.';textBtn.disabled=false;pngBtn.disabled=!ctx;draw();
   };
   active.onerror=()=>{if(worker===active){stop();status.textContent='The geometry worker failed. Previous blueprint preserved.';}};
   active.postMessage(p);
  }catch{stop();status.textContent='This browser could not start the geometry worker.';}
 }
 function draw(){
  if(!current)return;
  const result=current,{width,height,depth}=result.params,y=Number(layer.value),mode=view.value;
  find<HTMLElement>('[data-exp-total]').textContent=result.blockCount.toLocaleString('en-US');
  find<HTMLElement>('[data-exp-stacks]').textContent='64-block stacks: '+Math.floor(result.blockCount/64)+' + '+result.blockCount%64+' loose';
  find<HTMLElement>('[data-exp-layer-label]').textContent=(y+1)+' / '+height;
  find<HTMLElement>('[data-exp-layer-count]').textContent='Layer blocks: '+result.layerCounts[y];
  find<HTMLElement>('[data-exp-rows]').textContent=Array.from(spans(result,y),s=>'Z '+s.z+' · X '+s.start+'–'+s.end+' · '+(s.end-s.start+1)+' blocks').join('\n')||'Empty layer';
  if(!ctx)return;
  const cols=mode==='side'?depth:width,rows=mode==='front'||mode==='side'?height:depth;
  const size=Math.max(1,Math.floor(560/Math.max(cols,rows))),left=Math.floor((600-cols*size)/2),top=Math.floor((600-rows*size)/2);
  const mask=new Uint8Array(cols*rows);
  if(mode==='layer'){for(let z=0;z<depth;z++)for(let x=0;x<width;x++)mask[x+z*cols]=result.cells[offset(x,y,z,width,depth)];}
  else for(let yy=0;yy<height;yy++)for(let z=0;z<depth;z++)for(let x=0;x<width;x++)if(result.cells[offset(x,yy,z,width,depth)]){
   const col=mode==='side'?z:x,row=mode==='top'?z:height-1-yy;mask[col+row*cols]=1;
  }
  ctx.clearRect(0,0,600,600);ctx.fillStyle='#fff';ctx.fillRect(0,0,600,600);
  for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){ctx.fillStyle=mask[col+row*cols]?'#34d399':'#fafafa';ctx.fillRect(left+col*size,top+row*size,size,size);ctx.strokeStyle='#e7e7e7';ctx.strokeRect(left+col*size+.5,top+row*size+.5,size-1,size-1);}
  ctx.strokeStyle='#f59e0b';ctx.beginPath();ctx.moveTo(left+cols*size/2,top);ctx.lineTo(left+cols*size/2,top+rows*size);ctx.moveTo(left,top+rows*size/2);ctx.lineTo(left+cols*size,top+rows*size/2);ctx.stroke();
 }
 function download(blob:Blob,name:string){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 form.addEventListener('submit',e=>{e.preventDefault();generate();});
 shape.addEventListener('change',sync);w.addEventListener('input',sync);style.addEventListener('change',sync);
 cancel.addEventListener('click',()=>{stop();status.textContent='Calculation cancelled. Previous blueprint preserved.';});
 layer.addEventListener('input',draw);view.addEventListener('change',draw);
 find<HTMLButtonElement>('[data-exp-prev]').addEventListener('click',()=>{layer.value=String(Math.max(0,Number(layer.value)-1));draw();});
 find<HTMLButtonElement>('[data-exp-next]').addEventListener('click',()=>{layer.value=String(Math.min(Number(layer.max),Number(layer.value)+1));draw();});
 textBtn.addEventListener('click',()=>{if(current)download(new Blob([buildText(current)],{type:'text/plain'}),'voxelcurve-'+current.params.shape+'.txt');});
 pngBtn.addEventListener('click',()=>{if(current)canvas.toBlob(blob=>{if(blob)download(blob,'voxelcurve-blueprint.png');},'image/png');});
 mountStructureDownload(root,()=>{if(!current)return undefined;const id=find<HTMLSelectElement>('#exp-export-material').value,p=current.params;return {origin:[0,0,0],size:[p.width,p.height,p.depth],palette:['minecraft:air',id],cells:Uint16Array.from(current.cells),count:current.blockCount,materials:[[id,current.blockCount]]};},status);window.addEventListener('pagehide',stop);generate();
}
