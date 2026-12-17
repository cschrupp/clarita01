import {test,expect,type Page} from '@playwright/test';
async function walk(page:Page,axis:'x'|'y',target:number){
 const canvas=page.locator('canvas');
 const get=async()=>Number(await canvas.getAttribute('data-'+axis));
 let current=await get();
 if(Math.abs(current-target)<8)return;
 const key=axis==='x'?(current<target?'ArrowRight':'ArrowLeft'):(current<target?'ArrowDown':'ArrowUp');
 const sign=current<target?1:-1;
 await page.keyboard.down(key);
 try{await expect.poll(async()=>sign*((await get())-target),{timeout:18000,intervals:[80]}).toBeGreaterThanOrEqual(-4);}
 finally{await page.keyboard.up(key);}await page.waitForTimeout(220);
}
// Aquatic movement has inertia; the HUD coordinates are published every 120 ms.
 // After the normal route, check the actual settled position and make bounded keyboard-only corrections.
async function alignWater(page:Page,x:number,y:number){
 const canvas=page.locator('canvas');
 const position=()=>canvas.evaluate(e=>({x:Number(e.getAttribute('data-x')),y:Number(e.getAttribute('data-y')),scene:e.getAttribute('data-scene')}));
 await page.waitForTimeout(450);
 let p=await position();
 for(let attempt=0;attempt<8;attempt++){
   if(Math.hypot(p.x-x,p.y-y)<=16)return;
   const dx=x-p.x,dy=y-p.y;
   const horizontal=Math.abs(dx)>=Math.abs(dy),delta=horizontal?dx:dy;
   const key=horizontal?(delta>0?'ArrowRight':'ArrowLeft'):(delta>0?'ArrowDown':'ArrowUp');
   await page.keyboard.down(key);
   try{await page.waitForTimeout(Math.max(70,Math.min(220,Math.round(Math.abs(delta)*8))));}
   finally{await page.keyboard.up(key);}
   await page.waitForTimeout(450);
   p=await position();
 }
 expect(Math.hypot(p.x-x,p.y-y),'Could not align in '+p.scene+': actual '+p.x+','+p.y+'; target '+x+','+y).toBeLessThanOrEqual(16);
}
test('keyboard journey through all six chapters and poem rewards',async({page},testInfo)=>{
 test.setTimeout(480000);
 await page.goto('/');await page.getByRole('button',{name:'Begin the journey'}).click();
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 const close=async()=>{await button('Continue exploring').click();};
 const poemResponse=await page.request.get('/memories/poem.json');
 const poem=poemResponse.ok()&&poemResponse.headers()['content-type']?.includes('json')?await poemResponse.json():null;
 const manifestResponse=await page.request.get('/memories/manifest.json');
 const manifest=manifestResponse.ok()&&manifestResponse.headers()['content-type']?.includes('json')?await manifestResponse.json():null;
 const chapterFor:Record<string,string>={chapter:'jungle',waterReward:'water',rainReward:'rain',festivalReward:'festival',coastReward:'coast',grandmaReward:'grandma'};
 const expectPoem=async(chapter:string)=>{
   await expect(page.getByRole('heading',{name:poem?.title||"Where I'm From",exact:true})).toBeVisible();
   if(poem)await expect(page.locator('.poem-verse')).toHaveText(chapter==='grandma'?poem.full:poem.excerpts[chapter]);
 };
 const reward=async()=>{
   const scene=(await page.locator('canvas').getAttribute('data-scene'))!;
   const chapter=chapterFor[scene];
   await expectPoem(chapter);
   await page.screenshot({path:testInfo.outputPath('poem-'+scene+'.png')});
   await page.getByRole('button',{name:'Continue to family memories'}).click();
   await expect(page.getByRole('heading',{name:'A little piece of home'})).toBeVisible();
   if(manifest){
     const list=manifest[chapter],gallery=page.locator('.memory-gallery');
     for(let i=0;i<list.length;i++){
       const item=list[i];
       await expect(gallery.locator('.memory-count')).toHaveText('Memory '+(i+1)+' of '+list.length);
       await expect(gallery.locator('.memory-caption')).toHaveText(item.caption);
       if(item.type==='photo'){
         const img=gallery.locator('img');
         await expect(img).toHaveAttribute('src',item.src);
         await expect.poll(()=>img.evaluate((e:HTMLImageElement)=>e.naturalWidth),{timeout:15000}).toBeGreaterThan(0);
       }else{
         const video=gallery.locator('video');await expect(video).toHaveAttribute('src',item.src);
         expect(await video.evaluate((e:HTMLVideoElement)=>e.canPlayType('video/mp4; codecs="avc1.42E01E, mp4a.40.2"')), 'Chrome must support H.264/AAC').not.toBe('');
         await video.evaluate(async(e:HTMLVideoElement)=>{e.muted=true;try{await e.play();}catch(error){throw Error(e.currentSrc+' media error '+e.error?.code+': '+String(error));}});
         await expect.poll(()=>video.evaluate((e:HTMLVideoElement)=>e.currentTime),{timeout:20000}).toBeGreaterThan(.15);
         expect(await video.evaluate((e:HTMLVideoElement)=>e.videoWidth)).toBeGreaterThan(0);
         await video.evaluate((e:HTMLVideoElement)=>e.pause());
       }
       if(i+1<list.length)await gallery.getByRole('button',{name:'Next memory'}).click();
     }
     await expect(gallery.getByRole('button',{name:'Next memory'})).toBeDisabled();
   }
   await page.getByRole('button',{name:scene==='grandmaReward'?'Open the final page':'Continue by canoe'}).click();
 };
 await walk(page,'x',165);await walk(page,'y',75);await page.keyboard.press('e');
 await button('SUN').click();await expect(page.getByText('Try again:',{exact:false}).or(page.getByText('Try again.',{exact:false}))).toBeVisible();
 for(const n of ['LEAF','SKY','SUN','SKY','SUN','LEAF','SKY','SUN','SKY','LEAF'])await button(n).click();
 await expect(page.getByText('The bird song is complete!',{exact:false})).toBeVisible();
 await walk(page,'y',176);await walk(page,'x',320);await page.keyboard.press('e');
 await expect(page.getByRole('button',{name:'Green pencil'})).toBeEnabled();
 await walk(page,'y',210);await walk(page,'x',270);await page.keyboard.press('e');
 await expect(page.getByRole('heading',{name:'Temple of Sunlight'})).toBeVisible();
 await page.screenshot({path:testInfo.outputPath('sunlight.png')});
 for(let i=1;i<=3;i++)await page.getByRole('button',{name:'Mirror '+i}).click();
 await close();await walk(page,'x',535);await walk(page,'y',246);await page.keyboard.press('c');
 await expect(page.getByText('The colors return!',{exact:false})).toBeVisible();
 await walk(page,'x',610);await page.keyboard.press('e');
 await expect(page.getByRole('heading',{name:'The Living Bridge'})).toBeVisible();
 for(const n of ['Medium vine','Long vine','Short vine'])await button(n).click();await close();
 await walk(page,'x',705);await walk(page,'y',320);await walk(page,'x',880);await page.keyboard.press('e');
 await reward();await expect(page.locator('canvas')).toHaveAttribute('data-scene','river');
 await page.reload();await page.getByRole('button',{name:'Continue journey'}).click();await expect(page.locator('canvas')).toHaveAttribute('data-scene','river');
 await walk(page,'x',440);await page.keyboard.press('e');await expect(page.locator('canvas')).toHaveAttribute('data-scene','water');
 await walk(page,'x',105);await walk(page,'y',85);await alignWater(page,105,85);await page.keyboard.press('e');await expect(page.getByText('Pearls 1/3',{exact:true})).toBeVisible();
 // Swim below the ceiling rock before crossing toward the blue pencil.
 await walk(page,'y',105);await walk(page,'x',215);await walk(page,'y',85);await alignWater(page,215,85);await page.keyboard.press('e');await expect(page.getByRole('button',{name:'Blue pencil'})).toBeEnabled();
 await walk(page,'y',92);await walk(page,'x',415);await walk(page,'y',160);await alignWater(page,415,160);await page.keyboard.press('c');await expect(page.getByText('The blue color returns!',{exact:false})).toBeVisible();
 await walk(page,'y',250);await walk(page,'x',320);await alignWater(page,320,250);await page.keyboard.press('e');
 await expect(page.getByRole('heading',{name:'Pearl of Flow'})).toBeVisible();await button('Turn sluice 1').click();await button('Turn sluice 2').click();await button('Turn sluice 2').click();await close();
 await walk(page,'x',415);await walk(page,'y',160);await walk(page,'x',675);await walk(page,'y',160);await alignWater(page,675,160);await page.keyboard.press('e');await expect(page.locator('.dialogue')).toContainText('Three shell carvings');await walk(page,'y',116);await walk(page,'x',795);await alignWater(page,795,116);await page.keyboard.press('e');
 await expect(page.getByRole('heading',{name:'Pearl of Harmony'})).toBeVisible();await button('Tune shell 1').click();await button('Tune shell 1').click();await button('Tune shell 3').click();await close();
 await expect(page.getByText('Pearls 3/3',{exact:true})).toBeVisible();
 await walk(page,'x',910);await walk(page,'y',155);await alignWater(page,910,155);await page.keyboard.press('e');await reward();
 await expect(page.getByText('YOUR TRAVEL JOURNAL · 2 / 6')).toBeVisible();
 await page.getByRole('button',{name:'Read jungle memory'}).click();await expectPoem('jungle');await page.getByRole('button',{name:'Continue to family memories'}).click();if(manifest){await expect(page.locator('.memory-count')).toHaveText('Memory 1 of '+manifest.jungle.length);await expect(page.locator('.memory-caption')).toHaveText(manifest.jungle[0].caption);}await button('Return to journal').click();
 await walk(page,'x',905);await page.keyboard.press('e');await expect(page.locator('canvas')).toHaveAttribute('data-scene','rain');
 await walk(page,'x',135);await page.keyboard.press('e');await expect(page.getByText('The gardener smiles',{exact:false})).toBeVisible();
 await walk(page,'x',300);await walk(page,'y',340);await expect(page.getByRole('button',{name:'Listen to the frog · E'})).toBeVisible();await page.keyboard.press('e');await expect(page.locator('.dialogue')).toContainText('little frog calls');await page.keyboard.press('e');await walk(page,'y',210);await walk(page,'x',290);await page.keyboard.press('e');await expect(page.getByRole('heading',{name:'The thirsty garden'})).toBeVisible();await page.screenshot({path:testInfo.outputPath('irrigation.png')});
 for(let i=1;i<=3;i++)for(let j=0;j<3;j++)await button('Turn joint '+i).click();await close();
 await walk(page,'x',477);await walk(page,'y',157);await page.keyboard.press('e');await expect(page.getByRole('heading',{name:'Every seed has a home'})).toBeVisible();
 for(const [i,n] of ['Sunflower','Fern','Water lily'].entries())await page.locator('.later-choice').nth(i).getByRole('button',{name:n,exact:true}).click();await close();
 await walk(page,'y',210);await walk(page,'x',740);await page.keyboard.press('e');await reward();await expect(page.getByText('YOUR TRAVEL JOURNAL · 3 / 6')).toBeVisible();
 await walk(page,'x',905);await page.keyboard.press('e');await expect(page.locator('canvas')).toHaveAttribute('data-scene','festival');
 await walk(page,'x',140);await page.keyboard.press('e');
 await walk(page,'x',315);await page.keyboard.press('e');await expect(page.getByRole('heading',{name:'Flavors of Bolivia'})).toBeVisible();
 for(const [i,n] of ['Salteña','Salteña','Patasca','Patasca'].entries())await page.locator('.later-choice').nth(i).getByRole('button',{name:n,exact:true}).click();await close();
 await walk(page,'x',370);await walk(page,'y',285);await page.keyboard.press('e');await expect(page.locator('.dialogue')).toContainText('quiet corner');await walk(page,'x',510);await walk(page,'y',300);await page.keyboard.press('e');await expect(page.locator('.dialogue')).toContainText('sit beside the elder');await walk(page,'x',570);await walk(page,'y',155);await page.keyboard.press('e');await expect(page.locator('.dialogue')).toContainText('new here');await walk(page,'y',210);await walk(page,'x',505);await page.keyboard.press('e');await expect(page.getByRole('heading',{name:'A place for everyone'})).toBeVisible();
 for(const [i,n] of ['Elder','Child','Cook','Traveler'].entries())await page.locator('.later-choice').nth(i).getByRole('button',{name:n,exact:true}).click();await close();
 await page.screenshot({path:testInfo.outputPath('festival-ready.png')});
 await walk(page,'x',740);await page.keyboard.press('e');await reward();await expect(page.getByText('YOUR TRAVEL JOURNAL · 4 / 6')).toBeVisible();await walk(page,'x',905);await page.keyboard.press('e');await expect(page.locator('canvas')).toHaveAttribute('data-scene','coast');
 await walk(page,'x',135);await walk(page,'y',100);await expect(page.getByRole('button',{name:'Explore the castle · E'})).toBeVisible();await page.keyboard.press('e');await expect(page.locator('.dialogue')).toContainText('Castelo das Nações');
 await walk(page,'x',295);await expect(page.getByRole('button',{name:'Ride the Ferris wheel · E'})).toBeVisible();await page.keyboard.press('e');await expect(page.getByRole('heading',{name:'Roda-Gigante'})).toBeVisible();await page.screenshot({path:testInfo.outputPath('wheel.png')});await button('Return to the park').click();
 await walk(page,'y',210);await walk(page,'x',435);await page.keyboard.press('e');await expect(page.getByRole('heading',{name:'The pirate crossing'})).toBeVisible();
 for(const [i,n] of [3,1,2].entries())await button('Gap '+(i+1)+' plank '+n).click();await close();
 await walk(page,'x',625);await walk(page,'y',110);await expect(page.getByRole('button',{name:'Visit the turtle exhibit · E'})).toBeVisible();await page.keyboard.press('e');await expect(page.locator('.dialogue')).toContainText('Projeto Tamar');await walk(page,'y',210);
 await walk(page,'x',825);await page.keyboard.press('e');await expect(page.getByRole('heading',{name:'A safe path to the sea'})).toBeVisible();await page.screenshot({path:testInfo.outputPath('beach.png')});
 for(let i=1;i<=3;i++)await page.getByRole('button',{name:'Lantern '+i+': beach lit'}).click();
 for(let i=1;i<=2;i++)await page.getByRole('button',{name:'Litter '+i+': clear'}).click();await close();
 await walk(page,'x',1040);await page.keyboard.press('e');await expect(page.locator('canvas')).toHaveAttribute('data-scene','ocean');
 await walk(page,'x',175);await walk(page,'y',230);await walk(page,'x',400);await alignWater(page,400,230);await page.keyboard.press('e');await expect(page.locator('.dialogue')).toContainText('sea turtle swims onward');
 await walk(page,'x',510);await walk(page,'y',100);await walk(page,'x',910);await alignWater(page,910,100);await page.keyboard.press('e');await reward();await expect(page.getByText('YOUR TRAVEL JOURNAL · 5 / 6')).toBeVisible();await walk(page,'x',905);await page.keyboard.press('e');await expect(page.locator('canvas')).toHaveAttribute('data-scene','grandma');
 await walk(page,'x',116);await walk(page,'y',96);await page.keyboard.press('e');await expect(page.locator('.dialogue')).toContainText('palm in the yard');
 await walk(page,'y',208);await walk(page,'x',526);await walk(page,'y',121);await page.keyboard.press('e');await expect(page.locator('.dialogue')).toContainText('Pictures from many years');await page.screenshot({path:testInfo.outputPath('grandma-pictures.png')});
 await walk(page,'y',210);await walk(page,'x',660);await walk(page,'y',255);await page.keyboard.press('e');await expect(page.locator('.assembled-pages>div')).toHaveCount(6);await reward();
 await expect(page.getByText('YOUR TRAVEL JOURNAL · 6 / 6')).toBeVisible();await expect(page.getByRole('heading',{name:'Happy birthday, Clarita!'})).toBeVisible();await page.screenshot({path:testInfo.outputPath('birthday-finale.png')});
 if(manifest){await button('Open the complete family album').click();await expect(page.locator('.memory-count')).toHaveText('Memory 1 of 30');await page.locator('.memory-index').getByRole('button',{name:'Memory 30:',exact:false}).click();await expect(page.locator('.memory-gallery video')).toHaveAttribute('src','memories/grandma/v04.mp4');await button('Close family album').click();}
 await button('Read the complete poem again').click();await expectPoem('grandma');await expect(page.locator('.assembled-pages>div')).toHaveCount(6);await page.getByRole('button',{name:'Continue to family memories'}).click();await button('Return to journal').click();await expect(page.getByRole('heading',{name:'Happy birthday, Clarita!'})).toBeVisible();
 await page.getByRole('button',{name:'Return to title'}).click();await page.getByText('Revisit completed chapters').click();await page.getByRole('button',{name:'The Singing Jungle',exact:true}).click();await expect(page.locator('canvas')).toHaveAttribute('data-scene','jungle');await expect(page.getByText('Chapter replay · main progress protected')).toBeVisible();await page.getByRole('button',{name:'Exit chapter replay'}).click();await page.getByRole('button',{name:'Continue journey'}).click();await expect(page.getByRole('heading',{name:'Happy birthday, Clarita!'})).toBeVisible();
});
test('mobile viewport and touch cancellation',async({browser},testInfo)=>{
 const context=await browser.newContext({baseURL:'http://127.0.0.1:4173',viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const page=await context.newPage();await page.goto('/');
 await page.getByRole('button',{name:'Begin the journey'}).tap();
 const b=page.getByRole('button',{name:'ArrowRight',exact:true});
 await b.scrollIntoViewIfNeeded();const box=await b.boundingBox();expect(box).not.toBeNull();expect(box!.y).toBeGreaterThanOrEqual(0);expect(box!.y+box!.height).toBeLessThanOrEqual(844);
 const session=await context.newCDPSession(page);
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box!.x+box!.width/2,y:box!.y+box!.height/2,id:0}]});
 await expect.poll(async()=>Number(await page.locator('canvas').getAttribute('data-x'))).toBeGreaterThan(50);
 await session.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});await page.waitForTimeout(250);
 const x=await page.locator('canvas').getAttribute('data-x');await page.waitForTimeout(250);
 expect(await page.locator('canvas').getAttribute('data-x')).toBe(x);
 await page.screenshot({path:testInfo.outputPath('mobile-jungle.png')});await context.close();
});

