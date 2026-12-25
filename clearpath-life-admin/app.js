const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const KEY='clearpath-items-v1';let items=loadItems(),page='home',editingId=null;
function loadItems(){try{return JSON.parse(localStorage.getItem(KEY))||[]}catch{return []}}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(items));return true}catch{toast('Browser storage is full. Export your data to keep a backup.');return false}}
function uid(){return crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2)}
const APP_LOCALE='en-NG',APP_TIME_ZONE='Africa/Lagos',APP_CURRENCY='NGN';
function lagosDateParts(date=new Date()){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:APP_TIME_ZONE,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);return Object.fromEntries(parts.filter(p=>p.type!=='literal').map(p=>[p.type,p.value]))}
function today(){const p=lagosDateParts();return p.year+'-'+p.month+'-'+p.day}
function lagosDate(dateString){return new Date(dateString+'T12:00:00+01:00')}
function prettyDate(d){if(!d)return 'No due date';const date=lagosDate(d),year=Number(d.slice(0,4))!==Number(lagosDateParts().year)?'numeric':undefined;return date.toLocaleDateString(APP_LOCALE,{timeZone:APP_TIME_ZONE,day:'numeric',month:'short',year})}
function money(n){return new Intl.NumberFormat(APP_LOCALE,{style:'currency',currency:APP_CURRENCY,maximumFractionDigits:2}).format(Number(n)||0)}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('on');clearTimeout(window.__toastTimer);window.__toastTimer=setTimeout(()=>t.classList.remove('on'),2600)}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function typeName(t){return {task:'Task',bill:'Bill / renewal',goal:'Goal'}[t]||'Task'}
function typeColor(t){return t==='bill'?'bg-amber-50 text-amber-700':t==='goal'?'bg-violet-50 text-violet-700':'bg-emerald-50 text-emerald-700'}
function saveItem(e){e.preventDefault();const title=$('#itemTitle').value.trim();if(!title)return;const type=$('#itemType').value;const data={id:editingId||uid(),title,type,date:$('#itemDate').value,notes:$('#itemNotes').value.trim(),amount:type==='bill'?$('#itemAmount').value:'',progress:type==='goal'?Number($('#itemProgress').value):0,done:editingId?!!items.find(x=>x.id===editingId)?.done:false,created:editingId?items.find(x=>x.id===editingId)?.created||Date.now():Date.now()};if(editingId)items=items.map(x=>x.id===editingId?data:x);else items.unshift(data);persist();closeModal();render();toast(editingId?'Item updated.':'Saved — one less thing to remember.')}
function openModal(type='task',id=null){editingId=id;const item=id?items.find(x=>x.id===id):null;$('#itemForm').reset();$('#modalTitle').textContent=item?'Edit item':'Capture an item';$('#itemTitle').value=item?.title||'';$('#itemType').value=item?.type||type;$('#itemDate').value=item?.date||'';$('#itemNotes').value=item?.notes||'';$('#itemAmount').value=item?.amount||'';$('#itemProgress').value=item?.progress||0;toggleFields();$('#modal').classList.remove('hidden');$('#modal').classList.add('flex');setTimeout(()=>$('#itemTitle').focus(),50)}
function closeModal(){$('#modal').classList.add('hidden');$('#modal').classList.remove('flex');editingId=null}
function toggleFields(){const t=$('#itemType').value;$('#amountWrap').classList.toggle('hidden',t!=='bill');$('#goalWrap').classList.toggle('hidden',t!=='goal');$('#progressLabel').textContent=$('#itemProgress').value+'%'}
function setPage(next){page=next;$('#homePage').classList.toggle('hidden',next!=='home');$('#listPage').classList.toggle('hidden',next==='home');$$('[data-page]').forEach(b=>{b.classList.toggle('active',b.dataset.page===next);b.classList.toggle('text-slate-500',b.dataset.page!==next);b.classList.toggle('font-bold',b.dataset.page===next)});const labels={tasks:['Tasks & plans','Get it out of your head and into your plan.','MAKE IT MANAGEABLE'],bills:['Bills & renewals','Stay ahead of payments and important renewals.','NO MORE SURPRISES'],goals:['Goals','Keep the things that matter moving forward.','YOUR FUTURE, IN PROGRESS']};if(next!=='home'){const l=labels[next];$('#heading').textContent=l[0];$('#listHeading').textContent=l[0];$('#listDescription').textContent=l[1];$('#listEyebrow').textContent=l[2];renderList()}else $('#heading').textContent='Make room for life.';$('#sidebar').classList.add('-translate-x-full')}
function taskRow(x){return '<div class="surface flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-3"><input aria-label="Mark '+esc(x.title)+' complete" type="checkbox" data-done="'+x.id+'" '+(x.done?'checked':'')+' class="task-check h-4 w-4 accent-emerald-600"><span class="min-w-0 flex-1 text-sm font-semibold">'+esc(x.title)+'</span><span class="hidden text-[11px] text-slate-400 sm:block">'+prettyDate(x.date)+'</span><button data-edit="'+x.id+'" aria-label="Edit '+esc(x.title)+'" class="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100">✎</button></div>'}
function renderHome(){const tasks=items.filter(x=>x.type==='task'),open=tasks.filter(x=>!x.done),bills=items.filter(x=>x.type==='bill'&&!x.done).sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')),goals=items.filter(x=>x.type==='goal');$('#focusCount').textContent=open.length;$('#upcomingCount').textContent=bills.length;$('#goalCount').textContent=goals.length;const complete=tasks.length?Math.round(tasks.filter(x=>x.done).length/tasks.length*100):0;$('#momentum').textContent=complete+'%';$('#momentumBar').style.width=complete+'%';$('#todayTasks').innerHTML=open.slice().sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')).slice(0,5).map(taskRow).join('');$('#emptyTasks').classList.toggle('hidden',open.length>0);$('#upcomingList').innerHTML=bills.slice(0,4).map(x=>'<div class="flex items-center gap-3"><span class="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 text-amber-700">◷</span><div class="min-w-0 flex-1"><p class="truncate text-sm font-bold">'+esc(x.title)+'</p><p class="text-xs text-slate-400">'+prettyDate(x.date)+'</p></div><b class="text-xs">'+(x.amount?esc(money(x.amount)):'')+'</b></div>').join('')||'<p class="rounded-xl bg-slate-50 p-4 text-sm text-slate-500 dark:bg-slate-800">No bills tracked yet. Add a renewal or payment date to stay ahead.</p>';$('#goalPreview').innerHTML=goals.slice(0,3).map(x=>'<div class="rounded-xl bg-violet-50/70 p-4 dark:bg-violet-400/10"><div class="flex justify-between gap-2"><p class="text-sm font-bold">'+esc(x.title)+'</p><span class="text-xs font-bold text-violet-700">'+x.progress+'%</span></div><div class="mt-3 h-1.5 rounded-full bg-violet-100 dark:bg-slate-700"><div class="h-full rounded-full bg-violet-500" style="width:'+x.progress+'%"></div></div><button data-edit="'+x.id+'" class="mt-3 text-xs font-bold text-violet-700">Update goal ↗</button></div>').join('')||'<p class="text-sm text-slate-500">What would you love to make progress on? Add your first goal.</p>';bindDynamic()}
function renderList(){const kind={tasks:'task',bills:'bill',goals:'goal'}[page];let arr=items.filter(x=>x.type===kind);const q=$('#filterInput').value.toLowerCase().trim();if(q)arr=arr.filter(x=>(x.title+' '+x.notes).toLowerCase().includes(q));if($('#sortSelect').value==='created')arr.sort((a,b)=>b.created-a.created);else arr.sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999'));$('#listContent').innerHTML=arr.map(x=>'<article class="surface lift rounded-2xl border border-slate-200/80 bg-white p-5"><div class="flex items-start justify-between gap-3"><span class="pill px-3 py-1 text-[10px] font-bold '+typeColor(x.type)+'">'+typeName(x.type)+'</span><button data-edit="'+x.id+'" class="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100" aria-label="Edit item">✎</button></div><div class="mt-4 flex items-start gap-3"><input data-done="'+x.id+'" type="checkbox" '+(x.done?'checked':'')+' class="mt-1 h-4 w-4 accent-emerald-600" aria-label="Mark complete"><div class="min-w-0 flex-1"><h3 class="font-bold '+(x.done?'line-through opacity-50':'')+'">'+esc(x.title)+'</h3><p class="mt-1 text-xs text-slate-400">'+prettyDate(x.date)+(x.type==='bill'&&x.amount?' · '+esc(money(x.amount)):'')+'</p>'+(x.notes?'<p class="mt-3 whitespace-pre-wrap text-sm leading-5 text-slate-500">'+esc(x.notes)+'</p>':'')+(x.type==='goal'?'<div class="mt-4"><div class="mb-1 flex justify-between text-xs"><span>Progress</span><b>'+x.progress+'%</b></div><div class="h-1.5 rounded-full bg-slate-100"><div class="h-full rounded-full bg-violet-500" style="width:'+x.progress+'%"></div></div></div>':'')+'</div></div><div class="mt-5 flex justify-between border-t border-slate-100 pt-3 dark:border-slate-700"><span class="text-[11px] text-slate-400">'+(x.done?'Completed':'In progress')+'</span><button data-delete="'+x.id+'" class="text-xs font-bold text-rose-500">Delete</button></div></article>').join('');$('#listEmpty').classList.toggle('hidden',arr.length>0);$('#listContent').classList.toggle('hidden',arr.length===0);bindDynamic()}
function render(){renderHome();if(page!=='home')renderList()}
function bindDynamic(){$$('[data-edit]').forEach(b=>b.onclick=()=>openModal(items.find(x=>x.id===b.dataset.edit)?.type||'task',b.dataset.edit));$$('[data-done]').forEach(c=>c.onchange=()=>{const x=items.find(x=>x.id===c.dataset.done);if(x){x.done=c.checked;persist();render();toast(x.done?'Nice work — marked complete.':'Item reopened.')}});$$('[data-delete]').forEach(b=>b.onclick=()=>{const x=items.find(x=>x.id===b.dataset.delete);if(!x)return;if(confirm('Delete “'+x.title+'”? This cannot be undone.')){items=items.filter(i=>i.id!==x.id);persist();render();toast('Item deleted.')}});$$('[data-goto]').forEach(b=>b.onclick=()=>setPage(b.dataset.goto))}
$('#itemForm').addEventListener('submit',saveItem);$('#itemType').addEventListener('change',toggleFields);$('#itemProgress').addEventListener('input',toggleFields);$('#modalClose').onclick=closeModal;$('#cancelModal').onclick=closeModal;$('#addOpen').onclick=()=>openModal(page==='home'?'task':({tasks:'task',bills:'bill',goals:'goal'}[page]||'task'));$('#heroAdd').onclick=()=>openModal('task');$('#emptyAdd').onclick=()=>openModal(({tasks:'task',bills:'bill',goals:'goal'}[page]||'task'));$('#jumpTasks').onclick=()=>setPage('tasks');$$('[data-page]').forEach(b=>b.onclick=()=>setPage(b.dataset.page));$('#filterInput').addEventListener('input',renderList);$('#sortSelect').addEventListener('change',renderList);
$('#menu').onclick=()=>$('#sidebar').classList.toggle('-translate-x-full');$('#dailyPrompt').onclick=()=>{const prompts=['Choose one thing that would make tomorrow easier.','Two focused minutes can break the starting barrier.','You are allowed to do the important thing slowly.','Progress is a direction, not a perfect streak.','If it takes less than two minutes, consider doing it now.'];toast(prompts[new Date().getDate()%prompts.length])};
$('#theme').onclick=()=>{const dark=document.documentElement.classList.toggle('dark');localStorage.setItem('clearpath-theme',dark?'dark':'light');$('#theme').textContent=dark?'☀':'☾'};if(localStorage.getItem('clearpath-theme')==='dark'){document.documentElement.classList.add('dark');$('#theme').textContent='☀'}
function openSearch(){$('#searchModal').classList.remove('hidden');$('#searchModal').classList.add('flex');$('#searchInput').focus()}function closeSearch(){$('#searchModal').classList.add('hidden');$('#searchModal').classList.remove('flex')}$('#searchOpen').onclick=openSearch;$('#searchInput').addEventListener('input',e=>{const q=e.target.value.toLowerCase().trim();const found=q?items.filter(x=>(x.title+' '+x.notes+' '+typeName(x.type)).toLowerCase().includes(q)).slice(0,8):[];$('#searchResults').innerHTML=found.map(x=>'<button data-result="'+x.id+'" class="flex w-full items-center justify-between rounded-xl bg-slate-50 p-3 text-left text-sm dark:bg-slate-800"><span class="font-semibold">'+esc(x.title)+'</span><span class="text-xs text-slate-400">'+typeName(x.type)+'</span></button>').join('')||(q?'<p class="p-3 text-sm text-slate-500">No matches yet.</p>':'<p class="p-3 text-xs text-slate-400">Search everything you have saved.</p>');$$('[data-result]').forEach(b=>b.onclick=()=>{const x=items.find(i=>i.id===b.dataset.result);closeSearch();setPage(({task:'tasks',bill:'bills',goal:'goals'})[x.type]);$('#filterInput').value=x.title;renderList()})});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeModal();closeSearch()}if(e.key==='/'&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)){e.preventDefault();openSearch()}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}});
$('#searchModal').addEventListener('click',e=>{if(e.target.id==='searchModal')closeSearch()});$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal()});
$('#dateLine').textContent=new Date().toLocaleDateString(APP_LOCALE,{timeZone:APP_TIME_ZONE,weekday:'long',month:'long',day:'numeric'}).toUpperCase()+' · NIGERIA';render();


