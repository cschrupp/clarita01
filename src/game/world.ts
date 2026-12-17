export type Vec={x:number;y:number};
export type Rect={x:number;y:number;w:number;h:number};
export const WIDTH=480,HEIGHT=270,TILE=16;
export const LAND={width:960,height:480,minX:12,maxX:904,minY:16,maxY:464};
export const SPAWN={x:44,y:145}, BIRD={x:165,y:75}, PENCIL={x:320,y:176}, GROVE={x:535,y:246}, PIER={x:880,y:320};
export const TEMPLE={x:270,y:210}, BRIDGE={x:610,y:246}, MONKEY={x:438,y:278}, TREEHOUSE={x:220,y:408};
export const HOUSE:Rect={x:224,y:32,w:112,h:80};
export const TREES:Vec[]=[{x:48,y:58},{x:90,y:105},{x:114,y:225},{x:45,y:346},{x:180,y:360},{x:235,y:280},{x:355,y:73},{x:420,y:150},{x:430,y:370},{x:530,y:100},{x:580,y:365},{x:725,y:86},{x:765,y:225},{x:824,y:410},{x:862,y:135}];
export const ROCKS:Rect[]=[{x:350,y:304,w:48,h:32},{x:465,y:52,w:48,h:32},{x:770,y:352,w:32,h:24}];
const baseSolids:Rect[]=[HOUSE,...ROCKS,...TREES.map(p=>({x:p.x-9,y:p.y-8,w:18,h:18})),{x:640,y:0,w:32,h:208},{x:640,y:288,w:32,h:192}];
export const GATE:Rect={x:640,y:208,w:32,h:80};
export const entities=[
 {id:'bird',point:BIRD,radius:28},{id:'pencil',point:PENCIL,radius:26},{id:'grove',point:GROVE,radius:32},{id:'pier',point:PIER,radius:30},{id:'temple',point:TEMPLE,radius:30},{id:'bridge',point:BRIDGE,radius:30},{id:'monkey',point:MONKEY,radius:30},{id:'treehouse',point:TREEHOUSE,radius:30},{id:'house',point:{x:280,y:126},radius:27}
] as const;
export const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
export const distance=(a:Vec,b:Vec)=>Math.hypot(a.x-b.x,a.y-b.y);
export function solidAt(p:Vec,restored:boolean):boolean{
 if(p.x<LAND.minX||p.x>LAND.maxX||p.y<LAND.minY||p.y>LAND.maxY)return true;
 const radius=5;const blocked=(r:Rect)=>p.x+radius>r.x&&p.x-radius<r.x+r.w&&p.y+radius>r.y&&p.y-radius<r.y+r.h;
 return baseSolids.some(blocked)||(!restored&&blocked(GATE));
}
export function slide(p:Vec,delta:Vec,restored:boolean):Vec{
 const x=clamp(p.x+delta.x,LAND.minX,LAND.maxX);
 const a=solidAt({x,y:p.y},restored)?p:{x,y:p.y};
 const y=clamp(a.y+delta.y,LAND.minY,LAND.maxY);
 return solidAt({x:a.x,y},restored)?a:{x:a.x,y};
}
export function camera(p:Vec):Vec{return {x:Math.round(clamp(p.x-WIDTH/2,0,LAND.width-WIDTH)),y:Math.round(clamp(p.y-HEIGHT/2,0,LAND.height-HEIGHT))};}
export function nearby(p:Vec){return entities.find(e=>distance(p,e.point)<e.radius)?.id;}
