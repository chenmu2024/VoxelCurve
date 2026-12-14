import {describe,it,expect} from 'vitest';
import {generateShape,type ShapeParams} from '../src/core/expansion/geometry-v1';
import {geometryShare,parseGeometryShare,validProgress,progressStats} from '../src/core/expansion/geometry-progress-v1';
import {compose,type Component} from '../src/core/expansion/build-project-v1';
import {paletteTransfer,geometryTransfer} from '../src/core/expansion/build-transfer-v1';
const p:ShapeParams={shape:'sphere',width:11,height:11,depth:11,filled:false,thickness:1};
describe('V11 integration',()=>{
 it('round-trips geometry and rejects incorrect dimensions',()=>{expect(parseGeometryShare(geometryShare(p))).toEqual(p);expect(parseGeometryShare('#g1-sphere-11-12-11-hollow-1')).toBeUndefined();});
 it('deduplicates and validates completed layers',()=>{const r=generateShape(p);expect(validProgress([0,0,-1,11,'2'],r)).toEqual([0]);expect(progressStats(r,[0,0]).completed).toBe(r.layerCounts[0]);expect(progressStats(r,Array.from({length:11},(_,i)=>i)).percent).toBe(100);});
 it('mirrors asymmetric stairs before rotation without changing volume',()=>{const c:Component={id:'x',shape:{shape:'stairs',width:3,height:6,depth:6,filled:true,thickness:1},material:'minecraft:stone',x:0,y:0,z:0,rotation:0};const a=compose({schemaVersion:1,overlap:'reject',components:[c]});const b=compose({schemaVersion:1,overlap:'reject',components:[{...c,mirrorZ:true}]});expect(a.size).toBe(b.size);for(const v of a.values())expect(b.has([v.x,v.y,5-v.z].join(','))).toBe(true);});
 it('validates exact transferred IDs and shapes',()=>{expect(paletteTransfer(['minecraft:stone','minecraft:stone','minecraft:oak_planks'])).toEqual(['minecraft:stone','minecraft:oak_planks']);expect(()=>paletteTransfer(['minecraft:unknown'])).toThrow();expect(geometryTransfer({shape:p,material:'minecraft:stone'})).toEqual({shape:p,material:'minecraft:stone'});});
});
