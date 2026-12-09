import {test,expect,type Page} from '@playwright/test';
async function walk(page:Page,axis:'x'|'y',target:number){
 const canvas=page.locator('canvas');
 const get=async()=>Number(await canvas.getAttribute('data-'+axis));
 let current=await get();
 if(Math.abs(current-target)<12)return;
 const key=axis==='x'?(current<target?'ArrowRight':'ArrowLeft'):(current<target?'ArrowDown':'ArrowUp');
 const sign=current<target?1:-1;
 await page.keyboard.down(key);
 try{await expect.poll(async()=>sign*((await get())-target),{timeout:18000,intervals:[80]}).toBeGreaterThanOrEqual(-8);}
 finally{await page.keyboard.up(key);}
}
test('keyboard journey from title to jungle journal and water',async({page},testInfo)=>{
 await page.goto('/');await expect(page.getByRole('heading',{name:'Clarita',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Begin the journey'}).click();
 await page.screenshot({path:testInfo.outputPath('jungle-start.png')});
 await walk(page,'x',165);await walk(page,'y',75);await page.keyboard.press('e');
 await expect(page.getByText('Listen: LEAF • SKY • SUN.')).toBeVisible();
 await page.getByRole('button',{name:'SUN',exact:true}).click();await expect(page.getByText('Try again:',{exact:false})).toBeVisible();
 for(const n of ['LEAF','SKY','SUN'])await page.getByRole('button',{name:n,exact:true}).click();
 await expect(page.getByText('The bird song is complete!',{exact:false})).toBeVisible();
 await walk(page,'y',176);await walk(page,'x',320);await page.keyboard.press('e');
 await expect(page.getByRole('button',{name:'Green pencil'})).toBeEnabled();
 await walk(page,'x',535);await walk(page,'y',246);
 await page.screenshot({path:testInfo.outputPath('faded-grove.png')});
 await page.keyboard.press('c');await expect(page.getByText('The colors return!',{exact:false})).toBeVisible();
 await page.screenshot({path:testInfo.outputPath('restored-grove.png')});
 await walk(page,'x',705);await walk(page,'y',320);await walk(page,'x',880);await page.keyboard.press('e');
 await expect(page.getByRole('heading',{name:'The Singing Jungle is alive again!'})).toBeVisible();
 await page.screenshot({path:testInfo.outputPath('chapter-journal.png')});
 await page.getByRole('button',{name:'Continue by canoe'}).click();
 await expect(page.locator('canvas')).toHaveAttribute('data-scene','river');
 await page.screenshot({path:testInfo.outputPath('river-canoe.png')});
 await walk(page,'x',440);await page.keyboard.press('e');
 await expect(page.locator('canvas')).toHaveAttribute('data-scene','water');
 await page.screenshot({path:testInfo.outputPath('underwater-idle.png')});
 await walk(page,'x',105);await walk(page,'y',85);await expect(page.getByText('A pearl of wonder!',{exact:false})).toBeVisible();
 await walk(page,'x',215);await page.keyboard.press('e');await expect(page.getByRole('button',{name:'Blue pencil'})).toBeEnabled();
 await walk(page,'x',415);await walk(page,'y',160);await page.keyboard.press('c');
 await expect(page.getByText('The blue color returns!',{exact:false})).toBeVisible();
 await page.screenshot({path:testInfo.outputPath('underwater-restored.png')});
 await walk(page,'y',250);await walk(page,'x',320);await expect(page.getByText('Pearls 2/3')).toBeVisible();
 await walk(page,'x',300);await walk(page,'y',290);await page.keyboard.press('e');await expect(page.getByText('A secret river shell!',{exact:false})).toBeVisible();
 await walk(page,'x',415);await walk(page,'y',160);await walk(page,'x',675);await walk(page,'y',116);await walk(page,'x',795);
 await expect(page.getByText('Pearls 3/3')).toBeVisible();
 await walk(page,'x',910);await walk(page,'y',155);await page.keyboard.press('e');
 await expect(page.locator('canvas')).toHaveAttribute('data-scene','river');
 await expect(page.getByText('YOUR TRAVEL JOURNAL · 2 / 6')).toBeVisible();
 await walk(page,'x',905);await page.keyboard.press('e');
 await expect(page.getByText('Two chapters complete.',{exact:false})).toBeVisible();
});
test('mobile viewport and touch cancellation',async({browser},testInfo)=>{
 const context=await browser.newContext({baseURL:'http://127.0.0.1:4173',viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const page=await context.newPage();await page.goto('/');
 await page.getByRole('button',{name:'Begin the journey'}).tap();
 const b=page.getByRole('button',{name:'ArrowRight',exact:true});
 const box=await b.boundingBox();expect(box).not.toBeNull();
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
