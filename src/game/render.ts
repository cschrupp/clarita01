import { WIDTH,HEIGHT,BIRD,PIER,PEARLS,HOME,type State,type Vec } from './engine';
type C=CanvasRenderingContext2D;
const rect=(c:C,x:number,y:number,w:number,h:number,color:string)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);};
function circle(c:C,x:number,y:number,r:number,color:string){c.fillStyle=color;c.beginPath();c.arc(Math.round(x),Math.round(y),r,0,Math.PI*2);c.fill();}
function label(c:C,t:string,x:number,y:number){c.font='bold 9px monospace';c.fillStyle='#102e32';c.fillText(t,x+1,y+1);c.fillStyle='#fff1bd';c.fillText(t,x,y);}
function palm(c:C,x:number,y:number){rect(c,x-3,y-3,6,34,'#624838');rect(c,x,y,2,29,'#c49458');for(let i=0;i<5;i++){const a=i*Math.PI*2/5;for(let d=0;d<23;d+=3)rect(c,x+Math.cos(a)*d-3,y+Math.sin(a)*d-2,8,6,d%2?'#358d56':'#226944');}circle(c,x,y+4,4,'#af783c');}
function flower(c:C,x:number,y:number,i:number){rect(c,x,y,2,6,'#174c37');circle(c,x+1,y,3,['#ff9b88','#ffdf75','#da83cf'][i%3]);rect(c,x,y,2,2,'#fff1aa');}
function hero(c:C,p:Vec,swim:boolean,t:number){const x=Math.round(p.x),y=Math.round(p.y);rect(c,x-6,y+5,13,3,'#1a393c');rect(c,x-6,y-9,12,10,'#52362d');rect(c,x-4,y-8,8,7,'#e8ae83');rect(c,x-5,y-10,10,3,'#54342e');rect(c,x-3,y-5,1,2,'#342b3d');rect(c,x+2,y-5,1,2,'#342b3d');rect(c,x-5,y,10,8,'#faad65');rect(c,x-4,y+8,3,4,'#574d7c');rect(c,x+1,y+8,3,4,'#574d7c');if(swim){const b=Math.round(Math.sin(t*7)*2);rect(c,x-10,y+2+b,4,2,'#f6ce8c');rect(c,x+6,y+2-b,4,2,'#f6ce8c');circle(c,x+8,y-11-(t*8%10),2,'#baf4e1');}}
function jungle(c:C,s:State){
 rect(c,0,0,WIDTH,HEIGHT,'#48975b');
 for(let y=0;y<HEIGHT;y+=8)for(let x=0;x<WIDTH;x+=8){const n=(x*19+y*11)%23;if(n<9)rect(c,x,y,3,2,n%2?'#68ae68':'#367d4d');}
 c.strokeStyle='#d7ae75';c.lineWidth=32;c.beginPath();c.moveTo(25,146);c.bezierCurveTo(130,160,80,58,180,75);c.bezierCurveTo(275,78,235,183,418,158);c.stroke();c.strokeStyle='#ebc990';c.lineWidth=20;c.stroke();
 rect(c,422,0,58,270,'#197e91');rect(c,418,0,6,270,'#e3c386');
 for(let y=0;y<270;y+=17){const x=430+(y*7%26);rect(c,x,y+Math.sin(s.time*2+y)*2,14,2,'#77d2d0');}
 for(let i=0;i<23;i++){const x=24+(i*67%378),y=18+(i*37%240);if(Math.abs(x-165)+Math.abs(y-75)>42&&Math.abs(x-400)+Math.abs(y-158)>35&&i%3!==1)palm(c,x,y);}
 for(let i=0;i<46;i++){const x=12+(i*53%395),y=10+(i*29%245);flower(c,x,y,i);}
 rect(c,389,147,35,23,'#865d40');for(let y=149;y<170;y+=5)rect(c,390,y,32,2,'#c28b58');
 if(s.gate)for(let i=0;i<6;i++)circle(c,400+i*4,153+Math.sin(s.time*4+i)*6,2,'#fff3a6');
 const b=BIRD;circle(c,b.x,b.y-5,8,'#244a42');circle(c,b.x-1,b.y-7,6,'#6ed1a7');circle(c,b.x+4,b.y-8,3,'#ffde7a');rect(c,b.x+6,b.y-8,5,2,'#f6a55b');label(c,'SINGING BIRD',b.x-34,b.y-21);
 label(c,'RIVER PIER',365,141);
 hero(c,s.player,false,s.time);
}
function water(c:C,s:State){
 const gradient=c.createLinearGradient(0,0,0,270);gradient.addColorStop(0,'#398eaa');gradient.addColorStop(.45,'#176d8d');gradient.addColorStop(1,'#123c63');c.fillStyle=gradient;c.fillRect(0,0,480,270);
 c.globalAlpha=.13;for(let i=0;i<5;i++){c.fillStyle='#e0fff2';c.beginPath();c.moveTo(30+i*100,0);c.lineTo(110+i*90,270);c.lineTo(185+i*90,270);c.lineTo(63+i*100,0);c.fill();}c.globalAlpha=1;
 for(let i=0;i<24;i++){const x=i*21;const h=15+(i*13%24);rect(c,x,270-h,21,h,'#21564c');rect(c,x,270-h,21,4,'#39936e');}
 for(let i=0;i<22;i++){const x=12+i*22,y=250-(i*13%15);const h=12+i*7%22;rect(c,x,y-h,3,h,'#50b98c');rect(c,x-5,y-h+6,6,3,'#74c59d');rect(c,x+2,y-h+2,6,3,'#74c59d');}
 for(let i=0;i<10;i++){const x=(i*72+s.time*(10+i%3*3))%510-15,y=30+(i*29%190)+Math.sin(s.time+i)*4;rect(c,x,y,13,5,['#f4b673','#8cdbd6','#e58c9d'][i%3]);rect(c,x-4,y-2,4,9,'#f9cf89');rect(c,x+10,y+1,1,1,'#244557');}
 for(let i=0;i<18;i++){const x=12+i*29,y=255-((s.time*(9+i%4)+i*17)%240);c.strokeStyle='#8cdad2';c.strokeRect(Math.round(x),Math.round(y),3,3);}
 PEARLS.forEach((p,i)=>{if(!s.pearls.includes(i)){circle(c,p.x,p.y,10,'#237a92');circle(c,p.x,p.y,6,'#fff0b4');rect(c,p.x-1,p.y-3,3,3,'#fff');}});
 rect(c,431,43,25,6,'#cba16e');rect(c,431,49,5,27,'#cba16e');rect(c,451,49,5,27,'#cba16e');rect(c,436,49,15,27,s.pearls.length===3?'#a4e7d2':'#264d70');label(c,'ARCH',433,35);
 hero(c,s.player,true,s.time);
}
export function render(c:C,s:State){c.imageSmoothingEnabled=false;if(s.scene==='jungle')jungle(c,s);else water(c,s);if(s.scene==='complete'){rect(c,0,0,480,270,'#173d43');for(let i=0;i<45;i++)circle(c,i*53%480,i*37%270,2,'#f4df9e');circle(c,240,109,49,'#e8b96b');circle(c,240,109,36,'#f5d88e');hero(c,{x:240,y:112},false,s.time);label(c,'THE RIVER REMEMBERS',184,185);}}
