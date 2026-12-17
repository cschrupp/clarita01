import {clamp,distance,type Vec,type Rect} from './world';
export type HomeObject='coconut'|'pencils'|'kitchen'|'sofa'|'pictures'|'book';
export const GRANDMA_START={x:45,y:208};
// Interaction anchors are attached to the objects themselves, not the central corridor.
export const GRANDMA_OBJECTS:Record<HomeObject,{point:Vec;rect:Rect;title:string;memory:string}>={
 coconut:{point:{x:116,y:96},rect:{x:102,y:70,w:28,h:35},title:'The coconut tree',memory:'The palm in the yard reminds Clarita of the warm air, birds, and the scent of the earth after rain.'},
 pencils:{point:{x:237,y:120},rect:{x:212,y:98,w:50,h:28},title:'A box of colored pencils',memory:'The familiar colors bring back drawings, little discoveries, and the forest she helped remember its song.'},
 kitchen:{point:{x:356,y:106},rect:{x:325,y:75,w:62,h:36},title:'The family kitchen',memory:'Familiar flavors and a table shared with loved ones: the village gathering feels close again.'},
 sofa:{point:{x:244,y:310},rect:{x:212,y:279,w:68,h:32},title:'The sitting room',memory:'Sleepovers, playful teasing and family stories turn a quiet room into a place of laughter.'},
 pictures:{point:{x:526,y:121},rect:{x:479,y:70,w:94,h:57},title:'The room full of pictures',memory:'Pictures from many years and family members recall the people who make every journey feel like home.'},
 book:{point:{x:660,y:255},rect:{x:625,y:232,w:70,h:33},title:'The book of memories',memory:'The river has brought the pages back. Here they belong together.'}
};
export const HOME_WALLS:Rect[]=[{x:173,y:22,w:12,h:143},{x:173,y:255,w:12,h:143},{x:444,y:22,w:12,h:143},{x:444,y:255,w:12,h:143}];
export const HOME_WIDTH=740,HOME_HEIGHT=420;
export type GrandmaState={seen:HomeObject[]};
export const freshGrandma=():GrandmaState=>({seen:[]});
export const observeHome=(s:GrandmaState,id:HomeObject):GrandmaState=>s.seen.includes(id)?s:{seen:[...s.seen,id]};
export const homeNearby=(p:Vec):HomeObject|undefined=>(Object.entries(GRANDMA_OBJECTS) as [HomeObject,(typeof GRANDMA_OBJECTS)[HomeObject]][]).filter(([,v])=>distance(v.point,p)<34).sort((a,b)=>distance(a[1].point,p)-distance(b[1].point,p))[0]?.[0];
export function homeSolid(p:Vec){return p.x<12||p.x>728||p.y<20||p.y>400||HOME_WALLS.some(b=>p.x+5>b.x&&p.x-5<b.x+b.w&&p.y+5>b.y&&p.y-5<b.y+b.h);}
export function homeSlide(p:Vec,d:Vec){const a={x:p.x+d.x,y:p.y},q=homeSolid(a)?p:a,b={x:q.x,y:q.y+d.y};return homeSolid(b)?q:b;}
export const homeCamera=(p:Vec)=>({x:Math.round(clamp(p.x-240,0,260)),y:Math.round(clamp(p.y-135,0,150))});
export const CHAPTER_ORDER=['jungle','water','rain','festival','coast','grandma'] as const;
export const hasJourney=(journal:string[])=>CHAPTER_ORDER.slice(0,5).every(id=>journal.includes(id));
export const canOpenBook=(journal:string[],home:GrandmaState)=>hasJourney(journal)&&home.seen.includes('pictures');
