import {DYES,DYE_COLORS,schematic,recipe,validateBanner,type Dye,type BannerDesignV1} from '../../core/expansion/banner-v1';
import type {Glyph} from '../../data/expansion/banner-glyphs';
export function mountLetters(root:HTMLElement){
 const glyphs=JSON.parse(root.dataset.glyphs??'[]') as Glyph[];
 const q=<T extends Element>(s:string)=>root.querySelector<T>(s)!;
 const text=q<HTMLInputElement>('#letter-text'),fg=q<HTMLSelectElement>('#letter-fg'),bg=q<HTMLSelectElement>('#letter-bg'),result=q<HTMLElement>('[data-letter-result]'),status=q<HTMLElement>('[data-letter-status]'),total=q<HTMLElement>('[data-letter-materials]'),exportBtn=q<HTMLButtonElement>('[data-letter-export]'),printBtn=q<HTMLButtonElement>('[data-letter-print]');
 let word:{char:string;design:BannerDesignV1}[]=[];
 const recolor=(d:BannerDesignV1)=>{const color=(v:Dye)=>(v==='black'?fg.value:bg.value) as Dye;return validateBanner({...d,base:color(d.base),layers:d.layers.map(l=>({...l,dye:color(l.dye)}))});};
 const url=(d:BannerDesignV1)=>'/minecraft-banner-maker#bn1-'+encodeURIComponent(JSON.stringify(d));
 function render(){
  result.replaceChildren();word=[];total.textContent='';exportBtn.disabled=true;printBtn.disabled=true;
  const value=text.value.toUpperCase();
  if(/[^A-Z0-9!? ]/.test(value)){status.textContent='Use only A–Z, 0–9, !, ? and spaces.';return;}
  if(fg.value===bg.value){status.textContent='Choose different foreground and background dyes.';return;}
  for(const g of glyphs){const card=q<HTMLElement>('[data-glyph="'+g.char+'"]'),d=recolor(g.design);
   card.querySelector('[data-glyph-color="black"]')?.setAttribute('fill',DYE_COLORS[fg.value as Dye]);card.querySelector('[data-glyph-color="white"]')?.setAttribute('fill',DYE_COLORS[bg.value as Dye]);
   if(!g.available)continue;
   card.querySelector<HTMLAnchorElement>('a')!.href=url(d);
   const list=card.querySelector('ol')!;list.replaceChildren();for(const l of d.layers){const li=document.createElement('li');li.textContent=l.dye+' '+l.pattern.replaceAll('_',' ');list.append(li);}
  }
  const items:Record<string,number>={},low=new Set<string>();
  for(const char of value){
   if(char===' '){const space=document.createElement('span');space.style.width='20px';result.append(space);continue;}
   const glyph=glyphs.find(g=>g.char===char);if(!glyph)continue;
   if(!glyph.available){low.add(char);const missing=document.createElement('span');missing.className='letter-unavailable';missing.textContent=char+' — unavailable';result.append(missing);continue;}
   const design=recolor(glyph.design);word.push({char,design});
   const a=document.createElement('a');a.href=url(design);a.setAttribute('aria-label','Edit '+char);const canvas=document.createElement('canvas');canvas.width=12;canvas.height=20;const ctx=canvas.getContext('2d'),pixels=schematic(design,12,20).pixels;
   if(ctx)pixels.forEach((v,i)=>{ctx.fillStyle=DYE_COLORS[DYES[v]];ctx.fillRect(i%12,Math.floor(i/12),1,1);});
   a.append(canvas,document.createTextNode(char));result.append(a);for(const [k,v] of Object.entries(recipe(design)?.items??{}))items[k]=(items[k]??0)+v;
  }
  status.textContent=word.length+' supported banners'+(low.size?' · Unavailable characters: '+[...low].join(', ')+'. Full word export is disabled.':'.');
  total.textContent=(low.size?'Supported characters only: ':'')+Object.entries(items).map(([k,v])=>v+' × '+k.replaceAll('_',' ')).join(' · ');exportBtn.disabled=!word.length||low.size>0;printBtn.disabled=exportBtn.disabled;
 }
 for(const el of [text,fg,bg])el.addEventListener('input',render);
 printBtn.addEventListener('click',()=>{if(!printBtn.disabled)window.print();});
 exportBtn.addEventListener('click',()=>{if(exportBtn.disabled)return;const blob=new Blob([JSON.stringify({schemaVersion:1,text:text.value.toUpperCase(),banners:word},null,2)],{type:'application/json'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='voxelcurve-banner-word.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);});
 render();
}
