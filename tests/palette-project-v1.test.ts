import {describe,it,expect} from 'vitest';
import {gradientWithEndpoints} from '../src/core/expansion/palette-v1';
import {validatePaletteProject} from '../src/core/expansion/palette-project-v1';
import {eligibleBlocks} from '../src/data/expansion/blocks-v1';
describe('V11.1 palette projects',()=>{
 const wood=eligibleBlocks('wood'),a='minecraft:spruce_planks',b='minecraft:birch_planks';
 it('reserves exact start and end and keeps unique IDs',()=>{const g=gradientWithEndpoints([0,0,0],[255,255,255],6,wood,true,a,b);expect(g[0].id).toBe(a);expect(g[5].id).toBe(b);expect(new Set(g.map(x=>x.id)).size).toBe(6);expect(()=>gradientWithEndpoints([0,0,0],[0,0,0],2,wood,true,a,a)).toThrow();});
 it('migrates legacy backups without rematching blocks',()=>{const p=validatePaletteProject({schemaVersion:1,edition:'java',gameVersion:'1.21.1',blocks:[{id:a},{id:b}]},'palette');expect(p.blocks).toEqual([a,b]);expect(p.locked).toEqual([0,1]);expect(validatePaletteProject(p,'palette')).toEqual(p);expect(()=>validatePaletteProject({...p,blocks:[a,'minecraft:unknown']},'palette')).toThrow();expect(()=>validatePaletteProject({...p,locked:[5]},'palette')).toThrow();});
});
