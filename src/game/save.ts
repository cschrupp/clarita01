import {initial,type State,type Scene} from './engine';
import {solidAt} from './world';
import {aquaticSolid} from './aquatic';
import {chapterSolid,waterNetwork,PLANT_TARGET,FOOD_TARGET,TABLE_TARGET} from './chapters';
import {coastSolid,oceanSolid,PLANK_GAPS} from './coast';
import {homeSolid,CHAPTER_ORDER,GRANDMA_OBJECTS} from './grandma';
import {CLUES} from './clues';
import {traceLight,BRIDGE_TARGET,FLOW_TARGET,HARMONY_TARGET,type Chapter} from './puzzles';
export const SAVE_KEY='clarita.journey.v1',SETTINGS_KEY='clarita.settings.v1';
export type Settings={volume:number;music:number;effects:number;ambience:number;reducedMotion:boolean};
export const DEFAULT_SETTINGS:Settings={volume:.65,music:1,effects:1,ambience:0,reducedMotion:false};
export type JourneySave={version:1;current:State;entries:Partial<Record<Chapter,State>>};
const scenes:Scene[]=['jungle','chapter','river','water','waterReward','rain','rainReward','festival','festivalReward','coast','ocean','coastReward','grandma','grandmaReward','complete'];
const sceneChapter:Partial<Record<Scene,Chapter>>={jungle:'jungle',water:'water',rain:'rain',festival:'festival',coast:'coast',grandma:'grandma'};
export const chapterAt=(s:State)=>sceneChapter[s.scene];
const obj=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x);
const same=(a:readonly unknown[],b:readonly unknown[])=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const unique=(a:unknown[])=>new Set(a).size===a.length;
const nums=(a:unknown[],len:number,min:number,max:number)=>a.length===len&&a.every(v=>typeof v==='number'&&Number.isInteger(v)&&v>=min&&v<=max);
function shape(x:unknown,base:unknown):boolean{
 if(Array.isArray(base))return Array.isArray(x)&&x.length<=64;
 if(obj(base))return obj(x)&&Object.keys(base).every(k=>shape(x[k],base[k]));
 if(base===null)return x===null||typeof x==='string';
 return typeof x===typeof base&&(typeof x!=='number'||Number.isFinite(x));
}
export function checkpoint(s:State):State{
 const copy=JSON.parse(JSON.stringify(s)) as State;
 return {...copy,panel:null,events:[],velocity:{x:0,y:0},walking:false,birdStart:-100};
}
function validateState(x:unknown):State|null{
 if(!shape(x,initial()))return null;
 const s=x as State,p=s.puzzles,l=s.later,c=s.coast;
 if(!scenes.includes(s.scene)||!['up','down','left','right'].includes(s.facing)||!['poem','memories'].includes(s.rewardStep)||s.time<0||s.time>1e8||s.message.length>4000)return null;
 if(![0,1].includes(s.birdRound)||s.notes.length>6||!s.notes.every(n=>['leaf','sky','sun'].includes(n))||!unique(s.pearls)||s.pearls.some(n=>![0,1,2].includes(n)))return null;
 if(!same(s.journal,CHAPTER_ORDER.slice(0,s.journal.length))||!unique(s.clues)||s.clues.some(k=>!Object.hasOwn(CLUES,k))||!unique(s.grandma.seen)||s.grandma.seen.some(k=>!Object.hasOwn(GRANDMA_OBJECTS,k)))return null;
 if(p.mirrors.length!==3||p.mirrors.some(v=>typeof v!=='boolean')||p.bridge.length>3||!p.bridge.every((v,i)=>v===BRIDGE_TARGET[i])||!nums(p.valves,2,0,2)||!nums(p.shells,3,0,2))return null;
 if(p.sunlit!==traceLight(p.mirrors).hit||p.bridgeBuilt!==(p.bridge.length===3)||p.flowSolved!==same(p.valves,FLOW_TARGET)||p.harmonySolved!==same(p.shells,HARMONY_TARGET))return null;
 if(!nums(l.pipes,9,0,15)||!nums(l.plants,3,-1,2)||!nums(l.food,4,0,2)||!nums(l.seats,4,-1,3)||!nums(c.planks,3,0,3)||c.lights.length!==3||c.debris.length!==2||[...c.lights,...c.debris].some(v=>typeof v!=='boolean'))return null;
 if(l.irrigated!==waterNetwork(l.pipes).solved||l.planted!==same(l.plants,PLANT_TARGET)||l.cooked!==same(l.food,FOOD_TARGET)||l.tableReady!==same(l.seats,TABLE_TARGET)||c.bridgeReady!==same(c.planks,PLANK_GAPS)||c.beachReady!==[...c.lights,...c.debris].every(v=>!v))return null;
 if(p.bridgeBuilt&&(!p.sunlit||!s.restored||!s.hasPencil)||p.flowSolved&&!s.reefRestored||p.harmonySolved&&!p.flowSolved||l.planted&&!l.irrigated||l.tableReady&&!l.cooked||c.beachReady&&!c.bridgeReady)return null;
 const n=s.journal.length;
 const expected:Partial<Record<Scene,number>>={jungle:0,chapter:0,rain:2,rainReward:2,festival:3,festivalReward:3,coast:4,ocean:4,coastReward:4,grandma:5,grandmaReward:5,complete:6};
 if(expected[s.scene]!==undefined&&n!==expected[s.scene]||s.scene==='river'&&(n<1||n>5)||(s.scene==='water'||s.scene==='waterReward')&&(n<1||n>2)||s.scene==='waterReward'&&n!==1)return null;
 if(n>=1&&(!s.gate||!s.restored||!p.bridgeBuilt)||n>=2&&(!s.reefRestored||!p.flowSolved||!p.harmonySolved||s.pearls.length!==3)||n>=3&&!l.planted||n>=4&&!l.tableReady||n>=5&&(!c.beachReady||!c.turtleSeen)||n>=6&&!s.grandma.seen.includes('pictures'))return null;
 const pos=s.player;
 const blocked=s.scene==='jungle'||s.scene==='chapter'?solidAt(pos,p.bridgeBuilt):s.scene==='river'?aquaticSolid(pos,'river',true):s.scene==='water'||s.scene==='waterReward'?aquaticSolid(pos,'water',s.reefRestored&&p.flowSolved):s.scene==='rain'||s.scene==='rainReward'?chapterSolid(pos,'rain',l.planted):s.scene==='festival'||s.scene==='festivalReward'?chapterSolid(pos,'festival',l.tableReady):s.scene==='coast'?coastSolid(pos,c):s.scene==='ocean'||s.scene==='coastReward'?oceanSolid(pos):homeSolid(pos);
 return blocked?null:checkpoint(s);
}
export function newJourney():JourneySave{const current=checkpoint(initial());return {version:1,current,entries:{jungle:current}};}
export function recordJourney(save:JourneySave,s:State,entry=false):JourneySave{
 const current=checkpoint(s),chapter=chapterAt(s);
 return {version:1,current,entries:entry&&chapter&&!save.entries[chapter]?{...save.entries,[chapter]:current}:save.entries};
}
export function decodeJourney(raw:string|null):JourneySave|null{
 try{if(!raw||raw.length>250000)return null;const x:unknown=JSON.parse(raw);if(!obj(x)||x.version!==1||!obj(x.entries))return null;const current=validateState(x.current);if(!current)return null;const entries:JourneySave['entries']={};for(const id of CHAPTER_ORDER){if(x.entries[id]===undefined)continue;const state=validateState(x.entries[id]);if(!state||chapterAt(state)!==id||state.journal.length>current.journal.length)return null;entries[id]=state;}if(!entries.jungle)return null;return {version:1,current,entries};}catch{return null;}
}
export function readJourney():JourneySave|null{try{return decodeJourney(localStorage.getItem(SAVE_KEY));}catch{return null;}}
export function writeJourney(s:JourneySave):boolean{try{localStorage.setItem(SAVE_KEY,JSON.stringify(s));return true;}catch{return false;}}
export function readSettings():Settings{try{const x=JSON.parse(localStorage.getItem(SETTINGS_KEY)||'null');if(!obj(x))return DEFAULT_SETTINGS;const bounded=(v:unknown,d:number)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(1,v)):d;return {volume:bounded(x.volume,.65),music:bounded(x.music,1),effects:bounded(x.effects,1),ambience:bounded(x.ambience,0),reducedMotion:typeof x.reducedMotion==='boolean'?x.reducedMotion:false};}catch{return DEFAULT_SETTINGS;}}
export function writeSettings(s:Settings){try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(s));}catch{}}
