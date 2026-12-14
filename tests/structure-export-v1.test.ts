import {describe,it,expect} from 'vitest';
import {gunzipSync} from 'fflate';
import {exportStructure} from '../src/lib/expansion/structure-export-v1';
import {BLOCKS} from '../src/data/expansion/blocks-v1';
import type {BuildGrid} from '../src/core/expansion/build-grid-v1';
// Independent NBT reader: no shared writer/packing helpers.
type Tag=number|string|bigint|Uint8Array|Tag[]|{[k:string]:Tag};
function readNbt(bytes:Uint8Array){
 const data=gunzipSync(bytes),v=new DataView(data.buffer,data.byteOffset,data.byteLength);let p=0;
 function u(){return v.getUint8(p++);}function s(){const n=v.getUint16(p);p+=2;return n;}function i(){const n=v.getInt32(p);p+=4;return n;}
 function str(){const n=s(),x=new TextDecoder().decode(data.subarray(p,p+n));p+=n;return x;}
 function payload(t:number):Tag{switch(t){case 2:return s();case 3:return i();case 8:return str();case 7:{const n=i(),a=data.slice(p,p+n);p+=n;return a;}case 9:{const kind=u(),n=i();return Array.from({length:n},()=>payload(kind));}case 10:{const o:Record<string,Tag>={};for(let k=u();k!==0;k=u())o[str()]=payload(k);return o;}case 11:return Array.from({length:i()},()=>i());case 12:return Array.from({length:i()},()=>{const n=v.getBigUint64(p);p+=8;return n;});default:throw Error('Unexpected tag '+t);}}
 expect(u()).toBe(10);expect(str()).toBe('');const root=payload(10);expect(p).toBe(data.length);return root as Record<string,Tag>;
}
const obj=(x:Tag)=>x as Record<string,Tag>;
function fixture(palette:string[]):BuildGrid{const cells=Uint16Array.from({length:150},(_,i)=>i%palette.length);return {origin:[-7,4,-9],size:[5,5,6],palette,cells,count:cells.filter(Boolean).length,materials:[]};}
describe('V11 structure files',()=>{
 for(const palette of [['minecraft:air','minecraft:stone','minecraft:basalt','minecraft:oak_planks','minecraft:gold_block'],['minecraft:air',...BLOCKS.map(b=>b.id)]])it('reads both formats cell by cell, palette '+palette.length,()=>{
  const g=fixture(palette),l=readNbt(exportStructure(g,'litematic')),main=obj(obj(l.Regions).Main),lp=main.BlockStatePalette as Tag[],longs=main.BlockStates as bigint[];
  expect(l.Version).toBe(7);expect(l.SubVersion).toBe(1);expect(l.MinecraftDataVersion).toBe(3955);expect(obj(main.Position)).toEqual({x:0,y:0,z:0});expect(obj(main.Size)).toEqual({x:5,y:5,z:6});expect(lp.map(x=>obj(x).Name)).toEqual(palette);expect(obj(lp[palette.indexOf('minecraft:basalt')]).Properties).toEqual({axis:'y'});
  const bits=Math.max(2,Math.ceil(Math.log2(palette.length)));for(let n=0;n<g.cells.length;n++){let value=0;for(let b=0;b<bits;b++){const bit=n*bits+b;value+=Number((longs[Math.floor(bit/64)]>>BigInt(bit%64))&1n)*2**b;}expect(value).toBe(g.cells[n]);}
  const sc=obj(readNbt(exportStructure(g,'schem')).Schematic),blocks=obj(sc.Blocks),sp=obj(blocks.Palette),bytes=blocks.Data as Uint8Array;expect(sc.Version).toBe(3);expect(sc.DataVersion).toBe(3955);expect([sc.Width,sc.Height,sc.Length]).toEqual(g.size);expect(sc.Offset).toEqual([0,0,0]);expect(sp['minecraft:basalt[axis=y]']).toBe(palette.indexOf('minecraft:basalt'));
  let p=0;for(const n of g.cells){let v=0,shift=0,b:number;do{b=bytes[p++];v|=(b&127)<<shift;shift+=7;}while(b&128);expect(v).toBe(n);}expect(p).toBe(bytes.length);
 });
 it('rejects unknown materials, invalid palette indices and empty grids',()=>{const g=fixture(['minecraft:air','minecraft:stone']);expect(()=>exportStructure({...g,palette:['minecraft:air','minecraft:unknown']},'schem')).toThrow();const bad=g.cells.slice();bad[0]=100;expect(()=>exportStructure({...g,cells:bad},'litematic')).toThrow();expect(()=>exportStructure({...g,cells:new Uint16Array(150),count:0},'schem')).toThrow();});
});
