import {describe,it,expect} from 'vitest';
import {emptyDesign,validateBanner,recipe,javaCommand,mirrorDesign,schematic,PATTERNS,DYES,type Layer} from '../src/core/expansion/banner-v1';
import {presets} from '../src/data/expansion/banner-designs';
describe('Java 1.21.1 banner rules',()=>{
 const layers:Layer[]=Array.from({length:7},()=>({pattern:'stripe_bottom',dye:'red'}));
 it('has 16 dyes and 42 registered patterns',()=>{expect(DYES).toHaveLength(16);expect(PATTERNS).toHaveLength(42);expect(new Set(PATTERNS).size).toBe(42);});
 it('enforces survival and editor limits',()=>{expect(()=>validateBanner({...emptyDesign(),layers})).toThrow();expect(recipe({...emptyDesign(),mode:'command',layers})).toBeNull();expect(()=>validateBanner({...emptyDesign(),mode:'command',layers:Array.from({length:17},()=>layers[0])})).toThrow();});
 it('counts dye per layer and reusable templates once',()=>{const d={...emptyDesign(),layers:[{pattern:'flow',dye:'red'},{pattern:'flow',dye:'red'}] as Layer[]};const r=recipe(d,true);expect(r?.items.red_dye).toBe(2);expect(r?.items.white_wool).toBe(6);expect(r?.items.shield).toBe(1);expect(r?.templates).toEqual(['minecraft:flow_banner_pattern']);});
 it('uses components in Java commands',()=>{const d={...emptyDesign(),layers:layers.slice(0,1)};expect(javaCommand(d)).toBe('/give @s minecraft:white_banner[minecraft:banner_patterns=[{pattern:"minecraft:stripe_bottom",color:"red"}]] 1');expect(javaCommand(d,true)).toContain('minecraft:base_color="white"');});
 it('mirror is reversible and rejects unknown symmetry',()=>{const d={...emptyDesign(),layers:[{pattern:'stripe_left',dye:'black'}] as Layer[]};expect(mirrorDesign(mirrorDesign(d))).toEqual(d);expect(()=>mirrorDesign({...d,layers:[{pattern:'flow',dye:'black'}]})).toThrow();});
 it('reports unsupported preview masks, never hides the layer in recipe',()=>{const d={...emptyDesign(),layers:[{pattern:'skull',dye:'black'}] as Layer[]};expect(schematic(d).unrendered).toEqual(['skull']);expect(recipe(d)?.steps).toHaveLength(1);});
 it('all library variants obey survival rules',()=>{expect(presets).toHaveLength(40);expect(new Set(presets.map(p=>p.id)).size).toBe(40);for(const p of presets){expect(recipe(p.design)).not.toBeNull();expect(schematic(p.design).unrendered).toEqual([]);}});
});
