import {exportStructure,type StructureFormat} from '../lib/expansion/structure-export-v1';
import type {BuildGrid} from '../core/expansion/build-grid-v1';
self.onmessage=(e:MessageEvent<{grid:BuildGrid;format:StructureFormat}>)=>{try{const bytes=exportStructure(e.data.grid,e.data.format);self.postMessage({type:'result',bytes},{transfer:[bytes.buffer]});}catch(error){self.postMessage({type:'error',message:error instanceof Error?error.message:'Structure export failed'});}};
