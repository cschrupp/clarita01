import {describe,it,expect} from 'vitest';
import {initial,interact,sing,SONG,DUET} from '../src/game/engine';
import {BIRD} from '../src/game/world';
import {newJourney,recordJourney,decodeJourney,checkpoint} from '../src/game/save';
describe('versioned save and checkpoint validation',()=>{
 it('round trips a fresh journey without transient audio or panel state',()=>{const save=newJourney();expect(decodeJourney(JSON.stringify(save))).toEqual(save);const s={...initial(),panel:'mirrors' as const,events:['song'] as const,velocity:{x:4,y:3},walking:true};const result=checkpoint({...s,events:[...s.events]});expect(result.panel).toBeNull();expect(result.events).toEqual([]);expect(result.velocity).toEqual({x:0,y:0});expect(result.walking).toBe(false);});
 it('preserves bird progress and keeps entry checkpoint independent',()=>{let s=interact({...initial(),player:BIRD});for(const n of [...SONG,...DUET])s=sing(s,n);const save=recordJourney(newJourney(),s);expect(decodeJourney(JSON.stringify(save))?.current.gate).toBe(true);expect(save.entries.jungle?.gate).toBe(false);});
 it('rejects invalid versions, coordinates, arrays and inconsistent solved flags',()=>{const fresh=newJourney();for(const x of [{...fresh,version:2},{...fresh,current:{...fresh.current,player:{x:-100,y:20}}},{...fresh,current:{...fresh.current,puzzles:{...fresh.current.puzzles,mirrors:[]}}},{...fresh,current:{...fresh.current,later:{...fresh.current.later,irrigated:true}}},{...fresh,current:{...fresh.current,journal:['coast']}}])expect(decodeJourney(JSON.stringify(x))).toBeNull();expect(decodeJourney('{')).toBeNull();expect(decodeJourney(null)).toBeNull();});
 it('rejects a checkpoint from the wrong chapter',()=>{const save=newJourney();expect(decodeJourney(JSON.stringify({...save,entries:{...save.entries,water:save.current}}))).toBeNull();});
});
