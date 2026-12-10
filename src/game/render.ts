import {WIDTH,HEIGHT,BIRD,PENCIL,GROVE,PIER,PEARLS,HOME,type State} from './engine';
import {LAND,HOUSE,TREES,ROCKS,GATE,TEMPLE,BRIDGE,MONKEY,TREEHOUSE,camera,nearby,type Rect} from './world';
import {hero,swimmer,canoe} from './sprite';
import {RIVER,WATER,ISLANDS,WATER_ROCKS,REEF_GATE,DIVE,NEXT_DOCK,BLUE,AQUATIC_GROVE,SHELL,FISH,VALVES,RESONANCE,aquaticCamera} from './aquatic';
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
 for(let y=0;y<480;y+=16){if(s.puzzles.bridgeBuilt&&y>=GATE.y&&y<GATE.y+GATE.h)continue;const lit=y<GATE.y||y>=GATE.y+GATE.h||s.restored;r(c,640,y,32,16,lit?'#245d3e':'#727d70');for(let i=0;i<4;i++)oval(c,645+i*7,y+7+(i%2)*4,7,8,lit?(i%2?'#39854c':'#4c9957'):'#a0a99b');}
 if(s.puzzles.bridgeBuilt){for(let i=0;i<5;i++){flower(c,645+i*6,206,i);flower(c,645+i*6,282,i);}}
 // The faded grove has a visibly different before/after palette.
 oval(c,GROVE.x,GROVE.y,38,25,s.restored?'#79ae62':'#929991');for(let i=0;i<11;i++)flower(c,GROVE.x-28+i*5,GROVE.y-10+(i*11%22),i,s.restored);
 label(c,s.restored?'LIVING GROVE':'FADED GROVE',GROVE.x-32,GROVE.y-30);
 if(!s.hasPencil){const q=PENCIL;r(c,q.x-7,q.y-2,16,6,'#d2aa68');r(c,q.x-6,q.y-2,12,6,'#72ca68');r(c,q.x+5,q.y-1,3,4,'#f3e1b7');r(c,q.x+9,q.y,2,2,'#335b3a');label(c,'GREEN PENCIL',q.x-33,q.y-16);}
 const b=BIRD,wing=Math.floor(s.time*5)%2;oval(c,b.x,b.y-5,10,7,'#204c3b');oval(c,b.x-2,b.y-7,7,7,'#62bd89');oval(c,b.x+4,b.y-10,4,4,'#ffe38b');r(c,b.x+7,b.y-10,5,2,'#ec9d4a');r(c,b.x-8,b.y-4-wing*3,6,5,'#3b8157');label(c,'SINGING BIRD',b.x-34,b.y-22);
 const mx=MONKEY.x+Math.sin(s.time*.9)*12,my=MONKEY.y;oval(c,mx,my,8,8,'#86563a');oval(c,mx,my-5,5,5,'#d9a779');r(c,mx-3,my-6,1,1,'#493a2b');r(c,mx+2,my-6,1,1,'#493a2b');
 label(c,'MONKEY',MONKEY.x-15,MONKEY.y-15);if(s.monkeyClue){r(c,mx-12,my-21,2,5,'#f7d381');r(c,mx+12,my-21,2,5,'#f7d381');}
 if(s.time-s.birdStart<10.5){for(let i=0;i<4;i++){c.font='bold 13px monospace';c.fillStyle=['#f9dc7c','#94d99c','#a1dded'][i%3];c.fillText('♪',b.x-16+i*10,b.y-25-((s.time*12+i*9)%28));}}
 r(c,TEMPLE.x-22,TEMPLE.y-14,44,28,'#7c8f77');for(let i=0;i<3;i++)r(c,TEMPLE.x-16+i*12,TEMPLE.y-9,8,12,s.puzzles.sunlit?'#ffe498':'#b8d1bc');label(c,'SUN TEMPLE',TEMPLE.x-30,TEMPLE.y-20);
 r(c,BRIDGE.x-12,BRIDGE.y-7,24,14,'#725a43');label(c,s.puzzles.bridgeBuilt?'LIVING BRIDGE':'VINE LOOM',BRIDGE.x-28,BRIDGE.y-15);
 if(s.monkeyClue){r(c,TREEHOUSE.x-15,TREEHOUSE.y-22,30,19,'#ad7c43');r(c,TREEHOUSE.x-5,TREEHOUSE.y-21,10,13,'#574d3d');label(c,'HIDDEN TREEHOUSE',TREEHOUSE.x-42,TREEHOUSE.y-28);}
 r(c,858,308,57,24,'#79553c');for(let x=858;x<915;x+=8)r(c,x,309,6,22,'#c3915d');r(c,858,307,57,3,'#e1c38a');label(c,'RIVER PIER',852,297);
 const depth=[...TREES.map(p=>({y:p.y,draw:()=>palm(c,p.x,p.y,s.time)})),{y:s.player.y,draw:()=>hero(c,s.player,s)}];depth.sort((a,b)=>a.y-b.y).forEach(o=>o.draw());
 const target=nearby(s.player);if(target)label(c,target==='grove'&&s.hasPencil&&!s.restored?'C · COLOR':'E · INTERACT',s.player.x-30,s.player.y-31);
 c.restore();
 // Small camera-independent objective card.
 r(c,7,7,147,25,'#173d38');c.fillStyle='#ffe7ab';c.font='bold 9px monospace';c.fillText('THE SINGING JUNGLE',12,17);c.fillStyle='#c6e7b4';c.fillText('SONG '+(s.gate?'OK':'--')+' · GROVE '+(s.restored?'OK':'--'),12,27);
}
function river(c:C,s:State){
 const cam=aquaticCamera(s.player,'river');c.save();c.translate(-cam.x,-cam.y);
 r(c,0,0,960,270,'#357c4d');r(c,0,49,960,172,'#d4bb7d');r(c,0,58,960,154,'#218e98');
 r(c,0,65,960,140,'#379fa5');
 for(let i=0;i<95;i++){const x=(i*43+s.time*15)%960,y=70+i*31%131;r(c,x,y,9+i%9,1,i%3?'#70c6bd':'#b4e2cd');}
 for(let i=0;i<25;i++){const x=20+i*39;palm(c,x,37,s.time);palm(c,x+8,265,s.time);}
 for(const b of ISLANDS){oval(c,b.x+b.w/2,b.y+b.h/2,b.w/2,b.h/2,'#bfc38a');oval(c,b.x+b.w/2,b.y+b.h/2,b.w/2-5,b.h/2-5,'#4f995c');r(c,b.x+13,b.y+10,8,9,'#597b61');}
 for(const [p,name] of [[DIVE,'EMERALD WATERS'],[NEXT_DOCK,'RAIN GARDEN DOCK']] as const){
 r(c,p.x-20,p.y-25,40,9,'#72583d');for(let i=0;i<5;i++)r(c,p.x-19+i*8,p.y-24,6,7,'#d5a76e');label(c,name,p.x-39,p.y-32);
 }
 for(let i=0;i<9;i++){const x=(i*117+s.time*10)%960,y=104+i*23%63;oval(c,x,y,5,2,'#b8d3a5');}
 canoe(c,s.player,s);c.restore();label(c,'RIVER JOURNEY · FOLLOW THE DOCKS',12,17);
}
function water(c:C,s:State){
 const cam=aquaticCamera(s.player,'water');c.save();c.translate(-cam.x,-cam.y);
 const g=c.createLinearGradient(0,0,0,360);g.addColorStop(0,'#52b7b6');g.addColorStop(.4,'#238c99');g.addColorStop(1,'#153e59');c.fillStyle=g;c.fillRect(0,0,960,360);
 c.globalAlpha=.15;for(let i=0;i<11;i++){c.fillStyle='#e0fff2';c.beginPath();c.moveTo(i*96,0);c.lineTo(i*96+110,360);c.lineTo(i*96+170,360);c.lineTo(i*96+35,0);c.fill();}c.globalAlpha=1;
 for(let i=0;i<50;i++){const x=i*20,h=9+i*13%16;r(c,x,360-h,21,h,'#24594e');r(c,x,360-h,21,4,'#39936e');}
 for(let i=0;i<46;i++){const x=12+i*21,y=340-i*13%15,h=12+i*7%22;for(let j=0;j<h;j+=4)r(c,x+Math.sin(s.time*2+j*.2+i)*2,y-j,3,5,'#50b98c');}
 for(const b of WATER_ROCKS){r(c,b.x,b.y,b.w,b.h,'#294f56');for(let j=0;j<b.h;j+=12){r(c,b.x+3,b.y+j,b.w-6,10,'#426d69');r(c,b.x+4,b.y+j+1,b.w-10,2,'#62938a');}}
 if(!(s.reefRestored&&s.puzzles.flowSolved)){r(c,REEF_GATE.x,REEF_GATE.y,REEF_GATE.w,REEF_GATE.h,'#677c79');for(let i=0;i<11;i++)oval(c,REEF_GATE.x+10+i%2*14,REEF_GATE.y+i*10,8,7,'#8c9990');}
 else for(let i=0;i<7;i++){oval(c,REEF_GATE.x+4+i*4,REEF_GATE.y-4,5,5,'#64c29e');oval(c,REEF_GATE.x+4+i*4,REEF_GATE.y+REEF_GATE.h+4,5,5,'#64c29e');}
 oval(c,AQUATIC_GROVE.x,AQUATIC_GROVE.y,36,20,s.reefRestored?'#3da98e':'#788c89');for(let i=0;i<7;i++)flower(c,AQUATIC_GROVE.x-26+i*8,AQUATIC_GROVE.y+Math.sin(s.time+i)*3,i,s.reefRestored);
 label(c,s.reefRestored?'LIVING WATER PLANTS':'FADED WATER PLANTS',AQUATIC_GROVE.x-46,AQUATIC_GROVE.y-25);
 if(!s.hasBlue){r(c,BLUE.x-8,BLUE.y-3,16,6,'#58b7e7');r(c,BLUE.x+8,BLUE.y-2,4,4,'#f4d39b');label(c,'BLUE PENCIL',BLUE.x-30,BLUE.y-13);}
 if(!s.shellFound){oval(c,SHELL.x,SHELL.y,8,6,'#f2c7a1');for(let i=0;i<3;i++)r(c,SHELL.x-4+i*3,SHELL.y-4,1,7,'#b77c6b');label(c,'SECRET SHELL',SHELL.x-30,SHELL.y-12);}
 for(let i=0;i<(s.puzzles.harmonySolved?22:8);i++){const x=s.puzzles.harmonySolved?700+(i*27+s.time*(12+i%3*3))%248:(i*72+s.time*(10+i%3*3))%540-15,y=s.puzzles.harmonySolved?80+i*29%110+Math.sin(s.time+i)*4:30+i*29%280+Math.sin(s.time+i)*4;r(c,x,y,13,5,['#f4b673','#8cdbd6','#e58c9d'][i%3]);r(c,x-4,y-2,4,9,'#f9cf89');r(c,x+10,y+1,1,1,'#244557');}
 for(let i=0;i<35;i++){const x=12+i*29,y=340-((s.time*(9+i%4)+i*17)%320);c.strokeStyle='#8cdad2';c.strokeRect(Math.round(x),Math.round(y),3,3);}
 if(!s.puzzles.harmonySolved){oval(c,FISH.x,FISH.y-9,9,5,'#ffc66e');label(c,'FRIENDLY FISH',FISH.x-36,FISH.y-18);}else{oval(c,RESONANCE.x+32,RESONANCE.y+18,9,5,'#ffc66e');label(c,'FISH REUNITED',RESONANCE.x-25,RESONANCE.y+35);}r(c,VALVES.x-18,VALVES.y-12,36,24,'#476e68');label(c,'CURRENT SLUICES',VALVES.x-42,VALVES.y-18);for(let i=0;i<3;i++)oval(c,RESONANCE.x-12+i*12,RESONANCE.y-8,6,7,'#ddb0a1');label(c,'RESONANT SHELLS',RESONANCE.x-44,RESONANCE.y-22);
 PEARLS.forEach((p,i)=>{if(!s.pearls.includes(i)){oval(c,p.x,p.y,10,10,'#237a92');oval(c,p.x,p.y,6,6,'#fff0b4');r(c,p.x-1,p.y-3,3,3,'#fff');}});
 const {x,y}=HOME;r(c,x-15,y-25,30,7,'#cba16e');r(c,x-15,y-18,6,34,'#cba16e');r(c,x+9,y-18,6,34,'#cba16e');r(c,x-9,y-18,18,34,s.pearls.length===3&&s.reefRestored?'#a4e7d2':'#264d70');label(c,'RIVER ARCH',x-28,y-30);
 swimmer(c,s.player,s);c.restore();label(c,'EMERALD WATERS · PEARLS '+s.pearls.length+'/3',12,17);
}
export function render(c:C,s:State){c.imageSmoothingEnabled=false;if(s.scene==='jungle'||s.scene==='chapter')jungle(c,s);else if(s.scene==='river')river(c,s);else if(s.scene==='water'||s.scene==='waterReward')water(c,s);if(s.scene==='complete'){r(c,0,0,480,270,'#173d43');for(let i=0;i<45;i++)oval(c,i*53%480,i*37%270,2,2,'#f4df9e');oval(c,240,109,49,49,'#e8b96b');oval(c,240,109,36,36,'#f5d88e');hero(c,{x:240,y:112},s);label(c,'THE RIVER REMEMBERS',184,185);}}