// Generated silent PCM fixture exercises recorded-audio playback without third-party assets.
test('local soundtrack selection starts playback and can mute',async({page})=>{
 await page.goto('/');await page.getByText('Soundtrack recordings & credits').click();
 const wav=Buffer.alloc(44+16000);wav.write('RIFF',0);wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(8000,24);wav.writeUInt32LE(16000,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(16000,40);
 await page.getByLabel('Select Andean recording').setInputFiles({name:'local-test.wav',mimeType:'audio/wav',buffer:wav});
 await page.getByRole('button',{name:'Enable sound'}).click();
 await expect(page.getByRole('status')).toHaveText('Playing: Flute of the Andean Wind');
 await page.getByRole('button',{name:'Sound on'}).click();await expect(page.getByRole('status')).toHaveText('Sound off');
});

test('progress survives reload; pause, settings and corrupted backup recover safely',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Begin the journey'}).click();await walk(page,'x',80);
 await page.getByRole('button',{name:'Pause',exact:true}).click();await expect(page.getByRole('heading',{name:'Journey paused'})).toBeVisible();await page.getByRole('button',{name:'Save and return to title'}).click();
 await page.reload();await page.getByRole('button',{name:'Continue journey'}).click();expect(Number(await page.locator('canvas').getAttribute('data-x'))).toBeGreaterThan(65);
 await page.getByRole('button',{name:'Return to title'}).click();await page.getByText('Display & sound settings').click();await page.getByLabel('Reduce decorative motion').check();await page.reload();await page.getByText('Display & sound settings').click();await expect(page.getByLabel('Reduce decorative motion')).toBeChecked();
 await page.getByLabel('Import journey backup').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"version":999}')});await expect(page.getByText('Invalid or unsupported save')).toBeVisible();await expect(page.getByRole('button',{name:'Continue journey'})).toBeVisible();
});
