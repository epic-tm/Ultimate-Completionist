(() => {
  const root=document.getElementById('quests');
  const get=id=>document.getElementById('q'+id);
  const dialog=root.querySelector('dialog'), input=dialog.querySelector('input');
  const tabs=[...get('Tabs').children];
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
  let key=deviceKey;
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
  const clock=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Dublin',year:'numeric',month:'2-digit',day:'2-digit'});
  const today=()=>clock.format(new Date());
  let day=today(), daily=false, data={history:{},custom:{}};
  const warn=()=>get('Warning').textContent='Storage unavailable. Changes last only on this page.';
  function read(){
    try{data=JSON.parse(localStorage.getItem(key))||{history:{},custom:{}}}catch{warn()}
  }
  function save(){
    try{localStorage.setItem(key,JSON.stringify(data));window.questSaved?.(key)}catch{warn()}
  }
  read();
  window.questStore={
    deviceKey,
    snapshot:()=>structuredClone(data),
    addRecord(entry){
      data.records??={};
      data.records[crypto.randomUUID()]=entry;
      save();
    },
    select(next){document.getElementById("pEdit")?.close();record.close();dialog.close();key=next;data={history:{},custom:{}};read();refresh()},
    reload(){read();refresh();edit()}
  };
  let view=day;
  const dateAt=n=>new Date(Date.parse(view)-n*86400000);
  const dateKey=n=>dateAt(n).toISOString().slice(0,10);
  const group=()=>daily?'Dailies':'Schedule';
  const id=name=>name.toLowerCase();
  const unique=items=>items.filter((n,i)=>items.findIndex(v=>id(v)===id(n))===i);
  function plan(){
    // Preserve user-created tasks from the previous presets.
    const legacy=[0,6].includes(dateAt(0).getUTCDay())?'Weekend':'School';
    const extra=['Schedule',legacy,'Minimal'].flatMap(k=>data.custom[k]||[]);
    return {Schedule:unique([...routine,...extra]),Dailies:unique([...defaults,...(data.custom.Dailies||[])])};
  }
  const active=()=>view<day&&data.plans?.[view]||plan();
  const names=()=>active()[group()];
  const done=(name,n=0)=>data.history[dateKey(n)]?.includes(id(name))||false;
  function choose(date){
    if(!date)return;
    view=date;get('Scroll').scrollTop=0;render();
  }
  get('Calendar').onchange=e=>{if(e.target.validity.valid)choose(e.target.value)};
  get('Today').onclick=()=>choose(day);
  function activity(){
    const map=get('Map');
    map.replaceChildren();
    const end=Date.parse(day),pad=(7-new Date(end).getUTCDay())%7;
    const dates=Object.keys(data.plans||{}).filter(d=>d<=day).sort();
    let run=0,best=0,total=0,required=0,last;
    const results=new Map();
    for(const d of dates){
      const tasks=data.plans[d].Dailies;
      const count=tasks.filter(n=>data.history[d]?.includes(id(n))).length;
      results.set(d,[count,tasks.length]);
      required+=tasks.length;total+=count;
      if(d===day&&count<tasks.length)continue;
      run=count===tasks.length?(Date.parse(d)-last===86400000?run+1:1):0;
      best=Math.max(best,run);last=Date.parse(d);
    }
    if(end-last>86400000)run=0;
    for(let i=181;i>=0;i--){
      const d=new Date(end+(pad-i)*86400000).toISOString().slice(0,10);
      const cell=document.createElement('button');
      const result=results.get(d);
      cell.disabled=d>day;
      cell.title=d+' - '+(result?result.join('/'):'No recorded target');
      cell.setAttribute('aria-label',cell.title);
      cell.setAttribute('aria-current',d===view?'date':'false');
      if(result)cell.style.backgroundColor=['#323232','#565656','#868686','#bbb','#fff'][result[0]===result[1]?4:Math.ceil(3*result[0]/result[1])];
      cell.onclick=()=>choose(d);
      map.append(cell);
    }
    get('Stats').textContent='Streak '+run+'   /   Best '+best+'   /   '+(required?Math.round(total/required*100)+'% complete':'No history');
  }
  function render(){
    const live=view===day;
    const current=active();
    if(live&&JSON.stringify(data.plans?.[day])!==JSON.stringify(current)){
      data.plans??={};data.plans[day]=current;save();
    }
    const items=names(), completed=current.Dailies.filter(n=>done(n)).length;
    const complete=n=>n==='Dailies'&&!daily?completed===current.Dailies.length:done(n);
    const count=items.filter(complete).length;
    get('Activity').hidden=!daily;
    if(daily)activity();
    get('Edit').disabled=!live;
    get('Calendar').value=view;
    get('Today').hidden=live;
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed',Boolean(i)===daily));
    get('Date').textContent=dateAt(0).toLocaleDateString('en-IE',{timeZone:'UTC',day:'numeric',month:'short',year:'2-digit'});
    get('Count').textContent=count+' / '+items.length+' complete';
    get('Bar').innerHTML='<i class="filled"></i>'.repeat(count)+'<i></i>'.repeat(items.length-count);
    get('Note').textContent=!live?(view>day?'Preview only':data.plans?.[view]?'History':'Earlier check-ins shown on current list'):daily?'Last 7 days, ending today - Streak in days':'Resets at midnight in Dublin';
    remind();
    const list=get('List');
    list.replaceChildren();
    items.forEach((name,index)=>{
      const row=document.createElement('button');
      row.className=daily?'task daily':'task';
      row.setAttribute('role','checkbox');
      row.setAttribute('aria-checked',complete(name));
      row.disabled=!live;
      row.innerHTML=(daily?icon(art[[0,2,5,2,1,3][index]]||art[1],28):'<b aria-hidden="true">'+String(index+1).padStart(2,'0')+'</b>')+'<span></span>';
      const label=row.querySelector('span');
      label.textContent=name;
      const bundle=!daily&&name==='Dailies';
      const hint=bundle?completed+' / '+current.Dailies.length+' complete - Open list':
        name==='Running'?training[dateAt(0).getUTCDay()]:
        data.instructions?.[group()]?.[name]??data.instructions?.School?.[name]??data.instructions?.Weekend?.[name]??data.instructions?.Minimal?.[name]??hints[name];
      if(name==='Running')label.textContent='VO2MAXXING';
      if(name==='Study')label.textContent='Leaving Cert';
      if(name==='Anki'){
        const deck=document.createElement('span');
        deck.className='decks';
        for(const title of decks){
          const item=document.createElement('span');item.textContent=title;deck.append(item);
        }
        label.append(deck);
      }
      if(!daily&&typeof hint==='string'&&hint){
        const detail=document.createElement('span');
        detail.className='detail';detail.textContent=hint;label.append(detail);
      }
      if(daily){
        const week=document.createElement('small');
        for(let n=6;n>=0;n--){
          const box=document.createElement('em');
          if(done(name,n))box.className='hit';
          box.title=dateKey(n)+(done(name,n)?' completed':' incomplete');
          week.append(box);
        }
        label.append(week);
        const {streak,best,count}=questStats(data,name,view);
        const metrics=document.createElement('span');
        metrics.className='detail';
        metrics.textContent='Best '+best+' / '+count+' logged';
        label.append(metrics);
        const result=data.results?.[view+':'+id(name)];
        if(result){
          const line=document.createElement('span');line.className='detail';
          line.textContent=result;label.append(line);
        }
        row.insertAdjacentHTML('beforeend','<strong>'+icon(flame,16)+streak+'</strong>');
        row.setAttribute('aria-label',name+', '+streak+' day streak');
      }
      row.insertAdjacentHTML('beforeend','<i></i>');
      if(bundle){
        row.disabled=false;row.removeAttribute('role');row.removeAttribute('aria-checked');
        row.lastChild.remove();row.insertAdjacentHTML('beforeend','<strong>›</strong>');
        row.onclick=()=>tabs[1].onclick();
      }else row.onclick=()=>{
        if(today()!==day||view!==day){refresh();return}
        const checked=new Set(data.history[day]);
        if(checked.has(id(name)))checked.delete(id(name));else checked.add(id(name));
        data.history[day]=[...checked];
        save();render();(list.children[index].querySelector("button")||list.children[index]).focus({preventScroll:true});
      };
      if(daily&&live){
        const wrap=document.createElement('div'),edit=document.createElement('button');
        wrap.className='dailyWrap';edit.className='recordButton';
        edit.textContent='Edit';edit.setAttribute('aria-label','Edit streak and result for '+name);
        edit.onclick=()=>openRecord(name);
        wrap.append(row,edit);list.append(wrap);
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
    const hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Dublin',hour:'2-digit',hourCycle:'h23'}).format(new Date()));
    const missing=plan().Dailies.filter(n=>!data.history[day]?.includes(id(n)));
    const notice=hour>=21&&missing.length?missing.length+' dailies left before midnight':'';
    if(view===day&&notice)get('Note').textContent=notice;
    const entry=document.querySelector('a[href="#quests"]');
    entry.dataset.remaining=notice?String(missing.length):'';
  }
  setInterval(remind,30000);remind();
  window.addEventListener('popstate',()=>record.close());
  function refresh(){
    if(day!==today()){day=today();view=day;record.close();dialog.close();get('Scroll').scrollTop=0}
    render();
    window.updateProfile?.();
  }
  window.refreshQuests=()=>{view=day;get('Scroll').scrollTop=0;refresh()};
  root.addEventListener('click',e=>{if(e.target.closest('button'))playClick()});
  tabs.forEach((b,i)=>b.onclick=()=>{daily=Boolean(i);get('Scroll').scrollTop=0;refresh()});
  function edit(){
    get('Heading').textContent=group()+' quests';
    get('Custom').replaceChildren();
    const groups=daily?['Dailies']:['Schedule','School','Weekend','Minimal'];
    for(const name of unique(groups.flatMap(g=>data.custom[g]||[]))){
      const line=document.createElement('div'), remove=document.createElement('button');
      line.textContent=name;remove.type='button';remove.textContent='Remove';
      remove.onclick=()=>{
        for(const g of groups){
          if(data.custom[g])data.custom[g]=data.custom[g].filter(item=>id(item)!==id(name));
          if(data.instructions?.[g])delete data.instructions[g][name];
        }
        save();edit();render();
      };
      line.append(remove);get('Custom').append(line);
    }
  }
  get('Edit').onclick=()=>{get('Details').hidden=daily;get('Details').value='';input.value='';input.setCustomValidity('');edit();dialog.showModal()};
  get('Close').onclick=()=>dialog.close();
  input.oninput=()=>input.setCustomValidity('');
  dialog.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    if(day!==today()){refresh();return}
    const name=input.value.trim().replace(/\s+/g,' ');
    if(!name||names().some(item=>id(item)===id(name))){
      input.setCustomValidity(name?'Already on this list':'Enter a name');input.reportValidity();return;
    }
    (data.custom[group()]??=[]).push(name);
    const hint=get('Details').value.trim();
    if(!daily&&hint){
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
