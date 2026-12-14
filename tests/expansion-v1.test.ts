import {describe,it,expect} from 'vitest';
import {generateShape,spans,offset,type ShapeParams} from '../src/core/expansion/geometry-v1';
import {compose,materials,type Component} from '../src/core/expansion/build-project-v1';
import {nearestBlock,gradient,toOKLab} from '../src/core/expansion/palette-v1';
const params:ShapeParams={shape:'sphere',width:9,height:9,depth:9,thickness:1,filled:false};
describe('V11 isolated geometry',()=>{
 for(const n of [3,4,9,10,21])it('sphere symmetry and matching row counts '+n,()=>{
 const s=generateShape({...params,width:n,height:n,depth:n});
 expect(s.layerCounts.reduce((a,b)=>a+b,0)).toBe(s.blockCount);
 expect(Array.from(spans(s)).reduce((a,b)=>a+b.end-b.start+1,0)).toBe(s.blockCount);
 for(let y=0;y<n;y++)for(let z=0;z<n;z++)for(let x=0;x<n;x++)expect(s.cells[offset(x,y,z,n,n)]).toBe(s.cells[offset(n-1-x,n-1-y,n-1-z,n,n)]);
 });
 it('thick shell increases occupied blocks',()=>{
 const a=generateShape(params),b=generateShape({...params,thickness:2}),c=generateShape({...params,filled:true});expect(a.blockCount).toBeLessThan(b.blockCount);expect(b.blockCount).toBeLessThan(c.blockCount);
 expect(a.cells[offset(4,4,4,9,9)]).toBe(0);
 });
 it('rejects invalid dimensions and unbounded volume',()=>{expect(()=>generateShape({...params,width:NaN})).toThrow();expect(()=>generateShape({...params,width:128,height:128,depth:128})).toThrow();});
 it('arch has a doorway and cone has an apex',()=>{
 const a=generateShape({...params,shape:'arch',depth:3,height:12});expect(a.cells[offset(4,0,1,9,3)]).toBe(0);
 const c=generateShape({...params,shape:'cone',filled:true});expect(c.layerCounts[8]).toBeGreaterThan(0);expect(c.layerCounts[0]).toBeGreaterThan(c.layerCounts[8]);
 });
});
describe('V11 composition',()=>{
 const c:Component={id:'one',shape:params,material:'minecraft:stone',x:0,y:0,z:0,rotation:0};
 it('rejects overlap; replacement counts each block once',()=>{const b={...c,id:'two',material:'minecraft:oak_planks'};expect(()=>compose({schemaVersion:1,overlap:'reject',components:[c,b]})).toThrow();const result=compose({schemaVersion:1,overlap:'replace',components:[c,b]});expect(result.size).toBe(generateShape(params).blockCount);expect(materials(result.values()).get(b.material)).toBe(result.size);});
 it('rotation preserves block count',()=>{const a={...c,shape:{...params,shape:'ellipsoid' as const,depth:5},rotation:90 as const};expect(compose({schemaVersion:1,overlap:'reject',components:[a]}).size).toBe(generateShape(a.shape).blockCount);});
});
describe('V11 color math',()=>{
 const blocks=[{id:'black',rgb:[0,0,0] as const},{id:'white',rgb:[255,255,255] as const}];
 it('matches exact colors and endpoints',()=>{expect(nearestBlock([255,255,255],blocks).id).toBe('white');expect(gradient([0,0,0],[255,255,255],2,blocks).map(b=>b.id)).toEqual(['black','white']);expect(toOKLab([0,0,0])).toEqual([0,0,0]);});
 it('rejects impossible distinct gradients',()=>expect(()=>gradient([0,0,0],[255,255,255],3,blocks,true)).toThrow());
});
