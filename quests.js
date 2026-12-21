(() => {
  const root=document.getElementById('quests');
  const get=id=>document.getElementById('q'+id);
  const dialog=root.querySelector('dialog'), input=dialog.querySelector('input');
  const tabs=[...get('Tabs').children], presets=[...get('Presets').children];
  const routines={
    School:['Wake up and hygiene','Stretching','School','Study','Chess practice','Running','Reading','Anki','Prepare for tomorrow'],
    Weekend:['Wake up and hygiene','Physical training','Study','Chess practice','Reading','Anki','Creative practice'],
    Minimal:['Wake up and hygiene','Study','Anki','Prepare for tomorrow'],
    Dailies:['Chess puzzles','Anki','Wordle','Language lesson','Geography quiz','Drawing']
  };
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
    School:'Note homework and any topics to revisit.',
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
    select(next){dialog.close();key=next;data={history:{},custom:{}};read();refresh()},
    reload(){read();refresh();edit()}
  };
  const dateAt=n=>new Date(Date.parse(day)-n*86400000);
  const dateKey=n=>dateAt(n).toISOString().slice(0,10);
  const preset=()=>data.presetDay===day?data.preset:([0,6].includes(dateAt(0).getUTCDay())?'Weekend':'School');
  const group=()=>daily?'Dailies':preset();
  const names=()=>routines[group()].concat(data.custom[group()]||[]);
  const id=name=>name.toLowerCase();
  const done=(name,n=0)=>data.history[dateKey(n)]?.includes(id(name))||false;
  function render(){
    const items=names(), count=items.filter(name=>done(name)).length;
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed',Boolean(i)===daily));
    get('Presets').hidden=daily;
    presets.forEach(b=>b.setAttribute('aria-pressed',b.textContent===preset()));
    get('Date').textContent=dateAt(0).toLocaleDateString('en-IE',{timeZone:'UTC',weekday:'short',day:'numeric',month:'short'});
    get('Count').textContent=count+' / '+items.length+' complete';
    get('Bar').innerHTML='<i class="filled"></i>'.repeat(count)+'<i></i>'.repeat(items.length-count);
    get('Note').textContent=daily?'Last 7 days, ending today - Streak in days':'Resets at midnight in Dublin';
    const list=get('List');
    list.replaceChildren();
    items.forEach((name,index)=>{
      const row=document.createElement('button');
      row.className=daily?'task daily':'task';
      row.setAttribute('role','checkbox');
      row.setAttribute('aria-checked',done(name));
      row.innerHTML=(daily?icon(art[index]||art[1],28):'<b aria-hidden="true">'+String(index+1).padStart(2,'0')+'</b>')+'<span></span>';
      const label=row.querySelector('span');
      label.textContent=name;
      const hint=data.instructions?.[group()]?.[name]??hints[name];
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
        let streak=0;
        while(done(name,streak+(done(name)?0:1)))streak++;
        row.insertAdjacentHTML('beforeend','<strong>'+icon(flame,16)+streak+'</strong>');
        row.setAttribute('aria-label',name+', '+streak+' day streak');
      }
      row.insertAdjacentHTML('beforeend','<i></i>');
      row.onclick=()=>{
        if(today()!==day){refresh();return}
        const checked=new Set(data.history[day]);
        if(checked.has(id(name)))checked.delete(id(name));else checked.add(id(name));
        data.history[day]=[...checked];
        save();render();list.children[index].focus({preventScroll:true});
      };
      list.append(row);
    });
  }
  function refresh(){
    if(day!==today()){day=today();dialog.close()}
    render();
  }
  window.refreshQuests=refresh;
  root.addEventListener('click',e=>{if(e.target.closest('button'))playClick()});
  tabs.forEach((b,i)=>b.onclick=()=>{daily=Boolean(i);refresh()});
  presets.forEach(b=>b.onclick=()=>{data.preset=b.textContent;data.presetDay=today();save();refresh()});
  function edit(){
    get('Heading').textContent=group()+' quests';
    get('Custom').replaceChildren();
    for(const name of data.custom[group()]||[]){
      const line=document.createElement('div'), remove=document.createElement('button');
      line.textContent=name;remove.type='button';remove.textContent='Remove';
      remove.onclick=()=>{
        data.custom[group()]=data.custom[group()].filter(item=>item!==name);
        if(data.instructions?.[group()])delete data.instructions[group()][name];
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
