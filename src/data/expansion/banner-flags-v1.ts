import {emptyDesign,validateBanner,type Dye,type BannerDesignV1} from '../../core/expansion/banner-v1';
/** National tricolors use exact stripe order in the schematic, not official flag dimensions, dye colors or in-game textures. */
export type FlagPreset={id:string;name:string;theme:string;design:BannerDesignV1;note:string;axis:'horizontal'|'vertical';bands:readonly [Dye,Dye,Dye]};
function tricolor(id:string,name:string,axis:'horizontal'|'vertical',bands:readonly [Dye,Dye,Dye]):FlagPreset{
 const [first,middle,last]=bands;
 return {id,name,theme:'National tricolors',axis,bands,design:validateBanner({...emptyDesign(),base:middle,layers:[{pattern:axis==='horizontal'?'stripe_top':'stripe_left',dye:first},{pattern:axis==='horizontal'?'stripe_bottom':'stripe_right',dye:last}]}),note:'Correct stripe order in the schematic; banner proportions and Minecraft dyes are not official flag specifications. In-game appearance unverified.'};
}
export const FLAG_PRESETS=[
 tricolor('germany-flag','Germany flag banner (German tricolor)','horizontal',['black','red','yellow']),
 tricolor('russia-flag','Russia flag banner (Russian tricolor)','horizontal',['white','blue','red']),
 tricolor('france-flag','France flag banner (French tricolor)','vertical',['blue','white','red']),
 tricolor('italy-flag','Italy flag banner (Italian tricolor)','vertical',['green','white','red']),
 tricolor('netherlands-flag','Netherlands flag banner (Dutch tricolor)','horizontal',['red','white','blue']),
 tricolor('belgium-flag','Belgium flag banner (Belgian tricolor)','vertical',['black','yellow','red']),
 tricolor('ireland-flag','Ireland flag banner (Irish tricolor)','vertical',['green','white','orange']),
 tricolor('romania-flag','Romania flag banner (Romanian tricolor)','vertical',['blue','yellow','red'])
];
