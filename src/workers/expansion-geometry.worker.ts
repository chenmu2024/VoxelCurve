import {generateShape,type ShapeParams} from '../core/expansion/geometry-v1';
self.onmessage=(e:MessageEvent<ShapeParams>)=>{
 try{const result=generateShape(e.data);self.postMessage({type:'result',result},{transfer:[result.cells.buffer]});}
 catch(error){self.postMessage({type:'error',message:error instanceof Error?error.message:'Geometry calculation failed'});}
};
