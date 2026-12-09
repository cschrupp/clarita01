import {WIDTH,HEIGHT,BIRD,PENCIL,GROVE,PIER,PEARLS,HOME,type State} from './engine';
import {LAND,HOUSE,TREES,ROCKS,GATE,camera,nearby,type Rect} from './world';
import {hero} from './sprite';
type C=CanvasRenderingContext2D;
const r=(c:C,x:number,y:number,w:number,h:number,color:string)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);};
const seed=(x:number,y:number)=>((x*73+y*193)>>>0)%97;
function oval(c:C,x:number,y:number,rx:number,ry:number,color:string){c.fillStyle=color;c.beginPath();c.ellipse(Math.round(x),Math.round(y),rx,ry,0,0,Math.PI*2);c.fill();}
function label(c:C,t:string,x:number,y:number){c.font='bold 9px monospace';const w=c.measureText(t).width;r(c,x-3,y-10,w+6,13,'#173c38');c.fillStyle='#fff1bd';c.fillText(t,x,y);}
function palm(c:C,x:number,y:number,t:number){
 oval(c,x+4,y+8,19,6,'#31774b');r(c,x-4,y-42,8,49,'#6e4735');r(c,x-3,y-40,3,46,'#c18c56');for(let k=0;k<5;k++)r(c,x-4,y-30+k*8,8,2,'#9b6b42');
 for(let i=0;i<8;i++){const a=i*Math.PI/4+.08*Math.sin(t+i);for(let d=4;d<33;d+=4){const xx=x+Math.cos(a)*d,yy=y-41+Math.sin(a)*d*.64+d*.09;const w=12-d*.17;r(c,xx-w/2,yy-3,w,7,'#164e35');r(c,xx-w/2+1,yy-4,w-1,5,i%2?'#348b49':'#4ba557');r(c,xx-2,yy-3,5,2,'#83be66');}}
 for(let i=0;i<3;i++)oval(c,x-5+i*5,y-35+i%2*3,4,4,'#9b673e');
}
function flower(c:C,x:number,y:number,n:number,lit=true){r(c,x,y,2,6,lit?'#246340':'#778078');const col=lit?['#f99d8b','#ffcf64','#c68cda'][n%3]:'#a7a9a2';r(c,x-2,y-2,7,3,col);r(c,x,y-4,3,7,col);r(c,x,y-1,2,2,'#fff0b4');}
function rock(c:C,b:Rect){r(c,b.x,b.y+8,b.w,b.h-8,'#526c63');r(c,b.x+5,b.y,b.w-10,b.h-8,'#94a89b');r(c,b.x+7,b.y+2,b.w-17,4,'#bac5a9');}
function house(c:C){
 const {x,y,w,h}=HOUSE;r(c,x+4,y+10,w,h+5,'#326a45');r(c,x,y+18,w,h-18,'#e8ce91');r(c,x,y+17,w,5,'#754f39');
 for(let k=0;k<6;k++){r(c,x-8+k*5,y+k*3,w+16-k*10,7,k%2?'#ae6643':'#cf8550');}
 r(c,x+43,y+49,24,31,'#674837');r(c,x+46,y+51,18,29,'#9e754d');
 for(const a of [x+12,x+80]){r(c,a,y+35,19,17,'#684d38');r(c,a+3,y+38,13,11,'#efdc8c');r(c,a+9,y+37,2,13,'#8c6746');}
 r(c,x-8,y+h-2,w+16,8,'#ba9864');label(c,'LITTLE HOUSE',x+22,y+h+21);
}
function jungle(c:C,s:State){
 const cam=camera(s.player);c.save();c.translate(-cam.x,-cam.y);r(c,0,0,LAND.width,LAND.height,'#549455');
 for(let y=Math.floor(cam.y/16)*16;y<cam.y+HEIGHT+16;y+=16)for(let x=Math.floor(cam.x/16)*16;x<cam.x+WIDTH+16;x+=16){const n=seed(x,y);r(c,x,y,16,16,['#529354','#589b56','#4d8c50'][n%3]);for(let j=0;j<3;j++)r(c,x+(n+j*5)%14,y+(n*3+j*7)%14,2,3,n%2?'#74b36c':'#39834c');}
 c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(24,145);c.bezierCurveTo(105,145,90,75,165,75);c.bezierCurveTo(225,75,244,176,320,176);c.bezierCurveTo(435,176,410,246,535,246);c.lineTo(700,246);c.bezierCurveTo(795,246,788,320,880,320);
 c.strokeStyle='#af8d58';c.lineWidth=42;c.stroke();c.strokeStyle='#e0c28b';c.lineWidth=35;c.stroke();c.strokeStyle='#efdaaa';c.lineWidth=24;c.stroke();
 r(c,912,0,48,480,'#1f8493');r(c,906,0,6,480,'#d7b77d');for(let y=0;y<480;y+=12)r(c,918+(y*7%26),y+Math.sin(s.time*2+y)*2,12,2,'#80d4cb');
 for(let i=0;i<120;i++){const x=14+i*73%882,y=14+i*107%440;if(seed(x,y)%4===0)flower(c,x,y,i);}
 house(c);ROCKS.forEach(b=>rock(c,b));
 // Tall continuous hedge; the color-restoration puzzle opens its central passage.
 for(let y=0;y<480;y+=16){if(s.restored&&y>=GATE.y&&y<GATE.y+GATE.h)continue;const lit=y<GATE.y||y>=GATE.y+GATE.h||s.restored;r(c,640,y,32,16,lit?'#245d3e':'#727d70');for(let i=0;i<4;i++)oval(c,645+i*7,y+7+(i%2)*4,7,8,lit?(i%2?'#39854c':'#4c9957'):'#a0a99b');}
 if(s.restored){for(let i=0;i<5;i++){flower(c,645+i*6,206,i);flower(c,645+i*6,282,i);}}
 // The faded grove has a visibly different before/after palette.
 oval(c,GROVE.x,GROVE.y,38,25,s.restored?'#79ae62':'#929991');for(let i=0;i<11;i++)flower(c,GROVE.x-28+i*5,GROVE.y-10+(i*11%22),i,s.restored);
 label(c,s.restored?'LIVING GROVE':'FADED GROVE',GROVE.x-32,GROVE.y-30);
 if(!s.hasPencil){const q=PENCIL;r(c,q.x-7,q.y-2,16,6,'#d2aa68');r(c,q.x-6,q.y-2,12,6,'#72ca68');r(c,q.x+5,q.y-1,3,4,'#f3e1b7');r(c,q.x+9,q.y,2,2,'#335b3a');label(c,'GREEN PENCIL',q.x-33,q.y-16);}
 const b=BIRD,wing=Math.floor(s.time*5)%2;oval(c,b.x,b.y-5,10,7,'#204c3b');oval(c,b.x-2,b.y-7,7,7,'#62bd89');oval(c,b.x+4,b.y-10,4,4,'#ffe38b');r(c,b.x+7,b.y-10,5,2,'#ec9d4a');r(c,b.x-8,b.y-4-wing*3,6,5,'#3b8157');label(c,'SINGING BIRD',b.x-34,b.y-22);
 const mx=438+Math.sin(s.time*.9)*12,my=278;oval(c,mx,my,8,8,'#86563a');oval(c,mx,my-5,5,5,'#d9a779');r(c,mx-3,my-6,1,1,'#493a2b');r(c,mx+2,my-6,1,1,'#493a2b');
 r(c,858,308,57,24,'#79553c');for(let x=858;x<915;x+=8)r(c,x,309,6,22,'#c3915d');r(c,858,307,57,3,'#e1c38a');label(c,'RIVER PIER',852,297);
 const depth=[...TREES.map(p=>({y:p.y,draw:()=>palm(c,p.x,p.y,s.time)})),{y:s.player.y,draw:()=>hero(c,s.player,s)}];depth.sort((a,b)=>a.y-b.y).forEach(o=>o.draw());
 const target=nearby(s.player);if(target)label(c,target==='grove'&&s.hasPencil&&!s.restored?'C · COLOR':'E · INTERACT',s.player.x-30,s.player.y-31);
 c.restore();
 // Small camera-independent objective card.
 r(c,7,7,147,25,'#173d38');c.fillStyle='#ffe7ab';c.font='bold 9px monospace';c.fillText('THE SINGING JUNGLE',12,17);c.fillStyle='#c6e7b4';c.fillText('SONG '+(s.gate?'OK':'--')+' · GROVE '+(s.restored?'OK':'--'),12,27);
}
function water(c:C,s:State){
 const g=c.createLinearGradient(0,0,0,270);g.addColorStop(0,'#409caf');g.addColorStop(.5,'#237c96');g.addColorStop(1,'#184a68');c.fillStyle=g;c.fillRect(0,0,480,270);
 c.globalAlpha=.13;for(let i=0;i<5;i++){c.fillStyle='#e0fff2';c.beginPath();c.moveTo(30+i*100,0);c.lineTo(110+i*90,270);c.lineTo(185+i*90,270);c.lineTo(63+i*100,0);c.fill();}c.globalAlpha=1;
 for(let i=0;i<24;i++){const x=i*21,h=15+i*13%24;r(c,x,270-h,21,h,'#24594e');r(c,x,270-h,21,4,'#39936e');}
 for(let i=0;i<22;i++){const x=12+i*22,y=250-i*13%15,h=12+i*7%22;r(c,x,y-h,3,h,'#50b98c');r(c,x-5,y-h+6,6,3,'#74c59d');}
 for(let i=0;i<10;i++){const x=(i*72+s.time*(10+i%3*3))%510-15,y=30+i*29%190+Math.sin(s.time+i)*4;r(c,x,y,13,5,['#f4b673','#8cdbd6','#e58c9d'][i%3]);r(c,x-4,y-2,4,9,'#f9cf89');r(c,x+10,y+1,1,1,'#244557');}
 for(let i=0;i<18;i++){const x=12+i*29,y=255-((s.time*(9+i%4)+i*17)%240);c.strokeStyle='#8cdad2';c.strokeRect(Math.round(x),Math.round(y),3,3);}
 PEARLS.forEach((p,i)=>{if(!s.pearls.includes(i)){oval(c,p.x,p.y,10,10,'#237a92');oval(c,p.x,p.y,6,6,'#fff0b4');r(c,p.x-1,p.y-3,3,3,'#fff');}});
 r(c,431,43,25,6,'#cba16e');r(c,431,49,5,27,'#cba16e');r(c,451,49,5,27,'#cba16e');r(c,436,49,15,27,s.pearls.length===3?'#a4e7d2':'#264d70');label(c,'ARCH',433,35);hero(c,s.player,s,true);
}
export function render(c:C,s:State){c.imageSmoothingEnabled=false;if(s.scene==='jungle'||s.scene==='chapter')jungle(c,s);else water(c,s);if(s.scene==='complete'){r(c,0,0,480,270,'#173d43');for(let i=0;i<45;i++)oval(c,i*53%480,i*37%270,2,2,'#f4df9e');oval(c,240,109,49,49,'#e8b96b');oval(c,240,109,36,36,'#f5d88e');hero(c,{x:240,y:112},s);label(c,'THE RIVER REMEMBERS',184,185);}}
