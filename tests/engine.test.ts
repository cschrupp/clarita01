import {describe,it,expect} from 'vitest';
import {initial,move,interact,sing,paint,puzzleAction,closePuzzle,advanceReward,DUET,BIRD,PENCIL,GROVE,PIER,HOME,PEARLS,SONG,LAND} from '../src/game/engine';
import {camera,solidAt,slide,SPAWN,HOUSE,GATE,TEMPLE,BRIDGE,MONKEY,TREEHOUSE} from '../src/game/world';
import {Input} from '../src/game/input';
import {NOTES,trackFor} from '../src/game/audio';
import {RECORDINGS,recordingFor} from '../src/game/soundtrack';
import {freshPuzzles,setPuzzle,traceLight,performanceDuration,answerVoice,answerDuration} from '../src/game/puzzles';
const ready=()=>({...initial(),gate:true,hasPencil:true,restored:true,puzzles:{...freshPuzzles(),sunlit:true,bridgeBuilt:true},player:{...PIER}});
import {DIVE,NEXT_DOCK,BLUE,AQUATIC_GROVE,SHELL,FISH,VALVES,RESONANCE,WATER_START,aquaticSolid,aquaticStep,aquaticCamera,swimPose} from '../src/game/aquatic';
const river=()=>advanceReward(advanceReward(interact(ready())));
const water=()=>interact({...river(),player:DIVE});
describe('Baseline gameplay behaviors with expanded world',()=>{
 it('starts on land and respects expanded boundaries',()=>{let s={...initial(),player:{x:LAND.maxX-1,y:LAND.maxY-1},restored:true};for(let i=0;i<10;i++)s=move(s,{x:1,y:1});expect(s.player.x).toBe(LAND.maxX);expect(s.player.y).toBe(LAND.maxY);});
 it('does not unlock pier without the song',()=>{const s=interact({...initial(),restored:true,player:PIER});expect(s.scene).toBe('jungle');expect(s.gate).toBe(false);});
 it('requires a nearby bird before accepting notes',()=>{expect(sing(initial(),'leaf').notes).toHaveLength(0);expect(interact({...initial(),player:BIRD}).heard).toBe(true);});
 it('resets incorrect sequence and opens song gate for correct one',()=>{let s=interact({...initial(),player:BIRD});s=sing(s,'sun');expect(s.notes).toHaveLength(0);for(const n of [...SONG,...DUET])s=sing(s,n);expect(s.gate).toBe(true);});
 it('enters water only after prerequisites, poem, memories and journal',()=>{let s=interact(ready());expect(s.scene).toBe('chapter');expect(s.rewardStep).toBe('poem');expect(s.journal).toEqual([]);s=advanceReward(s);expect(s.rewardStep).toBe('memories');expect(s.journal).toEqual([]);s=advanceReward(s);expect(s.scene).toBe('river');expect(s.journal).toEqual(['jungle']);s=interact({...s,player:DIVE});expect(s.scene).toBe('water');expect(s.pearls).toHaveLength(0);});
 it('requires three earned pearls, flow and resonance to finish water',()=>{let s=water();expect(interact({...s,player:HOME}).scene).toBe('water');s=interact({...s,player:FISH});expect(s.pearls).toEqual([0]);expect(interact(s).pearls).toEqual([0]);s={...s,reefRestored:true,puzzles:{...s.puzzles,flowSolved:true,harmonySolved:true},pearls:[0,1,2],player:HOME};let r=interact(s);expect(r.scene).toBe('waterReward');expect(r.journal).toEqual(['jungle']);r=advanceReward(advanceReward(r));expect(r.journal).toEqual(['jungle','water']);expect(interact({...r,player:NEXT_DOCK}).scene).toBe('complete');});
 it('normalizes diagonal movement',()=>{const s=initial(),a=move(s,{x:1,y:1}),b=move(s,{x:1,y:0});expect(Math.hypot(a.player.x-s.player.x,a.player.y-s.player.y)).toBeCloseTo(b.player.x-s.player.x);});
});
describe('S01 world and controls',()=>{
 it('camera stays inside world',()=>{expect(camera({x:0,y:0})).toEqual({x:0,y:0});expect(camera({x:960,y:480})).toEqual({x:480,y:210});expect(camera({x:480,y:240})).toEqual({x:240,y:105});});
 it('house blocks movement with a player radius',()=>{const p={x:HOUSE.x-6,y:HOUSE.y+20};expect(slide(p,{x:3,y:0},false)).toEqual(p);expect(solidAt({x:HOUSE.x+3,y:HOUSE.y+20},true)).toBe(true);});
 it('restoration removes only the central barrier',()=>{expect(solidAt({x:GATE.x+10,y:246},false)).toBe(true);expect(solidAt({x:GATE.x+10,y:246},true)).toBe(false);expect(solidAt({x:GATE.x+10,y:100},true)).toBe(true);});
 it('direction follows movement and idle retains facing',()=>{let s=move(initial(),{x:-1,y:0});expect(s.facing).toBe('left');expect(s.walking).toBe(true);s=move(s,{x:0,y:0});expect(s.facing).toBe('left');expect(s.walking).toBe(false);});
 it('clamps dt consistently and refuses negative elapsed time',()=>{const s=initial();expect(move(s,{x:1,y:0},-1).player).toEqual(s.player);expect(move(s,{x:1,y:0},10).player).toEqual(move(s,{x:1,y:0},.05).player);});
 it('multiple input sources release independently',()=>{const i=new Input();i.press('key:1','ArrowRight');i.press('pointer:1','ArrowRight');i.release('pointer:1');expect(i.vector()).toEqual({x:1,y:0});i.clear();expect(i.vector()).toEqual({x:0,y:0});});
 it('opposing and repeated direction aliases remain normalized',()=>{const i=new Input();i.press('1','d');i.press('2','ArrowRight');i.press('3','ArrowLeft');expect(i.vector()).toEqual({x:0,y:0});i.release('1');expect(i.vector()).toEqual({x:0,y:0});i.release('3');expect(i.vector()).toEqual({x:1,y:0});});
 it('all required western locations are reachable, eastern pier only after restoration',()=>{
 const reachable=(restored:boolean)=>{
 const todo=[{...SPAWN}],seen=new Set<string>([SPAWN.x+','+SPAWN.y]);for(let i=0;i<todo.length;i++){const p=todo[i];for(const d of [{x:8,y:0},{x:-8,y:0},{x:0,y:8},{x:0,y:-8}]){const q={x:p.x+d.x,y:p.y+d.y},k=q.x+','+q.y;if(!seen.has(k)&&!solidAt(q,restored)){seen.add(k);todo.push(q);}}}return (q:{x:number;y:number})=>todo.some(p=>Math.hypot(q.x-p.x,q.y-p.y)<20);
 };const closed=reachable(false);expect(closed(BIRD)).toBe(true);expect(closed(PENCIL)).toBe(true);expect(closed(GROVE)).toBe(true);expect(closed(PIER)).toBe(false);expect(reachable(true)(PIER)).toBe(true);
 });
});
describe('S02 color restoration and music contracts',()=>{
 it('pencil requires proximity and is collected once',()=>{expect(interact(initial()).hasPencil).toBe(false);const s=interact({...initial(),player:PENCIL});expect(s.hasPencil).toBe(true);expect(s.events).toEqual(['pencil']);expect(interact(s).events).toEqual([]);});
 it('paint requires both pencil and grove proximity',()=>{expect(paint({...initial(),player:GROVE}).restored).toBe(false);expect(paint({...initial(),hasPencil:true}).restored).toBe(false);});
 it('restores grove once and keeps it open',()=>{const s=paint({...initial(),hasPencil:true,player:GROVE});expect(s.restored).toBe(true);expect(s.events).toEqual(['restore']);expect(paint(s).events).toEqual([]);});
 it('song alone does not finish the chapter',()=>{expect(interact({...initial(),gate:true,player:PIER}).scene).toBe('jungle');});
 it('replaying bird after success preserves song',()=>{let s=interact({...initial(),player:BIRD});for(const n of [...SONG,...DUET])s=sing(s,n);expect(interact(s).notes).toEqual(DUET);expect(interact(s).events).toEqual(['song']);});
 it('music contains distinct scene arrangements and an audible three-note mapping',()=>{expect(trackFor('jungle')).toBe('jungle');expect(trackFor('water')).toBe('water');expect(trackFor('chapter')).toBe('home');expect(new Set(SONG.map(n=>NOTES[n])).size).toBe(3);expect(recordingFor('title')).toBe('andean');expect(recordingFor('water')).toBe('andean');expect(recordingFor('home')).toBe('andean');expect(recordingFor('jungle')).toBe('andean');expect(recordingFor('river')).toBe('andean');expect(RECORDINGS.taquirari.clearance).toContain('permission pending');});
});

