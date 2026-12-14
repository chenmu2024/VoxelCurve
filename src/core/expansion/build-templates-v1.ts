import {validateProject,type BuildProjectV1,type Component} from './build-project-v1';
import type {Shape} from './geometry-v1';
export const BUILD_TEMPLATES=[
 {id:'wizard-tower',name:'Wizard tower',description:'Round stone tower with a contrasting plinth, upper gallery ring and pointed full-block roof.'},
 {id:'lighthouse',name:'Lighthouse',description:'Stacked alternating masonry bands, elevated lantern gallery and roof. Decorative exterior; no working light source.'},
 {id:'observatory',name:'Observatory',description:'Circular masonry drum with an open-bottom hemispherical copper roof.'}
] as const;
export type TemplateId=typeof BUILD_TEMPLATES[number]['id'];
export function buildTemplate(id:TemplateId,scale:number):BuildProjectV1{
 if(!BUILD_TEMPLATES.some(t=>t.id===id)||![1,2,3].includes(scale))throw new Error('Invalid template or scale.');
 const components:Component[]=[];
 const add=(shape:Shape,w:number,h:number,d:number,x:number,y:number,z:number,material:string,filled=false,openBottom=false)=>{
  components.push({id:id+'-'+(components.length+1),shape:{shape,width:w*scale,height:h*scale,depth:d*scale,thickness:scale,filled,...(openBottom?{openBottom:true}:{})},material:'minecraft:'+material,x:x*scale,y:y*scale,z:z*scale,rotation:0});
 };
 if(id==='wizard-tower'){
  add('cylinder',15,3,15,-2,0,-2,'cobbled_deepslate',true);
  add('tower',11,14,11,0,3,0,'stone_bricks');
  add('cylinder',13,3,13,-1,17,-1,'polished_deepslate',true);
  add('tower',11,4,11,0,20,0,'stone_bricks');
  add('cone',15,9,15,-2,24,-2,'deepslate_tiles',false,true);
 }else if(id==='lighthouse'){
  add('cylinder',15,3,15,-2,0,-2,'stone_bricks',true);
  for(let i=0;i<4;i++)add('tower',11,5,11,0,3+i*5,0,i%2?'red_concrete':'white_concrete');
  add('cylinder',15,3,15,-2,23,-2,'polished_blackstone',true);
  add('tower',7,4,7,2,26,2,'yellow_concrete');
  add('cone',11,5,11,0,30,0,'dark_oak_planks',false,true);
 }else{
  add('cylinder',21,3,21,-2,0,-2,'stone_bricks',true);
  add('tower',17,9,17,0,3,0,'quartz_block');
  add('cylinder',21,3,21,-2,12,-2,'polished_blackstone',true);
  add('hemisphere',19,10,19,-1,15,-1,'waxed_oxidized_copper',false,true);
 }
 return validateProject({schemaVersion:1,overlap:'reject',components});
}
