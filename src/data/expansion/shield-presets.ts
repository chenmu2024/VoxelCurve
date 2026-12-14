import {emptyDesign,validateBanner,type Dye,type Pattern} from '../../core/expansion/banner-v1';
// Original schematic shield compositions; no downloaded game textures or copied gallery recipes.
const rows:readonly (readonly [string,string,Dye,readonly (readonly [Pattern,Dye])[]])[]=[
 ['creeper-guard','Creeper guard','lime',[['creeper','black'],['border','green']]],
 ['knight-cross','Knight cross','white',[['straight_cross','red'],['border','black']]],
 ['pirate-skull','Pirate skull','black',[['skull','white'],['border','red']]],
 ['royal-diamond','Royal diamond','purple',[['rhombus','yellow'],['border','yellow']]],
 ['ocean-crest','Ocean crest','blue',[['stripe_bottom','cyan'],['triangles_top','white'],['border','light_blue']]],
 ['forest-standard','Forest standard','green',[['stripe_center','brown'],['triangle_bottom','lime'],['border','black']]],
 ['sun-medallion','Sun medallion','red',[['circle','yellow'],['border','black']]],
 ['split-heraldry','Split heraldry','black',[['half_vertical','red'],['cross','white'],['border','gray']]]
];
export const SHIELD_PRESETS=rows.map(([id,name,base,layers])=>({id,name,design:validateBanner({...emptyDesign(),base,layers:layers.map(([pattern,dye])=>({pattern,dye}))})}));
