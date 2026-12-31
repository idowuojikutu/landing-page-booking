/* ClearPath Nigeria — Budget Tracker + Follow-up Contacts */
(function(){
 'use strict';
 const BUDGET_KEY='clearpath-budget-log-v1',CONTACT_KEY='clearpath-followups-v1';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
 const money=n=>new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:2}).format(Number(n)||0);
 const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Lagos',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const dateText=d=>d?new Date(d+'T12:00:00+01:00').toLocaleDateString('en-NG',{timeZone:'Africa/Lagos',day:'numeric',month:'short',year:'numeric'}):'No date';
 const panel=document.createElement('section');
 panel.id='cpMoneyAndPeople';
 panel.className='surface mt-5 grid gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 lg:grid-cols-2 dark:bg-slate-900';
 panel.innerHTML=`
 <article class="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
  <p class="text-xs font-bold uppercase tracking-widest text-emerald-700">Be intentional with money</p>
  <h3 class="display mt-1 text-lg font-extrabold">Personal Budget Tracker</h3>
  <p class="mt-1 text-xs text-slate-500">Record income and spending to understand your monthly cash flow in naira.</p>
  <div id="cpBudgetSummary" class="mt-4 grid grid-cols-3 gap-2"></div>
  <form id="cpBudgetForm" class="mt-4 grid gap-2 sm:grid-cols-2">
   <input id="cpBudgetTitle" maxlength="80" required placeholder="e.g. Transport, salary" class="rounded-lg border bg-white px-3 py-2 text-sm dark:bg-slate-900">
   <input id="cpBudgetAmount" type="number" min="0.01" step="0.01" required placeholder="Amount (₦)" class="rounded-lg border bg-white px-3 py-2 text-sm dark:bg-slate-900">
   <select id="cpBudgetType" class="rounded-lg border bg-white px-3 py-2 text-sm dark:bg-slate-900"><option value="expense">Expense</option><option value="income">Income</option></select>
   <input id="cpBudgetDate" type="date" required class="rounded-lg border bg-white px-3 py-2 text-sm dark:bg-slate-900">
   <button class="rounded-lg bg-[#101b2d] px-3 py-2 text-xs font-bold text-white sm:col-span-2">Add transaction</button>
  </form>
  <div id="cpBudgetList" class="mt-3 max-h-60 space-y-2 overflow-y-auto"></div>
  <p class="mt-2 text-[11px] text-slate-400">Budget entries are saved locally in this browser and are not yet part of server sync or backups.</p>
 </article>
 <article class="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
  <p class="text-xs font-bold uppercase tracking-widest text-violet-700">Keep in touch</p>
  <h3 class="display mt-1 text-lg font-extrabold">Contacts & Follow-ups</h3>
  <p class="mt-1 text-xs text-slate-500">Keep track of people you need to call, message or check in with.</p>
  <form id="cpContactForm" class="mt-4 grid gap-2 sm:grid-cols-2">
   <input id="cpContactName" maxlength="80" required placeholder="Name or organisation" class="rounded-lg border bg-white px-3 py-2 text-sm dark:bg-slate-900">
   <input id="cpContactPhone" maxlength="40" type="tel" placeholder="Phone (optional)" class="rounded-lg border bg-white px-3 py-2 text-sm dark:bg-slate-900">
   <input id="cpContactReason" maxlength="100" placeholder="What should you follow up about?" class="rounded-lg border bg-white px-3 py-2 text-sm dark:bg-slate-900 sm:col-span-2">
   <input id="cpContactDate" type="date" required class="rounded-lg border bg-white px-3 py-2 text-sm dark:bg-slate-900">
   <button class="rounded-lg bg-[#101b2d] px-3 py-2 text-xs font-bold text-white">Save follow-up</button>
  </form>
  <div id="cpContactList" class="mt-3 max-h-60 space-y-2 overflow-y-auto"></div>
  <p class="mt-2 text-[11px] text-slate-400">Contact details stay in this browser. Add only information you are comfortable storing on this device.</p>
 </article>`;
 const anchor=document.querySelector('#cpPlanningInsights')||document.querySelector('#cpReminderActivity')||document.querySelector('#homePage');
 if(anchor?.parentNode)anchor.parentNode.insertBefore(panel,anchor.nextSibling);else document.body.appendChild(panel);
 const q=s=>panel.querySelector(s);
 let transactions=read(BUDGET_KEY,[]),contacts=read(CONTACT_KEY,[]);
 q('#cpBudgetDate').value=today();q('#cpContactDate').value=today();
 function save(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch(e){alert('Browser storage is full. Export or remove some saved data, then try again.');return false}}
 function drawBudget(){
  const month=today().slice(0,7),current=transactions.filter(x=>x.date?.slice(0,7)===month);
  const income=current.filter(x=>x.type==='income').reduce((n,x)=>n+Number(x.amount),0),expense=current.filter(x=>x.type==='expense').reduce((n,x)=>n+Number(x.amount),0);
  q('#cpBudgetSummary').innerHTML=[['Income',income,'text-emerald-700'],['Spending',expense,'text-rose-600'],['Balance',income-expense,income-expense<0?'text-rose-600':'text-slate-900']].map(([label,value,color])=>'<div class="rounded-lg bg-white p-2 dark:bg-slate-900"><p class="text-[10px] text-slate-500">'+label+'</p><p class="mt-1 break-all text-xs font-extrabold '+color+'">'+money(value)+'</p></div>').join('');
  q('#cpBudgetList').innerHTML=transactions.slice().sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id)).slice(0,12).map(x=>'<div class="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900"><span class="min-w-0 flex-1"><b class="block truncate text-xs">'+esc(x.title)+'</b><small class="text-[10px] text-slate-400">'+esc(dateText(x.date))+'</small></span><b class="shrink-0 text-xs '+(x.type==='income'?'text-emerald-700':'text-rose-600')+'">'+(x.type==='income'?'+':'−')+money(x.amount)+'</b><button type="button" data-budget-delete="'+esc(x.id)+'" class="px-1 text-xs text-rose-500" aria-label="Delete transaction">✕</button></div>').join('')||'<p class="rounded-lg bg-white p-3 text-xs text-slate-500 dark:bg-slate-900">No transactions yet. Add your first income or expense.</p>';
  q('#cpBudgetList').querySelectorAll('[data-budget-delete]').forEach(b=>b.addEventListener('click',()=>{transactions=transactions.filter(x=>x.id!==b.dataset.budgetDelete);if(save(BUDGET_KEY,transactions))drawBudget()}));
 }
 function drawContacts(){
  contacts.sort((a,b)=>a.date.localeCompare(b.date));
  q('#cpContactList').innerHTML=contacts.map(x=>'<div class="flex items-start gap-2 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900"><input type="checkbox" data-contact-done="'+esc(x.id)+'" '+(x.done?'checked':'')+' aria-label="Mark follow-up complete" class="mt-1 h-4 w-4 accent-emerald-600"><span class="min-w-0 flex-1"><b class="block text-xs '+(x.done?'line-through opacity-50':'')+'">'+esc(x.name)+'</b>'+(x.reason?'<small class="block text-[11px] text-slate-500">'+esc(x.reason)+'</small>':'')+(x.phone?'<small class="block text-[11px] text-slate-400">'+esc(x.phone)+'</small>':'')+'<small class="mt-1 block text-[10px] '+(!x.done&&x.date<today()?'text-rose-600':'text-slate-400')+'">'+(x.done?'Completed · ':x.date<today()?'Overdue · ':'Due · ')+esc(dateText(x.date))+'</small></span><button type="button" data-contact-delete="'+esc(x.id)+'" class="px-1 text-xs text-rose-500" aria-label="Delete follow-up">✕</button></div>').join('')||'<p class="rounded-lg bg-white p-3 text-xs text-slate-500 dark:bg-slate-900">No follow-ups saved. Add someone you want to reconnect with.</p>';
  q('#cpContactList').querySelectorAll('[data-contact-done]').forEach(b=>b.addEventListener('change',()=>{const x=contacts.find(c=>c.id===b.dataset.contactDone);if(x){x.done=b.checked;if(save(CONTACT_KEY,contacts))drawContacts()}}));
  q('#cpContactList').querySelectorAll('[data-contact-delete]').forEach(b=>b.addEventListener('click',()=>{contacts=contacts.filter(x=>x.id!==b.dataset.contactDelete);if(save(CONTACT_KEY,contacts))drawContacts()}));
 }
 q('#cpBudgetForm').addEventListener('submit',e=>{e.preventDefault();const amount=Number(q('#cpBudgetAmount').value);if(!Number.isFinite(amount)||amount<=0)return;transactions.unshift({id:Date.now().toString(36)+Math.random().toString(36).slice(2,7),title:q('#cpBudgetTitle').value.trim(),amount,type:q('#cpBudgetType').value,date:q('#cpBudgetDate').value});if(save(BUDGET_KEY,transactions)){q('#cpBudgetForm').reset();q('#cpBudgetDate').value=today();drawBudget()}});
 q('#cpContactForm').addEventListener('submit',e=>{e.preventDefault();const name=q('#cpContactName').value.trim();if(!name)return;contacts.unshift({id:Date.now().toString(36)+Math.random().toString(36).slice(2,7),name,phone:q('#cpContactPhone').value.trim(),reason:q('#cpContactReason').value.trim(),date:q('#cpContactDate').value,done:false});if(save(CONTACT_KEY,contacts)){q('#cpContactForm').reset();q('#cpContactDate').value=today();drawContacts()}});
 drawBudget();drawContacts();
})();