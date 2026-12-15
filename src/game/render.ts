import {WIDTH,HEIGHT,BIRD,PENCIL,GROVE,PIER,PEARLS,HOME,type State} from './engine';
import {LAND,HOUSE,TREES,ROCKS,GATE,TEMPLE,BRIDGE,MONKEY,TREEHOUSE,camera,nearby,type Rect} from './world';
import {hero,swimmer,canoe} from './sprite';
import {GARDEN,GARDEN_BEDS,nearBed,nearFrog,VILLAGE,LAND_OBSTACLES,EXIT_GATE,chapterCamera,type LandChapter} from './chapters';
import {RIVER,WATER,ISLANDS,WATER_ROCKS,REEF_GATE,DIVE,NEXT_DOCK,BLUE,AQUATIC_GROVE,SHELL,FISH,VALVES,RESONANCE,ECHO_STONE,aquaticCamera} from './aquatic';
import {COAST,ATTRACTIONS,coastNearby,COAST_WALLS,PIRATE_GATE,BEACH_GATE,coastCamera,OCEAN,OCEAN_REEFS,OCEAN_ROUTE,oceanCamera} from './coast';
import {GRANDMA_OBJECTS,HOME_WALLS,homeCamera,homeNearby} from './grandma';
type C=CanvasRenderingContext2D;
const r=(c:C,x:number,y:number,w:number,h:number,color:string)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);};
const seed=(x:number,y:number)=>((x*73+y*193)>>>0)%97;
function oval(c:C,x:number,y:number,rx:number,ry:number,color:string){c.fillStyle=color;c.beginPath();c.ellipse(Math.round(x),Math.round(y),rx,ry,0,0,Math.PI*2);c.fill();}
function label(c:C,t:string,x:number,y:number){c.font='bold 9px monospace';const w=c.measureText(t).width;r(c,x-3,y-10,w+6,13,'#173c38');c.fillStyle='#fff1bd';c.fillText(t,x,y);}
// Decorative details are deterministic and never alter collision geometry or puzzle evidence.
function shrub(c:C,x:number,y:number,n:number,t:number){
 oval(c,x+3,y+4,11,5,'#315e4566');
 for(let j=0;j<5;j++){const dx=(j-2)*4,dy=Math.round(Math.sin(t*.8+j+n)*1.5);oval(c,x+dx,y-4-Math.abs(j-2)*2+dy,5,7,['#285e40','#3f8750','#69aa59'][j%3]);r(c,x+dx-2,y-9+dy,3,2,'#8ebd68');}
 if(n%4===0){r(c,x-3,y-6,3,3,'#f3c976');r(c,x+4,y-5,3,3,'#e79a83');}
}
function ripple(c:C,x:number,y:number,t:number,n:number,color='#b8e5d6'){
 const age=(t*.6+n*.19)%1;c.save();c.globalAlpha=.65*(1-age);c.strokeStyle=color;c.lineWidth=1;c.beginPath();c.ellipse(x,y,3+age*13,1+age*5,0,0,Math.PI*2);c.stroke();c.restore();
}
function atmosphere(c:C,s:State){
 // Low-opacity screen-space vignette and drifting motes, keeping text and interaction prompts legible.
 const aquatic=s.scene==='water'||s.scene==='waterReward'||s.scene==='ocean'||s.scene==='coastReward';
 const home=s.scene==='grandma'||s.scene==='grandmaReward',rain=s.scene==='rain'||s.scene==='rainReward',coast=s.scene==='coast';
 const v=c.createRadialGradient(240,118,90,240,135,275);v.addColorStop(0,'#00000000');v.addColorStop(1,aquatic?'#102b5129':home?'#724b2926':'#14372e24');c.fillStyle=v;c.fillRect(0,0,480,270);
 if(s.scene==='complete')return;
 for(let i=0;i<17;i++){const x=(i*53+s.time*(aquatic?4:2))%480,y=(i*37+(aquatic?-s.time*6:Math.sin(s.time*.8+i)*9)+2700)%270;c.fillStyle=aquatic?'#d7f7ee66':home?'#fff4c555':rain?'#c3e5da44':coast?'#fff4c95a':'#f8e5a85a';c.fillRect(Math.round(x),Math.round(y),i%5===0?2:1,1);}
}
function palm(c:C,x:number,y:number,t:number){
 oval(c,x+9,y+7,24,7,'#244c3866');oval(c,x+4,y+8,15,5,'#315f3e');r(c,x-4,y-42,8,49,'#6e4735');r(c,x-3,y-40,3,46,'#c18c56');for(let k=0;k<5;k++)r(c,x-4,y-30+k*8,8,2,'#9b6b42');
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
 for(let i=0;i<120;i++){const x=14+i*73%882,y=14+i*107%440;if(seed(x,y)%4===0)flower(c,x,y,i);}for(const [i,p] of TREES.entries()){shrub(c,p.x-16,p.y+6,i,s.time);shrub(c,p.x+18,p.y+9,i+7,s.time);}for(let i=0;i<28;i++){const x=25+i*33%850,y=25+i*83%430;if(Math.abs(y-145)>38&&Math.abs(y-246)>35&&Math.abs(y-320)>32)r(c,x,y,5,1,'#a0ba72');}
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
 r(c,TEMPLE.x-22,TEMPLE.y-14,44,28,'#7c8f77');for(let i=0;i<3;i++)r(c,TEMPLE.x-16+i*12,TEMPLE.y-9,8,12,s.puzzles.sunlit?'#ffe498':'#b8d1bc');label(c,'SUN TEMPLE',TEMPLE.x-30,TEMPLE.y-20);if(s.puzzles.sunlit)for(const [i,h] of [8,13,5].entries())r(c,TEMPLE.x-12+i*10,TEMPLE.y+20-h,6,h,'#f6df89');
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
 for(const [p,name] of [[DIVE,s.journal.includes('rain')?'RIVER OVERLOOK':'EMERALD WATERS'],[NEXT_DOCK,s.journal.includes('coast')?'GRANDMA’S DOCK':s.journal.includes('festival')?'BRAZILIAN SHORES':s.journal.includes('rain')?'FESTIVAL DOCK':'RAIN GARDEN DOCK']] as const){
 r(c,p.x-20,p.y-25,40,9,'#72583d');for(let i=0;i<5;i++)r(c,p.x-19+i*8,p.y-24,6,7,'#d5a76e');label(c,name,p.x-39,p.y-32);
 }
 for(let i=0;i<9;i++){const x=(i*117+s.time*10)%960,y=104+i*23%63;oval(c,x,y,5,2,'#b8d3a5');ripple(c,x,y,s.time,i);}for(let i=0;i<12;i++){const x=35+i*79;shrub(c,x,49,i,s.time);shrub(c,x,224,i+1,s.time);}
 for(let i=0;i<4;i++)ripple(c,s.player.x-(s.facing==='left'?-1:1)*(14+i*6),s.player.y+6,s.time,i,'#deede2');canoe(c,s.player,s);c.restore();label(c,'RIVER JOURNEY · FOLLOW THE DOCKS',12,17);
}
function water(c:C,s:State){
 const cam=aquaticCamera(s.player,'water');c.save();c.translate(-cam.x,-cam.y);
 const g=c.createLinearGradient(0,0,0,360);g.addColorStop(0,'#52b7b6');g.addColorStop(.4,'#238c99');g.addColorStop(1,'#153e59');c.fillStyle=g;c.fillRect(0,0,960,360);
 c.globalAlpha=.12;for(let i=0;i<11;i++){c.fillStyle='#e0fff2';c.beginPath();c.moveTo(i*96,0);c.lineTo(i*96+110,360);c.lineTo(i*96+170,360);c.lineTo(i*96+35,0);c.fill();}c.globalAlpha=1;
 for(let i=0;i<35;i++){const x=i*29,y=26+i*47%300;r(c,x,y,12+i%5,1,'#a1e4d325');r(c,x+3,y+3,8,1,'#d9f7e72c');}
 for(let i=0;i<50;i++){const x=i*20,h=9+i*13%16;r(c,x,360-h,21,h,'#24594e');r(c,x,360-h,21,4,'#39936e');}
 for(let i=0;i<46;i++){const x=12+i*21,y=340-i*13%15,h=12+i*7%22;for(let j=0;j<h;j+=4)r(c,x+Math.sin(s.time*2+j*.2+i)*2,y-j,3,5,'#50b98c');}
 for(const b of WATER_ROCKS){r(c,b.x,b.y,b.w,b.h,'#294f56');for(let j=0;j<b.h;j+=12){r(c,b.x+3,b.y+j,b.w-6,10,'#426d69');r(c,b.x+4,b.y+j+1,b.w-10,2,'#62938a');}}
 if(!(s.reefRestored&&s.puzzles.flowSolved)){r(c,REEF_GATE.x,REEF_GATE.y,REEF_GATE.w,REEF_GATE.h,'#677c79');for(let i=0;i<11;i++)oval(c,REEF_GATE.x+10+i%2*14,REEF_GATE.y+i*10,8,7,'#8c9990');}
 else for(let i=0;i<7;i++){oval(c,REEF_GATE.x+4+i*4,REEF_GATE.y-4,5,5,'#64c29e');oval(c,REEF_GATE.x+4+i*4,REEF_GATE.y+REEF_GATE.h+4,5,5,'#64c29e');}
 oval(c,AQUATIC_GROVE.x,AQUATIC_GROVE.y,36,20,s.reefRestored?'#3da98e':'#788c89');for(let i=0;i<7;i++)flower(c,AQUATIC_GROVE.x-26+i*8,AQUATIC_GROVE.y+Math.sin(s.time+i)*3,i,s.reefRestored);
 label(c,s.reefRestored?'LIVING WATER PLANTS':'FADED WATER PLANTS',AQUATIC_GROVE.x-46,AQUATIC_GROVE.y-25);if(s.reefRestored){r(c,390,188,49,15,'#3c6262');label(c,'→ THEN ↓',394,198);}
 if(!s.hasBlue){r(c,BLUE.x-8,BLUE.y-3,16,6,'#58b7e7');r(c,BLUE.x+8,BLUE.y-2,4,4,'#f4d39b');label(c,'BLUE PENCIL',BLUE.x-30,BLUE.y-13);}
 if(!s.shellFound){oval(c,SHELL.x,SHELL.y,8,6,'#f2c7a1');for(let i=0;i<3;i++)r(c,SHELL.x-4+i*3,SHELL.y-4,1,7,'#b77c6b');label(c,'SECRET SHELL',SHELL.x-30,SHELL.y-12);}
 for(let i=0;i<(s.puzzles.harmonySolved?22:8);i++){const x=s.puzzles.harmonySolved?700+(i*27+s.time*(12+i%3*3))%248:(i*72+s.time*(10+i%3*3))%540-15,y=s.puzzles.harmonySolved?80+i*29%110+Math.sin(s.time+i)*4:30+i*29%280+Math.sin(s.time+i)*4;r(c,x,y,13,5,['#f4b673','#8cdbd6','#e58c9d'][i%3]);r(c,x-4,y-2,4,9,'#f9cf89');r(c,x+10,y+1,1,1,'#244557');}
 for(let i=0;i<35;i++){const x=12+i*29,y=340-((s.time*(9+i%4)+i*17)%320);c.strokeStyle='#8cdad2';c.strokeRect(Math.round(x),Math.round(y),3,3);}
 if(!s.puzzles.harmonySolved){oval(c,FISH.x,FISH.y-9,9,5,'#ffc66e');label(c,'FRIENDLY FISH',FISH.x-36,FISH.y-18);}else{oval(c,RESONANCE.x+32,RESONANCE.y+18,9,5,'#ffc66e');label(c,'FISH REUNITED',RESONANCE.x-25,RESONANCE.y+35);}r(c,ECHO_STONE.x-21,ECHO_STONE.y-9,42,18,'#385e61');for(const [i,h] of [13,4,8].entries())r(c,ECHO_STONE.x-15+i*12,ECHO_STONE.y+6-h,7,h,'#a8dfd0');label(c,'ECHO STONE',ECHO_STONE.x-29,ECHO_STONE.y-15);r(c,VALVES.x-18,VALVES.y-12,36,24,'#476e68');label(c,'CURRENT SLUICES',VALVES.x-42,VALVES.y-18);for(let i=0;i<3;i++)oval(c,RESONANCE.x-12+i*12,RESONANCE.y-8,6,7,'#ddb0a1');label(c,'RESONANT SHELLS',RESONANCE.x-44,RESONANCE.y-22);
 PEARLS.forEach((p,i)=>{if(!s.pearls.includes(i)){oval(c,p.x,p.y,10,10,'#237a92');oval(c,p.x,p.y,6,6,'#fff0b4');r(c,p.x-1,p.y-3,3,3,'#fff');}});
 const {x,y}=HOME;r(c,x-15,y-25,30,7,'#cba16e');r(c,x-15,y-18,6,34,'#cba16e');r(c,x+9,y-18,6,34,'#cba16e');r(c,x-9,y-18,18,34,s.pearls.length===3&&s.reefRestored?'#a4e7d2':'#264d70');label(c,'RIVER ARCH',x-28,y-30);
 swimmer(c,s.player,s);c.restore();label(c,'EMERALD WATERS · PEARLS '+s.pearls.length+'/3',12,17);
}
function laterLand(c:C,s:State,kind:LandChapter){
 const rain=kind==='rain',cam=chapterCamera(s.player),done=rain?s.later.planted:s.later.tableReady;c.save();c.translate(-cam.x,-cam.y);
 r(c,0,0,800,420,rain?'#4e8858':'#b4a66f');
 for(let i=0;i<120;i++){const x=i*73%800,y=i*117%420;r(c,x,y,4,2,rain?'#70a76d':'#c6b783');}
 r(c,0,187,800,46,rain?'#ac9870':'#e0c18a');r(c,0,196,800,28,rain?'#c9b18a':'#efd6a1');
 for(const b of LAND_OBSTACLES[kind]){if(b.x===630){r(c,b.x,b.y,b.w,b.h,'#315e3d');continue;}
 r(c,b.x,b.y+15,b.w,b.h-15,rain?'#6e9671':'#e8cc94');r(c,b.x-5,b.y,b.w+10,20,rain?'#385c46':'#ad623e');r(c,b.x+b.w/2-9,b.y+b.h-30,18,30,'#76513b');}
 if(!done){r(c,EXIT_GATE.x,EXIT_GATE.y,EXIT_GATE.w,EXIT_GATE.h,rain?'#768677':'#8f7653');for(let i=0;i<5;i++)r(c,633,174+i*15,23,4,'#b3ab7a');}
 else for(let i=0;i<6;i++){flower(c,633+i*4,174,i);flower(c,633+i*4,250,i);}
 if(rain){
 for(let i=0;i<12;i++){palm(c,22+i*51,395,s.time);if(i%2===0)palm(c,35+i*51,145,s.time);}
 const q=GARDEN.water;oval(c,q.x,q.y-5,29,19,'#5c7669');oval(c,q.x,q.y-5,24,15,'#64b6bd');
 r(c,q.x+15,q.y-7,150,8,s.later.irrigated?'#70d9e7':'#776f60');r(c,440,150,8,120,s.later.irrigated?'#70d9e7':'#776f60');
 for(const b of GARDEN_BEDS){r(c,b.x-2,b.y-2,b.w+4,b.h+4,'#ad9670');r(c,b.x,b.y,b.w,b.h,s.later.planted?'#578e4e':'#827456');if(s.later.planted)for(let i=0;i<7;i++)flower(c,b.x+4+i*10,b.y+10,i);label(c,'PLANTING BED',b.x,b.y-5);if(nearBed(s.player)){c.strokeStyle='#ffe4a3';c.lineWidth=2;c.strokeRect(b.x-3,b.y-3,b.w+6,b.h+6);}}
 oval(c,GARDEN.frog.x,GARDEN.frog.y,35,21,'#419c99');oval(c,GARDEN.frog.x,GARDEN.frog.y-5,9,6,'#8fca58');r(c,GARDEN.frog.x-6,GARDEN.frog.y-12,4,4,'#cbe57c');r(c,GARDEN.frog.x+3,GARDEN.frog.y-12,4,4,'#cbe57c');if(nearFrog(s.player)){c.strokeStyle='#ffe4a3';c.lineWidth=2;c.beginPath();c.ellipse(GARDEN.frog.x,GARDEN.frog.y,40,26,0,0,Math.PI*2);c.stroke();label(c,'E · LISTEN',GARDEN.frog.x-30,GARDEN.frog.y+36);}
 for(const [key,q] of Object.entries(GARDEN))if(key!=='beds')label(c,({keeper:'GARDENER',water:'RAIN CISTERN',beds:'PLANTING BEDS',frog:'LITTLE FROG',exit:'RIVER DOCK'} as Record<string,string>)[key],q.x-28,q.y-30);
 for(const [i,col] of ['#f7d76b','#79b272','#81cbd2'].entries()){r(c,151+i*9,190,7,10,'#e3d4a5');r(c,152+i*9,191,5,5,col);}r(c,129,192,12,18,'#9f7650');r(c,130,183,10,10,'#e4b58d');
 for(let i=0;i<9;i++)ripple(c,GARDEN.frog.x-24+i*6,GARDEN.frog.y+4+(i%3)*4,s.time,i);for(let i=0;i<5;i++)ripple(c,290-12+i*6,207,s.time,i);for(let i=0;i<65;i++){const x=(i*97+s.time*28)%800,y=(i*43+s.time*95)%420;r(c,x,y,1,6,'#a2d1c2');}for(let i=0;i<15;i++)ripple(c,30+i*53%580,237+i*17%142,s.time,i,'#d1e7cb');
 }else{
 for(let i=0;i<16;i++){const x=35+i*49,y=166+Math.round(Math.sin(s.time*1.5+i*.5)*2);r(c,x,166,2,23,'#74573b');r(c,x,y,10,7,['#d98f69','#eac46d','#699c8f'][i%3]);r(c,x+1,y+1,8,1,'#f6d8a3');}for(let i=0;i<18;i++)r(c,20+i*44,236,28,2,'#ad946b');
 const q=VILLAGE.kitchen;r(c,q.x-32,q.y-8,64,20,'#9c704d');oval(c,q.x-12,q.y-4,10,6,'#e7ad65');oval(c,q.x+14,q.y-4,10,6,'#765644');
 const t=VILLAGE.table;r(c,t.x-38,t.y-14,76,28,'#87563b');r(c,t.x-34,t.y-12,68,24,'#e7c794');
 for(let i=0;i<4;i++){oval(c,t.x-25+i*17,t.y,6,5,s.later.cooked?'#e8a964':'#c8c0a1');if(s.later.tableReady){r(c,t.x-30+i*18,t.y+18,10,12,['#8c734b','#d18b72','#65888a','#c29a55'][i]);r(c,t.x-28+i*18,t.y+11,6,7,'#e5b18c');}}
 for(const [q,col] of [[VILLAGE.elder,'#9381a4'],[VILLAGE.child,'#d8b55a'],[VILLAGE.traveler,'#518e9a']] as const){r(c,q.x-5,q.y-16,11,16,col);r(c,q.x-4,q.y-23,9,9,'#dfb091');}r(c,153,187,17,12,'#f3dbaa');r(c,135,190,12,18,'#a85d43');r(c,136,181,10,10,'#e6b28a');r(c,435,320,12,18,'#678c69');r(c,436,312,10,10,'#e5b18a');oval(c,450,329,10,7,'#a0784c');
 for(const [key,q] of Object.entries(VILLAGE))label(c,({cook:'VILLAGE COOK',kitchen:'KITCHEN',table:'GATHERING TABLE',musician:'MUSICIAN',elder:'ELDER',child:'CHILD',traveler:'TRAVELER',exit:'LANTERN ARCH'} as Record<string,string>)[key],q.x-30,q.y-30);
 if(s.later.tableReady)for(let i=0;i<20;i++){const x=450+i*17%145,y=175+i*29%65;r(c,x,y,2,2,['#ffe5a0','#f2a88e','#b8e6a2'][i%3]);}
 }
 hero(c,s.player,s);c.restore();label(c,rain?'THE RAIN GARDEN':'FESTIVAL OF FLAVORS',12,17);
}
function coastLand(c:C,s:State){
 const cam=coastCamera(s.player);c.save();c.translate(-cam.x,-cam.y);
 r(c,0,0,1120,420,'#d9c796');r(c,0,0,1120,60,'#7db8c5');r(c,965,0,155,420,'#398eae');
 for(let i=0;i<90;i++)r(c,i*71%960,i*113%420,4,2,'#e7d6a9');
 r(c,0,185,965,50,'#efd9af');
 // Original pixel castle inspired by the colorful entrance, not a copied logo or park map.
 r(c,65,67,160,104,'#e6a1a8');r(c,83,56,30,116,'#f3d486');r(c,176,42,34,129,'#85bcd6');
 for(const [x,y,col] of [[78,30,'#cd6887'],[171,15,'#6f8ecb'],[126,42,'#e29c65']] as const){for(let i=0;i<7;i++)r(c,x+i*3,y+i*4,43-i*6,5,col);}
 r(c,126,100,34,71,'#7b6d9d');r(c,100,92,10,24,'#725e88');r(c,185,83,10,24,'#725e88');for(let i=0;i<9;i++)r(c,72+i*16,136,7,7,['#f2d17d','#e8899e','#81c3d2'][i%3]);
 const wx=COAST.wheel.x,wy=110;c.strokeStyle='#987358';c.lineWidth=5;c.beginPath();c.moveTo(wx-39,178);c.lineTo(wx,wy);c.lineTo(wx+39,178);c.stroke();c.strokeStyle='#f9e6b4';c.lineWidth=4;c.beginPath();c.arc(wx,wy,60,0,Math.PI*2);c.stroke();for(let i=0;i<8;i++){const a=i*Math.PI/4+s.time*.22,x=wx+60*Math.cos(a),y=wy+60*Math.sin(a);c.strokeStyle='#9e8770';c.lineWidth=1;c.beginPath();c.moveTo(wx,wy);c.lineTo(x,y);c.stroke();r(c,x-8,y-3,16,10,['#df8476','#e7bf65','#5eaaa1'][i%3]);}
 for(const b of COAST_WALLS)r(c,b.x,b.y,b.w,b.h,b.x===475?'#328d9b':'#668e69');
 r(c,PIRATE_GATE.x,PIRATE_GATE.y,PIRATE_GATE.w,PIRATE_GATE.h,'#398fa0');for(let i=0;i<9;i++)if(s.coast.bridgeReady||![2,4,6].includes(i))r(c,475,167+i*10,42,8,'#bc8a55');r(c,472,166,5,89,'#856a47');r(c,516,166,5,89,'#856a47');
 if(!s.coast.beachReady)r(c,BEACH_GATE.x,BEACH_GATE.y,BEACH_GATE.w,BEACH_GATE.h,'#786b54');
 r(c,567,74,116,96,'#e6dbad');r(c,559,67,132,19,'#528b87');r(c,611,126,27,44,'#6d8d78');oval(c,625,100,15,9,'#78af81');oval(c,625,91,5,5,'#a7c78d');
 for(let i=0;i<3;i++){const x=760+i*55;r(c,x,135,3,32,'#755e45');oval(c,x,166,5,4,s.coast.lights[i]?'#fff0a0':'#918773');if(s.coast.lights[i]){c.fillStyle='#efd16b66';c.beginPath();c.moveTo(x,166);c.lineTo(x-30,245);c.lineTo(x+30,245);c.fill();}}
 for(let i=0;i<2;i++)if(s.coast.debris[i])r(c,800+i*48,235+i*7,12,8,'#a77a63');
 for(let i=0;i<3;i++){const x=s.coast.beachReady?950+(s.time*14+i*12)%43:840+i*13,y=270+i*9;oval(c,x,y,5,4,'#73a577');oval(c,x+5,y,2,2,'#b4ce9a');}
 for(let i=0;i<20;i++){const y=i*23,dx=Math.sin(s.time+i)*5;r(c,972+dx,y,14,3,'#d1e9ce');r(c,990+dx*1.8,y+7,17,1,'#97d5d5');r(c,1030+(i*13%66),y+9,16+i%8,2,'#6cb3c5');}for(let i=0;i<10;i++){const x=710+i*23,y=350+i%3*15;r(c,x,y,5,3,'#f3e3ba');r(c,x+1,y-1,3,1,'#bc9574');}
 for(const [i,x] of [25,230,365,535,695,890].entries()){palm(c,x,390,s.time);shrub(c,x+18,400,i,s.time);}
 const active=coastNearby(s.player);for(const [key,o] of Object.entries(ATTRACTIONS)){label(c,o.name.toUpperCase(),o.label.x,o.label.y);if(active===key){const b=o.zone;c.strokeStyle='#fff0a0';c.lineWidth=2;c.setLineDash([5,4]);c.strokeRect(b.x,b.y,b.w,b.h);c.setLineDash([]);}}if(active){const x=Math.min(cam.x+350,Math.max(cam.x+10,s.player.x-55)),y=Math.max(cam.y+34,s.player.y-30);label(c,'E · '+ATTRACTIONS[active].action,x,y);}
 hero(c,s.player,s);c.restore();label(c,'BETO CARRERO · A DAY IN BRAZIL',12,17);
}
function oceanLand(c:C,s:State){
 const cam=oceanCamera(s.player);c.save();c.translate(-cam.x,-cam.y);
 const g=c.createLinearGradient(0,0,0,360);g.addColorStop(0,'#61b9c9');g.addColorStop(.4,'#287f9c');g.addColorStop(1,'#163c68');c.fillStyle=g;c.fillRect(0,0,960,360);
 for(const b of OCEAN_REEFS){r(c,b.x,b.y,b.w,b.h,'#3d596a');for(let i=0;i<b.h;i+=13){r(c,b.x+4,b.y+i,b.w-8,8,'#6c8b8a');r(c,b.x+5,b.y+i,b.w-10,2,'#8ba9a1');}}
 c.strokeStyle='#9adddc';c.lineWidth=2;c.setLineDash([5,10]);c.beginPath();for(const [i,q] of OCEAN_ROUTE.entries())i===0?c.moveTo(q.x,q.y):c.lineTo(q.x,q.y);c.stroke();c.setLineDash([]);
 for(let i=0;i<34;i++){const x=(i*67+s.time*(8+i%4))%960,y=26+i*19%297;if(!OCEAN_REEFS.some(b=>x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h)){r(c,x,y,11,4,['#e8bf83','#c8e6bb','#b6addf'][i%3]);r(c,x-3,y-2,4,8,'#b1d5cc');}}
 for(let i=0;i<26;i++){const x=18+i*37,y=330-(i%4)*4,h=10+i*7%22;for(let j=0;j<h;j+=4)r(c,x+Math.sin(s.time*1.4+j*.21+i)*2,y-j,3,5,['#4b9b86','#67b5a2','#a983b2'][i%3]);}
 for(let i=0;i<35;i++){const x=i*29,y=335-(s.time*12+i*31)%300;c.strokeStyle='#8ccdd6';c.strokeRect(x,y,3,3);}
 const t=OCEAN.turtle;oval(c,t.x,t.y,18,12,'#649e75');oval(c,t.x,t.y,13,8,'#587b59');oval(c,t.x+20,t.y,6,5,'#a0bb87');oval(c,t.x-8,t.y-12+Math.sin(s.time*4)*3,8,4,'#8bbb85');oval(c,t.x-8,t.y+12-Math.sin(s.time*4)*3,8,4,'#8bbb85');label(c,'SEA TURTLE',t.x-25,t.y-22);
 const q=OCEAN.cove;oval(c,q.x,q.y,24,27,'#74c5ba');label(c,'SHELTERED COVE',q.x-54,q.y-37);
 swimmer(c,s.player,s);c.restore();label(c,'ATLANTIC OCEAN · FOLLOW THE CURRENT',12,17);
}
function grandmaLand(c:C,s:State){
 const cam=homeCamera(s.player);c.save();c.translate(-cam.x,-cam.y);
 r(c,0,0,740,420,'#799965');r(c,185,22,543,376,'#b28a66');r(c,190,27,533,366,'#e2bd8e');
 for(let y=30;y<393;y+=18)for(let x=190;x<723;x+=50)r(c,x+(y%36?0:15),y,34,1,'#c7a47a');
 r(c,192,27,529,7,'#aa7755');r(c,192,386,529,7,'#aa7755');for(const b of HOME_WALLS)r(c,b.x,b.y,b.w,b.h,'#a07552');
 for(const x of [200,463,601]){r(c,x,34,58,39,'#9e7050');r(c,x+4,38,50,31,'#8ec1ae');r(c,x+27,38,3,31,'#f4dfad');r(c,x+4,52,50,3,'#f4dfad');}
 for(const x of [200,463,601]){c.save();c.fillStyle='#fff1b32b';c.beginPath();c.moveTo(x+3,69);c.lineTo(x+55,69);c.lineTo(x+104,166);c.lineTo(x+32,166);c.fill();c.restore();}r(c,204,253,100,85,'#b78a6c');r(c,209,258,90,75,'#d7b38b');for(let i=0;i<7;i++)r(c,215,264+i*10,78,2,'#b99577');r(c,0,183,185,48,'#c0a67b');for(let i=0;i<9;i++)flower(c,20+i*15,145,i);
 palm(c,116,101,s.time);palm(c,51,385,s.time);
 const pen=GRANDMA_OBJECTS.pencils.rect;r(c,pen.x,pen.y,pen.w,pen.h,'#8c6448');r(c,pen.x+3,pen.y+3,pen.w-6,pen.h-6,'#d4b67d');for(let i=0;i<6;i++)r(c,pen.x+5+i*7,pen.y+6,4,16,['#db786d','#70a76f','#6eadd1','#e5c063','#ad83c6','#f2e3ad'][i]);
 const kit=GRANDMA_OBJECTS.kitchen.rect;r(c,kit.x,kit.y,kit.w,kit.h,'#956a4f');r(c,kit.x+4,kit.y+3,kit.w-8,kit.h-7,'#e6d2a5');oval(c,kit.x+20,kit.y+16,12,8,'#b78b56');oval(c,kit.x+44,kit.y+16,9,8,'#93684e');
 const sofa=GRANDMA_OBJECTS.sofa.rect;r(c,sofa.x,sofa.y,sofa.w,sofa.h,'#8b6752');r(c,sofa.x+4,sofa.y+6,sofa.w-8,sofa.h-10,'#ad8172');r(c,sofa.x+8,sofa.y+9,24,12,'#e4b49b');r(c,sofa.x+36,sofa.y+9,24,12,'#e4b49b');
 const pic=GRANDMA_OBJECTS.pictures.rect;for(let i=0;i<8;i++){const x=pic.x+3+i%4*22,y=pic.y+Math.floor(i/4)*26;r(c,x,y,19,22,'#8b654a');r(c,x+2,y+2,15,18,'#f1e1af');oval(c,x+9,y+8,4,4,'#bf9b79');r(c,x+5,y+12,8,6,['#96a78b','#c68b7a','#9e99ba'][i%3]);}
 const book=GRANDMA_OBJECTS.book.rect;r(c,book.x,book.y,book.w,book.h,'#93654b');r(c,book.x+5,book.y+4,book.w-10,book.h-8,'#b38959');r(c,book.x+15,book.y+4,20,20,'#f4e1b0');r(c,book.x+35,book.y+4,20,20,'#fff0c9');for(let i=0;i<4;i++){r(c,book.x+18,book.y+8+i*4,13,1,'#b7a284');r(c,book.x+39,book.y+8+i*4,12,1,'#b7a284');}
 const near=homeNearby(s.player);
 for(const [id,o] of Object.entries(GRANDMA_OBJECTS)){if(near===id){c.strokeStyle='#fff0b2';c.lineWidth=2;c.strokeRect(o.rect.x-3,o.rect.y-3,o.rect.w+6,o.rect.h+6);}label(c,o.title.toUpperCase(),o.rect.x,o.rect.y+o.rect.h+15);if(s.grandma.seen.includes(id as keyof typeof GRANDMA_OBJECTS))oval(c,o.rect.x+o.rect.w-3,o.rect.y-4,3,3,'#f7d986');}
 hero(c,s.player,s);c.restore();label(c,'GRANDMA’S HOUSE · WELCOME HOME',12,17);
}
export function render(c:C,state:State,reducedMotion=false){const s=reducedMotion?{...state,time:0,birdStart:state.birdStart-state.time,walking:false}:state;c.imageSmoothingEnabled=false;if(s.scene==='jungle'||s.scene==='chapter')jungle(c,s);else if(s.scene==='river')river(c,s);else if(s.scene==='water'||s.scene==='waterReward')water(c,s);else if(s.scene==='rain'||s.scene==='rainReward')laterLand(c,s,'rain');else if(s.scene==='festival'||s.scene==='festivalReward')laterLand(c,s,'festival');else if(s.scene==='coast')coastLand(c,s);else if(s.scene==='ocean'||s.scene==='coastReward')oceanLand(c,s);else if(s.scene==='grandma'||s.scene==='grandmaReward')grandmaLand(c,s);if(s.scene==='complete'){r(c,0,0,480,270,'#173d43');for(let i=0;i<45;i++)oval(c,i*53%480,i*37%270,2,2,'#f4df9e');oval(c,240,109,49,49,'#e8b96b');oval(c,240,109,36,36,'#f5d88e');hero(c,{x:240,y:112},s);label(c,'WELCOME HOME, CLARITA',184,185);}atmosphere(c,s);}
