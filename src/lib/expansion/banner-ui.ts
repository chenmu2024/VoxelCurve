import {composeTextureFace,type FaceTextures} from '../../core/expansion/banner-texture-face';
import {DYES,DYE_COLORS,PATTERNS,emptyDesign,validateBanner,recipe,javaCommand,templateFor,mirrorDesign,editorFace,editorFaceRect,type BannerDesignV1,type Dye,type Pattern} from '../../core/expansion/banner-v1';
export function mountBanner(root:HTMLElement){
 const q=<T extends Element>(s:string)=>{const el=root.querySelector<T>(s);if(!el)throw new Error('Missing banner control '+s);return el;};
 const shield=root.dataset.shield==='true',key='vc:exp:v1:'+ (shield?'shield':'banner');
 const mode=q<HTMLSelectElement>('[data-mode]'),base=q<HTMLSelectElement>('[data-base]'),pattern=q<HTMLSelectElement>('[data-pattern]'),dye=q<HTMLSelectElement>('[data-dye]'),status=q<HTMLElement>('[data-status]'),canvas=q<HTMLCanvasElement>('[data-preview]');
 const edition=q<HTMLSelectElement>('[data-edition]'),version=q<HTMLSelectElement>('[data-game-version]');
 let design=emptyDesign(),past:BannerDesignV1[]=[],future:BannerDesignV1[]=[];
 let localTextures:FaceTextures|null=null,textureVersion='',textureTicket=0,loadingTextures=false;
 const textureInput=q<HTMLInputElement>('[data-local-textures]'),textureStatus=q<HTMLElement>('[data-texture-status]'),textureClear=q<HTMLButtonElement>('[data-texture-clear]');
 const activeTextures=()=>design.edition==='java'&&textureVersion===design.gameVersion?localTextures:null;
 function drawFace(target:HTMLCanvasElement,d:BannerDesignV1){const local=activeTextures();if(local){const face=composeTextureFace(d,local);target.width=face.width;target.height=face.height;const ctx=target.getContext('2d');if(ctx){const image=ctx.createImageData(face.width,face.height);image.data.set(face.rgba);ctx.putImageData(image,0,0);}return {width:face.width,height:face.height,unrendered:[] as Pattern[]};}const face=editorFace(d,shield);target.width=face.width;target.height=face.height;const ctx=target.getContext('2d');if(ctx)for(let i=0;i<face.pixels.length;i++){ctx.fillStyle=DYE_COLORS[DYES[face.pixels[i]]];ctx.fillRect(i%face.width,Math.floor(i/face.width),1,1);}return face;}
 const faceCanvas=document.createElement('canvas');
 const picker=q<HTMLDetailsElement>('[data-pattern-picker]'),tiles=q<HTMLElement>('[data-pattern-options]');
 const patternTiles=new Map<Pattern,{button:HTMLButtonElement;canvas:HTMLCanvasElement;label:HTMLElement}>();
 for(const p of PATTERNS){const button=document.createElement('button'),preview=document.createElement('canvas'),label=document.createElement('span');button.type='button';button.dataset.patternTile=p;button.setAttribute('aria-label',p.replaceAll('_',' '));button.setAttribute('aria-pressed','false');preview.width=shield?12:20;preview.height=shield?22:40;preview.setAttribute('aria-hidden','true');label.textContent=p.replaceAll('_',' ');button.append(preview,label);button.addEventListener('click',()=>{pattern.value=p;updatePickerSelection();});tiles.append(button);patternTiles.set(p,{button,canvas:preview,label});}
 function updatePickerSelection(){for(const [p,t] of patternTiles)t.button.setAttribute('aria-pressed',String(p===pattern.value));}
 function renderPicker(){updatePickerSelection();if(!picker.open)return;const full=design.layers.length>=(design.mode==='survival'?6:16);for(const [p,t] of patternTiles){t.button.disabled=full;const template=templateFor(p,design.edition,design.gameVersion);t.label.textContent=p.replaceAll('_',' ')+(template?' *':'');t.button.title=template??'Standard pattern';const next=full?design:{...design,layers:[...design.layers,{pattern:p,dye:dye.value as Dye}]};drawFace(t.canvas,next);}}
 picker.addEventListener('toggle',renderPicker);pattern.addEventListener('change',updatePickerSelection);dye.addEventListener('change',renderPicker);
 const snapshot=(d:BannerDesignV1)=>validateBanner(d);
 function save(){try{localStorage.setItem(key,JSON.stringify(design));return true;}catch{return false;}}
 try{const stored=localStorage.getItem(key);if(stored)design=validateBanner(JSON.parse(stored));}catch{status.textContent='Invalid or unavailable saved design; blank design opened.';}
 if(location.hash.startsWith('#bn1-')){try{const raw=decodeURIComponent(location.hash.slice(5));if(raw.length>65536)throw new Error('Shared design exceeds 64 KB');design=validateBanner(JSON.parse(raw));if(save()){history.replaceState(history.state,'',location.pathname+location.search);status.textContent='Shared design opened and saved.';}else status.textContent='Shared design opened; browser storage unavailable. Export a JSON backup.';}catch{status.textContent='Invalid shared design; previous saved design retained.';}}
 function apply(next:BannerDesignV1){try{const valid=snapshot(next);past.push(snapshot(design));if(past.length>100)past.shift();future=[];design=valid;const saved=save();if(saved&&location.hash.startsWith('#bn1-'))history.replaceState(history.state,'',location.pathname+location.search);render();status.textContent=saved?'Design updated.':'Design updated; browser storage unavailable. Export a JSON backup.';}catch(e){status.textContent=e instanceof Error?e.message:'Invalid design';render();}}
 function changeLayer(i:number,change:Partial<BannerDesignV1['layers'][number]>){apply({...design,layers:design.layers.map((l,j)=>i===j?{...l,...change}:l)});}
 function select(values:readonly string[],current:string,label:string,onChange:(s:string)=>void){const el=document.createElement('select');el.setAttribute('aria-label',label);for(const v of values){const o=document.createElement('option');o.value=v;o.textContent=v.replaceAll('_',' ');el.append(o);}el.value=current;el.addEventListener('change',()=>onChange(el.value));return el;}
 function button(label:string,enabled:boolean,fn:()=>void){const b=document.createElement('button');b.type='button';b.className='btn';b.textContent=label;b.disabled=!enabled;b.addEventListener('click',fn);return b;}
 function render(){
  edition.value=design.edition;for(const opt of Array.from(version.options)){opt.disabled=design.edition==='java'?opt.value==='1.21.0':opt.value!=='1.21.0';opt.hidden=opt.disabled;}version.value=design.gameVersion;version.disabled=design.edition==='bedrock';q<HTMLElement>('[data-command-title]').textContent=design.edition==='java'?'Java command · '+design.gameVersion:'Bedrock · loom recipe only';q<HTMLElement>('[data-version-evidence]').textContent=design.edition==='java'?'Java '+design.gameVersion+' item parameters verified on a vanilla server (1,440 test cases). Commands require permission.':'Bedrock 1.21.0 recipe reference only; actual Bedrock game verification not performed.';mode.value=design.mode;mode.disabled=design.edition==='bedrock';base.value=design.base;for(const opt of Array.from(pattern.options)){const p=opt.value as Pattern;opt.textContent=p.replaceAll('_',' ')+(templateFor(p,design.edition,design.gameVersion)?' · template':'');}q<HTMLElement>('[data-count]').textContent=design.layers.length+' / '+(design.mode==='survival'?6:16)+' layers';
  q<HTMLButtonElement>('[data-add]').disabled=design.layers.length>=(design.mode==='survival'?6:16);
  q<HTMLButtonElement>('[data-undo]').disabled=!past.length;q<HTMLButtonElement>('[data-redo]').disabled=!future.length;
  const {unrendered,width,height}=drawFace(faceCanvas,design),ctx=canvas.getContext('2d');
  const local=activeTextures();textureInput.disabled=design.edition!=='java'||loadingTextures;textureClear.disabled=!localTextures&&!loadingTextures;q<HTMLButtonElement>('[data-png]').disabled=!!local;canvas.dataset.previewMode=local?'local-texture':'schematic';if(!loadingTextures&&localTextures)textureStatus.textContent=local?'Local texture preview · '+textureVersion+' · session only.':'Loaded for '+textureVersion+'; schematic shown for the selected version.';
  const rect=editorFaceRect(width,height,canvas.width,canvas.height);
  if(ctx){ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#d4d4d4';ctx.fillRect(5,5,canvas.width-10,canvas.height-10);
   if(shield){ctx.fillStyle='#70563e';ctx.fillRect(rect.x-7,rect.y-7,rect.width+14,rect.height+14);}
   ctx.imageSmoothingEnabled=false;ctx.drawImage(faceCanvas,rect.x,rect.y,rect.width,rect.height);
  }
  canvas.dataset.faceSize=width+'x'+height;canvas.dataset.faceRect=[rect.x,rect.y,rect.scale].join(',');
  q<HTMLElement>('[data-preview-note]').textContent=local?'Local texture face · '+width+' × '+height+' · flat dye/alpha composition, not exact client lighting or model rendering. PNG export disabled in texture mode.':(shield?'12 × 22 shield face':'20 × 40 banner face')+' · Original schematic, not exact game texture.'+(unrendered.length?' Preview omits: '+unrendered.join(', ')+'. Recipe and command include these layers.':'')+' Pattern masks are simplified original approximations; actual game texture details can differ.';
  const list=q<HTMLElement>('[data-layers]');list.replaceChildren();
  design.layers.forEach((l,i)=>{const box=document.createElement('div');box.className='bn-layer';const title=document.createElement('strong');title.textContent='Layer '+(i+1);const row=document.createElement('div');row.className='bn-row';
   const move=(delta:number)=>{const layers=[...design.layers];[layers[i],layers[i+delta]]=[layers[i+delta],layers[i]];apply({...design,layers});};
   row.append(button('↑',i>0,()=>move(-1)),button('↓',i<design.layers.length-1,()=>move(1)),button('Remove',true,()=>apply({...design,layers:design.layers.filter((_,j)=>j!==i)})));
   box.append(title,select(PATTERNS,l.pattern,'Pattern layer '+(i+1),v=>changeLayer(i,{pattern:v as Pattern})),select(DYES,l.dye,'Dye layer '+(i+1),v=>changeLayer(i,{dye:v as Dye})),row);list.append(box);
  });
  if(!design.layers.length)list.textContent='No pattern layers yet.';
  const rec=recipe(design,shield),out=q<HTMLElement>('[data-recipe]');out.replaceChildren();
  const line=(s:string)=>{const p=document.createElement('p');p.className='bn-recipe';p.textContent=s;out.append(p);};
  if(!rec)line('Command-only design: more than six layers cannot be created in a survival loom.');
  else{line('Craft base: 6 '+design.base.replaceAll('_',' ')+' wool + 1 stick.');for(const s of rec.steps)line(s.index+'. '+s.pattern.replaceAll('_',' ')+' · '+s.dye.replaceAll('_',' ')+' dye'+(s.template?' · '+s.template.replace('minecraft:',''):''));
   if(rec.templates.length)line('Reusable templates: '+rec.templates.join(', '));
   line('Materials: '+Object.entries(rec.items).map(([k,v])=>v+' × '+k.replaceAll('_',' ')).join('; '));
   if(shield){line('Combine the finished banner with one undecorated shield in a crafting grid.');line('Craft the plain shield if needed: 6 wooden planks + 1 iron ingot (instead of the ready-made shield above).');}
  }
  q<HTMLTextAreaElement>('[data-command]').value=design.edition==='java'?javaCommand(design,shield):'Bedrock: follow the loom recipe above. Java component commands are incompatible.';q<HTMLButtonElement>('[data-copy]').disabled=design.edition==='bedrock';q<HTMLAnchorElement>('[data-counterpart]').href=(shield?'/minecraft-banner-maker':'/minecraft-shield-maker')+'#bn1-'+encodeURIComponent(JSON.stringify(design));renderPicker();
 }
 const on=(s:string,fn:()=>void)=>q<HTMLButtonElement>(s).addEventListener('click',fn);
 edition.addEventListener('change',()=>{const e=edition.value as BannerDesignV1['edition'];apply({...design,edition:e,gameVersion:e==='java'?'1.21.1':'1.21.0',mode:e==='bedrock'?'survival':design.mode});});
 version.addEventListener('change',()=>apply({...design,gameVersion:version.value as BannerDesignV1['gameVersion']}));
 mode.addEventListener('change',()=>apply({...design,mode:mode.value as BannerDesignV1['mode']}));
 base.addEventListener('change',()=>apply({...design,base:base.value as Dye}));
 for(const btn of root.querySelectorAll<HTMLButtonElement>('[data-shield-preset]'))btn.addEventListener('click',()=>{try{const preset=validateBanner(JSON.parse(btn.dataset.presetDesign??''));apply({...preset,edition:design.edition,gameVersion:design.gameVersion,mode:design.mode});}catch{status.textContent='Invalid shield preset; current design retained.';}});
 on('[data-add]',()=>apply({...design,layers:[...design.layers,{pattern:pattern.value as Pattern,dye:dye.value as Dye}]}));
 on('[data-undo]',()=>{const previous=past.pop();if(previous){future.push(snapshot(design));design=previous;save();render();}});
 on('[data-redo]',()=>{const next=future.pop();if(next){past.push(snapshot(design));design=next;save();render();}});
 on('[data-reset]',()=>{if(confirm('Reset the current design?'))apply({...emptyDesign(),edition:design.edition,gameVersion:design.gameVersion});});
 on('[data-mirror]',()=>{try{apply(mirrorDesign(design));}catch(e){status.textContent=e instanceof Error?e.message:'Cannot mirror this design';}});
 function download(blob:Blob,name:string){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 async function copy(s:string){try{await navigator.clipboard.writeText(s);status.textContent='Copied.';}catch{status.textContent='Clipboard unavailable. Select and copy the command manually.';}}
 on('[data-copy]',()=>{if(design.edition==='java')void copy(javaCommand(design,shield));});
 on('[data-share]',()=>void copy(location.origin+location.pathname+'#bn1-'+encodeURIComponent(JSON.stringify(design))));
 on('[data-json]',()=>download(new Blob([JSON.stringify(design,null,2)],{type:'application/json'}),'voxelcurve-banner.json'));
 on('[data-png]',()=>{if(activeTextures()){status.textContent='Clear local textures to export the original schematic PNG.';return;}if(editorFace(design,shield).unrendered.length){status.textContent='Remove unrendered patterns before exporting the schematic PNG.';return;}canvas.toBlob(b=>{if(b)download(b,'voxelcurve-'+(shield?'shield':'banner')+'.png');},'image/png');});
 q<HTMLInputElement>('[data-import]').addEventListener('change',async e=>{const input=e.currentTarget as HTMLInputElement,file=input.files?.[0];try{if(file){if(file.size>65536)throw new Error('Design JSON exceeds 64 KB');apply(validateBanner(JSON.parse(await file.text())));}}catch(err){status.textContent=err instanceof Error?err.message:'Import failed';}finally{input.value='';}});
 textureInput.addEventListener('change',async()=>{const files=Array.from(textureInput.files??[]);textureInput.value='';if(!files.length||design.edition!=='java')return;const ticket=++textureTicket,selectedVersion=design.gameVersion;loadingTextures=true;textureStatus.textContent='Checking local PNG files…';render();try{const {loadLocalTextures}=await import('./banner-texture-local');const result=await loadLocalTextures(files,shield);if(ticket!==textureTicket)return;localTextures=result;textureVersion=selectedVersion;loadingTextures=false;render();}catch(e){if(ticket!==textureTicket)return;loadingTextures=false;render();textureStatus.textContent=(e instanceof Error?e.message:'Invalid texture selection')+' · previous preview retained.';}});
 textureClear.addEventListener('click',()=>{textureTicket++;loadingTextures=false;localTextures=null;textureVersion='';textureStatus.textContent='Original schematic active.';render();});
 render();
}
