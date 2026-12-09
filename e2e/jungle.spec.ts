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
 await page.getByRole('button',{name:'Continue to the underwater preview'}).click();
 await expect(page.locator('canvas')).toHaveAttribute('data-scene','water');
 await page.screenshot({path:testInfo.outputPath('underwater-preview.png')});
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