/* ClearPath upgrades: recurring items, data portability, weekly reflection */
const REVIEW_KEY='clearpath-weekly-review-v1';
const reviews=()=>{try{return JSON.parse(localStorage.getItem(REVIEW_KEY))||{}}catch{return {}}};
function exportBackup(){
 const payload={app:'ClearPath',version:1,exportedAt:new Date().toISOString(),items,reviews:reviews()};
 const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='clearpath-backup-'+today()+'.json';document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);toast('Backup downloaded to your device.');
}
$('#exportData').addEventListener('click',()=>{
 const panel=$('#backupModal');panel.classList.remove('hidden');panel.classList.add('flex');
});
function closeBackup(){$('#backupModal').classList.add('hidden');$('#backupModal').classList.remove('flex');$('#importFile').value=''}
$('#cancelBackup').addEventListener('click',closeBackup);
$('#importBackup').addEventListener('click',async()=>{
 const file=$('#importFile').files[0];if(!file){toast('Choose a ClearPath JSON backup first.');return}
 try{
  const data=JSON.parse(await file.text());
  if(data.app!=='ClearPath'||!Array.isArray(data.items)||!data.items.every(x=>x&&typeof x.id==='string'&&typeof x.title==='string'&&['task','bill','goal'].includes(x.type))){throw new Error('Invalid backup')}
  if(!confirm('Restore '+data.items.length+' items? This replaces your current ClearPath items.'))return;
  items=data.items;persist();
  if(data.reviews&&typeof data.reviews==='object')localStorage.setItem(REVIEW_KEY,JSON.stringify(data.reviews));
  closeBackup();render();toast('Backup restored successfully.');
 }catch(err){toast('That file is not a valid ClearPath backup.')}
});
$('#backupModal').addEventListener('click',e=>{if(e.target.id==='backupModal')closeBackup()});

