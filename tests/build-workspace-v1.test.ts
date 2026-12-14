import {describe,it,expect} from 'vitest';
import {generateShape,type ShapeParams} from '../src/core/expansion/geometry-v1';
import {gridFor} from '../src/core/expansion/build-grid-v1';
import {materialPlan} from '../src/core/expansion/material-plan-v1';
import type {Component} from '../src/core/expansion/build-project-v1';
const shape:ShapeParams={shape:'foundation',width:5,height:1,depth:4,filled:true,thickness:1};
const c:Component={id:'base',shape,x:-3,y:0,z:2,rotation:0,material:'minecraft:stone_bricks'};
describe('build workspace',()=>{
 it('makes a one-layer rectangular foundation',()=>expect(generateShape(shape).blockCount).toBe(20));
 it('normalizes negative origin and uses correct palette',()=>{const g=gridFor({schemaVersion:1,overlap:'reject',components:[c]});expect(g.origin).toEqual([-3,0,2]);expect(g.size).toEqual([5,1,4]);expect(g.cells.every(n=>n===1)).toBe(true);expect(g.materials).toEqual([['minecraft:stone_bricks',20]]);});
 it('excludes hidden components',()=>expect(gridFor({schemaVersion:1,overlap:'reject',components:[{...c,hidden:true}]}).count).toBe(0));
 it('rejects unknown block IDs',()=>expect(()=>gridFor({schemaVersion:1,overlap:'reject',components:[{...c,material:'minecraft:unknown_block'}]})).toThrow());
 it('expands recipes and accounts for surplus',()=>{const p=materialPlan(new Map([['minecraft:deepslate_tiles',5]]),{},0);expect(p.ingredients).toEqual([{id:'cobbled_deepslate',count:8}]);expect(p.remaining).toContainEqual({id:'deepslate_tiles',count:3});});
 it('reserves finished material inventory before recursive usage',()=>{const p=materialPlan(new Map([['minecraft:stone_bricks',4],['minecraft:stone',4]]),{'minecraft:stone':4});expect(p.ingredients).toEqual([{id:'cobblestone',count:4}]);});
});

import {validateProject} from '../src/core/expansion/build-project-v1';
import {buildProgressIdentity,completedLayers,constructionProgress} from '../src/core/expansion/build-progress-v1';
describe('project state integrity',()=>{
 it('normalizes legacy project version and validates hidden shapes',()=>{const p=validateProject({schemaVersion:1,overlap:'reject',components:[c]});expect(p.gameVersion).toBe('1.21.1');expect(p.geometryEngineVersion).toBe(1);expect(()=>validateProject({...p,gameVersion:'1.20.4'})).toThrow();expect(()=>validateProject({...p,components:[{...c,hidden:true,shape:{...shape,width:999}}]})).toThrow();});
 it('identifies exact material grid and restores only legal completed layers',async()=>{const p={schemaVersion:1,overlap:'reject',components:[c]} as const;const g=gridFor({...p,components:[c]}),a=await buildProgressIdentity(g);expect(a.counts).toEqual([20]);expect(completedLayers([0,0,1,-1,'0'],a.counts)).toEqual([0]);expect(constructionProgress(a.counts,[0])).toEqual({done:20,total:20,percent:100});const changed=await buildProgressIdentity(gridFor({...p,components:[{...c,material:'minecraft:oak_planks'}]}));expect(changed.key).not.toBe(a.key);expect((await buildProgressIdentity(g)).key).toBe(a.key);});
});
