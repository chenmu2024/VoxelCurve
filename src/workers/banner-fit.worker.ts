import {fitBanner} from '../core/expansion/banner-fit-v1';
self.onmessage=(e:MessageEvent<{target:Uint8ClampedArray;maxLayers:number}>)=>{
 try{self.postMessage({type:'result',result:fitBanner(e.data.target,{maxLayers:e.data.maxLayers})});}
 catch(err){self.postMessage({type:'error',message:err instanceof Error?err.message:'Image fitting failed'});}
};