function reviewKey(){const p=lagosDateParts(),d=new Date(Number(p.year),Number(p.month)-1,Number(p.day)),jan=new Date(d.getFullYear(),0,1);const week=Math.ceil((((d-jan)/86400000)+jan.getDay()+1)/7);return d.getFullYear()+'-W'+String(week).padStart(2,'0')}
function openReview(){
 const key=reviewKey(),all=reviews(),saved=all[key]||{};
 const done=items.filter(x=>x.type==='task'&&x.done).length;
 const open=items.filter(x=>x.type==='task'&&!x.done).length;
 const overdue=items.filter(x=>!x.done&&x.date&&x.date<today()).length;
 $('#reviewStats').innerHTML=[
  ['Tasks completed',done,'text-emerald-700'],
  ['Still on your list',open,'text-violet-700'],
  ['Past due',overdue,'text-rose-600']
 ].map(a=>'<div class="rounded-xl bg-slate-50 p-4 dark:bg-slate-800"><p class="text-xs text-slate-500">'+a[0]+'</p><p class="display mt-2 text-2xl font-extrabold '+a[2]+'">'+a[1]+'</p></div>').join('');
 $('#reviewWins').value=saved.wins||'';$('#reviewNext').value=saved.next||'';
 $('#reviewPanel').classList.remove('hidden');$('#reviewPanel').scrollIntoView({behavior:'smooth',block:'start'});
}
$('#weeklyReview').addEventListener('click',openReview);
$('#closeReview').addEventListener('click',()=>$('#reviewPanel').classList.add('hidden'));
$('#saveReview').addEventListener('click',()=>{
 const all=reviews();all[reviewKey()]={wins:$('#reviewWins').value.trim(),next:$('#reviewNext').value.trim(),updatedAt:new Date().toISOString()};
 localStorage.setItem(REVIEW_KEY,JSON.stringify(all));toast('Your weekly reflection is saved on this device.');
});

const originalSaveItem=saveItem;
saveItem=function(e){
 const before=editingId?items.find(x=>x.id===editingId):null;
 originalSaveItem(e);
 if(before&&before.repeat&&items.some(x=>x.id===before.id)){
  const current=items.find(x=>x.id===before.id);if(current)current.repeat=before.repeat;
 }
};
const repeatLabel=document.createElement('label');
repeatLabel.className='mt-4 block text-xs font-bold';
repeatLabel.innerHTML='Repeat <select id="itemRepeat" class="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm"><option value="none">Does not repeat</option><option value="weekly">Every week</option><option value="monthly">Every month</option><option value="yearly">Every year</option></select>';
$('#itemDate').closest('label').parentElement.insertAdjacentElement('afterend',repeatLabel);
const baseOpenModal=openModal;
openModal=function(type='task',id=null){
 baseOpenModal(type,id);
 $('#itemRepeat').value=(id&&items.find(x=>x.id===id)?.repeat)||'none';
};
const baseSaveItem=saveItem;
saveItem=function(e){
 e.preventDefault();
 const title=$('#itemTitle').value.trim();if(!title)return;
 const type=$('#itemType').value;
 const prior=editingId?items.find(x=>x.id===editingId):null;
 const data={id:editingId||uid(),title,type,date:$('#itemDate').value,notes:$('#itemNotes').value.trim(),amount:type==='bill'?$('#itemAmount').value:'',progress:type==='goal'?Number($('#itemProgress').value):0,done:prior?!!prior.done:false,created:prior?.created||Date.now(),repeat:$('#itemRepeat').value};
 if(editingId)items=items.map(x=>x.id===editingId?data:x);else items.unshift(data);
 persist();closeModal();render();toast(data.repeat!=='none'?'Repeating item saved. Future occurrences are shown as a schedule rule.':prior?'Item updated.':'Saved — one less thing to remember.');
};
const baseRenderList=renderList;
renderList=function(){
 baseRenderList();
 const kind={tasks:'task',bills:'bill',goals:'goal'}[page];
 const repeatItems=items.filter(x=>x.type===kind&&x.repeat&&x.repeat!=='none');
 if(repeatItems.length){
  const note=document.createElement('p');note.className='md:col-span-2 xl:col-span-3 text-xs text-slate-400';
  note.textContent='↻ '+repeatItems.length+' repeating item'+(repeatItems.length===1?'':'s')+' · recurrence is saved as a rule; automatic reminders and auto-generation require a future backend.';
  $('#listContent').prepend(note);
 }
};


