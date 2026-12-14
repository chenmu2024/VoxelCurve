import {test,expect} from '@playwright/test';
test('banner survival limit, undo, persistence and command mode',async({page})=>{
 await page.goto('/minecraft-banner-maker');const add=page.locator('[data-add]');await expect(add).toBeEnabled();
 for(let i=0;i<6;i++)await add.click();await expect(add).toBeDisabled();await expect(page.locator('[data-count]')).toHaveText('6 / 6 layers');
 await page.locator('[data-undo]').click();await expect(page.locator('[data-count]')).toHaveText('5 / 6 layers');await page.reload();await expect(page.locator('[data-count]')).toHaveText('5 / 6 layers');
 await page.locator('[data-mode]').selectOption('command');await add.click();await add.click();await expect(page.locator('[data-recipe]')).toContainText('Command-only');
 await page.locator('[data-mode]').selectOption('survival');await expect(page.locator('[data-mode]')).toHaveValue('command');
});
test('letters combine distinct banner recipes and materials',async({page})=>{
 await page.goto('/minecraft-banner-letters');await expect(page.locator('[data-glyph]')).toHaveCount(38);const chars=await page.locator('[data-glyph-available="true"]').evaluateAll(els=>els.map(e=>e.getAttribute('data-glyph')!));expect(chars.length).toBeGreaterThanOrEqual(2);await page.locator('#letter-text').fill(chars.slice(0,2).join(' '));
 await expect(page.locator('[data-letter-result] a')).toHaveCount(2);await expect(page.locator('[data-letter-materials]')).toContainText('2 × stick');await expect(page.locator('[data-letter-export]')).toBeEnabled();
 const missing=await page.locator('[data-glyph-available="false"]').first().getAttribute('data-glyph').catch(()=>null);if(missing){await page.locator('#letter-text').fill(chars[0]+missing);await expect(page.locator('[data-letter-status]')).toContainText('Unavailable characters');await expect(page.locator('[data-letter-export]')).toBeDisabled();}
 await page.locator('#letter-fg').selectOption('white');await expect(page.locator('[data-letter-status]')).toContainText('different');
});
test('local image worker returns editable design',async({page})=>{
 await page.goto('/minecraft-image-to-banner');
 const png=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=12;c.height=20;const ctx=c.getContext('2d')!;ctx.fillStyle='#b02e26';ctx.fillRect(0,0,12,20);return c.toDataURL('image/png').split(',')[1];});
 await page.locator('#fit-file').setInputFiles({name:'sample.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
 await page.locator('[data-fit-run]').click();await expect(page.locator('[data-fit-edit]')).toBeVisible({timeout:35000});await expect(page.locator('[data-fit-score]')).toHaveText('100.0%');
 await page.locator('[data-fit-edit]').click();await expect(page.locator('[data-base]')).toHaveValue('red');
});

test('gallery searches specific designs and shows recipe material counts',async({page})=>{
 await page.goto('/minecraft-banner-designs');expect(await page.locator('[data-banner-id]').count()).toBeGreaterThanOrEqual(100);
 await page.locator('#banner-search').fill('heart');expect(await page.locator('[data-banner-id]:visible').count()).toBeGreaterThan(0);await expect(page.locator('[data-banner-id]:visible').first()).toContainText('Materials:');await page.locator('#banner-search').fill('not-a-real-banner-xyz');await expect(page.locator('[data-banner-id]:visible')).toHaveCount(0);
});

test('punctuation accepts supported exclamation and checks question mark availability',async({page})=>{await page.goto('/minecraft-banner-letters');await page.locator('#letter-text').fill('!');await expect(page.locator('[data-letter-export]')).toBeEnabled();await expect(page.locator('[data-letter-result] a')).toHaveCount(1);await page.locator('#letter-text').fill('?');const supported=await page.locator('[data-glyph="?"]').getAttribute('data-glyph-available');if(supported==='true')await expect(page.locator('[data-letter-export]')).toBeEnabled();else{await expect(page.locator('[data-letter-status]')).toContainText('Unavailable characters');await expect(page.locator('[data-letter-export]')).toBeDisabled();}});

test('national tricolor filter exposes named recipes and exact editor transfer',async({page})=>{await page.goto('/minecraft-banner-designs');await page.locator('[data-flag-filter]').click();await expect(page.locator('[data-banner-id]:visible')).toHaveCount(8);await page.locator('#banner-search').fill('german');await expect(page.locator('[data-banner-id]:visible')).toHaveCount(1);await page.locator('[data-banner-id="germany-flag"] a').click();await expect(page.locator('[data-base]')).toHaveValue('red');await expect(page.locator('[data-count]')).toHaveText('2 / 6 layers');});

test('shared banner is imported once, edits survive reload, malformed share preserves draft',async({page})=>{
 const d={schemaVersion:1,edition:'java',gameVersion:'1.21.1',mode:'survival',base:'red',layers:[{pattern:'stripe_top',dye:'yellow'}]};
 await page.goto('/minecraft-banner-maker#bn1-'+encodeURIComponent(JSON.stringify(d)));await expect(page.locator('[data-base]')).toHaveValue('red');await expect(page.locator('[data-count]')).toHaveText('1 / 6 layers');
 await page.locator('[data-base]').selectOption('blue');await page.locator('[data-add]').click();await page.reload();await expect(page.locator('[data-base]')).toHaveValue('blue');await expect(page.locator('[data-count]')).toHaveText('2 / 6 layers');expect(new URL(page.url()).hash).toBe('');
 await page.goto('/minecraft-banner-maker#bn1-invalid');await page.reload();await expect(page.locator('[data-base]')).toHaveValue('blue');await expect(page.locator('[data-count]')).toHaveText('2 / 6 layers');await expect(page.locator('[data-status]')).toContainText('previous saved design retained');
});

