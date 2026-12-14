import type {BuildGrid} from './build-grid-v1';
export async function buildProgressIdentity(grid:BuildGrid){
 const [w,h,d]=grid.size,counts=Array<number>(h).fill(0),plane=w*d;
 const palette=[...grid.palette].sort(),indices=new Map(palette.map((id,i)=>[id,i])),remap=grid.palette.map(id=>indices.get(id)!);
 const head=new TextEncoder().encode(JSON.stringify({version:1,origin:grid.origin,size:grid.size,palette}));
 const bytes=new Uint8Array(head.length+1+grid.cells.length*2),view=new DataView(bytes.buffer);bytes.set(head);
 for(let i=0;i<grid.cells.length;i++){const n=grid.cells[i];if(n)counts[Math.floor(i/plane)]++;view.setUint16(head.length+1+i*2,remap[n]);}
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
 return {key:Array.from(digest,n=>n.toString(16).padStart(2,'0')).join(''),counts};
}
export function completedLayers(value:unknown,counts:readonly number[]):number[]{
 if(!Array.isArray(value))return [];return [...new Set(value.filter((n):n is number=>Number.isInteger(n)&&n>=0&&n<counts.length&&counts[n]>0))].sort((a,b)=>a-b);
}
export function constructionProgress(counts:readonly number[],layers:readonly number[]){
 const total=counts.reduce((a,b)=>a+b,0),done=completedLayers(layers,counts).reduce((n,y)=>n+counts[y],0);
 return {done,total,percent:total?100*done/total:0};
}
