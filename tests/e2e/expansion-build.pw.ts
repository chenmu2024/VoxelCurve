import {test,expect} from '@playwright/test';
test('build workspace creates and restores full-block components',async({page})=>{
 await page.goto('/minecraft-build-planner');await expect(page.locator('[data-build-status]')).toHaveText('Project ready.');
 await expect(page.locator('[data-build-total]')).toHaveText('225 blocks');
 await page.locator('#build-kind').selectOption('wall');await page.locator('[data-build-add]').click();await expect(page.locator('[data-build-list] button')).toHaveCount(2);await expect(page.locator('[data-build-total]')).toHaveText('330 blocks');
 await page.locator('[data-build-undo]').click();await expect(page.locator('[data-build-total]')).toHaveText('225 blocks');
 await page.reload();await expect(page.locator('[data-build-total]')).toHaveText('225 blocks');
});
test('directory exposes all new tool links',async({page})=>{await page.goto('/tools');await expect(page.getByRole('link',{name:'Build Workspace'})).toBeVisible();await expect(page.getByRole('link',{name:'Image to Banner'})).toBeVisible();});

test('construction progress survives reload, changes isolate progress, and undo restores it',async({page})=>{
 await page.goto('/minecraft-build-planner');await expect(page.locator('[data-build-status]')).toHaveText('Project ready.');await page.locator('[data-build-complete]').click();await expect(page.locator('[data-build-progress-label]')).toHaveText('225 / 225 blocks · 100.0%');
 await page.reload();await expect(page.locator('[data-build-progress-label]')).toHaveText('225 / 225 blocks · 100.0%');
 await page.locator('#build-material').selectOption('minecraft:oak_planks');await page.locator('[data-component-form] button[type=submit]').click();await expect(page.locator('[data-build-progress-label]')).toHaveText('0 / 225 blocks · 0.0%');await page.locator('[data-build-undo]').click();await expect(page.locator('[data-build-progress-label]')).toHaveText('225 / 225 blocks · 100.0%');
});

test('loads an editable observatory template and undo recovers the old build',async({page})=>{
 await page.goto('/minecraft-build-planner');await expect(page.locator('[data-build-status]')).toHaveText('Project ready.');const old=await page.locator('[data-build-total]').textContent();await page.locator('#build-template').selectOption('observatory');await page.locator('#build-template-scale').selectOption('1');page.once('dialog',d=>d.accept());await page.locator('[data-build-load-template]').click();await expect(page.locator('[data-build-list] button')).toHaveCount(4);await expect(page.locator('[data-build-status]')).toHaveText('Project ready.');await expect(page.locator('[data-build-list]')).toContainText('hemisphere');await page.locator('[data-build-undo]').click();await expect(page.locator('[data-build-total]')).toHaveText(old!);
});

test('full build backup restores inventory, palette and exact progress; rejects wrong fingerprint',async({page})=>{
 await page.goto('/minecraft-build-planner#blocks1-'+encodeURIComponent(JSON.stringify(['minecraft:oak_planks','minecraft:stone_bricks'])));await expect(page.locator('[data-build-status]')).toHaveText('Project ready.');
 const stock=page.getByRole('spinbutton',{name:'Inventory minecraft:stone_bricks'});await stock.fill('37');await stock.blur();await page.locator('#build-extra').fill('12');await page.locator('[data-build-complete]').click();await expect(page.locator('[data-build-progress-label]')).toContainText('100.0%');
 const [download]=await Promise.all([page.waitForEvent('download'),page.locator('[data-build-save]').click()]);const path=await download.path();expect(path).toBeTruthy();
 await page.locator('[data-build-reopen]').click();await stock.fill('1');await stock.blur();await page.locator('#build-extra').fill('0');
 await page.locator('[data-build-import]').setInputFiles(path!);await expect(page.locator('[data-build-status]')).toHaveText('Project ready.');await expect(stock).toHaveValue('37');await expect(page.locator('#build-extra')).toHaveValue('12');await expect(page.locator('[data-build-progress-label]')).toContainText('100.0%');await expect(page.locator('#build-palette option')).toHaveCount(2);
 const {readFile}=await import('node:fs/promises');const bad=JSON.parse(await readFile(path!,'utf8'));bad.progress.key='0'.repeat(64);bad.inventory['minecraft:stone_bricks']=999;await page.locator('[data-build-import]').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(bad))});await expect(page.locator('[data-build-status]')).toContainText('Previous project retained');await expect(stock).toHaveValue('37');
});

test('nondefault project and inventory reload even with no imported palette',async({page})=>{await page.goto('/minecraft-build-planner');await expect(page.locator('[data-build-status]')).toHaveText('Project ready.');await page.locator('#build-kind').selectOption('wall');await page.locator('[data-build-add]').click();await expect(page.locator('[data-build-total]')).toHaveText('330 blocks');const input=page.getByRole('spinbutton',{name:'Inventory minecraft:stone_bricks'});await input.fill('42');await input.blur();await page.reload();await expect(page.locator('[data-build-total]')).toHaveText('330 blocks');await expect(input).toHaveValue('42');await expect(page.locator('#build-palette')).toBeDisabled();});
