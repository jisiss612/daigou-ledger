const KEY='daigou-orders-v1';
let orders=JSON.parse(localStorage.getItem(KEY)||'[]');
let reportPeriod='day';
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
const money=n=>{const value=Number(n||0);return '¥'+(Math.round((value+Math.sign(value)*1e-8)*100)/100).toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2})};
const dateKey=d=>new Date(d+'T00:00:00').toISOString().slice(0,10);
const today=dateKey(new Date().toLocaleDateString('en-CA'));
const fmtDate=d=>new Date(d+'T00:00:00').toLocaleDateString('zh-CN',{month:'numeric',day:'numeric'});
function save(){localStorage.setItem(KEY,JSON.stringify(orders)); renderAll()}
function totals(list){let sales=0,cost=0,profit=0;list.forEach(o=>{sales+=+o.sale-(+o.discount||0);cost+=+o.cost+(+o.customs||0);profit+=(+o.sale-(+o.discount||0)-+o.cost-(+o.customs||0))});return {sales,cost,profit,margin:sales?profit/sales*100:0}}
function initials(name){return (name||'客').slice(0,1)}
function renderDashboard(){const day=orders.filter(o=>o.date===today),t=totals(day);$('#hero-date').textContent=new Date().toLocaleDateString('zh-CN',{year:'numeric',month:'long',day:'numeric',weekday:'long'});$('#today-sales').textContent=money(t.sales);$('#today-profit').textContent=money(t.profit);$('#today-orders').textContent=day.length;$('#today-margin').textContent=t.margin.toFixed(1)+'%';const list=orders.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);$('#recent-list').innerHTML=list.length?list.map(o=>`<div class="order-row"><div class="avatar">${initials(o.customer)}</div><div><div class="order-name">${o.customer} · ${o.product}</div><div class="order-meta">${fmtDate(o.date)} · 售价 ${money(o.sale-(o.discount||0))}</div></div><div class="order-profit">+${money(o.sale-o.discount-o.cost)}</div></div>`).join(''):'<div class="empty">暂无订单记录</div>';renderWeekBars()}
function renderWeekBars(){const days=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=dateKey(d.toLocaleDateString('en-CA'));days.push({k,label:d.toLocaleDateString('zh-CN',{weekday:'short'}),...totals(orders.filter(o=>o.date===k))})}const max=Math.max(1,...days.map(x=>x.sales));$('#week-bars').innerHTML=days.map(d=>`<div class="bar-day"><div class="bar sale" style="height:${d.sales/max*100}%"></div><div class="bar profit" style="height:${d.profit/max*100}%"></div><small class="bar-label">${d.label}</small></div>`).join('')}
function renderOrders(){const q=($('#search')?.value||'').toLowerCase(),df=$('#date-filter')?.value||'';const list=orders.filter(o=>(!q||`${o.customer} ${o.product}`.toLowerCase().includes(q))&&(!df||o.date===df)).sort((a,b)=>b.date.localeCompare(a.date));$('#orders-body').innerHTML=list.map(o=>`<tr><td>${fmtDate(o.date)}</td><td><strong>${o.customer}</strong><br><span class="order-meta">${o.product}${o.note?' · '+o.note:''}</span></td><td class="money">${money(o.sale)}</td><td class="discount">-${money(o.discount)}</td><td>${money(o.cost)}</td><td>${money(o.customs||0)}</td><td class="profit-text">+${money(o.sale-o.discount-o.cost-(o.customs||0))}</td><td><button class="delete" data-id="${o.id}">×</button></td></tr>`).join('');$('#empty-orders').style.display=list.length?'none':'block';$$('.delete').forEach(b=>b.onclick=()=>{if(confirm('确定删除这笔订单吗？')){orders=orders.filter(o=>o.id!==b.dataset.id);save()}})}
function renderReports(){let list=orders;const now=new Date();if(reportPeriod==='day')list=orders.filter(o=>o.date===today);if(reportPeriod==='week'){const start=new Date(now);start.setDate(now.getDate()-6);list=orders.filter(o=>new Date(o.date)>=new Date(start.toLocaleDateString('en-CA')))}if(reportPeriod==='month')list=orders.filter(o=>o.date.slice(0,7)===today.slice(0,7));const t=totals(list);$('#report-sales').textContent=money(t.sales);$('#report-cost').textContent=money(t.cost);$('#report-profit').textContent=money(t.profit);$('#report-margin').textContent=t.margin.toFixed(1)+'%';$('#report-title').textContent=reportPeriod==='day'?'今日明细':reportPeriod==='week'?'近七日明细':'本月明细';const groups=reportPeriod==='month'?[...Array(5)].map((_,i)=>({label:`第${i+1}周`,list:list.filter(o=>Math.ceil(+o.date.slice(8)/7)===i+1)})):reportPeriod==='week'?[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const k=dateKey(d.toLocaleDateString('en-CA'));return {label:d.toLocaleDateString('zh-CN',{weekday:'short'}),list:list.filter(o=>o.date===k)}}):[{label:'今日',list}];const max=Math.max(1,...groups.map(g=>totals(g.list).sales));$('#report-bars').innerHTML=groups.map(g=>{const x=totals(g.list);return `<div class="report-bar-group"><div class="report-bar cost" style="height:${x.cost/max*100}%"></div><div class="report-bar" style="height:${x.sales/max*100}%"></div><div class="report-label">${g.label}</div></div>`}).join('')}
function renderAll(){renderDashboard();renderOrders();renderReports()}
$$('.nav-item').forEach(b=>b.onclick=()=>{ $$('.nav-item').forEach(x=>x.classList.remove('active'));b.classList.add('active');$$('.view').forEach(x=>x.classList.remove('active-view'));$('#'+b.dataset.view).classList.add('active-view');$('#page-title').textContent=b.textContent.trim()});$$('[data-goto="orders"]').forEach(b=>b.onclick=()=>$('.nav-item[data-view="orders"]').click());
function openModal(){const f=$('#order-form');f.reset();f.date.value=today;$('#preview-profit').textContent=money(0);$('#modal').classList.add('show')}function closeModal(){$('#modal').classList.remove('show')}$('#open-add').onclick=openModal;$('#close-modal').onclick=closeModal;$('#modal').onclick=e=>{if(e.target.id==='modal')closeModal()};
['sale','cost'].forEach(n=>$('#order-form').elements[n].oninput=()=>{const f=$('#order-form');$('#preview-profit').textContent=money(+f.sale.value-(+f.elements.discount?.value||0)-(+f.cost.value||0))});$('#order-form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),o=Object.fromEntries(f);o.id=crypto.randomUUID();o.sale=+o.sale;o.discount=+o.discount||0;o.cost=+o.cost;orders.push(o);save();closeModal()};$('#search').oninput=renderOrders;$('#date-filter').oninput=renderOrders;$$('.period').forEach(b=>b.onclick=()=>{$$('.period').forEach(x=>x.classList.remove('active'));b.classList.add('active');reportPeriod=b.dataset.period;renderReports()});$('#export-btn').onclick=()=>{const rows=[['日期','客户','商品','售价','折扣','成本','利润'],...orders.map(o=>[o.date,o.customer,o.product,o.sale,o.discount,o.cost,o.sale-o.discount-o.cost])];const blob=new Blob(['\ufeff'+rows.map(r=>r.join(',')).join('\n')],{type:'text/csv'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='代购订单.csv';a.click()};
renderAll();

// Shared data views: procurement, profit, customers and business analysis.
function orderProfit(o){return +o.sale-(+o.discount||0)-(+o.cost||0)-(+o.customs||0)}
function renderDashboard(){
  const day=orders.filter(o=>o.date===today),t=totals(day);
  $('#hero-date').textContent=new Date().toLocaleDateString('zh-CN',{year:'numeric',month:'long',day:'numeric',weekday:'long'});
  $('#today-sales').textContent=money(t.sales);$('#today-profit').textContent=money(t.profit);
  $('#today-orders').textContent=day.length;$('#today-margin').textContent=t.margin.toFixed(1)+'%';
  const list=orders.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);
  $('#recent-list').innerHTML=list.length?list.map(o=>`<div class="order-row"><div class="avatar">${initials(o.customer)}</div><div><div class="order-name">${o.customer} · ${o.product}</div><div class="order-meta">${fmtDate(o.date)} · 售价 ${money(o.sale-(o.discount||0))}</div></div><div class="order-profit">${orderProfit(o)>=0?'+':''}${money(orderProfit(o))}</div></div>`).join(''):'<div class="empty">暂无订单记录</div>';
  renderWeekBars();
}
function renderCustomers(){
  const map={};
  orders.forEach(o=>{const name=o.customer||'未命名客户';if(!map[name])map[name]={name,orders:[],sales:0,profit:0};map[name].orders.push(o);map[name].sales+=+o.sale-(+o.discount||0);map[name].profit+=orderProfit(o)});
  const rows=Object.values(map).sort((a,b)=>b.sales-a.sales);
  $('#customers-body').innerHTML=rows.map(c=>{const recent=c.orders.slice().sort((a,b)=>b.date.localeCompare(a.date))[0];const products=[...new Set(c.orders.map(o=>o.product))].slice(0,3).join('、');return `<tr><td><strong>${c.name}</strong></td><td>${c.orders.length}</td><td class="money">${money(c.sales)}</td><td class="profit-text">${money(c.profit)}</td><td>${fmtDate(recent.date)}</td><td>${products}</td></tr>`}).join('');
  $('#empty-customers').style.display=rows.length?'none':'block';
}
function renderAnalysis(){
  const map={};orders.forEach(o=>{map[o.customer]=(map[o.customer]||0)+1});
  const repeat=Object.values(map).filter(n=>n>1).length,t=totals(orders),ticket=orders.length?t.sales/orders.length:0;
  $('#analysis-orders').textContent=orders.length;$('#analysis-customers').textContent=Object.keys(map).length;
  $('#analysis-repeat').textContent=repeat;$('#analysis-ticket').textContent=money(ticket);
  const insights=[];
  if(!orders.length) insights.push(['先录入第一笔订单','录入客户、售价、折扣、商品成本和清关费用后，系统会开始生成经营建议。']);
  else {
    const low=orders.filter(o=>orderProfit(o)<0);
    if(low.length) insights.push(['有'+low.length+'笔订单正在亏损','建议检查这类商品的售价、折扣和清关费用，避免低毛利订单持续增加。']);
    if(t.margin<15) insights.push(['整体利润率偏低','可以优先复盘清关费用较高或折扣较大的商品，调整报价规则。']);
    if(repeat) insights.push(['已有'+repeat+'位客户复购','建议给复购客户建立偏好记录，并在相似商品上做定向推荐。']);
    const top=orders.slice().sort((a,b)=>orderProfit(b)-orderProfit(a))[0];
    if(top) insights.push(['当前高利润商品：'+top.product,'可以记录品牌、品类和价格区间，作为下一次采购的重点参考。']);
  }
  $('#analysis-list').innerHTML=insights.map(x=>`<div class="panel insight"><span class="insight-icon">✦</span><div><h3>${x[0]}</h3><p>${x[1]}</p></div></div>`).join('');
}
function renderAll(){renderDashboard();renderOrders();renderReports();renderCustomers();renderAnalysis()}
['sale','cost','customs'].forEach(n=>$('#order-form').elements[n].oninput=()=>{const f=$('#order-form');$('#preview-profit').textContent=money(+f.sale.value-(+f.elements.discount?.value||0)-(+f.cost.value||0)-(+f.customs.value||0))});
$('#order-form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),o=Object.fromEntries(f);o.id=crypto.randomUUID();o.sale=+o.sale;o.discount=+o.discount||0;o.cost=+o.cost;o.customs=+o.customs||0;orders.push(o);save();closeModal()};
$('#export-btn').onclick=()=>{const rows=[['日期','客户','商品','售价','折扣','商品成本','清关费用','利润'],...orders.map(o=>[o.date,o.customer,o.product,o.sale,o.discount,o.cost,o.customs||0,orderProfit(o)])];const blob=new Blob(['\ufeff'+rows.map(r=>r.join(',')).join('\n')],{type:'text/csv'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='代购订单.csv';a.click()};
$('#customer-add').onclick=openModal;$('#refresh-analysis').onclick=renderAnalysis;renderAll();

let installPrompt=null;
window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();
  installPrompt=event;
  const button=$('#install-app');
  button.hidden=false;
  button.onclick=async()=>{
    if(!installPrompt)return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt=null;
    button.hidden=true;
  };
});
window.addEventListener('appinstalled',()=>{$('#install-app').hidden=true;installPrompt=null});

// Order economics: keep legacy fields intact while adding foreign-currency cost detail.
function orderProfit(o){
  return (+o.sale||0)-(+o.discount||0)-(+o.cost||0)-(+o.shipping||0)-(+o.customs||0)-(+o.localDelivery||0)-(+o.otherCosts||0);
}
function totals(list){
  let sales=0,cost=0,profit=0;
  list.forEach(o=>{
    sales+=(+o.sale||0)-(+o.discount||0);
    cost+=(+o.cost||0)+(+o.shipping||0)+(+o.customs||0)+(+o.localDelivery||0)+(+o.otherCosts||0);
    profit+=orderProfit(o);
  });
  return {sales,cost,profit,margin:sales?profit/sales*100:0};
}
let manualSaleOverride=false,manualCostOverride=false;
function updateOrderPreview(event){
  const f=$('#order-form');
  const changed=event?.target?.name;
  if(changed==='sale') manualSaleOverride=true;
  else if(changed==='cost') manualCostOverride=true;
  else if(changed==='currency') manualSaleOverride=manualCostOverride=false;
  else {
    if(['originalPrice','dealRate','exchangeRate'].includes(changed)) manualSaleOverride=false;
    if(['originalPrice','costRate','costExchangeRate'].includes(changed)) manualCostOverride=false;
  }
  const original=+f.elements.originalPrice.value||0;
  // Typing directly into either final amount is a manual override. Changes to
  // the retail price, rates, or currency should always refresh both formulas.
  if(f.elements.currency.value==='EUR'){
    const saleRate=+f.elements.dealRate.value||0;
    const saleFx=+f.elements.exchangeRate.value||0;
    const costRate=+f.elements.costRate.value||0;
    const costFx=+f.elements.costExchangeRate.value||0;
    if(!manualSaleOverride&&original&&saleFx){
      f.elements.sale.value=String(original*saleRate/100*saleFx);
    }
    if(!manualCostOverride&&original&&costFx){
      f.elements.cost.value=String(original*costRate/100*costFx);
    }
    $('#currency-note').textContent='欧元自动计算：客户价 = 零售价 × 客户折后比例 × 客户报价汇率；自购成本 = 零售价 × 自购成本折算比例 × 自购成本汇率。';
  }else{
    $('#currency-note').textContent='英镑及其他币种暂不自动计算，请手动填写客户成交价和自购商品成本；英镑规则之后再设置。';
  }
  const profit=(+f.elements.sale.value||0)-(+f.elements.discount?.value||0)-(+f.elements.cost.value||0)
    -(+f.elements.shipping.value||0)-(+f.elements.customs.value||0)-(+f.elements.localDelivery.value||0)-(+f.elements.otherCosts.value||0);
  $('#preview-profit').textContent=money(profit);
}
['originalPrice','dealRate','exchangeRate','costRate','costExchangeRate','sale','cost','shipping','customs','localDelivery','otherCosts'].forEach(name=>{
  $('#order-form').elements[name].addEventListener('input',updateOrderPreview);
});
$('#order-form').elements.currency.addEventListener('change',updateOrderPreview);
const openOrderModal=openModal;
openModal=function(){
  openOrderModal();
  manualSaleOverride=false;manualCostOverride=false;
  const f=$('#order-form');
  f.elements.currency.value='EUR';
  f.elements.dealRate.value='90';
  f.elements.exchangeRate.value='7.5';
  f.elements.costRate.value='81';
  f.elements.costExchangeRate.value='7.25';
  ['shipping','customs','localDelivery','otherCosts'].forEach(n=>f.elements[n].value='0');
  updateOrderPreview();
};
$('#order-form').onsubmit=e=>{
  e.preventDefault();
  const f=new FormData(e.target),o=Object.fromEntries(f);
  o.id=crypto.randomUUID();
  ['originalPrice','dealRate','exchangeRate','costRate','costExchangeRate','sale','discount','cost','shipping','customs','localDelivery','otherCosts'].forEach(k=>o[k]=Number(o[k])||0);
  orders.push(o);save();closeModal();
};
// Delegate from the form so recalculation remains reliable across browser/PWA input controls.
const orderForm=$('#order-form');
orderForm.addEventListener('input',event=>{
  if(event.target.matches('input,select')) updateOrderPreview(event);
},true);
orderForm.addEventListener('change',event=>{
  if(event.target.matches('input,select')) updateOrderPreview(event);
},true);
updateOrderPreview();
renderAll();
