import {test,expect} from '@playwright/test';
test('banner survival limit, undo, persistence and command mode',async({page})=>{
 await page.goto('/minecraft-banner-maker');const add=page.locator('[data-add]');await expect(add).toBeEnabled();
 for(let i=0;i<6;i++)await add.click();await expect(add).toBeDisabled();await expect(page.locator('[data-count]')).toHaveText('6 / 6 layers');
 await page.locator('[data-undo]').click();await expect(page.locator('[data-count]')).toHaveText('5 / 6 layers');await page.reload();await expect(page.locator('[data-count]')).toHaveText('5 / 6 layers');
 await page.locator('[data-mode]').selectOption('command');await add.click();await add.click();await expect(page.locator('[data-recipe]')).toContainText('Command-only');
 await page.locator('[data-mode]').selectOption('survival');await expect(page.locator('[data-mode]')).toHaveValue('command');
});
test('letters combine distinct banner recipes and materials',async({page})=>{
 await page.goto('/minecraft-banner-letters');await expect(page.locator('[data-glyph]')).toHaveCount(36);await page.locator('#letter-text').fill('AB 12');
 await expect(page.locator('[data-letter-result] a')).toHaveCount(4);await expect(page.locator('[data-letter-materials]')).toContainText('4 × stick');
 await page.locator('#letter-fg').selectOption('white');await expect(page.locator('[data-letter-status]')).toContainText('different');
});
test('local image worker returns editable design',async({page})=>{
 await page.goto('/minecraft-image-to-banner');
 const png=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=12;c.height=20;const ctx=c.getContext('2d')!;ctx.fillStyle='#b02e26';ctx.fillRect(0,0,12,20);return c.toDataURL('image/png').split(',')[1];});
 await page.locator('#fit-file').setInputFiles({name:'sample.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
 await page.locator('[data-fit-run]').click();await expect(page.locator('[data-fit-edit]')).toBeVisible({timeout:35000});await expect(page.locator('[data-fit-score]')).toHaveText('100.0%');
 await page.locator('[data-fit-edit]').click();await expect(page.locator('[data-base]')).toHaveValue('red');
});
