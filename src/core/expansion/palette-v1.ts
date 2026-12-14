/** Pure color math, separate from the versioned/licensed block catalogue. */
export type RGB=readonly [number,number,number];
export type Lab=readonly [number,number,number];
export interface ColorRecord {id:string;rgb:RGB}
export function toOKLab(rgb:RGB):Lab{
 if(rgb.length!==3||rgb.some(n=>!Number.isFinite(n)||n<0||n>255))throw new Error('Invalid RGB');
 const [r,g,b]=rgb.map(n=>{const c=n/255;return c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4});
 const l=Math.cbrt(0.4122214708*r+0.5363325363*g+0.0514459929*b),m=Math.cbrt(0.2119034982*r+0.6806995451*g+0.1073969566*b),s=Math.cbrt(0.0883024619*r+0.2817188376*g+0.6299787005*b);
 return [0.2104542553*l+0.793617785*m-0.0040720468*s,1.9779984951*l-2.428592205*m+0.4505937099*s,0.0259040371*l+0.7827717662*m-0.808675766*s];
}
function nearestLab(target:Lab,records:readonly ColorRecord[],exclude:ReadonlySet<string>=new Set()):ColorRecord{
 let best:ColorRecord|undefined,dist=Infinity;
 for(const r of records){if(exclude.has(r.id))continue;const v=toOKLab(r.rgb),d=v.reduce((sum,n,i)=>sum+(n-target[i])**2,0);if(d<dist||(d===dist&&best&&r.id<best.id)){best=r;dist=d;}}
 if(!best)throw new Error('No eligible blocks');return best;
}
export function nearestBlock(rgb:RGB,records:readonly ColorRecord[]):ColorRecord{return nearestLab(toOKLab(rgb),records);}
export function gradient(from:RGB,to:RGB,steps:number,records:readonly ColorRecord[],unique=false):ColorRecord[]{
 if(!Number.isInteger(steps)||steps<2||steps>32)throw new Error('Gradient steps must be 2–32');
 const a=toOKLab(from),b=toOKLab(to),used=new Set<string>(),result:ColorRecord[]=[];
 for(let i=0;i<steps;i++){const t=i/(steps-1),lab=a.map((n,j)=>n+(b[j]-n)*t) as unknown as Lab;const r=nearestLab(lab,records,used);result.push(r);if(unique)used.add(r.id);}
 return result;
}

/** Explicit endpoints must be in the eligible family. Reserve the end block before selecting interior steps. */
export function gradientWithEndpoints(from:RGB,to:RGB,steps:number,records:readonly ColorRecord[],unique=false,startId='',endId=''):ColorRecord[]{
 if(!Number.isInteger(steps)||steps<2||steps>32)throw new Error('Gradient steps must be 2–32');
 const start=startId?records.find(b=>b.id===startId):undefined,end=endId?records.find(b=>b.id===endId):undefined;
 if((startId&&!start)||(endId&&!end))throw new Error('Choose endpoint blocks within the selected family.');
 if(unique&&start&&end&&start.id===end.id)throw new Error('Distinct endpoints must be different blocks.');
 const a=toOKLab(start?.rgb??from),b=toOKLab(end?.rgb??to),used=new Set<string>(),result:ColorRecord[]=[];
 if(unique&&end)used.add(end.id);
 for(let i=0;i<steps;i++){const t=i/(steps-1),lab=a.map((n,j)=>n+(b[j]-n)*t) as unknown as Lab;const v=(i===0?start:i===steps-1?end:undefined)??nearestLab(lab,records,used);result.push(v);if(unique)used.add(v.id);}
 return result;
}
