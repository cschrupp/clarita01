import {WIDTH,HEIGHT,SPAWN,BIRD,PENCIL,GROVE,PIER,LAND,TEMPLE,BRIDGE,MONKEY,TREEHOUSE,clamp,distance,slide,nearby,type Vec} from './world';
import {RIVER_START,DIVE,NEXT_DOCK,WATER_START,BLUE,AQUATIC_GROVE,SHELL,PEARLS,HOME,FISH,VALVES,RESONANCE,aquaticStep,closeTo} from './aquatic';
export {WIDTH,HEIGHT,BIRD,PENCIL,GROVE,PIER,LAND,PEARLS,HOME};export type {Vec};
import {freshPuzzles,setPuzzle,canBridge,nextReward,type Puzzle,type PuzzleState,type Chapter,type RewardStep} from './puzzles';
export type Scene='jungle'|'chapter'|'river'|'water'|'waterReward'|'complete';
export type Note='sun'|'leaf'|'sky';
export type Facing='up'|'down'|'left'|'right';
export type GameEvent='song'|'pencil'|'restore'|'chapter'|'dive'|'pearl'|'finish'|'wrong'|'correct'|'canoe'|'shell';
export type State={scene:Scene;player:Vec;velocity:Vec;time:number;notes:Note[];heard:boolean;gate:boolean;hasPencil:boolean;restored:boolean;hasBlue:boolean;reefRestored:boolean;shellFound:boolean;puzzles:PuzzleState;panel:Puzzle|null;rewardStep:RewardStep;birdRound:number;birdStart:number;monkeyClue:boolean;pearls:number[];journal:string[];message:string;facing:Facing;walking:boolean;events:GameEvent[]};
export const SONG:Note[]=['leaf','sky','sun','sky'];
export const DUET:Note[]=['sun','leaf','sky','sun','sky','leaf'];
export const answerFor=(round:number)=>round===0?SONG:DUET;
export const STEP=1/60;
export function initial():State{return {scene:'jungle',player:{...SPAWN},velocity:{x:0,y:0},time:0,notes:[],heard:false,gate:false,hasPencil:false,restored:false,hasBlue:false,reefRestored:false,shellFound:false,puzzles:freshPuzzles(),panel:null,rewardStep:'poem',birdRound:0,birdStart:-100,monkeyClue:false,pearls:[],journal:[],message:'Follow the sandy path to the singing bird. Press E or Interact when close.',facing:'down',walking:false,events:[]};}
export function move(s:State,input:Vec,dt=STEP):State{
 if(s.scene==='chapter'||s.scene==='waterReward'||s.scene==='complete'||s.panel)return s.events.length?{...s,events:[]}:s;
 dt=Number.isFinite(dt)?clamp(dt,0,.05):0;
 const l=Math.max(1,Math.hypot(input.x,input.y)),x=input.x/l,y=input.y/l,t=s.time+dt;
 const facing:Facing=Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):y?(y>0?'down':'up'):s.facing;
 if(s.scene==='jungle'){
 const player=slide(s.player,{x:x*100*dt,y:y*100*dt},s.puzzles.bridgeBuilt);
 return {...s,player,time:t,facing,walking:distance(player,s.player)>.001,events:[]};
 }
 const {player,velocity}=aquaticStep(s.player,s.velocity,{x,y},dt,t,s.scene,s.reefRestored&&s.puzzles.flowSolved);
 const actualFacing:Facing=Math.abs(velocity.x)>Math.abs(velocity.y)?(velocity.x>0?'right':'left'):Math.abs(velocity.y)>8?(velocity.y>0?'down':'up'):facing;
 if(s.scene==='river')return {...s,player,velocity,time:t,facing:actualFacing,walking:false,events:[]};
 const pearls=[...s.pearls];PEARLS.forEach((p,i)=>{const earned=i===0?s.puzzles.discovery:i===1?s.puzzles.flowSolved:s.puzzles.harmonySolved;if(earned&&distance(player,p)<25&&!pearls.includes(i))pearls.push(i);});
 const found=pearls.length!==s.pearls.length;
 return {...s,time:t,velocity,player,pearls,facing:actualFacing,walking:false,events:found?['pearl']:[],message:found?(pearls.length===3?'All three pearls found! Swim to the glowing arch and interact.':'A pearl of wonder! Keep exploring.'):s.message};
}
export function interact(s:State):State{
 if(s.scene==='jungle'){
 const id=nearby(s.player);
 if(id==='bird')return {...s,heard:true,birdStart:s.time,notes:s.gate?s.notes:[],events:['song'],message:s.gate?'The bird sings again for you!':s.birdRound===0?'Listen to the forest song, then answer the four-note greeting.':'Listen again and answer the six-note duet.'};
 if(id==='temple')return {...s,panel:'mirrors',events:[],message:'Turn the mirrors to guide sunlight into the golden flower.'};
 if(id==='bridge'){if(!canBridge(s.puzzles,s.hasPencil,s.restored))return {...s,events:[],message:'Restore the grove with the green pencil and discover the temple clue first.'};return {...s,panel:'bridge',events:[],message:'Use the sunlight clue to weave three different vine spans.'};}
 if(id==='monkey')return {...s,monkeyClue:true,events:[],message:'The monkey points southwest. Look for the hidden treehouse near the old palms.'};
 if(id==='treehouse'){if(!s.monkeyClue)return {...s,events:[],message:'An old tree. A curious monkey might know its secret.'};return {...s,puzzles:{...s.puzzles,treehouse:true},events:s.puzzles.treehouse?[]:['shell'],message:'You found the hidden treehouse! A secret memory spot.'};}
 if(id==='pencil')return {...s,hasPencil:true,events:s.hasPencil?[]:['pencil'],message:s.hasPencil?'Your green pencil is ready.':'A magical green pencil! Find the faded grove farther east.'};
 if(id==='grove')return {...s,events:[],message:s.restored?'The grove is alive again!':s.hasPencil?'Use your green pencil (C) to restore the grove.':'Find the green pencil near the coconut path first.'};
 if(id==='pier'){
 if(!s.gate||!s.restored||!s.puzzles.bridgeBuilt)return {...s,events:[],message:!s.gate?'The river is waiting for the bird song.':'Restore the grove and build the living bridge first.'};
 return {...s,scene:'chapter',walking:false,rewardStep:'poem',events:['chapter'],message:'You restored the jungle and found its song. Discover your first poem fragment.'};
 }
 return {...s,events:[],message:'Explore the jungle; look for the bird, pencil, faded grove and pier.'};
 }
 if(s.scene==='chapter'||s.scene==='waterReward')return {...s,events:[]};
 if(s.scene==='river'){
  if(closeTo(s.player,DIVE,36))return {...s,scene:'water',player:{...WATER_START},velocity:{x:0,y:0},facing:'right',events:['dive'],message:'Swim freely. Find the blue pencil, restore the water plants and recover three pearls.'};
  if(closeTo(s.player,NEXT_DOCK,34)){
   if(!s.journal.includes('water'))return {...s,events:[],message:'Visit Emerald Waters before continuing down the river.'};
   return {...s,scene:'complete',walking:false,events:['finish'],message:'Two chapters recovered! The Rain Garden awaits in the next development slice.'};
  }
  return {...s,events:[],message:'Follow the river to a marked dock. No time limit.'};
 }
 if(s.scene==='water'){
  if(closeTo(s.player,FISH,30)){return {...s,puzzles:{...s.puzzles,discovery:true},pearls:s.pearls.includes(0)?s.pearls:[...s.pearls,0],events:s.pearls.includes(0)?[]:['pearl'],message:'The friendly fish reveals the Pearl of Discovery!'};}
  if(closeTo(s.player,VALVES,35)){if(!s.reefRestored)return {...s,events:[],message:'Restore the faded water plants before routing the current.'};return {...s,panel:'flow',events:[],message:'Route the current through the two sluices into the east passage.'};}
  if(closeTo(s.player,RESONANCE,35)){return {...s,panel:'harmony',events:[],message:'Tune the three shells to the sizes of the glowing wave symbols.'};}
  if(closeTo(s.player,BLUE,26))return {...s,hasBlue:true,events:s.hasBlue?[]:['pencil'],message:'Blue pencil recovered! Restore the faded water plants farther east.'};
  if(closeTo(s.player,AQUATIC_GROVE,35))return {...s,events:[],message:s.reefRestored?'The plants are flourishing.':s.hasBlue?'Use the blue pencil (C) to restore the plants and open the passage.':'Find the blue pencil first.'};
  if(closeTo(s.player,SHELL,28))return {...s,shellFound:true,events:s.shellFound?[]:['shell'],message:'A secret river shell! Listen to its little melody.'};
  if(closeTo(s.player,HOME,35)){
   if(s.pearls.length===3&&s.reefRestored&&s.puzzles.flowSolved&&s.puzzles.harmonySolved){if(s.journal.includes('water'))return {...s,scene:'river',player:{x:DIVE.x+55,y:DIVE.y},velocity:{x:0,y:0},events:[],message:'Welcome back to the river.'};return {...s,scene:'waterReward',rewardStep:'poem',velocity:{x:0,y:0},events:['chapter'],message:'Emerald Waters restored! Discover the next piece of your story.'};}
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
  return {...s,reefRestored:true,events:['restore'],message:'The blue color returns! Find the current-routing sluices below.'};
 }
 if(s.scene!=='jungle')return {...s,events:[]};
 if(!s.hasPencil)return {...s,events:[],message:'Find the green pencil first.'};
 if(nearby(s.player)!=='grove')return {...s,events:[],message:'Move close to the faded grove to restore its color.'};
 if(s.restored)return {...s,events:[],message:'The grove is already glowing.'};
 return {...s,restored:true,events:['restore'],message:'The colors return! Solve the temple clue and weave the living bridge.'};
}
export function sing(s:State,note:Note):State{
 if(s.scene!=='jungle'||!s.heard||s.gate||s.panel)return {...s,events:[]};
 const answer=answerFor(s.birdRound);
 if(answer[s.notes.length]!==note)return {...s,notes:[],events:['wrong'],message:'Try again. Replay the bird or reveal the visual hint.'};
 const notes=[...s.notes,note];
 if(notes.length===answer.length&&s.birdRound===0)return {...s,notes:[],birdRound:1,birdStart:s.time,events:['song'],message:'Greeting complete! Answer the six-note duet.'};
 const gate=notes.length===answer.length;
 return {...s,notes,gate,events:['correct'],message:gate?'The bird song is complete! Restore the grove and discover the temple clue.':'Beautiful! Continue the song.'};
}
export function puzzleAction(s:State,index:number):State{
 if(!s.panel)return s;
 const kind=s.panel;
 if(kind==='bridge'&&!canBridge(s.puzzles,s.hasPencil,s.restored))return s;
 if(kind==='flow'&&!s.reefRestored)return s;
 const puzzles=setPuzzle(s.puzzles,kind,index);
 const earned=kind==='flow'&&puzzles.flowSolved?1:kind==='harmony'&&puzzles.harmonySolved?2:-1;
 const pearls=earned>=0&&!s.pearls.includes(earned)?[...s.pearls,earned]:s.pearls;
 const solved=kind==='mirrors'?puzzles.sunlit:kind==='bridge'?puzzles.bridgeBuilt:kind==='flow'?puzzles.flowSolved:puzzles.harmonySolved;
 const was=kind==='mirrors'?s.puzzles.sunlit:kind==='bridge'?s.puzzles.bridgeBuilt:kind==='flow'?s.puzzles.flowSolved:s.puzzles.harmonySolved;
 return {...s,puzzles,pearls,events:solved&&!was?['restore']:[],message:solved?(kind==='mirrors'?'Sunlight reveals the vine clue: medium, long, short.':kind==='bridge'?'The living bridge is ready. Cross to the river!':kind==='flow'?'Current redirected! Pearl of Flow recovered; the passage is open.':'The shells resonate! Pearl of Harmony recovered.'):'Experiment freely. You can retry as often as you like.'};
}
export function closePuzzle(s:State):State{return {...s,panel:null,events:[]};}
export function advanceReward(s:State):State{
 if(s.scene!=='chapter'&&s.scene!=='waterReward')return s;
 const step=nextReward(s.rewardStep);if(step)return {...s,rewardStep:step,events:[]};
 const chapter:Chapter=s.scene==='chapter'?'jungle':'water';
 return {...s,scene:'river',rewardStep:'poem',player:chapter==='jungle'?{...RIVER_START}:{x:DIVE.x+55,y:DIVE.y},velocity:{x:0,y:0},facing:'right',journal:s.journal.includes(chapter)?s.journal:[...s.journal,chapter],events:['canoe'],message:chapter==='jungle'?'Paddle downstream to the Emerald Waters dock. Interact to dive.':'Emerald Waters restored! Paddle to the next dock, or revisit the dive site.'};
}
