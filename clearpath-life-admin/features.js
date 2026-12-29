/* ClearPath 2.7: backend reminder planner and activity history */
(function(){
 const panel=document.createElement('section');
 panel.id='cpReminderActivity';
 panel.className='surface mt-5 grid gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 lg:grid-cols-2 dark:bg-slate-900';
 panel.innerHTML=
  '<article class="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">'+
  '<p class="text-xs font-bold uppercase tracking-widest text-sky-700">Stay ahead</p>'+
  '<h3 class="display mt-1 text-lg font-extrabold">Smart reminder planner</h3>'+
  '<p class="mt-1 text-xs text-slate-500">Save dated reminders to your Node.js backend and track what is still pending.</p>'+
  '<form id="cpReminderForm" class="mt-3 grid gap-2 sm:grid-cols-[1fr_150px_auto]">'+
  '<input id="cpReminderTitle" maxlength="100" required placeholder="e.g. Pay electricity bill" class="min-w-0 rounded-lg border bg-white px-3 py-2 text-sm dark:bg-slate-900">'+
  '<input id="cpReminderDate" type="date" required class="rounded-lg border bg-white px-3 py-2 text-sm dark:bg-slate-900">'+
  '<button class="rounded-lg bg-[#101b2d] px-3 py-2 text-xs font-bold text-white">Add reminder</button></form>'+
  '<div id="cpReminderList" class="mt-3 max-h-64 space-y-2 overflow-y-auto"><p class="text-xs text-slate-500">Connecting to backend…</p></div>'+
  '<p class="mt-2 text-[11px] text-slate-400">Reminders are stored on this local backend. This version does not send push or email notifications.</p></article>'+
  '<article class="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">'+
  '<p class="text-xs font-bold uppercase tracking-widest text-violet-700">Workspace history</p>'+
  '<h3 class="display mt-1 text-lg font-extrabold">Backend activity log</h3>'+
  '<p class="mt-1 text-xs text-slate-500">A recent record of reminders and workspace actions saved by the server.</p>'+
  '<div id="cpActivityList" class="mt-4 max-h-72 space-y-2 overflow-y-auto"><p class="text-xs text-slate-500">Loading activity…</p></div>'+
  '<button id="cpActivityRefresh" type="button" class="mt-3 rounded-lg border px-3 py-2 text-xs font-bold">Refresh history ↻</button></article>';
 const anchor=document.querySelector('#cpBackendPanel')||document.querySelector('#cpPersonalGrowth')||document.querySelector('#homePage');
 if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(panel,anchor.nextSibling);
 const q=s=>panel.querySelector(s);
 let reminders=[];
 async function api(url,options={}){
  const response=await fetch(url,{...options,headers:{'Content-Type':'application/json',...(options.headers||{})}});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.error||'Backend request failed.');
  return data;
 }
 async function log(event){
  try{await api('/api/activity',{method:'POST',body:JSON.stringify({event})});await drawActivity()}catch(e){}
 }
 function drawReminders(){
  const rows=reminders.slice().sort((a,b)=>a.completed-b.completed||a.date.localeCompare(b.date));
  q('#cpReminderList').innerHTML=rows.map(r=>
   '<div class="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">'+
   '<input type="checkbox" data-reminder-done="'+esc(r.id)+'" '+(r.completed?'checked':'')+' aria-label="Complete '+esc(r.title)+'" class="h-4 w-4 accent-emerald-600">'+
   '<span class="min-w-0 flex-1 text-xs font-semibold '+(r.completed?'line-through opacity-50':'')+'">'+esc(r.title)+'</span>'+
   '<span class="shrink-0 text-[11px] text-slate-400">'+esc(prettyDate(r.date))+'</span></div>'
  ).join('')||'<p class="rounded-lg bg-white p-3 text-xs text-slate-500 dark:bg-slate-900">No reminders yet. Add a date to get started.</p>';
  q('#cpReminderList').querySelectorAll('[data-reminder-done]').forEach(input=>input.addEventListener('change',async()=>{
   const item=reminders.find(x=>x.id===input.dataset.reminderDone);if(!item)return;
   try{await api('/api/reminders/'+encodeURIComponent(item.id),{method:'PATCH',body:JSON.stringify({completed:input.checked})});item.completed=input.checked;drawReminders();await log((input.checked?'Completed reminder: ':'Reopened reminder: ')+item.title);toast(input.checked?'Reminder completed.':'Reminder reopened.')}
   catch(e){input.checked=!input.checked;toast(e.message)}
  }));
 }
 async function drawActivity(){
  const result=await api('/api/activity');
  const events=Array.isArray(result.events)?result.events:[];
  q('#cpActivityList').innerHTML=events.slice(0,12).map(e=>
   '<div class="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900"><p class="text-xs font-semibold">'+esc(e.event)+'</p><p class="mt-1 text-[10px] text-slate-400">'+esc(new Date(e.createdAt).toLocaleString(APP_LOCALE,{timeZone:APP_TIME_ZONE}))+'</p></div>'
  ).join('')||'<p class="text-xs text-slate-500">No backend activity recorded yet.</p>';
 }
 q('#cpReminderForm').addEventListener('submit',async e=>{
  e.preventDefault();const title=q('#cpReminderTitle').value.trim(),date=q('#cpReminderDate').value;
  if(!title||!date)return;
  try{
   const result=await api('/api/reminders',{method:'POST',body:JSON.stringify({title,date})});
   reminders.push(result.reminder);drawReminders();q('#cpReminderForm').reset();q('#cpReminderDate').value=today();
   await log('Added reminder: '+title);toast('Reminder saved to the backend.');
  }catch(error){toast(error.message)}
 });
 q('#cpActivityRefresh').addEventListener('click',()=>drawActivity().catch(e=>toast(e.message)));
 q('#cpReminderDate').value=today();
 Promise.all([api('/api/reminders'),drawActivity()]).then(([result])=>{reminders=Array.isArray(result.reminders)?result.reminders:[];drawReminders()}).catch(error=>{
  q('#cpReminderList').innerHTML='<p class="text-xs text-amber-700">Start the Node.js server to use backend reminders.</p>';
  q('#cpActivityList').innerHTML='<p class="text-xs text-amber-700">Backend activity history is unavailable until the server is running.</p>';
 });
})();