import {test,expect} from '@playwright/test';
import release from '../../V11_RELEASE.json';
test('build workspace downloads both experimental structures',async({page})=>{
 await page.goto('/minecraft-build-planner');await expect(page.locator('[data-build-status]')).toHaveText('Project ready.');
 if(release.enabled){await expect(page.locator('[data-structure-format]')).toHaveCount(0);await expect(page.locator('[data-build-save]')).toBeEnabled();return;}
 for(const format of ['litematic','schem']){const promise=page.waitForEvent('download');await page.locator('[data-structure-format="'+format+'"]').click();const file=await promise;expect(file.suggestedFilename()).toBe('voxelcurve-build.'+format);await expect(page.locator('[data-build-status]')).toContainText('Game import not yet verified');}
});
