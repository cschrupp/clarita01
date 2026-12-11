import {clamp,distance,type Vec,type Rect} from './world';
export type CoastPanel='pirateBridge'|'beachLights'|'wheel';
export const COAST_START={x:45,y:210},OCEAN_START={x:45,y:150};
export const COAST={castle:{x:135,y:210},wheel:{x:295,y:210},bridge:{x:435,y:210},tamar:{x:625,y:210},lights:{x:825,y:210},dive:{x:1040,y:210}};
export const COAST_WIDTH=1120,COAST_HEIGHT=420;
export const COAST_WALLS:Rect[]=[{x:475,y:0,w:42,h:165},{x:475,y:255,w:42,h:165},{x:920,y:0,w:24,h:165},{x:920,y:255,w:24,h:165}];
export const PIRATE_GATE={x:475,y:165,w:42,h:90},BEACH_GATE={x:920,y:165,w:24,h:90};
export const PLANK_GAPS=[3,1,2] as const;
export const PLANK_LENGTHS=[1,2,3] as const;
// Each lantern's beam is shown in the puzzle and in the beach world. Sea-facing beams and litter obstruct the route.
export type CoastState={planks:number[];bridgeReady:boolean;wheelSeen:boolean;mapSeen:boolean;tamarSeen:boolean;lights:boolean[];debris:boolean[];beachReady:boolean;turtleSeen:boolean};
export const freshCoast=():CoastState=>({planks:[0,0,0],bridgeReady:false,wheelSeen:false,mapSeen:false,tamarSeen:false,lights:[true,true,true],debris:[true,true],beachReady:false,turtleSeen:false});
const assign=<T,>(a:T[],i:number,v:T)=>a.map((x,j)=>i===j?v:x);
export function coastAction(s:CoastState,kind:CoastPanel,index:number,value?:number):CoastState{
 if(kind==='pirateBridge'&&!s.bridgeReady&&Number.isInteger(index)&&index>=0&&index<3&&(value===1||value===2||value===3)){const planks=assign(s.planks,index,value);return {...s,planks,bridgeReady:planks.every((v,i)=>v===PLANK_GAPS[i])};}
 if(kind==='beachLights'&&!s.beachReady&&Number.isInteger(index)&&index>=0&&index<5){const lights=index<3?assign(s.lights,index,!s.lights[index]):s.lights,debris=index>=3?assign(s.debris,index-3,!s.debris[index-3]):s.debris;return {...s,lights,debris,beachReady:lights.every(v=>!v)&&debris.every(v=>!v)};}
 return s;
}
export function coastSolid(p:Vec,s:CoastState){return p.x<12||p.x>1108||p.y<16||p.y>404||[...COAST_WALLS,...(s.bridgeReady?[]:[PIRATE_GATE]),...(s.beachReady?[]:[BEACH_GATE])].some(b=>inside(p,b,5));}
function inside(p:Vec,b:Rect,r:number){return p.x+r>b.x&&p.x-r<b.x+b.w&&p.y+r>b.y&&p.y-r<b.y+b.h;}
export function coastSlide(p:Vec,d:Vec,s:CoastState){const a={x:p.x+d.x,y:p.y},q=coastSolid(a,s)?p:a,b={x:q.x,y:q.y+d.y};return coastSolid(b,s)?q:b;}
export const coastCamera=(p:Vec)=>({x:Math.round(clamp(p.x-240,0,640)),y:Math.round(clamp(p.y-135,0,150))});
export const coastNearby=(p:Vec)=>Object.entries(COAST).find(([,v])=>distance(v,p)<32)?.[0];
export const OCEAN={width:960,height:360,turtle:{x:400,y:230},cove:{x:910,y:100}};
// Two reefs have different openings. The glowing current and turtle show the route.
export const OCEAN_REEFS:Rect[]=[{x:245,y:0,w:60,h:182},{x:245,y:280,w:60,h:80},{x:615,y:0,w:55,h:54},{x:615,y:145,w:55,h:215},{x:775,y:210,w:80,h:150}];
export const OCEAN_ROUTE:Vec[]=[{x:45,y:150},{x:175,y:230},{x:400,y:230},{x:510,y:100},{x:715,y:100},{x:910,y:100}];
export function oceanSolid(p:Vec){return p.x<16||p.x>944||p.y<20||p.y>340||OCEAN_REEFS.some(r=>inside(p,r,8));}
export function oceanStep(p:Vec,v:Vec,input:Vec,dt:number){
 const decay=Math.exp(-7*dt),flow=p.x<410?{x:5,y:2}:p.x<610?{x:3,y:-4}:{x:5,y:0};
 const velocity={x:v.x*decay+(input.x*96+flow.x)*(1-decay),y:v.y*decay+(input.y*96+flow.y)*(1-decay)};
 const a={x:p.x+velocity.x*dt,y:p.y},q=oceanSolid(a)?{...p}:a;if(oceanSolid(a))velocity.x=0;
 const b={x:q.x,y:q.y+velocity.y*dt};if(oceanSolid(b))velocity.y=0;else q.y=b.y;
 return {player:q,velocity};
}
export const oceanCamera=(p:Vec)=>({x:Math.round(clamp(p.x-240,0,480)),y:Math.round(clamp(p.y-135,0,90))});
