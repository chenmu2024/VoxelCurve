import {it,expect} from 'vitest';
import {validateBuildBackup,verifyBackupProgress} from '../src/core/expansion/build-backup-v1';
import {gridFor} from '../src/core/expansion/build-grid-v1';
import {buildProgressIdentity} from '../src/core/expansion/build-progress-v1';
import {buildTemplate} from '../src/core/expansion/build-templates-v1';
it('validates a complete portable workspace and binds progress to exact grid',async()=>{
 const project=buildTemplate('observatory',1),identity=await buildProgressIdentity(gridFor(project));
 const backup=validateBuildBackup({schemaVersion:2,project,inventory:{'minecraft:stone_bricks':37},palette:['minecraft:oak_planks','minecraft:stone_bricks'],extra:12,progress:{key:identity.key,layers:[0]}});
 expect(validateBuildBackup(JSON.parse(JSON.stringify(backup)))).toEqual(backup);
 expect(verifyBackupProgress(backup,identity)).toEqual([0]);
 expect(()=>verifyBackupProgress(backup,{...identity,key:'0'.repeat(64)})).toThrow();
 expect(()=>verifyBackupProgress({...backup,progress:{key:identity.key,layers:[identity.counts.length]}},identity)).toThrow();
 expect(()=>validateBuildBackup({...backup,inventory:{'minecraft:stone_bricks':-1}})).toThrow();
 expect(()=>validateBuildBackup({...backup,extra:101})).toThrow();
});
