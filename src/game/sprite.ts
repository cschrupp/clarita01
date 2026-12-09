import type {Facing,State} from './engine';
import type {Vec} from './world';
type C=CanvasRenderingContext2D;
const r=(c:C,x:number,y:number,w:number,h:number,color:string)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
export function hero(c:C,p:Vec,s:Pick<State,'facing'|'walking'|'time'>,swim=false){
 c.save();c.translate(Math.round(p.x),Math.round(p.y));const side=s.facing==='left'||s.facing==='right',back=s.facing==='up';
 if(s.facing==='left')c.scale(-1,1);
 const step=s.walking?Math.floor(s.time*9)%4:0,bob=s.walking?step%2:0;
 if(swim){c.rotate(s.facing==='up'?-.65:s.facing==='down'?.65:0);c.scale(1,.9);}
 c.globalAlpha=.3;r(c,-10,9,20,5,'#14332d');c.globalAlpha=1;
 c.translate(0,-bob);
 // Original generic explorer; layered pixel shapes, not a portrait.
 const dark='#4b312d',hair='#805033',light='#b47b4d',skin='#edb48b',shade='#c98463',shirt='#6b7847',denim='#49739a',boot='#343539';
 r(c,-8,-18,15,17,dark);r(c,-7,-20,12,4,dark);r(c,-8,-17,2,12,light);r(c,-5,-19,9,2,hair);r(c,-7,-14,2,10,hair);
 if(!back){r(c,side?-3:-5,-15,side?10:10,11,skin);r(c,side?4:3,-8,3,3,shade);r(c,-6,-16,side?7:11,3,hair);r(c,-3,-11,side?9:11,1,'#554b59');r(c,-4,-12,side?4:5,4,'#b9d0d2');if(!side)r(c,2,-12,5,4,'#b9d0d2');r(c,-3,-11,2,2,'#3e404c');if(!side)r(c,4,-11,1,2,'#3e404c');r(c,0,-6,3,1,'#925f52');}
 else{r(c,-6,-16,12,12,hair);r(c,-4,-15,2,11,light);r(c,3,-14,2,9,dark);}
 r(c,-7,-3,14,11,shirt);r(c,-6,-2,12,2,'#889263');
 if(back||side){r(c,-7,-1,8,9,'#925c53');r(c,-6,0,6,6,'#b87962');r(c,-5,1,4,1,'#d5ac70');}
 else {r(c,-3,0,6,2,'#e9dbb7');r(c,-1,2,2,2,'#e9dbb7');r(c,-6,-2,2,8,'#9f6550');}
 r(c,-9,-1,3,7,skin);r(c,7,-1,3,7,skin);r(c,7,4,3,1,'#ad6657');
 r(c,-7,7,14,5,denim);r(c,-6,8,12,1,'#8daac5');r(c,-7,7,14,1,'#463f40');
 const a=step===1?-2:step===3?2:0;r(c,-6,12,4,4+a,skin);r(c,2,12,4,4-a,skin);r(c,-7,15+a,6,3,boot);r(c,1,15-a,6,3,boot);
 if(swim){r(c,7,-10,4,3,'#8bded9');c.strokeStyle='#b4f7eb';c.strokeRect(11,-16-Math.floor(s.time*10)%8,3,3);}
 c.restore();
}
