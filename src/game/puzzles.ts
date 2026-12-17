export type Puzzle='mirrors'|'bridge'|'flow'|'harmony';
export type Chapter='jungle'|'water'|'rain'|'festival'|'coast'|'grandma';
export type RewardStep='poem'|'memories';
export type Direction=0|1|2|3;
export const MIRROR_POINTS=[[2,3],[2,1],[4,1]] as const;
export const LIGHT_TARGET=[4,3] as const;
export type PuzzleState={mirrors:boolean[];sunlit:boolean;bridge:number[];bridgeBuilt:boolean;valves:number[];flowSolved:boolean;shells:number[];harmonySolved:boolean;discovery:boolean;treehouse:boolean};
export const freshPuzzles=():PuzzleState=>({mirrors:[false,false,true],sunlit:false,bridge:[],bridgeBuilt:false,valves:[0,0],flowSolved:false,shells:[0,0,0],harmonySolved:false,discovery:false,treehouse:false});
export function traceLight(mirrors:boolean[]){
 let x=0,y=3,d:Direction=0;const points:[[number,number],...[number,number][]]=[[x,y]];
 const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
 const seen=new Set<string>();
 for(let i=0;i<50;i++){x+=dirs[d][0];y+=dirs[d][1];points.push([x,y]);if(x===LIGHT_TARGET[0]&&y===LIGHT_TARGET[1])return {hit:true,points};if(x<0||x>4||y<0||y>4)return {hit:false,points};const key=x+','+y+','+d;if(seen.has(key))break;seen.add(key);const m=MIRROR_POINTS.findIndex(p=>p[0]===x&&p[1]===y);if(m>=0)d=(mirrors[m]?[3,2,1,0][d]:[1,0,3,2][d]) as Direction;}
 return {hit:false,points};
}
export const BRIDGE_TARGET=[2,3,1] as const;
export const FLOW_TARGET=[1,2] as const;
export const HARMONY_TARGET=[2,0,1] as const;
export function setPuzzle(p:PuzzleState,kind:Puzzle,index:number):PuzzleState{
 if(kind==='mirrors'&&index>=0&&index<3&&!p.sunlit){const mirrors=p.mirrors.map((v,i)=>i===index?!v:v);return {...p,mirrors,sunlit:traceLight(mirrors).hit};}
 if(kind==='bridge'&&p.sunlit&&!p.bridgeBuilt&&index>=1&&index<=3){const bridge=[...p.bridge,index];const correct=bridge.every((v,i)=>v===BRIDGE_TARGET[i]);return {...p,bridge:correct?bridge:[],bridgeBuilt:correct&&bridge.length===3};}
 if(kind==='flow'&&index>=0&&index<2&&!p.flowSolved){const valves=p.valves.map((v,i)=>i===index?(v+1)%3:v);return {...p,valves,flowSolved:valves.every((v,i)=>v===FLOW_TARGET[i])};}
 if(kind==='harmony'&&p.flowSolved&&index>=0&&index<3&&!p.harmonySolved){const shells=p.shells.map((v,i)=>i===index?(v+1)%3:v);return {...p,shells,harmonySolved:shells.every((v,i)=>v===HARMONY_TARGET[i])};}
 return p;
}
export const canBridge=(p:PuzzleState,green:boolean,restored:boolean)=>green&&restored&&p.sunlit;
export const rewardTitle=(chapter:Chapter)=>({jungle:'The Singing Jungle',water:'Emerald Waters',rain:'The Rain Garden',festival:'Festival of Flavors',coast:'Brazilian Shores — Beto Carrero',grandma:'Grandma’s House'})[chapter];
export const rewardTheme=(chapter:Chapter)=>({jungle:'Childhood in the tropical forest',water:'Nature, water and childhood wonder',rain:'The earth after rain',festival:'Bolivia, familiar flavors and family gatherings',coast:'Trips to Brazil with Grandma and cousins',grandma:'Family photographs, kindness, laughter and belonging'})[chapter];
export const nextReward=(step:RewardStep):RewardStep|null=>step==='poem'?'memories':null;
export type MelodyNote={pitch:number;duration:number;gap:number};
export const BIRD_PERFORMANCE:MelodyNote[]=[
 {pitch:67,duration:.65,gap:.08},{pitch:69,duration:.32,gap:.04},{pitch:72,duration:.8,gap:.08},{pitch:76,duration:.55,gap:.05},{pitch:74,duration:.35,gap:.06},{pitch:72,duration:.9,gap:.12},
 {pitch:69,duration:.36,gap:.04},{pitch:72,duration:.38,gap:.04},{pitch:74,duration:.7,gap:.06},{pitch:79,duration:1.05,gap:.1},{pitch:76,duration:.42,gap:.04},{pitch:74,duration:.36,gap:.04},{pitch:72,duration:.8,gap:.1},{pitch:69,duration:.45,gap:.05},{pitch:67,duration:1.1,gap:.1}];
export const performanceDuration=BIRD_PERFORMANCE.reduce((n,v)=>n+v.duration+v.gap,0);

// One voice contract for the call and Clarita's response; pitch and envelope never diverge.
export const ANSWER_VOICES={leaf:{pitch:67,duration:.72,gap:.13},sky:{pitch:69,duration:.72,gap:.13},sun:{pitch:72,duration:.9,gap:.13}} as const;
export const answerVoice=(note:keyof typeof ANSWER_VOICES)=>ANSWER_VOICES[note];
export const answerDuration=(notes:(keyof typeof ANSWER_VOICES)[])=>notes.reduce((n,v)=>n+answerVoice(v).duration+answerVoice(v).gap,0);
