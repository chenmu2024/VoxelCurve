import {validateProject,type BuildProjectV1} from './build-project-v1';
import {paletteTransfer} from './build-transfer-v1';
import {completedLayers} from './build-progress-v1';
export interface BuildBackup {schemaVersion:2;project:BuildProjectV1;inventory:Record<string,number>;palette:string[];extra:number;progress?:{key:string;layers:number[]}}
export function validateBuildBackup(input:unknown):BuildBackup{
 if(!input||typeof input!=='object')throw new Error('Invalid build backup.');
 const v=input as Record<string,unknown>;
 if(v.schemaVersion!==2)throw new Error('Unsupported backup version.');
 const project=validateProject(v.project);
 if(!v.inventory||typeof v.inventory!=='object'||Array.isArray(v.inventory))throw new Error('Invalid backup inventory.');
 const items=Object.entries(v.inventory);if(items.length>256||items.some(([id,n])=>!/^minecraft:[a-z0-9_]+$/.test(id)||typeof n!=='number'||!Number.isInteger(n)||n<0||n>10_000_000))throw new Error('Invalid backup inventory count.');
 if(!Array.isArray(v.palette))throw new Error('Invalid backup palette.');
 const palette=v.palette.length?paletteTransfer(v.palette):[];
 if(typeof v.extra!=='number'||!Number.isFinite(v.extra)||v.extra<0||v.extra>100)throw new Error('Invalid backup allowance.');
 let progress:BuildBackup['progress'];
 if(v.progress!==undefined){
  if(!v.progress||typeof v.progress!=='object')throw new Error('Invalid backup progress.');
  const p=v.progress as Record<string,unknown>;
  if(typeof p.key!=='string'||!/^[a-f0-9]{64}$/.test(p.key)||!Array.isArray(p.layers)||p.layers.length>2_000_000||p.layers.some(n=>!Number.isInteger(n)||n<0||n>=2_000_000)||new Set(p.layers).size!==p.layers.length)throw new Error('Invalid backup progress.');
  progress={key:p.key,layers:[...p.layers]};
 }
 return {schemaVersion:2,project,inventory:Object.fromEntries(items) as Record<string,number>,palette,extra:v.extra,...(progress?{progress}:{})};
}
export function verifyBackupProgress(backup:BuildBackup,identity:{key:string;counts:number[]}):number[]|undefined{
 if(!backup.progress)return;
 if(backup.progress.key!==identity.key)throw new Error('Backup progress does not match the generated structure.');
 const layers=completedLayers(backup.progress.layers,identity.counts);
 if(layers.length!==backup.progress.layers.length)throw new Error('Backup contains invalid or empty completed layers.');
 return layers;
}