/* ClearPath 2.1: focus mode, smart local insights, upcoming timeline */
$('#focusToggle').addEventListener('click',()=>{
 const enabled=document.body.classList.toggle('clearpath-focus');
 let style=$('#clearpathFocusStyles');
 if(!style){style=document.createElement('style');style.id='clearpathFocusStyles';style.textContent='body.clearpath-focus #sidebar,body.clearpath-focus header,body.clearpath-focus footer,body.clearpath-focus #insightsSection{display:none!important}body.clearpath-focus main{padding-left:0!important}body.clearpath-focus #homePage{max-width:1050px;margin:auto}body.clearpath-focus #listPage{max-width:1050px;margin:auto}';document.head.appendChild(style)}
 $('#focusToggle').textContent=enabled?'Exit focus ↙':'Focus mode ◉';
 toast(enabled?'Focus mode enabled':'Focus mode disabled');
});
function renderInsights(){
 const open=items.filter(x=>x.type==='task'&&!x.done);
 const overdue=items.filter(x=>!x.done&&x.date&&x.date<today());
 const upcoming=items.filter(x=>!x.done&&x.date&&x.date>=today()).sort((a,b)=>a.date.localeCompare(b.date));
 const top=upcoming[0];
 const cards=[
  {label:'Past-due items',value:String(overdue.length),detail:overdue.length?'Start with: '+overdue.slice(0,2).map(x=>x.title).join(', '):'You have no overdue items.',tone:overdue.length?'text-rose-600':'text-emerald-700'},
  {label:'Open tasks',value:String(open.length),detail:open.length?'Pick one task and give it 15 focused minutes.':'Your task list is clear. Nice work.',tone:'text-violet-700'},
  {label:'Next deadline',value:top?prettyDate(top.date):'All clear',detail:top?top.title:'Add a due date to see what is coming next.',tone:'text-amber-700'}
 ];
 $('#insightsGrid').innerHTML=cards.map(c=>'<article class="rounded-xl bg-slate-50 p-4 dark:bg-slate-800"><p class="text-xs font-semibold text-slate-500">'+esc(c.label)+'</p><p class="display mt-2 text-2xl font-extrabold '+c.tone+'">'+esc(c.value)+'</p><p class="mt-2 text-xs leading-5 text-slate-500">'+esc(c.detail)+'</p></article>').join('');
}
$('#refreshInsights').addEventListener('click',()=>{renderInsights();toast('Insights refreshed from your saved items.')});
function openTimeline(){
 const list=items.filter(x=>!x.done&&x.date).sort((a,b)=>a.date.localeCompare(b.date));
 $('#calendarList').innerHTML=list.map(x=>'<article class="flex items-start gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800"><div class="min-w-16 rounded-lg bg-white px-3 py-2 text-center dark:bg-slate-700"><b class="block text-xs">'+esc(lagosDate(x.date).toLocaleDateString(APP_LOCALE,{timeZone:APP_TIME_ZONE,month:'short'}).toUpperCase())+'</b><b class="display text-xl">'+esc(lagosDate(x.date).getDate())+'</b></div><div class="min-w-0 flex-1"><p class="font-bold">'+esc(x.title)+'</p><p class="mt-1 text-xs text-slate-500">'+esc(typeName(x.type))+' · '+esc(prettyDate(x.date))+(x.repeat&&x.repeat!=='none'?' · repeats '+esc(x.repeat):'')+'</p>'+(x.notes?'<p class="mt-2 text-xs text-slate-500">'+esc(x.notes)+'</p>':'')+'</div><button data-timeline-edit="'+x.id+'" class="text-xs font-bold text-emerald-700">Edit</button></article>').join('')||'<p class="rounded-xl bg-slate-50 p-5 text-sm text-slate-500 dark:bg-slate-800">No dated open items yet. Add a due date to a task, bill, or goal to build your timeline.</p>';
 $('#calendarModal').classList.remove('hidden');$('#calendarModal').classList.add('flex');
 $$('[data-timeline-edit]').forEach(b=>b.onclick=()=>{closeTimeline();const x=items.find(i=>i.id===b.dataset.timelineEdit);if(x)openModal(x.type,x.id)});
}
function closeTimeline(){$('#calendarModal').classList.add('hidden');$('#calendarModal').classList.remove('flex')}
$('#timelineOpen').addEventListener('click',openTimeline);
$('#closeCalendar').addEventListener('click',closeTimeline);
$('#calendarModal').addEventListener('click',e=>{if(e.target.id==='calendarModal')closeTimeline()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeTimeline()});
const previousRender=render;
render=function(){previousRender();renderInsights()};
renderInsights();

