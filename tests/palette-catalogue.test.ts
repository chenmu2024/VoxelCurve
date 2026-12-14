import {describe,it,expect} from 'vitest';
import {BLOCKS,eligibleBlocks,hexToRGB} from '../src/data/expansion/blocks-v1';
import {PALETTES} from '../src/data/expansion/palettes-v1';
import {extractPalette} from '../src/core/expansion/image-palette-v1';
import {nearestBlock,gradient} from '../src/core/expansion/palette-v1';
describe('curated Java building palette',()=>{
 it('contains unique, versioned valid records',()=>{expect(BLOCKS.length).toBeGreaterThanOrEqual(100);expect(new Set(BLOCKS.map(b=>b.id)).size).toBe(BLOCKS.length);for(const b of BLOCKS){expect(b.version).toBe('1.21.1');expect(b.rgb).toEqual(hexToRGB(b.hex));}});
 it('contains 64 material combinations, including all original 24',()=>{expect(PALETTES).toHaveLength(64);expect(new Set(PALETTES.map(p=>p.id)).size).toBe(64);for(const theme of ['medieval','modern','coastal','desert','nature','fantasy'])for(let i=1;i<=4;i++)expect(PALETTES.some(p=>p.id===theme+'-'+i)).toBe(true);for(const p of PALETTES)expect(p.blocks.every(b=>BLOCKS.includes(b))).toBe(true);});
 it('matches within family and creates distinct gradient',()=>{const c=eligibleBlocks('concrete');expect(nearestBlock(hexToRGB('#e06101'),c).id).toBe('minecraft:orange_concrete');expect(new Set(gradient([0,0,0],[255,255,255],8,c,true).map(b=>b.id)).size).toBe(8);});
 it('extracts visible colors and rejects fully transparent image',()=>{const rgba=new Uint8ClampedArray([255,0,0,255,0,0,255,255,0,0,0,0]);expect(extractPalette(rgba,2)).toHaveLength(2);expect(()=>extractPalette(new Uint8ClampedArray(4),2)).toThrow();});
});
