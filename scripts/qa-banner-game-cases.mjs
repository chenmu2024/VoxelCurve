// Generate actual current production item arguments and independently constructed expectations.
import {DYES,PATTERNS,emptyDesign,javaCommand} from '../src/core/expansion/banner-v1.ts';
const cases=[];
function add(d,shield){
 const command=javaCommand(d,shield),m=/^\/give @s (minecraft:[a-z_]+(?:\[.*\])?) 1$/.exec(command);
 if(!m)throw Error('Unexpected generator output');
 const components=[];
 if(shield)components.push('minecraft:base_color="'+d.base+'"');
 if(d.layers.length)components.push('minecraft:banner_patterns='+JSON.stringify(d.layers.map(l=>({pattern:'minecraft:'+l.pattern,color:l.dye}))).replaceAll('"pattern":','pattern:').replaceAll('"color":','color:'));
 const expected='minecraft:'+(shield?'shield':d.base+'_banner')+(components.length?'['+components.join(',')+']':'');
 cases.push({id:cases.length+1,item:m[1],expected,layerCount:d.layers.length,shield});
}
for(const p of PATTERNS)for(const dye of DYES)for(const shield of [false,true])add({...emptyDesign(),base:dye,layers:[{pattern:p,dye}]},shield);
for(const base of DYES)for(const n of [0,6,16])for(const shield of [false,true])add({...emptyDesign(),base,mode:n>6?'command':'survival',layers:Array.from({length:n},(_,i)=>({pattern:PATTERNS[(i*3)%PATTERNS.length],dye:DYES[i%16]}))},shield);
if(cases.length!==1440)throw Error('Unexpected case count');
console.log(JSON.stringify(cases));
