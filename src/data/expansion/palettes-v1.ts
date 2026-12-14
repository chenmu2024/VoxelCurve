import {blockById} from './blocks-v1';
const groups:Record<string,string[][]>={
 Medieval:[['stone_bricks','cobblestone','spruce_planks','dark_oak_planks'],['deepslate_bricks','polished_deepslate','mossy_stone_bricks','oak_planks'],['mud_bricks','packed_mud','spruce_planks','moss_block'],['bricks','granite','dark_oak_planks','stone']],
 Modern:[['white_concrete','light_gray_concrete','gray_concrete','black_concrete'],['smooth_quartz','iron_block','polished_andesite','black_concrete'],['white_concrete','cyan_concrete','gray_concrete','smooth_stone'],['black_concrete','polished_blackstone','gold_block','white_concrete']],
 Coastal:[['sandstone','smooth_sandstone','oak_planks','prismarine'],['white_wool','light_blue_concrete','blue_concrete','birch_planks'],['dark_prismarine','prismarine_bricks','calcite','warped_planks'],['quartz_block','cyan_terracotta','light_gray_wool','bamboo_planks']],
 Desert:[['sandstone','cut_sandstone','orange_terracotta','acacia_planks'],['red_sandstone','terracotta','brown_terracotta','packed_mud'],['smooth_sandstone','yellow_terracotta','white_terracotta','birch_planks'],['red_terracotta','orange_concrete','gold_block','dark_oak_planks']],
 Nature:[['moss_block','green_terracotta','oak_planks','mud_bricks'],['spruce_planks','mossy_cobblestone','dark_oak_planks','green_wool'],['cherry_planks','pink_terracotta','white_wool','calcite'],['bamboo_planks','lime_terracotta','mud_bricks','mossy_stone_bricks']],
 Fantasy:[['purpur_block','amethyst_block','purple_terracotta','quartz_block'],['nether_bricks','red_nether_bricks','blackstone','crimson_planks'],['oxidized_copper','dark_prismarine','polished_blackstone','gold_block'],['end_stone','end_stone_bricks','purpur_block','obsidian']]
};
const stylePalettes=Object.entries(groups).flatMap(([theme,sets])=>sets.map((ids,i)=>({id:theme.toLowerCase()+'-'+(i+1),name:theme+' '+['Foundation','Contrast','Accent','Detail'][i],theme,blocks:ids.map(id=>blockById('minecraft:'+id))})));

