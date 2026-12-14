import {emptyDesign,type BannerDesignV1,type Dye,type Layer} from '../../core/expansion/banner-v1';
export type Preset={id:string;name:string;theme:string;design:BannerDesignV1};
const motifs:{name:string;layers:Layer[]}[]=[
 {name:'Gatehouse',layers:[{pattern:'border',dye:'black'},{pattern:'stripe_center',dye:'light_gray'}]},
 {name:'Sun crest',layers:[{pattern:'circle',dye:'yellow'},{pattern:'border',dye:'black'}]},
 {name:'Crossbeam',layers:[{pattern:'straight_cross',dye:'white'},{pattern:'border',dye:'gray'}]},
 {name:'Mountain',layers:[{pattern:'triangle_bottom',dye:'light_gray'},{pattern:'stripe_bottom',dye:'black'}]},
 {name:'Diamond',layers:[{pattern:'rhombus',dye:'white'},{pattern:'border',dye:'black'}]},
 {name:'Harbor',layers:[{pattern:'stripe_middle',dye:'white'},{pattern:'stripe_bottom',dye:'cyan'}]},
 {name:'Chevron',layers:[{pattern:'triangle_top',dye:'white'},{pattern:'border',dye:'gray'}]},
 {name:'Quartered',layers:[{pattern:'half_vertical',dye:'white'},{pattern:'square_top_right',dye:'yellow'},{pattern:'square_bottom_left',dye:'black'}]},
];
const themes:{name:string;base:Dye}[]=[{name:'Citadel',base:'red'},{name:'Coastal',base:'blue'},{name:'Woodland',base:'green'},{name:'Royal',base:'purple'},{name:'Desert',base:'brown'}];
export const presets:Preset[]=themes.flatMap(t=>motifs.map(m=>({id:(t.name+'-'+m.name).toLowerCase().replaceAll(' ','-'),name:t.name+' '+m.name,theme:t.name,design:{...emptyDesign(),base:t.base,layers:m.layers.map(l=>({...l}))}})));