/* ClearPath 2.2: focus timer, daily habit streak, CSV export */
(function(){
 const toolsPanel=document.createElement('section');
 toolsPanel.id='clearpathTools';
 toolsPanel.className='surface mt-5 grid gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 sm:grid-cols-2 dark:bg-slate-900';
 toolsPanel.innerHTML=
 '<article class="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">'+
 '<p class="text-xs font-bold uppercase tracking-widest text-violet-600">Deep work</p>'+
 '<h3 class="display mt-1 text-lg font-extrabold">Focus timer</h3>'+
 '<p id="cpTimer" class="display my-4 text-4xl font-extrabold tabular-nums">25:00</p>'+
 '<div class="flex flex-wrap gap-2"><button id="cpTimerStart" class="rounded-lg bg-[#101b2d] px-3 py-2 text-xs font-bold text-white">Start</button><button id="cpTimerReset" class="rounded-lg border px-3 py-2 text-xs font-bold">Reset</button><select id="cpTimerLength" aria-label="Focus session length" class="rounded-lg border bg-transparent px-2 text-xs"><option value="25">25 min</option><option value="15">15 min</option><option value="45">45 min</option><option value="60">60 min</option></select></div>'+
 '<p class="mt-3 text-xs text-slate-500">A simple countdown for one uninterrupted work session.</p></article>'+
 '<article class="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">'+
 '<p class="text-xs font-bold uppercase tracking-widest text-emerald-700">Daily consistency</p>'+
 '<h3 class="display mt-1 text-lg font-extrabold">Daily check-in</h3>'+
 '<p id="cpHabitStatus" class="mt-3 text-sm text-slate-500">Build a small daily habit by checking in once a day.</p>'+
 '<p class="my-3"><strong id="cpHabitStreak" class="display text-3xl">0</strong> <span class="text-xs text-slate-500">day streak</span></p>'+
 '<button id="cpHabitCheck" class="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white">Complete today</button>'+
 '<p class="mt-3 text-xs text-slate-500">Your check-ins are saved on this device.</p></article>';
 const anchor=document.querySelector('#insightsSection')||document.querySelector('#homePage');
 if(anchor)anchor.parentNode.insertBefore(toolsPanel,anchor);
 let remaining=25*60, timer=null;
 const timerText=toolsPanel.querySelector('#cpTimer'), start=toolsPanel.querySelector('#cpTimerStart'), length=toolsPanel.querySelector('#cpTimerLength');
 function showTime(){timerText.textContent=String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0')}
 function stopTimer(){if(timer){clearInterval(timer);timer=null}start.textContent='Start'}
 start.addEventListener('click',()=>{
  if(timer){clearInterval(timer);timer=null;start.textContent='Resume';return}
  if(remaining<=0)remaining=Number(length.value)*60;
  start.textContent='Pause';
  timer=setInterval(()=>{remaining--;showTime();if(remaining<=0){clearInterval(timer);timer=null;start.textContent='Start';toast('Focus session complete. Take a short break!')}},1000);
 });
 toolsPanel.querySelector('#cpTimerReset').addEventListener('click',()=>{stopTimer();remaining=Number(length.value)*60;showTime()});
 length.addEventListener('change',()=>{stopTimer();remaining=Number(length.value)*60;showTime()});
 showTime();
 const HABIT_KEY='clearpath-daily-checkins-v1';
 function readDays(){try{return JSON.parse(localStorage.getItem(HABIT_KEY))||[]}catch{return []}}
 function streak(days){const set=new Set(days),p=lagosDateParts(),d=new Date(Number(p.year),Number(p.month)-1,Number(p.day));let count=0;if(!set.has(today()))d.setDate(d.getDate()-1);while(set.has(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'))){count++;d.setDate(d.getDate()-1)}return count}
 function renderHabit(){
  const days=readDays(),done=days.includes(today());
  toolsPanel.querySelector('#cpHabitStreak').textContent=streak(days);
  toolsPanel.querySelector('#cpHabitStatus').textContent=done?'You have checked in today. Keep the momentum going!':'One small step today is enough to keep your streak alive.';
  const b=toolsPanel.querySelector('#cpHabitCheck');b.disabled=done;b.textContent=done?'Completed today ✓':'Complete today';b.classList.toggle('opacity-50',done);
 }
 toolsPanel.querySelector('#cpHabitCheck').addEventListener('click',()=>{const days=readDays();if(!days.includes(today()))days.push(today());localStorage.setItem(HABIT_KEY,JSON.stringify(days));renderHabit();toast('Daily check-in saved. Well done!')});
 renderHabit();
 const exportBtn=document.createElement('button');
 exportBtn.id='cpCsvExport';exportBtn.type='button';exportBtn.className='hidden rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-500 md:block dark:bg-slate-800';exportBtn.textContent='⇩ CSV';
 const backup=document.querySelector('#exportData');
 if(backup&&backup.parentNode)backup.parentNode.insertBefore(exportBtn,backup);
 exportBtn.addEventListener('click',()=>{
  const columns=['title','type','date','done','amount','progress','repeat','notes'];
  const quote=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
  const csv=[columns.join(','),...items.map(item=>columns.map(k=>quote(item[k])).join(','))].join('\r\n');
  const blob=new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8;'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='clearpath-export-'+today()+'.csv';document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);toast('CSV export downloaded.');
 });
})();

/* ClearPath 2.3: quick capture, weekly target, opt-in deadline alerts */
(function(){
 const panel=document.createElement('section');
 panel.id='cpGrowthTools';
 panel.className='surface mt-5 grid gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 sm:grid-cols-3 dark:bg-slate-900';
 panel.innerHTML=
 '<article class="rounded-xl bg-slate-50 p-4 dark:bg-slate-800"><p class="text-xs font-bold uppercase tracking-widest text-sky-700">Capture quickly</p><h3 class="display mt-1 text-lg font-extrabold">Quick add task</h3><form id="cpQuickForm" class="mt-3 flex gap-2"><input id="cpQuickTitle" maxlength="120" required placeholder="What needs doing?" class="min-w-0 flex-1 rounded-lg border bg-white px-3 py-2 text-sm dark:bg-slate-900"><button class="rounded-lg bg-[#101b2d] px-3 py-2 text-xs font-bold text-white">Add</button></form><p class="mt-2 text-xs text-slate-500">Adds a task straight to your list.</p></article>'+
 '<article class="rounded-xl bg-slate-50 p-4 dark:bg-slate-800"><p class="text-xs font-bold uppercase tracking-widest text-violet-700">Weekly momentum</p><h3 class="display mt-1 text-lg font-extrabold">Completion target</h3><div class="mt-3 flex items-center gap-2"><input id="cpWeeklyTarget" type="number" min="1" max="100" value="5" class="w-20 rounded-lg border bg-white px-3 py-2 text-sm dark:bg-slate-900"><span class="text-xs text-slate-500">tasks per week</span></div><p id="cpWeeklyCount" class="mt-3 text-sm font-semibold">0 / 5 completed</p><div class="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"><div id="cpWeeklyBar" class="h-full rounded-full bg-violet-600" style="width:0%"></div></div><p class="mt-2 text-xs text-slate-500">Counts tasks completed this week where completion timestamps exist.</p></article>'+
 '<article class="rounded-xl bg-slate-50 p-4 dark:bg-slate-800"><p class="text-xs font-bold uppercase tracking-widest text-amber-700">Stay ahead</p><h3 class="display mt-1 text-lg font-extrabold">Deadline alerts</h3><p class="mt-2 text-xs text-slate-500">Allow browser notifications for overdue items and deadlines due within 24 hours when ClearPath is open.</p><button id="cpEnableAlerts" class="mt-3 rounded-lg bg-amber-600 px-3 py-2 text-xs font-bold text-white">Enable notifications</button><p id="cpAlertStatus" class="mt-2 text-xs text-slate-500" aria-live="polite"></p></article>';
 const anchor=document.querySelector('#clearpathTools')||document.querySelector('#insightsSection')||document.querySelector('#homePage');
 if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(panel,anchor.nextSibling);
 panel.querySelector('#cpQuickForm').addEventListener('submit',e=>{
  e.preventDefault();const field=panel.querySelector('#cpQuickTitle'),title=field.value.trim();if(!title)return;
  items.unshift({id:uid(),title,type:'task',date:'',notes:'',amount:'',progress:0,done:false,created:Date.now(),repeat:'none'});
  persist();render();field.value='';toast('Task captured and added to your list.');
 });
 const TARGET_KEY='clearpath-weekly-completion-target-v1',targetInput=panel.querySelector('#cpWeeklyTarget');
 try{targetInput.value=String(Math.max(1,Math.min(100,Number(localStorage.getItem(TARGET_KEY))||5)))}catch(e){}
 function weekStart(){const p=lagosDateParts(),d=new Date(Number(p.year),Number(p.month)-1,Number(p.day));d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d.getTime()}
 function updateTarget(){
  const target=Math.max(1,Math.min(100,Number(targetInput.value)||5));
  const done=items.filter(x=>x.type==='task'&&x.done&&Number(x.completedAt||x.updatedAt||0)>=weekStart()).length;
  panel.querySelector('#cpWeeklyCount').textContent=done+' / '+target+' completed this week';
  panel.querySelector('#cpWeeklyBar').style.width=Math.min(100,Math.round(done/target*100))+'%';
  try{localStorage.setItem(TARGET_KEY,String(target))}catch(e){}
 }
 targetInput.addEventListener('change',updateTarget);
 const priorRender=render;render=function(){priorRender();updateTarget()};updateTarget();
 const alertButton=panel.querySelector('#cpEnableAlerts'),alertStatus=panel.querySelector('#cpAlertStatus');
 function checkDeadlines(){
  if(!('Notification' in window)||Notification.permission!=='granted')return;
  const now=new Date(),limit=new Date(now.getTime()+86400000);
  items.filter(x=>!x.done&&x.date).forEach(x=>{
   const due=new Date(x.date+'T23:59:00+01:00');
   if(due<=limit){
    const key='clearpath-alert-'+x.id+'-'+x.date;if(localStorage.getItem(key))return;
    new Notification(due<now?'ClearPath: overdue item':'ClearPath: deadline approaching',{body:x.title+' · '+(due<now?'Past due':'Due '+prettyDate(x.date))});
    localStorage.setItem(key,'1');
   }
  });
 }
 function updateAlertLabel(){
  if(!('Notification' in window)){alertStatus.textContent='Notifications are not supported in this browser.';alertButton.disabled=true;return}
  alertStatus.textContent=Notification.permission==='granted'?'Notifications enabled on this device.':'Permission: '+Notification.permission;
  alertButton.textContent=Notification.permission==='granted'?'Check deadlines now':'Enable notifications';
 }
 alertButton.addEventListener('click',async()=>{
  if(!('Notification' in window)){updateAlertLabel();return}
  if(Notification.permission==='default')await Notification.requestPermission();
  updateAlertLabel();if(Notification.permission==='granted'){checkDeadlines();toast('Deadline alerts checked. Keep ClearPath open for checks.')}
 });
 updateAlertLabel();if('Notification' in window&&Notification.permission==='granted')checkDeadlines();
})();

/* ClearPath 2.4: searchable Idea Vault and monthly Bills Snapshot */
(function(){
 const section=document.createElement('section');
 section.id='cpVaultAndBills';
 section.className='surface mt-5 grid gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 lg:grid-cols-2 dark:bg-slate-900';
 section.innerHTML=
 '<article class="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">'+
 '<p class="text-xs font-bold uppercase tracking-widest text-sky-700">Your second brain</p>'+
 '<h3 class="display mt-1 text-lg font-extrabold">Idea Vault</h3>'+
 '<p class="mt-1 text-xs text-slate-500">Save useful thoughts, plans and inspiration privately in this browser.</p>'+
 '<form id="cpVaultForm" class="mt-3 grid gap-2"><input id="cpVaultTitle" maxlength="100" required placeholder="Give your idea a title" class="rounded-lg border bg-white px-3 py-2 text-sm dark:bg-slate-900"><textarea id="cpVaultBody" maxlength="1500" rows="2" placeholder="Write your idea..." class="rounded-lg border bg-white px-3 py-2 text-sm dark:bg-slate-900"></textarea><div class="flex gap-2"><input id="cpVaultTag" maxlength="24" placeholder="Tag (optional)" class="min-w-0 flex-1 rounded-lg border bg-white px-3 py-2 text-sm dark:bg-slate-900"><button class="rounded-lg bg-[#101b2d] px-3 py-2 text-xs font-bold text-white">Save idea</button></div></form>'+
 '<input id="cpVaultSearch" type="search" placeholder="Search your ideas..." class="mt-3 w-full rounded-lg border bg-white px-3 py-2 text-sm dark:bg-slate-900">'+
 '<div id="cpVaultList" class="mt-3 max-h-64 space-y-2 overflow-y-auto"></div></article>'+
 '<article class="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">'+
 '<p class="text-xs font-bold uppercase tracking-widest text-emerald-700">Money overview</p>'+
 '<h3 class="display mt-1 text-lg font-extrabold">Bills Snapshot</h3>'+
 '<p class="mt-1 text-xs text-slate-500">A quick summary of bills dated in the current calendar month.</p>'+
 '<div id="cpBillSnapshot" class="mt-4 grid grid-cols-2 gap-3"></div>'+
 '<div id="cpBillSnapshotList" class="mt-3 space-y-2"></div>'+
 '<p class="mt-3 text-xs text-slate-400">Amounts are summed from your saved bill entries; this is not a bank balance or financial advice.</p></article>';
 const anchor=document.querySelector('#cpGrowthTools')||document.querySelector('#clearpathTools')||document.querySelector('#insightsSection')||document.querySelector('#homePage');
 if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(section,anchor.nextSibling);
 const KEY='clearpath-idea-vault-v1';
 function readIdeas(){try{const x=JSON.parse(localStorage.getItem(KEY));return Array.isArray(x)?x:[]}catch(e){return []}}
 function saveIdeas(x){localStorage.setItem(KEY,JSON.stringify(x))}
 const list=section.querySelector('#cpVaultList'),search=section.querySelector('#cpVaultSearch');
 function drawIdeas(){
  const q=search.value.trim().toLowerCase();
  const ideas=readIdeas().filter(x=>(x.title+' '+x.body+' '+x.tag).toLowerCase().includes(q)).sort((a,b)=>Number(b.pinned)-Number(a.pinned)||b.created-a.created);
  list.innerHTML=ideas.map(x=>'<div class="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900"><div class="flex items-start justify-between gap-2"><div class="min-w-0"><p class="break-words text-sm font-bold">'+esc(x.title)+'</p><p class="mt-1 whitespace-pre-wrap break-words text-xs text-slate-500">'+esc(x.body||'')+'</p>'+(x.tag?'<span class="mt-2 inline-block rounded-full bg-sky-100 px-2 py-1 text-[10px] font-semibold text-sky-800">'+esc(x.tag)+'</span>':'')+'</div><div class="flex shrink-0 gap-1"><button type="button" data-vault-pin="'+x.id+'" class="rounded-md border px-2 py-1 text-xs" aria-label="Toggle pin">'+(x.pinned?'★':'☆')+'</button><button type="button" data-vault-delete="'+x.id+'" class="rounded-md border px-2 py-1 text-xs" aria-label="Delete idea">×</button></div></div></div>').join('')||'<p class="rounded-lg bg-white p-3 text-xs text-slate-500 dark:bg-slate-900">No saved ideas yet. Capture your first thought above.</p>';
  list.querySelectorAll('[data-vault-pin]').forEach(b=>b.addEventListener('click',()=>{const a=readIdeas();const x=a.find(y=>y.id===b.dataset.vaultPin);if(x)x.pinned=!x.pinned;saveIdeas(a);drawIdeas()}));
  list.querySelectorAll('[data-vault-delete]').forEach(b=>b.addEventListener('click',()=>{if(!confirm('Delete this saved idea?'))return;saveIdeas(readIdeas().filter(x=>x.id!==b.dataset.vaultDelete));drawIdeas()}));
 }
 section.querySelector('#cpVaultForm').addEventListener('submit',e=>{
  e.preventDefault();const title=section.querySelector('#cpVaultTitle').value.trim();if(!title)return;
  const a=readIdeas();a.unshift({id:uid(),title,body:section.querySelector('#cpVaultBody').value.trim(),tag:section.querySelector('#cpVaultTag').value.trim(),pinned:false,created:Date.now()});saveIdeas(a);
  e.target.reset();drawIdeas();toast('Idea saved to your private vault on this device.');
 });
 search.addEventListener('input',drawIdeas);drawIdeas();
 function moneyTotal(rows){return rows.reduce((sum,x)=>{const n=Number(String(x.amount??'').replace(/[^0-9.-]/g,''));return sum+(Number.isFinite(n)?n:0)},0)}
 function drawBills(){
  const p=lagosDateParts(),prefix=p.year+'-'+p.month;
  const bills=items.filter(x=>x.type==='bill'&&x.date&&x.date.slice(0,7)===prefix);
  const paid=bills.filter(x=>x.done),pending=bills.filter(x=>!x.done);
  const total=moneyTotal(bills),outstanding=moneyTotal(pending);
  const fmt=n=>new Intl.NumberFormat(APP_LOCALE,{style:'currency',currency:APP_CURRENCY,maximumFractionDigits:2}).format(n);
  section.querySelector('#cpBillSnapshot').innerHTML=
   '<div class="rounded-lg bg-white p-3 dark:bg-slate-900"><p class="text-xs text-slate-500">Bills this month</p><p class="display mt-1 text-xl font-extrabold">'+bills.length+'</p></div>'+
   '<div class="rounded-lg bg-white p-3 dark:bg-slate-900"><p class="text-xs text-slate-500">Paid</p><p class="display mt-1 text-xl font-extrabold text-emerald-700">'+paid.length+'</p></div>'+
   '<div class="rounded-lg bg-white p-3 dark:bg-slate-900"><p class="text-xs text-slate-500">Total entered</p><p class="display mt-1 text-lg font-extrabold">'+fmt(total)+'</p></div>'+
   '<div class="rounded-lg bg-white p-3 dark:bg-slate-900"><p class="text-xs text-slate-500">Outstanding</p><p class="display mt-1 text-lg font-extrabold text-amber-700">'+fmt(outstanding)+'</p></div>';
  section.querySelector('#cpBillSnapshotList').innerHTML=pending.sort((a,b)=>String(a.date).localeCompare(String(b.date))).slice(0,4).map(x=>'<div class="flex items-center justify-between gap-3 rounded-lg bg-white px-3 py-2 text-xs dark:bg-slate-900"><span class="min-w-0 truncate font-semibold">'+esc(x.title)+'</span><span class="shrink-0 text-slate-500">'+esc(x.date)+'</span></div>').join('')||'<p class="text-xs text-slate-500">No unpaid bills dated this month.</p>';
 }
 const oldRender=render;render=function(){oldRender();drawBills()};drawBills();
})();


/* ClearPath 2.5: personal savings tracker and daily journal */
(function(){
 const section=document.createElement('section');
 section.id='cpPersonalGrowth';
 section.className='surface mt-5 grid gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 lg:grid-cols-2 dark:bg-slate-900';
 section.innerHTML=
 '<article class="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">'+
 '<p class="text-xs font-bold uppercase tracking-widest text-emerald-700">Build your future</p>'+
 '<h3 class="display mt-1 text-lg font-extrabold">Savings goal tracker</h3>'+
 '<p class="mt-1 text-xs text-slate-500">Set a target, record contributions and see your progress in naira.</p>'+
 '<div class="mt-4 grid grid-cols-2 gap-2"><label class="text-xs font-semibold">Savings target (₦)<input id="cpSaveTarget" type="number" min="1" step="0.01" class="mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm dark:bg-slate-900" placeholder="e.g. 500000"></label><label class="text-xs font-semibold">Already saved (₦)<input id="cpSaveCurrent" type="number" min="0" step="0.01" class="mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm dark:bg-slate-900" placeholder="e.g. 50000"></label></div>'+
 '<button id="cpSaveGoal" type="button" class="mt-3 rounded-lg bg-[#101b2d] px-3 py-2 text-xs font-bold text-white">Save savings plan</button>'+
 '<div class="mt-4 flex items-end justify-between gap-2"><div><p class="text-xs text-slate-500">Progress</p><p id="cpSaveSummary" class="display mt-1 text-xl font-extrabold">₦0 of ₦0</p></div><b id="cpSavePercent" class="text-sm text-emerald-700">0%</b></div>'+
 '<div class="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"><div id="cpSaveBar" class="h-full rounded-full bg-emerald-600" style="width:0%"></div></div>'+
 '<form id="cpContributionForm" class="mt-4 flex gap-2"><input id="cpContribution" type="number" min="1" step="0.01" required placeholder="Add contribution (₦)" class="min-w-0 flex-1 rounded-lg border bg-white px-3 py-2 text-sm dark:bg-slate-900"><button class="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white">Add</button></form>'+
 '<p class="mt-2 text-[11px] text-slate-400">A personal tracking tool, not a bank account. Your figures stay in this browser.</p></article>'+
 '<article class="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">'+
 '<p class="text-xs font-bold uppercase tracking-widest text-violet-700">Make space to reflect</p>'+
 '<h3 class="display mt-1 text-lg font-extrabold">Daily journal & mood check-in</h3>'+
 '<p class="mt-1 text-xs text-slate-500">Record how you feel, what went well and what you want to focus on.</p>'+
 '<form id="cpJournalForm" class="mt-3 grid gap-2"><div class="grid grid-cols-2 gap-2"><label class="text-xs font-semibold">Today\'s mood<select id="cpJournalMood" class="mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm dark:bg-slate-900"><option>Great</option><option>Good</option><option>Okay</option><option>Stressed</option><option>Low</option></select></label><label class="text-xs font-semibold">Entry date<input id="cpJournalDate" type="date" required class="mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm dark:bg-slate-900"></label></div>'+
 '<label class="text-xs font-semibold">What are you grateful for?<textarea id="cpJournalGratitude" maxlength="500" rows="2" class="mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm dark:bg-slate-900" placeholder="One thing I appreciate today..."></textarea></label>'+
 '<label class="text-xs font-semibold">Your thoughts<textarea id="cpJournalNote" maxlength="1500" rows="3" class="mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm dark:bg-slate-900" placeholder="What happened today? What matters tomorrow?"></textarea></label>'+
 '<button class="justify-self-start rounded-lg bg-[#101b2d] px-3 py-2 text-xs font-bold text-white">Save journal entry</button></form>'+
 '<div class="mt-4 border-t border-slate-200 pt-3 dark:border-slate-700"><p class="text-xs font-bold">Recent reflections</p><div id="cpJournalEntries" class="mt-2 max-h-48 space-y-2 overflow-y-auto"></div></div>'+
 '<p class="mt-2 text-[11px] text-slate-400">Private to this browser on this device. Avoid storing highly sensitive information.</p></article>';
 const anchor=document.querySelector('#cpVaultAndBills')||document.querySelector('#cpGrowthTools')||document.querySelector('#clearpathTools')||document.querySelector('#insightsSection')||document.querySelector('#homePage');
 if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(section,anchor.nextSibling);

 const SAVINGS_KEY='clearpath-savings-goal-v1';
 const JOURNAL_KEY='clearpath-journal-v1';
 const q=s=>section.querySelector(s);
 const format=n=>new Intl.NumberFormat(APP_LOCALE,{style:'currency',currency:APP_CURRENCY,maximumFractionDigits:2}).format(Number(n)||0);
 function readSavings(){try{const x=JSON.parse(localStorage.getItem(SAVINGS_KEY));return x&&typeof x==='object'?x:{target:0,current:0}}catch(e){return {target:0,current:0}}}
 function drawSavings(){
  const data=readSavings(),target=Math.max(0,Number(data.target)||0),current=Math.max(0,Number(data.current)||0);
  q('#cpSaveTarget').value=target||'';q('#cpSaveCurrent').value=current||'';
  const percent=target?Math.min(100,Math.round(current/target*100)):0;
  q('#cpSaveSummary').textContent=format(current)+' of '+format(target);
  q('#cpSavePercent').textContent=percent+'%';q('#cpSaveBar').style.width=percent+'%';
 }
 q('#cpSaveGoal').addEventListener('click',()=>{
  const target=Number(q('#cpSaveTarget').value),current=Number(q('#cpSaveCurrent').value);
  if(!Number.isFinite(target)||target<=0||!Number.isFinite(current)||current<0){toast('Enter a target above zero and a valid saved amount.');return}
  localStorage.setItem(SAVINGS_KEY,JSON.stringify({target,current,updatedAt:Date.now()}));drawSavings();toast('Your savings plan has been saved.');
 });
 q('#cpContributionForm').addEventListener('submit',e=>{
  e.preventDefault();const amount=Number(q('#cpContribution').value),data=readSavings();
  if(!Number.isFinite(amount)||amount<=0){toast('Enter a contribution greater than zero.');return}
  if(!(Number(data.target)>0)){toast('Set your savings target first.');return}
  data.current=Math.max(0,Number(data.current)||0)+amount;data.updatedAt=Date.now();
  localStorage.setItem(SAVINGS_KEY,JSON.stringify(data));q('#cpContribution').value='';drawSavings();toast('Contribution added to your savings progress.');
 });
 drawSavings();

 function readJournal(){try{const x=JSON.parse(localStorage.getItem(JOURNAL_KEY));return Array.isArray(x)?x:[]}catch(e){return []}}
 function drawJournal(){
  const entries=readJournal().sort((a,b)=>b.date.localeCompare(a.date));
  q('#cpJournalEntries').innerHTML=entries.slice(0,12).map(x=>
   '<article class="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900"><div class="flex items-center justify-between gap-2"><b class="text-xs">'+esc(prettyDate(x.date))+' · '+esc(x.mood)+'</b><button type="button" data-journal-delete="'+esc(x.id)+'" class="text-xs font-bold text-rose-500">Delete</button></div>'+
   (x.gratitude?'<p class="mt-2 text-xs"><span class="font-semibold">Grateful for:</span> '+esc(x.gratitude)+'</p>':'')+
   (x.note?'<p class="mt-1 whitespace-pre-wrap break-words text-xs text-slate-500">'+esc(x.note)+'</p>':'')+'</article>'
  ).join('')||'<p class="text-xs text-slate-500">No entries yet. Start with a small reflection today.</p>';
  q('#cpJournalEntries').querySelectorAll('[data-journal-delete]').forEach(b=>b.addEventListener('click',()=>{
   if(!confirm('Delete this journal entry?'))return;
   localStorage.setItem(JOURNAL_KEY,JSON.stringify(readJournal().filter(x=>x.id!==b.dataset.journalDelete)));drawJournal();toast('Journal entry deleted.');
  }));
 }
 q('#cpJournalDate').value=today();
 q('#cpJournalForm').addEventListener('submit',e=>{
  e.preventDefault();const date=q('#cpJournalDate').value;if(!date){toast('Choose an entry date.');return}
  const entries=readJournal(),entry={id:uid(),date,mood:q('#cpJournalMood').value,gratitude:q('#cpJournalGratitude').value.trim(),note:q('#cpJournalNote').value.trim(),updatedAt:Date.now()};
  const index=entries.findIndex(x=>x.date===date);
  if(index>=0){if(!confirm('Replace the existing journal entry for this date?'))return;entry.id=entries[index].id;entries[index]=entry}else entries.push(entry);
  localStorage.setItem(JOURNAL_KEY,JSON.stringify(entries));q('#cpJournalGratitude').value='';q('#cpJournalNote').value='';drawJournal();toast('Your daily reflection has been saved.');
 });
 drawJournal();
})();


/* ClearPath 2.6: optional backend sync and server backup controls */
(function(){
 const panel=document.createElement('section');
 panel.id='cpBackendPanel';
 panel.className='surface mt-5 rounded-2xl border border-slate-200/80 bg-white p-5 dark:bg-slate-900';
 panel.innerHTML='<div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><p class="text-xs font-bold uppercase tracking-widest text-sky-700">Connected workspace</p><h3 class="display mt-1 text-lg font-extrabold">Cloud sync & server backups</h3><p class="mt-1 text-xs text-slate-500">Connect this app to its Node.js API to sync your browser data and create server-side backups.</p></div><span id="cpBackendStatus" class="rounded-full bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-500 dark:bg-slate-800">Checking backend…</span></div><div class="mt-4 flex flex-wrap gap-2"><button id="cpBackendSync" type="button" class="rounded-lg bg-[#101b2d] px-3 py-2 text-xs font-bold text-white">Sync now</button><button id="cpBackendBackup" type="button" class="rounded-lg border px-3 py-2 text-xs font-bold">Create server backup</button><button id="cpBackendRestore" type="button" class="rounded-lg border px-3 py-2 text-xs font-bold">Restore latest backup</button></div><p id="cpBackendDetail" class="mt-3 text-xs text-slate-500" aria-live="polite">Local browser storage continues to work when the API is unavailable.</p><p class="mt-2 text-[11px] text-amber-700">Prototype backend: do not expose it publicly or use it for multiple people until authentication, per-user authorization, HTTPS and production database controls are added.</p>';
 const anchor=document.querySelector('#cpPersonalGrowth')||document.querySelector('#cpVaultAndBills')||document.querySelector('#cpGrowthTools')||document.querySelector('#homePage');
 if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(panel,anchor.nextSibling);
 const status=panel.querySelector('#cpBackendStatus'),detail=panel.querySelector('#cpBackendDetail');
 const keys=()=>Object.keys(localStorage).filter(k=>k.startsWith('clearpath-'));
 const setStatus=(label,online)=>{status.textContent=label;status.className='rounded-full px-3 py-2 text-xs font-semibold '+(online?'bg-emerald-50 text-emerald-700':'bg-slate-100 text-slate-500 dark:bg-slate-800')};
 async function request(url,options={}){
  const response=await fetch(url,{...options,headers:{'Content-Type':'application/json',...(options.headers||{})}});
  const body=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(body.error||'Backend request failed ('+response.status+').');
  return body;
 }
 async function sync(){
  detail.textContent='Connecting and synchronizing your saved workspace…';
  try{
   const remote=await request('/api/sync');
   const localKeys=keys();
   if(remote.data&&Object.keys(remote.data).length){
    if(remote.updatedAt){
     Object.entries(remote.data).forEach(([key,value])=>{if(key.startsWith('clearpath-')&&typeof value==='string')localStorage.setItem(key,value)});
    }
   }
   const data={};
   keys().forEach(key=>{data[key]=localStorage.getItem(key)});
   const saved=await request('/api/sync',{method:'PUT',body:JSON.stringify({data})});
   setStatus('Backend connected',true);
   detail.textContent='Workspace synchronized · '+saved.keys+' data groups · '+new Date(saved.updatedAt).toLocaleString(APP_LOCALE,{timeZone:APP_TIME_ZONE});
   if(typeof render==='function')render();
   return true;
  }catch(error){
   setStatus('Using local storage',false);detail.textContent=error.message+' Start the backend and open the app through the same server URL to enable sync.';return false;
  }
 }
 panel.querySelector('#cpBackendSync').addEventListener('click',async()=>{const ok=await sync();if(ok)toast('Workspace synchronized with the backend.')});
 panel.querySelector('#cpBackendBackup').addEventListener('click',async()=>{
  try{const result=await request('/api/backups',{method:'POST',body:'{}'});detail.textContent='Server backup created: '+result.backup+' · '+result.retained+' retained.';toast('Server backup created.')}
  catch(error){detail.textContent=error.message;toast('Could not create server backup.')}
 });
 panel.querySelector('#cpBackendRestore').addEventListener('click',async()=>{
  if(!confirm('Restore the latest server backup? This replaces ClearPath data stored in this browser.'))return;
  try{
   const result=await request('/api/backups/restore-latest',{method:'POST',body:'{}'});
   Object.keys(localStorage).filter(k=>k.startsWith('clearpath-')).forEach(k=>localStorage.removeItem(k));
   Object.entries(result.data||{}).forEach(([k,v])=>{if(k.startsWith('clearpath-')&&typeof v==='string')localStorage.setItem(k,v)});
   detail.textContent='Restored server backup: '+result.backup;render();toast('Latest server backup restored.');
  }catch(error){detail.textContent=error.message;toast('Could not restore server backup.')}
 });
 sync();
 let syncTimer=null;
 function scheduleSync(){
  if(syncTimer)clearTimeout(syncTimer);
  syncTimer=setTimeout(()=>{sync()},1800);
 }
 window.addEventListener('storage',scheduleSync);
 const originalPersist=persist;
 persist=function(){const ok=originalPersist();if(ok)scheduleSync();return ok};
 setInterval(()=>{if(document.visibilityState==='visible')sync()},60000);
})();
