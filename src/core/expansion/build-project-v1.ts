import {blockById} from '../../data/expansion/blocks-v1';
import {generateShape,offset,type ShapeParams} from './geometry-v1';
export interface Component { id:string; shape:ShapeParams; material:string; x:number;y:number;z:number;rotation:0|90|180|270; hidden?:boolean; mirrorX?:boolean; mirrorZ?:boolean }
export interface BuildProjectV1 {schemaVersion:1;overlap:'reject'|'replace';components:Component[]}
export type OccupiedBlock={x:number;y:number;z:number;material:string};
export function compose(project:BuildProjectV1):Map<string,OccupiedBlock>{
 if(project.schemaVersion!==1||!['reject','replace'].includes(project.overlap)||!Array.isArray(project.components)||project.components.length>16)throw new Error('Invalid project.');
 const output=new Map<string,OccupiedBlock>(),ids=new Set<string>();let min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(const c of project.components){
  if(typeof c.id!=='string'||!c.id||ids.has(c.id)||!/^minecraft:[a-z0-9_]+$/.test(c.material)||c.material==='minecraft:air'||![0,90,180,270].includes(c.rotation)||![c.x,c.y,c.z].every(n=>Number.isInteger(n)&&Math.abs(n)<=10000))throw new Error('Invalid component.');
  ids.add(c.id);blockById(c.material);if(c.hidden!==undefined&&typeof c.hidden!=='boolean')throw new Error('Invalid visibility.');if([c.mirrorX,c.mirrorZ].some(v=>v!==undefined&&typeof v!=='boolean'))throw new Error('Invalid mirror.');if(c.hidden)continue;const s=generateShape(c.shape),{width:w,height:h,depth:d}=s.params;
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
