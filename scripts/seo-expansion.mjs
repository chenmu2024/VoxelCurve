import fs from 'node:fs';
const release=JSON.parse(fs.readFileSync('V11_RELEASE.json','utf8'));
const errors=[],origin='https://voxelcurve.com',pages=release.pages;
const read=p=>fs.readFileSync('dist/'+p.slice(1)+'.html','utf8');
const hub=read('/tools'),sitemap=fs.readFileSync('dist/sitemap.xml','utf8'),home=fs.readFileSync('dist/index.html','utf8');
if(pages.length!==15||pages.reduce((n,p)=>n+p.candidates,0)!==623)errors.push('V11 candidate registry changed');
for(const p of pages){const html=read(p.path),main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]??'';
 if(!html.includes('href="'+origin+p.path+'"'))errors.push(p.path+': canonical mismatch');
 const robots=html.match(/<meta\b[^>]*name="robots"[^>]*content="([^"]+)"/i)?.[1]??'';
 if(release.enabled?robots!=='index,follow,max-image-preview:large':robots!=='noindex,follow')errors.push(p.path+': inconsistent robots');
 if((sitemap.includes('<loc>'+origin+p.path+'</loc>'))!==release.enabled)errors.push(p.path+': inconsistent sitemap membership');
 if(p.path!=='/tools'&&!hub.includes('href="'+p.path+'"'))errors.push(p.path+': missing directory link');
 if(!main.includes('aria-label="Breadcrumb"'))errors.push(p.path+': missing visible breadcrumb');
 if(!/<h1\b/i.test(main))errors.push(p.path+': missing visible heading');
}
if(home.includes('href="/tools"')!==release.enabled)errors.push('Homepage release link inconsistent');
if(errors.length)throw Error(errors.join('\n'));
console.log('V11 SEO route audit passed: 15 routes, 623 mapped candidates, consistent sitemap and robots.');
