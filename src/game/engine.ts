export const WIDTH = 480, HEIGHT = 270;
export type Scene = 'jungle' | 'water' | 'complete';
export type Vec = {x:number;y:number};
export type Note = 'sun'|'leaf'|'sky';
export type State = { scene:Scene; player:Vec; velocity:Vec; time:number; notes:Note[]; heard:boolean; gate:boolean; pearls:number[]; message:string };
export const SONG: Note[] = ['leaf','sky','sun'];
export const BIRD = {x:165,y:75};
export const PIER = {x:400,y:158};
export const PEARLS:Vec[] = [{x:105,y:85},{x:268,y:210},{x:385,y:116}];
export const HOME={x:443,y:64};
export const STEP=1/60;
const clamp=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x));
const distance=(a:Vec,b:Vec)=>Math.hypot(a.x-b.x,a.y-b.y);
export function initial():State {return {scene:'jungle',player:{x:44,y:145},velocity:{x:0,y:0},time:0,notes:[],heard:false,gate:false,pearls:[],message:'Find the singing bird. Walk close and interact.'};}
export function move(s:State,input:Vec,dt=STEP):State {
 if(s.scene==='complete')return s;
 const length=Math.max(1,Math.hypot(input.x,input.y));
 const x=input.x/length,y=input.y/length,t=s.time+clamp(dt,0,0.05);
 if(s.scene==='jungle'){
   const player={x:clamp(s.player.x+x*88*dt,14,414),y:clamp(s.player.y+y*88*dt,18,248)};
   // The river bank is bounded; the pier is an explicit transition.
   return {...s,player,time:t};
 }
 const current=8*Math.sin(s.player.y/43+t*.7);
 const velocity={x:s.velocity.x*.86+x*13*.14*6+current*.14,y:s.velocity.y*.86+y*13*.14*6};
 const player={x:clamp(s.player.x+velocity.x*dt,12,468),y:clamp(s.player.y+velocity.y*dt,20,250)};
 const pearls=[...s.pearls];
 PEARLS.forEach((p,i)=>{if(distance(player,p)<15&&!pearls.includes(i))pearls.push(i);});
 return {...s,time:t,velocity,player,pearls,message:pearls.length!==s.pearls.length?(pearls.length===3?'All three pearls found! Swim to the glowing arch and interact.':'A pearl of wonder! Keep exploring.'):s.message};
}
export function interact(s:State):State {
 if(s.scene==='jungle'){
   if(distance(s.player,BIRD)<27)return {...s,heard:true,notes:[],message:'The bird sings: LEAF • SKY • SUN. Echo its colors.'};
   if(distance(s.player,PIER)<30){
     if(!s.gate)return {...s,message:'The river is waiting for the bird song.'};
     return {...s,scene:'water',player:{x:36,y:137},velocity:{x:0,y:0},message:'Swim in any direction. Find three luminous pearls.'};
   }
   return {...s,message:'Explore the jungle. Interact near the bird or the pier.'};
 }
 if(s.scene==='water'&&distance(s.player,HOME)<30){
   if(s.pearls.length===3)return {...s,scene:'complete',message:'Every river carries a little piece of home.'};
   return {...s,message:'The arch needs all three pearls.'};
 }
 return s;
}
export function sing(s:State,note:Note):State {
 if(s.scene!=='jungle'||!s.heard||s.gate)return s;
 const correct=SONG[s.notes.length]===note;
 if(!correct)return {...s,notes:[],message:'Try again: LEAF • SKY • SUN. The bird is patient.'};
 const notes=[...s.notes,note],gate=notes.length===SONG.length;
 return {...s,notes,gate,message:gate?'The river sparkles! Walk to the pier and interact to dive.':'Beautiful! Continue the song.'};
}
