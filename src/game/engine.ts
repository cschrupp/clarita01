import {WIDTH,HEIGHT,SPAWN,BIRD,PENCIL,GROVE,PIER,LAND,TEMPLE,BRIDGE,MONKEY,TREEHOUSE,clamp,distance,slide,nearby,type Vec} from './world';
import {RIVER_START,DIVE,NEXT_DOCK,WATER_START,BLUE,AQUATIC_GROVE,SHELL,PEARLS,HOME,FISH,VALVES,RESONANCE,ECHO_STONE,aquaticStep,closeTo} from './aquatic';
export {WIDTH,HEIGHT,BIRD,PENCIL,GROVE,PIER,LAND,PEARLS,HOME};export type {Vec};
import {freshPuzzles,setPuzzle,canBridge,nextReward,type Puzzle,type PuzzleState,type Chapter,type RewardStep} from './puzzles';
import {GARDEN_START,VILLAGE_START,chapterSlide,chapterNearby,freshLater,laterAction,laterDone,type LaterState,type NewPuzzle} from './chapters';
import {CLUES,remember,type ClueId} from './clues';
import {COAST,COAST_START,OCEAN,OCEAN_START,coastSlide,coastNearby,oceanStep,freshCoast,coastAction,type CoastState,type CoastPanel} from './coast';
import {GRANDMA_START,GRANDMA_OBJECTS,homeNearby,homeSlide,freshGrandma,observeHome,canOpenBook,hasJourney,type GrandmaState} from './grandma';
export type Scene='jungle'|'chapter'|'river'|'water'|'waterReward'|'rain'|'rainReward'|'festival'|'festivalReward'|'coast'|'ocean'|'coastReward'|'grandma'|'grandmaReward'|'complete';
export type Note='sun'|'leaf'|'sky';
export type Facing='up'|'down'|'left'|'right';
export type GameEvent='song'|'pencil'|'restore'|'chapter'|'dive'|'pearl'|'finish'|'wrong'|'correct'|'canoe'|'shell'|'monkey'|'frog'|'rain'|'festival';
export type State={scene:Scene;player:Vec;velocity:Vec;time:number;notes:Note[];heard:boolean;gate:boolean;hasPencil:boolean;restored:boolean;hasBlue:boolean;reefRestored:boolean;shellFound:boolean;puzzles:PuzzleState;panel:Puzzle|NewPuzzle|CoastPanel|null;later:LaterState;coast:CoastState;grandma:GrandmaState;clues:ClueId[];rewardStep:RewardStep;birdRound:number;birdStart:number;monkeyClue:boolean;pearls:number[];journal:string[];message:string;facing:Facing;walking:boolean;events:GameEvent[]};
export const SONG:Note[]=['leaf','sky','sun','sky'];
export const DUET:Note[]=['sun','leaf','sky','sun','sky','leaf'];
export const answerFor=(round:number)=>round===0?SONG:DUET;
export const STEP=1/60;
export function initial():State{return {scene:'jungle',player:{...SPAWN},velocity:{x:0,y:0},time:0,notes:[],heard:false,gate:false,hasPencil:false,restored:false,hasBlue:false,reefRestored:false,shellFound:false,puzzles:freshPuzzles(),panel:null,later:freshLater(),coast:freshCoast(),grandma:freshGrandma(),clues:[],rewardStep:'poem',birdRound:0,birdStart:-100,monkeyClue:false,pearls:[],journal:[],message:'The forest seems familiar, but something is missing. Follow the sandy path to the bird and listen to what it remembers.',facing:'down',walking:false,events:[]};}
export function move(s:State,input:Vec,dt=STEP):State{
 if(s.scene==='chapter'||s.scene==='waterReward'||s.scene==='rainReward'||s.scene==='festivalReward'||s.scene==='coastReward'||s.scene==='grandmaReward'||s.scene==='complete'||s.panel)return s.events.length?{...s,events:[]}:s;
 dt=Number.isFinite(dt)?clamp(dt,0,.05):0;
 const l=Math.max(1,Math.hypot(input.x,input.y)),x=input.x/l,y=input.y/l,t=s.time+dt;
 const facing:Facing=Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):y?(y>0?'down':'up'):s.facing;
 if(s.scene==='jungle'){
 const player=slide(s.player,{x:x*100*dt,y:y*100*dt},s.puzzles.bridgeBuilt);
 return {...s,player,time:t,facing,walking:distance(player,s.player)>.001,events:[]};
 }
 if(s.scene==='rain'||s.scene==='festival'){
 const player=chapterSlide(s.player,{x:x*100*dt,y:y*100*dt},s.scene,s.scene==='rain'?s.later.planted:s.later.tableReady);
 return {...s,player,time:t,facing,walking:distance(player,s.player)>.001,events:[]};
 }
 if(s.scene==='grandma'){const player=homeSlide(s.player,{x:x*82*dt,y:y*82*dt});return {...s,player,time:t,facing,walking:distance(player,s.player)>.001,events:[]};}
 if(s.scene==='coast'){const player=coastSlide(s.player,{x:x*100*dt,y:y*100*dt},s.coast);return {...s,player,time:t,facing,walking:distance(player,s.player)>.001,events:[]};}
 if(s.scene==='ocean'){const {player,velocity}=oceanStep(s.player,s.velocity,{x,y},dt);const actualFacing:Facing=Math.abs(velocity.x)>Math.abs(velocity.y)?(velocity.x>0?'right':'left'):Math.abs(velocity.y)>8?(velocity.y>0?'down':'up'):facing;return {...s,player,velocity,time:t,facing:actualFacing,walking:false,events:[]};}
 const {player,velocity}=aquaticStep(s.player,s.velocity,{x,y},dt,t,s.scene,s.reefRestored&&s.puzzles.flowSolved);
 const actualFacing:Facing=Math.abs(velocity.x)>Math.abs(velocity.y)?(velocity.x>0?'right':'left'):Math.abs(velocity.y)>8?(velocity.y>0?'down':'up'):facing;
 if(s.scene==='river')return {...s,player,velocity,time:t,facing:actualFacing,walking:false,events:[]};
 return {...s,time:t,velocity,player,facing:actualFacing,walking:false,events:[]};
}
export function interact(s:State):State{
 if(s.scene==='jungle'){
 const id=nearby(s.player);
 if(id==='house')return {...s,events:[],message:'The little house feels familiar. Its windows face the forest, as though waiting for the birds to sing again. The river must know the way to the rest of the story.'};
 if(id==='bird')return {...s,heard:true,birdStart:s.time,notes:s.gate?s.notes:[],events:['song'],message:s.gate?'The bird sings again for you!':s.birdRound===0?'Listen to the forest song, then answer the four-note greeting.':'Listen again and answer the six-note duet.'};
 if(id==='temple'&&s.puzzles.sunlit)return {...s,clues:remember(s.clues,'flower'),events:[],message:CLUES.flower.text};
 if(id==='temple')return {...s,panel:'mirrors',events:[],message:'This flower remembers the old bridge. Guide sunlight to its petals so it can awaken and show you how the vines once grew.'};
 if(id==='bridge'){if(!canBridge(s.puzzles,s.hasPencil,s.restored))return {...s,events:[],message:'Restore the grove with the green pencil and discover the temple clue first.'};return {...s,panel:'bridge',events:[],message:'The animals used to cross here. Follow the flower’s pattern to weave the living vines and reconnect the forest.'};}
 if(id==='monkey')return {...s,monkeyClue:true,events:['monkey'],message:'The little monkey chatters and points southwest. Perhaps its old treehouse holds a memory of the forest before it faded.'};
 if(id==='treehouse'){if(!s.monkeyClue)return {...s,events:[],message:'An old tree. A curious monkey might know its secret.'};return {...s,puzzles:{...s.puzzles,treehouse:true},events:s.puzzles.treehouse?[]:['shell'],message:'From the little treehouse, the whole forest looks like a childhood drawing. The monkey has shared its favorite place with you.'};}
 if(id==='pencil')return {...s,hasPencil:true,events:s.hasPencil?[]:['pencil'],message:s.hasPencil?'Your green pencil is ready.':'A green pencil, just like the ones you used to draw with. The faded grove needs its color back.'};
 if(id==='grove')return {...s,events:[],message:s.restored?'The grove is alive again!':s.hasPencil?'Use your green pencil (C) to restore the grove.':'Find the green pencil near the coconut path first.'};
 if(id==='pier'){
 if(!s.gate||!s.restored||!s.puzzles.bridgeBuilt)return {...s,events:[],message:!s.gate?'The river is waiting for the bird song.':'Restore the grove and build the living bridge first.'};
 return {...s,scene:'chapter',walking:false,rewardStep:'poem',events:['chapter'],message:'You restored the jungle and found its song. Discover your first poem fragment.'};
 }
 return {...s,events:[],message:'Explore the jungle; look for the bird, pencil, faded grove and pier.'};
 }
 if(s.scene==='chapter'||s.scene==='waterReward'||s.scene==='rainReward'||s.scene==='festivalReward'||s.scene==='coastReward'||s.scene==='grandmaReward')return {...s,events:[]};
 if(s.scene==='rain'){
 const id=chapterNearby(s.player,'rain');
 if(id==='keeper')return {...s,later:{...s.later,keeperMet:true},clues:remember(s.clues,'plants'),events:[],message:'The gardener smiles at Clarita. Rain has filled the old cistern, but the channels are broken. Two beds are thirsty. Can you guide the water to both? '+CLUES.plants.text};
 if(id==='water')return {...s,panel:'irrigation',events:[],message:'The cistern is full. Connect its channels to both beds without losing the water.'};
 if(id==='beds'){if(!s.later.irrigated)return {...s,events:[],message:'The seeds are waiting for water. Repair the channels first.'};return {...s,panel:'planting',events:[],message:'The soil is damp again. Choose a home for each plant where it will thrive.'};}
 if(id==='frog')return {...s,later:{...s.later,frogSeen:true},events:['frog'],message:'The little frog calls from the pond, and other frogs answer. The garden sounds alive after the rain.'};
 if(id==='exit'){if(!s.later.planted)return {...s,events:[],message:'Help the garden bloom before following the river.'};return {...s,scene:'rainReward',rewardStep:'poem',walking:false,events:['chapter'],message:'Rain, green leaves and the scent of wet earth. Another page of your story returns.'};}
 return {...s,events:[],message:'Follow the garden path. Listen to the gardener and look for the old cistern.'};
 }
 if(s.scene==='festival'){
 const id=chapterNearby(s.player,'festival');
 if(id==='cook')return {...s,later:{...s.later,cookMet:true},clues:remember(s.clues,'recipes','cookSeat'),events:[],message:'The cook is preparing a gathering, but the kitchen has lost its recipe cards. Help bring back the familiar flavors of home. '+CLUES.recipes.text+' '+CLUES.cookSeat.text};
 if(id==='elder'||id==='child'||id==='traveler')return {...s,clues:remember(s.clues,id),events:[],message:CLUES[id].text};
 if(id==='kitchen')return {...s,panel:'kitchen',events:[],message:'Two dishes, two stories. Sort the ingredients for salteñas and patasca.'};
 if(id==='table'){if(!s.later.cooked)return {...s,events:[],message:'The guests are waiting for the kitchen. Help the cook first.'};return {...s,panel:'table',events:[],message:'Make room for everyone. Speak with the guests to learn what each person needs.'};}
 if(id==='musician')return {...s,later:{...s.later,musicianMet:true},events:['shell'],message:'The musician taps a little rhythm on a wooden drum. Soon the courtyard will be full of laughter.'};
 if(id==='exit'){if(!s.later.tableReady)return {...s,events:[],message:'There is still room to make the gathering welcoming.'};return {...s,scene:'festivalReward',rewardStep:'poem',walking:false,events:['chapter'],message:'Everyone is welcome at the table. Clarita remembers what it feels like to belong.'};}
 return {...s,events:[],message:'Follow the warm smell from the village kitchen.'};
 }
 if(s.scene==='grandma'){
 const id=homeNearby(s.player);
 if(!id)return {...s,events:[],message:'Take your time. Explore the familiar rooms and the objects that remind you of home.'};
 const grandma=observeHome(s.grandma,id);
 if(id==='book'){
 if(!canOpenBook(s.journal,grandma))return {...s,grandma,events:[],message:'Before opening the book, visit the room full of family pictures. The pages are a story about the people who made these places home.'};
 return {...s,grandma,scene:'grandmaReward',rewardStep:'poem',walking:false,velocity:{x:0,y:0},events:['chapter'],message:'You have come home, Clarita. Every place along the river brought you back to the people you love.'};
 }
 return {...s,grandma,events:[],message:GRANDMA_OBJECTS[id].memory};
 }
 if(s.scene==='coast'){
 const id=coastNearby(s.player);
 if(id==='castle')return {...s,coast:{...s.coast,mapSeen:true},clues:remember(s.clues,'parkMap'),events:[],message:'Bem-vinda! (Welcome!) The colorful Castelo das Nações reminds Clarita of a joyful family trip. '+CLUES.parkMap.text};
 if(id==='wheel')return {...s,panel:'wheel',coast:{...s.coast,wheelSeen:true,mapSeen:true},clues:remember(s.clues,'parkMap'),events:[],message:'From the Roda-Gigante, the Atlantic shines beyond the pirate island. Enjoy the view for as long as you like.'};
 if(id==='bridge')return {...s,panel:'pirateBridge',events:[],message:'A little crossing in this magical memory needs repairing. Compare the lengths of the missing planks to the gaps in the bridge.'};
 if(id==='tamar')return {...s,coast:{...s.coast,tamarSeen:true},clues:remember(s.clues,'turtleCare'),events:[],message:'At the Casa do Projeto Tamar, Clarita reads about sea turtles. '+CLUES.turtleCare.text};
 if(id==='lights')return {...s,panel:'beachLights',events:[],message:'In this imagined beach adventure, help the hatchlings reach the ocean on their own. Inspect the lantern beams and litter on the sand.'};
 if(id==='dive'){if(!s.coast.beachReady)return {...s,events:[],message:'Make the beach path safe and dark first.'};return {...s,scene:'ocean',player:{...OCEAN_START},velocity:{x:0,y:0},facing:'right',events:['dive'],message:'The little turtles have reached the ocean. A sea turtle farther offshore seems to know the way through the reefs. Swim at a respectful distance.'};}
 return {...s,events:[],message:'Explore the park. Follow the colorful castle, wheel and pirate crossing toward the turtle exhibit.'};
 }
 if(s.scene==='ocean'){
 if(closeTo(s.player,OCEAN.turtle,48))return {...s,coast:{...s.coast,turtleSeen:true},clues:remember(s.clues,'oceanRoute'),events:s.coast.turtleSeen?[]:['shell'],message:'The sea turtle swims onward without being disturbed. '+CLUES.oceanRoute.text};
 if(closeTo(s.player,OCEAN.cove,52)){if(!s.coast.turtleSeen)return {...s,events:[],message:'Follow the current back toward the sea turtle to discover the route.'};return {...s,scene:'coastReward',rewardStep:'poem',walking:false,velocity:{x:0,y:0},events:['chapter'],message:'At sunset, the shore brings back memories of Brazil with Grandma and cousins. Another page returns.'};}
 return {...s,events:[],message:'Follow the luminous current around the reefs toward the sheltered cove.'};
 }
 if(s.scene==='river'){
  if(!s.journal.includes('rain')&&closeTo(s.player,DIVE,36))return {...s,scene:'water',player:{...WATER_START},velocity:{x:0,y:0},facing:'right',events:['dive'],message:'Swim freely. Find the blue pencil, restore the water plants and recover three pearls.'};
  if(closeTo(s.player,NEXT_DOCK,34)){
   if(!s.journal.includes('water'))return {...s,events:[],message:'Visit Emerald Waters before continuing down the river.'};
   if(hasJourney(s.journal))return {...s,scene:'grandma',player:{...GRANDMA_START},velocity:{x:0,y:0},facing:'right',events:[],message:'The canoe reaches a quiet bank. Beyond the coconut tree, a familiar house waits with its door open.'};
   if(s.journal.includes('festival'))return {...s,scene:'coast',player:{...COAST_START},velocity:{x:0,y:0},facing:'right',events:[],message:'The river opens into the Atlantic. A familiar colorful castle rises above the Brazilian shore.'};
   if(s.journal.includes('rain'))return {...s,scene:'festival',player:{...VILLAGE_START},velocity:{x:0,y:0},facing:'right',events:[],message:'A village courtyard welcomes you. The cook needs a hand preparing a gathering.'};
   return {...s,scene:'rain',player:{...GARDEN_START},velocity:{x:0,y:0},facing:'right',events:[],message:'The scent of rain leads Clarita into a quiet garden. Find the gardener.'};
  }
  return {...s,events:[],message:'Follow the river to a marked dock. No time limit.'};
 }
 if(s.scene==='water'){
  if(closeTo(s.player,FISH,30)){return {...s,puzzles:{...s.puzzles,discovery:true},pearls:s.pearls.includes(0)?s.pearls:[...s.pearls,0],events:s.pearls.includes(0)?[]:['pearl'],message:'The friendly fish reveals the Pearl of Discovery! It has been searching for its friends since the current stopped flowing.'};}
  if(closeTo(s.player,VALVES,35)){if(!s.reefRestored)return {...s,events:[],message:'Restore the faded water plants before routing the current.'};return {...s,panel:'flow',events:[],message:'The fish need fresh water to reach their home. Turn the old sluices so the river can flow through the eastern cavern again.'};}
  if(closeTo(s.player,ECHO_STONE,42))return {...s,clues:remember(s.clues,'echoes'),events:[],message:CLUES.echoes.text};
  if(closeTo(s.player,RESONANCE,35)){return {...s,panel:'harmony',events:[],message:'The shells once called the fish home. Match their waves to bring the river’s song back to life.'};}
  if(closeTo(s.player,BLUE,34))return {...s,hasBlue:true,events:s.hasBlue?[]:['pencil'],message:'Blue pencil recovered! Restore the faded water plants farther east.'};
  if(closeTo(s.player,AQUATIC_GROVE,35))return {...s,clues:s.reefRestored?remember(s.clues,'current'):s.clues,events:[],message:s.reefRestored?CLUES.current.text:s.hasBlue?'Use the blue pencil (C) to restore the plants and open the passage.':'Find the blue pencil first.'};
  if(closeTo(s.player,SHELL,28))return {...s,shellFound:true,events:s.shellFound?[]:['shell'],message:'A secret river shell! Listen to its little melody.'};
  if(closeTo(s.player,HOME,52)){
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
  return {...s,reefRestored:true,clues:remember(s.clues,'current'),events:['restore'],message:'The blue color returns! Beneath the plants is a carving. '+CLUES.current.text};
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
 return {...s,notes,gate,events:['correct'],message:gate?'The bird song is complete! The bird remembers the little house and the green pencil. Help the forest recover its colors.':'Beautiful! Continue the song.'};
}
export function puzzleAction(s:State,index:number):State{
 if(!s.panel)return s;
 const kind=s.panel;
 if(kind==='irrigation'||kind==='planting'||kind==='kitchen'||kind==='table'||kind==='pirateBridge'||kind==='beachLights'||kind==='wheel')return s;
 if(kind==='bridge'&&!canBridge(s.puzzles,s.hasPencil,s.restored))return s;
 if(kind==='flow'&&!s.reefRestored)return s;
 const puzzles=setPuzzle(s.puzzles,kind,index);
 const earned=kind==='flow'&&puzzles.flowSolved?1:kind==='harmony'&&puzzles.harmonySolved?2:-1;
 const pearls=earned>=0&&!s.pearls.includes(earned)?[...s.pearls,earned]:s.pearls;
 const solved=kind==='mirrors'?puzzles.sunlit:kind==='bridge'?puzzles.bridgeBuilt:kind==='flow'?puzzles.flowSolved:puzzles.harmonySolved;
 const was=kind==='mirrors'?s.puzzles.sunlit:kind==='bridge'?s.puzzles.bridgeBuilt:kind==='flow'?s.puzzles.flowSolved:s.puzzles.harmonySolved;
 return {...s,puzzles,pearls,clues:kind==='mirrors'&&solved?remember(s.clues,'flower'):s.clues,events:solved&&!was?['restore']:[],message:solved?(kind==='mirrors'?'Sunlight reveals the vine clue: medium, long, short.':kind==='bridge'?'The living bridge is ready. The forest is connected again, and the river is calling you onward.':kind==='flow'?'Current redirected! Pearl of Flow recovered; the passage is open.':'The shells resonate! The fish can hear their way home. Pearl of Harmony recovered.'):'Experiment freely. You can retry as often as you like.'};
}
export function newPuzzleAction(s:State,index:number,value?:number):State{
 const k=s.panel;if(k!=='irrigation'&&k!=='planting'&&k!=='kitchen'&&k!=='table')return s;
 if((k==='irrigation'||k==='planting')&&s.scene!=='rain'||(k==='kitchen'||k==='table')&&s.scene!=='festival')return s;
 const later=laterAction(s.later,k,index,value),done=laterDone(later,k),newly=done&&!laterDone(s.later,k);
 const message=done?(k==='irrigation'?'Both beds are receiving water! Now help the seedlings find the right places.':k==='planting'?'The garden blooms. The rain has brought the colors back.':k==='kitchen'?'The kitchen smells like home. Now make a place for every guest.':'The table is ready, and everyone has a place. The gathering can begin.'):'Take your time. You can change any choice.';
 return {...s,later,events:newly?['restore']:[],message};
}
export function coastPuzzleAction(s:State,index:number,value?:number):State{
 if(s.scene!=='coast'||(s.panel!=='pirateBridge'&&s.panel!=='beachLights'))return s;
 const coast=coastAction(s.coast,s.panel,index,value),done=s.panel==='pirateBridge'?coast.bridgeReady:coast.beachReady,was=s.panel==='pirateBridge'?s.coast.bridgeReady:s.coast.beachReady;
 return {...s,coast,events:done&&!was?['restore']:[],message:done?(s.panel==='pirateBridge'?'The planks fit! Cross to the turtle exhibit.':'The beach is dark and clear. The hatchlings find their way to the sea on their own.'):'Observe what changes. You can revise each choice.'};
}
export function closePuzzle(s:State):State{return {...s,panel:null,events:[]};}
export function advanceReward(s:State):State{
 if(s.scene!=='chapter'&&s.scene!=='waterReward'&&s.scene!=='rainReward'&&s.scene!=='festivalReward'&&s.scene!=='coastReward'&&s.scene!=='grandmaReward')return s;
 const step=nextReward(s.rewardStep);if(step)return {...s,rewardStep:step,events:[]};
 const chapter:Chapter=s.scene==='chapter'?'jungle':s.scene==='waterReward'?'water':s.scene==='rainReward'?'rain':s.scene==='festivalReward'?'festival':s.scene==='coastReward'?'coast':'grandma';
 if(chapter==='grandma')return {...s,scene:'complete',rewardStep:'poem',journal:s.journal.includes(chapter)?s.journal:[...s.journal,chapter],walking:false,events:['finish'],message:'Six chapters complete. The river has brought you home. Happy birthday, Clarita!'};
 return {...s,scene:'river',rewardStep:'poem',player:chapter==='jungle'||chapter==='rain'||chapter==='festival'||chapter==='coast'?{...RIVER_START}:{x:DIVE.x+55,y:DIVE.y},velocity:{x:0,y:0},facing:'right',journal:s.journal.includes(chapter)?s.journal:[...s.journal,chapter],events:['canoe'],message:chapter==='jungle'?'Paddle downstream to the Emerald Waters dock. Interact to dive.':chapter==='rain'?'Follow the river to the festival village.':chapter==='festival'?'The river widens toward Brazil. Follow the next dock.':chapter==='coast'?'One last journey. Follow the river to Grandma’s house.':'Emerald Waters restored! Paddle to the next dock, or revisit the dive site.'};
}
