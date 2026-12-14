import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const release=JSON.parse(readFileSync(new URL('../../V11_RELEASE.json',import.meta.url),'utf8')) as {enabled:boolean};
test('build workspace exposes only exports permitted by release scope',async({page})=>{
 await page.goto('/minecraft-build-planner');await expect(page.locator('[data-build-status]')).toHaveText('Project ready.');
 if(release.enabled){await expect(page.locator('[data-structure-format]')).toHaveCount(0);await expect(page.locator('[data-build-save]')).toBeEnabled();return;}
 for(const format of ['litematic','schem']){const promise=page.waitForEvent('download');await page.locator('[data-structure-format="'+format+'"]').click();const file=await promise;expect(file.suggestedFilename()).toBe('voxelcurve-build.'+format);await expect(page.locator('[data-build-status]')).toContainText('Game import not yet verified');}
});

test('geometry export scope is consistent across all new shape tools',async({page})=>{
 for(const path of ['/minecraft-sphere-generator','/minecraft-arch-generator','/minecraft-cone-generator']){
  await page.goto(path);await expect(page.locator('[data-exp-text]')).toBeEnabled();await expect(page.locator('[data-exp-png]')).toBeEnabled();await expect(page.locator('[data-structure-format]')).toHaveCount(release.enabled?0:2);
 }
});
