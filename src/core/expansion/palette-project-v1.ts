import {blockById,eligibleBlocks,hexToRGB} from '../../data/expansion/blocks-v1';
export type PaletteMode='palette'|'gradient';
export type PaletteProject={schemaVersion:2;edition:'java';gameVersion:'1.21.1';mode:PaletteMode;family:string;layout:'wall'|'floor'|'stripes';targets:string[];blocks:string[];locked:number[];gradient?:{from:string;to:string;steps:number;unique:boolean;startId:string;endId:string}};
const color=(v:unknown):v is string=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
export function validatePaletteProject(input:unknown,mode:PaletteMode):PaletteProject{
 if(!input||typeof input!=='object')throw new Error('Invalid palette project.');
 const v=input as Record<string,unknown>;
 if(v.edition!=='java'||v.gameVersion!=='1.21.1'||!Array.isArray(v.blocks))throw new Error('Unsupported palette version.');
 if(v.schemaVersion===1){
  const ids=v.blocks.map(b=>{if(!b||typeof b.id!=='string')throw new Error('Invalid block ID');return blockById(b.id).id;});
  if(ids.length<2||ids.length>(mode==='palette'?12:32))throw new Error('Invalid legacy palette size.');
  const colors=ids.map(id=>blockById(id).hex);
  return validatePaletteProject({schemaVersion:2,edition:'java',gameVersion:'1.21.1',mode,family:'all',layout:'wall',targets:colors,blocks:ids,locked:mode==='palette'?ids.map((_,i)=>i):[],...(mode==='gradient'?{gradient:{from:colors[0],to:colors.at(-1),steps:ids.length,unique:false,startId:ids[0],endId:ids.at(-1)}}:{})},mode);
 }
 if(v.schemaVersion!==2||v.mode!==mode||typeof v.family!=='string'||!['wall','floor','stripes'].includes(String(v.layout))||!Array.isArray(v.targets)||!Array.isArray(v.locked))throw new Error('Invalid project settings or wrong tool.');
 const limit=mode==='palette'?12:32,ids=v.blocks;
 if(ids.length<2||ids.length>limit||v.targets.length!==ids.length||!v.targets.every(color)||!ids.every(id=>typeof id==='string'))throw new Error('Invalid palette size or color.');
 const eligible=eligibleBlocks(v.family);if(!eligible.length||ids.some(id=>!eligible.some(b=>b.id===id)))throw new Error('Invalid block or material family.');
 const locked=[...new Set(v.locked)];if(locked.some(i=>!Number.isInteger(i)||i<0||i>=ids.length)||mode==='gradient'&&locked.length)throw new Error('Invalid lock positions.');
 const result:PaletteProject={schemaVersion:2,edition:'java',gameVersion:'1.21.1',mode,family:v.family,layout:v.layout as PaletteProject['layout'],targets:[...v.targets],blocks:[...ids],locked};
 if(mode==='gradient'){
  const g=v.gradient as PaletteProject['gradient'];if(!g||!color(g.from)||!color(g.to)||g.steps!==ids.length||typeof g.unique!=='boolean'||typeof g.startId!=='string'||typeof g.endId!=='string'||g.startId!==''&&g.startId!==ids[0]||g.endId!==''&&g.endId!==ids.at(-1)||g.unique&&new Set(ids).size!==ids.length)throw new Error('Invalid gradient settings.');
  result.gradient={from:g.from,to:g.to,steps:g.steps,unique:g.unique,startId:g.startId,endId:g.endId};
 }
 return result;
}
