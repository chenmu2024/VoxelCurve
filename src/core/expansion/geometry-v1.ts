/** Independent V11 voxel engine. Does not change Geometry V4. Coordinates: x,z horizontal; y up. */
export const EXPANSION_GEOMETRY_VERSION = 1;
export const SHAPES = ['sphere','ellipsoid','arch','cone','cylinder','pyramid','torus','spiral','wall','foundation','roof','stairs','tower','hemisphere'] as const;
export type Shape = typeof SHAPES[number];
export interface ShapeParams { shape: Shape; width:number; height:number; depth:number; thickness:number; filled:boolean; openBottom?:boolean }
export interface ShapeResult { params:ShapeParams; cells:Uint8Array; blockCount:number; layerCounts:number[] }
export interface RowSpan { y:number; z:number; start:number; end:number }
export function validate(p:ShapeParams):void {
  if (!SHAPES.includes(p.shape) || typeof p.filled !== 'boolean') throw new Error('Invalid shape');
  if(p.openBottom!==undefined&&typeof p.openBottom!=='boolean')throw new Error('Invalid base option.');
  if(p.openBottom&&(p.filled||!['cone','cylinder','hemisphere'].includes(p.shape)))throw new Error('An open base is available for hollow cones, cylinders and hemispheres only.');
  const min=['wall','foundation','roof','stairs','tower'].includes(p.shape)?1:3;
  for (const n of [p.width,p.height,p.depth]) if (!Number.isInteger(n)||n<min||n>128) throw new Error('Dimensions must be integers from '+min+' to 128.');
  if (p.width*p.height*p.depth>2_000_000) throw new Error('Volume limit: 2,000,000 cells.');
  if (!Number.isInteger(p.thickness)||p.thickness<1||p.thickness>16) throw new Error('Thickness must be 1–16 blocks.');
  if (p.shape==='sphere' && (p.width!==p.height||p.width!==p.depth)) throw new Error('Sphere dimensions must match.');
}
export function offset(x:number,y:number,z:number,w:number,d:number){return x+z*w+y*w*d;}
function inside(p:ShapeParams,x:number,y:number,z:number):boolean {
  const nx=(2*x+1-p.width)/p.width, ny=(2*y+1-p.height)/p.height, nz=(2*z+1-p.depth)/p.depth;
  const rr=nx*nx+nz*nz, t=1-y/(p.height-1), eps=1e-12;
  switch(p.shape){
    case 'wall':case 'foundation':return true;
    case 'roof': {const ridge=Math.floor((1-Math.abs(nx))*p.height);return y===Math.min(p.height-1,ridge)||(p.filled&&y<ridge)||(!p.filled&&y<ridge&&y>ridge-p.thickness);}
    case 'stairs':return y<=Math.min(p.height-1,Math.floor(z*p.height/p.depth));
    case 'tower': {const innerW=Math.max(0,p.width-2*p.thickness),innerD=Math.max(0,p.depth-2*p.thickness);return rr<=1+eps&&(p.filled||innerW===0||innerD===0||((2*x+1-p.width)/innerW)**2+((2*z+1-p.depth)/innerD)**2>1+eps);}

    case 'sphere':case 'ellipsoid':return rr+ny*ny<=1+eps;
    case 'hemisphere':return rr+((y+.5)/p.height)**2<=1+eps;
    case 'cylinder':return rr<=1+eps;
    case 'cone': {const radius=Math.max(t,1/Math.min(p.width,p.depth));return rr<=radius*radius+eps || (y===p.height-1&&Math.abs(2*x+1-p.width)<=1&&Math.abs(2*z+1-p.depth)<=1);}
    case 'pyramid':return Math.abs(nx)<=Math.max(t,1/p.width)+eps&&Math.abs(nz)<=Math.max(t,1/p.depth)+eps;
    case 'torus': {const q=(Math.sqrt(rr)-0.65)/0.35;return q*q+ny*ny<=1+eps;}
    case 'spiral': {const a=y/(p.height-1)*Math.PI*4;const cx=(p.width-1)/2+Math.cos(a)*(p.width-3)/2,cz=(p.depth-1)/2+Math.sin(a)*(p.depth-3)/2;return Math.hypot(x-cx,z-cz)<=Math.max(1,p.thickness);}
    case 'arch': {
      const spring=Math.max(0,p.height-Math.ceil(p.width/2));
      const roof=Math.max(1,p.height-spring);
      const upper=y<spring||nx*nx+((y-spring+0.5)/roof)**2<=1+eps;
      const innerWidth=p.width-2*p.thickness, innerHeight=roof-p.thickness;
      const hole=innerWidth>0&&Math.abs(x-(p.width-1)/2)<innerWidth/2&&(y<spring||(innerHeight>0&&((2*x+1-p.width)/innerWidth)**2+((y-spring+0.5)/innerHeight)**2<=1+eps));
      return upper&&(p.filled||!hole);
    }
  }
}
export function generateShape(input:ShapeParams):ShapeResult {
  validate(input);const p={...input};const {width:w,height:h,depth:d}=p, plane=w*d;
  const cells=new Uint8Array(w*h*d);
  for(let y=0;y<h;y++)for(let z=0;z<d;z++)for(let x=0;x<w;x++)if(inside(p,x,y,z))cells[offset(x,y,z,w,d)]=1;
  // A hollow shell is outer volume minus its repeated six-neighbour erosion.
  if(!p.filled&&!['arch','spiral','wall','foundation','roof','stairs','tower'].includes(p.shape)){
    let interior=cells.slice();
    for(let step=0;step<p.thickness;step++){
      const next=new Uint8Array(cells.length);
      for(let y=p.openBottom?0:1;y<h-1;y++)for(let z=1;z<d-1;z++)for(let x=1;x<w-1;x++){
        const i=offset(x,y,z,w,d);
        if(interior[i]&&interior[i-1]&&interior[i+1]&&interior[i-w]&&interior[i+w]&&interior[y===0?i:i-plane]&&interior[i+plane])next[i]=1;
      }
      interior=next;
    }
    for(let i=0;i<cells.length;i++)if(interior[i])cells[i]=0;
  }
  const layerCounts=Array<number>(h).fill(0);let blockCount=0;
  for(let i=0;i<cells.length;i++)if(cells[i]){blockCount++;layerCounts[Math.floor(i/plane)]++;}
  if(blockCount>1_000_000)throw new Error('Occupied block limit: 1,000,000.');
  return {params:p,cells,blockCount,layerCounts};
}
export function* spans(result:ShapeResult, layer?:number):Generator<RowSpan>{
  const {width:w,height:h,depth:d}=result.params;
  if(layer!==undefined&&(!Number.isInteger(layer)||layer<0||layer>=h))throw new Error('Invalid layer.');
  for(let y=layer??0;y<(layer===undefined?h:layer+1);y++)for(let z=0;z<d;z++){
    let start=-1;
    for(let x=0;x<=w;x++){const occupied=x<w&&result.cells[offset(x,y,z,w,d)]===1;
      if(occupied&&start<0)start=x;
      if(!occupied&&start>=0){yield {y,z,start,end:x-1};start=-1;}
    }
  }
}
export function buildText(result:ShapeResult):string {
 const p=result.params;
 return ['VoxelCurve expansion geometry V1',p.shape+' '+p.width+' × '+p.height+' × '+p.depth,'Total blocks: '+result.blockCount,...(['cone','cylinder','hemisphere'].includes(p.shape)?['Base: '+(p.openBottom?'open':'closed')]:[]),'Coordinates are zero-based: y = layer, z = row, x = column.','y,z,x start,x end,blocks',...Array.from(spans(result),s=>[s.y,s.z,s.start,s.end,s.end-s.start+1].join(','))].join('\n');
}

/** Report the measured central clear doorway, rather than the theoretical bounding box. */
export function archOpening(result:ShapeResult):{width:number;height:number;depth:number}|undefined{
 const {shape,width:w,height:h,depth:d}=result.params;if(shape!=='arch')return;
 const air=(x:number,y:number)=>{for(let z=0;z<d;z++)if(result.cells[offset(x,y,z,w,d)])return false;return true;};
 const center=Math.floor((w-1)/2),rightCenter=Math.ceil((w-1)/2);
 if(!air(center,0)||!air(rightCenter,0))return {width:0,height:0,depth:d};
 let left=center,right=rightCenter;
 while(left>0&&air(left-1,0))left--;while(right<w-1&&air(right+1,0))right++;
 if(left===0||right===w-1)return {width:0,height:0,depth:d};
 let height=0;while(height<h&&air(center,height)&&air(rightCenter,height))height++;
 if(height===h)return {width:0,height:0,depth:d};
 return {width:right-left+1,height,depth:d};
}
