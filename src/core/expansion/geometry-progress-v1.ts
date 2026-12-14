import {validate,type ShapeParams,type ShapeResult} from './geometry-v1';
export function geometryKey(p:ShapeParams){validate(p);return ['g1',p.shape,p.width,p.height,p.depth,p.filled?'filled':'hollow',p.thickness,...(p.openBottom?['open']:[])].join('-');}
export function geometryShare(p:ShapeParams){return '#'+geometryKey(p);}
export function parseGeometryShare(hash:string):ShapeParams|undefined{
 const m=/^#g1-([a-z]+)-(\d{1,3})-(\d{1,3})-(\d{1,3})-(filled|hollow)-(\d{1,2})(-open)?$/.exec(hash);if(!m)return;
 const p:ShapeParams={shape:m[1] as ShapeParams['shape'],width:Number(m[2]),height:Number(m[3]),depth:Number(m[4]),filled:m[5]==='filled',thickness:Number(m[6]),...(m[7]?{openBottom:true}:{})};try{validate(p);return p;}catch{return;}
}
export function validProgress(value:unknown,result:ShapeResult):number[]{
 if(!Array.isArray(value))return [];return [...new Set(value.filter((n):n is number=>Number.isInteger(n)&&n>=0&&n<result.params.height&&result.layerCounts[n]>0))].sort((a,b)=>a-b);
}
export function progressStats(result:ShapeResult,layers:readonly number[]){const completed=validProgress(layers,result).reduce((n,y)=>n+result.layerCounts[y],0);return {completed,total:result.blockCount,percent:result.blockCount?100*completed/result.blockCount:0};}

/** Include actual occupied cells in the identity, not just the requested dimensions. */
export async function geometryDigest(result:ShapeResult):Promise<string>{
 const head=new TextEncoder().encode(geometryKey(result.params)+'\n');
 const bytes=new Uint8Array(head.length+result.cells.length);bytes.set(head);bytes.set(result.cells,head.length);
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
 return Array.from(digest,n=>n.toString(16).padStart(2,'0')).join('');
}
