import {describe,it,expect} from 'vitest';
import {initial,move,interact,sing,BIRD,PIER,HOME,PEARLS,SONG} from '../src/game/engine';
describe('Clarita mechanics',()=>{
 it('starts on land and clamps movement',()=>{let s=initial();for(let i=0;i<500;i++)s=move(s,{x:1,y:1});expect(s.player.x).toBe(414);expect(s.player.y).toBe(248);});
 it('does not unlock the pier without learning the song',()=>{const s=interact({...initial(),player:PIER});expect(s.scene).toBe('jungle');expect(s.gate).toBe(false);});
 it('requires a nearby bird before accepting notes',()=>{expect(sing(initial(),'leaf').notes).toHaveLength(0);expect(interact({...initial(),player:BIRD}).heard).toBe(true);});
 it('resets an incorrect sequence and opens the gate for a correct one',()=>{let s=interact({...initial(),player:BIRD});s=sing(s,'sun');expect(s.notes).toHaveLength(0);for(const n of SONG)s=sing(s,n);expect(s.gate).toBe(true);});
 it('enters water only after the song and pier interaction',()=>{const s=interact({...initial(),gate:true,player:PIER});expect(s.scene).toBe('water');expect(s.pearls).toHaveLength(0);});
 it('collects each pearl once and requires all three to finish',()=>{let s=interact({...initial(),gate:true,player:PIER});expect(interact({...s,player:HOME}).scene).toBe('water');for(const p of PEARLS){s=move({...s,player:p},{x:0,y:0});s=move({...s,player:p},{x:0,y:0});}expect(s.pearls).toEqual([0,1,2]);expect(interact({...s,player:HOME}).scene).toBe('complete');});
 it('normalizes diagonal movement',()=>{const s=initial(),a=move(s,{x:1,y:1}),b=move(s,{x:1,y:0});expect(Math.hypot(a.player.x-s.player.x,a.player.y-s.player.y)).toBeCloseTo(b.player.x-s.player.x);});
});
