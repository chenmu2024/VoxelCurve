import {gridFor} from '../core/expansion/build-grid-v1';
import {buildProgressIdentity} from '../core/expansion/build-progress-v1';
import type {BuildProjectV1} from '../core/expansion/build-project-v1';
self.onmessage=async(e:MessageEvent<BuildProjectV1>)=>{try{const grid=gridFor(e.data),progress=await buildProgressIdentity(grid);self.postMessage({type:'result',grid,progress},{transfer:[grid.cells.buffer]});}catch(err){self.postMessage({type:'error',message:err instanceof Error?err.message:'Build failed'});}};
