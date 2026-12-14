/** One fixed, verified recipe path per result. Tags are explicit alternative ingredients. */
type Recipe={out:number;ingredients:Record<string,number>;method:'crafting'|'smelting'};
const craft=(out:number,ingredients:Record<string,number>):Recipe=>({out,ingredients,method:'crafting'});
const smelt=(ingredient:string):Recipe=>({out:1,ingredients:{[ingredient]:1},method:'smelting'});
export const RECIPES:Record<string,Recipe>={
 stone_bricks:craft(4,{stone:4}),deepslate_bricks:craft(4,{polished_deepslate:4}),deepslate_tiles:craft(4,{deepslate_bricks:4}),polished_deepslate:craft(4,{cobbled_deepslate:4}),polished_andesite:craft(4,{andesite:4}),polished_diorite:craft(4,{diorite:4}),polished_granite:craft(4,{granite:4}),quartz_bricks:craft(4,{quartz_block:4}),bricks:craft(1,{brick:4}),mud_bricks:craft(4,{packed_mud:4}),packed_mud:craft(1,{mud:1,wheat:1}),iron_block:craft(1,{iron_ingot:9}),gold_block:craft(1,{gold_ingot:9}),oak_planks:craft(4,{'#oak_logs':1}),spruce_planks:craft(4,{'#spruce_logs':1}),birch_planks:craft(4,{'#birch_logs':1}),stone:smelt('cobblestone'),smooth_stone:smelt('stone')
};
export function materialPlan(required:ReadonlyMap<string,number>,inventory:Record<string,number>={},extra=0){
 if(!Number.isFinite(extra)||extra<0||extra>100)throw new Error('Extra allowance must be 0–100%.');
 const stock=new Map<string,number>(),left=new Map<string,number>(),batches=new Map<string,number>();
 for(const [id,n] of Object.entries(inventory)){if(!Number.isInteger(n)||n<0||n>10_000_000)throw new Error('Invalid inventory count.');stock.set(id.replace(/^minecraft:/,''),n);}
 const consume=(id:string,count:number,path:string[])=>{
  if(path.includes(id))throw new Error('Recipe cycle.');
  const have=stock.get(id)??0,used=Math.min(count,have);stock.set(id,have-used);const need=count-used;if(!need)return;
  const rec=RECIPES[id];
  if(!rec){left.set(id,(left.get(id)??0)+need);return;}
  const n=Math.ceil(need/rec.out);batches.set(id,(batches.get(id)??0)+n);stock.set(id,(stock.get(id)??0)+n*rec.out-need);
  for(const [ingredient,q] of Object.entries(rec.ingredients))consume(ingredient,q*n,[...path,id]);
 };
 const direct=Array.from(required,([id,n])=>{const count=Math.ceil(n*(1+extra/100)),owned=Math.min(count,stock.get(id.replace(/^minecraft:/,''))??0);return {id,count,owned,missing:count-owned,stacks:Math.floor(count/64),loose:count%64};});
 // Reserve all required final blocks before consuming any as ingredients.
 for(const row of direct){const id=row.id.replace(/^minecraft:/,'');stock.set(id,(stock.get(id)??0)-row.owned);}
 for(const row of direct)consume(row.id.replace(/^minecraft:/,''),row.missing,[]);
 return {direct,ingredients:[...left].map(([id,count])=>({id,count})),batches:[...batches].map(([id,count])=>({id,count,method:RECIPES[id].method})),remaining:[...stock].filter(([,n])=>n>0).map(([id,count])=>({id,count}))};
}