describe('S03 river and freshwater chapter',()=>{
 it('river starts at a valid position and needs the dive chapter before next dock',()=>{const s=river();expect(s.scene).toBe('river');expect(aquaticSolid(s.player,'river',false)).toBe(false);expect(interact({...s,player:NEXT_DOCK}).scene).toBe('river');});
 it('restoration requires blue pencil and faded plants nearby',()=>{let s=water();expect(paint({...s,player:AQUATIC_GROVE}).reefRestored).toBe(false);s=interact({...s,player:BLUE});expect(s.hasBlue).toBe(true);expect(paint(s).reefRestored).toBe(false);s=paint({...s,player:AQUATIC_GROVE});expect(s.reefRestored).toBe(true);expect(paint(s).events).toEqual([]);});
 it('underwater gate and collisions prevent premature passage',()=>{expect(aquaticSolid({x:575,y:160},'water',false)).toBe(true);expect(aquaticSolid({x:575,y:160},'water',true)).toBe(false);expect(aquaticSolid({x:575,y:60},'water',true)).toBe(true);const s=aquaticStep({x:550,y:160},{x:80,y:0},{x:1,y:0},.05,0,'water',false);expect(s.player.x).toBe(550);});
 it('all required underwater destinations are reachable in the intended order',()=>{const reachable=(restored:boolean)=>{const q=[WATER_START],seen=new Set([WATER_START.x+','+WATER_START.y]);for(let i=0;i<q.length;i++){for(const d of [{x:8,y:0},{x:-8,y:0},{x:0,y:8},{x:0,y:-8}]){const n={x:q[i].x+d.x,y:q[i].y+d.y},k=n.x+','+n.y;if(!seen.has(k)&&!aquaticSolid(n,'water',restored)){seen.add(k);q.push(n);}}}return (p:{x:number;y:number})=>q.some(n=>Math.hypot(n.x-p.x,n.y-p.y)<18);};const closed=reachable(false);expect(closed(BLUE)).toBe(true);expect(closed(AQUATIC_GROVE)).toBe(true);expect(closed(SHELL)).toBe(true);expect(closed(HOME)).toBe(false);const open=reachable(true);for(const p of [...PEARLS,HOME])expect(open(p)).toBe(true);});
 it('optional shell is unique, and revisiting water preserves progress',()=>{let s=interact({...water(),player:SHELL});expect(s.shellFound).toBe(true);expect(interact(s).events).toEqual([]);s={...s,reefRestored:true,puzzles:{...s.puzzles,flowSolved:true,harmonySolved:true},pearls:[0,1,2],player:HOME};const r=advanceReward(advanceReward(interact(s)));const revisit=interact({...r,player:DIVE});expect(revisit.pearls).toEqual([0,1,2]);expect(revisit.shellFound).toBe(true);expect(interact({...revisit,player:HOME}).journal).toEqual(['jungle','water']);});
 it('swim pose follows actual movement and has an idle tread',()=>{expect(swimPose({x:0,y:0},'right',0).idle).toBe(true);expect(swimPose({x:-70,y:0},'right',0).left).toBe(true);expect(swimPose({x:70,y:-70},'right',0).tilt).toBeLessThan(0);expect(swimPose({x:70,y:70},'right',0).tilt).toBeGreaterThan(0);expect(swimPose({x:70,y:0},'right',.2).kick).not.toBe(0);});
 it('aquatic camera stays within the extended level',()=>{expect(aquaticCamera({x:940,y:335},'water')).toEqual({x:480,y:90});expect(aquaticCamera({x:940,y:135},'river')).toEqual({x:480,y:0});});
});

