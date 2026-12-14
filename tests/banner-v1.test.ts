import {describe,it,expect} from 'vitest';
import {emptyDesign,validateBanner,recipe,javaCommand,mirrorDesign,schematic,editorFace,editorFaceRect,PATTERNS,DYES,type Layer} from '../src/core/expansion/banner-v1';
import {presets,uniqueMotifCount} from '../src/data/expansion/banner-designs';
describe('Java 1.21.1 banner rules',()=>{
 const layers:Layer[]=Array.from({length:7},()=>({pattern:'stripe_bottom',dye:'red'}));
 it('has 16 dyes and 42 registered patterns',()=>{expect(DYES).toHaveLength(16);expect(PATTERNS).toHaveLength(42);expect(new Set(PATTERNS).size).toBe(42);});
 it('enforces survival and editor limits',()=>{expect(()=>validateBanner({...emptyDesign(),layers})).toThrow();expect(recipe({...emptyDesign(),mode:'command',layers})).toBeNull();expect(()=>validateBanner({...emptyDesign(),mode:'command',layers:Array.from({length:17},()=>layers[0])})).toThrow();});
 it('counts dye per layer and reusable templates once',()=>{const d={...emptyDesign(),layers:[{pattern:'flow',dye:'red'},{pattern:'flow',dye:'red'}] as Layer[]};const r=recipe(d,true);expect(r?.items.red_dye).toBe(2);expect(r?.items.white_wool).toBe(6);expect(r?.items.shield).toBe(1);expect(r?.templates).toEqual(['minecraft:flow_banner_pattern']);});
 it('uses components in Java commands',()=>{const d={...emptyDesign(),layers:layers.slice(0,1)};expect(javaCommand(d)).toBe('/give @s minecraft:white_banner[minecraft:banner_patterns=[{pattern:"minecraft:stripe_bottom",color:"red"}]] 1');expect(javaCommand(d,true)).toContain('minecraft:base_color="white"');});
 it('mirror is reversible and rejects unknown symmetry',()=>{const d={...emptyDesign(),layers:[{pattern:'stripe_left',dye:'black'}] as Layer[]};expect(mirrorDesign(mirrorDesign(d))).toEqual(d);expect(()=>mirrorDesign({...d,layers:[{pattern:'flow',dye:'black'}]})).toThrow();});
 it('all 42 schematic masks draw both colors',()=>{for(const pattern of PATTERNS){const d={...emptyDesign(),layers:[{pattern,dye:'black'}] as Layer[]};const result=schematic(d);expect(result.unrendered).toEqual([]);expect(new Set(result.pixels).size,pattern).toBe(2);expect(recipe(d)?.steps).toHaveLength(1);}});
 it('Bedrock uses different template requirements and no Java commands',()=>{const d=validateBanner({...emptyDesign(),edition:'bedrock',gameVersion:'1.21.0',layers:[{pattern:'bricks',dye:'red'},{pattern:'curly_border',dye:'red'}]});expect(recipe(d,true)?.templates).toEqual(['Field Masoned Banner Pattern','Bordure Indented Banner Pattern']);expect(recipe({...d,edition:'java',gameVersion:'1.21.1'})?.templates).toEqual([]);expect(()=>javaCommand(d)).toThrow();expect(()=>validateBanner({...d,mode:'command'})).toThrow();expect(()=>validateBanner({...d,layers})).toThrow();});
 it('all library variants obey survival rules',()=>{expect(presets.length).toBeGreaterThanOrEqual(100);expect(uniqueMotifCount).toBeGreaterThanOrEqual(75);expect(new Set(presets.map(p=>p.id)).size).toBe(presets.length);for(const p of presets){expect(recipe(p.design)).not.toBeNull();expect(schematic(p.design).unrendered).toEqual([]);}});
});

it('new schematic mirror rules are exact for stripe, gradient and diagonal masks',()=>{
 for(const pattern of ['small_stripes','gradient','gradient_up','diagonal_left','diagonal_right','diagonal_up_left','diagonal_up_right'] as const){
  const d={...emptyDesign(),layers:[{pattern,dye:'black'}] as Layer[]};expect(mirrorDesign(mirrorDesign(d))).toEqual(d);
  for(const [w,h] of [[24,40],[12,20],[25,41]]){const src=schematic(d,w,h).pixels,dst=schematic(mirrorDesign(d),w,h).pixels;for(let y=0;y<h;y++)for(let x=0;x<w;x++)expect(dst[y*w+x],pattern+' '+x+','+y).toBe(src[y*w+w-1-x]);}
 }
});

import {FLAG_PRESETS} from '../src/data/expansion/banner-flags-v1';
it('national tricolors match all schematic pixels in declared stripe order',()=>{expect(FLAG_PRESETS).toHaveLength(8);for(const p of FLAG_PRESETS){expect(recipe(p.design)?.steps).toHaveLength(2);const {pixels}=schematic(p.design,30,60);for(let y=0;y<60;y++)for(let x=0;x<30;x++){const band=p.axis==='horizontal'?Math.floor(y/20):Math.floor(x/10);expect(pixels[x+y*30],p.id).toBe(DYES.indexOf(p.bands[band]));}expect(presets.some(v=>v.id===p.id)).toBe(true);}});


it('editor face proportions and square-pixel geometry are consistent for all 42 overlays',()=>{
 for(const shield of [false,true]){const [width,height]=shield?[12,22]:[20,40];for(const pattern of PATTERNS){const face=editorFace({...emptyDesign(),layers:[{pattern,dye:'black'}]},shield);expect([face.width,face.height]).toEqual([width,height]);expect(face.pixels).toHaveLength(width*height);expect(face.unrendered).toEqual([]);expect(new Set(face.pixels).size,pattern).toBe(2);}
 const rect=editorFaceRect(width,height);expect(rect.width/width).toBe(rect.height/height);expect(rect.x).toBeGreaterThanOrEqual(20);expect(rect.y).toBeGreaterThanOrEqual(20);expect(rect.x+rect.width).toBeLessThanOrEqual(280);expect(rect.y+rect.height).toBeLessThanOrEqual(480);
 const {pixels}=editorFace({...emptyDesign(),layers:[{pattern:'border',dye:'red'}]},shield);for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(!x||x===width-1||!y||y===height-1)expect(pixels[x+y*width]).toBe(DYES.indexOf('red'));expect(pixels[Math.floor(width/2)+Math.floor(height/2)*width]).toBe(DYES.indexOf('white'));
 }
});
