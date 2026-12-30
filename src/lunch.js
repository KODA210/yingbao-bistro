// 每项用量均按一整盘（默认两人分），能量密度的单位为千卡/100 克或千卡/100 毫升。
const weekdayNames=['日','一','二','三','四','五','六'];
function dateKey(d){
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
function shiftDay(key,n){
  const d=new Date(key+'T12:00:00');
  d.setDate(d.getDate()+n);
  return dateKey(d);
}
function weekday(key){return new Date(key+'T12:00:00').getDay()}
function validDay(key){
  return /^\d{4}-\d\d-\d\d$/.test(key)&&shiftDay(key,0)===key&&[1,2,3,4,5].includes(weekday(key));
}
function lunchDate(){
  const now=dateKey(new Date());
  return validDay(now)?now:shiftDay(now,weekday(now)===6?2:1);
}
function shortDate(key){return Number(key.slice(5,7))+'月'+Number(key.slice(8))+'日 周'+weekdayNames[weekday(key)]}
function weekDays(){
  const monday=shiftDay(state.date,1-weekday(state.date));
  return [0,1,2,3,4].map(n=>shiftDay(monday,n));
}
const mealDefaults=()=>({menu:[],checked:[],people:2,rice:'none',grams:150});
function restoreMeals(s){
  const dates={};
  for(const [date,meal] of Object.entries(s.dates||{})){
    if(!validDay(date)||!Array.isArray(meal?.menu))continue;
    dates[date]={
      menu:meal.menu.filter((m,i,a)=>m&&byId(m.id)&&Number.isInteger(m.servings)&&m.servings>=1&&m.servings<=8&&a.findIndex(x=>x?.id===m.id)===i),
      checked:Array.isArray(meal.checked)?meal.checked.filter(k=>typeof k==='string'):[],
      people: [1,2,3,4,5,6,7,8].includes(meal.people)?meal.people:2,
      rice: ['white','purple'].includes(meal.rice)?meal.rice:'none',
      grams: Number.isInteger(meal.grams)&&meal.grams>=1&&meal.grams<=800?meal.grams:150
    };
  }
  const date=validDay(s.date)?s.date:lunchDate();
  if(!dates[date])dates[date]={...mealDefaults(),menu:s.menu||[],checked:s.checked||[]};
  const estimates={};
  for(const item of estimateFields()){
    const v=s.estimates?.[item.key];
    if(Number.isFinite(v)&&v>=item.min&&v<=item.max)estimates[item.key]=v;
  }
  return {dates,date,estimates};
}
function activeDay(){return state.dates[state.date]}
function syncDay(){activeDay().menu=state.menu;activeDay().checked=state.checked}
function pickDate(date){
  if(!validDay(date)){toast('选周一到周五的午餐吧');preserveRender();return}
  syncDay();
  state.date=date;
  state.dates[date]??=mealDefaults();
  state.menu=activeDay().menu;
  state.checked=activeDay().checked;
  activeRecipe='';
  save();
  clearTimeout(toastTimer);
  $('#toast').hidden=true;
  toastUndo=null;
  preserveRender();
}
function estimateFields(){
  return [
    ['shrimp','每个大虾仁的净重','克',15,1,100],
    ['egg','每个蛋去壳净重','克',50,5,120],
    ['cheeseShrimp','焗虾的净虾肉','克',200,1,3000],
    ['cheese','焗虾的芝士','克',60,1,1000],
    ['cheeseRate','芝士','千卡/100克',300,1,900],
    ['paste','虾滑','千卡/100克',120,1,900],
    ['fatBeef','肥牛','千卡/100克',280,1,900],
    ['cookedBeef','酱牛肉（熟）','千卡/100克',200,1,900],
    ['chicken','鸡肉（生）','千卡/100克',140,1,900],
    ['mix','三种配菜混合均值','千卡/100克',28,1,900],
    ['lightSoy','酱油','千卡/100毫升',60,1,900],
    ['oyster','蚝油','千卡/100毫升',100,1,900],
    ['white','白米饭（熟）','千卡/100克',130,1,500],
    ['purple','紫米饭（熟）','千卡/100克',145,1,500],
    ...homeRecipes.filter(r=>r.oil!==null).map(r=>['oil-'+r.id,r.name+' · 用油','克',r.oil,0,200])
  ].map(([key,label,unit,value,min,max])=>({key,label,unit,value,min,max}));
}
function estimate(key){return state.estimates[key]??estimateFields().find(f=>f.key===key).value}
function food(n,q,rate,g='蔬菜',note='',u='克',piece=null){
  return {...I(n,q,u,g,note),rate,piece};
}
const broccoli=()=>food('西兰花',300,34);
const peeled=()=>food('去皮黄瓜',350,12,'蔬菜','去皮净重');
const shrimpPaste=()=>food('虾滑',300,'paste','海鲜','按包装营养表调整，选无蒜配方');
const carrot=()=>food('胡萝卜',300,41);
function lunch(id,name,cat,items,oil,seasoned,desc,photo=true){
  return {id,name,cat,items,oil,seasoned,desc,photo,home:true,main:items.map(i=>i.n==='去皮黄瓜'?'黄瓜':i.n)};
}
const homeRecipes=[
  lunch('shrimp-veg','西兰花虾仁胡萝卜','海鲜',[broccoli(),food('山姆大虾仁',12,85,'海鲜','去壳净重按个估','个','shrimp'),carrot()],8,true,'虾仁和两色蔬菜一起炒，清甜爽口。'),
  lunch('roast-chicken','西兰花烤鸡肉','肉类',[broccoli(),food('鸡肉',300,'chicken','肉类','暂按去骨生肉估算')],6,false,'烤鸡肉配上一大盘西兰花。'),
  lunch('squid','西兰花鱿鱼丝','海鲜',[broccoli(),food('鱿鱼',200,92,'海鲜')],8,true,'鱿鱼切丝，配西兰花。'),
  lunch('cheese','芝士焗虾','海鲜',[food('虾肉', 'cheeseShrimp',85,'海鲜','去壳可食净重暂估'),food('芝士','cheese','cheeseRate','蛋豆','用量暂估，按包装调整')],0,false,'虾肉净重与芝士用量待确认，先按估算值点菜。'),
  lunch('beef','酱牛肉','肉类',[food('酱牛肉',250,'cookedBeef','肉类','按熟制可食重量计，已含卤味')],null,false,'切好直接上桌，按成品熟重计算。'),
  lunch('king-beef','杏鲍菇肥牛','肉类',[food('杏鲍菇',400,35),food('肥牛',250,'fatBeef','肉类','生重，肥瘦比例影响较大')],5,true,'厚切杏鲍菇，配薄薄的肥牛片。'),
  lunch('peeled-eggs','黄瓜炒鸡蛋','蛋豆',[peeled(),food('鸡蛋',6,143,'蛋豆','去壳净重按个估','个','egg')],10,false,'黄瓜全部去皮，配六个鸡蛋。'),
  lunch('peppers','辣椒酿虾滑','海鲜',[food('辣椒',300,26),shrimpPaste()],8,true,'辣椒里酿入虾滑。'),
  lunch('baby-corn','烤箱玉米笋酿虾滑','海鲜',[food('玉米笋',400,26),shrimpPaste()],4,false,'用烤箱做的玉米笋和虾滑。',false),
  lunch('pan-shrimp','煎虾滑炒黄瓜','海鲜',[shrimpPaste(),peeled()],8,false,'先煎虾滑，再和去皮黄瓜一起炒。',false),
  lunch('tofu-mix','老豆腐杂蔬炒魔芋丝','蛋豆',[food('老豆腐',435,90,'蛋豆','一盒 435 克'),food('魔芋丝',240,12,'蛋豆'),carrot(),food('黑鸡枞、莴笋、玉米笋',260,'mix','蔬菜','三种合计，比例待称量')],10,true,'一盒老豆腐，加上魔芋丝和四种蔬菜。',false)
];
const pantry={
  '山姆大虾仁':['虾仁'],'去皮黄瓜':['黄瓜'],'黑鸡枞、莴笋、玉米笋':['黑鸡枞','莴笋','玉米笋']
};
for(const recipe of homeRecipes)recipe.main=recipe.items.flatMap(x=>pantry[x.n]||[x.n]);
recipes.unshift(...homeRecipes);
function ingredientsFor(r){
  if(!r.home)return r.ingredients;
  const items=r.items.map(i=>({...i,q:typeof i.q==='string'?estimate(i.q):i.q}));
  if(r.oil!==null&&estimate('oil-'+r.id)>0)items.push(food('食用油',estimate('oil-'+r.id),900,'调料','估计用量'));
  if(r.seasoned)items.push(food('酱油',30,'lightSoy','调料','2 汤勺','毫升'),food('蚝油',15,'oyster','调料','1 汤勺','毫升'),food('盐',5,0,'调料','1 茶勺'),food('味精',4,350,'调料','1 茶勺'),food('白胡椒',5,296,'调料','每转约 0.05 克','转'));
  return items;
}
function gramsOf(i){return i.q*(i.piece?estimate(i.piece):i.u==='转'?.05:1)}
function energy(i){return gramsOf(i)*(typeof i.rate==='string'?estimate(i.rate):i.rate)/100}
function plate(r){return ingredientsFor(r).reduce((total,i)=>total+energy(i),0)}
function nutritionText(r,servings){
  const total=plate(r)*servings/2;
  return '约 '+Math.round(total)+' 大卡 · 两人均分约 '+Math.round(total/2)+' 大卡/人';
}
function amounts(m){
  const r=byId(m.id);
  return r.home?fmt(m.servings/2)+' 份':m.servings+' 人份';
}
const riceNames={none:'不加饭',white:'白米饭',purple:'紫米饭'};
function riceKcal(d){return d.rice==='none'?0:estimate(d.rice)*d.grams*d.people/100}
function booked(d){return d && (d.menu.length>0||d.rice!=='none')}
function totalFor(d){
  const missing=d.menu.some(m=>!byId(m.id).home);
  const known=d.menu.reduce((v,m)=>v+(byId(m.id).home?plate(byId(m.id))*m.servings/2:0),riceKcal(d));
  return {missing,known};
}
function orderText(dates){
  const lines=['莹宝的午餐单 · 益达掌勺','无蒜，黄瓜去皮'];
  for(const date of dates){
    const d=state.dates[date];
    if(!booked(d))continue;
    const {known,missing}=totalFor(d);
    lines.push('','【'+date+' 周'+weekdayNames[weekday(date)]+' · 午餐 · '+d.people+'人】');
    for(const m of d.menu){
      const r=byId(m.id);
      lines.push('· '+r.name+' × '+amounts(m)+(r.home?' · 约'+Math.round(plate(r)*m.servings/2)+'大卡':' · 待尝试，热量待补'));
    }
    lines.push('主食：'+riceNames[d.rice]+(d.rice==='none'?'':'，熟重每人 '+d.grams+' 克 · 共约 '+Math.round(riceKcal(d))+' 大卡'));
    lines.push((missing?'有菜热量待补，已估部分':'整餐')+'约 '+Math.round(known)+' 大卡 · 均分每人约 '+Math.round(known/d.people)+' 大卡');
  }
  return lines.join('\n');
}

function datesBar(){
  return `<section class="planner" aria-label="选择午餐日期">
    <div class="date-line">
      <button data-action="week" data-offset="-7" aria-label="上一周">‹</button>
      <label><input type="date" aria-label="午餐日期" id="lunch-date" value="${state.date}"></label>
      <button data-action="week" data-offset="7" aria-label="下一周">›</button>
      <button class="today-link" data-action="current">回本周</button>
    </div>
    <div class="week-row">${weekDays().map(key=>`<button class="day" data-action="day" data-date="${key}" aria-pressed="${key===state.date}" aria-label="${shortDate(key)}${booked(state.dates[key])?' 已点餐':''}"><small>周${weekdayNames[weekday(key)]}</small><b>${Number(key.slice(8))}</b>${booked(state.dates[key])?'<i></i>':''}</button>`).join('')}</div>
  </section>`;
}
function riceLine(d){
  if(d.rice==='none')return '不加饭';
  return riceNames[d.rice]+' · 每人熟重 '+d.grams+' 克';
}
function mainCourse(){
  const d=activeDay();
  return `<section class="rice-panel">
    <div class="section-bar"><h2>午餐配什么饭？</h2><label>用餐人数 <select id="diners" aria-label="用餐人数">${Array.from({length:8},(_,i)=>`<option value="${i+1}" ${d.people===i+1?'selected':''}>${i+1} 人</option>`).join('')}</select></label></div>
    <div class="rice-types">${Object.entries(riceNames).map(([id,label])=>`<button class="chip ${d.rice===id?'active':''}" data-action="rice" data-id="${id}" aria-pressed="${d.rice===id}">${label}</button>`).join('')}</div>
    ${d.rice!=='none'?`<label class="weight">每人熟饭 <input aria-label="每人米饭熟重" type="number" id="grams" min="1" max="800" value="${d.grams}" inputmode="numeric"> 克</label>
    <p>熟饭共 ${d.people*d.grams} 克 · 约 ${Math.round(riceKcal(d)/d.people)} 大卡/人</p>`:''}
    <small>用餐人数只影响均分和米饭总量，每道菜可单独调份数。</small>
  </section>`;
}
function lunchStepper(value,scope,id){
  const servings=value/2;
  return `<div class="stepper"><button aria-label="减少${byId(id).name}份数" data-action="servings" data-scope="${scope}" data-id="${id}" data-delta="${value===2?-1:-2}" ${value<=1?'disabled':''}>−</button><output>${fmt(servings)}份</output><button aria-label="增加${byId(id).name}份数" data-action="servings" data-scope="${scope}" data-id="${id}" data-delta="${value===1?1:2}" ${value>=8?'disabled':''}>+</button></div>`;
}
function dayTotal(d){
  const {known,missing}=totalFor(d);
  return `<div class="lunch-total">
    <div><small>${missing?'已估部分，含主食':'整餐合计'}</small><strong>约 ${Math.round(known)} 大卡</strong></div>
    <div><small>${d.people} 人均分</small><strong>约 ${Math.round(known/d.people)} 大卡/人</strong></div>
    ${missing?'<p>待尝试菜品的热量待补，合计仅含已知项。</p>':''}
  </div>`;
}
function estimateDialog(){
  const groups=estimateFields();
  return `<dialog id="estimates"><form id="estimate-form">
    <h2>调整热量估算</h2><p>按 1 份整盘填写。保存后，所有日期的估算和备料量都会更新。</p>
    ${groups.map((f,i)=>`${i===0?'<h3>可食净重</h3>':i===4?'<h3>食材与调料热量</h3>':i===12?'<h3>米饭熟重热量</h3>':i===14?'<h3>各菜用油估计</h3>':''}<label class="cal-input"><span>${f.label}<small>${f.unit}</small></span><input type="number" step="0.1" required min="${f.min}" max="${f.max}" name="${f.key}" value="${estimate(f.key)}"></label>`).join('')}
    <div class="estimate-actions"><button type="button" data-action="cancel-settings" class="button secondary">取消</button><button class="button primary">保存估算</button></div></form></dialog>`;
}
function estimateInfo(){
  return `<button class="text-button" data-action="settings">调整用量和热量估算 ›</button>
    <details class="safety"><summary>热量与调味估算说明</summary>
    <p>一份是按家里的用量做一整盘。半份会按比例换算，鸡蛋和虾仁也一样。按食材可食净重乘以每 100 克热量后相加，油按每克 9 大卡全计。原料暂按生重，酱牛肉按成品熟重，饭按熟重。盘里的饭和配菜分开算，菜照只作展示。</p>
    <p>参考常见食物成分表估值，逐项用量和热量见菜品详情。鸡蛋、虾仁按个数估可食重量，芝士焗虾的虾肉与芝士均待称重。肥牛、鸡肉、虾滑和芝士可按包装修正。紫米饭受配比与含水量影响。</p>
    <p>家常调味暂按爆炒和酿菜中标注的几道估算。两汤勺酱油约 30 毫升，一汤勺蚝油约 15 毫升，盐一茶勺约 5 克，味精一茶勺约 4 克，白胡椒 5 转约 0.25 克。是家里习惯的记录，实际用量按口味调整。其余菜按已列食材估算，额外酱汁与未记录配料另计。</p></details>
    ${estimateDialog()}`;
}
function familyDetail(r,inMenu){
  const scale=detailServings/2;
  const rows=ingredientsFor(r);
  const total=plate(r)*scale;
  return `<a class="back-link" href="#${lastList}" data-action="back">${icon('back',18)}返回${lastList==='menu'?'午餐单':'菜单'}</a>
    <article class="recipe-layout family-detail">
    ${r.photo?'<div class="recipe-visual">'+dishArt(r)+'</div>':''}
    <div class="recipe-content">
      <header class="recipe-header"><span class="eyebrow">${shortDate(state.date)} · 家常午餐</span><h1>${r.name}</h1><p>${r.desc}</p>
      <div class="numbers"><b>整盘约 ${Math.round(plate(r))} 大卡</b><span>两人平分约 ${Math.round(plate(r)/2)} 大卡/人</span></div></header>
      <div class="serving-row"><div><strong>这顿点几份？</strong><small>1 份是 1 整盘，默认两人分享</small></div>${lunchStepper(detailServings,'detail',r.id)}</div>
      <p class="chosen-kcal">当前 ${fmt(scale)} 份约 ${Math.round(total)} 大卡，${activeDay().people} 人均分约 ${Math.round(total/activeDay().people)} 大卡/人</p>
      <h2 class="section-title">这次的用量</h2><ul class="ingredient-list">
      ${rows.map(i=>`<li><span class="item-name">${i.n}<small>${i.note?i.note+' · ':''}${i.piece?'约'+fmt(gramsOf(i)*scale)+'克 · ':''}${typeof i.rate==='string'?estimate(i.rate):i.rate} 大卡 / 100${i.u==='毫升'?'毫升':'克'}</small></span><span class="amount">${fmt(i.q*scale)} ${i.u}<small>约 ${Math.round(energy(i)*scale)} 大卡</small></span></li>`).join('')}</ul>
      <p class="recipe-note">${r.seasoned?'按家里的常用调味量暂估，含酱油、蚝油、盐、味精和白胡椒。':'仅计上面列出的食材与调料。'}全馆无蒜，黄瓜去皮。热量为估算，分项取整后可能有少许差异。</p>
      ${estimateInfo()}
      <div class="recipe-actions">${heartButton(r,'button secondary')}<button class="button primary" data-action="add-detail" data-id="${r.id}">${inMenu?'更新':'加入'} ${Number(state.date.slice(5,7))}/${Number(state.date.slice(8))} 午餐 · ${fmt(scale)}份</button></div>
    </div></article>`;
}
function lunchRow(m){
  const r=byId(m.id);
  return `<article class="menu-row">
    ${r.photo?`<a class="menu-thumb" href="#recipe/${r.id}">${dishArt(r)}</a>`:''}
    <div class="menu-info"><a href="#recipe/${r.id}"><h3>${r.name}</h3></a>
    <p>${r.home?'约 '+Math.round(plate(r)*m.servings/2)+' 大卡 · 整盘 × '+fmt(m.servings/2):'待尝试 · 热量待补'}</p>
    <div class="menu-controls">${r.home?lunchStepper(m.servings,'menu',r.id):stepper(m.servings,'menu',r.id)}
    <button class="remove-button" data-action="remove" data-id="${r.id}" aria-label="移除${r.name}">${icon('trash',18)}</button></div></div></article>`;
}
function weekView(){
  return `<div class="week-list">${weekDays().map(date=>{
    const d=state.dates[date];
    const filled=booked(d);
    return `<article><button data-action="view-day" data-date="${date}"><strong>${shortDate(date)}</strong><span>${filled?'查看':'去点餐'} ›</span></button>
      ${filled?`<p>${d.menu.map(m=>byId(m.id).name+' × '+amounts(m)).join('、')}</p><p>${riceLine(d)}</p>${dayTotal(d)}`:'<small>午餐待定</small>'}</article>`;
  }).join('')}</div>`;
}
function menuPage(){
  const d=activeDay(),week=menuTab==='week',any=week?weekDays().some(k=>booked(state.dates[k])):booked(d);
  const title=pageHeading('午餐','午餐单',shortDate(state.date)+' · 莹宝点餐，益达掌勺',booked(d)&&!week?'<button class="text-button" data-action="clear-menu">清空当天</button>':'');
  const tabs=[['dishes','当日菜单'],['week','本周菜单'],['shopping','购物清单']];
  const actions=`<div class="send-actions"><button class="button primary" data-action="copy-order">复制${week?'本周':'当天'}订单</button><button class="button secondary" data-action="share-order">分享订单</button></div>`;
  const shoppingPanel=menuTab==='shopping'?(shopping().length?shoppingView():'<p class="small-note">选好菜或米饭后，这里会合并当天的食材。</p>'):
    `<div class="menu-layout"><div class="menu-list">${state.menu.map(lunchRow).join('')}<a href="#home" data-action="back-home" class="button secondary">＋ ${state.menu.length?'再点一道':'去点午餐'}</a></div>
    <aside>${mainCourse()}${dayTotal(d)}${estimateInfo()}</aside></div>`;
  return title+datesBar()+`<div class="tabs">${tabs.map(([key,label])=>`<button class="tab ${key===menuTab?'active':''}" data-action="menu-tab" data-tab="${key}" aria-pressed="${key===menuTab}">${label}</button>`).join('')}</div>
    ${any?actions:''}${week?weekView():shoppingPanel}
    <p class="footnote">订单存在这台设备上。复制或分享给益达，就能一起备菜了。</p>`;
}
async function sendOrder(share){
  const text=orderText(menuTab==='week'?weekDays():[state.date]);
  if(share && navigator.share){
    try{await navigator.share({title:'午餐单',text});return}
    catch(error){if(error.name==='AbortError')return}
  }
  await copyText(text,'午餐单');
}
function plannerChange(el){
  if(el.id==='lunch-date'){pickDate(el.value);return}
  const d=activeDay();
  if(el.id==='diners')d.people=Number(el.value);
  else if(el.id==='grams'){
    if(!el.checkValidity()||!el.value){toast('熟重请填 1 到 800 克的整数');el.value=d.grams;return}
    d.grams=Number(el.value);
    save();
    const panel=el.closest('.rice-panel');
    panel.querySelector('p').textContent='熟饭共 '+d.people*d.grams+' 克 · 约 '+Math.round(riceKcal(d)/d.people)+' 大卡/人';
    panel.nextElementSibling.outerHTML=dayTotal(d);
    return;
  }else return;
  save();
  preserveRender();
}
function planAction(action,b){
  switch(action){
    case 'current':pickDate(lunchDate());break;
    case 'week':pickDate(shiftDay(state.date,Number(b.dataset.offset)));break;
    case 'day':pickDate(b.dataset.date);break;
    case 'view-day':
      menuTab='dishes';pickDate(b.dataset.date);
      if(!booked(activeDay()))go('home');
      else window.scrollTo(0,0);
      break;
    case 'rice':activeDay().rice=b.dataset.id;save();preserveRender();break;
    case 'copy-order':sendOrder(false);break;
    case 'share-order':sendOrder(true);break;
    case 'settings':$('#estimates').showModal();break;
    case 'cancel-settings':$('#estimates').close();break;
    case 'collection':collection=b.dataset.list;category='全部';query='';preserveRender();break;
    default:return false;
  }
  return true;
}
document.addEventListener('submit',event=>{
  if(event.target.id!=='estimate-form')return;
  event.preventDefault();
  const input=new FormData(event.target);
  const edits={};
  for(const field of estimateFields()){
    const value=Number(input.get(field.key));
    if(!Number.isFinite(value)||value<field.min||value>field.max)return;
    edits[field.key]=value;
  }
  state.estimates=edits;
  $('#estimates').close();
  save();preserveRender();toast('估算已更新');
});

function collections(){
  return `<div class="collection-switch" aria-label="选择菜谱库">
    <button data-action="collection" data-list="home" aria-pressed="${collection==='home'}">家常菜单 <small>11</small></button>
    <button data-action="collection" data-list="try" aria-pressed="${collection==='try'}">待尝试 <small>28</small></button>
  </div>`;
}
function foodAvailable(name){
  if(name==='虾肉')return hasFood(name)||hasFood('虾仁');
  if(name==='牛肉')return hasFood(name)||hasFood('肥牛');
  if(name==='酱牛肉')return hasFood(name);

  if(name==='山姆大虾仁')return hasFood(name)||hasFood('虾仁');
  if(name==='鸡肉')return hasFood(name)||hasFood('鸡胸肉')||hasFood('鸡腿肉');
  return hasFood(name);
}

