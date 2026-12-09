import {WIDTH,HEIGHT,SPAWN,BIRD,PENCIL,GROVE,PIER,LAND,clamp,distance,slide,nearby,type Vec} from './world';
export {WIDTH,HEIGHT,BIRD,PENCIL,GROVE,PIER,LAND};export type {Vec};
export type Scene='jungle'|'chapter'|'water'|'complete';
export type Note='sun'|'leaf'|'sky';
export type Facing='up'|'down'|'left'|'right';
export type GameEvent='song'|'pencil'|'restore'|'chapter'|'dive'|'pearl'|'finish'|'wrong'|'correct';
export type State={scene:Scene;player:Vec;velocity:Vec;time:number;notes:Note[];heard:boolean;gate:boolean;hasPencil:boolean;restored:boolean;pearls:number[];journal:string[];message:string;facing:Facing;walking:boolean;events:GameEvent[]};
export const SONG:Note[]=['leaf','sky','sun'];
export const PEARLS:Vec[]=[{x:105,y:85},{x:268,y:210},{x:385,y:116}];
export const HOME={x:443,y:64}, STEP=1/60;
export function initial():State{return {scene:'jungle',player:{...SPAWN},velocity:{x:0,y:0},time:0,notes:[],heard:false,gate:false,hasPencil:false,restored:false,pearls:[],journal:[],message:'Follow the sandy path to the singing bird. Press E or Interact when close.',facing:'down',walking:false,events:[]};}
export function move(s:State,input:Vec,dt=STEP):State{
 if(s.scene==='chapter'||s.scene==='complete')return s.events.length?{...s,events:[]}:s;
 dt=Number.isFinite(dt)?clamp(dt,0,.05):0;
 const l=Math.max(1,Math.hypot(input.x,input.y)),x=input.x/l,y=input.y/l,t=s.time+dt;
 const facing:Facing=Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):y?(y>0?'down':'up'):s.facing;
 if(s.scene==='jungle'){
 const player=slide(s.player,{x:x*100*dt,y:y*100*dt},s.restored);
 return {...s,player,time:t,facing,walking:distance(player,s.player)>.001,events:[]};
 }
 const current=8*Math.sin(s.player.y/43+t*.7), decay=Math.pow(.86,dt/STEP);
 const velocity={x:s.velocity.x*decay+(x*78+current)*(1-decay),y:s.velocity.y*decay+y*78*(1-decay)};
 const player={x:clamp(s.player.x+velocity.x*dt,12,468),y:clamp(s.player.y+velocity.y*dt,20,250)};
 const pearls=[...s.pearls];PEARLS.forEach((p,i)=>{if(distance(player,p)<15&&!pearls.includes(i))pearls.push(i);});
 const found=pearls.length!==s.pearls.length;
 return {...s,time:t,velocity,player,pearls,facing,walking:distance(player,s.player)>.001,events:found?['pearl']:[],message:found?(pearls.length===3?'All three pearls found! Swim to the glowing arch and interact.':'A pearl of wonder! Keep exploring.'):s.message};
}
export function interact(s:State):State{
 if(s.scene==='jungle'){
 const id=nearby(s.player);
 if(id==='bird')return {...s,heard:true,notes:s.gate?s.notes:[],events:['song'],message:s.gate?'The bird sings again for you!':'Listen: LEAF • SKY • SUN. Echo the three colors.'};
 if(id==='pencil')return {...s,hasPencil:true,events:s.hasPencil?[]:['pencil'],message:s.hasPencil?'Your green pencil is ready.':'A magical green pencil! Find the faded grove farther east.'};
 if(id==='grove')return {...s,events:[],message:s.restored?'The grove is alive again!':s.hasPencil?'Use your green pencil (C) to restore the grove.':'Find the green pencil near the coconut path first.'};
 if(id==='pier'){
 if(!s.gate||!s.restored)return {...s,events:[],message:!s.gate?'The river is waiting for the bird song.':'Restore the faded grove first.'};
 return {...s,scene:'chapter',walking:false,journal:s.journal.includes('jungle')?s.journal:[...s.journal,'jungle'],events:['chapter'],message:'You restored the jungle and found its song. Your first journal page is ready!'};
 }
 return {...s,events:[],message:'Explore the jungle; look for the bird, pencil, faded grove and pier.'};
 }
 if(s.scene==='chapter')return {...s,scene:'water',player:{x:36,y:137},velocity:{x:0,y:0},events:['dive'],message:'Swim in any direction. Find three luminous pearls.'};
 if(s.scene==='water'&&distance(s.player,HOME)<30){
 if(s.pearls.length===3)return {...s,scene:'complete',walking:false,events:['finish'],message:'Every river carries a little piece of home.'};
 return {...s,events:[],message:'The arch needs all three pearls.'};
 }
 return {...s,events:[]};
}
export function paint(s:State):State{
 if(s.scene!=='jungle')return s;
 if(!s.hasPencil)return {...s,events:[],message:'Find the green pencil first.'};
 if(nearby(s.player)!=='grove')return {...s,events:[],message:'Move close to the faded grove to restore its color.'};
 if(s.restored)return {...s,events:[],message:'The grove is already glowing.'};
 return {...s,restored:true,events:['restore'],message:'The colors return! The vine passage is open. Follow the path to the pier.'};
}
export function sing(s:State,note:Note):State{
 if(s.scene!=='jungle'||!s.heard||s.gate)return {...s,events:[]};
 if(SONG[s.notes.length]!==note)return {...s,notes:[],events:['wrong'],message:'Try again: LEAF • SKY • SUN. The bird is patient.'};
 const notes=[...s.notes,note],gate=notes.length===SONG.length;
 return {...s,notes,gate,events:['correct'],message:gate?'The bird song is complete! Restore the grove and find the river pier.':'Beautiful! Continue the song.'};
}
