import {toOKLab,type RGB} from './palette-v1';
/** Deterministic bounded weighted clustering, alpha composited on white. */
export function extractPalette(data:Uint8ClampedArray,count:number):RGB[]{
 if(data.length%4||!data.length||data.length>128*128*4||!Number.isInteger(count)||count<2||count>12)throw new Error('Invalid image sample or palette size');
 const samples:RGB[]=[];
 for(let i=0;i<data.length;i+=4){const a=data[i+3]/255;if(a<.1)continue;samples.push([0,1,2].map(j=>Math.round(data[i+j]*a+255*(1-a))) as unknown as RGB);}
 if(!samples.length)throw new Error('Image has no visible pixels');
 const lab=samples.map(toOKLab),dist=(a:readonly number[],b:readonly number[])=>a.reduce((s,n,i)=>s+(n-b[i])**2,0);
 const centers:number[][]=[Array.from(lab[Math.floor(lab.length/2)])];
 while(centers.length<count){let far=0,index=0;lab.forEach((p,i)=>{const d=Math.min(...centers.map(c=>dist(p,c)));if(d>far){far=d;index=i;}});if(far<1e-12)break;centers.push(Array.from(lab[index]));}
 let groups:number[][]=[];
 for(let iter=0;iter<8;iter++){groups=centers.map(()=>[]);lab.forEach((p,i)=>{let j=0;for(let k=1;k<centers.length;k++)if(dist(p,centers[k])<dist(p,centers[j]))j=k;groups[j].push(i);});groups.forEach((g,j)=>{if(g.length)centers[j]=[0,1,2].map(k=>g.reduce((s,i)=>s+lab[i][k],0)/g.length);});}
 return groups.filter(g=>g.length).sort((a,b)=>b.length-a.length).map(g=>[0,1,2].map(k=>Math.round(g.reduce((s,i)=>s+samples[i][k],0)/g.length)) as unknown as RGB);
}
