(() => {
  const root=document.getElementById('quests');
  const get=id=>document.getElementById('q'+id);
  const dialog=root.querySelector('dialog'), input=dialog.querySelector('input');
  const editorHeader=document.createElement('header');editorHeader.className='quest-editor-header';
  const editorHeading=dialog.querySelector('h2'),editorDone=document.createElement('button');editorDone.type='button';editorDone.textContent='Close';editorDone.onclick=()=>dialog.close();
  editorHeading.before(editorHeader);editorHeader.append(editorHeading,editorDone);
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
    select(next){document.getElementById("pEdit")?.close();record.close();practiceDialog.close();dialog.close();key=next;loadFocus();founder=false;ready=next===guestKey;data={history:{},custom:{}};read();day=today();view=day;window.selectStudyAccount?.(next);refresh()},
    reload(){read();refresh();edit()}
  };
  let view=day;
  const dateAt=n=>new Date(Date.parse(view)-n*86400000);
  const dateKey=n=>dateAt(n).toISOString().slice(0,10);
  const group=()=>daily?'Dailies':'Schedule';
  const focusButton=document.createElement('button');focusButton.type='button';focusButton.id='qFocus';focusButton.textContent='Hide done';focusButton.setAttribute('aria-pressed','false');
  get('Edit').before(focusButton);let focusOnly=false;
  function loadFocus(){try{focusOnly=localStorage.getItem(key+':focus-v1')==='true'}catch{focusOnly=false}}
  loadFocus();
  focusButton.onclick=()=>{focusOnly=!focusOnly;try{localStorage.setItem(key+':focus-v1',String(focusOnly))}catch{}render()};

  const id=name=>name.toLowerCase();
  const unique=items=>items.filter((n,i)=>items.findIndex(v=>id(v)===id(n))===i);
  const own=(o,k)=>o&&Object.hasOwn(o,k)?o[k]:undefined;
  const config=(g,n)=>own(data.questPrefs?.[g],id(n))||{};
  // Private targets use the existing account-scoped quest save and never enter public profiles.
  const targetKinds={handbook:'Handbook',encyclopedia:'Encyclopedia',recall:'Recall',academics:'Academics',minigames:'Minigames'};
  const validRef=v=>typeof v==='string'&&/^[a-z0-9][a-z0-9/_.:-]{0,100}$/i.test(v)&&!v.split('/').some(k=>['__proto__','constructor','prototype'].includes(k));
  function targetConfig(c){
    const value=Number(c.targetValue);
    return Number.isFinite(value)&&value>0&&value<=1000000000&&typeof c.targetUnit==='string'&&c.targetUnit.trim()
      ?{value,unit:c.targetUnit.trim().slice(0,24)}:null;
  }
  function plannedTarget(g,n){return view<day?own(data.questPractice?.[view]?.[g],id(n))?.target:targetConfig(config(g,n))}
  function practiceEntry(g,n){return own(data.questPractice?.[view]?.[g],id(n))}
  function snapshotTarget(g,n,value,logged){
    const target=targetConfig(config(g,n));
    if(!target)return false;
    data.questPractice??={};data.questPractice[day]??={};data.questPractice[day][g]??={};
    const old=own(data.questPractice[day][g],id(n));
    const next={target,value:Math.max(0,Math.min(1000000000,Number(value)||0)),logged:logged??old?.logged??false};
    if(JSON.stringify(old)===JSON.stringify(next))return false;
    Object.defineProperty(data.questPractice[day][g],id(n),{value:next,enumerable:true,writable:true,configurable:true});
    return true;
  }
  function openPractice(g,n){
    const cfg=config(g,n),kind=cfg.practiceKind,ref=cfg.practiceRef;
    if(!Object.hasOwn(targetKinds,kind))return;
    if(typeof window.ucMasterOpen==='function'&&window.ucMasterOpen(kind,validRef(ref)?ref:undefined)!==false)return;
    if(window.ucAchievementRelease&&!window.ucAchievementRelease.canConnect(location)){
      const paths={encyclopedia:'knowledge',handbook:'knowledge',recall:'recall',academics:'academics',minigames:'games'};
      const link=new URL('master/'+paths[kind]+'/index.html',document.baseURI);
      if(kind==='handbook'||kind==='encyclopedia'){link.searchParams.set('mode',kind);if(validRef(ref))link.searchParams.set(kind==='handbook'?'achievement':'entry',ref)}
      else if(validRef(ref))link.searchParams.set(kind==='academics'?'topic':kind==='minigames'?'game':'article',ref);
      location.assign(link.href);return;
    }
    const methods={handbook:'openHandbook',encyclopedia:'openLibrary',recall:'openLibrary',academics:'openStudy',minigames:'openMinigames'};
    if(kind==='handbook'&&validRef(ref)&&ref.includes('/'))window.openHandbook?.(...ref.split('/').slice(0,2));
    else window[methods[kind]]?.();
  }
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
    view=date;render();
  }
  window.dashboardChooseDate=date=>{if(/^\d{4}-\d{2}-\d{2}$/.test(date)&&date>='2020-01-01'&&date<='2099-12-31')choose(date)};
  get('Calendar').onchange=e=>{if(e.target.validity.valid)choose(e.target.value)};
  get('Today').onclick=()=>choose(day);
  function render(){
    const live=view===day;
    const current=active();
    if(ready&&live&&(current.Schedule.length||current.Dailies.length||data.plans?.[day])&&JSON.stringify(data.plans?.[day])!==JSON.stringify(current)){
      data.plans??={};data.plans[day]=current;save();
    }
    if(live&&ready){
      let changed=false;
      for(const g of ['Schedule','Dailies'])for(const n of current[g])if(n!=='Dailies'){
        const existing=own(data.questPractice?.[day]?.[g],id(n));
        const configured=targetConfig(config(g,n));
        if(configured){
          changed=snapshotTarget(g,n,existing?.value??0)||changed;
          if(existing?.logged){
            const checked=new Set(data.history[day]),complete=existing.value>=configured.value;
            if(complete!==checked.has(id(n))){if(complete)checked.add(id(n));else checked.delete(id(n));data.history[day]=[...checked];changed=true}
          }
        }
      }
      if(changed)save();
    }
    const completed=current.Dailies.filter(n=>done(n)).length;
    const complete=n=>n==='Dailies'?completed===current.Dailies.length:done(n);
    const count=current.Schedule.filter(complete).length;
    focusButton.hidden=!live;focusButton.textContent=focusOnly?'Show all':'Hide done';focusButton.setAttribute('aria-pressed',String(focusOnly));
    get('Edit').disabled=!live||!ready;
    get('EditDailies').disabled=!live||!ready;
    get('Calendar').value=view;
    get('Today').hidden=live;
    get('Date').textContent=dateAt(0).toLocaleDateString('en-IE',{timeZone:'UTC',weekday:'short',day:'numeric',month:'short'});
    get('Count').textContent=count+' / '+current.Schedule.length+' complete';
    get('Bar').innerHTML='<i class="filled"></i>'.repeat(count)+'<i></i>'.repeat(current.Schedule.length-count);
    document.getElementById('dDailyCount').textContent=completed+' / '+current.Dailies.length;
    get('Note').textContent=!live?(view>day?'Preview only':data.plans?.[view]?'History · read only':'Earlier check-ins shown on current list'):'Resets at midnight · '+timezone().replaceAll('_',' ');
    remind();
    renderList(current.Schedule,false,live,current,completed);
    renderList(current.Dailies,true,live,current,completed);
    window.dashboardRender?.(structuredClone(data),{day,view,current:structuredClone(current),key});
  }
  function renderList(items,isDaily,live,current,completed){
    const list=isDaily?get('DailyList'):get('List'), taskGroup=isDaily?'Dailies':'Schedule';
    list.replaceChildren();
    const hasPlan=items.length>0;
    if(focusOnly&&live)items=items.filter(n=>n==='Dailies'&&!isDaily?completed!==current.Dailies.length:!done(n));
    if(!items.length){const empty=document.createElement('p');empty.className='dash-empty';empty.textContent=live&&focusOnly&&hasPlan?'All quests on this list complete. Show all to review.':live?'No quests scheduled. Edit to add your own.':'No quests recorded.';list.append(empty)}
    items.forEach((name,index)=>{
      const row=document.createElement('button');
      row.type='button';row.className=isDaily?'task daily':'task';
      const bundle=!isDaily&&name==='Dailies';
      row.setAttribute('role','checkbox');
      row.setAttribute('aria-checked',bundle?completed===current.Dailies.length:done(name));
      row.disabled=!live||!ready;
      row.innerHTML='<i aria-hidden="true"></i><span></span>';
      const label=row.querySelector('span');label.className='dash-task-label';
      const nameText=document.createElement('span');nameText.className='quest-name';nameText.textContent=taskLabel(taskGroup,name);label.append(nameText);
      const hint=bundle?completed+' / '+current.Dailies.length+' complete':taskHint(taskGroup,name);
      const target=plannedTarget(taskGroup,name),progress=practiceEntry(taskGroup,name);
      if(target&&live&&ready)row.setAttribute('aria-haspopup','dialog');
      if(target){
        const value=Number(progress?.value)||0;
        const meter=document.createElement('span');meter.className='quest-target-line';
        const text=document.createElement('span');text.className='quest-target-text';text.textContent=value.toLocaleString('en-IE')+' / '+Number(target.value).toLocaleString('en-IE')+' '+target.unit;meter.append(text);
        const bar=document.createElement('span');bar.className='quest-target-bar';
        const fill=document.createElement('span');fill.style.width=Math.max(0,Math.min(100,100*value/target.value))+'%';bar.append(fill);meter.append(bar);label.append(meter);
      }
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
        const {streak,best,count}=questStats(data,name,view);
        const metrics=document.createElement('span');metrics.className='detail';
        metrics.textContent='Best '+best+' · '+count+' logged';label.append(metrics);
        const result=data.results?.[view+':'+id(name)];
        if(result){const line=document.createElement('span');line.className='detail';line.textContent=result;label.append(line)}
        row.insertAdjacentHTML('beforeend','<strong class="dash-streak-number">'+icon(flame,15)+streak+'</strong>');
        row.setAttribute('aria-label',name+', '+streak+' day streak'+(target?', '+(Number(progress?.value)||0)+' of '+target.value+' '+target.unit:''));
      }
      if(bundle){
        row.disabled=false;row.classList.add('dash-bundle');row.removeAttribute('role');row.removeAttribute('aria-checked');
        row.querySelector('i').remove();row.insertAdjacentHTML('afterbegin','<span class="dash-bundle-icon" aria-hidden="true">'+icon(flame,18)+'</span>');
        row.insertAdjacentHTML('beforeend','<strong>›</strong>');
        row.onclick=()=>document.getElementById('dStreakPanel').scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
      }else row.onclick=()=>{
        if(today()!==day||view!==day){refresh();return}
        if(target){openTarget(taskGroup,name);return}
        const checked=new Set(data.history[day]);
        if(checked.has(id(name)))checked.delete(id(name));else checked.add(id(name));
        data.history[day]=[...checked];
        save();render();const item=list.children[index];(item?.querySelector('button')||item||focusButton)?.focus({preventScroll:true});
      };
      const cfg=config(taskGroup,name),linked=Object.hasOwn(targetKinds,cfg.practiceKind);
      if((isDaily&&live&&ready)||linked||target){
        const wrap=document.createElement('div'),actions=document.createElement('div');
        wrap.className=isDaily?'dailyWrap quest-linked':'quest-linked';actions.className='quest-link-actions';
        wrap.append(row,actions);
        const action=(title,aria,handler)=>{const b=document.createElement('button');b.type='button';b.className='recordButton';b.textContent=title;b.setAttribute('aria-label',aria);b.onclick=handler;actions.append(b)};
        if(target&&live&&ready)action('Log progress','Log progress for '+name,()=>openTarget(taskGroup,name));
        if(linked)action('Open '+targetKinds[cfg.practiceKind],'Open '+targetKinds[cfg.practiceKind]+' for '+name,()=>openPractice(taskGroup,name));
        if(isDaily&&live&&ready)action('Edit','Edit streak and result for '+name,()=>openRecord(name));
        if(!actions.childElementCount)actions.remove();
        list.append(wrap);
      }else list.append(row);
    });
  }
  const practiceDialog=document.createElement('dialog');practiceDialog.id='questPracticeDialog';practiceDialog.setAttribute('aria-labelledby','questPracticeTitle');
  practiceDialog.innerHTML='<form><h2 id="questPracticeTitle">Log practice</h2><p id="questPracticeHint"></p><label>Actual amount<input type="number" min="0" max="1000000000" step="any" required inputmode="decimal"></label><p class="quest-private">Reaching the target completes this quest. Results are private account practice data.</p><div class="quest-link-actions"><button type="submit">Save progress</button><button type="button" class="quest-cancel">Cancel</button></div></form>';
  root.append(practiceDialog);const practiceInput=practiceDialog.querySelector('input');let practiceSelection;
  function openTarget(g,n){
    const t=targetConfig(config(g,n));if(!ready||view!==day||!t)return;
    practiceSelection={g,n,day,key};practiceDialog.querySelector('h2').textContent=taskLabel(g,n);
    practiceDialog.querySelector('#questPracticeHint').textContent='Today’s target: '+t.value+' '+t.unit;
    practiceInput.value=String(own(data.questPractice?.[day]?.[g],id(n))?.value??0);practiceDialog.showModal();practiceInput.focus();practiceInput.select();
  }
  practiceDialog.querySelector('.quest-cancel').onclick=()=>practiceDialog.close();
  practiceDialog.querySelector('form').onsubmit=e=>{
    e.preventDefault();const p=practiceSelection;
    if(!p||p.day!==today()||p.key!==key||!ready||view!==day){practiceDialog.close();refresh();return}
    const t=targetConfig(config(p.g,p.n)),value=practiceInput.valueAsNumber;
    if(!t||!Number.isFinite(value)||value<0||value>1000000000)return;
    snapshotTarget(p.g,p.n,value,true);
    const checked=new Set(data.history[day]);if(value>=t.value)checked.add(id(p.n));else checked.delete(id(p.n));
    data.history[day]=[...checked];save();practiceDialog.close();render();
  };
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
  window.addEventListener('popstate',()=>{record.close();practiceDialog.close()});
  function refresh(){
    if(day!==today()){day=today();view=day;record.close();practiceDialog.close();dialog.close();document.getElementById('dWorkspace').scrollTop=0}
    render();
    window.updateProfile?.();
  }
  window.refreshQuests=()=>{view=day;document.getElementById('dWorkspace').scrollTop=0;refresh()};
  root.addEventListener('click',e=>{if(e.target.closest('button'))playClick()});
  function edit(){
    get('Heading').textContent=group()+' quests';
    const container=get('Custom'),g=group();
    container.replaceChildren();
    const items=ordered(g,allNames(g).filter(n=>n!=='Dailies'));
    for(const [index,name] of items.entries()){
      const c=config(g,name),box=document.createElement('details'),head=document.createElement('summary');
      box.className='quest-setting';head.textContent=taskLabel(g,name)+(c.archived?' · Archived':c.paused?' · Paused':'');box.append(head);
      const make=(tag,label)=>{const n=document.createElement(tag);if(label)n.textContent=label;box.append(n);return n};
      const field=(label,value,max)=>{const l=make('label',label),n=document.createElement('input');n.value=value;n.maxLength=max;l.append(n);return n};
      const title=field('Display name',taskLabel(g,name),48),details=field('Objective',savedHint(g,name)||'',150);
      details.placeholder='Default: '+(taskHint(g,name)||'No objective');
      const specific=field("Today's objective (optional)",data.questObjectives?.[day]?.[g]?.[id(name)]||'',150);
      specific.placeholder='Override for today only';
      const targetRow=make('div');targetRow.className='quest-target-fields';
      const targetLabel=document.createElement('label');targetLabel.textContent='Target amount (optional)';
      const amount=document.createElement('input');amount.type='number';amount.min='0.001';amount.max='1000000000';amount.step='any';amount.value=c.targetValue||'';amount.inputMode='decimal';targetLabel.append(amount);
      const unitLabel=document.createElement('label');unitLabel.textContent='Unit';
      const unit=document.createElement('input');unit.value=c.targetUnit||'';unit.maxLength=24;unit.placeholder='questions, pages, minutes…';unitLabel.append(unit);targetRow.append(targetLabel,unitLabel);
      const practiceLabel=make('label','Linked learning activity (optional)'),kind=document.createElement('select');
      kind.append(new Option('No link',''),...Object.entries(targetKinds).map(([v,t])=>new Option(t,v)));kind.value=c.practiceKind||'';practiceLabel.append(kind);
      const ref=field('Topic, guide or activity ID (optional)',c.practiceRef||'',101);ref.placeholder='e.g. physical/p-run5';
      for(const field of [amount,unit,ref,kind])field.addEventListener('input',()=>{amount.setCustomValidity('');unit.setCustomValidity('');ref.setCustomValidity('')});
      const note=make('small','Log actual amounts to complete a target. Links open a learning activity without auto-completing the quest. Target edits apply to today and later.');note.className='quest-private';
      const weekdays=make('div');weekdays.className='quest-days';
      const checks=[1,2,3,4,5,6,0].map((d,i)=>{const l=document.createElement('label'),n=document.createElement('input');n.type='checkbox';n.checked=!c.days||c.days.includes(d);l.append(n,['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]);weekdays.append(l);return [d,n]});
      const actions=make('div');actions.className='quest-actions';
      const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;actions.append(b);b.onclick=fn;return b};
      button('Save',()=>{const label=title.value.trim();if(!label)return title.focus();
        const targetValue=amount.value===''?null:amount.valueAsNumber,targetUnit=unit.value.trim(),practiceRef=ref.value.trim();
        amount.setCustomValidity(!Number.isFinite(targetValue)&&targetValue!==null?'Enter a valid amount.':'');
        const existing=own(data.questPractice?.[day]?.[g],id(name));
        unit.setCustomValidity(targetValue!==null&&!targetUnit?'Enter a unit.':targetValue!==null&&existing?.logged&&existing.target.unit!==targetUnit?'Today’s result is logged in '+existing.target.unit+'. Use a new quest for a different unit, or edit tomorrow.':'');
        ref.setCustomValidity(practiceRef&&(!kind.value||!validRef(practiceRef))?'Use a learning activity and a valid ID.':'');
        if(!amount.reportValidity()||!unit.reportValidity()||!ref.reportValidity())return;
        data.questObjectives??={};data.questObjectives[day]??={};data.questObjectives[day][g]??={};
        Object.defineProperty(data.questObjectives[day][g],id(name),{value:specific.value.trim(),enumerable:true,configurable:true,writable:true});
        changeConfig(g,name,{label,details:details.value.trim(),days:checks.filter(([,n])=>n.checked).map(([d])=>d),targetValue,targetUnit,practiceKind:kind.value,practiceRef});edit()});
      button(c.paused?'Resume':'Pause',()=>{changeConfig(g,name,{paused:!c.paused});edit()});
      button(c.archived?'Restore':'Archive',()=>{changeConfig(g,name,{archived:!c.archived});edit()});
      button('Delete',()=>{if(confirm('Remove '+taskLabel(g,name)+' from your routine? Past activity is retained.')){changeConfig(g,name,{deleted:true});edit()}});
      const move=delta=>{const order=ordered(g,allNames(g));const i=order.indexOf(name),other=items[index+delta],j=order.indexOf(other);if(j<0)return;[order[i],order[j]]=[order[j],order[i]];data.questOrder??={};data.questOrder[g]=order.map(id);save();edit();render()};
      button('↑',()=>move(-1)).disabled=index===0;button('↓',()=>move(1)).disabled=index===items.length-1;
      container.append(box);
    }
  }
  function openEditor(isDaily){daily=isDaily;get('Details').hidden=false;get('Details').value='';input.value='';input.setCustomValidity('');edit();dialog.showModal()}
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
    get('Details').value='';input.value='';save();edit();render();
  };
  get('Back').onclick=()=>returnToMenu();
  root.onkeydown=e=>{if(e.key==='Escape'&&!root.querySelector("dialog[open]"))returnToMenu()};
  window.addEventListener('popstate',()=>dialog.close());
  window.addEventListener('storage',e=>{if(e.key===key){read();refresh();edit()}});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
  setInterval(()=>{if(day!==today())refresh()},10000);
})();
