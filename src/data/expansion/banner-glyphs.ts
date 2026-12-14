import {OFFLINE_GLYPH_CANDIDATES} from './banner-glyph-candidates';
import {fitBanner,FIT_WIDTH,FIT_HEIGHT} from '../../core/expansion/banner-fit-v1';
import {schematic,DYES,DYE_COLORS,emptyDesign,type Pattern,type BannerDesignV1,type Dye} from '../../core/expansion/banner-v1';
// Original five-column, seven-row schematic letter targets, not copied artwork.
const glyphs:Record<string,string>={
 A:'01110/10001/10001/11111/10001/10001/10001',B:'11110/10001/10001/11110/10001/10001/11110',C:'01111/10000/10000/10000/10000/10000/01111',D:'11110/10001/10001/10001/10001/10001/11110',E:'11111/10000/10000/11110/10000/10000/11111',F:'11111/10000/10000/11110/10000/10000/10000',G:'01111/10000/10000/10111/10001/10001/01111',H:'10001/10001/10001/11111/10001/10001/10001',I:'11111/00100/00100/00100/00100/00100/11111',J:'00111/00010/00010/00010/00010/10010/01100',K:'10001/10010/10100/11000/10100/10010/10001',L:'10000/10000/10000/10000/10000/10000/11111',M:'10001/11011/10101/10101/10001/10001/10001',N:'10001/11001/11001/10101/10011/10011/10001',O:'01110/10001/10001/10001/10001/10001/01110',P:'11110/10001/10001/11110/10000/10000/10000',Q:'01110/10001/10001/10001/10101/10010/01101',R:'11110/10001/10001/11110/10100/10010/10001',S:'01111/10000/10000/01110/00001/00001/11110',T:'11111/00100/00100/00100/00100/00100/00100',U:'10001/10001/10001/10001/10001/10001/01110',V:'10001/10001/10001/10001/10001/01010/00100',W:'10001/10001/10001/10101/10101/11011/10001',X:'10001/10001/01010/00100/01010/10001/10001',Y:'10001/10001/01010/00100/00100/00100/00100',Z:'11111/00001/00010/00100/01000/10000/11111',
 '0':'01110/10001/10011/10101/11001/10001/01110','1':'00100/01100/00100/00100/00100/00100/01110','2':'01110/10001/00001/00010/00100/01000/11111','3':'11110/00001/00001/01110/00001/00001/11110','4':'00010/00110/01010/10010/11111/00010/00010','5':'11111/10000/10000/11110/00001/00001/11110','6':'01110/10000/10000/11110/10001/10001/01110','7':'11111/00001/00010/00100/01000/01000/01000','8':'01110/10001/10001/01110/10001/10001/01110','9':'01110/10001/10001/01111/00001/00001/01110'
};
export const GLYPH_MIN_OVERLAP=.65;
export const GLYPH_CHARACTERS='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?';
glyphs['!']='00100/00100/00100/00100/00100/00000/00100';
glyphs['?']='01110/10001/00001/00010/00100/00000/00100';
/** A punctuation candidate must have a lower dot separated from the upper stroke. */
export function hasSeparatedDot(design:BannerDesignV1):boolean{const pixels=schematic(design,FIT_WIDTH,FIT_HEIGHT).pixels,black=DYES.indexOf('black');const occupied=(y:number)=>pixels.subarray(y*FIT_WIDTH,(y+1)*FIT_WIDTH).some(v=>v===black);return Array.from({length:14},(_,y)=>y).some(occupied)&&[17,18,19].some(occupied)&&[14,15,16,17].some(y=>!occupied(y)&&Array.from({length:19-y},(_,i)=>y+i+1).some(occupied));}
export function glyphAvailable(char:string,design:BannerDesignV1,match:number):boolean{return match>=GLYPH_MIN_OVERLAP&&(!['!','?'].includes(char)||hasSeparatedDot(design));}
export type Glyph={char:string;design:BannerDesignV1;match:number;target:string;available:boolean};
const strokes:Partial<Record<string,Pattern[]>>={A:['stripe_left','stripe_right','stripe_top','stripe_middle'],B:['stripe_left','stripe_top','stripe_middle','stripe_bottom','stripe_right'],C:['stripe_left','stripe_top','stripe_bottom'],D:['stripe_left','stripe_right','stripe_top','stripe_bottom'],E:['stripe_left','stripe_top','stripe_middle','stripe_bottom'],F:['stripe_left','stripe_top','stripe_middle'],H:['stripe_left','stripe_right','stripe_middle'],I:['stripe_center','stripe_top','stripe_bottom'],L:['stripe_left','stripe_bottom'],O:['stripe_left','stripe_right','stripe_top','stripe_bottom'],P:['stripe_left','stripe_top','stripe_middle'],T:['stripe_center','stripe_top'],U:['stripe_left','stripe_right','stripe_bottom'],X:['cross'],Z:['stripe_top','stripe_downleft','stripe_bottom'],'1':['stripe_center','stripe_bottom'],'7':['stripe_top','stripe_downleft']};
export function generateGlyphs():Glyph[]{
 return [...GLYPH_CHARACTERS].map(char=>{
  const grid=glyphs[char].split('/'),target=new Uint8ClampedArray(FIT_WIDTH*FIT_HEIGHT*4),binary:boolean[]=[];
  for(let y=0;y<FIT_HEIGHT;y++)for(let x=0;x<FIT_WIDTH;x++){
   const fg=grid[Math.floor(y*7/FIT_HEIGHT)][Math.floor(x*5/FIT_WIDTH)]==='1',i=x+y*FIT_WIDTH;
   const hex=DYE_COLORS[fg?'black':'white'];for(let j=0;j<3;j++)target[4*i+j]=parseInt(hex.slice(1+2*j,3+2*j),16);target[i*4+3]=255;binary.push(fg);
  }
  const score=(design:BannerDesignV1)=>{const pixels=schematic(design,FIT_WIDTH,FIT_HEIGHT).pixels;let union=0,intersection=0;pixels.forEach((v,i)=>{const fg=DYES[v]==='black';if(fg||binary[i])union++;if(fg&&binary[i])intersection++;});return union?intersection/union:0;};
  const candidates=[fitBanner(target,{colors:['white','black'],beam:16,penalty:.0001}).design,fitBanner(target,{colors:['white','black'],beam:16,penalty:0}).design];
  const offline=OFFLINE_GLYPH_CANDIDATES[char];if(offline)candidates.push({...emptyDesign(),...offline});
  const manual=strokes[char];if(manual)candidates.push({...emptyDesign(),layers:manual.map(pattern=>({pattern,dye:'black'}))});
  const ranked=candidates.map(design=>({design,match:score(design)})).sort((a,b)=>Number(glyphAvailable(char,b.design,b.match))-Number(glyphAvailable(char,a.design,a.match))||b.match-a.match||a.design.layers.length-b.design.layers.length);
  const {design,match}=ranked[0];return {char,design,match,target:glyphs[char],available:glyphAvailable(char,design,match)};
 });
}
export function recolorGlyph(design:BannerDesignV1,foreground:Dye,background:Dye):BannerDesignV1{
 const color=(d:Dye)=>d==='black'?foreground:background;
 return {...design,base:color(design.base),layers:design.layers.map(l=>({...l,dye:color(l.dye)}))};
}
