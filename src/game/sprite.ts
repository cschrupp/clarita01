import type {State} from './engine';
import type {Vec} from './world';
import {swimPose} from './aquatic';
type C=CanvasRenderingContext2D;
const r=(c:C,x:number,y:number,w:number,h:number,color:string)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
export function hero(c:C,p:Vec,s:Pick<State,'facing'|'walking'|'time'>){
 c.save();c.translate(Math.round(p.x),Math.round(p.y));const side=s.facing==='left'||s.facing==='right',back=s.facing==='up';
 if(s.facing==='left')c.scale(-1,1);
 const step=s.walking?Math.floor(s.time*9)%4:0,bob=s.walking?step%2:0;
 c.globalAlpha=.28;r(c,-11,15,22,4,'#14332d');r(c,-8,14,16,6,'#14332d');c.globalAlpha=1;
 c.translate(0,-bob);
 // Original generic explorer; layered pixel shapes, not a portrait.
 const dark='#4b312d',hair='#805033',light='#b47b4d',skin='#edb48b',shade='#c98463',shirt='#6b7847',denim='#49739a',boot='#343539';
 r(c,-9,-17,17,16,dark);r(c,-7,-21,13,5,dark);r(c,-8,-18,3,14,light);r(c,-9,-5,4,5,hair);r(c,5,-7,4,7,hair);r(c,-5,-19,9,2,hair);r(c,-7,-14,2,10,hair);
 if(!back){r(c,side?-3:-5,-15,side?10:10,11,skin);r(c,side?4:3,-8,3,3,shade);r(c,-6,-16,side?7:11,3,hair);r(c,-3,-11,side?9:11,1,'#554b59');r(c,-4,-12,side?4:5,4,'#b9d0d2');if(!side)r(c,2,-12,5,4,'#b9d0d2');r(c,-3,-11,2,2,'#3e404c');if(!side)r(c,4,-11,1,2,'#3e404c');r(c,0,-6,3,1,'#925f52');r(c,side?6:4,-8,2,1,'#e39b79');if(!side&&Math.floor(s.time*1.1)%7===0){r(c,-3,-11,3,1,'#554b59');r(c,3,-11,3,1,'#554b59');}}
 else{r(c,-6,-16,12,12,hair);r(c,-4,-15,2,11,light);r(c,3,-14,2,9,dark);}
 r(c,-7,-3,14,11,shirt);r(c,-6,-2,12,2,'#889263');
 if(back||side){r(c,-7,-1,8,9,'#925c53');r(c,-6,0,6,6,'#b87962');r(c,-5,1,4,1,'#d5ac70');}
 else {r(c,-3,0,6,2,'#e9dbb7');r(c,-1,2,2,2,'#e9dbb7');r(c,-6,-2,2,8,'#9f6550');}
 const swing=step===1?-2:step===3?2:0;r(c,-9,-1+swing,3,7,skin);r(c,7,-1-swing,3,7,skin);r(c,7,4-swing,3,1,'#ad6657');r(c,7,5-swing,3,1,'#d4b96e');
 r(c,-7,7,14,5,denim);r(c,-6,8,12,1,'#8daac5');r(c,-7,7,14,1,'#463f40');
 const a=step===1?-2:step===3?2:0;r(c,-6,12,4,4+a,skin);r(c,2,12,4,4-a,skin);r(c,-7,15+a,6,3,boot);r(c,1,15-a,6,3,boot);r(c,-7,17+a,6,1,'#a69b82');r(c,1,17-a,6,1,'#a69b82');
 c.restore();
}

// Dedicated side-view swimmer. The body is horizontal, not a rotated walking sprite.
export function swimmer(c:C,p:Vec,s:State){
 const pose=swimPose(s.velocity,s.facing,s.time),{idle,left,tilt,stroke,kick}=pose;
 c.save();c.translate(Math.round(p.x),Math.round(p.y+Math.sin(s.time*3)*1.2));if(left)c.scale(-1,1);c.rotate(tilt);
 const skin='#edb48b',hair='#684333',dark='#3d302d',suit='#397f84',fin='#55c9be';
 // Rear arm and kicking legs, bent independently.
 r(c,-8,3,12,4,'#a66e59');r(c,-16,3+Math.round(kick*3),10,4,skin);r(c,-24,4+Math.round(kick*3),9,4,fin);
 r(c,-17,-4-Math.round(kick*4),11,4,skin);r(c,-25,-5-Math.round(kick*4),10,4,'#329a9c');
 r(c,-11,-5,18,11,suit);r(c,-11,-5,6,11,'#52748b');r(c,-5,-4,9,2,'#87d6bf');
 // Face, diving mask and floating hair.
 r(c,5,-10,15,15,dark);r(c,8,-9,13,12,skin);r(c,5,-11,11,4,hair);
 for(let i=0;i<4;i++){const y=-10+i*3+Math.round(Math.sin(s.time*5+i)*2);r(c,-3-i%2*3,y,10,3,i%2?hair:dark);}
 r(c,11,-6,11,6,'#176169');r(c,12,-5,9,4,'#9be7df');r(c,17,-4,2,2,'#263f43');r(c,19,1,4,2,'#b26e57');
 const arm=idle?Math.round(stroke*5):Math.round(stroke*8);r(c,1,3,8,3,skin);r(c,7,4,4,Math.max(3,5+arm),skin);r(c,9,7+Math.max(0,arm),idle?5:10,3,skin);
 c.strokeStyle='#b4f7eb';for(let i=0;i<3;i++){const d=(s.time*15+i*8)%24;c.strokeRect(22+d*.25,-8-d,2+i%2,2+i%2);}
 c.restore();
}
export function canoe(c:C,p:Vec,s:State){
 c.save();c.translate(Math.round(p.x),Math.round(p.y));const left=s.facing==='left';if(left)c.scale(-1,1);
 c.globalAlpha=.3;r(c,-29,7,58,4,'#133c4c');c.globalAlpha=1;r(c,-27,-2,54,6,'#774a36');r(c,-22,-7,44,16,'#b78046');r(c,-19,-5,38,10,'#e3b477');r(c,-13,-3,26,7,'#875a39');
 r(c,-4,-14,10,13,'#687a49');r(c,-5,-23,12,12,'#684333');r(c,0,-20,8,8,'#edb48b');r(c,3,-18,7,3,'#b1dbd7');
 const paddle=Math.round(Math.sin(s.time*8)*6);r(c,-6,-6+paddle,21,2,'#e6c594');r(c,12, -8+paddle,8,6,'#a87949');
 c.restore();
}
