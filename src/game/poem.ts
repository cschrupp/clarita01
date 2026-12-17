import {CHAPTER_ORDER} from './grandma';
import {type Chapter} from './puzzles';
export type PrivatePoem={title:string;full:string;excerpts:Partial<Record<Chapter,string>>};
// Public source deliberately contains no personal poem or media. The private build may supply a JSON script.
export function readPrivatePoem():PrivatePoem|null{
 try{const node=document.getElementById('private-poem');if(!node)return null;const p=JSON.parse(node.textContent||'null');if(!p||typeof p.title!=='string'||typeof p.full!=='string'||!p.full.trim()||!p.excerpts||typeof p.excerpts!=='object')return null;return {title:p.title,full:p.full,excerpts:Object.fromEntries(CHAPTER_ORDER.filter(k=>typeof p.excerpts[k]==='string').map(k=>[k,p.excerpts[k]]))};}catch{return null;}
}

export async function loadPoem():Promise<PrivatePoem|null>{const embedded=readPrivatePoem();if(embedded)return embedded;try{const r=await fetch(new URL('memories/poem.json',document.baseURI));if(!r.ok)return null;const p=await r.json();if(!p||typeof p.title!=='string'||typeof p.full!=='string'||!p.full.trim()||!p.excerpts||typeof p.excerpts!=='object')return null;return {title:p.title,full:p.full,excerpts:Object.fromEntries(CHAPTER_ORDER.filter(k=>typeof p.excerpts[k]==='string').map(k=>[k,p.excerpts[k]]))};}catch{return null;}}
