import {test,expect} from '@playwright/test';
import {TOOL_GROUPS} from '../../src/data/tool-navigation';
test('primary navigation exposes all existing tool routes in both layouts',async({page})=>{
 await page.goto('/');
 const mobile=await page.locator('[data-mobile-menu]').isVisible();
 const nav=page.locator(mobile?'[data-mobile-menu] nav':'.nav-links');
 if(mobile)await page.locator('[data-mobile-menu] > summary').click();
 for(const [name,items] of TOOL_GROUPS){
  if(items.length>1){const group=nav.locator('[data-nav-category="'+name+'"]');await group.locator('summary').click();await expect(group).toHaveAttribute('open','');for(const [href,label] of items)await expect(group.getByRole('link',{name:label,exact:true})).toHaveAttribute('href',href);}
  else await expect(nav.getByRole('link',{name,exact:true})).toHaveAttribute('href',items[0][0]);
 }
 await expect(nav.getByRole('link',{name:'All Tools',exact:true})).toHaveAttribute('href','/tools');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
});
test('category selection, escape, outside click and direct tool navigation',async({page})=>{
 await page.goto('/');
 const mobile=await page.locator('[data-mobile-menu]').isVisible();
 const nav=page.locator(mobile?'[data-mobile-menu] nav':'.nav-links');
 if(mobile)await page.locator('[data-mobile-menu] > summary').click();
 const geometry=nav.locator('[data-nav-category="Geometry"]'),banners=nav.locator('[data-nav-category="Banners & Shields"]');
 await geometry.locator('summary').click();await expect(geometry).toHaveAttribute('data-active','true');
 await banners.locator('summary').click();await expect(geometry).not.toHaveAttribute('open','');await expect(banners).toHaveAttribute('open','');
 await banners.locator('summary').press('Escape');await expect(banners).not.toHaveAttribute('open','');await expect(banners.locator('summary')).toBeFocused();
 await banners.locator('summary').click();await banners.getByRole('link',{name:'Shield Maker',exact:true}).click();
 await expect(page).toHaveURL(/\/minecraft-shield-maker$/);
 if(mobile)await page.locator('[data-mobile-menu] > summary').click();
 await expect(banners).toHaveAttribute('data-active','true');await banners.locator('summary').click();await expect(banners.getByRole('link',{name:'Shield Maker',exact:true})).toHaveAttribute('aria-current','page');
 // Click the left viewport edge outside the right-aligned mobile menu and the sticky header.
 await page.mouse.click(2,150);if(mobile)await expect(page.locator('[data-mobile-menu]')).not.toHaveAttribute('open','');else await expect(banners).not.toHaveAttribute('open','');
});
