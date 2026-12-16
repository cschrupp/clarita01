import {CHAPTER_ORDER} from './grandma';
import type {Chapter} from './puzzles';
export type Memory={id:string;type:'photo'|'video';src:string;caption:string;poster?:string};
export type Manifest=Partial<Record<Chapter,Memory[]>>;
const obj=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x);
const path=(s:unknown,chapter:Chapter,ext:string)=>typeof s==='string'&&new RegExp('^memories/'+chapter+'/[pv][0-9]{2}\\.'+ext+'$').test(s);
export function parseManifest(x:unknown):Manifest|null{
 if(!obj(x))return null;const result:Manifest={},ids=new Set<string>();
 for(const chapter of CHAPTER_ORDER){const list=x[chapter];if(!Array.isArray(list)||list.length>30)return null;const valid:Memory[]=[];
 for(const m of list){if(!obj(m)||typeof m.id!=='string'||!(/^[PV][0-9]{2}$/).test(m.id)||ids.has(m.id)||typeof m.caption!=='string'||m.caption.length>180||(m.type!=='photo'&&m.type!=='video')||!path(m.src,chapter,m.type==='photo'?'jpg':'mp4')||m.src!=='memories/'+chapter+'/'+m.id.toLowerCase()+(m.type==='photo'?'.jpg':'.mp4'))return null;
 if(m.type==='video'&&(!path(m.poster,chapter,'jpg')||m.poster!=='memories/'+chapter+'/'+m.id.toLowerCase()+'.jpg'))return null;
 ids.add(m.id);valid.push(m as Memory);}
 result[chapter]=valid;}
 return result;
}
export function memoryList(m:Manifest,chapter:Chapter|'all'):Memory[]{return chapter==='all'?CHAPTER_ORDER.flatMap(id=>m[id]||[]):m[chapter]||[];}
export async function loadMemories():Promise<Manifest|null>{try{const embedded=document.getElementById('memory-manifest')?.textContent;if(embedded)return parseManifest(JSON.parse(embedded));const response=await fetch(new URL('memories/manifest.json',document.baseURI));if(!response.ok)return null;return parseManifest(await response.json());}catch{return null;}}
