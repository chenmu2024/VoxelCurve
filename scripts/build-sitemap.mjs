import fs from 'node:fs';
const release=JSON.parse(fs.readFileSync('V11_RELEASE.json','utf8'));
const paths=[...release.legacyPaths,...(release.enabled?release.pages.map(p=>p.path):[])];
if(new Set(paths).size!==paths.length)throw new Error('Duplicate release path');
fs.writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+paths.map(p=>'  <url><loc>https://voxelcurve.com'+p+'</loc></url>').join('\n')+'\n</urlset>\n');
