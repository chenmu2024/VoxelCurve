const stop=new Set(['minecraft','mc','block','blocks','palette','palettes','color','colors','colour','colours','scheme','schemes','ideas','idea','in','for','the','a','of','build','building','material','materials']);
const words=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().split(/\s+/).filter(Boolean);
const aliases:Record<string,string>={Cherry:'cherry blossom wood',Birch:'birch wood',Spruce:'spruce wood',Oak:'oak wood','Dark oak':'dark oak wood',Mangrove:'mangrove wood',Acacia:'acacia wood'};
export function paletteSearchText(p:{name:string;theme:string;blocks:readonly {name:string}[]}){return [p.name,p.theme,aliases[p.theme]??'',...p.blocks.map(b=>b.name)].join(' ');}
export function matchesPaletteSearch(text:string,query:string){const hay=new Set(words(text));return words(query).filter(t=>!stop.has(t)).every(t=>hay.has(t)||[...hay].some(w=>w===t+'s'||t===w+'s'));}
