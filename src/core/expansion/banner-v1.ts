/** Java 1.21.1 vanilla rule data; original schematic masks, not game textures. */
export const DYES = ['white','orange','magenta','light_blue','yellow','lime','pink','gray','light_gray','cyan','purple','blue','brown','green','red','black'] as const;
export type Dye=typeof DYES[number];
export const DYE_COLORS:Record<Dye,string>={white:'#f9fffe',orange:'#f9801d',magenta:'#c74ebd',light_blue:'#3ab3da',yellow:'#fed83d',lime:'#80c71f',pink:'#f38baa',gray:'#474f52',light_gray:'#9d9d97',cyan:'#169c9c',purple:'#8932b8',blue:'#3c44aa',brown:'#835432',green:'#5e7c16',red:'#b02e26',black:'#1d1d21'};
export const BASIC_PATTERNS=['square_bottom_left','square_bottom_right','square_top_left','square_top_right','stripe_bottom','stripe_top','stripe_left','stripe_right','stripe_center','stripe_middle','stripe_downright','stripe_downleft','small_stripes','cross','straight_cross','triangle_bottom','triangle_top','triangles_bottom','triangles_top','diagonal_left','diagonal_up_right','diagonal_up_left','diagonal_right','circle','rhombus','half_vertical','half_horizontal','half_vertical_right','half_horizontal_bottom','border','curly_border','gradient','gradient_up','bricks'] as const;
export const SPECIAL_PATTERNS=['creeper','flower','globe','mojang','piglin','skull','flow','guster'] as const;
export type Pattern=typeof BASIC_PATTERNS[number]|typeof SPECIAL_PATTERNS[number];
export const PATTERNS:readonly Pattern[]=[...BASIC_PATTERNS,...SPECIAL_PATTERNS];
export const PREVIEW_PATTERNS=PATTERNS;
export const FIT_PATTERNS=BASIC_PATTERNS.filter(p=>!['curly_border','gradient','gradient_up','bricks'].includes(p));
export type Layer={pattern:Pattern;dye:Dye};
export const JAVA_BANNER_VERSIONS=['1.21.1','1.21.2','1.21.11'] as const;
export type JavaBannerVersion=typeof JAVA_BANNER_VERSIONS[number];
export type BannerDesignV1={schemaVersion:1;edition:'java'|'bedrock';gameVersion:JavaBannerVersion|'1.21.0';mode:'survival'|'command';base:Dye;layers:Layer[]};
export const emptyDesign=():BannerDesignV1=>({schemaVersion:1,edition:'java',gameVersion:'1.21.1',mode:'survival',base:'white',layers:[]});
export function validateBanner(value:unknown):BannerDesignV1{
 if(!value||typeof value!=='object')throw new Error('Invalid design');
 const d=value as BannerDesignV1;
 if(d.schemaVersion!==1||!((d.edition==='java'&&JAVA_BANNER_VERSIONS.some(v=>v===d.gameVersion))||(d.edition==='bedrock'&&d.gameVersion==='1.21.0'&&d.mode==='survival'))||!['survival','command'].includes(d.mode)||!DYES.includes(d.base)||!Array.isArray(d.layers)||d.layers.length>(d.mode==='survival'?6:16))throw new Error('Invalid version, dye, mode or layer count. Survival allows 6 patterns; command editor allows 16.');
 if(d.layers.some(l=>!l||!PATTERNS.includes(l.pattern)||!DYES.includes(l.dye)))throw new Error('Unknown pattern or dye');
 return {schemaVersion:1,edition:d.edition,gameVersion:d.gameVersion,mode:d.mode,base:d.base,layers:d.layers.map(l=>({pattern:l.pattern,dye:l.dye}))};
}
export function templateFor(p:Pattern,edition:BannerDesignV1['edition']='java',version:BannerDesignV1['gameVersion']='1.21.1'):string|undefined{
 if(edition==='bedrock'){const names:Partial<Record<Pattern,string>>={bricks:'Field Masoned Banner Pattern',curly_border:'Bordure Indented Banner Pattern',creeper:'Creeper Charge Banner Pattern',flower:'Flower Charge Banner Pattern',globe:'Globe Banner Pattern',mojang:'Thing Banner Pattern',piglin:'Snout Banner Pattern',skull:'Skull Charge Banner Pattern',flow:'Flow Banner Pattern',guster:'Guster Banner Pattern'};return names[p];}
 if(version==='1.21.2'||version==='1.21.11'){if(p==='bricks')return 'minecraft:field_masoned_banner_pattern';if(p==='curly_border')return 'minecraft:bordure_indented_banner_pattern';}
 return (SPECIAL_PATTERNS as readonly string[]).includes(p)?'minecraft:'+p+'_banner_pattern':undefined;
}
export function recipe(design:BannerDesignV1,shield=false){
 const d=validateBanner(design);
 if(d.layers.length>6)return null;
 const items:Record<string,number>={[d.base+'_wool']:6,stick:1},templates=new Set<string>();
 const steps=d.layers.map((l,index)=>{const dye=l.dye+'_dye';items[dye]=(items[dye]??0)+1;const template=templateFor(l.pattern,d.edition,d.gameVersion);if(template)templates.add(template);return {index:index+1,...l,template};});
 if(shield)items.shield=1;
 return {items,templates:[...templates],steps,shield};
}
export function javaCommand(design:BannerDesignV1,shield=false):string{
 const d=validateBanner(design);
 if(d.edition!=='java')throw new Error('Java commands are not supported in Bedrock.');
 const patterns=d.layers.map(l=>'{pattern:"minecraft:'+l.pattern+'",color:"'+l.dye+'"}').join(',');
 const components=[...(shield?['minecraft:base_color="'+d.base+'"']:[]),...(d.layers.length?['minecraft:banner_patterns=['+patterns+']']:[])];
 return '/give @s minecraft:'+(shield?'shield':d.base+'_banner')+(components.length?'['+components.join(',')+']':'')+' 1';
}
const mirror:Partial<Record<Pattern,Pattern>>={square_bottom_left:'square_bottom_right',square_bottom_right:'square_bottom_left',square_top_left:'square_top_right',square_top_right:'square_top_left',stripe_left:'stripe_right',stripe_right:'stripe_left',stripe_downright:'stripe_downleft',stripe_downleft:'stripe_downright',half_vertical:'half_vertical_right',half_vertical_right:'half_vertical',diagonal_left:'diagonal_right',diagonal_right:'diagonal_left',diagonal_up_left:'diagonal_up_right',diagonal_up_right:'diagonal_up_left'};
const symmetric:Pattern[]=['stripe_bottom','stripe_top','stripe_center','stripe_middle','small_stripes','cross','straight_cross','triangle_bottom','triangle_top','triangles_bottom','triangles_top','circle','rhombus','half_horizontal','half_horizontal_bottom','border','gradient','gradient_up'];
export function mirrorDesign(design:BannerDesignV1):BannerDesignV1{
 const d=validateBanner(design);
 return {...d,layers:d.layers.map(l=>{const pattern=mirror[l.pattern]??(symmetric.includes(l.pattern)?l.pattern:undefined);if(!pattern)throw new Error('No verified horizontal mirror for '+l.pattern);return {...l,pattern};})};
}
/** Schematic coordinates normalized to the cloth rectangle. Unsupported masks explicitly return null. */
export function mask(p:Pattern,x:number,y:number):boolean|null{
 switch(p){
 case 'square_bottom_left':return x<1/3&&y>=2/3;
 case 'square_bottom_right':return x>=2/3&&y>=2/3;
 case 'square_top_left':return x<1/3&&y<1/3;
 case 'square_top_right':return x>=2/3&&y<1/3;
 case 'stripe_bottom':return y>=2/3;
 case 'stripe_top':return y<1/3;
 case 'stripe_left':return x<1/3;
 case 'stripe_right':return x>=2/3;
 case 'stripe_center':return Math.abs(x-.5)<1/6;
 case 'stripe_middle':return Math.abs(y-.5)<1/6;
 case 'stripe_downright':return Math.abs(x-y)<.14;
 case 'stripe_downleft':return Math.abs(x+y-1)<.14;
 case 'small_stripes':return Math.abs((x*4%1)-.5)<.24;
 case 'cross':return Math.abs(x-y)<.12||Math.abs(x+y-1)<.12;
 case 'straight_cross':return Math.abs(x-.5)<1/6||Math.abs(y-.5)<1/6;
 case 'triangle_bottom':return y>=.5+Math.abs(x-.5);
 case 'triangle_top':return y<=.5-Math.abs(x-.5);
 case 'triangles_bottom':return y>=.8+.2*Math.abs((x*3%1)*2-1);
 case 'triangles_top':return y<=.2-.2*Math.abs((x*3%1)*2-1);
 case 'diagonal_left':return x+y<1-1e-9;
 case 'diagonal_up_right':return x+y>=1-1e-9;
 case 'diagonal_up_left':return x<=y+1e-9;
 case 'diagonal_right':return x>y+1e-9;
 case 'circle':return Math.hypot((x-.5)*1.4,y-.5)<.23;
 case 'rhombus':return Math.abs(x-.5)+Math.abs(y-.5)<.36;
 case 'half_vertical':return x<.5;
 case 'half_vertical_right':return x>=.5;
 case 'half_horizontal':return y<.5;
 case 'half_horizontal_bottom':return y>=.5;
 case 'border':return x<.12||x>.88||y<.08||y>.92;
 case 'curly_border':return x<.07+.08*Math.abs(Math.sin(y*8*Math.PI))||x>1-(.07+.08*Math.abs(Math.sin(y*8*Math.PI)))||y<.04+.06*Math.abs(Math.sin(x*6*Math.PI))||y>1-(.04+.06*Math.abs(Math.sin(x*6*Math.PI)));
 case 'bricks':{const row=Math.floor(y*8),xx=(x*3+(row%2)*.5)%1;return y*8%1<.12||xx<.11;}
 case 'gradient':case 'gradient_up':{const a=p==='gradient'?1-y:y;const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];return a>(bayer[(Math.floor(Math.min(x,1-x)*24+1e-9)%4)+4*(Math.floor(y*40)%4)]+.5)/16;}
 case 'creeper':return ((x>.16&&x<.43)||(x>.57&&x<.84))&&y>.24&&y<.43||x>.37&&x<.63&&y>.43&&y<.66||((x>.23&&x<.4)||(x>.6&&x<.77))&&y>.59&&y<.78;
 case 'flower':{const dx=x-.5,dy=(y-.5)*1.5,a=Math.atan2(dy,dx),r=Math.hypot(dx,dy);return r<.11||r<.22+.09*Math.cos(8*a);}
 case 'globe':{const dx=x-.5,dy=(y-.5)*1.35,r=Math.hypot(dx,dy);return r<.34&&(r>.29||Math.abs(dy)<.04||Math.abs(dx)<.035||Math.abs(dx*dx+dy*dy*.4-.035)<.008);}
 case 'mojang':return (x>.22&&x<.76&&y>.28&&y<.72)&&(x<.34||y<.37||y>.63||x>.65&&y>.49||y>.45&&y<.54&&x>.42);
 case 'piglin':return x>.18&&x<.82&&y>.34&&y<.68&&!(((x>.3&&x<.43)||(x>.57&&x<.7))&&y>.43&&y<.58);
 case 'skull':{const head=((x-.5)/.30)**2+((y-.38)/.20)**2<1,eyes=((x>.28&&x<.43)||(x>.57&&x<.72))&&y>.32&&y<.43;return head&&!eyes||x>.35&&x<.65&&y>.49&&y<.60||y>.63&&y<.82&&(Math.abs(x-(y-.63)*2.7-.25)<.055||Math.abs(x+(y-.63)*2.7-.75)<.055);}
 case 'flow':case 'guster':{const dx=x-.5,dy=(y-.5)*1.4,r=Math.hypot(dx,dy),a=Math.atan2(dy,dx);return r>.07&&r<.39&&(Math.sin((p==='flow'?2:3)*a+r*28)>.59||p==='guster'&&r<.16);}
 default:return null;
 }
}
export function schematic(design:BannerDesignV1,w=24,h=40,shield=false):{pixels:Uint8Array;unrendered:Pattern[]}{
 const d=validateBanner(design);if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w*h>65536)throw new Error('Invalid preview size');
 const pixels=new Uint8Array(w*h).fill(DYES.indexOf(d.base)),unrendered:Pattern[]=[];
 for(const l of d.layers){if(mask(l.pattern,.5,.5)===null){unrendered.push(l.pattern);continue;}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const nx=(x+.5)/w,ny=(y+.5)/h; // Shield uses a separate compressed crop, not an exact game texture.
    if(mask(l.pattern,shield ? .08+nx*.84 : nx,shield ? .05+ny*.9 : ny))pixels[x+y*w]=DYES.indexOf(l.dye);
  }
 }
 return {pixels,unrendered};
}

/** Editor face geometry only. Original schematic remains the glyph/image fitting
 * and historical gallery scoring format. No vanilla texture assets used. */
export function editorFace(design:BannerDesignV1,shield=false){
 const width=shield?12:20,height=shield?22:40;
 // Remap the entire original schematic to the face instead of clipping edges.
 // This is a proportion-corrected schematic, not a sampled game texture.
 return {width,height,...schematic(design,width,height,false)};
}
export function editorFaceRect(width:number,height:number,canvasWidth=300,canvasHeight=500){
 const scale=Math.max(1,Math.floor(Math.min((canvasWidth-40)/width,(canvasHeight-40)/height)));
 return {scale,x:Math.floor((canvasWidth-width*scale)/2),y:Math.floor((canvasHeight-height*scale)/2),width:width*scale,height:height*scale};
}
