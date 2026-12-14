import {compose,materials,type BuildProjectV1} from './build-project-v1';
export interface BuildGrid {origin:[number,number,number];size:[number,number,number];palette:string[];cells:Uint16Array;count:number;materials:[string,number][]}
export function gridFor(project:BuildProjectV1):BuildGrid{
 const map=compose(project),origin:[number,number,number]=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(const b of map.values())[b.x,b.y,b.z].forEach((n,i)=>{origin[i]=Math.min(origin[i],n);max[i]=Math.max(max[i],n);});
 if(!map.size)return {origin:[0,0,0],size:[1,1,1],palette:['minecraft:air'],cells:new Uint16Array(1),count:0,materials:[]};
 const size=max.map((n,i)=>n-origin[i]+1) as [number,number,number],counts=materials(map.values()),palette=['minecraft:air',...counts.keys()],lookup=new Map(palette.map((id,i)=>[id,i])),[w,h,d]=size,cells=new Uint16Array(w*h*d);
 for(const b of map.values())cells[b.x-origin[0]+(b.z-origin[2])*w+(b.y-origin[1])*w*d]=lookup.get(b.material)!;
 return {origin,size,palette,cells,count:map.size,materials:[...counts]};
}
