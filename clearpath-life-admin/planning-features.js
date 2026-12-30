/* ClearPath Nigeria — Weekly Planner + Bills Forecast */
(function(){
 'use strict';
 const KEY='clearpath-week-plan-v1',ITEMS='clearpath-items-v1';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
 const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Lagos',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const money=n=>new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:0}).format(Number(n)||0);
 const dateLabel=d=>d?new Date(d+'T12:00:00+01:00').toLocaleDateString('en-NG',{timeZone:'Africa/Lagos',day:'numeric',month:'short'}):'No date';
 const panel=document.createElement('section');
 panel.id='cpPlanningInsights';
 panel.className='surface mt-5 grid gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 lg:grid-cols-2 dark:bg-slate-900';
 panel.innerHTML=`
 <article class="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
  <p class="text-xs font-bold uppercase tracking-widest text-emerald-700">Make time for what matters</p>
  <h3 class="display mt-1 text-lg font-extrabold">Weekly Planner</h3>
  <p class="mt-1 text-xs text-slate-500">Map out your week with simple time blocks and personal priorities.</p>
  <form id="cpWeekForm" class="mt-4 grid gap-2 sm:grid-cols-[1fr_115px_105px_auto]">
   <input id="cpWeekTitle" maxlength="90" required placeholder="e.g. Study, workout, family time" class="min-w-0 rounded-lg border bg-white px-3 py-2 text-sm dark:bg-slate-900">
   <select id="cpWeekDay" class="rounded-lg border bg-white px-2 py-2 text-sm dark:bg-slate-900"><option value="Monday">Monday</option><option value="Tuesday">Tuesday</option><option value="Wednesday">Wednesday</option><option value="Thursday">Thursday</option><option value="Friday">Friday</option><option value="Saturday">Saturday</option><option value="Sunday">Sunday</option></select>
   <input id="cpWeekTime" type="time" value="09:00" class="rounded-lg border bg-white px-2 py-2 text-sm dark:bg-slate-900" aria-label="Plan time">
   <button class="rounded-lg bg-[#101b2d] px-3 py-2 text-xs font-bold text-white">Add</button>
  </form>
  <div id="cpWeekList" class="mt-3 space-y-2"></div>
  <p class="mt-3 text-[11px] text-slate-400">Your weekly plan is saved in this browser and included in neither cloud sync nor server backups yet.</p>
 </article>
 <article class="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
  <p class="text-xs font-bold uppercase tracking-widest text-amber-700">Know what is coming</p>
  <h3 class="display mt-1 text-lg font-extrabold">Bills Forecast</h3>
  <p class="mt-1 text-xs text-slate-500">A quick view of the bill amounts and due dates already saved in ClearPath.</p>
  <div id="cpBillStats" class="mt-4 grid grid-cols-2 gap-2"></div>
  <div id="cpBillRows" class="mt-3 space-y-2"></div>
  <button id="cpBillRefresh" type="button" class="mt-3 rounded-lg border px-3 py-2 text-xs font-bold">Refresh forecast ↻</button>
 </article>`;
 const anchor=document.querySelector('#cpReminderActivity')||document.querySelector('#cpBackendPanel')||document.querySelector('#homePage');
 if(anchor?.parentNode)anchor.parentNode.insertBefore(panel,anchor.nextSibling);else document.body.appendChild(panel);
 const q=s=>panel.querySelector(s);
 let plan=read(KEY,[]);
 const dayOrder=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
 function savePlan(){try{localStorage.setItem(KEY,JSON.stringify(plan));return true}catch{alert('Browser storage is full. Remove some saved data and try again.');return false}}
 function drawPlan(){
  plan.sort((a,b)=>dayOrder.indexOf(a.day)-dayOrder.indexOf(b.day)||a.time.localeCompare(b.time));
  q('#cpWeekList').innerHTML=plan.map(item=>'<div class="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900"><span class="w-20 shrink-0 text-[11px] font-bold text-emerald-700">'+esc(item.day)+'</span><span class="w-12 shrink-0 text-[11px] text-slate-400">'+esc(item.time)+'</span><span class="min-w-0 flex-1 text-xs font-semibold">'+esc(item.title)+'</span><button type="button" data-week-delete="'+esc(item.id)+'" class="rounded px-2 py-1 text-xs text-rose-500" aria-label="Remove '+esc(item.title)+'">✕</button></div>').join('')||'<p class="rounded-lg bg-white p-3 text-xs text-slate-500 dark:bg-slate-900">Your week is open. Add a time block to get started.</p>';
  q('#cpWeekList').querySelectorAll('[data-week-delete]').forEach(btn=>btn.addEventListener('click',()=>{plan=plan.filter(x=>x.id!==btn.dataset.weekDelete);savePlan();drawPlan()}));
 }
 function drawBills(){
  const items=read(ITEMS,[]),bills=items.filter(x=>x&&x.type==='bill'&&!x.done);
  const now=today(),future=new Date(now+'T12:00:00+01:00');future.setDate(future.getDate()+30);
  const limit=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Lagos',year:'numeric',month:'2-digit',day:'2-digit'}).format(future);
  const dated=bills.filter(x=>x.date),overdue=dated.filter(x=>x.date<now),next30=dated.filter(x=>x.date>=now&&x.date<=limit);
  const total=next30.reduce((sum,x)=>sum+(Number(x.amount)||0),0);
  q('#cpBillStats').innerHTML='<div class="rounded-lg bg-white p-3 dark:bg-slate-900"><p class="text-[11px] text-slate-500">Due in 30 days</p><p class="display mt-1 text-lg font-extrabold">'+money(total)+'</p></div><div class="rounded-lg bg-white p-3 dark:bg-slate-900"><p class="text-[11px] text-slate-500">Overdue bills</p><p class="display mt-1 text-lg font-extrabold '+(overdue.length?'text-rose-600':'')+'">'+overdue.length+'</p></div>';
  const rows=bills.slice().sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')).slice(0,5);
  q('#cpBillRows').innerHTML=rows.map(x=>'<div class="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900"><span class="min-w-0 flex-1"><b class="block truncate text-xs">'+esc(x.title)+'</b><small class="text-[10px] text-slate-400">'+esc(dateLabel(x.date))+(x.date&&x.date<now?' · Overdue':'')+'</small></span><b class="shrink-0 text-xs">'+(x.amount?esc(money(x.amount)):'—')+'</b></div>').join('')||'<p class="rounded-lg bg-white p-3 text-xs text-slate-500 dark:bg-slate-900">No unpaid bills saved yet. Add a bill in Bills & renewals to see your forecast.</p>';
 }
 q('#cpWeekForm').addEventListener('submit',e=>{e.preventDefault();const title=q('#cpWeekTitle').value.trim();if(!title)return;plan.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,7),title,day:q('#cpWeekDay').value,time:q('#cpWeekTime').value});if(savePlan()){q('#cpWeekTitle').value='';drawPlan()}});
 q('#cpBillRefresh').addEventListener('click',drawBills);
 window.addEventListener('storage',e=>{if(e.key===ITEMS)drawBills();if(e.key===KEY){plan=read(KEY,[]);drawPlan()}});
 drawPlan();drawBills();
})();