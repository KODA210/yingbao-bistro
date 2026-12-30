/* 端到端验收：实际从 file:// 单HTML入口打开；无开发服务器。 */
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),entry=process.env.BISTRO_ENTRY||path.join(root,'莹宝的小饭馆.html');
const out=path.join(root,'test-results');fs.mkdirSync(out,{recursive:true});
const browsers=[['Edge','C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'],['Chrome','C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe']];
const report={entry,started:new Date().toISOString(),browsers:[],limitations:['桌面浏览器模拟手机尺寸，尚未经真实手机触摸、Safari、微信内置浏览器验证','菜谱未逐道实烹，时间随设备和食材厚度变化；熟透判断优先于计时']};
async function run(name,executablePath){
 const result={name,checks:[],consoleErrors:[],pageErrors:[],externalRequests:[],clipboard:''};report.browsers.push(result);
 const browser=await chromium.launch({executablePath,headless:true,args:['--disable-background-networking','--no-first-run']});
 const context=await browser.newContext({viewport:{width:390,height:844},locale:'zh-CN',permissions:['clipboard-read','clipboard-write']});
 await context.setOffline(true);
 const page=await context.newPage();
 page.on('pageerror',e=>result.pageErrors.push(e.message));page.on('console',m=>{if(m.type()==='error')result.consoleErrors.push(m.text())});page.on('request',r=>{if(/^https?:/.test(r.url()))result.externalRequests.push(r.url())});
 const check=async(label,fn)=>{await fn();result.checks.push(label);console.log(name+' PASS '+label)};
 const click=async(sel)=>{await page.locator(sel).click();if(sel.includes('#confirm-dialog'))await page.waitForTimeout(90)};
 const href=async(hash)=>{await page.evaluate(h=>{location.hash=h},hash);await page.waitForFunction(h=>location.hash===h,hash);await page.waitForTimeout(90)};
 const count=async(sel,n)=>assert.equal(await page.locator(sel).count(),n);
 try{
 await page.goto(pathToFileURL(entry).href);await page.waitForSelector('.dish-card');await click('[data-list=try]');
 await check('离线单文件首页与28道菜',async()=>{await count('.dish-card',28);assert.ok(await page.locator('.host').evaluate(async img=>{await img.decode();return img.naturalWidth>0}));assert.equal(await page.locator('.card-art').count(),0);assert.match(await page.title(),/莹宝/);assert.equal(await page.evaluate(()=>navigator.onLine),false)});
 await check('全部分类与搜索、无结果重置',async()=>{
  for(const [cat,n] of [['肉类',5],['海鲜',5],['蔬菜',4],['汤羹',4],['主食',4],['蛋豆',6]]){await click(`[data-category="${cat}"]`);await count('.dish-card',n)}
  await click('[data-category="全部"]');await page.locator('#search').fill('黄瓜');await count('.dish-card',1);assert.match(await page.locator('.card-title').innerText(),/黄瓜虾滑/);
  await page.locator('#search').fill('不存在的食材');await count('.dish-card',0);await click('.search-empty a');await count('.dish-card',28);
  await page.locator('#search').fill('鲜香菇');assert.equal(await page.locator('.dish-card').count(),4);await click('[data-action="clear-search"]');await count('.dish-card',28)
 });
 await check('详情、返回、份数换算与边界',async()=>{
  await click('a.card-title[href="#recipe/tomato-eggs"]');await page.waitForSelector('.recipe-header');assert.match(await page.locator('h1').innerText(),/番茄炒蛋/);
  assert.match(await page.locator('.ingredient-list').first().innerText(),/300 克/);
  await click('[data-scope="detail"][data-delta="1"]');assert.match(await page.locator('.ingredient-list').first().innerText(),/450 克/);assert.match(await page.locator('.ingredient-list').first().innerText(),/4.5 个/);
  await click('[data-scope="detail"][data-delta="-1"]');await click('[data-scope="detail"][data-delta="-1"]');assert.equal(await page.locator('[data-scope="detail"][data-delta="-1"]').isDisabled(),true);
  for(let i=0;i<7;i++)await click('[data-scope="detail"][data-delta="1"]');assert.equal(await page.locator('[data-scope="detail"][data-delta="1"]').isDisabled(),true);
  for(let i=0;i<6;i++)await click('[data-scope="detail"][data-delta="-1"]');await click('[data-action="add-detail"]');
  await click('[data-action="back"]');await page.waitForSelector('.dish-card');await count('.dish-card',28)
 });
 await check('加入、撤销、重复菜品、删除和恢复',async()=>{
  await click('[data-action="want"][data-id="cucumber-shrimp"]');await click('#toast [data-action="undo"]');assert.equal(await page.locator('[data-action="want"][data-id="cucumber-shrimp"]').innerText(),'+ 想吃');
  await click('[data-action="want"][data-id="cucumber-shrimp"]');await click('[data-action="want"][data-id="tomato-tofu-soup"]');
  await click('[data-action="want"][data-id="tomato-eggs"]');await page.waitForSelector('.menu-row');await count('.menu-row',3);
  await click('[data-action="remove"][data-id="cucumber-shrimp"]');await count('.menu-row',2);await click('#toast [data-action="undo"]');await count('.menu-row',3);
  await click('[data-scope="menu"][data-id="tomato-eggs"][data-delta="1"]');assert.match(await page.locator('.menu-row').filter({hasText:'番茄炒蛋'}).innerText(),/3人份/)
 });
 await check('购物清单合并、勾选、份数改变重置受影响项目',async()=>{
  await click('.tabs [data-tab="shopping"]');const tomato=page.locator('.shopping-item').filter({has:page.locator('.shop-name',{hasText:/^番茄$/})});await count('.shopping-item',11);
  assert.match(await tomato.innerText(),/700 克/);await tomato.locator('input').check();assert.equal(await tomato.locator('input').isChecked(),true);
  await page.reload();await click('.tabs [data-tab="shopping"]');assert.equal(await tomato.locator('input').isChecked(),true);
  await click('.tabs [data-tab="dishes"]');await click('[data-scope="menu"][data-id="tomato-eggs"][data-delta="1"]');await click('.tabs [data-tab="shopping"]');assert.match(await tomato.innerText(),/850 克/);assert.equal(await tomato.locator('input').isChecked(),false);
  await click('[data-action="check-all"]');assert.equal(await page.locator('.shopping-item input:not(:checked)').count(),0);
  await click('[data-action="reset-checks"]');await click('#confirm-dialog [value="cancel"]');assert.equal(await page.locator('.shopping-item input:not(:checked)').count(),0);
  await click('[data-action="reset-checks"]');await click('#confirm-dialog [value="confirm"]');assert.equal(await page.locator('.shopping-item input:checked').count(),0)
 });
 await check('复制清单与不支持剪贴板时的手动复制后备',async()=>{
  await click('[data-action="copy"]');await page.waitForTimeout(250);
  if(await page.locator('#copy-dialog').isVisible()){result.clipboard='浏览器限制自动复制，后备文本可选中';assert.match(await page.locator('#copy-text').inputValue(),/番茄 850克/);await click('#copy-dialog button')}
  else{const text=await page.evaluate(()=>navigator.clipboard.readText());assert.match(text,/番茄 850克/);assert.match(text,/黄瓜虾滑/);result.clipboard='真实系统剪贴板读回核对成功'}
  await page.evaluate(()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.reject(new Error('test-denied'))}});window.originalExecCommand=document.execCommand;document.execCommand=()=>false});
  await click('[data-action="copy"]');await page.waitForSelector('#copy-dialog[open]');assert.match(await page.locator('#copy-text').inputValue(),/番茄 850克/);await click('#copy-dialog button');await page.reload()
 });
 await check('收藏增删、清空取消、刷新恢复',async()=>{
  await href('#home');await click('[data-list=try]');await click('[data-action="favorite"][data-id="cucumber-shrimp"]');await href('#favorites');await count('.dish-card',1);
  await page.reload();await count('.dish-card',1);await click('[data-action="clear-favorites"]');await click('#confirm-dialog [value="cancel"]');await count('.dish-card',1);
  await click('[data-action="favorite"][data-id="cucumber-shrimp"]');await count('.dish-card',0);
  await href('#home');await click('[data-list=try]');await click('[data-action="favorite"][data-id="cucumber-shrimp"]');await click('[data-action="favorite"][data-id="tomato-eggs"]');await href('#favorites');await click('[data-action="clear-favorites"]');await click('#confirm-dialog [value="confirm"]');await count('.dish-card',0)
 });
 await check('冰箱输入、别名、已有和缺少、移除、清空确认',async()=>{
  await href('#fridge');await click('[data-list=try]');await page.locator('#fridge-input').fill('西红柿、鸡蛋、黄瓜');await click('#fridge-form button');
  const eggs=page.locator('.dish-card').filter({has:page.locator('.card-title',{hasText:'番茄炒蛋'})});assert.match(await eggs.innerText(),/已有 2\/2/);assert.match(await eggs.innerText(),/主食材齐啦/);
  const cucumber=page.locator('.dish-card').filter({has:page.locator('.card-title',{hasText:'黄瓜虾滑'})});assert.match(await cucumber.innerText(),/还缺：虾滑/);
  await click('.ingredient-picker [data-food="虾滑"]');assert.match(await cucumber.innerText(),/已有 2\/2/);
  await page.reload();await click('[data-list=try]');assert.equal(await page.locator('.selected-token').count(),4);await click('.fridge-selected [data-food="虾滑"]');assert.match(await cucumber.innerText(),/还缺：虾滑/);
  await page.locator('#fridge-input').fill('<img src=x onerror=alert(1)>');await click('#fridge-form button');assert.equal(await page.locator('.fridge-selected img').count(),0);
  await click('[data-action="clear-fridge"]');await click('#confirm-dialog [value="cancel"]');assert.ok(await page.locator('.selected-token').count()>0);
  await click('[data-action="clear-fridge"]');await click('#confirm-dialog [value="confirm"]');await count('.selected-token',0)
 });
 await check('今日菜单刷新持久化、更新份数、全部清空确认',async()=>{
  await href('#menu');await count('.menu-row',3);await page.reload();await count('.menu-row',3);assert.match(await page.locator('.menu-row').filter({hasText:'番茄炒蛋'}).innerText(),/4人份/);
  await click('.menu-info a[href="#recipe/tomato-eggs"]');await page.waitForSelector('.recipe-header');assert.match(await page.locator('.stepper output').innerText(),/4人份/);await click('[data-scope="detail"][data-delta="-1"]');await click('[data-action="add-detail"]');await click('[data-action="back"]');await page.waitForSelector('.menu-row');assert.match(await page.locator('.menu-row').filter({hasText:'番茄炒蛋'}).innerText(),/3人份/);
  await click('[data-action="clear-menu"]');await click('#confirm-dialog [value="cancel"]');await count('.menu-row',3);
  await click('[data-action="clear-menu"]');await click('#confirm-dialog [value="confirm"]');await count('.menu-row',0)
 });
 await check('自然语言食材、下厨房参数、新页跳转与离线拦截',async()=>{
  await href('#fridge');await click('[data-list=try]');await page.locator('#fridge-input').fill('我有黄瓜和虾滑，还有两个鸡蛋');await click('#fridge-form button');assert.equal(await page.locator('.selected-token').count(),3);
  await page.locator('#xcf-input').fill('我有黄瓜和虾滑');const link=page.locator('#xcf-link');const url=new URL(await link.getAttribute('href'));assert.equal(url.hostname,'www.xiachufang.com');assert.equal(url.searchParams.get('keyword'),'黄瓜 虾滑');assert.equal(await link.getAttribute('target'),'_blank');assert.match(await link.getAttribute('rel'),/noreferrer/);
  await click('#xcf-link');assert.match(await page.locator('#toast').innerText(),/当前离线/);assert.equal(context.pages().length,1);
  await page.locator('#xcf-input').fill('');await click('#xcf-link');assert.match(await page.locator('#toast').innerText(),/先填/);
  await page.locator('#xcf-input').fill('黄瓜 虾滑');await page.evaluate(()=>Object.defineProperty(navigator,'onLine',{value:true,configurable:true}));
  await context.route('https://www.xiachufang.com/**',r=>r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>外部链接导航测试</title><p>本页仅用于离线拦截测试</p>'}));
  const popupPromise=page.waitForEvent('popup');await click('#xcf-link');const popup=await popupPromise;await popup.waitForLoadState();assert.equal(new URL(popup.url()).searchParams.get('keyword'),'黄瓜 虾滑');await popup.close();await context.unroute('https://www.xiachufang.com/**');await page.reload();
  await click('[data-action="clear-fridge"]');await click('#confirm-dialog [value="confirm"]');result.externalSearch='链接新页导航已用拦截验证；实际下厨房访问触发验证码，搜索结果未验证'
 });
 await check('375/390/430手机与1440桌面宽度，无横向溢出',async()=>{
  await href('#home');await click('[data-list=try]');
  await click('[data-action="want"][data-id="cucumber-shrimp"]');await click('[data-action="want"][data-id="tomato-eggs"]');
  await href('#fridge');await click('.ingredient-picker [data-food="黄瓜"]');await click('.ingredient-picker [data-food="鸡蛋"]');
  for(const w of [375,390,430,1440]){
    await page.setViewportSize({width:w,height:w===1440?1000:844});
    for(const hash of ['#home','#recipe/cucumber-shrimp','#menu','#fridge','#favorites']){
      await href(hash);const dims=await page.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth}));assert.ok(dims.sw<=dims.cw+1,`${hash} @${w} overflow ${dims.sw}/${dims.cw}`);
      if(name==='Edge'&&hash!=='#favorites')await page.screenshot({path:path.join(out,`${name}-${w}-${hash.slice(1).replace('/','-')}.png`),fullPage:hash==='#recipe/cucumber-shrimp'});
    }
    await href('#menu');await click('.tabs [data-tab="shopping"]');assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));if(name==='Edge')await page.screenshot({path:path.join(out,`${name}-${w}-shopping.png`)});
  }
 });
 await check('28道详情可达、内容完整、用量正数，无蒜、离线资源完整',async()=>{
  const data=await page.evaluate(()=>recipes.filter(r=>!r.home).map(r=>({id:r.id,cat:r.cat,ingredients:r.ingredients,steps:r.steps,main:r.main,tip:r.tip,minutes:r.minutes})));assert.equal(data.length,28);assert.equal(new Set(data.map(r=>r.id)).size,28);
  for(const r of data){assert.ok(r.ingredients.every(x=>x.q>0&&x.u&&x.g&&x.n&&!/蒜/.test(x.n)));assert.ok(r.steps.length>=4&&r.tip&&r.minutes>0);assert.ok(r.main.every(n=>r.ingredients.some(x=>x.n===n)));await href('#recipe/'+r.id);await count('.steps li',r.steps.length);assert.ok(await page.locator('.recipe-header h1').isVisible())}
  assert.deepEqual(result.externalRequests,[]);assert.deepEqual(result.consoleErrors,[]);assert.deepEqual(result.pageErrors,[])
 });
 await check('存储被禁用、损坏记录、减少动效和深链异常处理',async()=>{
  const isolated=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});await isolated.setOffline(true);
  const p=await isolated.newPage();await p.addInitScript(()=>{Storage.prototype.setItem=function(){throw new Error('storage denied')}});await p.goto(pathToFileURL(entry).href);await p.waitForSelector('.dish-card');assert.equal(await p.locator('#storage-alert').isVisible(),true);await p.locator('[data-action="want"]').first().click();assert.match(await p.locator('.badge').innerText(),/1/);assert.equal(await p.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),true);await isolated.close();
  await page.evaluate(()=>localStorage.setItem('yingbao-bistro-v1','{broken'));await page.reload();assert.equal(await page.locator('#storage-alert').isVisible(),true);
  await href('#recipe/unknown');assert.match(await page.locator('#main h2').innerText(),/还没上菜单/)
 });
 result.passed=true;
 }catch(e){result.passed=false;result.error=e.stack;await page.screenshot({path:path.join(out,name+'-failure.png'),fullPage:true});throw e}
 finally{result.version=await browser.version();await browser.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2))}
}
(async()=>{for(const [n,p]of browsers)await run(n,p);report.finished=new Date().toISOString();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log('ALL PASSED')})().catch(e=>{console.error(e);process.exitCode=1});
