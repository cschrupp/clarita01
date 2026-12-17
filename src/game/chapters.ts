import {clamp,distance,type Vec,type Rect} from './world';
export type LandChapter='rain'|'festival';
export type NewPuzzle='irrigation'|'planting'|'kitchen'|'table';
export const GARDEN_START={x:45,y:210}, VILLAGE_START={x:45,y:210};
export const GARDEN_BEDS:Rect[]=[{x:440,y:145,w:75,h:25},{x:440,y:268,w:75,h:25}];
export const GARDEN={keeper:{x:135,y:210},water:{x:290,y:210},beds:{x:477,y:157},frog:{x:300,y:340},exit:{x:740,y:210}};
export const VILLAGE={cook:{x:140,y:210},kitchen:{x:315,y:210},table:{x:505,y:210},musician:{x:440,y:340},elder:{x:370,y:285},child:{x:510,y:300},traveler:{x:570,y:155},exit:{x:740,y:210}};
export const CHAPTER_WIDTH=800,CHAPTER_HEIGHT=420;
export const LAND_OBSTACLES:Record<LandChapter,Rect[]>={rain:[{x:130,y:36,w:110,h:90},{x:345,y:38,w:100,h:75},{x:470,y:310,w:90,h:80},{x:630,y:0,w:30,h:165},{x:630,y:255,w:30,h:165}],festival:[{x:130,y:35,w:110,h:90},{x:295,y:36,w:115,h:92},{x:490,y:35,w:110,h:90},{x:630,y:0,w:30,h:165},{x:630,y:255,w:30,h:165}]};
export const EXIT_GATE={x:630,y:165,w:30,h:90};
export function chapterSolid(p:Vec,chapter:LandChapter,open:boolean){
 if(p.x<12||p.x>788||p.y<16||p.y>404)return true;
 return [...LAND_OBSTACLES[chapter],...(open?[]:[EXIT_GATE])].some(r=>p.x+5>r.x&&p.x-5<r.x+r.w&&p.y+5>r.y&&p.y-5<r.y+r.h);
}
export function chapterSlide(p:Vec,delta:Vec,chapter:LandChapter,open:boolean){
 const x={x:clamp(p.x+delta.x,12,788),y:p.y};const q=chapterSolid(x,chapter,open)?p:x;
 const y={x:q.x,y:clamp(q.y+delta.y,16,404)};return chapterSolid(y,chapter,open)?q:y;
}
export const chapterCamera=(p:Vec)=>({x:Math.round(clamp(p.x-240,0,320)),y:Math.round(clamp(p.y-135,0,150))});
export function nearBed(p:Vec){return GARDEN_BEDS.some(b=>p.x>=b.x-12&&p.x<=b.x+b.w+12&&p.y>=b.y-12&&p.y<=b.y+b.h+12);}
export const nearFrog=(p:Vec)=>distance(p,GARDEN.frog)<=47;
export function chapterNearby(p:Vec,chapter:LandChapter){if(chapter==='rain'&&nearBed(p))return 'beds';if(chapter==='rain'&&nearFrog(p))return 'frog';return Object.entries(chapter==='rain'?GARDEN:VILLAGE).find(([id,v])=>id!=='beds'&&distance(p,v)<32)?.[0];}
// N=1,E=2,S=4,W=8. Source west of cell 3; two outlets east of cells 2 and 8.
export const PIPE_INITIAL=[0,12,10,10,11,0,0,6,10];
export const ROTATABLE=[1,4,7];
export const rotatePipe=(m:number)=>((m<<1)&15)|(m>>3);
export function waterNetwork(pipes:number[]){
 const dirs=[{b:1,op:4,dx:0,dy:-1},{b:2,op:8,dx:1,dy:0},{b:4,op:1,dx:0,dy:1},{b:8,op:2,dx:-1,dy:0}];
 const wet=new Set<number>([3]),queue=[3],outlets=new Set<number>();let leaks=0;
 for(let q=0;q<queue.length;q++){const i=queue[q],x=i%3,y=Math.floor(i/3);for(const d of dirs){if(!(pipes[i]&d.b))continue;const nx=x+d.dx,ny=y+d.dy;
 if(i===3&&d.b===8)continue;
 if((i===2||i===8)&&d.b===2){outlets.add(i);continue;}
 if(nx<0||nx>2||ny<0||ny>2){leaks++;continue;}
 const j=ny*3+nx;if(!(pipes[j]&d.op)){leaks++;continue;}if(!wet.has(j)){wet.add(j);queue.push(j);}
 }}
 return {wet:[...wet],outlets:[...outlets],leaks,solved:outlets.size===2&&leaks===0};
}
export const PLANTS=['Water lily','Sunflower','Fern'] as const;
export const PLOTS=['Sunny dry bed','Shaded bed','Pond edge'] as const;
export const PLANT_TARGET=[1,2,0];
export const FOOD=['Pastry dough','Potato and peas','Mote (maize)','Pork broth'] as const;
export const FOOD_TARGET=[1,1,2,2]; // 1 salteña, 2 patasca
export const GUESTS=['Elder','Child','Cook','Traveler'] as const;
export const SEATS=['Quiet corner','Beside the elder','Near the kitchen','Open welcome seat'] as const;
export const TABLE_TARGET=[0,1,2,3];
export type LaterState={pipes:number[];irrigated:boolean;plants:number[];planted:boolean;food:number[];cooked:boolean;seats:number[];tableReady:boolean;keeperMet:boolean;cookMet:boolean;frogSeen:boolean;musicianMet:boolean};
export const freshLater=():LaterState=>({pipes:[...PIPE_INITIAL],irrigated:false,plants:[-1,-1,-1],planted:false,food:[0,0,0,0],cooked:false,seats:[-1,-1,-1,-1],tableReady:false,keeperMet:false,cookMet:false,frogSeen:false,musicianMet:false});
const assign=(a:number[],i:number,v:number)=>a.map((x,j)=>j===i?v:x);
const matches=(a:number[],b:number[])=>a.every((v,i)=>v===b[i]);
export function laterAction(s:LaterState,kind:NewPuzzle,index:number,value?:number):LaterState{
 if(!Number.isInteger(index))return s;
 if(kind==='irrigation'&&ROTATABLE.includes(index)&&!s.irrigated){const pipes=assign(s.pipes,index,rotatePipe(s.pipes[index]));return {...s,pipes,irrigated:waterNetwork(pipes).solved};}
 if(kind==='planting'&&s.irrigated&&!s.planted&&index>=0&&index<3&&value!==undefined&&Number.isInteger(value)&&value>=0&&value<3){const plants=assign(s.plants,index,value);return {...s,plants,planted:matches(plants,PLANT_TARGET)};}
 if(kind==='kitchen'&&!s.cooked&&index>=0&&index<4&&(value===1||value===2)){const food=assign(s.food,index,value);return {...s,food,cooked:matches(food,FOOD_TARGET)};}
 if(kind==='table'&&s.cooked&&!s.tableReady&&index>=0&&index<4&&value!==undefined&&Number.isInteger(value)&&value>=0&&value<4){const seats=assign(s.seats,index,value);return {...s,seats,tableReady:matches(seats,TABLE_TARGET)};}
 return s;
}
export const laterDone=(s:LaterState,k:NewPuzzle)=>k==='irrigation'?s.irrigated:k==='planting'?s.planted:k==='kitchen'?s.cooked:s.tableReady;