test('visual picker previews the actual next layer without changing the saved design',async({page})=>{
 await page.goto('/minecraft-banner-maker');await page.locator('[data-base]').selectOption('white');await page.locator('[data-pattern-picker] summary').click();await expect(page.locator('[data-pattern-tile]')).toHaveCount(42);
 const tile=page.locator('[data-pattern-tile="stripe_left"]');const before=await tile.locator('canvas').evaluate((c:HTMLCanvasElement)=>c.toDataURL());await page.locator('[data-dye]').selectOption('red');const after=await tile.locator('canvas').evaluate((c:HTMLCanvasElement)=>c.toDataURL());expect(after).not.toBe(before);
 await tile.click();await expect(tile).toHaveAttribute('aria-pressed','true');await expect(page.locator('[data-pattern]')).toHaveValue('stripe_left');await expect(page.locator('[data-count]')).toHaveText('0 / 6 layers');await page.locator('[data-add]').click();await expect(page.locator('[data-count]')).toHaveText('1 / 6 layers');await expect(page.locator('[data-recipe]')).toContainText('stripe left · red dye');await page.reload();await expect(page.locator('[data-count]')).toHaveText('1 / 6 layers');
});
test('gallery combines material and survival difficulty filters and resets them',async({page})=>{
 await page.goto('/minecraft-banner-designs');const cards=page.locator('[data-banner-id]'),total=await cards.count();await page.locator('#banner-layer-filter').selectOption('2');await page.locator('#banner-no-template').check();await page.locator('#banner-base-filter').selectOption('red');
 const visible=await page.locator('[data-banner-id]:visible').evaluateAll(els=>els.map(e=>({base:e.getAttribute('data-banner-base'),layers:Number(e.getAttribute('data-banner-layers')),templates:Number(e.getAttribute('data-banner-templates'))})));expect(visible.length).toBeGreaterThan(0);expect(visible.every(v=>v.base==='red'&&v.layers<=2&&v.templates===0)).toBe(true);await page.locator('[data-banner-clear]').click();await expect(page.locator('[data-banner-id]:visible')).toHaveCount(total);
});


test('exact Java version updates templates, persists, undoes and supports Bedrock without Java commands',async({page})=>{await page.goto('/minecraft-banner-maker');await page.locator('[data-pattern]').selectOption('bricks');await page.locator('[data-add]').click();await expect(page.locator('[data-recipe]')).not.toContainText('field_masoned_banner_pattern');const cmd=await page.locator('[data-command]').inputValue();await page.locator('[data-game-version]').selectOption('1.21.2');await expect(page.locator('[data-recipe]')).toContainText('field_masoned_banner_pattern');await expect(page.locator('[data-command]')).toHaveValue(cmd);await page.locator('[data-game-version]').selectOption('1.21.11');await expect(page.locator('[data-command-title]')).toHaveText('Java command · 1.21.11');await page.locator('[data-undo]').click();await expect(page.locator('[data-game-version]')).toHaveValue('1.21.2');await page.locator('[data-redo]').click();await page.reload();await expect(page.locator('[data-game-version]')).toHaveValue('1.21.11');await expect(page.locator('[data-recipe]')).toContainText('field_masoned_banner_pattern');await page.locator('[data-edition]').selectOption('bedrock');await expect(page.locator('[data-game-version]')).toHaveValue('1.21.0');await expect(page.locator('[data-copy]')).toBeDisabled();await expect(page.locator('[data-recipe]')).toContainText('Field Masoned Banner Pattern');});


test('banner and shield editor keep square pixels and show complete border at actual face proportions',async({page})=>{for(const [route,expected] of [['/minecraft-banner-maker','20x40'],['/minecraft-shield-maker','12x22']]){await page.goto(route);await page.locator('[data-base]').selectOption('white');await page.locator('[data-pattern]').selectOption('border');await page.locator('[data-dye]').selectOption('red');await page.locator('[data-add]').click();const canvas=page.locator('[data-preview]');await expect(canvas).toHaveAttribute('data-face-size',expected);const data=await canvas.evaluate((c:HTMLCanvasElement)=>{const [w,h]=c.dataset.faceSize!.split('x').map(Number),[x,y,s]=c.dataset.faceRect!.split(',').map(Number),ctx=c.getContext('2d')!;const at=(i:number,j:number)=>Array.from(ctx.getImageData(x+i*s+Math.floor(s/2),y+j*s+Math.floor(s/2),1,1).data);return [at(0,0),at(w-1,h-1),at(Math.floor(w/2),Math.floor(h/2))];});expect(data).toEqual([[176,46,38,255],[176,46,38,255],[249,255,254,255]]);await page.locator('[data-pattern-picker] summary').click();const tile=page.locator('[data-pattern-tile="border"] canvas');const size=await tile.evaluate((c:HTMLCanvasElement)=>c.width+'x'+c.height);expect(size).toBe(expected);}});
