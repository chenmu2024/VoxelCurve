import {test,expect} from '@playwright/test';
test('build workspace creates and restores full-block components',async({page})=>{
 await page.goto('/minecraft-build-planner');await expect(page.locator('[data-build-status]')).toHaveText('Project ready.');
 await expect(page.locator('[data-build-total]')).toHaveText('225 blocks');
 await page.locator('#build-kind').selectOption('wall');await page.locator('[data-build-add]').click();await expect(page.locator('[data-build-list] button')).toHaveCount(2);await expect(page.locator('[data-build-total]')).toHaveText('330 blocks');
 await page.locator('[data-build-undo]').click();await expect(page.locator('[data-build-total]')).toHaveText('225 blocks');
 await page.reload();await expect(page.locator('[data-build-total]')).toHaveText('225 blocks');
});
test('directory exposes all new tool links',async({page})=>{await page.goto('/tools');await expect(page.getByRole('link',{name:'Build Workspace'})).toBeVisible();await expect(page.getByRole('link',{name:'Image to Banner'})).toBeVisible();});