describe('v0.5 linked puzzles and reward order',()=>{
 it('requires three mirror changes to reach the flower and preserves solved state',()=>{let p=freshPuzzles();expect(traceLight(p.mirrors).hit).toBe(false);for(const i of [0,1,2])p=setPuzzle(p,'mirrors',i);expect(p.sunlit).toBe(true);expect(traceLight(p.mirrors).hit).toBe(true);expect(setPuzzle(p,'mirrors',0)).toBe(p);});
 it('bridge needs grove restoration and sunlight, rejects wrong spans, then opens',()=>{let s={...initial(),player:BRIDGE,hasPencil:true,restored:true};expect(interact(s).panel).toBeNull();s=interact({...s,player:TEMPLE});for(const i of [0,1,2])s=puzzleAction(s,i);s=interact({...closePuzzle(s),player:BRIDGE});expect(s.panel).toBe('bridge');s=puzzleAction(s,3);expect(s.puzzles.bridge).toEqual([]);for(const i of [2,3,1])s=puzzleAction(s,i);expect(s.puzzles.bridgeBuilt).toBe(true);expect(puzzleAction(s,2).puzzles.bridge).toEqual([2,3,1]);});
 it('cannot leave jungle with only bird and restoration',()=>{expect(interact({...initial(),gate:true,hasPencil:true,restored:true,player:PIER}).scene).toBe('jungle');});
 it('current and harmony grant distinct pearls only once',()=>{let s={...water(),player:VALVES};expect(interact(s).panel).toBeNull();s=interact({...s,reefRestored:true});for(const i of [0,1,1])s=puzzleAction(s,i);expect(s.puzzles.flowSolved).toBe(true);expect(s.pearls).toEqual([1]);s=interact({...closePuzzle(s),player:RESONANCE});for(const i of [0,0,2])s=puzzleAction(s,i);expect(s.puzzles.harmonySolved).toBe(true);expect(s.pearls).toEqual([1,2]);expect(puzzleAction(s,2).pearls).toEqual([1,2]);});
 it('monkey clue unlocks optional treehouse',()=>{let s=interact({...initial(),player:TREEHOUSE});expect(s.puzzles.treehouse).toBe(false);s=interact({...s,player:MONKEY});s=interact({...s,player:TREEHOUSE});expect(s.puzzles.treehouse).toBe(true);expect(interact(s).events).toEqual([]);});
 it('bird has extended original performance and two answer phases',()=>{expect(performanceDuration).toBeGreaterThan(9);let s=interact({...initial(),player:BIRD});for(const n of SONG)s=sing(s,n);expect(s.birdRound).toBe(1);expect(s.gate).toBe(false);for(const n of DUET)s=sing(s,n);expect(s.gate).toBe(true);});
 it('interact cannot skip poem or memory reward',()=>{const s=interact(ready());expect(interact(s).rewardStep).toBe('poem');const m=advanceReward(s);expect(interact(m).scene).toBe('chapter');expect(advanceReward(m).journal).toEqual(['jungle']);});
});

describe('v0.5.1 audio and narrative contract',()=>{
 it('call and response share sustained note definitions',()=>{for(const n of [...SONG,...DUET]){expect(answerVoice(n).pitch).toBe(NOTES[n]);expect(answerVoice(n).duration).toBeGreaterThan(.6);}expect(answerDuration(DUET)).toBeGreaterThan(4);});
 it('monkey has an explicit repeatable audio event',()=>{const s=interact({...initial(),player:MONKEY});expect(s.events).toEqual(['monkey']);expect(s.monkeyClue).toBe(true);expect(interact(s).events).toEqual(['monkey']);});
});
