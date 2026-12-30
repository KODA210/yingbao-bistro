// 独立的干净预览；不修改用户浏览器记录，顺便验证静态网站HTTP入口。
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');
(async()=>{
 const browser=await chromium.launch({executablePath:'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',headless:true});
 const context=await browser.newContext({viewport:{width:390,height:844},locale:'zh-CN'}),p=await context.newPage();await context.setOffline(true);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await p.goto(pathToFileURL(process.env.BISTRO_ENTRY||path.join(root,'莹宝的小饭馆.html')).href);await p.waitForSelector('.dish-card');await p.locator('.host').evaluate(img=>img.decode());await p.waitForTimeout(300);
 const out=path.join(root,'test-results');
 await p.screenshot({path:path.join(out,'预览-手机首页.png')});
 await p.locator('[data-action="want"][data-id="peeled-eggs"]').click();await p.locator('[data-action="want"][data-id="peppers"]').click();
 await p.evaluate(()=>{document.querySelector('#toast').hidden=true});
 await p.locator('.bottom-nav a[href="#menu"]').click();await p.waitForSelector('.menu-row');await p.waitForTimeout(300);await p.screenshot({path:path.join(out,'预览-今日菜单.png')});
 await p.locator('.tabs [data-tab="shopping"]').click();await p.waitForTimeout(300);await p.screenshot({path:path.join(out,'预览-购物清单.png')});
 await p.locator('.bottom-nav a[href="#fridge"]').click();await p.waitForSelector('#fridge-input');await p.locator('#fridge-input').fill('我有黄瓜和虾滑');await p.locator('#fridge-form button').click();await p.evaluate(()=>{document.querySelector('#toast').hidden=true});await p.waitForTimeout(300);await p.screenshot({path:path.join(out,'预览-冰箱搜索.png'),fullPage:true});
 await p.evaluate(()=>{location.hash='recipe/peeled-eggs'});await p.waitForSelector('.recipe-header');await p.waitForTimeout(300);await p.screenshot({path:path.join(out,'预览-菜谱详情.png')});
 await p.setViewportSize({width:1440,height:1000});await p.evaluate(()=>{location.hash='home'});await p.waitForSelector('.dish-card');await p.waitForTimeout(300);await p.screenshot({path:path.join(out,'预览-桌面首页.png')});
 // 验证与部署相同的HTTP静态入口，不调用第三方网络。
 const html=fs.readFileSync(path.join(root,'index.html'));
 const server=http.createServer((req,res)=>{res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(html)});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 try{await context.setOffline(false);const url='http://127.0.0.1:'+server.address().port+'/';await p.goto(url);await p.waitForSelector('.dish-card');assert.equal(await p.locator('.dish-card').count(),11);await p.locator('[data-action="want"][data-id="peeled-eggs"]').click();await p.reload();assert.match(await p.locator('.badge').innerText(),/1/);await p.locator('.bottom-nav a[href="#fridge"]').click();await p.waitForSelector('#xcf-input');await p.locator('#xcf-input').fill('黄瓜 虾滑');assert.equal(new URL(await p.locator('#xcf-link').getAttribute('href')).searchParams.get('keyword'),'黄瓜 虾滑');assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'entry-check.json'),JSON.stringify({fileEntry:process.env.BISTRO_ENTRY||path.join(root,'莹宝的小饭馆.html'),websiteEntry:'index.html / HTTP静态入口',checks:['11道菜加载','点菜并刷新恢复','下厨房食材URL','无console或脚本错误'],errors,passed:true},null,2));console.log('file://预览与HTTP网站入口 PASS')}
 finally{await new Promise(r=>server.close(r));await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
