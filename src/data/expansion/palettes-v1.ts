import {blockById} from './blocks-v1';
const groups:Record<string,string[][]>={
 Medieval:[['stone_bricks','cobblestone','spruce_planks','dark_oak_planks'],['deepslate_bricks','polished_deepslate','mossy_stone_bricks','oak_planks'],['mud_bricks','packed_mud','spruce_planks','moss_block'],['bricks','granite','dark_oak_planks','stone']],
 Modern:[['white_concrete','light_gray_concrete','gray_concrete','black_concrete'],['smooth_quartz','iron_block','polished_andesite','black_concrete'],['white_concrete','cyan_concrete','gray_concrete','smooth_stone'],['black_concrete','polished_blackstone','gold_block','white_concrete']],
 Coastal:[['sandstone','smooth_sandstone','oak_planks','prismarine'],['white_wool','light_blue_concrete','blue_concrete','birch_planks'],['dark_prismarine','prismarine_bricks','calcite','warped_planks'],['quartz_block','cyan_terracotta','light_gray_wool','bamboo_planks']],
 Desert:[['sandstone','cut_sandstone','orange_terracotta','acacia_planks'],['red_sandstone','terracotta','brown_terracotta','packed_mud'],['smooth_sandstone','yellow_terracotta','white_terracotta','birch_planks'],['red_terracotta','orange_concrete','gold_block','dark_oak_planks']],
 Nature:[['moss_block','green_terracotta','oak_planks','mud_bricks'],['spruce_planks','mossy_cobblestone','dark_oak_planks','green_wool'],['cherry_planks','pink_terracotta','white_wool','calcite'],['bamboo_planks','lime_terracotta','mud_bricks','mossy_stone_bricks']],
 Fantasy:[['purpur_block','amethyst_block','purple_terracotta','quartz_block'],['nether_bricks','red_nether_bricks','blackstone','crimson_planks'],['oxidized_copper','dark_prismarine','polished_blackstone','gold_block'],['end_stone','end_stone_bricks','purpur_block','obsidian']]
};
export const PALETTES=Object.entries(groups).flatMap(([theme,sets])=>sets.map((ids,i)=>({id:theme.toLowerCase()+'-'+(i+1),name:theme+' '+['Foundation','Contrast','Accent','Detail'][i],theme,blocks:ids.map(id=>blockById('minecraft:'+id))})));
