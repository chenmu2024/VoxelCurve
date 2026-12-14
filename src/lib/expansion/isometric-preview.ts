import type {BuildGrid} from '../../core/expansion/build-grid-v1';
import {blockById} from '../../data/expansion/blocks-v1';
/** Fixed camera looking from +x,+z,+y. Returns false if face budget exceeded. */
export function drawIsometric(ctx:CanvasRenderingContext2D,g:BuildGrid):boolean{
 const [w,h,d]=g.size,faces:{x:number;y:number;z:number;face:0|1|2;color:string}[]=[];
 const cell=(x:number,y:number,z:number)=>x>=0&&x<w&&y>=0&&y<h&&z>=0&&z<d?g.cells[x+z*w+y*w*d]:0;
 const colors=g.palette.map((id,i)=>i?blockById(id).hex:'#fff');
 for(let y=0;y<h;y++)for(let z=0;z<d;z++)for(let x=0;x<w;x++){const id=cell(x,y,z);if(!id)continue;if(!cell(x,y+1,z))faces.push({x,y,z,face:0,color:colors[id]});if(!cell(x+1,y,z))faces.push({x,y,z,face:1,color:colors[id]});if(!cell(x,y,z+1))faces.push({x,y,z,face:2,color:colors[id]});if(faces.length>30000)return false;}
 faces.sort((a,b)=>(a.x+a.y+a.z)-(b.x+b.y+b.z)||a.y-b.y||a.face-b.face);
 const scale=Math.min(540/(w+d),540/(h+(w+d)/2)),ox=300+(d-w)*scale/2,oy=30+h*scale;
 const p=(x:number,y:number,z:number)=>[ox+(x-z)*scale,oy+(x+z)*scale/2-y*scale];
 ctx.fillStyle='#fff';ctx.fillRect(0,0,600,600);
 for(const f of faces){const {x,y,z}=f,points=f.face===0?[[x,y+1,z],[x+1,y+1,z],[x+1,y+1,z+1],[x,y+1,z+1]]:f.face===1?[[x+1,y,z],[x+1,y,z+1],[x+1,y+1,z+1],[x+1,y+1,z]]:[[x,y,z+1],[x+1,y,z+1],[x+1,y+1,z+1],[x,y+1,z+1]];
 ctx.beginPath();points.forEach((v,i)=>{const [a,b]=p(v[0],v[1],v[2]);if(i)ctx.lineTo(a,b);else ctx.moveTo(a,b);});ctx.closePath();ctx.fillStyle=f.color;ctx.fill();if(f.face){ctx.fillStyle=f.face===1?'rgba(0,0,0,.23)':'rgba(0,0,0,.10)';ctx.fill();}if(scale>=5){ctx.strokeStyle='rgba(0,0,0,.12)';ctx.lineWidth=.5;ctx.stroke();}}
 return true;
}
