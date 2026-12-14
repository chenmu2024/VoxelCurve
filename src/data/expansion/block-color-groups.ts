import {BLOCKS,blockById,type BlockRecord} from './blocks-v1';
import {toOKLab} from '../../core/expansion/palette-v1';
export const COLOR_GROUPS=['white','light_gray','gray','black','brown','red','orange','yellow','lime','green','cyan','light_blue','blue','purple','magenta','pink'] as const;
export type ColorGroup=typeof COLOR_GROUPS[number];
const anchors=COLOR_GROUPS.map(id=>({id,lab:toOKLab(blockById('minecraft:'+id+'_wool').rgb)}));
export function colorGroup(b:BlockRecord):ColorGroup{
 // Dyed blocks keep their actual game dye name, regardless of the approximate swatch.
 if(['concrete','wool','terracotta'].includes(b.family)){const name=b.id.slice(10).replace(/_(concrete|wool|terracotta)$/,'');if(COLOR_GROUPS.some(x=>x===name))return name as ColorGroup;}
 const lab=toOKLab(b.rgb);let best=anchors[0].id,distance=Infinity;
 for(const a of anchors){const d=lab.reduce((s,v,i)=>s+(v-a.lab[i])**2,0);if(d<distance){distance=d;best=a.id;}}
 return best;
}
export function tone(b:BlockRecord):'light'|'medium'|'dark'{const l=toOKLab(b.rgb)[0];return l>=.72?'light':l>=.48?'medium':'dark';}
export const COLOR_DIRECTORY=COLOR_GROUPS.map(id=>({id,label:id.replaceAll('_',' '),hex:blockById('minecraft:'+id+'_wool').hex,blocks:BLOCKS.filter(b=>colorGroup(b)===id)}));
