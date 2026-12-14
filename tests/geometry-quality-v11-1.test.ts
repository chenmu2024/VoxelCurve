import {it,expect} from 'vitest';
import {generateShape,offset,archOpening,type ShapeParams} from '../src/core/expansion/geometry-v1';
import {geometryDigest,geometryShare,parseGeometryShare} from '../src/core/expansion/geometry-progress-v1';
import {validateProject,compose} from '../src/core/expansion/build-project-v1';
const p:ShapeParams={shape:'cylinder',width:11,height:12,depth:11,thickness:2,filled:false};
it('opens hollow bases without changing existing closed defaults',()=>{
 for(const shape of ['cone','cylinder'] as const){const closed=generateShape({...p,shape}),open=generateShape({...p,shape,openBottom:true});expect(open.blockCount).toBeLessThan(closed.blockCount);expect(closed.cells[offset(5,0,5,11,11)]).toBe(1);expect(open.cells[offset(5,0,5,11,11)]).toBe(0);expect(open.layerCounts.at(-1)).toBe(closed.layerCounts.at(-1));expect(open.cells.every((v,i)=>v<=closed.cells[i])).toBe(true);}
 expect(()=>generateShape({...p,shape:'sphere',height:11,openBottom:true})).toThrow();expect(()=>generateShape({...p,filled:true,openBottom:true})).toThrow();
});
it('shares and composes open-base shapes and hashes actual cells',async()=>{
 const open={...p,openBottom:true};expect(parseGeometryShare(geometryShare(open))).toEqual(open);expect(parseGeometryShare(geometryShare(p))).toEqual(p);
 const a=generateShape(p),b=generateShape(open);expect(await geometryDigest(a)).not.toBe(await geometryDigest(b));expect(await geometryDigest(a)).toBe(await geometryDigest(generateShape(p)));
 const modified={...a,cells:a.cells.slice()};modified.cells[0]^=1;expect(await geometryDigest(modified)).not.toBe(await geometryDigest(a));
 const project=validateProject({schemaVersion:1,overlap:'reject',components:[{id:'x',shape:open,material:'minecraft:stone',x:0,y:0,z:0,rotation:0}]});expect(project.components[0].shape.openBottom).toBe(true);expect(compose(project).size).toBe(b.blockCount);
});
it('measures actual center clearance in an arch and reports zero when filled',()=>{
 const a=generateShape({...p,shape:'arch',width:15,height:18,depth:3,thickness:1});const opening=archOpening(a)!;expect(opening.width).toBeGreaterThan(0);expect(opening.height).toBeGreaterThan(0);expect(opening.depth).toBe(3);
 expect(a.cells[offset(7,opening.height,1,15,3)]).toBe(1);expect(archOpening(generateShape({...a.params,filled:true}))?.width).toBe(0);
});
