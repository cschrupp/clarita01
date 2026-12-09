import type {Vec} from './world';
const directions:Record<string,Vec>={ArrowLeft:{x:-1,y:0},a:{x:-1,y:0},ArrowRight:{x:1,y:0},d:{x:1,y:0},ArrowUp:{x:0,y:-1},w:{x:0,y:-1},ArrowDown:{x:0,y:1},s:{x:0,y:1}};
export function normalizeKey(k:string){return k.length===1?k.toLowerCase():k;}
export class Input {
 private held=new Map<string,string>();
 press(source:string,key:string){key=normalizeKey(key);if(directions[key]){this.held.set(source,key);return true;}return false;}
 release(source:string){this.held.delete(source);}
 clear(){this.held.clear();}
 vector():Vec{
 const v={x:0,y:0};for(const k of new Set(this.held.values())){const d=directions[k];v.x+=d.x;v.y+=d.y;}
 v.x=Math.sign(v.x);v.y=Math.sign(v.y);return v;
 }
}
