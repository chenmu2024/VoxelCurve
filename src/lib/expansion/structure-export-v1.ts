import {gzipSync} from 'fflate';
import {blockById} from '../../data/expansion/blocks-v1';
import type {BuildGrid} from '../../core/expansion/build-grid-v1';
export const DATA_VERSION=3955;
export type StructureFormat='litematic'|'schem';
class Writer{
 private chunks:Uint8Array[]=[];
 raw(b:Uint8Array){this.chunks.push(b);}
 number(n:number,bytes:1|2|4){const b=new Uint8Array(bytes),v=new DataView(b.buffer);if(bytes===1)v.setUint8(0,n);else if(bytes===2)v.setUint16(0,n);else v.setInt32(0,n);this.raw(b);}
 str(s:string){const b=new TextEncoder().encode(s);if(b.length>65535)throw new Error('NBT string too long');this.number(b.length,2);this.raw(b);}
 tag(t:number,k:string,fn:()=>void){this.number(t,1);this.str(k);fn();}
 int(k:string,n:number){this.tag(3,k,()=>this.number(n,4));}
 short(k:string,n:number){this.tag(2,k,()=>this.number(n,2));}
 string(k:string,s:string){this.tag(8,k,()=>this.str(s));}
 compound(k:string,fn:()=>void){this.tag(10,k,()=>{fn();this.number(0,1);});}
 list(k:string,n:number,fn:()=>void){this.tag(9,k,()=>{this.number(10,1);this.number(n,4);fn();});}
 intArray(k:string,a:readonly number[]){this.tag(11,k,()=>{this.number(a.length,4);a.forEach(n=>this.number(n,4));});}
 byteArray(k:string,a:Uint8Array){this.tag(7,k,()=>{this.number(a.length,4);this.raw(a);});}
 longArray(k:string,a:BigUint64Array){this.tag(12,k,()=>{this.number(a.length,4);const b=new Uint8Array(a.length*8),v=new DataView(b.buffer);a.forEach((n,i)=>v.setBigUint64(i*8,n));this.raw(b);});}
 vector(k:string,a:readonly number[]){this.compound(k,()=>{this.int('x',a[0]);this.int('y',a[1]);this.int('z',a[2]);});}
 bytes(){const b=new Uint8Array(this.chunks.reduce((n,x)=>n+x.length,0));let i=0;for(const c of this.chunks){b.set(c,i);i+=c.length;}return b;}
}
function validate(g:BuildGrid){
 const [w,h,d]=g.size;
 if(![w,h,d].every(n=>Number.isInteger(n)&&n>0&&n<=65535)||w*h*d>2_000_000||g.cells.length!==w*h*d||g.palette[0]!=='minecraft:air'||new Set(g.palette).size!==g.palette.length||g.palette.length>137)throw new Error('Invalid structure grid.');
 const states=g.palette.map((id,i)=>i?blockById(id).states:{});
 let occupied=0;for(const n of g.cells){if(n>=g.palette.length)throw new Error('Invalid palette index.');if(n)occupied++;}
 if(occupied!==g.count||!occupied||occupied>1_000_000)throw new Error('Empty or invalid structure count.');
 return states;
}
export function packIndices(cells:Uint16Array,paletteSize:number){
 const bits=Math.max(2,Math.ceil(Math.log2(paletteSize))),out=new BigUint64Array(Math.ceil(cells.length*bits/64));
 for(let i=0;i<cells.length;i++){const bit=i*bits,word=Math.floor(bit/64),shift=bit%64,v=BigInt(cells[i]);out[word]|=v<<BigInt(shift);if(shift+bits>64)out[word+1]|=v>>BigInt(64-shift);}
 return out;
}
export function varints(cells:Uint16Array){const out=new Uint8Array(cells.length*3);let p=0;for(let v of cells){while(v>=128){out[p++]=(v&127)|128;v>>>=7;}out[p++]=v;}return out.subarray(0,p);}
export function exportStructure(g:BuildGrid,format:StructureFormat):Uint8Array{
 const states=validate(g),[w,h,d]=g.size,writer=new Writer();
 // Both exports normalize the occupied bounding box to local (0,0,0).
 // Project JSON retains the original position. Neither format embeds world coordinates.
 writer.compound('',()=>{
  if(format==='litematic'){
   writer.int('Version',7);writer.int('SubVersion',1);writer.int('MinecraftDataVersion',DATA_VERSION);
   writer.compound('Metadata',()=>{writer.string('Name','VoxelCurve Build');writer.string('Author','VoxelCurve');writer.string('Description','Local normalized full-block blueprint');writer.int('RegionCount',1);writer.int('TotalBlocks',g.count);writer.int('TotalVolume',g.cells.length);writer.vector('EnclosingSize',g.size);});
   writer.compound('Regions',()=>writer.compound('Main',()=>{writer.vector('Position',[0,0,0]);writer.vector('Size',g.size);
    writer.list('BlockStatePalette',g.palette.length,()=>g.palette.forEach((id,i)=>{writer.string('Name',id);if(Object.keys(states[i]).length)writer.compound('Properties',()=>Object.entries(states[i]).forEach(([k,v])=>writer.string(k,v)));writer.number(0,1);}));
    writer.longArray('BlockStates',packIndices(g.cells,g.palette.length));for(const k of ['Entities','TileEntities','PendingBlockTicks','PendingFluidTicks'])writer.list(k,0,()=>{});
   }));
  }else if(format==='schem'){
   writer.compound('Schematic',()=>{writer.int('Version',3);writer.int('DataVersion',DATA_VERSION);writer.short('Width',w);writer.short('Height',h);writer.short('Length',d);writer.intArray('Offset',[0,0,0]);
    writer.compound('Metadata',()=>{writer.string('Name','VoxelCurve Build');writer.string('Author','VoxelCurve');});
    writer.compound('Blocks',()=>{writer.compound('Palette',()=>g.palette.forEach((id,i)=>{const props=Object.entries(states[i]).sort(([a],[b])=>a.localeCompare(b));writer.int(id+(props.length?'['+props.map(([k,v])=>k+'='+v).join(',')+']':''),i);}));writer.byteArray('Data',varints(g.cells));writer.list('BlockEntities',0,()=>{});});writer.list('Entities',0,()=>{});
   });
  }else throw new Error('Unknown structure format.');
 });
 return gzipSync(writer.bytes(),{level:6});
}
