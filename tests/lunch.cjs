const {chromium}=require('playwright');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const output=path.join(root,'test-results','lunch');
fs.mkdirSync(output,{recursive:true});
const key='yingbao-bistro-v1';
async function verify(channel){
 const browser=await chromium.launch({channel,headless:true});
 try{
 const context=await browser.newContext({viewport:{width:390,height:844},locale:'zh-CN',reducedMotion:'reduce',permissions:['clipboard-read','clipboard-write']});
 if(!process.env.ONLINE)await context.setOffline(true);
 const p=await context.newPage(),errors=[],requests=[];
 p.setDefaultTimeout(3800);
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,150))});
 p.on('pageerror',e=>errors.push(e.stack.slice(0,180)));
 p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
 const loc=s=>p.locator(s),click=s=>loc(s).click(),txt=s=>loc(s).innerText();
 const v=async f=>p.evaluate(f);
 const shot=async n=>{if(channel==='msedge'){await p.evaluate(async()=>{await Promise.all([...document.images].map(i=>i.decode()))});await p.screenshot({path:path.join(output,n+'.png')})}};
 const nav=async h=>{await click('.bottom-nav a[href="#'+h+'"]');await p.waitForFunction(h=>document.body.dataset.view===h,h);await p.waitForTimeout(45)};
 const entry=process.env.ONLINE||pathToFileURL(process.env.ENTRY||path.join(root,'index.html')).href;
 try{
 await p.goto(entry,{waitUntil:'domcontentloaded'});await p.waitForSelector('.family');
 assert.equal(await loc('.family').count(),11);assert.equal(await loc('.card-art img').count(),8);
 const names=await v(()=>homeRecipes.map(r=>r.name));
 assert.equal(new Set(names).size,11);
 await shot('home');console.log(channel,'8个菜照 + 3个纯文字',names.join('/'));
 for(const w of [375,390,430,1440]){
   await p.setViewportSize({width:w,height:850});assert.ok(await v(()=>document.documentElement.scrollWidth<=innerWidth+1));if(w===1440)await shot('desktop')
 }
 await p.setViewportSize({width:390,height:844});
 await click('[data-list=try]');assert.equal(await loc('.dish-card').count(),28);assert.equal(await loc('.card-art').count(),0);
 await click('[data-list=home]');await loc('#search').fill('黄瓜');assert.equal(await loc('.dish-card').count(),2);await click('[data-action=clear-search]');
 await click('[data-action=favorite][data-id=cheese]');await nav('favorites');assert.equal(await loc('.dish-card').count(),1);
 await nav('home');await loc('[data-action=day]').first().click();const first=await v(()=>state.date);
 await click('[data-action=want][data-id=shrimp-veg]');await nav('menu');await p.waitForSelector('.menu-row');assert.equal(await loc('.menu-row').count(),1);
 const baseline=await v(()=>plate(homeRecipes[0]));
 assert.ok(Math.abs(baseline-(300*.34+12*15*.85+300*.41+8*9+30*.6+15+4*3.5+.25*2.96))<.001);
 await click('[data-scope=menu][data-delta="2"]');assert.match(await txt('.menu-row'),/2份/);
 assert.equal(await v(()=>totalFor(activeDay()).known),baseline*2);
 await click('[data-action=rice][data-id=white]');
 await loc('#grams').fill('120');await click('[data-action=copy-order]');
 await p.waitForFunction(async()=> (await navigator.clipboard.readText()).includes("120"));
 await p.waitForFunction(()=>activeDay().grams===120);
 assert.equal(await v(()=>riceKcal(activeDay())),312);
 await shot('menu');await click('[data-tab=shopping]');assert.match(await txt('.shopping-content'),/600 克/);assert.match(await txt('.shopping-content'),/24 个/);
 assert.match(await txt('.shopping-content'),/240 克/);
 await loc('.shopping-item input').first().check();await click('[data-action=copy]');const shop=await v(()=>navigator.clipboard.readText());assert.ok(!shop.split('全馆')[0].includes('蒜'));assert.match(shop,/西兰花/);
 await click('[data-tab=dishes]');await loc('[data-action=day]').nth(1).click();
 const second=await v(()=>state.date);assert.notEqual(first,second);
 assert.equal(await loc('.menu-row').count(),0);
 await nav('home');await click('[data-action=want][data-id=peeled-eggs]');await nav('menu');await p.waitForSelector('.menu-row');
 await click('[data-action=rice][data-id=purple]');assert.equal(await v(()=>riceKcal(activeDay())),435);
 await click('[data-tab=shopping]');assert.match(await txt('.shopping-content'),/去皮黄瓜/);
 await click('[data-tab=week]');await click('[data-action=copy-order]');
 await p.waitForFunction(async()=> (await navigator.clipboard.readText()).includes("【"));const order=await v(()=>navigator.clipboard.readText());assert.ok(order.includes(first)&&order.includes(second));assert.ok(order.indexOf('西兰花')<order.indexOf('黄瓜炒鸡蛋'));assert.ok(order.includes('白米饭')&&order.includes('紫米饭')&&order.includes('2 份')&&order.includes('1 份')&&order.includes('大卡'));
 console.log("两日期复制通过");await shot('week');
 await p.evaluate(()=>{Object.defineProperty(navigator,'share',{value:async x=>{window.sharedText=x.text},configurable:true})});await click('[data-action=share-order]');await p.waitForFunction(()=>!!window.sharedText);assert.equal((await v(()=>window.sharedText)).replaceAll('\r',''),order.replaceAll('\r',''));
 await p.reload();await p.waitForSelector('.menu-row');assert.equal(await v(()=>activeDay().rice),'purple');
 await loc('[data-action=day]').first().click();assert.equal(await v(()=>activeDay().grams),120);
 await click('[data-tab=shopping]');assert.equal(await loc('.shopping-item input:checked').count(),1);
 await click('[data-tab=dishes]');await click('[data-action=settings]');await loc('[name=cheeseShrimp]').fill('300');await click('#estimates .primary');await p.reload();assert.equal(await v(()=>plate(byId('cheese'))),435);
 await nav('home');await click('.card-title[href="#recipe/cheese"]');await p.waitForSelector('.family-detail');await shot('detail');
 await click('[data-scope=detail][data-delta="2"]');assert.match(await txt('.chosen-kcal'),/870/);assert.match(await txt('.ingredient-list'),/600 克/);
 await click('[data-action=add-detail]');await nav('menu');assert.equal(await loc('.menu-row').count(),2);
 await click('[data-action=remove][data-id=cheese]');await click('#toast [data-action=undo]');assert.equal(await loc('.menu-row').count(),2);
 await nav('fridge');await loc('#fridge-input').fill('我有虾仁和西兰花');await click('#fridge-form button');assert.ok(await loc('.family').count()>0);
 await nav('home');
 for(const id of await v(()=>homeRecipes.map(r=>r.id))){
   await click('.card-title[href="#recipe/'+id+'"]');await p.waitForSelector('.family-detail');
   assert.equal(await loc('img.food-picture').count(),(await v(()=>byId(location.hash.split('/')[1]).photo))?1:0);
   assert.doesNotMatch(await txt('.family-detail'),/undefined|NaN/);
   await click('.back-link');await p.waitForSelector('.family');
 }
 await p.evaluate(key=>localStorage.setItem(key,JSON.stringify({version:1,menu:[{id:'tomato-eggs',servings:3}],favorites:['tomato-eggs'],fridge:['番茄'],checked:[]})),key);
 await p.reload();await p.waitForSelector('.family');await nav('menu');assert.match(await txt('.menu-row'),/番茄炒蛋/);assert.match(await txt('.menu-row'),/3人份/);assert.equal(await v(()=>state.fridge[0]),'番茄');assert.equal(await v(()=>state.favorites.length),1);
 await click('[data-tab=week]');assert.match(await txt('.week-list'),/待补/);
 await nav('home');await p.evaluate(()=>{localStorage.removeItem('yingbao-bistro-v1')});await p.reload();await p.waitForSelector('.family');
 assert.deepEqual(errors,[]);if(!process.env.ONLINE)assert.deepEqual(requests,[]);
 console.log(channel,'PASS',errors,requests.length);
 fs.writeFileSync(path.join(output,channel+(process.env.ONLINE?'-public':'')+'.json'),JSON.stringify({browser:browser.version(),names,errors,requests,passed:true},null,2));
 }catch(e){console.error(errors,await p.url(),(await p.locator('body').innerText()).slice(0,285));throw e}
 }finally{await browser.close()}
}
(async()=>{for(const name of ['msedge','chrome'])await verify(name)})().catch(e=>{console.error(e.message.slice(0,320),e.stack.split('\n').filter(x=>x.includes('lunch.cjs')).at(0));process.exitCode=1})
