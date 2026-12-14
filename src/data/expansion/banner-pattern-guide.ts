import {templateFor,type Pattern,type BannerDesignV1} from '../../core/expansion/banner-v1';
const names:Partial<Record<Pattern,string>>={bricks:'Field Masoned',curly_border:'Bordure Indented',creeper:'Creeper Charge',flower:'Flower Charge',globe:'Globe',mojang:'Thing',piglin:'Snout',skull:'Skull Charge',flow:'Flow',guster:'Guster'};
const javaSources:Partial<Record<Pattern,string>>={bricks:'Craft: paper + bricks block',curly_border:'Craft: paper + vine',creeper:'Craft: paper + creeper head',flower:'Craft: paper + oxeye daisy',mojang:'Craft: paper + enchanted golden apple',skull:'Craft: paper + wither skeleton skull',globe:'Trade with a master cartographer',piglin:'Bastion remnant loot',flow:'Trial chamber ominous vault',guster:'Trial chamber ordinary vault (unique reward)'};
export function patternName(p:Pattern){return names[p]??p.replaceAll('_',' ').replace(/\b\w/g,c=>c.toUpperCase());}
export function patternAcquisition(p:Pattern,edition:BannerDesignV1['edition'],version:BannerDesignV1['gameVersion']){
 const template=templateFor(p,edition,version);
 if(!template)return 'Choose this pattern directly in the loom.';
 if(edition==='bedrock')return 'Requires the listed reusable Bedrock pattern item; obtain it in your edition.';
 return javaSources[p]??'Obtain the listed reusable pattern item.';
}
