import {SONG,type Note,type Scene,type GameEvent} from './engine';
export type Track='title'|'jungle'|'water'|'home';
type Voice='flute'|'pluck'|'drum';
type Score={bpm:number;lead:number[];bass:number[];pulse:number[]};
const REST=0;
export const SCORES:Record<Track,Score>={
 title:{bpm:108,lead:[67,REST,69,72,74,72,69,REST,67,69,72,76,74,72,69,REST,67,REST,69,72,74,76,79,REST,76,74,72,69,67,69,67,REST],bass:[48,55,45,52,53,60,55,55],pulse:[0,4,8,12]},
 jungle:{bpm:144,lead:[67,69,72,REST,74,72,69,REST,67,69,72,76,74,72,69,REST,72,74,76,79,76,74,72,REST,69,72,74,72,69,67,67,REST],bass:[48,55,48,55,53,60,55,55],pulse:[0,3,4,7,8,11,12,15]},
 water:{bpm:78,lead:[67,REST,REST,69,72,REST,74,REST,72,REST,69,REST,67,REST,REST,REST,67,REST,69,REST,72,REST,76,REST,74,REST,72,REST,69,REST,67,REST],bass:[45,45,48,48,53,53,43,43],pulse:[]},
 home:{bpm:88,lead:[67,REST,69,72,74,REST,72,69,67,REST,69,72,76,REST,74,72,69,REST,67,69,72,REST,74,76,79,REST,76,74,72,69,67,REST],bass:[48,55,45,52,53,60,55,48],pulse:[0,8]}
};
export const NOTES:Record<Note,number>={leaf:67,sky:69,sun:72};
export const trackFor=(scene:Scene):Track=>scene==='jungle'?'jungle':scene==='water'?'water':'home';
const hz=(n:number)=>440*2**((n-69)/12);
export class AudioDirector{
 private ctx:AudioContext|null=null;
 private master:GainNode|null=null;
 private music:GainNode|null=null;
 private effects:GainNode|null=null;
 private timer:number|null=null;
 private track:Track='title';
 private step=0;private next=0;private quietUntil=0;
 private enabled=false;private volume=.65;private visible=true;
 private musicNodes=new Set<OscillatorNode>();
 private effectNodes=new Set<OscillatorNode>();
 get active(){return this.enabled;}
 async setEnabled(on:boolean){
 this.enabled=on;
 if(!on){this.stopMusic();this.stopEffects();this.gain();return;}
 try{
 if(!this.ctx){this.ctx=new AudioContext();this.master=this.ctx.createGain();this.music=this.ctx.createGain();this.effects=this.ctx.createGain();this.music.connect(this.master);this.effects.connect(this.master);this.master.connect(this.ctx.destination);this.music.gain.value=.8;this.effects.gain.value=1;}
 this.gain();if(this.visible)await this.ctx.resume();
 if(this.enabled&&this.timer===null)this.timer=window.setInterval(()=>this.tick(),45);
 }catch{this.enabled=false;}
 }
 setVolume(n:number){this.volume=Math.max(0,Math.min(1,n));this.gain();}
 private gain(){if(this.ctx&&this.master)this.master.gain.setTargetAtTime(this.enabled?this.volume*.32:0,this.ctx.currentTime,.02);}
 setTrack(t:Track){if(this.track===t)return;this.stopMusic();this.track=t;this.step=0;this.next=this.ctx?.currentTime||0;}
 private stopMusic(){for(const o of this.musicNodes){try{o.stop();}catch{}}this.musicNodes.clear();this.next=0;}
 private stopEffects(){for(const o of this.effectNodes){try{o.stop();}catch{}}this.effectNodes.clear();this.quietUntil=0;}
 async visibility(visible:boolean){this.visible=visible;if(!this.ctx)return;try{if(!visible){this.stopMusic();this.stopEffects();await this.ctx.suspend();}else if(this.enabled)await this.ctx.resume();}catch{}}
 private tone(n:number,start:number,duration:number,voice:Voice,bus:GainNode,gain:number,collection:Set<OscillatorNode>){
 const ctx=this.ctx;if(!ctx||!n)return;
 const partials=voice==='flute'?[[1,1,'sine'],[2,.14,'sine'],[3,.08,'sine']] as const:voice==='pluck'?[[1,1,'triangle'],[2,.25,'triangle'],[3,.12,'sine']] as const:[[1,1,'sine']] as const;
 for(const [harmonic,weight,type] of partials){
 const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=hz(n)*harmonic;
 if(voice==='drum')o.frequency.exponentialRampToValueAtTime(Math.max(25,hz(n)*.55),start+duration);
 g.gain.setValueAtTime(.0001,start);g.gain.linearRampToValueAtTime(gain*weight,start+(voice==='flute'?.035:.007));g.gain.exponentialRampToValueAtTime(.0001,start+duration);
 o.connect(g);g.connect(bus);collection.add(o);o.onended=()=>{collection.delete(o);o.disconnect();g.disconnect();};o.start(start);o.stop(start+duration+.015);
 }
 }
 private tick(){
 const ctx=this.ctx,bus=this.music;if(!ctx||!bus||!this.enabled||!this.visible||ctx.state!=='running')return;
 if(ctx.currentTime<this.quietUntil)return;
 if(this.next<ctx.currentTime)this.next=ctx.currentTime+.02;
 const d=SCORES[this.track],beat=60/d.bpm/4;
 let guard=0;while(this.next<ctx.currentTime+.12&&guard++<8){
 const i=this.step%d.lead.length,t=this.next;
 if(d.lead[i]!==REST)this.tone(d.lead[i],t,beat*.90,'flute',bus,.18,this.musicNodes);
 if(i%4===0)this.tone(d.bass[Math.floor(i/4)%d.bass.length],t,beat*3.5,'pluck',bus,.17,this.musicNodes);
 if(i%2===1)this.tone(d.bass[Math.floor(i/4)%d.bass.length]+(i%4===1?19:12),t,beat*.74,'pluck',bus,.08,this.musicNodes);
 if(d.pulse.includes(i%16))this.tone(i%4===0?37:48,t,.12,'drum',bus,.15,this.musicNodes);
 this.next+=beat;this.step++;
 }
 }
 private play(notes:number[],spacing=.33){if(!this.ctx||!this.effects||!this.enabled||this.ctx.state!=='running')return;
 const t=this.ctx.currentTime+.02;this.stopMusic();this.stopEffects();this.quietUntil=t+notes.length*spacing+.12;
 notes.forEach((n,i)=>this.tone(n,t+i*spacing,spacing*.88,'flute',this.effects!,.25,this.effectNodes));
 }
 note(n:Note){this.play([NOTES[n]],.23);}
 event(e:GameEvent){if(e==='song')this.play(SONG.map(n=>NOTES[n]),.42);else if(e==='restore'||e==='chapter'||e==='finish')this.play([67,72,76,79],.15);else if(e==='pencil'||e==='pearl')this.play([72,76],.13);else if(e==='wrong')this.play([64,62],.15);}
 close(){if(this.timer!==null)window.clearInterval(this.timer);this.timer=null;this.stopMusic();this.stopEffects();if(this.ctx)void this.ctx.close().catch(()=>{});this.ctx=null;this.master=null;this.music=null;this.effects=null;this.enabled=false;}
}
