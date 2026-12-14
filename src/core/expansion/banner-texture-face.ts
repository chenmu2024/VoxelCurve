import {DYE_COLORS,PATTERNS,validateBanner,type BannerDesignV1,type Pattern,type Dye} from './banner-v1';
export const TEXTURE_NAMES=['base',...PATTERNS] as const;
export type TextureName='base'|Pattern;
export type FaceTextures={width:number;height:number;pixels:ReadonlyMap<TextureName,Uint8ClampedArray>};
export function pngFaceScale(bytes:Uint8Array){
 const sig=[137,80,78,71,13,10,26,10];
 if(bytes.length<33||bytes.length>1024*1024||sig.some((b,i)=>bytes[i]!==b))throw Error('Expected a PNG under 1 MB');
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 if(v.getUint32(8)!==13||v.getUint32(12)!==0x49484452)throw Error('Invalid PNG header');
 const w=v.getUint32(16),h=v.getUint32(20);
 if(w!==h||![64,128,256].includes(w))throw Error('Use square 64, 128 or 256 pixel Java texture atlases');
 return w/64;
}
export function faceCrop(shield:boolean,scale:number){
 if(![1,2,4].includes(scale))throw Error('Unsupported texture scale');
 return {x:scale,y:scale,width:(shield?12:20)*scale,height:(shield?22:40)*scale};
}
function rgb(dye:Dye){const n=parseInt(DYE_COLORS[dye].slice(1),16);return [n>>16&255,n>>8&255,n&255];}
/** Flat sRGB color multiplication + source-over alpha. No client lighting, UV back face or shaders. */
export function composeTextureFace(design:BannerDesignV1,texture:FaceTextures){
 const d=validateBanner(design),{width,height,pixels}=texture;
 if(d.edition!=='java'||!['20x40','40x80','80x160','12x22','24x44','48x88'].includes(width+'x'+height))throw Error('Invalid local texture face');
 const out=new Uint8ClampedArray(width*height*4),bg=rgb(d.base);
 for(let i=0;i<out.length;i+=4){out[i]=bg[0];out[i+1]=bg[1];out[i+2]=bg[2];out[i+3]=255;}
 const layers=[{pattern:'base' as const,dye:d.base},...d.layers];
 for(const layer of layers){const src=pixels.get(layer.pattern);if(!src||src.length!==out.length)throw Error('Missing or invalid texture '+layer.pattern);const color=rgb(layer.dye);
  for(let i=0;i<out.length;i+=4){const alpha=src[i+3]/255;if(alpha===0)continue;for(let k=0;k<3;k++)out[i+k]=Math.round(src[i+k]*color[k]/255*alpha+out[i+k]*(1-alpha));}
 }
 return {width,height,rgba:out};
}