export const PALETTE_ROLES=['Main wall','Secondary material','Trim / detail','Roof / accent'] as const;
type MaterialRow=readonly [string,string,string,readonly [string,string,string,string]];
// Each composition uses actual curated IDs; roles are original building suggestions.
const materials:MaterialRow[]=[
 ['brick-townhouse','Brick townhouse','Brick',['bricks','polished_granite','white_terracotta','dark_oak_planks']],
 ['brick-industrial','Brick industrial','Brick',['bricks','stone_bricks','iron_block','gray_concrete']],
 ['brick-cottage','Brick cottage','Brick',['bricks','oak_planks','calcite','spruce_planks']],
 ['mud-brick-courtyard','Mud brick courtyard','Brick',['mud_bricks','packed_mud','sandstone','spruce_planks']],
 ['stone-brick-keep','Stone brick keep','Brick',['stone_bricks','mossy_stone_bricks','polished_andesite','deepslate_tiles']],
 ['nether-brick-fortress','Nether brick fortress','Brick',['nether_bricks','red_nether_bricks','gold_block','blackstone']],
 ['copper-workshop','Copper workshop','Copper',['copper_block','bricks','iron_block','deepslate_tiles']],
 ['copper-observatory','Oxidized copper observatory','Copper',['oxidized_copper','quartz_block','dark_prismarine','polished_blackstone']],
 ['copper-weathered','Weathered copper pavilion','Copper',['weathered_copper','exposed_copper','calcite','spruce_planks']],
 ['waxed-copper-roof','Waxed copper roof','Copper',['waxed_copper_block','white_terracotta','stone_bricks','waxed_oxidized_copper']],
 ['deepslate-castle','Deepslate castle','Deepslate',['deepslate_bricks','polished_deepslate','stone_bricks','deepslate_tiles']],
 ['deepslate-modern','Deepslate modern house','Deepslate',['deepslate_tiles','gray_concrete','smooth_quartz','black_concrete']],
 ['deepslate-tower','Deepslate tower','Deepslate',['cobbled_deepslate','deepslate_bricks','gold_block','polished_blackstone']],
 ['cherry-cottage','Cherry blossom cottage','Cherry',['cherry_planks','pink_terracotta','white_wool','dark_oak_planks']],
 ['cherry-temple','Cherry temple','Cherry',['cherry_planks','white_concrete','red_terracotta','deepslate_tiles']],
 ['cherry-modern','Cherry modern interior','Cherry',['cherry_planks','smooth_quartz','light_gray_concrete','pink_concrete']],
 ['birch-cabin','Birch forest cabin','Birch',['birch_planks','oak_planks','white_terracotta','spruce_planks']],
 ['birch-scandi','Birch Scandinavian house','Birch',['birch_planks','white_concrete','light_gray_wool','gray_concrete']],
 ['birch-coastal','Birch coastal house','Birch',['birch_planks','smooth_sandstone','light_blue_wool','blue_terracotta']],
 ['spruce-lodge','Spruce mountain lodge','Spruce',['spruce_planks','cobblestone','dark_oak_planks','deepslate_tiles']],
 ['spruce-hall','Spruce timber hall','Spruce',['spruce_planks','stone_bricks','white_terracotta','dark_oak_planks']],
 ['oak-farmhouse','Oak farmhouse','Oak',['oak_planks','cobblestone','white_wool','spruce_planks']],
 ['dark-oak-manor','Dark oak manor','Dark oak',['dark_oak_planks','stone_bricks','quartz_block','deepslate_tiles']],
 ['acacia-desert','Acacia desert house','Acacia',['acacia_planks','red_sandstone','yellow_terracotta','brown_terracotta']],
 ['mangrove-dock','Mangrove dock','Mangrove',['mangrove_planks','mud_bricks','moss_block','dark_oak_planks']],
 ['bamboo-pavilion','Bamboo pavilion','Bamboo',['bamboo_planks','bamboo_mosaic','white_concrete','green_terracotta']],
 ['sandstone-temple','Sandstone temple','Sandstone',['sandstone','cut_sandstone','gold_block','smooth_sandstone']],
 ['quartz-villa','Quartz villa','Quartz',['quartz_block','smooth_quartz','iron_block','gray_concrete']],
 ['blackstone-fort','Blackstone fortress','Blackstone',['blackstone','polished_blackstone_bricks','red_nether_bricks','basalt']],
 ['prismarine-palace','Prismarine palace','Prismarine',['prismarine_bricks','prismarine','calcite','dark_prismarine']],
 ['terracotta-village','Terracotta village','Terracotta',['terracotta','orange_terracotta','sandstone','brown_terracotta']],
 ['tuff-workshop','Tuff workshop','Tuff',['tuff_bricks','polished_tuff','iron_block','deepslate_tiles']],
 ['underground-base','Underground base','Underground',['deepslate_bricks','tuff_bricks','iron_block','polished_blackstone']],
 ['underground-mineshaft','Underground mineshaft','Underground',['cobbled_deepslate','spruce_planks','polished_andesite','dark_oak_planks']],
 ['white-interior','White quartz interior','White',['smooth_quartz','white_concrete','calcite','white_wool']],
 ['brown-cabin','Brown timber cabin','Brown',['spruce_planks','brown_terracotta','packed_mud','dark_oak_planks']],
 ['granite-house','Granite house','Granite',['granite','polished_granite','bricks','spruce_planks']],
 ['castle-courtyard','Castle courtyard','Castle',['stone_bricks','cobbled_deepslate','mossy_stone_bricks','polished_andesite']],
 ['garden-path','Garden path','Path',['cobblestone','mossy_cobblestone','andesite','moss_block']],
 ['roof-contrast','Dark roof and wall contrast','Roof',['stone_bricks','white_terracotta','spruce_planks','deepslate_tiles']],
];
export const PALETTES=[...stylePalettes.map(p=>({...p,category:'Style'})),...materials.map(([id,name,category,ids])=>({id,name,theme:category,category,blocks:ids.map(id=>blockById('minecraft:'+id))}))];
