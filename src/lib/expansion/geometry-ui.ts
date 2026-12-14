import {geometryKey,geometryShare,parseGeometryShare,validProgress,progressStats} from '../../core/expansion/geometry-progress-v1';
import {drawIsometric} from './isometric-preview';
import {mountStructureDownload} from './structure-download';
import {offset,spans,buildText,archOpening,type Shape, type ShapeParams,type ShapeResult} from '../../core/expansion/geometry-v1';
export function mountGeometry(root:HTMLElement){
 const find=<T extends Element>(q:string)=>{const el=root.querySelector<T>(q);if(!el)throw new Error('Missing geometry control: '+q);return el;};
 const form=find<HTMLFormElement>('form'),shape=find<HTMLSelectElement>('[name=shape]'),w=find<HTMLInputElement>('[name=width]'),h=find<HTMLInputElement>('[name=height]'),d=find<HTMLInputElement>('[name=depth]'),style=find<HTMLSelectElement>('[name=style]'),thickness=find<HTMLInputElement>('[name=thickness]');
 const canvas=find<HTMLCanvasElement>('[data-exp-canvas]'),ctx=canvas.getContext('2d'),layer=find<HTMLInputElement>('[data-exp-layer]'),view=find<HTMLSelectElement>('[data-exp-view]'),status=find<HTMLElement>('[data-exp-status]'),cancel=find<HTMLButtonElement>('[data-exp-cancel]'),textBtn=find<HTMLButtonElement>('[data-exp-text]'),pngBtn=find<HTMLButtonElement>('[data-exp-png]');
 const layerNumber=root.querySelector<HTMLInputElement>('[data-exp-layer-number]');
 const openBase=find<HTMLInputElement>('[name=openBottom]'),baseField=find<HTMLElement>('[data-exp-base-field]');
 let current:ShapeResult|undefined,worker:Worker|undefined,completed:number[]=[],digest='',timer:ReturnType<typeof setTimeout>|undefined;
 const progressPrefix='vc:exp:progress2:';
 function saveProgress(){if(current)try{localStorage.setItem(progressPrefix+digest,JSON.stringify(completed));}catch{/* optional storage */}}
 function restoreProgress(){completed=[];if(current)try{const key=progressPrefix+digest,legacy='vc:exp:progress:'+geometryKey(current.params),saved=localStorage.getItem(key);if(saved!==null){completed=validProgress(JSON.parse(saved),current);return;}if(!current.params.openBottom){const old=localStorage.getItem(legacy);if(old!==null){completed=validProgress(JSON.parse(old),current);saveProgress();localStorage.removeItem(legacy);}}}catch{/* defaults */}}
 function progress(){if(!current)return;const p=progressStats(current,completed),y=Number(layer.value);find<HTMLProgressElement>('[data-exp-progress]').value=p.percent;find<HTMLElement>('[data-exp-progress-label]').textContent=p.completed+' / '+p.total+' blocks · '+p.percent.toFixed(1)+'%';find<HTMLButtonElement>('[data-exp-complete]').disabled=completed.includes(y)||!current.layerCounts[y];find<HTMLButtonElement>('[data-exp-uncomplete]').disabled=!completed.includes(y);const material=find<HTMLSelectElement>('#exp-export-material').value;find<HTMLAnchorElement>('[data-exp-build]').href='/minecraft-build-planner#geo1-'+encodeURIComponent(JSON.stringify({shape:current.params,material}));}
 function sync(){const sphere=shape.value==='sphere';h.disabled=sphere;d.disabled=sphere;if(sphere){h.value=w.value;d.value=w.value;}thickness.disabled=style.value==='filled';baseField.hidden=!['cone','cylinder'].includes(shape.value);openBase.disabled=baseField.hidden||style.value==='filled';}
 function stop(){clearTimeout(timer);worker?.terminate();worker=undefined;cancel.disabled=true;}
 function generate(){
  sync();if(!form.reportValidity())return;
  const p:ShapeParams={shape:shape.value as Shape,width:w.valueAsNumber,height:h.valueAsNumber,depth:d.valueAsNumber,filled:style.value==='filled',thickness:thickness.valueAsNumber,...(!openBase.disabled&&openBase.checked?{openBottom:true}:{})};
  stop();status.textContent='Calculating in your browser…';
  try{
   const active=new Worker(new URL('../../workers/expansion-geometry.worker.ts',import.meta.url),{type:'module'});worker=active;cancel.disabled=false;timer=setTimeout(()=>{if(worker===active){stop();status.textContent='Calculation timed out. Previous blueprint preserved.';}},30000);
   active.onmessage=(event:MessageEvent<{type:'result';result:ShapeResult;digest:string}|{type:'error';message:string}>)=>{
    if(worker!==active)return;stop();
    if(event.data.type==='error'){status.textContent=event.data.message+' Previous blueprint preserved.';return;}
    current=event.data.result;digest=event.data.digest;restoreProgress();layer.max=String(current.params.height-1);layer.value=String(Math.min(Number(layer.value),current.params.height-1));
    status.textContent='Blueprint ready.';textBtn.disabled=false;pngBtn.disabled=!ctx;find<HTMLButtonElement>('[data-exp-print]').disabled=false;draw();
   };
   active.onerror=()=>{if(worker===active){stop();status.textContent='The geometry worker failed. Previous blueprint preserved.';}};
   active.postMessage(p);
  }catch{stop();status.textContent='This browser could not start the geometry worker.';}
 }
 function draw(){
  if(!current)return;
  const result=current,{width,height,depth}=result.params,y=Number(layer.value),mode=view.value;
  find<HTMLElement>('[data-exp-dimensions]').textContent=width+' × '+height+' × '+depth+' blocks · '+(result.params.filled?'filled':'hollow, '+result.params.thickness+'-block wall');
  if(layerNumber){layerNumber.max=String(height);layerNumber.value=String(y+1);}
  find<HTMLElement>('[data-exp-total]').textContent=result.blockCount.toLocaleString('en-US');
  find<HTMLElement>('[data-exp-stacks]').textContent='64-block stacks: '+Math.floor(result.blockCount/64)+' + '+result.blockCount%64+' loose';
  find<HTMLElement>('[data-exp-layer-label]').textContent=(y+1)+' / '+height;
  find<HTMLElement>('[data-exp-layer-count]').textContent='Layer blocks: '+result.layerCounts[y];
  find<HTMLElement>('[data-exp-rows]').textContent=Array.from(spans(result,y),s=>'Z '+s.z+' · X '+s.start+'–'+s.end+' · '+(s.end-s.start+1)+' blocks').join('\n')||'Empty layer';
  const opening=archOpening(result),openingEl=find<HTMLElement>('[data-exp-opening]');openingEl.hidden=!opening;openingEl.textContent=opening?'Clear opening: '+opening.width+' wide × '+opening.height+' high at center × '+opening.depth+' deep (blocks)':'';
  progress();if(!ctx)return;
  const note=find<HTMLElement>('[data-exp-view-note]');note.textContent='';if(mode==='iso'){const material=find<HTMLSelectElement>('#exp-export-material').value;if(drawIsometric(ctx,{origin:[0,0,0],size:[width,height,depth],palette:['minecraft:air',material],cells:Uint16Array.from(result.cells),count:result.blockCount,materials:[[material,result.blockCount]]}))return;view.value='layer';draw();note.textContent='Isometric preview exceeds 30,000 visible faces; showing layer instead.';return;}
  const cols=mode==='side'?depth:width,rows=mode==='front'||mode==='side'?height:depth;
  const size=Math.max(1,Math.floor(560/Math.max(cols,rows))),left=Math.floor((600-cols*size)/2),top=Math.floor((600-rows*size)/2);
  const mask=new Uint8Array(cols*rows);
  if(mode==='layer'){for(let z=0;z<depth;z++)for(let x=0;x<width;x++)mask[x+z*cols]=result.cells[offset(x,y,z,width,depth)];}
  else for(let yy=0;yy<height;yy++)for(let z=0;z<depth;z++)for(let x=0;x<width;x++)if(result.cells[offset(x,yy,z,width,depth)]){
   const col=mode==='side'?z:x,row=mode==='top'?z:height-1-yy;mask[col+row*cols]=1;
  }
  ctx.clearRect(0,0,600,600);ctx.fillStyle='#fff';ctx.fillRect(0,0,600,600);
  for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){ctx.fillStyle=mask[col+row*cols]?(mode==='layer'&&completed.includes(y)?'#64748b':'#34d399'):'#fafafa';ctx.fillRect(left+col*size,top+row*size,size,size);ctx.strokeStyle='#e7e7e7';ctx.strokeRect(left+col*size+.5,top+row*size+.5,size-1,size-1);}
  ctx.strokeStyle='#f59e0b';ctx.beginPath();ctx.moveTo(left+cols*size/2,top);ctx.lineTo(left+cols*size/2,top+rows*size);ctx.moveTo(left,top+rows*size/2);ctx.lineTo(left+cols*size,top+rows*size/2);ctx.stroke();
 }
 function download(blob:Blob,name:string){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 form.addEventListener('submit',e=>{e.preventDefault();generate();});
 for(const btn of root.querySelectorAll<HTMLButtonElement>('[data-exp-diameter]'))btn.addEventListener('click',()=>{shape.value='sphere';w.value=btn.dataset.expDiameter!;style.value='hollow';thickness.value='1';sync();generate();});
 function jumpTo(y:number){if(!current)return;layer.value=String(Math.max(0,Math.min(current.params.height-1,y)));view.value='layer';draw();}
 layerNumber?.addEventListener('change',()=>{if(layerNumber&&current){const n=layerNumber.valueAsNumber;jumpTo(Number.isInteger(n)?n-1:Number(layer.value));}});
 for(const btn of root.querySelectorAll<HTMLButtonElement>('[data-exp-jump]'))btn.addEventListener('click',()=>{if(current)jumpTo(btn.dataset.expJump==='first'?0:btn.dataset.expJump==='middle'?Math.floor((current.params.height-1)/2):current.params.height-1);});
 shape.addEventListener('change',sync);w.addEventListener('input',sync);style.addEventListener('change',sync);
 cancel.addEventListener('click',()=>{stop();status.textContent='Calculation cancelled. Previous blueprint preserved.';});
 layer.addEventListener('input',draw);view.addEventListener('change',draw);
 find<HTMLButtonElement>('[data-exp-prev]').addEventListener('click',()=>{layer.value=String(Math.max(0,Number(layer.value)-1));draw();});
 find<HTMLButtonElement>('[data-exp-next]').addEventListener('click',()=>{layer.value=String(Math.min(Number(layer.max),Number(layer.value)+1));draw();});
 textBtn.addEventListener('click',()=>{if(current)download(new Blob([buildText(current)],{type:'text/plain'}),'voxelcurve-'+current.params.shape+'.txt');});
 pngBtn.addEventListener('click',()=>{if(current)canvas.toBlob(blob=>{if(blob)download(blob,'voxelcurve-blueprint.png');},'image/png');});
 find<HTMLButtonElement>('[data-exp-complete]').addEventListener('click',()=>{if(current){completed=validProgress([...completed,Number(layer.value)],current);saveProgress();draw();}});
 find<HTMLButtonElement>('[data-exp-uncomplete]').addEventListener('click',()=>{completed=completed.filter(y=>y!==Number(layer.value));saveProgress();draw();});
 find<HTMLButtonElement>('[data-exp-reset-progress]').addEventListener('click',()=>{if(confirm('Reset progress for this blueprint?')){completed=[];saveProgress();draw();}});
 find<HTMLButtonElement>('[data-exp-share]').addEventListener('click',async()=>{if(!current)return;const url=location.origin+location.pathname+geometryShare(current.params);try{await navigator.clipboard.writeText(url);status.textContent='Blueprint link copied.';}catch{status.textContent=url;}});
 find<HTMLSelectElement>('#exp-export-material').addEventListener('change',draw);
 find<HTMLButtonElement>('[data-exp-print]').addEventListener('click',()=>{if(current){view.value='layer';draw();window.print();}});
 const shared=parseGeometryShare(location.hash);if(shared&&Array.from(shape.options).some(o=>o.value===shared.shape)){shape.value=shared.shape;w.value=String(shared.width);h.value=String(shared.height);d.value=String(shared.depth);thickness.value=String(shared.thickness);style.value=shared.filled?'filled':'hollow';openBase.checked=!!shared.openBottom;}
 mountStructureDownload(root,()=>{if(!current)return undefined;const id=find<HTMLSelectElement>('#exp-export-material').value,p=current.params;return {origin:[0,0,0],size:[p.width,p.height,p.depth],palette:['minecraft:air',id],cells:Uint16Array.from(current.cells),count:current.blockCount,materials:[[id,current.blockCount]]};},status);window.addEventListener('pagehide',stop);generate();
}
