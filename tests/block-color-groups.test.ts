import {it,expect} from 'vitest';
import {BLOCKS,blockById} from '../src/data/expansion/blocks-v1';
import {COLOR_DIRECTORY,colorGroup,tone} from '../src/data/expansion/block-color-groups';
import {PALETTES} from '../src/data/expansion/palettes-v1';
it('assigns each curated ID once and retains dyed names',()=>{expect(COLOR_DIRECTORY).toHaveLength(16);const ids=COLOR_DIRECTORY.flatMap(g=>g.blocks.map(b=>b.id));expect(ids.length).toBe(BLOCKS.length);expect(new Set(ids).size).toBe(BLOCKS.length);expect(colorGroup(blockById('minecraft:red_terracotta'))).toBe('red');expect(colorGroup(blockById('minecraft:light_gray_wool'))).toBe('light_gray');expect(tone(blockById('minecraft:black_concrete'))).toBe('dark');expect(tone(blockById('minecraft:white_wool'))).toBe('light');});
it('contains 64 distinct named material/style sets with four verified block IDs',()=>{expect(PALETTES).toHaveLength(64);expect(new Set(PALETTES.map(p=>p.id)).size).toBe(64);for(const p of PALETTES){expect(p.blocks).toHaveLength(4);expect(new Set(p.blocks.map(b=>b.id)).size).toBe(4);for(const b of p.blocks)expect(blockById(b.id)).toEqual(b);}});
