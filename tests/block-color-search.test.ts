import {it,expect} from 'vitest';
import {matchesBlockSearch} from '../src/data/expansion/block-color-search';
import {BLOCKS} from '../src/data/expansion/blocks-v1';
import {colorGroup,tone} from '../src/data/expansion/block-color-groups';
it('matches block search by meaningful tokens, exact names and spelling aliases',()=>{const find=(q:string)=>BLOCKS.filter(b=>matchesBlockSearch({id:b.id,family:b.family,group:colorGroup(b),tone:tone(b)},q)).map(b=>b.id);expect(find('oak planks')).toEqual(['minecraft:oak_planks','minecraft:dark_oak_planks']);expect(find('blue blocks in minecraft')).toContain('minecraft:blue_concrete');expect(find('blue blocks in minecraft')).not.toContain('minecraft:red_wool');expect(find('grey wool')).toContain('minecraft:gray_wool');expect(find('dark stone')).toContain('minecraft:blackstone');expect(find('not a real xyz block')).toHaveLength(0);});
