import {DYES,DYE_COLORS,PREVIEW_PATTERNS,emptyDesign,mask,schematic,type Dye,type Layer,type BannerDesignV1} from './banner-v1';
export const FIT_WIDTH=12,FIT_HEIGHT=20;
const N=FIT_WIDTH*FIT_HEIGHT;
const rgb=DYES.map(d=>{const h=DYE_COLORS[d];return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16));});
const masks=PREVIEW_PATTERNS.map(pattern=>({pattern,indices:Array.from({length:N},(_,i)=>i).filter(i=>mask(pattern,(i%FIT_WIDTH+.5)/FIT_WIDTH,(Math.floor(i/FIT_WIDTH)+.5)/FIT_HEIGHT))}));
type State={base:Dye;layers:Layer[];pixels:Uint8Array;error:number;score:number};
export type FitResult={design:BannerDesignV1;error:number;similarity:number};
export function fitBanner(target:Uint8ClampedArray,options:{maxLayers?:number;beam?:number;colors?:readonly Dye[];penalty?:number}={}):FitResult{
 if(target.length!==N*4)throw new Error('Invalid target raster');
 const maxLayers=options.maxLayers??6,beam=options.beam??12,colors=options.colors??DYES,penalty=options.penalty??.0005;
 if(!Number.isInteger(maxLayers)||maxLayers<0||maxLayers>6||!Number.isInteger(beam)||beam<1||beam>16||!colors.length||colors.some(c=>!DYES.includes(c))||!Number.isFinite(penalty)||penalty<0||penalty>.1)throw new Error('Invalid fitting options');
 const ids=[...new Set(colors.map(c=>DYES.indexOf(c)))];
 const costs=rgb.map(c=>Float64Array.from({length:N},(_,i)=>{const a=target[i*4+3]/255;return c.reduce((sum,v,j)=>sum+(v-(target[i*4+j]*a+255*(1-a)))**2,0)/(3*255**2*N);}));
 let states:State[]=ids.map(id=>{const error=costs[id].reduce((a,b)=>a+b,0);return {base:DYES[id],layers:[],pixels:new Uint8Array(N).fill(id),error,score:error};}).sort((a,b)=>a.score-b.score).slice(0,beam);
 let best=states[0];
 for(let depth=1;depth<=maxLayers;depth++){
  if(best.error<1e-10)break;
  const candidates:{parent:State;mi:number;id:number;error:number;score:number}[]=[];
  for(const parent of states)for(let mi=0;mi<masks.length;mi++)for(const id of ids){
   let error=parent.error,changed=false;
   for(const i of masks[mi].indices){const old=parent.pixels[i];if(old!==id){error+=costs[id][i]-costs[old][i];changed=true;}}
   if(changed)candidates.push({parent,mi,id,error:Math.max(0,error),score:Math.max(0,error)+depth*penalty});
  }
  candidates.sort((a,b)=>a.score-b.score);
  const next:State[]=[],seen=new Set<string>();
  for(const c of candidates){
   const pixels=c.parent.pixels.slice();for(const i of masks[c.mi].indices)pixels[i]=c.id;
   const key=pixels.join(',');if(seen.has(key))continue;seen.add(key);
   const state={base:c.parent.base,layers:[...c.parent.layers,{pattern:masks[c.mi].pattern,dye:DYES[c.id]}],pixels,error:c.error,score:c.score};
   next.push(state);if(state.score<best.score)best=state;if(next.length>=beam)break;
  }
  if(!next.length)break;states=next;
 }
 const design={...emptyDesign(),base:best.base,layers:best.layers};
 // Recalculate from the actual renderer, not the search accumulator.
 const p=schematic(design,FIT_WIDTH,FIT_HEIGHT).pixels;
 const error=p.reduce((sum,id,i)=>sum+costs[id][i],0);
 return {design,error,similarity:Math.max(0,1-Math.sqrt(error))};
}
