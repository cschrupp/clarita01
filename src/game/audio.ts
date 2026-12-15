import {answerFor,type Note,type Scene,type GameEvent} from './engine';
import {BIRD_PERFORMANCE,performanceDuration,answerVoice,answerDuration} from './puzzles';
import {RECORDINGS,recordingFor,type Track,type Recording} from './soundtrack';
export type {Track} from './soundtrack';
export const NOTES:Record<Note,number>={leaf:67,sky:69,sun:72};
export const trackFor=(scene:Scene):Track=>scene==='jungle'?'jungle':scene==='river'?'river':scene==='water'?'water':'home';
const hz=(n:number)=>440*2**((n-69)/12);
export class AudioDirector{
 private ctx:AudioContext|null=null;
 private master:GainNode|null=null;
 private musicLevel:GainNode|null=null;private atmosphere:GainNode|null=null;private atmosphereSource:AudioBufferSourceNode|null=null;private atmosphereFilter:BiquadFilterNode|null=null;private mixMusic=1;private mixEffects=1;private mixAmbience=0;private scene:Scene|'title'='title';
 private music:GainNode|null=null;
 private effects:GainNode|null=null;
 private player:HTMLAudioElement|null=null;
 private source:MediaElementAudioSourceNode|null=null;
 private track:Track='title';
 private local:Partial<Record<Recording,string>>={};
 private loaded:Recording|null=null;
 private enabled=false;private volume=.65;private visible=true;private revision=0;
 private effectNodes=new Set<OscillatorNode>();
 private answerEnd=0;private monkeySource:AudioBufferSourceNode|null=null;private monkeyBuffer:AudioBuffer|null=null;private monkeyLoad:Promise<AudioBuffer|null>|null=null;private cueRevision=0;
 private frogSource:AudioBufferSourceNode|null=null;private frogBuffer:AudioBuffer|null=null;private frogLoad:Promise<AudioBuffer|null>|null=null;private frogLocal:string|null=null;
 onStatus:(message:string)=>void=()=>{};
 onListening:(active:boolean)=>void=()=>{};
 private listeningTimer:number|null=null;
 private listening=false;
 get isListening(){return this.listening;}
 private listeningState(active:boolean,seconds=0){if(this.listeningTimer!==null)window.clearTimeout(this.listeningTimer);this.listeningTimer=null;this.listening=active;this.onListening(active);if(active)this.listeningTimer=window.setTimeout(()=>this.listeningState(false),Math.ceil(seconds*1000));}
 get active(){return this.enabled;}
 private init(){
  if(this.ctx)return;
  const ctx=new AudioContext();this.ctx=ctx;
  this.master=ctx.createGain();this.music=ctx.createGain();this.effects=ctx.createGain();
  this.musicLevel=ctx.createGain();this.atmosphere=ctx.createGain();this.music.connect(this.musicLevel);this.musicLevel.connect(this.master);this.effects.connect(this.master);this.atmosphere.connect(this.master);this.master.connect(ctx.destination);
  this.musicLevel.gain.value=this.mixMusic;this.atmosphere.gain.value=0;this.setupAtmosphere(ctx);
  this.music.gain.value=.8;this.effects.gain.value=this.mixEffects;
  this.player=new Audio();this.player.loop=true;this.player.preload='none';
  this.source=ctx.createMediaElementSource(this.player);this.source.connect(this.music);
  this.monkeyLoad=this.loadMonkey(ctx);this.frogLoad=this.loadFrog(ctx);
 }
 async setEnabled(on:boolean){
  this.enabled=on;
  if(!on){this.revision++;this.player?.pause();this.stopEffects();this.gain();this.onStatus('Sound off');return;}
  try{this.init();this.gain();if(this.visible){await this.ctx!.resume();await this.sync();}}
  catch{this.enabled=false;this.onStatus('Audio could not start. Try Enable sound again.');}
 }
 private setupAtmosphere(ctx:AudioContext){const b=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),data=b.getChannelData(0);let n=0,seed=5231;for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;n=.94*n+.06*(seed/4294967296*2-1);data[i]=n*.85;}const source=ctx.createBufferSource();source.buffer=b;source.loop=true;const filter=ctx.createBiquadFilter();filter.type='lowpass';source.connect(filter);filter.connect(this.atmosphere!);source.start();this.atmosphereSource=source;this.atmosphereFilter=filter;this.updateAtmosphere();}
 setScene(scene:Scene|'title'){this.scene=scene;this.updateAtmosphere();}
 setMix(music:number,effects:number,ambience:number){this.mixMusic=Math.max(0,Math.min(1,music));this.mixEffects=Math.max(0,Math.min(1,effects));this.mixAmbience=Math.max(0,Math.min(1,ambience));if(this.ctx){const t=this.ctx.currentTime;this.musicLevel?.gain.setTargetAtTime(this.mixMusic,t,.04);this.effects?.gain.setTargetAtTime(this.mixEffects,t,.04);this.updateAtmosphere();}}
 private updateAtmosphere(){if(!this.ctx||!this.atmosphere||!this.atmosphereFilter)return;const scene=this.scene,t=this.ctx.currentTime,wet=scene==='rain',surf=scene==='coast',river=scene==='river',under=scene==='water'||scene==='ocean',forest=scene==='jungle';const amp=wet?.30:surf?.24:river?.16:under?.12:forest?.09:0;this.atmosphereFilter.frequency.setTargetAtTime(wet?4200:surf?900:river?1500:under?180:1300,t,.4);this.atmosphere.gain.setTargetAtTime(amp*this.mixAmbience,t,.4);}
 setVolume(n:number){this.volume=Math.max(0,Math.min(1,n));this.gain();}
 private gain(){if(this.ctx&&this.master)this.master.gain.setTargetAtTime(this.enabled?this.volume*.65:0,this.ctx.currentTime,.02);}
 setTrack(t:Track){if(this.track===t)return;this.track=t;void this.sync();}
 setLocal(id:Recording,file:File){
  const previous=this.local[id];this.local[id]=URL.createObjectURL(file);
  if(this.loaded===id){this.player?.pause();this.loaded=null;}
  if(previous)URL.revokeObjectURL(previous);
  if(this.enabled)void this.sync();else this.onStatus('Recording selected. Enable sound to listen.');
 }
 private async sync(){
  const player=this.player, id=recordingFor(this.track), item=RECORDINGS[id];
  if(!player||!this.enabled||!this.visible)return;
  const version=++this.revision;
  const embedded=id==='andean'?document.getElementById('embedded-soundtrack')?.textContent?.trim():undefined;
  const path=this.local[id]||embedded||new URL('audio/'+item.file,document.baseURI).href;
  if(this.loaded!==id||player.src!==path){
   player.pause();this.loaded=id;player.src=path;player.load();
  }
  this.onStatus('Loading '+item.title+'…');
  try{await player.play();if(version===this.revision&&this.enabled&&this.visible)this.onStatus('Playing: '+item.title);}
  catch{if(version===this.revision&&this.enabled&&this.visible)this.onStatus('Music unavailable: '+item.title+'. Select an authorized local recording below. Puzzle sounds remain available.');}
 }
 async visibility(visible:boolean){
  this.visible=visible;if(!this.ctx)return;
  try{if(!visible){this.revision++;this.player?.pause();this.stopEffects();await this.ctx.suspend();}
   else if(this.enabled){await this.ctx.resume();await this.sync();}}catch{}
 }
 private async loadMonkey(ctx:AudioContext){try{const embedded=document.getElementById('embedded-monkey')?.textContent?.trim();const url=embedded||new URL('sfx/capuchin.mp3',document.baseURI).href;const response=await fetch(url);if(!response.ok)throw Error('missing');const b=await ctx.decodeAudioData(await response.arrayBuffer());if(this.ctx===ctx)this.monkeyBuffer=b;return b;}catch{return null;}}
 private async loadFrog(ctx:AudioContext){
 try{const embedded=document.getElementById('embedded-frog')?.textContent?.trim();const url=this.frogLocal||embedded||new URL('sfx/frog-pond.mp3',document.baseURI).href;const response=await fetch(url);if(!response.ok)throw Error('missing');return await ctx.decodeAudioData(await response.arrayBuffer());}catch{return null;}
 }
 setFrogLocal(file:File){if(this.frogLocal)URL.revokeObjectURL(this.frogLocal);this.frogLocal=URL.createObjectURL(file);this.frogBuffer=null;if(this.ctx)this.frogLoad=this.loadFrog(this.ctx);}
 async frog(){
 if(!this.ctx||!this.enabled||!this.visible||this.ctx.state!=='running')return;
 this.stopEffects();const revision=this.cueRevision,ctx=this.ctx,request=this.frogLoad;const b=this.frogBuffer||await request;
 if(revision!==this.cueRevision||ctx!==this.ctx||!this.enabled||!this.visible||request!==this.frogLoad)return;
 if(!b||!this.effects)return; // No fake wildlife recording; a local file can be supplied in sound settings.
 this.frogBuffer=b;const source=ctx.createBufferSource();source.buffer=b;const gain=ctx.createGain();gain.gain.value=.85;source.connect(gain);gain.connect(this.effects);this.frogSource=source;
 source.onended=()=>{source.disconnect();gain.disconnect();if(this.frogSource===source)this.frogSource=null;};
 const start=ctx.currentTime+.02,duration=Math.min(8,b.duration);if(this.music){const g=this.music.gain;g.cancelScheduledValues(start);g.setTargetAtTime(.18,start,.12);g.setTargetAtTime(.8,start+duration,.3);}source.start(start,0,duration);
 }
 private stopEffects(){
  this.listeningState(false);this.cueRevision++;if(this.frogSource){try{this.frogSource.stop();}catch{}this.frogSource=null;}this.answerEnd=0;if(this.monkeySource){try{this.monkeySource.stop();}catch{}this.monkeySource=null;}
  for(const o of this.effectNodes){try{o.stop();}catch{}}this.effectNodes.clear();
  if(this.ctx&&this.music){const t=this.ctx.currentTime;this.music.gain.cancelScheduledValues(t);this.music.gain.setTargetAtTime(.8,t,.04);}
 }
 private tone(n:number,start:number,duration:number,expressive=false){
  const ctx=this.ctx,bus=this.effects;if(!ctx||!bus)return;
  for(const [harmonic,weight] of [[1,1],[2,.14],[3,.08]]){
   const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=hz(n)*harmonic;
   g.gain.setValueAtTime(.0001,start);g.gain.linearRampToValueAtTime(.25*weight,start+.025);if(expressive){g.gain.setValueAtTime(.20*weight,start+duration*.65);const vib=ctx.createOscillator(),depth=ctx.createGain();vib.frequency.value=5.2;depth.gain.value=hz(n)*.005;vib.connect(depth);depth.connect(o.frequency);vib.start(start);vib.stop(start+duration+.015);vib.onended=()=>{vib.disconnect();depth.disconnect();};}g.gain.exponentialRampToValueAtTime(.0001,start+duration);
   o.connect(g);g.connect(bus);this.effectNodes.add(o);o.onended=()=>{this.effectNodes.delete(o);o.disconnect();g.disconnect();};o.start(start);o.stop(start+duration+.015);
  }
 }
 private play(notes:number[],spacing=.33){
  if(!this.ctx||!this.enabled||!this.visible||this.ctx.state!=='running')return;
  this.stopEffects();const t=this.ctx.currentTime+.02;
  if(this.music){const g=this.music.gain;g.cancelScheduledValues(t);g.setTargetAtTime(.055,t,.025);g.setTargetAtTime(.8,t+notes.length*spacing+.08,.12);}
  notes.forEach((n,i)=>this.tone(n,t+i*spacing,spacing*.88));
 }
 private duck(until:number){if(!this.ctx||!this.music)return;const t=this.ctx.currentTime,g=this.music.gain;g.cancelScheduledValues(t);g.setTargetAtTime(.045,t,.035);g.setTargetAtTime(.8,until+.08,.18);}
 private voice(n:{pitch:number;duration:number},t:number){this.tone(n.pitch,t,n.duration,true);this.tone(n.pitch,t+.065,n.duration*.75,true);}
 note(n:Note){if(this.listening||!this.ctx||!this.enabled||!this.visible||this.ctx.state!=='running')return;const v=answerVoice(n),t=Math.max(this.ctx.currentTime+.02,this.answerEnd);this.voice(v,t);this.answerEnd=t+v.duration+v.gap;this.duck(this.answerEnd);}
 async monkey(){if(!this.ctx||!this.enabled||!this.visible||this.ctx.state!=='running')return;this.stopEffects();const revision=this.cueRevision,ctx=this.ctx;const b=this.monkeyBuffer||await this.monkeyLoad;if(revision!==this.cueRevision||ctx!==this.ctx||!this.enabled||!this.visible)return;const t=ctx.currentTime+.02;if(b&&this.effects){const source=ctx.createBufferSource();source.buffer=b;source.connect(this.effects);this.monkeySource=source;source.onended=()=>{source.disconnect();if(this.monkeySource===source)this.monkeySource=null;};const duration=Math.min(4,b.duration);this.duck(t+duration);source.start(t,0,duration);}else{this.duck(t+1.5);for(let i=0;i<5;i++){const o=ctx.createOscillator(),g=ctx.createGain(),start=t+i*.22;o.type='triangle';o.frequency.setValueAtTime(730+i%2*220,start);o.frequency.exponentialRampToValueAtTime(420+i%2*150,start+.15);g.gain.setValueAtTime(.0001,start);g.gain.linearRampToValueAtTime(.12,start+.018);g.gain.exponentialRampToValueAtTime(.0001,start+.18);o.connect(g);g.connect(this.effects!);this.effectNodes.add(o);o.onended=()=>{this.effectNodes.delete(o);o.disconnect();g.disconnect();};o.start(start);o.stop(start+.19);}}}
 bird(round=0,afterAnswer=false){if(!this.ctx||!this.enabled||!this.visible||this.ctx.state!=='running')return;if(!afterAnswer)this.stopEffects();let t=Math.max(this.ctx.currentTime+.02,this.answerEnd);const call=answerFor(round).map(answerVoice);this.duck(t+performanceDuration+answerDuration(answerFor(round)));for(const n of [...BIRD_PERFORMANCE,...call]){this.voice(n,t);t+=n.duration+n.gap;}this.answerEnd=t;this.listeningState(true,Math.max(0,t-this.ctx.currentTime));}
 event(e:GameEvent,round=0){if(e==='song')this.bird(round,round===1&&this.answerEnd>0);else if(e==='monkey')void this.monkey();else if(e==='frog')void this.frog();else if(e==='restore'||e==='chapter'||e==='finish')this.play([67,72,76,79],.15);else if(e==='pencil'||e==='pearl'||e==='shell')this.play([72,76],.13);else if(e==='wrong'){/* keep the chosen answer note audible; the dialogue supplies retry feedback */}}
 close(){
  this.revision++;this.enabled=false;this.player?.pause();if(this.player){this.player.removeAttribute('src');this.player.load();}
  this.stopEffects();try{this.atmosphereSource?.stop();}catch{}this.atmosphereSource?.disconnect();this.atmosphereSource=null;this.atmosphereFilter=null;this.atmosphere=null;this.musicLevel=null;this.source?.disconnect();if(this.ctx)void this.ctx.close().catch(()=>{});
  for(const url of Object.values(this.local))if(url)URL.revokeObjectURL(url);
  this.monkeyBuffer=null;this.monkeyLoad=null;this.frogBuffer=null;this.frogLoad=null;if(this.frogLocal)URL.revokeObjectURL(this.frogLocal);this.frogLocal=null;this.local={};this.loaded=null;this.player=null;this.source=null;this.ctx=null;this.master=null;this.music=null;this.effects=null;
 }
}
