/* Dashboard shares the original quest store; planning is device-local per account.
   Nothing here changes the synced quest schema or sends planner content over the network. */
(() => {
 const $=id=>document.getElementById(id),root=$('quests');
 const shell=root.querySelector('.dash-shell'),sections=[...root.querySelectorAll('[data-dashboard-section]')];
 function closeMenu(){shell.classList.remove('dash-menu-open');$('dMenuOpen').setAttribute('aria-expanded','false')}
 window.dashboardCloseMenu=closeMenu;
 function setView(view){
  if(!['today','plan','activity'].includes(view))return;
  shell.dataset.dashboardView=view;sections.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.dashboardSection===view)));
  $('dWorkspace').scrollTop=0;closeMenu();
  if(view==='activity')requestAnimationFrame(()=>{$('dHeatScroll').scrollLeft=$('dHeatScroll').scrollWidth});
 }
 window.dashboardSetView=setView;
 sections.forEach(b=>b.onclick=()=>setView(b.dataset.dashboardSection));
 $('dMobileBack').onclick=()=>{closeMenu();window.returnToMenu()};
 $('dMenuOpen').onclick=()=>{const open=shell.classList.toggle('dash-menu-open');$('dMenuOpen').setAttribute('aria-expanded',String(open))};
 root.addEventListener('keydown',e=>{if(e.key==='Escape'&&shell.classList.contains('dash-menu-open')){closeMenu();$('dMenuOpen').focus();e.stopImmediatePropagation()}},true);
 let restoreSettingsMenu=false;
 $('dDirectoryPanel').addEventListener('click',e=>{
  const button=e.target.closest('button');if(!button)return;
  // Settings opens a modal before the menu closes. Restore its visible mobile disclosure on close.
  if(button.id==='qSync')restoreSettingsMenu=!root.inert&&$('dMenuOpen').getClientRects().length>0;
  closeMenu();
 });
 $('cloud').addEventListener('close',()=>{
  if(restoreSettingsMenu&&!root.inert&&$('dMenuOpen').getClientRects().length)$('dMenuOpen').focus({preventScroll:true});
  restoreSettingsMenu=false;
 });
 function renderNext(){
  if(!meta)return;
  const task=meta.nextTask,live=meta.day===meta.view;
  $('dNextPanel').hidden=!live;
  $('dNextHeading').textContent=meta.phase==='streaks'?'Next check-in':'Next quest';
  $('dNextContext').textContent=meta.phase==='streaks'?'Streaks':({morning:'Morning',daytime:'Daytime',night:'Night',all:'All tasks'})[meta.phase]||'';
  const action=$('dNextAction');
  if(task){
   $('dNextTitle').textContent=task.label;$('dNextDetail').textContent=task.detail||'Continue your checklist.';
   action.textContent=task.destination==='study'?'Study':'View quest';action.onclick=()=>{if(task.destination==='study'){openStudy();return}const list=$(task.group==='Dailies'?'qDailyList':'qList'),row=[...list.querySelectorAll('[data-task-key]')].find(e=>e.dataset.taskKey===task.key);if(row){row.scrollIntoView({block:'nearest'});row.focus({preventScroll:true})}};
  }else if(!meta.current?.Schedule?.length&&!meta.current?.Dailies?.length){
   $('dNextTitle').textContent='Make your own routine';$('dNextDetail').textContent='Add a task when you are ready.';action.textContent='Edit';action.onclick=()=>{root.querySelector('[data-phase=all]').click();$('qEdit').click()};
  }else{
   $('dNextTitle').textContent='This view is clear';$('dNextDetail').textContent='Choose another routine whenever useful.';action.textContent='All tasks';action.onclick=()=>root.querySelector('[data-phase=all]').click();
  }
 }
 const icons={
  dashboard:'M1 1h6v6H1zM9 1h6v6H9zM1 9h6v6H1zM9 9h6v6H9z',
  trophy:'M3 1h10v2h3v5h-2v2h-3v1H9v2h4v2H3v-2h4v-2H5v-1H2V8H0V3h3zM2 5v2h2V5zM12 5v2h2V5z',
  book:'M1 1h6v1h2V1h6v13H9v1H7v-1H1zM3 3v9h4V3zM9 3v9h4V3z',
  study:'M2 1h12v14H2zM4 3v10h8V3zM5 5h6v2H5zM5 9h6v1H5z',
  player:'M5 1h6v6H5zM4 9h8v2h2v4H2v-4h2z',
  game:'M3 4h10v2h2v7h-3v-2H4v2H1V6h2zM4 6v2H2v1h2v2h1V9h2V8H5V6zM10 7v2h2V7zM13 9v2h1V9z',
  back:'M7 2v3H4v2H2v2h2v2h3v3l-7-6zM6 7h10v2H6z',
  gear:'M6 0h4v2h2V1h2v1h1v2h-1v2h2v4h-2v2h1v2h-1v1h-2v-1h-2v2H6v-2H4v1H2v-1H1v-2h1v-2H0V6h2V4H1V2h1V1h2v1h2zM6 6h4v4H6z',
  flame:'M7 0h2v2h2v3h1v2h1V5h1v4h1v3h-2v2h-2v1H5v-1H3v-2H2V7h2V5h1v3h1V4h1zM7 9v2H6v3h4v-3H9V9z',
  edit:'M10 1h3v2h2v3h-2v2h-2v2H9v2H7v2H2v-5h2V7h2V5h2V3h2zM4 11v1h2v-2H4z'
 };
 root.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="'+icons[el.dataset.icon]+'"/></svg>'});
 const dayMs=86400000,parse=d=>Date.parse(d+'T00:00:00Z'),iso=t=>new Date(t).toISOString().slice(0,10),offset=(d,n)=>iso(parse(d)+n*dayMs);
 const fmt=(d,options)=>new Date(parse(d)).toLocaleDateString('en-IE',{...options,timeZone:'UTC'});
 const tz=()=>questStore.timezone();
 const nowDay=()=>questStore.today();
 const empty=()=>({todos:[],notice:''});
 let data={history:{},plans:{}}, meta=null, planner=empty(), plannerKey='', month='', lastView='', warns='';
 function el(tag,cls='',text=''){const e=document.createElement(tag);e.className=cls;e.textContent=text;return e}
 function taskButton(text,aria,fn){const b=el('button','',text);b.type='button';b.setAttribute('aria-label',aria);b.onclick=fn;return b;}
 function result(date){
  const tasks=data.plans?.[date]?.Dailies;
  if(!Array.isArray(tasks)||!tasks.length)return null;
  const done=new Set(data.history?.[date]||[]);
  return {count:tasks.filter(n=>done.has(n.toLowerCase())).length,total:tasks.length};
 }
 function ratio(date){const r=result(date);return r?r.count/r.total:null}
 function streak(){
  const today=meta?.day||nowDay();let n=0,last=null;
  for(const date of Object.keys(data.plans||{}).sort()){
   if(date>today)break;const r=result(date);if(!r)continue;
   if(date===today&&r.count<r.total)continue;
   n=r.count===r.total?(last&&offset(last,1)===date?n+1:1):0;last=date;
  }
  return !last||parse(today)-parse(last)>dayMs?0:n;
 }
 function tick(){
  const time=new Intl.DateTimeFormat('en-GB',{timeZone:tz(),hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date()),d=nowDay(),hour=Number(time.slice(0,2));
  $('dClock').textContent=time;$('dDate').textContent=fmt(d,{weekday:'long',day:'numeric',month:'long'});
  $('dGreeting').textContent='Good '+(hour<12?'morning':hour<18?'afternoon':'evening')+', '+(UC.self?.profile.name||'Guest')+'.';
  $('dTimezone').textContent=tz().replaceAll('_',' ');
  const owner=questStore.founder;
  $('dFoundation').textContent=owner?'2027 - FOUNDATION':'ULTIMATE COMPLETIONIST';
  $('dYearProgress').hidden=!owner;$('dFoundationMetric').hidden=!owner;
  const start='2027-01-01' ,end='2028-01-01',span=parse(end)-parse(start);
  const elapsed=Math.max(0,Math.min(span,parse(d)-parse(start)));
  $('dYearFill').style.width=100*elapsed/span+'%';$('dDays').textContent=String(Math.max(0,Math.min(365,Math.ceil((parse(end)-parse(d))/dayMs))));
  $('dYearLabel').textContent=d<start?'Foundation begins 1 January':d>=end?'Foundation year finished':Math.floor(100*elapsed/span)+'% of Foundation year elapsed';
 }
 function profile(){
  try{
   const identity=window.dashboardIdentity?.();
   const avatar=$('dAvatar');if(identity&&avatar.getAttribute('src')!==identity.avatar){avatar.onerror=()=>{avatar.onerror=null;avatar.src=identity.fallback};avatar.referrerPolicy='no-referrer';avatar.src=identity.avatar;}
   if(identity)$('dProfile').title=identity.title+' - Open profile';
   const counted=Object.entries(trees).flatMap(([domain,nodes])=>nodes.filter(n=>n.counts&&n.kind!=='final').map(node=>({domain,node})));
   const total=counted.length,records=achievementProgress.records(),earned=counted.filter(({domain,node})=>achievementProgress.progress(domain,node,records).complete).length;
   const ratio=total?earned/total:0,tier=Math.max(0,10-Math.floor(10*ratio));
   const scale=['Boundless','Transcendent','Multiversal','Cosmic','Stellar','Planetary','Tectonic','Nuclear','Urban','Superhuman','Human'];
   $('dTier').textContent='Tier '+tier+' - '+scale[tier];
   $('dXP').textContent=(ratio*100).toFixed(2)+'%';$('dXP').title=earned+' / '+total+' counted achievements';$('dXP').setAttribute('aria-label',earned+' of '+total+' counted achievements, '+(ratio*100).toFixed(2)+' percent');$('dXPFill').style.width=ratio*100+'%';
  }catch{}
 }
 function metrics(){
  const today=meta.day,plan=data.plans?.[today]||(meta.view===today?meta.current:null);
  const daily=plan?.Dailies||[],schedule=(plan?.Schedule||[]).filter(n=>n!=='Dailies');
  const required=[...new Set([...schedule,...daily].map(n=>n.toLowerCase()))];
  const checked=new Set(data.history?.[today]||[]),count=required.filter(n=>checked.has(n)).length;
  $('dComplete').textContent=count+' / '+required.length;$('dCompleteFill').style.width=(required.length?100*count/required.length:0)+'%';
  const n=streak();$('dStreak').textContent=n+(n===1?' day':' days');
 }
 const calendarStart=d=>offset(d,-((new Date(parse(d)).getUTCDay()+6)%7));
 function renderCalendar(){
  if(!meta)return;
  const first=month+'-01',start=calendarStart(first),grid=$('dCalendar');
  $('dMonthLabel').textContent=fmt(first,{month:'long',year:'numeric'});
  grid.replaceChildren();
  const nextMonth=new Date(parse(first));nextMonth.setUTCMonth(nextMonth.getUTCMonth()+1);
  const cells=7*Math.ceil((nextMonth.getTime()-parse(start))/dayMs/7);
  for(let n=0;n<cells;n++){
   const date=offset(start,n),r=result(date),inMonth=date.startsWith(month),day=Number(date.slice(8));
   if(!inMonth){grid.append(el('span','dash-date-empty'));continue;}
   const b=taskButton(String(day),fmt(date,{weekday:'long',day:'numeric',month:'long',year:'numeric'})+(r?', '+r.count+' of '+r.total+' dailies complete':''),()=>window.dashboardChooseDate(date));
   b.className='dash-date';b.dataset.date=date;
   if(date===meta.day)b.setAttribute('aria-current','date');
   b.setAttribute('aria-pressed',String(date===meta.view));if(r?.count===r?.total&&r)b.classList.add('dash-date-complete');else if(r?.count)b.classList.add('dash-date-partial');
   if(planner.todos.some(t=>t.due===date&&!t.done))b.classList.add('dash-date-due');
   grid.append(b);
  }
  $('dPrevMonth').disabled=month<='2020-01';$('dNextMonth').disabled=month>='2099-12';
 }
 function moveMonth(n){
  const date=new Date(parse(month+'-01'));date.setUTCMonth(date.getUTCMonth()+n);month=iso(date.getTime()).slice(0,7);renderCalendar();
 }
 function inspectDay(date){
  const picker=$('dHeatDate');if(!date||date<picker.min||date>picker.max)return;
  picker.value=date;const r=result(date);$('dHeatDay').textContent=fmt(date,{day:'numeric',month:'short',year:'numeric'})+' - '+(r?r.count+' / '+r.total+' recurring check-ins complete':'No recorded target');
  for(const cell of $('dHeat').querySelectorAll('[data-date]'))cell.classList.toggle('is-inspected',cell.dataset.date===date);
 }
 $('dHeatDate').addEventListener('change',e=>inspectDay(e.target.value));
 $('dHeat').addEventListener('click',e=>{const cell=e.target.closest('[data-date]');if(cell)inspectDay(cell.dataset.date)});
 function renderActivity(){
  const start=calendarStart(meta.day),week=$('dWeekActivity');week.replaceChildren();
  $('dWeekLabel').textContent=fmt(start,{day:'numeric',month:'short'})+' - '+fmt(offset(start,6),{day:'numeric',month:'short'});
  for(let i=0;i<7;i++){
   const date=offset(start,i),r=result(date),p=date>meta.day?null:ratio(date);
   const item=el('div','dash-week-day'),track=el('div','dash-week-track'),fill=el('i');
   track.append(fill);fill.style.height=(p==null?0:p*100)+'%';
   item.append(el('small','',r&&date<=meta.day?r.count+'/'+r.total:date>meta.day?'-':'0'),track,el('span','',fmt(date,{weekday:'short'})));
   item.title=date+(r?' · '+r.count+'/'+r.total+' complete':' · No check-ins');if(date===meta.day)item.classList.add('is-today');
   week.append(item);
  }
  const heat=$('dHeat'),labels=$('dHeatMonths'),end=meta.day,begin=offset(end,-364),base=calendarStart(begin),cols=Math.ceil((parse(end)-parse(base)+dayMs)/dayMs/7);
  heat.style.setProperty('--heat-cols',cols);labels.style.setProperty('--heat-cols',cols);heat.replaceChildren();labels.replaceChildren();
  let perfect=0,previous='';const monthLabels=[];
  for(let i=0;i<cols*7;i++){
   const date=offset(base,i),inRange=date>=begin&&date<=end,r=inRange?result(date):null,cell=el('span','dash-heat-cell');
   if(!inRange)cell.classList.add('dash-heat-empty');
   else {const level=r?Math.ceil(4*r.count/r.total):0;cell.dataset.level=String(level);cell.dataset.date=date;if(r&&r.count===r.total)perfect++;cell.title=date+' · '+(r?r.count+'/'+r.total:'No recorded target');}
   heat.append(cell);
   if(i%7===0){
    const current=date.slice(0,7);if(current!==previous){monthLabels.push({date,column:i/7+1});previous=current;}
   }
  }
  // A partial first or last month may have fewer than three week columns.
  // Leave that partial label out rather than overlap the neighboring month.
  for(let i=0;i<monthLabels.length;i++){const {date,column}=monthLabels[i],next=monthLabels[i+1]?.column||cols+1;if(next-column<3)continue;const label=el('span','',fmt(date,{month:'short'}));label.style.gridColumn=String(column);labels.append(label);}
  heat.setAttribute('aria-label','Past 365 days of daily streak completion; '+perfect+' fully completed days');
  $('dHeatSummary').textContent=perfect+(perfect===1?' completed day':' completed days');
  const picker=$('dHeatDate');picker.min=begin;picker.max=end;inspectDay(picker.value>=begin&&picker.value<=end?picker.value:end);
 }
 function loadPlanner(key){
  const next=key+':dashboard-v1';if(next===plannerKey)return;
  plannerKey=next;planner=empty();warns='';
  try{const saved=JSON.parse(localStorage.getItem(next)||'null');if(saved&&typeof saved==='object'){
   planner.notice=typeof saved.notice==='string'?saved.notice.slice(0,2000):'';
   planner.todos=Array.isArray(saved.todos)?saved.todos.filter(t=>t&&typeof t.id==='string'&&typeof t.text==='string').map(t=>({id:t.id,text:t.text.slice(0,120),done:!!t.done,priority:!!t.priority,due:typeof t.due==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(t.due)?t.due:''})):[];
  }}catch{warns='Could not load planner storage.'}
  $('dNotice').value=planner.notice;
 }
 function savePlanner(){
  try{localStorage.setItem(plannerKey,JSON.stringify(planner));warns='';}catch{warns='Storage unavailable. Planner changes last for this session.';}
  $('dPlannerStatus').textContent=warns||'To-do, priorities and noticeboard saved on this device. Routine times also use device storage.';
 }
 function activePins(){return planner.todos.filter(t=>t.priority&&!t.done)}
 function toggle(t){
  const losesPin=t.done&&t.priority&&activePins().length>=3;
  if(losesPin)t.priority=false;
  t.done=!t.done;savePlanner();renderPlanner();renderCalendar();
  if(losesPin)$('dPriorityHint').textContent='Task reopened without a priority: three are already active.';
 }
 function priority(t){
  if(!t.priority&&(t.done||activePins().length>=3)){$('dPriorityHint').textContent=t.done?'Reopen the completed task before prioritising it.':'Three active priorities maximum. Unstar one first.';return;}
  t.priority=!t.priority;savePlanner();renderPlanner();
 }
 function makeRow(t,short=false){
  const row=el('div','dash-todo-row'+(t.done?' is-done':''));row.dataset.todoId=t.id;
  // Rerendering a checkbox must not discard keyboard focus. A completed
  // priority may leave its short list; retain focus on the next active row.
  const act=(control,fn)=>{const focused=document.activeElement===control;fn();if(focused){
   const list=$(short?'dPriorities':'dTodoList'),matching=[...list.children].find(r=>r.dataset.todoId===t.id);
   (matching?.querySelector('.'+control.classList[0])||list.querySelector('.'+control.classList[0])||[...$('dTodoList').children].find(r=>r.dataset.todoId===t.id)?.querySelector('.'+control.classList[0]))?.focus({preventScroll:true});
  }};
  const check=taskButton('',(t.done?'Mark incomplete: ':'Complete: ')+t.text,()=>act(check,()=>toggle(t)));check.className='dash-todo-check';check.setAttribute('role','checkbox');check.setAttribute('aria-checked',String(t.done));const mark=el('i');mark.setAttribute('aria-hidden','true');check.append(mark);
  const label=el('span','dash-todo-text',t.text);if(t.due&&!short){const due=el('small','',fmt(t.due,{day:'numeric',month:'short'}));if(!t.done&&t.due<meta.day)due.className='overdue';label.append(due)}
  const pin=taskButton('',(t.priority?'Remove priority: ':'Prioritise: ')+t.text,()=>act(pin,()=>priority(t)));pin.className='dash-pin'+(t.priority?' is-pinned':'');pin.setAttribute('aria-pressed',String(t.priority));pin.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path fill-rule="evenodd" d="'+(t.priority?'M7 0h2v3h1v2h6v2h-2v2h-2v2h1v5h-2v-2H9v-1H7v1H5v2H3v-5h1V9H2V7H0V5h6V3h1z':'M7 0h2v3h1v2h6v2h-2v2h-2v2h1v5h-2v-2H9v-1H7v1H5v2H3v-5h1V9H2V7H0V5h6V3h1zM7 4v3H3v1h2v2h1v3h1v-2h2v2h1v-3h1V8h2V7H9V4z')+'"/></svg>';
  check.append(label);row.append(check,pin);
  if(!short){const del=taskButton('×','Delete: '+t.text,()=>{planner.todos=planner.todos.filter(x=>x.id!==t.id);savePlanner();renderPlanner();renderCalendar()});del.className='dash-delete';row.append(del);}
  return row;
 }
 function renderPlanner(){
  const pinned=activePins().slice(0,3),priorities=$('dPriorities'),list=$('dTodoList');
  priorities.replaceChildren(...pinned.map(t=>makeRow(t,true)));$('dPriorityCount').textContent=pinned.length+' / 3';$('dPriorityHint').textContent=pinned.length?'':'Star an unfinished to-do to prioritise it.';
  list.replaceChildren(...[...planner.todos].sort((a,b)=>a.done-b.done).map(t=>makeRow(t)));
  if(!planner.todos.length)list.append(el('p','dash-empty','Nothing on your list yet.'));
  $('dTodoCount').textContent=planner.todos.filter(t=>!t.done).length+' open';
  $('dPlannerStatus').textContent=warns||'To-do, priorities and noticeboard saved on this device. Routine times also use device storage.';
 }
 $('dTodoForm').addEventListener('submit',e=>{
  e.preventDefault();const text=$('dTodoInput').value.trim();if(!text||!meta)return;
  planner.todos.push({id:crypto.randomUUID(),text,done:false,priority:false,due:$('dDue').value||''});
  $('dTodoInput').value='';$('dDue').value='';savePlanner();renderPlanner();renderCalendar();$('dTodoInput').focus();
 });
 $('dNotice').addEventListener('input',e=>{planner.notice=e.target.value;savePlanner();$('dNoteStatus').textContent=warns?'Not saved':'Saved'});
 $('dPrevMonth').onclick=()=>moveMonth(-1);$('dNextMonth').onclick=()=>moveMonth(1);
 $('dGoToday').onclick=()=>{month=meta.day.slice(0,7);window.dashboardChooseDate(meta.day);renderCalendar()};
 root.querySelectorAll('[data-route]').forEach(button=>button.onclick=()=>{
  const route=button.dataset.route;
  if(route==='dashboard'){$('dWorkspace').scrollTop=0;window.dashboardChooseDate(meta?.day||nowDay());}
  else if(route==='library')openLibrary();else if(route==='minigames')openMinigames();else if(route==='profile')openProfile();else if(route==='study')openStudy();else if(route==='chart')openChart();else if(route==='book')openHandbook();
 });
 window.refreshAccountDashboard=()=>{tick();profile()};
 window.dashboardRender=(next,context)=>{
  data=next;meta=context;loadPlanner(context.key);
  if(lastView!==meta.view||!month){month=meta.view.slice(0,7);lastView=meta.view;}
  tick();profile();metrics();renderCalendar();renderActivity();renderPlanner();renderNext();
 };
 addEventListener('achievementcatalog',()=>{if(!root.inert)profile()});
 addEventListener('storage',e=>{if(e.key===plannerKey&&meta){plannerKey='';loadPlanner(meta.key);renderCalendar();renderPlanner()}});
 tick();setInterval(()=>{if(!root.inert)tick()},15000);
})();
