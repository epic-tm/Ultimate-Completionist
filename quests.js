(() => {
  const root=document.getElementById('quests');
  const get=id=>document.getElementById('q'+id);
  const dialog=root.querySelector('dialog'), input=dialog.querySelector('input');
  const phaseRules=window.dashboardRoutines,windowsDialog=get('WindowsDialog');
  let phaseView='auto',lastAutoPhase='',windowsKey='',windows={...phaseRules.defaults};
  const phaseNames={morning:'Morning',daytime:'Daytime',night:'Night',all:'All tasks',streaks:'Streaks'};
  function readWindows(){
    const next=key+':routine-windows-v1';if(next===windowsKey)return;windowsKey=next;windows={...phaseRules.defaults};
    try{const saved=JSON.parse(localStorage.getItem(next));if(phaseRules.valid(saved))windows=saved}catch{}
  }
  const nowPhase=()=>phaseRules.current(new Date(),timezone(),windows);
  function selectedPhase(){return phaseView==='auto'?(view===day?nowPhase():'all'):phaseView}
  const phaseOf=n=>phaseRules.taskPhase(n,config('Schedule',n).phase);
  function setPhase(next){phaseView=next;render()}
  window.dashboardShowStreaks=()=>setPhase('streaks');
  root.querySelectorAll('[data-phase]').forEach(button=>button.onclick=()=>setPhase(button.dataset.phase));
  get('Now').onclick=()=>{view=day;setPhase('auto');root.querySelector('[data-phase="'+selectedPhase()+'"]').focus({preventScroll:true})};
  get('Windows').onclick=()=>{readWindows();get('MorningStart').value=windows.morning;get('DaytimeStart').value=windows.daytime;get('NightStart').value=windows.night;get('WindowsError').textContent='';windowsDialog.showModal()};
  get('WindowsCancel').onclick=()=>windowsDialog.close();
  get('WindowsForm').onsubmit=e=>{e.preventDefault();const choice={morning:get('MorningStart').value,daytime:get('DaytimeStart').value,night:get('NightStart').value};
    if(!phaseRules.valid(choice)){get('WindowsError').textContent='Choose morning, daytime and night times in chronological order.';return}
    try{localStorage.setItem(windowsKey,JSON.stringify(choice))}catch{get('WindowsError').textContent='Device storage unavailable. Times were not saved.';return}
    windows=choice;windowsDialog.close();phaseView='auto';render();
  };
  const destination=(g,n)=>g==='Schedule'?(config(g,n).destination??(n==='Study'?'study':'')):'';
  const routine=['Wake up and hygiene','Stretching','Study','Running','Chess practice','Dailies','Reading','Creative practice','Prepare for tomorrow'];
  const defaults=['Chess puzzles','Wordle','RNGdle','Microsoft Rewards','AniList','Discord channel change'];
  const training=['Rest day','Easy run or walk','Recovery walk','Aerobic practice','Recovery walk','Easy run or walk','Longer easy walk or run'];
  const decks=['Leaving Cert','Human Encyclopedia','Mental Skills','Languages','Practical Knowledge'];
  const art=[
    'M3 15v-3h1V9h2V7H3v1H1V5h2V3h2V1h5v2h2v2h1v7h1v3H3M6 4v1h1V4z',
    'M1 4h2v9h9v2H1zM4 1h11v11H4zM6 4v1h7V4zM6 7v1h5V7z',
    'M1 1h6v6H1zM9 1h6v6H9zM1 9h6v6H1zM9 9h6v6H9z',
    'M1 2h14v10H7v1H5v2H3v-3H1zM3 5v2h2V5zM7 5v2h2V5zM11 5v2h2V5z',
    'M5 1h6v1h2v2h2v8h-2v2h-2v1H5v-1H3v-2H1V4h2V2h2zM5 3v2H3v3h3v2h2v3h2V9h2V7H8V5h2V3z',
    'M1 15v-4h2V9h2V7h2V5h2V3h2V1h2v2h2v2h-2v2h-2v2H9v2H7v2H5v2z'
  ];
  const flame='M7 0h2v2h2v3h1v2h1V5h1v4h1v3h-2v2h-2v1H5v-1H3v-2H2V7h2V5h1v3h1V4h1zM7 9v2H6v3h4v-3H9V9z';
  const icon=(path,size)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 16 16"><path fill-rule="evenodd" d="'+path+'"/></svg>';
  const deviceKey='uc-quests-v1';
  const guestKey=deviceKey+':guest';
  let key=guestKey, founder=false, ready=true;
  const hints={
    'Wake up and hygiene':'Brush your teeth, wash up and get ready.',
    Stretching:'Follow your mobility and posture routine.',
    Dexterity:'Practise cubing, pen spinning, cardistry or knots.',
    Study:'Practise Leaving Cert questions and correct mistakes.',
    'Chess practice':'Solve tactics, play a game and review mistakes.',
    Running:'VO2MAXXING - Follow today’s training or recovery plan.',
    'Physical training':'Follow today’s strength or recovery routine.',
    Reading:'Read 10 pages and recall the main idea.',
    Anki:'Review due cards first - Leaving Cert, general knowledge, geography, Morse code and languages.',
    'Prepare for tomorrow':'Pack your bag and check unfinished dailies.',
    'Creative practice':'Practise drawing, voice or handwriting.'
  };
  const autoZone=()=>Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
  const timezone=()=>{const z=data.settings?.timezone||autoZone();try{new Intl.DateTimeFormat('en',{timeZone:z});return z}catch{return autoZone()}};
  const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:timezone(),year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  let data={history:{},custom:{}}, day=today(), daily=false;
  const warn=()=>get('Warning').textContent='Storage unavailable. Changes last only on this page.';
  function read(){
    try{data=JSON.parse(localStorage.getItem(key))||{history:{},custom:{}}}catch{warn()}
  }
  function save(){
    try{localStorage.setItem(key,JSON.stringify(data));window.questSaved?.(key)}catch{warn()}
  }
  read();day=today();
  window.questStore={
    deviceKey,guestKey,
    get key(){return key},get founder(){return founder},get ready(){return ready},timezone,today,
    setTimezone(zone){if(zone){try{new Intl.DateTimeFormat('en',{timeZone:zone})}catch{return}}data.settings={...data.settings,timezone:zone};save();refresh()},
    setFounder(isFounder){if(founder!==isFounder){founder=isFounder;if(founder)window.selectStudyAccount?.(key);refresh()}},
    setReady(){if(!ready){ready=true;refresh()}},
    snapshot:()=>structuredClone(data),
    addRecord(entry){
      data.records??={};
      data.records[crypto.randomUUID()]=entry;
      save();
    },
    select(next){document.getElementById("pEdit")?.close();record.close();dialog.close();windowsDialog.close();phaseView='auto';key=next;founder=false;ready=next===guestKey;data={history:{},custom:{}};read();day=today();view=day;window.selectStudyAccount?.(next);refresh()},
    reload(){read();refresh();edit()}
  };
  let view=day;
  const dateAt=n=>new Date(Date.parse(view)-n*86400000);
  const dateKey=n=>dateAt(n).toISOString().slice(0,10);
  const group=()=>daily?'Dailies':'Schedule';
  const id=name=>name.toLowerCase();
  const unique=items=>items.filter((n,i)=>items.findIndex(v=>id(v)===id(n))===i);
  const config=(g,n)=>data.questPrefs?.[g]?.[id(n)]||{};
  function allNames(g){
    return unique(g==='Dailies'?[...(founder?defaults:[]),...(data.custom.Dailies||[])]:[...(founder?routine:[]),...['Schedule','School','Weekend','Minimal'].flatMap(k=>data.custom[k]||[])]).filter(n=>!config(g,n).deleted);
  }
  function ordered(g,items){
    const order=data.questOrder?.[g]||[];
    return [...items].sort((a,b)=>{const index=n=>{const i=order.indexOf(id(n));return i===-1?order.length+items.indexOf(n):i};return index(a)-index(b)});
  }
  function plan(){
    const weekday=dateAt(0).getUTCDay(),legacy=[0,6].includes(weekday)?'Weekend':'School';
    const extra=['Schedule',legacy,'Minimal'].flatMap(k=>data.custom[k]||[]);
    const available=(g,n)=>{const c=config(g,n);return !c.deleted&&!c.paused&&!c.archived&&(!c.days||c.days.includes(weekday))};
    const daily=ordered('Dailies',unique([...(founder?defaults:[]),...(data.custom.Dailies||[])])).filter(n=>available('Dailies',n));
    let schedule=ordered('Schedule',unique([...(founder?routine:[]),...extra,...(daily.length&&!founder?['Dailies']:[])])).filter(n=>n==='Dailies'?daily.length>0:available('Schedule',n));
    return {Schedule:schedule,Dailies:daily};
  }
  const taskLabel=(g,n)=>config(g,n).label||(founder&&n==='Running'?'VO2MAXXING':founder&&n==='Study'?'Leaving Cert':n);
  const savedHint=(g,n)=>config(g,n).details??data.instructions?.[g]?.[n]??data.instructions?.School?.[n]??data.instructions?.Weekend?.[n]??data.instructions?.Minimal?.[n];
  const taskHint=(g,n)=>data.questObjectives?.[view]?.[g]?.[id(n)]||savedHint(g,n)||(founder?(n==='Running'?training[dateAt(0).getUTCDay()]:hints[n]):'');
  function changeConfig(g,n,change){data.questPrefs??={};data.questPrefs[g]??={};Object.defineProperty(data.questPrefs[g],id(n),{value:{...config(g,n),...change},enumerable:true,writable:true,configurable:true});save();render()}
  const active=()=>view<day&&data.plans?.[view]||plan();
  const names=()=>active()[group()];
  const done=(name,n=0)=>data.history[dateKey(n)]?.includes(id(name))||false;
  function choose(date){
    if(!date)return;
    if(view!==date)phaseView='auto';view=date;render();
  }
  window.dashboardChooseDate=date=>{if(/^\d{4}-\d{2}-\d{2}$/.test(date)&&date>='2020-01-01'&&date<='2099-12-31'){choose(date);window.dashboardSetView?.('today')}};
  get('Calendar').onchange=e=>{if(e.target.validity.valid)choose(e.target.value)};
  get('Today').onclick=()=>choose(day);
  function render(){
    const live=view===day;
    readWindows();const current=active();
    const phase=selectedPhase();lastAutoPhase=nowPhase();
    const schedule=phase==='all'?current.Schedule:phase==='streaks'?[]:current.Schedule.filter(n=>n!=='Dailies'&&phaseOf(n)===phase);
    root.querySelectorAll('[data-phase]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.phase===phase)));
    get('SchedulePanel').hidden=phase==='streaks';document.getElementById('dStreakPanel').hidden=phase!=='streaks';
    const ranges={morning:windows.morning+'-'+windows.daytime,daytime:windows.daytime+'-'+windows.night,night:windows.night+'-'+windows.morning};
    get('PhaseStatus').textContent=!live?(view<day?'Past date - read only':'Future date - preview'):(phaseView==='auto'?'Now: ': '')+phaseNames[phase]+(ranges[phase]?' - '+ranges[phase]:phase==='all'?' - Full checklist':' - Recurring check-ins');
    get('Now').hidden=!live||phaseView==='auto';get('Now').disabled=get('Now').hidden;get('Windows').disabled=!live||!ready;
    if(ready&&live&&(current.Schedule.length||current.Dailies.length||data.plans?.[day])&&JSON.stringify(data.plans?.[day])!==JSON.stringify(current)){
      data.plans??={};data.plans[day]=current;save();
    }
    const completed=current.Dailies.filter(n=>done(n)).length;
    const complete=n=>n==='Dailies'?completed===current.Dailies.length:done(n);
    const count=schedule.filter(complete).length;
    get('Edit').disabled=!live||!ready;get('Edit').hidden=phase==='streaks';
    get('EditDailies').disabled=!live||!ready;
    get('Calendar').value=view;
    get('Today').hidden=live;
    get('Date').textContent=dateAt(0).toLocaleDateString('en-IE',{timeZone:'UTC',weekday:'short',day:'numeric',month:'short'});
    get('Count').textContent=(phase==='streaks'?completed+' / '+current.Dailies.length:count+' / '+schedule.length)+' complete';
    get('Bar').innerHTML='<i class="filled"></i>'.repeat(count)+'<i></i>'.repeat(schedule.length-count);
    document.getElementById('dDailyCount').textContent=completed+' / '+current.Dailies.length;
    get('Note').textContent=!live?(view>day?'Preview only':data.plans?.[view]?'History - read only':'Earlier check-ins shown on current list'):'Resets at midnight - '+timezone().replaceAll('_',' ');
    remind();
    renderList(schedule,false,live,current,completed);
    renderList(current.Dailies,true,live,current,completed);
    const groupForNext=phase==='streaks'?'Dailies':'Schedule';
    const candidate=live&&ready?(phase==='streaks'?current.Dailies.find(n=>!done(n)):schedule.find(n=>n!=='Dailies'&&!done(n))):null;
    const nextTask=candidate?{group:groupForNext,key:id(candidate),label:taskLabel(groupForNext,candidate),detail:taskHint(groupForNext,candidate),destination:destination(groupForNext,candidate)}:null;
    window.dashboardRender?.(structuredClone(data),{day,view,current:structuredClone(current),key,phase,nextTask});
  }
  function renderList(items,isDaily,live,current,completed){
    const list=isDaily?get('DailyList'):get('List'), taskGroup=isDaily?'Dailies':'Schedule';
    list.replaceChildren();
    if(!items.length){const empty=document.createElement('p');empty.className='dash-empty';empty.textContent=live?(isDaily?'No streaks scheduled. Edit to add your own.':'No tasks in this routine. Edit to add one, or choose All.'):'No quests recorded.';list.append(empty)}
    items.forEach((name,index)=>{
      const row=document.createElement('button');
      row.type='button';row.className=isDaily?'task daily':'task';row.dataset.taskKey=id(name);
      const bundle=!isDaily&&name==='Dailies';
      row.setAttribute('role','checkbox');
      row.setAttribute('aria-checked',bundle?completed===current.Dailies.length:done(name));
      row.disabled=!live||!ready;
      row.innerHTML='<i aria-hidden="true"></i><span></span>';
      const label=row.querySelector('span');label.className='dash-task-label';
      label.textContent=bundle?'Daily streaks':taskLabel(taskGroup,name);
      const hint=bundle?completed+' / '+current.Dailies.length+' complete':taskHint(taskGroup,name);
      if(founder&&name==='Anki'){
        const deck=document.createElement('span');deck.className='decks';
        for(const title of decks){const item=document.createElement('span');item.textContent=title;deck.append(item)}
        label.append(deck);
      }
      if(typeof hint==='string'&&hint){
        const detail=document.createElement('span');detail.className='detail';detail.textContent=hint;label.append(detail);
      }
      if(isDaily){
        const week=document.createElement('small');week.className='dash-week-pips';
        for(let n=6;n>=0;n--){
          const box=document.createElement('em');if(done(name,n))box.className='hit';
          box.title=dateKey(n)+(done(name,n)?' completed':' incomplete');week.append(box);
        }
        label.append(week);
        const {streak}=questStats(data,name,view);
        const result=data.results?.[view+':'+id(name)];
        if(result){const line=document.createElement('span');line.className='detail';line.textContent=result;label.append(line)}
        row.insertAdjacentHTML('beforeend','<strong class="dash-streak-number">'+icon(flame,15)+streak+'</strong>');
        row.setAttribute('aria-label',name+', '+streak+' day streak');
      }
      if(bundle){
        row.disabled=false;row.classList.add('dash-bundle');row.removeAttribute('role');row.removeAttribute('aria-checked');
        row.querySelector('i').remove();row.insertAdjacentHTML('afterbegin','<span class="dash-bundle-icon" aria-hidden="true">'+icon(flame,18)+'</span>');
        row.insertAdjacentHTML('beforeend','<strong>›</strong>');
        row.onclick=()=>{setPhase('streaks');root.querySelector('[data-phase=streaks]').focus({preventScroll:true})};
      }else row.onclick=()=>{
        if(today()!==day||view!==day){refresh();return}
        const checked=new Set(data.history[day]);
        if(checked.has(id(name)))checked.delete(id(name));else checked.add(id(name));
        data.history[day]=[...checked];
        save();render();const item=list.children[index];(item?.querySelector('button')||item)?.focus({preventScroll:true});
      };
      if(isDaily&&live&&ready){
        const wrap=document.createElement('div'),edit=document.createElement('button');
        wrap.className='dailyWrap';edit.className='recordButton';edit.type='button';
        edit.textContent='Edit';edit.setAttribute('aria-label','Edit streak and result for '+name);
        edit.onclick=()=>openRecord(name);wrap.append(row,edit);list.append(wrap);
      }else if(!isDaily&&!bundle&&destination(taskGroup,name)==='study'){
        const wrap=document.createElement('div'),jump=document.createElement('button');wrap.className='dash-task-wrap';jump.className='dash-task-link';jump.type='button';jump.textContent='Study';jump.setAttribute('aria-label','Open Learning Hall for '+taskLabel(taskGroup,name));jump.onclick=()=>window.openStudy();wrap.append(row,jump);list.append(wrap);
      }else list.append(row);
    });
  }
  const record=document.getElementById('record');
  const [amount,score]=record.querySelectorAll('input');
  let selected;
  function openRecord(name){
    selected=name;
    const stats=questStats(data,name,day);
    document.getElementById('recordName').textContent=name;
    document.getElementById('recordStats').textContent='Current '+stats.streak+' / Best '+stats.best+' / '+stats.count+' logged';
    amount.value='';score.value=data.results?.[day+':'+id(name)]||'';
    score.placeholder=({'Wordle':'Attempts, e.g. 3/6','RNGdle':'Roll, rarity and EP','Chess puzzles':'Puzzle rating','Microsoft Rewards':'Points'})[name]||'Optional result';
    record.showModal();
  }
  document.getElementById('cancelRecord').onclick=()=>record.close();
  record.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    if(view!==today()){record.close();refresh();return}
    if(amount.value!==''){
      data.imports??={};data.imports['q:'+id(selected)]={date:dateKey(1),days:Number(amount.value)};
    }
    data.results??={};data.results[day+':'+id(selected)]=score.value.trim();
    record.close();save();render();
  };
  function remind(){
    const hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:timezone(),hour:'2-digit',hourCycle:'h23'}).format(new Date()));
    const missing=plan().Dailies.filter(n=>!data.history[day]?.includes(id(n)));
    const notice=hour>=21&&missing.length?missing.length+' dailies left before midnight':'';
    if(view===day&&notice)get('Note').textContent=notice;
    const entry=document.querySelector('a[href="#dashboard"]');
    entry.dataset.remaining=notice?String(missing.length):'';
  }
  setInterval(remind,30000);remind();
  window.addEventListener('popstate',()=>record.close());
  function refresh(){
    if(day!==today()){day=today();view=day;phaseView='auto';record.close();dialog.close();windowsDialog.close();document.getElementById('dWorkspace').scrollTop=0}
    render();
    window.updateProfile?.();
  }
  window.refreshQuests=(context)=>{
    const workspace=document.getElementById('dWorkspace');
    const resume=context?.key===key&&context?.day===today();
    if(!resume){view=day;phaseView='auto';window.dashboardSetView?.('today');workspace.scrollTop=0}
    window.dashboardCloseMenu?.();refresh();
    if(resume&&Number.isFinite(context.scrollTop))workspace.scrollTop=context.scrollTop;
    if(!resume||!context.focus)return null;
    const focus=context.focus;
    if(focus.id){const target=document.getElementById(focus.id);return root.contains(target)?target:null}
    if(focus.taskKey)return [...get('List').querySelectorAll('.dash-task-wrap')].find(w=>w.querySelector('[data-task-key]')?.dataset.taskKey===focus.taskKey)?.querySelector('.dash-task-link')||null;
    if(focus.route)return [...root.querySelectorAll('[data-route]')].find(b=>b.dataset.route===focus.route)||null;
    return null;
  };
  root.addEventListener('click',e=>{if(e.target.closest('button'))playClick()});
  function edit(){
    get('Heading').textContent=daily?'Manage streaks':'Manage routines';
    const container=get('Custom'),g=group();
    container.replaceChildren();
    const items=ordered(g,allNames(g).filter(n=>n!=='Dailies'));
    for(const [index,name] of items.entries()){
      const c=config(g,name),box=document.createElement('details'),head=document.createElement('summary');
      box.className='quest-setting';head.textContent=taskLabel(g,name)+(c.archived?' - Archived':c.paused?' - Paused':'');box.append(head);
      const make=(tag,label)=>{const n=document.createElement(tag);if(label)n.textContent=label;box.append(n);return n};
      const field=(label,value,max)=>{const l=make('label',label),n=document.createElement('input');n.value=value;n.maxLength=max;l.append(n);return n};
      const title=field('Display name',taskLabel(g,name),48),details=field('Objective',savedHint(g,name)||'',150);
      details.placeholder='Default: '+(taskHint(g,name)||'No objective');
      const specific=field("Today's objective (optional)",data.questObjectives?.[day]?.[g]?.[id(name)]||'',150);
      specific.placeholder='Override for today only';
      let phase,dest;
      const selector=(label,items,value)=>{const l=make('label',label),n=document.createElement('select');for(const [v,t] of items){const option=document.createElement('option');option.value=v;option.textContent=t;n.append(option)}n.value=value;l.append(n);return n};
      if(g==='Schedule'){phase=selector('Routine',phaseRules.phases.map(p=>[p,phaseNames[p]]),phaseOf(name));dest=selector('Open tool',[['','None'],['study','Learning Hall']],destination(g,name))}
      const weekdays=make('div');weekdays.className='quest-days';
      const checks=[1,2,3,4,5,6,0].map((d,i)=>{const l=document.createElement('label'),n=document.createElement('input');n.type='checkbox';n.checked=!c.days||c.days.includes(d);l.append(n,['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]);weekdays.append(l);return [d,n]});
      const actions=make('div');actions.className='quest-actions';
      const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;actions.append(b);b.onclick=fn;return b};
      button('Save',()=>{const label=title.value.trim();if(!label)return title.focus();data.questObjectives??={};data.questObjectives[day]??={};data.questObjectives[day][g]??={};
        Object.defineProperty(data.questObjectives[day][g],id(name),{value:specific.value.trim(),enumerable:true,configurable:true,writable:true});
        changeConfig(g,name,{label,details:details.value.trim(),days:checks.filter(([,n])=>n.checked).map(([d])=>d),...(g==='Schedule'?{phase:phase.value,destination:dest.value}:{})});edit()});
      button(c.paused?'Resume':'Pause',()=>{changeConfig(g,name,{paused:!c.paused});edit()});
      button(c.archived?'Restore':'Archive',()=>{changeConfig(g,name,{archived:!c.archived});edit()});
      button('Delete',()=>{if(confirm('Remove '+taskLabel(g,name)+' from your routine? Past activity is retained.')){changeConfig(g,name,{deleted:true});edit()}});
      const move=delta=>{const order=ordered(g,allNames(g));const i=order.indexOf(name),other=items[index+delta],j=order.indexOf(other);if(j<0)return;[order[i],order[j]]=[order[j],order[i]];data.questOrder??={};data.questOrder[g]=order.map(id);save();edit();render()};
      button('↑',()=>move(-1)).disabled=index===0;button('↓',()=>move(1)).disabled=index===items.length-1;
      container.append(box);
    }
  }
  function openEditor(isDaily){daily=isDaily;get('NewPhaseLabel').hidden=isDaily;get('NewPhase').value=phaseRules.phases.includes(selectedPhase())?selectedPhase():'daytime';get('Details').hidden=false;get('Details').value='';input.value='';input.setCustomValidity('');edit();dialog.showModal()}
  get('Edit').onclick=()=>openEditor(false);get('EditDailies').onclick=()=>openEditor(true);
  get('Close').onclick=()=>dialog.close();
  input.oninput=()=>input.setCustomValidity('');
  dialog.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    if(!ready||day!==today()){refresh();return}
    const name=input.value.trim().replace(/\s+/g,' ');
    if(!name||id(name)==='dailies'||['Schedule','Dailies'].some(g=>allNames(g).some(item=>id(item)===id(name)))){
      input.setCustomValidity(name?'Already on this list':'Enter a name');input.reportValidity();return;
    }
    if(config(group(),name).deleted){changeConfig(group(),name,{deleted:false,archived:false,paused:false})}
    if(!data.custom[group()]?.some(n=>id(n)===id(name))) (data.custom[group()]??=[]).push(name);
    const hint=get('Details').value.trim();
    if(hint){
      data.instructions??={};
      data.instructions[group()]={...data.instructions[group()],[name]:hint};
    }
    if(group()==='Schedule'){data.questPrefs??={};data.questPrefs.Schedule??={};Object.defineProperty(data.questPrefs.Schedule,id(name),{value:{...config('Schedule',name),phase:get('NewPhase').value},enumerable:true,writable:true,configurable:true})}
    get('Details').value='';input.value='';save();edit();render();
  };
  get('Back').onclick=()=>returnToMenu();
  root.onkeydown=e=>{if(e.key==='Escape'&&!root.querySelector("dialog[open]"))returnToMenu()};
  window.addEventListener('popstate',()=>{dialog.close();windowsDialog.close()});
  window.addEventListener('storage',e=>{if(e.key===key){read();refresh();edit()}else if(e.key===windowsKey){windowsKey='';readWindows();render()}});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
  setInterval(()=>{if(day!==today())refresh();else if(!root.inert&&view===day&&nowPhase()!==lastAutoPhase)render()},10000);
})();
