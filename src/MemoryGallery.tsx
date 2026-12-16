import {useEffect,useRef,useState} from 'react';
import {loadMemories,memoryList,type Manifest} from './game/memories';
import type {Chapter} from './game/puzzles';
export default function MemoryGallery({chapter,onVideoPlaying}:{chapter:Chapter|'all';onVideoPlaying:(on:boolean)=>void}){
 const [manifest,setManifest]=useState<Manifest|null|undefined>(undefined),[index,setIndex]=useState(0),[failed,setFailed]=useState(false),[expanded,setExpanded]=useState(false);
 const video=useRef<HTMLVideoElement>(null),notify=useRef(onVideoPlaying);notify.current=onVideoPlaying;
 useEffect(()=>{let active=true;void loadMemories().then(m=>{if(active)setManifest(m);});return()=>{active=false;};},[]);
 useEffect(()=>{const hidden=()=>{if(document.hidden)video.current?.pause();};document.addEventListener('visibilitychange',hidden);return()=>{document.removeEventListener('visibilitychange',hidden);notify.current(false);};},[]);
 const list=manifest?memoryList(manifest,chapter):[],item=list[index];
 function jump(i:number){video.current?.pause();notify.current(false);setFailed(false);setExpanded(false);setIndex(i);}
 if(manifest===undefined)return <p role="status">Opening the memory album…</p>;
 if(!item)return <div className="memory-placeholder">▧<p>Family memories are not available in this build yet.</p></div>;
 return <div className="memory-gallery" aria-label="Family memory album"><p className="memory-count">Memory {index+1} of {list.length}</p>
 <div className={'memory-frame'+(expanded?' expanded':'')}>{failed?<p>Could not load this memory. You can continue to the next one.</p>:item.type==='photo'?<img key={item.id} src={item.src} alt={item.caption} onError={()=>setFailed(true)} decoding="async"/>:<video key={item.id} ref={video} src={item.src} poster={item.poster} controls playsInline preload="none" aria-label={item.caption} onPlay={()=>notify.current(true)} onPause={()=>notify.current(false)} onEnded={()=>notify.current(false)} onError={()=>{notify.current(false);setFailed(true);}}/>}</div>
 <p className="memory-caption">{item.caption}</p>{item.type==='photo'&&!failed&&<button onClick={()=>setExpanded(!expanded)}>{expanded?'Fit photograph':'Enlarge photograph'}</button>}
 <div className="memory-nav"><button disabled={index===0} onClick={()=>jump(index-1)}>← Previous memory</button><button disabled={index===list.length-1} onClick={()=>jump(index+1)}>Next memory →</button></div>
 <div className="memory-index">{list.map((m,i)=><button key={m.id} aria-label={'Memory '+(i+1)+': '+m.caption} aria-current={index===i?'true':undefined} onClick={()=>jump(i)}>{m.type==='video'?'▶ ':''}{i+1}</button>)}</div>
 {item.type==='video'&&<p className="hint">Play whenever you like. The game music pauses while your video plays.</p>}</div>;
}
