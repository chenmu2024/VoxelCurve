import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DYES,PATTERNS,SPECIAL_PATTERNS,emptyDesign,javaCommand,recipe,templateFor} from '../src/core/expansion/banner-v1.ts';
const fixture=JSON.parse(fs.readFileSync(new URL('./qa-banner-registry-once.json',import.meta.url),'utf8'));
const items=new Set(fixture.items),patterns=new Set(fixture.patterns);
assert.deepEqual([...fixture.components].sort(),['banner_patterns','base_color']);
assert.deepEqual([...PATTERNS].sort(),[...patterns].filter(x=>x!=='base').sort());
for(const dye of DYES)for(const suffix of ['banner','wool','dye'])assert(items.has(dye+'_'+suffix));
for(const p of SPECIAL_PATTERNS)assert(items.has(templateFor(p).replace('minecraft:','')));
assert(items.has('shield')&&items.has('stick'));
// Independent token scanner for the subset emitted by this generator; not the game parser.
function parse(command,expected,shield){
 const m=/^\/give @s minecraft:([a-z_]+)(?:\[(.*)\])? 1$/.exec(command);
 assert(m,command);assert(items.has(m[1]));assert.equal(m[1],shield?'shield':expected.base+'_banner');
 let rest=m[2]??'';
 if(shield){const base=/^minecraft:base_color="([a-z_]+)"(?:,|$)/.exec(rest);assert(base);assert.equal(base[1],expected.base);rest=rest.slice(base[0].length);}
 if(!expected.layers.length){assert.equal(rest,'');return;}
 const match=/^minecraft:banner_patterns=\[(.*)\]$/.exec(rest);assert(match,rest);
 const layers=match[1].split(/,(?=\{)/).map(s=>{const layer=/^\{pattern:"minecraft:([a-z_]+)",color:"([a-z_]+)"\}$/.exec(s);assert(layer,s);assert(patterns.has(layer[1]));assert(DYES.includes(layer[2]));return {pattern:layer[1],dye:layer[2]};});
 assert.deepEqual(layers,expected.layers);
}
let commands=0,recipes=0;
for(const p of PATTERNS)for(const dye of DYES){
 const d={...emptyDesign(),base:dye,layers:[{pattern:p,dye}]};
 for(const shield of [false,true]){parse(javaCommand(d,shield),d,shield);commands++;const rec=recipe(d,shield);assert.equal(rec.items[dye+'_wool'],6);assert.equal(rec.items[dye+'_dye'],1);assert.equal(rec.items.stick,1);if(shield)assert.equal(rec.items.shield,1);for(const item of Object.keys(rec.items))assert(items.has(item));recipes++;}
}
for(const base of DYES)for(const n of [0,6,16])for(const shield of [false,true]){const d={...emptyDesign(),base,mode:n>6?'command':'survival',layers:Array.from({length:n},(_,i)=>({pattern:PATTERNS[(i*3)%PATTERNS.length],dye:DYES[i%16]}))};parse(javaCommand(d,shield),d,shield);commands++;}
const report={scope:'Static registry and emitted syntax only; no server or game execution; no texture verification',registrySource:fixture.source,commands,recipes,patterns:PATTERNS.length,dyes:DYES.length,status:'PASS'};
console.log(JSON.stringify(report));fs.mkdirSync('qa-seo',{recursive:true});fs.writeFileSync('qa-seo/banner-command-static.json',JSON.stringify(report,null,2));
