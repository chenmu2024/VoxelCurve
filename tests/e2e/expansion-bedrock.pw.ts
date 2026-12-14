import {test,expect} from '@playwright/test';
test('switch editions, render Bedrock templates and disable Java commands',async({page})=>{
 await page.goto('/minecraft-banner-maker');await page.locator('[data-edition]').selectOption('bedrock');
 await page.locator('[data-pattern]').selectOption('bricks');await page.locator('[data-add]').click();
 await expect(page.locator('[data-recipe]')).toContainText('Field Masoned Banner Pattern');await expect(page.locator('[data-copy]')).toBeDisabled();await expect(page.locator('[data-mode]')).toBeDisabled();
 await page.reload();await expect(page.locator('[data-edition]')).toHaveValue('bedrock');await page.locator('[data-edition]').selectOption('java');await expect(page.locator('[data-copy]')).toBeEnabled();await expect(page.locator('[data-recipe]')).not.toContainText('Field Masoned Banner Pattern');
});
