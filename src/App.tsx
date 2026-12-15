import {useEffect,useRef,useState} from 'react';
import {initial,interact,move,sing,paint,STEP,answerFor,puzzleAction,newPuzzleAction,coastPuzzleAction,closePuzzle,advanceReward,type State,type Note} from './game/engine';
import {render} from './game/render';
import {Input,normalizeKey} from './game/input';
import {AudioDirector,trackFor} from './game/audio';
import {RECORDINGS,type Recording} from './game/soundtrack';
import PuzzlePanel from './PuzzlePanel';
import RewardPanel from './RewardPanel';
import LaterPuzzlePanel from './LaterPuzzlePanel';
import ClueNotebook from './ClueNotebook';
import CoastPanel from './CoastPanel';
import {ATTRACTIONS,coastNearby} from './game/coast';
import {nearFrog} from './game/chapters';
import {PROLOGUE,storyBeat} from './game/story';
import {type Chapter,type RewardStep} from './game/puzzles';
const notes:Note[]=['sun','leaf','sky'];
const directions=[['ArrowUp','↑'],['ArrowLeft','←'],['ArrowDown','↓'],['ArrowRight','→']];
export default function App(){
 const [started,setStarted]=useState(false);
 const [frogFile,setFrogFile]=useState('');
 const [listening,setListening]=useState(false);
 const [birdHint,setBirdHint]=useState(false),[replay,setReplay]=useState<{chapter:Chapter;step:RewardStep}|null>(null);
 const [view,setView]=useState<State>(initial);
 const [sound,setSound]=useState(false),[volume,setVolume]=useState(.65);
 const [musicStatus,setMusicStatus]=useState('Sound off');
 const [selected,setSelected]=useState<Partial<Record<Recording,string>>>({});
 const world=useRef<State>(initial()),canvas=useRef<HTMLCanvasElement>(null),input=useRef(new Input()),audio=useRef(new AudioDirector());
 const replayRef=useRef(false);replayRef.current=!!replay;
 const publish=()=>setView({...world.current});
 function apply(next:State){
  const before=world.current.scene;if(next.panel||before!==next.scene)input.current.clear();world.current=next;
  if(before!==next.scene)audio.current.setTrack(trackFor(next.scene));
  next.events.forEach(e=>audio.current.event(e,next.birdRound));publish();
 }
 const action=()=>{if(world.current.panel||replayRef.current)return;apply(interact(world.current));};
 const color=()=>apply(paint(world.current));
 const playNote=(n:Note)=>{if(audio.current.isListening)return;audio.current.note(n);apply(sing(world.current,n));};
 async function toggleSound(){const next=!audio.current.active;await audio.current.setEnabled(next);setSound(audio.current.active);}
 function reset(){setReplay(null);setBirdHint(false);input.current.clear();world.current=initial();audio.current.setTrack('jungle');publish();setStarted(true);}
 function title(){setReplay(null);input.current.clear();world.current=initial();audio.current.setTrack('title');publish();setStarted(false);}
 useEffect(()=>{const a=audio.current;a.onStatus=setMusicStatus;a.onListening=setListening;const visibility=()=>{input.current.clear();void a.visibility(!document.hidden);};document.addEventListener('visibilitychange',visibility);return()=>{document.removeEventListener('visibilitychange',visibility);a.onStatus=()=>{};a.onListening=()=>{};a.close();};},[]);
 useEffect(()=>{
  if(!started)return;const context=canvas.current?.getContext('2d');if(!context)return;
  let id=0,last=0,acc=0,uiClock=0;
  const clear=()=>{input.current.clear();last=0;acc=0;};
  function frame(now:number){
   if(document.hidden||replayRef.current){clear();id=requestAnimationFrame(frame);return;}
   const dt=last?Math.min((now-last)/1000,.1):0;last=now;acc+=dt;uiClock+=dt;
   const v=input.current.vector();while(acc>=STEP){const next=move(world.current,v,STEP);next.events.forEach(e=>audio.current.event(e));world.current=next;acc-=STEP;}
   render(context!,world.current);if(uiClock>=.12){publish();uiClock=0;}id=requestAnimationFrame(frame);
  }
  function down(e:KeyboardEvent){const k=normalizeKey(e.key);if(e.target instanceof HTMLInputElement||world.current.panel||replayRef.current||world.current.scene==='chapter'||world.current.scene==='waterReward'||world.current.scene==='rainReward'||world.current.scene==='festivalReward'||world.current.scene==='coastReward'||world.current.scene==='grandmaReward')return;if(input.current.press('key:'+e.code,k)){e.preventDefault();return;}if(e.repeat)return;if(k==='e'||(k==='Enter'&&!(e.target instanceof HTMLButtonElement))){e.preventDefault();action();}else if(k==='c'){e.preventDefault();color();}}
  function up(e:KeyboardEvent){input.current.release('key:'+e.code);}
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);id=requestAnimationFrame(frame);
  return()=>{cancelAnimationFrame(id);window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',clear);document.removeEventListener('visibilitychange',clear);clear();};
 },[started]);
 const beat=storyBeat(view);
 const attraction=view.scene==='coast'?coastNearby(view.player):undefined;
 const frogNear=view.scene==='rain'&&nearFrog(view.player);
 const actionLabel=attraction?ATTRACTIONS[attraction].action:frogNear?'Listen to the frog':'Interact';
 const river=view.scene==='river',water=view.scene==='water',jungle=view.scene==='jungle',finished=view.scene==='complete',chapter=view.scene==='chapter',reward=chapter||view.scene==='waterReward'||view.scene==='rainReward'||view.scene==='festivalReward'||view.scene==='coastReward'||view.scene==='grandmaReward';
 const rain=view.scene==='rain'||view.scene==='rainReward',festival=view.scene==='festival'||view.scene==='festivalReward';
 const coast=view.scene==='coast'||view.scene==='ocean'||view.scene==='coastReward';
 const grandma=view.scene==='grandma'||view.scene==='grandmaReward';
 const rewardChapter:Chapter=chapter?'jungle':view.scene==='waterReward'?'water':rain?'rain':coast?'coast':grandma?'grandma':'festival';
 return <main className="shell"><header><div className="eyebrow">A TROPICAL ADVENTURE · DEVELOPMENT PREVIEW</div><h1>Clarita</h1><h2>and the River That Leads Home</h2></header>
 <div className="soundbar"><span>♫ FLUTE OF THE ANDEAN WIND · OTOMUSU</span><button onClick={()=>void toggleSound()} aria-pressed={sound}>{sound?'Sound on':'Enable sound'}</button><label>Volume <input type="range" min={0} max={1} step={.05} value={volume} onChange={e=>{const v=Number(e.target.value);setVolume(v);audio.current.setVolume(v);}}/></label><div className="music-status" role="status">{musicStatus}</div><details className="music-setup"><summary>Soundtrack recordings & credits</summary><p>Development audition: select lawfully obtained recordings on this device. Files remain local and are not uploaded. Distribution requires the appropriate rights.</p>{(['andean'] as Recording[]).map(id=><div className="recording" key={id}><a href={RECORDINGS[id].source} target="_blank" rel="noreferrer">{RECORDINGS[id].title}</a><small>{RECORDINGS[id].clearance}</small><label>{id==='andean'?'Select Andean recording':'Select Taquirari recording'}<input type="file" accept="audio/*,.mp3,.wav,.ogg,.m4a" onChange={e=>{const f=e.target.files?.[0];if(f){audio.current.setLocal(id,f);setSelected(p=>({...p,[id]:f.name}));}}}/></label>{selected[id]&&<small>Selected: {selected[id]}</small>}</div>)}<div className="recording"><strong>Rain Garden wildlife</strong><small><a href="https://freesound.org/people/felix.blume/sounds/479286/" target="_blank" rel="noreferrer">Félix Blume — Brazilian pond frogs and toads (CC0)</a>. Short excerpt when available. Alternative: <a href="https://commons.wikimedia.org/wiki/File:Rhinella_icterica_calls.ogg" target="_blank" rel="noreferrer">Mr. Fulano — Rhinella icterica calls (CC BY-SA 4.0)</a>, excerpt with fades, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">license</a>. Optional local recording overrides bundled audio.</small><label>Select pond recording<input type="file" accept="audio/*,.mp3,.wav,.ogg" onChange={e=>{const f=e.target.files?.[0];if(f){audio.current.setFrogLocal(f);setFrogFile(f.name);}}}/></label>{frogFile&&<small>Selected: {frogFile}</small>}</div></details></div>
 {!started?<section className="welcome"><div className="sun">✦</div><p>{PROLOGUE}</p><button className="gold" onClick={reset}>Begin the journey →</button><p className="hint">Enable sound to hear the selected recording. If it is unavailable, the game remains playable with puzzle cues.</p></section>:<>
 <section className="stage"><div className="status"><span>{jungle||chapter?'01 · THE SINGING JUNGLE':water||view.scene==='waterReward'?'02 · EMERALD WATERS':rain?'03 · THE RAIN GARDEN':festival?'04 · FESTIVAL OF FLAVORS':coast?'05 · BRAZILIAN SHORES':grandma?'06 · GRANDMA’S HOUSE':finished?'THE RIVER LEADS HOME':river?'RIVER JOURNEY':'JOURNEY CONTINUES'}</span><span>{jungle||chapter?'Song '+(view.gate?'✓':view.notes.length+'/'+answerFor(view.birdRound).length)+' · Grove '+(view.restored?'✓':'—'):rain?'Water '+(view.later.irrigated?'✓':'—')+' · Blooms '+(view.later.planted?'✓':'—'):festival?'Kitchen '+(view.later.cooked?'✓':'—')+' · Table '+(view.later.tableReady?'✓':'—'):coast?'Crossing '+(view.coast.bridgeReady?'✓':'—')+' · Beach '+(view.coast.beachReady?'✓':'—'):grandma?'Explore at your own pace':finished?'6 / 6 memories':river?'Chapters · '+view.journal.length+'/6':'Pearls '+view.pearls.length+'/3'}</span></div>
 <canvas ref={canvas} width={480} height={270} aria-label="Tropical adventure game world" data-scene={view.scene} data-x={Math.round(view.player.x)} data-y={Math.round(view.player.y)}/>
 </section>{!view.panel&&!replay&&!reward&&!finished&&<div className="controls"><div className="dpad">{directions.map(([k,label])=><button key={k} aria-label={k} onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);input.current.press('pointer:'+e.pointerId,k);}} onPointerUp={e=>input.current.release('pointer:'+e.pointerId)} onPointerCancel={e=>input.current.release('pointer:'+e.pointerId)} onLostPointerCapture={e=>input.current.release('pointer:'+e.pointerId)}>{label}</button>)}</div><div className="actions"><button className={'gold'+(attraction||frogNear?' nearby-action':'')} onClick={action}>{actionLabel} · E</button>{(jungle||water)&&<button className="pencil" disabled={jungle?!view.hasPencil:!view.hasBlue} onClick={color}>{jungle?'Green':'Blue'} pencil · C</button>}</div></div>}<section className="story-beat"><small>THE JOURNEY · {beat.title}</small><p>{beat.purpose}</p><details><summary>Where to go next</summary><p>{beat.hint}</p></details></section><section className="dialogue" aria-live="polite"><span>✦ THE RIVER WHISPERS</span><p>{view.message}</p></section>
 {jungle&&view.heard&&!view.gate&&!view.panel&&<div className="notes" aria-label="Bird song puzzle"><span>{view.birdRound===0?'Greeting · 4 notes':'Duet · 6 notes'}</span>{notes.map(n=><button key={n} className={'note '+n} disabled={listening} onClick={()=>playNote(n)}>{n.toUpperCase()}</button>)}<button onClick={()=>audio.current.bird(view.birdRound)}>Replay song</button><small className="bird-instruction">{listening?'The bird is singing… listen for the final call.':'Your turn! Each answer button plays the same sustained voice.'}</small><button onClick={()=>setBirdHint(!birdHint)}>{birdHint?'Hide answer hint':'Show answer hint'}</button>{birdHint&&<p className="bird-hint">{answerFor(view.birdRound).join(' · ').toUpperCase()}</p>}</div>}
 {!view.panel&&!reward&&!replay&&<ClueNotebook ids={view.clues}/>}
 {view.journal.length>0&&<section className="journal"><span>YOUR TRAVEL JOURNAL · {view.journal.length} / 6</span><p>The Singing Jungle — The first color of home.</p>{view.journal.includes('water')&&<p>Emerald Waters — The river carries our memories.</p>}{view.journal.includes('rain')&&<p>The Rain Garden — The earth remembers.</p>}{view.journal.includes('festival')&&<p>Festival of Flavors — A place for everyone.</p>}{view.journal.includes('coast')&&<p>Brazilian Shores — The joy of traveling together.</p>}{view.journal.includes('grandma')&&<p>Grandma’s House — The river leads home.</p>}{view.shellFound&&<small>Secret shell discovered. </small>}<small>Family-approved poem and photographs will be added later.</small><div className="puzzle-buttons">{view.journal.map(id=><button disabled={reward||!!view.panel||!!replay} key={id} onClick={()=>{input.current.clear();setReplay({chapter:id as Chapter,step:'poem'});}}>Read {id==='jungle'?'jungle':id==='water'?'water':id==='rain'?'garden':id==='festival'?'festival':id==='coast'?'Brazil':'home'} memory</button>)}</div></section>}
 {view.panel?(view.panel==='pirateBridge'||view.panel==='beachLights'||view.panel==='wheel'?<CoastPanel key={view.panel} kind={view.panel} p={view.coast} clues={view.clues} onAction={(n,v)=>apply(coastPuzzleAction(world.current,n,v))} onClose={()=>apply(closePuzzle(world.current))}/>:view.panel==='irrigation'||view.panel==='planting'||view.panel==='kitchen'||view.panel==='table'?<LaterPuzzlePanel key={view.panel} kind={view.panel} p={view.later} clues={view.clues} onAction={(n,v)=>apply(newPuzzleAction(world.current,n,v))} onClose={()=>apply(closePuzzle(world.current))}/>:<PuzzlePanel key={view.panel} kind={view.panel} p={view.puzzles} clues={view.clues} onAction={n=>apply(puzzleAction(world.current,n))} onClose={()=>apply(closePuzzle(world.current))}/>):replay?<RewardPanel chapter={replay.chapter} step={replay.step} replay onContinue={()=>replay.step==='poem'?setReplay({...replay,step:'memories'}):setReplay(null)}/>:reward?<RewardPanel chapter={rewardChapter} step={view.rewardStep} onContinue={()=>apply(advanceReward(world.current))}/>:finished?<div className="finish birthday-finale"><small>THE RIVER THAT LEADS HOME</small><h3>Happy birthday, Clarita!</h3><p>Every place you've been, every person you've loved, and every memory you've made is a little piece of who you are.</p><p>You wrote a poem about where you're from.<br/>We made you an adventure through it.</p><p className="birthday-love">With all our love, your family.</p><button className="gold" onClick={()=>setReplay({chapter:'grandma',step:'poem'})}>Read the complete poem again</button><button onClick={reset}>Explore again</button></div>:null}
 <p className="hint">Arrow keys / WASD · E interact · C color · touch controls available</p>
 <button className="reset" onClick={title}>Return to title</button></>}
 <footer>ORIGINAL ADVENTURE · v0.8.1 WILDLIFE & ATTRACTIONS CANDIDATE</footer></main>;
}
