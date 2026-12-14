import {TEXTURE_NAMES,pngFaceScale,faceCrop,type TextureName,type FaceTextures} from '../../core/expansion/banner-texture-face';
/** Accept only 43 explicitly selected PNGs for one face type. No ZIP/JAR parsing, execution, network, persistence or uploads. */
export async function loadLocalTextures(files:File[],shield:boolean):Promise<FaceTextures>{
 if(files.length!==TEXTURE_NAMES.length)throw Error('Select all 43 PNG files (base + 42 patterns) from one texture folder');
 if(files.reduce((sum,f)=>sum+f.size,0)>16*1024*1024)throw Error('Texture selection exceeds 16 MB');
 const selected=new Map<TextureName,File>();
 for(const file of files){const name=file.name.endsWith('.png')?file.name.slice(0,-4):'';if(!TEXTURE_NAMES.some(p=>p===name)||selected.has(name as TextureName))throw Error('Unexpected or duplicate texture file');selected.set(name as TextureName,file);}
 let scale=0,width=0,height=0;const pixels=new Map<TextureName,Uint8ClampedArray>();
 for(const name of TEXTURE_NAMES){const file=selected.get(name)!;if(file.size>1024*1024)throw Error('Texture file exceeds 1 MB');
  const bytes=new Uint8Array(await file.arrayBuffer()),size=pngFaceScale(bytes);if(scale&&scale!==size)throw Error('All textures must use the same resolution');scale=size;
  const crop=faceCrop(shield,scale);width=crop.width;height=crop.height;
  const url=URL.createObjectURL(new Blob([bytes],{type:'image/png'})),img=new Image();
  try{img.src=url;await img.decode();if(img.naturalWidth!==64*scale||img.naturalHeight!==64*scale)throw Error('Decoded image dimensions do not match PNG header');const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)throw Error('Canvas unavailable');ctx.drawImage(img,crop.x,crop.y,width,height,0,0,width,height);const rgba=ctx.getImageData(0,0,width,height).data;if(!rgba.some((n,i)=>i%4===3&&n>0))throw Error('Texture has no visible pixels in expected face: '+name);pixels.set(name,rgba);}
  finally{URL.revokeObjectURL(url);}
 }
 return {width,height,pixels};
}
