import {FLAG_PRESETS} from './banner-flags-v1';
import {emptyDesign,schematic,validateBanner,type BannerDesignV1,type Dye,type Layer,type Pattern} from '../../core/expansion/banner-v1';
export type Preset={id:string;name:string;theme:string;design:BannerDesignV1;note?:string};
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
const legacyPresets:Preset[]=themes.flatMap(t=>motifs.map(m=>({id:(t.name+'-'+m.name).toLowerCase().replaceAll(' ','-'),name:t.name+' '+m.name,theme:t.name,design:{...emptyDesign(),base:t.base,layers:m.layers.map(l=>({...l}))}})));

// Deliberately authored layer compositions, not random permutations or recolors.
// Each theme refers to the visible schematic; emblems are not official game art.
type MotifRow=readonly [string,string,Dye,readonly (readonly [Pattern,Dye])[]];
const originals:MotifRow[]=[
 ['Notched heart','Hearts & symbols','white',[['rhombus','red'],['circle','red'],['triangle_top','white']]],
 ['Heart crest','Hearts & symbols','white',[['rhombus','red'],['circle','red'],['triangles_top','white']]],
 ['Heart in frame','Hearts & symbols','pink',[['circle','red'],['rhombus','red'],['triangles_top','pink'],['border','white']]],
 ['Diamond heart','Hearts & symbols','black',[['rhombus','pink'],['circle','pink'],['stripe_top','black'],['triangles_top','black']]],
 ['Four-point star','Hearts & symbols','blue',[['rhombus','yellow'],['straight_cross','yellow']]],
 ['Star medallion','Hearts & symbols','purple',[['circle','yellow'],['cross','purple'],['rhombus','yellow']]],
 ['Crown crest','Hearts & symbols','black',[['triangles_top','yellow'],['stripe_top','yellow'],['stripe_bottom','gray'],['border','yellow']]],
 ['Sword crest','Hearts & symbols','black',[['stripe_center','light_gray'],['stripe_middle','yellow'],['stripe_bottom','black']]],
 ['Twin blades','Hearts & symbols','gray',[['cross','white'],['stripe_bottom','gray'],['border','black']]],
 ['Compass rose','Hearts & symbols','blue',[['straight_cross','white'],['cross','light_blue'],['circle','white']]],
 ['Key emblem','Hearts & symbols','black',[['circle','yellow'],['stripe_center','yellow'],['square_bottom_right','yellow'],['stripe_top','black']]],
 ['Rose on a stem','Flowers & nature','white',[['stripe_center','green'],['half_horizontal','white'],['flower','red']]],
 ['Mushroom-inspired crest','Flowers & nature','white',[['stripe_center','brown'],['stripe_top','white'],['circle','red']]],
 ['Crescent moon-inspired emblem','Water & sky','blue',[['circle','yellow'],['diagonal_up_right','blue']]],
 ['Bee-inspired striped crest','Creatures & mobs','yellow',[['stripe_middle','black'],['stripe_bottom','black'],['border','yellow']]],
 ['Flower charge','Flowers & nature','green',[['flower','pink']]],
 ['Framed blossom','Flowers & nature','white',[['flower','red'],['border','green']]],
 ['Garden bloom','Flowers & nature','lime',[['stripe_center','green'],['flower','magenta'],['stripe_bottom','brown']]],
 ['Sunflower crest','Flowers & nature','light_blue',[['flower','yellow'],['circle','brown']]],
 ['Twilight blossom','Flowers & nature','purple',[['gradient','black'],['flower','white']]],
 ['Leaf medallion','Flowers & nature','yellow',[['rhombus','green'],['stripe_downright','lime']]],
 ['Pine tree','Flowers & nature','white',[['stripe_center','brown'],['triangle_bottom','green'],['stripe_bottom','white']]],
 ['Evergreen crest','Flowers & nature','light_blue',[['triangle_bottom','green'],['triangles_bottom','white'],['border','green']]],
 ['Mountain sunrise','Flowers & nature','light_blue',[['circle','yellow'],['triangle_bottom','gray'],['stripe_bottom','green']]],
 ['Snow peak','Flowers & nature','blue',[['triangle_bottom','white'],['triangles_bottom','light_gray']]],
 ['Water drop emblem','Water & sky','white',[['rhombus','blue'],['circle','blue'],['triangle_top','white']]],
 ['Ocean horizon','Water & sky','light_blue',[['half_horizontal_bottom','blue'],['stripe_middle','white']]],
 ['Storm horizon','Water & sky','gray',[['gradient','black'],['stripe_downleft','yellow']]],
 ['Moon over sea','Water & sky','blue',[['circle','white'],['stripe_bottom','cyan'],['stripe_middle','light_blue']]],
 ['Sunset waves','Water & sky','orange',[['circle','yellow'],['half_horizontal_bottom','purple'],['triangles_top','red']]],
 ['River bend','Water & sky','green',[['stripe_downright','blue'],['stripe_downleft','light_blue'],['square_top_right','green']]],
 ['Sail at sea','Water & sky','light_blue',[['stripe_center','brown'],['triangle_top','white'],['stripe_bottom','blue']]],
 ['Cloud crest','Water & sky','blue',[['circle','white'],['stripe_middle','white'],['square_top_left','blue']]],
 ['Rainfall','Water & sky','gray',[['small_stripes','light_blue'],['stripe_top','white'],['stripe_bottom','blue']]],
 ['Aurora bands','Water & sky','black',[['gradient_up','purple'],['stripe_downright','lime'],['stripe_downleft','cyan']]],
 ['Rabbit-inspired face','Creatures & mobs','pink',[['stripe_middle','white'],['mojang','black'],['creeper','white'],['skull','white'],['border','pink'],['triangle_top','pink']]],
 ['Fish-inspired emblem','Creatures & mobs','blue',[['rhombus','orange'],['triangle_top','orange'],['stripe_top','blue']]],
 ['Fish crest','Creatures & mobs','cyan',[['rhombus','yellow'],['diagonal_right','cyan'],['circle','yellow']]],
 ['Cat-inspired face','Creatures & mobs','white',[['square_top_left','black'],['square_top_right','black'],['circle','gray'],['stripe_middle','white']]],
 ['Cat silhouette emblem','Creatures & mobs','orange',[['circle','black'],['triangle_top','black'],['stripe_bottom','orange']]],
 ['Creeper charge','Creatures & mobs','lime',[['creeper','black']]],
 ['Creeper warning','Creatures & mobs','yellow',[['creeper','black'],['border','black']]],
 ['Skull charge','Creatures & mobs','black',[['skull','white']]],
 ['Pirate skull','Creatures & mobs','red',[['skull','white'],['border','black']]],
 ['Snout emblem','Creatures & mobs','brown',[['piglin','pink']]],
 ['Piglin crest','Creatures & mobs','black',[['piglin','pink'],['border','yellow']]],
 ['Dragon-inspired flame','Fantasy & heraldry','black',[['guster','red'],['triangle_bottom','orange'],['border','gray']]],
 ['Dragon-inspired wings','Fantasy & heraldry','purple',[['cross','black'],['rhombus','red'],['triangle_top','black']]],
 ['Magic portal','Fantasy & heraldry','black',[['circle','purple'],['curly_border','magenta']]],
 ['Arcane diamond','Fantasy & heraldry','purple',[['rhombus','cyan'],['cross','white'],['border','black']]],
 ['Rune tower','Fantasy & heraldry','gray',[['stripe_center','purple'],['triangles_top','black'],['circle','cyan']]],
 ['Golden shield crest','Fantasy & heraldry','red',[['half_vertical','yellow'],['rhombus','white'],['border','black']]],
 ['Knight cross','Fantasy & heraldry','white',[['straight_cross','red'],['circle','yellow'],['border','gray']]],
 ['Twin heraldry','Fantasy & heraldry','black',[['half_vertical','red'],['cross','white'],['rhombus','yellow']]],
 ['Royal seal','Fantasy & heraldry','purple',[['circle','yellow'],['flower','purple'],['border','yellow']]],
 ['Storm rune','Fantasy & heraldry','blue',[['stripe_downleft','white'],['rhombus','yellow'],['curly_border','black']]],
 ['Pride-inspired pastel bands','Flags & stripes','light_blue',[['stripe_top','pink'],['stripe_middle','white'],['stripe_bottom','pink']]],
 ['Vertical tricolor','Flags & stripes','white',[['stripe_left','blue'],['stripe_right','red']]],
 ['Horizontal tricolor','Flags & stripes','white',[['stripe_top','red'],['stripe_bottom','blue']]],
 ['Nordic cross inspired','Flags & stripes','red',[['straight_cross','white']]],
 ['Diagonal standard','Flags & stripes','yellow',[['stripe_downright','black']]],
 ['Two-tone pennant','Flags & stripes','red',[['diagonal_left','white']]],
 ['Saltire standard','Flags & stripes','blue',[['cross','white']]],
 ['Quartered standard','Flags & stripes','yellow',[['half_vertical','black'],['half_horizontal_bottom','red'],['square_bottom_right','yellow']]],
 ['Field and canton','Flags & stripes','white',[['small_stripes','red'],['square_top_left','blue']]],
 ['Bicolor standard','Flags & stripes','green',[['half_horizontal','white']]],
 ['Castle battlements','Architecture','gray',[['bricks','black'],['triangles_top','white']]],
 ['Stone gate','Architecture','light_gray',[['border','black'],['stripe_center','brown'],['stripe_top','gray']]],
 ['Window tracery','Architecture','black',[['small_stripes','white'],['stripe_middle','gray'],['border','light_gray']]],
 ['Gothic window','Architecture','purple',[['triangle_top','black'],['stripe_center','white'],['rhombus','cyan'],['border','black']]],
 ['Brick facade','Architecture','red',[['bricks','gray'],['stripe_bottom','black']]],
 ['Timber frame','Architecture','brown',[['cross','black'],['border','black'],['stripe_middle','yellow']]],
 ['Beacon tower','Architecture','blue',[['stripe_center','white'],['stripe_top','red'],['circle','yellow']]],
 ['Temple pediment','Architecture','white',[['triangle_top','yellow'],['small_stripes','gray'],['stripe_bottom','brown']]],
 ['Bridge arch emblem','Architecture','light_blue',[['circle','gray'],['half_horizontal_bottom','blue'],['stripe_middle','gray']]],
 ['Roof gable','Architecture','brown',[['triangle_top','red'],['stripe_bottom','white']]],
 ['Offset panels','Geometry','white',[['square_top_left','black'],['square_bottom_right','black']]],
 ['Chevron bands','Geometry','orange',[['triangle_top','black'],['triangle_bottom','black'],['stripe_middle','white']]],
 ['Diamond lattice','Geometry','gray',[['cross','black'],['rhombus','white'],['border','black']]],
 ['Checker crest','Geometry','white',[['square_top_left','red'],['square_bottom_right','blue'],['square_top_right','yellow']]],
 ['Inlaid cross','Geometry','black',[['straight_cross','yellow'],['rhombus','black'],['circle','yellow']]],
 ['Diagonal weave','Geometry','cyan',[['diagonal_right','blue'],['stripe_downleft','white'],['border','black']]],
 ['Offset stripe','Geometry','yellow',[['stripe_left','black'],['stripe_middle','red'],['stripe_top','white']]],
 ['Split diamond','Geometry','red',[['half_vertical_right','black'],['rhombus','white']]],
 ['Nested frame','Geometry','white',[['border','blue'],['curly_border','black'],['circle','red']]],
 ['Central lozenge','Geometry','green',[['rhombus','yellow'],['stripe_center','black'],['stripe_middle','black']]],
 ['Eight-point crest','Geometry','black',[['cross','yellow'],['straight_cross','white'],['circle','red']]],
 ['Offset triangles','Geometry','blue',[['diagonal_up_left','white'],['triangle_bottom','yellow']]],
 ['Wave border','Geometry','white',[['curly_border','blue'],['half_horizontal_bottom','cyan']]],
 ['Split circle','Geometry','gray',[['circle','black'],['half_vertical','white'],['stripe_center','red']]],
 ['Broken cross','Geometry','red',[['straight_cross','white'],['square_top_left','black'],['square_bottom_right','black']]],
 ['Inset stripe','Geometry','black',[['stripe_center','white'],['stripe_top','yellow'],['border','gray']]],
 ['Hourglass crest','Geometry','white',[['triangle_top','black'],['triangle_bottom','black'],['rhombus','red']]],
 ['Tiled corners','Geometry','blue',[['square_bottom_left','white'],['square_top_right','white'],['circle','yellow']]],
 ['Sunburst seal','Geometry','orange',[['cross','yellow'],['circle','red'],['straight_cross','white']]],
 ['Striped diamond','Geometry','white',[['small_stripes','black'],['rhombus','red']]],
 ['Frame and saltire','Geometry','yellow',[['border','black'],['cross','red']]],
 ['Diagonal medallion','Geometry','black',[['stripe_downright','white'],['circle','blue'],['stripe_downleft','gray']]],
 ['Half-frame seal','Geometry','purple',[['half_horizontal','white'],['border','black'],['circle','yellow']]],
 ['Overlapping lozenges','Geometry','cyan',[['rhombus','black'],['diagonal_left','white'],['stripe_middle','blue']]],
 ['Quadrant crest','Geometry','red',[['half_vertical','blue'],['half_horizontal_bottom','yellow'],['circle','white']]],
 ['Corner crown','Geometry','white',[['square_top_left','yellow'],['square_top_right','yellow'],['triangles_bottom','black']]],
 ['Cross and chevron','Geometry','black',[['triangle_bottom','red'],['straight_cross','white']]],
 ['Striped border','Geometry','blue',[['small_stripes','white'],['border','red']]],
 ['Offset sunrise','Geometry','yellow',[['circle','orange'],['diagonal_right','black'],['stripe_bottom','red']]],
 ['Diamond window','Geometry','gray',[['rhombus','white'],['stripe_center','black'],['border','black']]],
 ['Asymmetric shield','Geometry','green',[['diagonal_up_right','yellow'],['square_bottom_left','white'],['border','black']]],
 ['Gradient crest','Geometry','purple',[['gradient','black'],['rhombus','white'],['stripe_bottom','cyan']]],
 ['Double cross','Geometry','black',[['cross','red'],['straight_cross','yellow'],['border','white']]],
 ['Triangular frame','Geometry','white',[['triangle_top','blue'],['triangle_bottom','red'],['curly_border','black']]],
 ['Corner compass','Geometry','blue',[['square_top_left','yellow'],['square_bottom_right','yellow'],['cross','white']]],
];
// Normalize color identities by first appearance: reject any pure recolor of an existing composition.
export function motifSignature(design:BannerDesignV1):string{
 const ids=new Map<number,number>();return Array.from(schematic(design,24,40).pixels,v=>{if(!ids.has(v))ids.set(v,ids.size);return ids.get(v);}).join(',');
}
const occupied=new Set(legacyPresets.map(p=>motifSignature(p.design)));
const uniqueOriginals:Preset[]=[];
for(const [name,theme,base,raw] of originals){
 const design=validateBanner({...emptyDesign(),base,layers:raw.map(([pattern,dye])=>({pattern,dye}))});
 const key=motifSignature(design);if(occupied.has(key))continue;occupied.add(key);
 uniqueOriginals.push({id:name.toLowerCase().replace(/[^a-z0-9]+/g,'-'),name,theme,design,...(name==='Rabbit-inspired face'?{note:'Original schematic rabbit approximation with pointed ears, eyes and nose; uses three special pattern items. Actual Minecraft appearance is not verified.'}:name==='Notched heart'?{note:'Three-layer schematic heart with a central top notch; actual game appearance is not verified.'}:{})});
}
// Flag-inspired color arrangements are separate from distinct original motifs and exact tricolor entries.
export const FLAG_INSPIRED_PRESETS:Preset[]=[
 {id:'us-flag-inspired',name:'American flag-inspired four-band banner',theme:'Flag-inspired designs',note:'Simplified USA-inspired design: four unequal red/white bands and a blue canton, not the official 13 stripes or 50 stars.',design:validateBanner({...emptyDesign(),base:'white',layers:[{pattern:'half_horizontal_bottom',dye:'red'},{pattern:'stripe_top',dye:'red'},{pattern:'stripe_bottom',dye:'white'},{pattern:'square_top_left',dye:'blue'}]})},
 {id:'trans-flag-inspired',name:'Trans flag-inspired framed banner',theme:'Flag-inspired designs',note:'Five color bands down the center: light blue, pink, white, pink, light blue. The blue border also runs down the sides; this is not an exact five-stripe flag.',design:validateBanner({...emptyDesign(),base:'white',layers:[{pattern:'stripe_top',dye:'pink'},{pattern:'stripe_bottom',dye:'pink'},{pattern:'border',dye:'light_blue'}]})},
 {id:'bi-flag-inspired',name:'Bisexual flag-inspired tricolor',theme:'Flag-inspired designs',note:'Pink, purple and blue bands in the correct order; equal schematic bands approximate the flag proportions.',design:validateBanner({...emptyDesign(),base:'purple',layers:[{pattern:'stripe_top',dye:'pink'},{pattern:'stripe_bottom',dye:'blue'}]})}
];
export const presets:Preset[]=[...uniqueOriginals,...legacyPresets,...FLAG_PRESETS,...FLAG_INSPIRED_PRESETS];
// National flag color arrangements have distinct semantics but do not count as new original motifs.
export const uniqueMotifCount=new Set([...uniqueOriginals,...legacyPresets].map(p=>motifSignature(p.design))).size;
