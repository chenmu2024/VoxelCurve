import {blockById} from '../../data/expansion/blocks-v1';
import {validate,type ShapeParams} from './geometry-v1';
export function paletteTransfer(ids:unknown):string[]{if(!Array.isArray(ids)||!ids.length||ids.length>32||ids.some(x=>typeof x!=='string'))throw new Error('Invalid palette transfer');return [...new Set(ids.map(id=>blockById(id).id))];}
export function geometryTransfer(value:unknown):{shape:ShapeParams;material:string}{if(!value||typeof value!=='object')throw new Error('Invalid geometry transfer');const v=value as {shape:ShapeParams;material:string};validate(v.shape);return {shape:{...v.shape},material:blockById(v.material).id};}
