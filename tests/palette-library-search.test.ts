import {it,expect} from 'vitest';
import {PALETTES} from '../src/data/expansion/palettes-v1';
import {paletteSearchText,matchesPaletteSearch} from '../src/data/expansion/palette-library-search';
it('matches full material phrases and explicit new use cases',()=>{const find=(q:string)=>PALETTES.filter(p=>matchesPaletteSearch(paletteSearchText(p),q)).map(p=>p.id);expect(find('minecraft brick block palette')).toContain('brick-townhouse');expect(find('cherry blossom minecraft color palette')).toContain('cherry-cottage');expect(find('minecraft underground base palettes')).toContain('underground-base');expect(find('minecraft roof palettes')).toContain('roof-contrast');expect(find('pale oak block palette')).toHaveLength(0);expect(find('minecraft color palette')).toHaveLength(64);});
