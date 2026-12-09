import {WIDTH,HEIGHT,SPAWN,BIRD,PENCIL,GROVE,PIER,LAND,clamp,distance,slide,nearby,type Vec} from './world';
import {RIVER_START,DIVE,NEXT_DOCK,WATER_START,BLUE,AQUATIC_GROVE,SHELL,PEARLS,HOME,aquaticStep,closeTo} from './aquatic';
export {WIDTH,HEIGHT,BIRD,PENCIL,GROVE,PIER,LAND,PEARLS,HOME};export type {Vec};
export type Scene='jungle'|'chapter'|'river'|'water'|'complete';
export type Note='sun'|'leaf'|'sky';
export type Facing='up'|'down'|'left'|'right';
export type GameEvent='song'|'pencil'|'restore'|'chapter'|'dive'|'pearl'|'finish'|'wrong'|'correct'|'canoe'|'shell';
export type State={scene:Scene;player:Vec;velocity:Vec;time:number;notes:Note[];heard:boolean;gate:boolean;hasPencil:boolean;restored:boolean;hasBlue:boolean;reefRestored:boolean;shellFound:boolean;pearls:number[];journal:string[];message:string;facing:Facing;walking:boolean;events:GameEvent[]};
export const SONG:Note[]=['leaf','sky','sun'];
export const STEP=1/60;
export function initial():State{return {scene:'jungle',player:{...SPAWN},velocity:{x:0,y:0},time:0,notes:[],heard:false,gate:false,hasPencil:false,restored:false,hasBlue:false,reefRestored:false,shellFound:false,pearls:[],journal:[],message:'Follow the sandy path to the singing bird. Press E or Interact when close.',facing:'down',walking:false,events:[]};}
export function move(s:State,input:Vec,dt=STEP):State{
 if(s.scene==='chapter'||s.scene==='complete')return s.events.length?{...s,events:[]}:s;
 dt=Number.isFinite(dt)?clamp(dt,0,.05):0;
 const l=Math.max(1,Math.hypot(input.x,input.y)),x=input.x/l,y=input.y/l,t=s.time+dt;
 const facing:Facing=Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):y?(y>0?'down':'up'):s.facing;
 if(s.scene==='jungle'){
 const player=slide(s.player,{x:x*100*dt,y:y*100*dt},s.restored);
 return {...s,player,time:t,facing,walking:distance(player,s.player)>.001,events:[]};
 }
 const {player,velocity}=aquaticStep(s.player,s.velocity,{x,y},dt,t,s.scene,s.reefRestored);
 const actualFacing:Facing=Math.abs(velocity.x)>Math.abs(velocity.y)?(velocity.x>0?'right':'left'):Math.abs(velocity.y)>8?(velocity.y>0?'down':'up'):facing;
 if(s.scene==='river')return {...s,player,velocity,time:t,facing:actualFacing,walking:false,events:[]};
 const pearls=[...s.pearls];PEARLS.forEach((p,i)=>{if(distance(player,p)<18&&!pearls.includes(i))pearls.push(i);});
 const found=pearls.length!==s.pearls.length;
 return {...s,time:t,velocity,player,pearls,facing:actualFacing,walking:false,events:found?['pearl']:[],message:found?(pearls.length===3?'All three pearls found! Swim to the glowing arch and interact.':'A pearl of wonder! Keep exploring.'):s.message};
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
 if(s.scene==='chapter')return {...s,scene:'river',player:{...RIVER_START},velocity:{x:0,y:0},facing:'right',events:['canoe'],message:'Paddle downstream to the Emerald Waters dock. Interact to dive.'};
 if(s.scene==='river'){
  if(closeTo(s.player,DIVE,36))return {...s,scene:'water',player:{...WATER_START},velocity:{x:0,y:0},facing:'right',events:['dive'],message:'Swim freely. Find the blue pencil, restore the water plants and recover three pearls.'};
  if(closeTo(s.player,NEXT_DOCK,34)){
   if(!s.journal.includes('water'))return {...s,events:[],message:'Visit Emerald Waters before continuing down the river.'};
   return {...s,scene:'complete',walking:false,events:['finish'],message:'Two chapters recovered! The Rain Garden awaits in the next development slice.'};
  }
  return {...s,events:[],message:'Follow the river to a marked dock. No time limit.'};
 }
 if(s.scene==='water'){
  if(closeTo(s.player,BLUE,26))return {...s,hasBlue:true,events:s.hasBlue?[]:['pencil'],message:'Blue pencil recovered! Restore the faded water plants farther east.'};
  if(closeTo(s.player,AQUATIC_GROVE,35))return {...s,events:[],message:s.reefRestored?'The plants are flourishing.':s.hasBlue?'Use the blue pencil (C) to restore the plants and open the passage.':'Find the blue pencil first.'};
  if(closeTo(s.player,SHELL,28))return {...s,shellFound:true,events:s.shellFound?[]:['shell'],message:'A secret river shell! Listen to its little melody.'};
  if(closeTo(s.player,HOME,35)){
   if(s.pearls.length===3&&s.reefRestored)return {...s,scene:'river',player:{x:DIVE.x+55,y:DIVE.y},velocity:{x:0,y:0},facing:'right',journal:s.journal.includes('water')?s.journal:[...s.journal,'water'],events:['chapter'],message:'Emerald Waters restored! Paddle to the next dock, or revisit the dive site.'};
   return {...s,events:[],message:'The arch needs all three pearls and the restored water plants.'};
  }
 }
 return {...s,events:[]};
}
export function paint(s:State):State{
 if(s.scene==='water'){
  if(!s.hasBlue)return {...s,events:[],message:'Find the blue pencil first.'};
  if(!closeTo(s.player,AQUATIC_GROVE,35))return {...s,events:[],message:'Swim close to the faded water plants.'};
  if(s.reefRestored)return {...s,events:[],message:'The plants are already restored.'};
  return {...s,reefRestored:true,events:['restore'],message:'The blue color returns! Swim through the opened passage.'};
 }
 if(s.scene!=='jungle')return {...s,events:[]};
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
