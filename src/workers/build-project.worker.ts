import {gridFor} from '../core/expansion/build-grid-v1';
import type {BuildProjectV1} from '../core/expansion/build-project-v1';
self.onmessage=(e:MessageEvent<BuildProjectV1>)=>{try{const grid=gridFor(e.data);self.postMessage({type:'result',grid},{transfer:[grid.cells.buffer]});}catch(err){self.postMessage({type:'error',message:err instanceof Error?err.message:'Build failed'});}};
