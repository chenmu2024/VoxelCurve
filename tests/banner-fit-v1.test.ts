import {describe,it,expect} from 'vitest';
import {fitBanner,FIT_WIDTH,FIT_HEIGHT} from '../src/core/expansion/banner-fit-v1';
import {DYES,DYE_COLORS,schematic,emptyDesign,recipe,validateBanner} from '../src/core/expansion/banner-v1';
import {generateGlyphs,recolorGlyph} from '../src/data/expansion/banner-glyphs';
function target(pixels:Uint8Array){return Uint8ClampedArray.from(Array.from(pixels,id=>{const h=DYE_COLORS[DYES[id]];return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).concat(255);}).flat());}
describe('banner fitting',()=>{
 it('finds exact base without extra layers',()=>{const p=schematic({...emptyDesign(),base:'red'},FIT_WIDTH,FIT_HEIGHT).pixels;const r=fitBanner(target(p));expect(r.design.base).toBe('red');expect(r.design.layers).toEqual([]);expect(r.error).toBe(0);});
 it('finds an exact single-pattern target deterministically',()=>{const p=schematic({...emptyDesign(),base:'white',layers:[{pattern:'stripe_left',dye:'black'}]},FIT_WIDTH,FIT_HEIGHT).pixels;const input=target(p);const a=fitBanner(input,{maxLayers:1});expect(a.error).toBe(0);expect(a.design.layers.length).toBe(1);expect(a).toEqual(fitBanner(input,{maxLayers:1}));});
 it('rejects invalid targets and limits',()=>{expect(()=>fitBanner(new Uint8ClampedArray(5))).toThrow();expect(()=>fitBanner(new Uint8ClampedArray(FIT_WIDTH*FIT_HEIGHT*4),{maxLayers:7})).toThrow();});
 it('all 38 generated glyph candidates use legal survival recipes',()=>{const glyphs=generateGlyphs();expect(glyphs).toHaveLength(38);expect(new Set(glyphs.map(g=>g.char)).size).toBe(38);expect(glyphs.map(g=>g.char).join('')).toBe('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?');for(const g of glyphs){expect(recipe(g.design)).not.toBeNull();expect(g.match).toBeGreaterThanOrEqual(0);expect(g.match).toBeLessThanOrEqual(1);expect(validateBanner(recolorGlyph(g.design,'red','blue')).layers.length).toBe(g.design.layers.length);}},30000);
});
