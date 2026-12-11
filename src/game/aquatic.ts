import {clamp,distance,WIDTH,HEIGHT,type Vec,type Rect} from './world';
export const RIVER={width:960,height:270,minX:20,maxX:940,minY:64,maxY:206};
export const RIVER_START={x:45,y:135}, DIVE={x:440,y:135}, NEXT_DOCK={x:905,y:135};
export const ISLANDS:Rect[]=[{x:175,y:64,w:65,h:45},{x:300,y:166,w:58,h:40},{x:580,y:64,w:90,h:42},{x:720,y:165,w:65,h:41}];
export const WATER={width:960,height:360,minX:20,maxX:940,minY:25,maxY:335};
export const WATER_START={x:42,y:155}, BLUE={x:215,y:85}, AQUATIC_GROVE={x:415,y:160}, SHELL={x:300,y:290};
export const PEARLS:Vec[]=[{x:105,y:85},{x:320,y:250},{x:795,y:116}];
export const HOME={x:910,y:155}, FISH={x:105,y:85}, VALVES={x:320,y:250}, RESONANCE={x:795,y:116}, ECHO_STONE={x:675,y:160};
export const WATER_ROCKS:Rect[]=[{x:155,y:0,w:55,h:60},{x:255,y:130,w:75,h:52},{x:560,y:0,w:34,h:115},{x:560,y:225,w:34,h:135},{x:710,y:205,w:80,h:75}];
export const REEF_GATE:Rect={x:560,y:115,w:34,h:110};
export type Mode='river'|'water';
export function aquaticSolid(p:Vec,mode:Mode,restored:boolean){
 const b=mode==='river'?RIVER:WATER;
 if(p.x<b.minX||p.x>b.maxX||p.y<b.minY||p.y>b.maxY)return true;
 const radius=mode==='river'?10:8;
 const rocks=mode==='river'?ISLANDS:[...WATER_ROCKS,...(restored?[]:[REEF_GATE])];
 return rocks.some(r=>p.x+radius>r.x&&p.x-radius<r.x+r.w&&p.y+radius>r.y&&p.y-radius<r.y+r.h);
}
export function aquaticStep(p:Vec,velocity:Vec,input:Vec,dt:number,time:number,mode:Mode,restored:boolean){
 const decay=Math.exp(-dt*(mode==='river'?5:7)),speed=mode==='river'?115:94;
 const current=mode==='river'?8:3*Math.sin(p.y/43+time*.7);
 const v={x:velocity.x*decay+(input.x*speed+current)*(1-decay),y:velocity.y*decay+input.y*speed*(1-decay)};
 const q={...p};const px={x:p.x+v.x*dt,y:p.y};
 if(!aquaticSolid(px,mode,restored))q.x=px.x;else v.x=0;
 const py={x:q.x,y:p.y+v.y*dt};if(!aquaticSolid(py,mode,restored))q.y=py.y;else v.y=0;
 return {player:q,velocity:v};
}
export function aquaticCamera(p:Vec,mode:Mode){const b=mode==='river'?RIVER:WATER;return {x:Math.round(clamp(p.x-WIDTH/2,0,b.width-WIDTH)),y:Math.round(clamp(p.y-HEIGHT/2,0,b.height-HEIGHT))};}
export function swimPose(v:Vec,facing:string,time:number){
 const speed=Math.hypot(v.x,v.y),idle=speed<16;
 const left=Math.abs(v.x)>8?v.x<0:facing==='left';
 const tilt=idle?-.18:Math.atan2(v.y,Math.max(20,Math.abs(v.x)))*(left?-1:1);
 return {idle,left,tilt,stroke:Math.sin(time*(idle?3:9)),kick:Math.sin(time*(idle?4:13)),speed};
}
export const closeTo=(p:Vec,q:Vec,r=30)=>distance(p,q)<r;
