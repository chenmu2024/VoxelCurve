import {it,expect} from 'vitest';
import {generateGlyphs,GLYPH_MIN_OVERLAP,glyphAvailable,hasSeparatedDot} from '../src/data/expansion/banner-glyphs';
import {recipe,schematic,DYES} from '../src/core/expansion/banner-v1';
import {FIT_WIDTH,FIT_HEIGHT} from '../src/core/expansion/banner-fit-v1';
it('reports actual glyph quality and only accepts candidates meeting the measured threshold',()=>{
 const glyphs=generateGlyphs();expect(glyphs.length).toBe(38);const accepted=glyphs.filter(g=>g.available);
 for(const g of glyphs){expect(recipe(g.design)).not.toBeNull();expect(g.design.layers.length).toBeLessThanOrEqual(6);const rows=g.target.split('/'),pixels=schematic(g.design,FIT_WIDTH,FIT_HEIGHT).pixels;let intersection=0,union=0;pixels.forEach((p,i)=>{const desired=rows[Math.floor(Math.floor(i/FIT_WIDTH)*7/FIT_HEIGHT)][Math.floor((i%FIT_WIDTH)*5/FIT_WIDTH)]==='1',actual=DYES[p]==='black';if(actual||desired)union++;if(actual&&desired)intersection++;});expect(g.match).toBeCloseTo(union?intersection/union:0,10);expect(g.available).toBe(glyphAvailable(g.char,g.design,g.match));}
 console.log('V11.1 glyph quality:',accepted.length+'/'+glyphs.length,glyphs.map(g=>g.char+':'+Math.round(g.match*100)).join(' '));expect(accepted.length).toBeGreaterThanOrEqual(29);
},30000);

it('retains the threshold and verifies independently searched candidates against unchanged targets',()=>{const glyphs=generateGlyphs();for(const char of ['Q','R','V','Y','5','J','P','9']){const g=glyphs.find(g=>g.char===char)!;expect(g.match,char).toBeGreaterThanOrEqual(GLYPH_MIN_OVERLAP);expect(g.available).toBe(true);}expect(GLYPH_MIN_OVERLAP).toBe(.65);},30000);

it('punctuation requires a separated dot and six layers or fewer',()=>{const glyphs=generateGlyphs(),ex=glyphs.find(g=>g.char==='!')!,question=glyphs.find(g=>g.char==='?')!;expect(ex.available).toBe(true);expect(ex.match).toBeGreaterThanOrEqual(.65);expect(hasSeparatedDot(ex.design)).toBe(true);expect(ex.design.layers.length).toBeLessThanOrEqual(6);expect(question.available).toBe(glyphAvailable('?',question.design,question.match));expect(glyphAvailable('!',{...ex.design,base:'white',layers:[{pattern:'stripe_center',dye:'black'}]},.85)).toBe(false);},30000);
