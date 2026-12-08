import {useEffect,useRef,useState} from 'react';
import {initial,interact,move,sing,STEP,type State,type Vec,type Note} from './game/engine';
import {render} from './game/render';
const keys:Record<string,Vec>={ArrowLeft:{x:-1,y:0},a:{x:-1,y:0},ArrowRight:{x:1,y:0},d:{x:1,y:0},ArrowUp:{x:0,y:-1},w:{x:0,y:-1},ArrowDown:{x:0,y:1},s:{x:0,y:1}};
const notes:Note[]=['sun','leaf','sky'];
export default function App(){
 const [started,setStarted]=useState(false);
 const [view,setView]=useState<State>(initial);
 const world=useRef<State>(initial()),canvas=useRef<HTMLCanvasElement>(null),held=useRef(new Set<string>());
 const publish=()=>setView({...world.current});
 const action=()=>{world.current=interact(world.current);publish();};
 const playNote=(n:Note)=>{world.current=sing(world.current,n);publish();};
 function reset(){held.current.clear();world.current=initial();publish();setStarted(true);}
 useEffect(()=>{
  if(!started)return;
  const context=canvas.current?.getContext('2d');if(!context)return;
  let id=0,last=0,acc=0,uiClock=0;
  const clear=()=>{held.current.clear();last=0;acc=0;};
  function frame(now:number){const dt=last?Math.min((now-last)/1000,.1):0;last=now;acc+=dt;uiClock+=dt;
   const input={x:0,y:0};for(const k of held.current){const v=keys[k];if(v){input.x+=v.x;input.y+=v.y;}}
   while(acc>=STEP){world.current=move(world.current,input,STEP);acc-=STEP;}
   render(context!,world.current);if(uiClock>=.12){publish();uiClock=0;}id=requestAnimationFrame(frame);
  }
  function down(e:KeyboardEvent){const k=e.key.length===1?e.key.toLowerCase():e.key;if(keys[k]){e.preventDefault();held.current.add(k);}else if((k==='e'||k==='Enter')&&!e.repeat&&!(e.target instanceof HTMLButtonElement)){e.preventDefault();action();}}
  function up(e:KeyboardEvent){held.current.delete(e.key.length===1?e.key.toLowerCase():e.key);}
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);id=requestAnimationFrame(frame);
  return()=>{cancelAnimationFrame(id);window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',clear);document.removeEventListener('visibilitychange',clear);clear();};
 },[started]);
 const directions=[['ArrowUp','↑'],['ArrowLeft','←'],['ArrowDown','↓'],['ArrowRight','→']];
 return <main className="shell"><header><div className="eyebrow">A TROPICAL ADVENTURE · DEVELOPMENT PREVIEW</div><h1>Clarita</h1><h2>and the River That Leads Home</h2></header>
 {!started?<section className="welcome"><div className="sun">✦</div><p>Follow the river through a world of color, nature and wonder. Every discovery brings you a little closer to home.</p><button className="gold" onClick={reset}>Begin the journey →</button></section>:<>
 <section className="stage"><div className="status"><span>{view.scene==='jungle'?'01 · THE SINGING JUNGLE':view.scene==='water'?'02 · EMERALD WATERS':'JOURNEY CONTINUES'}</span><span>{view.scene==='jungle'?'Song '+view.notes.length+'/3':'Pearls '+view.pearls.length+'/3'}</span></div>
 <canvas ref={canvas} width={480} height={270} aria-label="Tropical adventure game world"/>
 </section><section className="dialogue" aria-live="polite"><span>✦ THE RIVER WHISPERS</span><p>{view.message}</p></section>
 {view.scene==='jungle'&&view.heard&&!view.gate&&<div className="notes">{notes.map(n=><button key={n} className={'note '+n} onClick={()=>playNote(n)}>{n.toUpperCase()}</button>)}</div>}
 {view.scene==='complete'?<div className="finish"><h3>Wonderful, Clarita!</h3><p>Prototype complete. The remaining chapters await.</p><button onClick={reset}>Explore again</button></div>:<div className="controls"><div className="dpad">{directions.map(([k,label])=><button key={k} aria-label={k} onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);held.current.add(k);}} onPointerUp={()=>held.current.delete(k)} onPointerCancel={()=>held.current.delete(k)} onLostPointerCapture={()=>held.current.delete(k)}>{label}</button>)}</div><button className="gold" onClick={action}>Interact · E</button></div>}
 <p className="hint">Arrow keys / WASD to move · E to interact · or use touch controls</p>
 <button className="reset" onClick={()=>{held.current.clear();setStarted(false);world.current=initial();publish();}}>Return to title</button></>}
 <footer>ORIGINAL ADVENTURE · v0.1 MECHANICS PROTOTYPE</footer></main>;
}
