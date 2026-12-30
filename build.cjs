// Node 18+，不需要安装依赖。构建时把本地源码完整内嵌进单个HTML。
const fs=require('node:fs'),path=require('node:path');
const root=__dirname,read=n=>fs.readFileSync(path.join(root,'src',n),'utf8');
let html=read('template.html');
for(const [slot,file] of [['CSS','style.css'],['DATA','recipes.js'],['ART','art.js'],['APP','app.js']])html=html.replace('/*__'+slot+'__*/',()=>read(file));
fs.writeFileSync(path.join(root,'莹宝的小饭馆.html'),html,'utf8');
fs.writeFileSync(path.join(root,'index.html'),html,'utf8');
console.log('已生成：莹宝的小饭馆.html ('+Buffer.byteLength(html)+' bytes)');
