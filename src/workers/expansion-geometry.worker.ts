import {generateShape,type ShapeParams} from '../core/expansion/geometry-v1';
import {geometryDigest} from '../core/expansion/geometry-progress-v1';
self.onmessage=async(e:MessageEvent<ShapeParams>)=>{
 try{const result=generateShape(e.data);const digest=await geometryDigest(result);self.postMessage({type:'result',result,digest},{transfer:[result.cells.buffer]});}
 catch(error){self.postMessage({type:'error',message:error instanceof Error?error.message:'Geometry calculation failed'});}
};
