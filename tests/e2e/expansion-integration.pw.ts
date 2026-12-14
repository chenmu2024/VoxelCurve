import {test,expect} from '@playwright/test';
test('geometry link restores dimensions and layer progress survives reload',async({page})=>{
 await page.goto('/minecraft-sphere-generator#g1-sphere-11-11-11-hollow-1');await expect(page.locator('[data-exp-status]')).toHaveText('Blueprint ready.');
 await expect(page.locator('#exp-width')).toHaveValue('11');await page.locator('[data-exp-complete]').click();await expect(page.locator('[data-exp-uncomplete]')).toBeEnabled();await page.reload();await expect(page.locator('[data-exp-uncomplete]')).toBeEnabled();
});
test('palette transfer keeps exact block ID and applies it to selected component',async({page})=>{
 await page.goto('/minecraft-build-planner#blocks1-'+encodeURIComponent(JSON.stringify(['minecraft:oak_planks','minecraft:stone'])));
 await expect(page.locator('[data-build-status]')).toHaveText('Project ready.');await page.locator('#build-palette').selectOption('minecraft:oak_planks');await page.locator('[data-build-palette-selected]').click();await expect(page.locator('#build-material')).toHaveValue('minecraft:oak_planks');await page.locator('[data-build-view]').selectOption('iso');await expect(page.locator('[data-build-view]')).toHaveValue('iso');
});

test('cone open base restores share and isometric view',async({page})=>{
 await page.goto('/minecraft-cone-generator#g1-cone-11-12-11-hollow-2-open');await expect(page.locator('[data-exp-status]')).toHaveText('Blueprint ready.');await expect(page.locator('[name="openBottom"]')).toBeChecked();const opened=Number((await page.locator('[data-exp-total]').textContent())!.replace(/,/g,''));await page.locator('[data-exp-view]').selectOption('iso');await expect(page.locator('[data-exp-view]')).toHaveValue('iso');await page.locator('[name="openBottom"]').uncheck();await page.getByRole('button',{name:'Generate blueprint'}).click();await expect(page.locator('[data-exp-status]')).toHaveText('Blueprint ready.');expect(Number((await page.locator('[data-exp-total]').textContent())!.replace(/,/g,''))).toBeGreaterThan(opened);
});
