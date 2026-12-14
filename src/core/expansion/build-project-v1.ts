import {blockById} from '../../data/expansion/blocks-v1';
import {generateShape,offset,validate,type ShapeParams} from './geometry-v1';
export interface Component { id:string; shape:ShapeParams; material:string; x:number;y:number;z:number;rotation:0|90|180|270; hidden?:boolean; mirrorX?:boolean; mirrorZ?:boolean }
export interface BuildProjectV1 {schemaVersion:1;geometryEngineVersion?:1;edition?:'java';gameVersion?:'1.21.1';overlap:'reject'|'replace';components:Component[]}
export type OccupiedBlock={x:number;y:number;z:number;material:string};
export function validateProject(input:unknown):BuildProjectV1{
 if(!input||typeof input!=='object')throw new Error('Invalid project.');
 const project=input as BuildProjectV1;
 if((project.geometryEngineVersion!==undefined&&project.geometryEngineVersion!==1)||(project.edition!==undefined&&project.edition!=='java')||(project.gameVersion!==undefined&&project.gameVersion!=='1.21.1'))throw new Error('Unsupported project version.');
 if(project.schemaVersion!==1||!['reject','replace'].includes(project.overlap)||!Array.isArray(project.components)||project.components.length>16)throw new Error('Invalid project.');
 const ids=new Set<string>();
 for(const c of project.components){
  if(!c||typeof c.id!=='string'||!c.id||c.id.length>128||ids.has(c.id)||!/^minecraft:[a-z0-9_]+$/.test(c.material)||c.material==='minecraft:air'||![0,90,180,270].includes(c.rotation)||![c.x,c.y,c.z].every(n=>Number.isInteger(n)&&Math.abs(n)<=10000))throw new Error('Invalid component.');
  ids.add(c.id);blockById(c.material);if(c.hidden!==undefined&&typeof c.hidden!=='boolean')throw new Error('Invalid visibility.');if([c.mirrorX,c.mirrorZ].some(v=>v!==undefined&&typeof v!=='boolean'))throw new Error('Invalid mirror.');validate(c.shape);
 }
 return {schemaVersion:1,geometryEngineVersion:1,edition:'java',gameVersion:'1.21.1',overlap:project.overlap,components:project.components.map(c=>({id:c.id,shape:{shape:c.shape.shape,width:c.shape.width,height:c.shape.height,depth:c.shape.depth,filled:c.shape.filled,thickness:c.shape.thickness,...(c.shape.openBottom?{openBottom:true}:{})},material:c.material,x:c.x,y:c.y,z:c.z,rotation:c.rotation,hidden:!!c.hidden,mirrorX:!!c.mirrorX,mirrorZ:!!c.mirrorZ}))};
}
export function compose(input:BuildProjectV1):Map<string,OccupiedBlock>{
 const project=validateProject(input),output=new Map<string,OccupiedBlock>();let min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(const c of project.components){if(c.hidden)continue;const s=generateShape(c.shape),{width:w,height:h,depth:d}=s.params;
  for(let y=0;y<h;y++)for(let z=0;z<d;z++)for(let x=0;x<w;x++){
   if(!s.cells[offset(x,y,z,w,d)])continue;
   const mx=c.mirrorX?w-1-x:x,mz=c.mirrorZ?d-1-z:z;
   const [rx,rz]=c.rotation===90?[d-1-mz,mx]:c.rotation===180?[w-1-mx,d-1-mz]:c.rotation===270?[mz,w-1-mx]:[mx,mz];
   const b={x:rx+c.x,y:y+c.y,z:rz+c.z,material:c.material},k=[b.x,b.y,b.z].join(',');
   if(project.overlap==='reject'&&output.has(k))throw new Error('Component collision at '+k);
   output.set(k,b);if(output.size>1_000_000)throw new Error('Project block limit exceeded.');
   [b.x,b.y,b.z].forEach((n,i)=>{min[i]=Math.min(min[i],n);max[i]=Math.max(max[i],n);});
   if(max.reduce((v,n,i)=>v*(n-min[i]+1),1)>2_000_000)throw new Error('Project volume limit exceeded.');
  }
 }
 return output;
}
export function materials(blocks:Iterable<OccupiedBlock>):Map<string,number>{
 const result=new Map<string,number>();for(const b of blocks)result.set(b.material,(result.get(b.material)??0)+1);return result;
}
