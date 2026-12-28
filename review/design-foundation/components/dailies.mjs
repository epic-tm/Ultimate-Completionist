/** Interactive, temporary Stage 1 daily-routine proof; no account, sync, persistence or real streaks. */
const PHASES = ['morning','day','night','streaks'];
const LABELS = { morning:'Morning',day:'Day',night:'Night',streaks:'Streaks' };
const PHASE_COPY = {
  morning: { title:'Morning routine', text:'Start with your own ordered routine.' },
  day: { title:'Daily routine', text:'Choose the next meaningful activity. These are sample quests, not a timetable.' },
  night: { title:'Night routine', text:'Finish the day at your own pace.' },
  streaks: { title:'Daily streaks', text:'Separate recurring check-ins. Counts are not backed by a saved history in this proof.' }
};
const INIT = {
  morning: [
    {id:'m1',text:'Make the bed'}, {id:'m2',text:'Hygiene'}, {id:'m3',text:'Mobility'}, {id:'m4',text:'Breakfast'}
  ],
  day: [
    {id:'d1',text:'Study physics',detail:'Book preview: Circular Motion',route:'library',start:'physics'},
    {id:'d2',text:'Recall',detail:'Open the sample recall card',route:'library',start:'recall'},
    {id:'d3',text:'Chess practice',detail:'Tactics and review'},
    {id:'d4',text:'Run / walk',detail:'Choose a manageable target'},
    {id:'d5',text:'Read',detail:'Continue a book'},
    {id:'d6',text:'Drawing',detail:'Personal practice'}
  ],
  night:[
    {id:'n1',text:'Tidy the desk'}, {id:'n2',text:'Prepare for tomorrow'}, {id:'n3',text:'Hygiene'}, {id:'n4',text:'Rest'}
  ],
  streaks:[
    {id:'s1',text:'Wordle'}, {id:'s2',text:'Chess puzzles'}, {id:'s3',text:'Anki'}
  ]
};
// One ephemeral gallery session, retained across view navigation and reset on reload.
const sessionLimits={morning:'06:00',day:'08:00',night:'21:00'};
const sessionTasks=Object.fromEntries(PHASES.map(p=>[p,INIT[p].map(t=>({...t,done:false}))]));
function node(tag, className='', text='') {
  const x = document.createElement(tag); if (className) x.className = className; if (text) x.textContent = text; return x;
}
function asMinutes(t) { const parts = t.split(':').map(Number); return parts[0]*60 + parts[1]; }
function phaseAt(date, limits) {
  const now = date.getHours()*60+date.getMinutes();
  return now>=asMinutes(limits.morning) && now<asMinutes(limits.day) ? 'morning' :
    now>=asMinutes(limits.day) && now<asMinutes(limits.night) ? 'day' : 'night';
}
function localClock(date) {
  return new Intl.DateTimeFormat(undefined,{hour:'2-digit',minute:'2-digit',hour12:false}).format(date);
}
export function mountDailies(container, ctx = {}) {
  const root=node('section','df-dailies');root.setAttribute('aria-label','Dailies design preview');
  container.replaceChildren(root);
  for (const [k,p] of [['normal','checkbox.png'],['checked','checkbox_selected.png'],['hover','checkbox_highlighted.png'],['checked-hover','checkbox_selected_highlighted.png']]) {
    const url=ctx.asset?.('gui/sprites/widget/' + p) ?? '';
    root.style.setProperty('--df-daily-check-' + k,`url("${url}")`);
  }
  const limits=sessionLimits;
  const tasks=sessionTasks;
  let phase=phaseAt(new Date(),limits);
  let editing=false, followPhase=true;
  const title=node('h2','df-dailies-title','Dailies');title.hidden=true;
  const status=node('p','df-dailies-status');
  const tabs=node('div','df-dailies-tabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Daily routine views');
  const view=node('div','df-dailies-view');
  const settings=node('details','df-dailies-settings');
  settings.append(node('summary','','Routine phase settings (demo)'));
  const form=node('form','df-dailies-form');
  const error=node('p','df-dailies-error');error.setAttribute('role','alert');
  const fields={};
  for (const p of ['morning','day','night']) {
    const label=node('label','df-dailies-time-row',LABELS[p] + ' begins');
    const input=node('input');input.type='time';input.required=true;input.value=limits[p];input.name=p;
    label.append(input);form.append(label);fields[p]=input;
  }
  const save=node('button','df-button df-dailies-button','Apply phase settings');save.type='submit';form.append(save,error);
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const [a,b,c]=['morning','day','night'].map(p=>asMinutes(fields[p].value));
    if (!(Number.isFinite(a)&&Number.isFinite(b)&&Number.isFinite(c)&&a<b&&b<c)) {
      error.textContent='Choose morning, day and night starts in that order.';
      return;
    }
    error.textContent='';for(const p of ['morning','day','night'])limits[p]=fields[p].value;
    ctx.play?.();phase=phaseAt(new Date(),limits);editing=false;followPhase=true;render();ctx.announce?.('Demo phase windows updated.');
  });
  settings.append(form);
  const foot=node('p','df-dailies-note','Design preview • example checks/reordering last until reload • no saved streaks, day reset or account sync.');
  root.append(title,status,tabs,view,settings,foot);
  const makeButton=(label,fn,extra='')=>{
    const b=node('button','df-button df-dailies-button '+extra,label);
    b.type='button';b.addEventListener('click',fn);return b;
  };
  function render(focusTask=null, focusMove=null) {
    const now=new Date();
    const current=phaseAt(now,limits);
    status.textContent=`Local time ${localClock(now)} • Current phase: ${LABELS[current]}`;
    tabs.replaceChildren();
    for(const p of PHASES) {
      const b=makeButton(LABELS[p],()=>{ctx.play?.();phase=p;editing=false;followPhase=false;render();requestAnimationFrame(()=>tabs.querySelector('[data-phase=\"'+p+'\"]')?.focus());});
      b.dataset.phase=p;b.setAttribute('aria-pressed',String(phase===p));tabs.append(b);
      if (p===current) b.title='Current local phase';
    }
    const items=tasks[phase]; const doneCount=items.filter(t=>t.done).length;
    const head=node('div','df-dailies-header');
    const main=node('div','df-dailies-heading');
    const h=node('h3','df-dailies-phase-title',PHASE_COPY[phase].title);
    const sub=node('p','df-dailies-phase-copy',PHASE_COPY[phase].text);
    main.append(h,sub);
    const count=node('span','df-dailies-count',phase==='streaks'?`${doneCount} / ${items.length} check-ins`:`${doneCount} / ${items.length}`);
    head.append(main,count);
    const list=node('ol','df-dailies-list');
    for (const [i,t] of items.entries()) {
      const row=node('li','df-dailies-row');
      row.dataset.task=t.id;
      const label=node('label','df-dailies-task');
      const check=node('input','df-dailies-check');
      check.type='checkbox';check.checked=t.done;
      check.setAttribute('aria-label',t.text);check.id='df-daily-'+t.id;
      const details=node('span','df-dailies-details');
      details.append(node('span','df-dailies-name',t.text));
      if(t.detail)details.append(node('small','df-dailies-detail',t.detail));
      if(phase==='streaks')details.append(node('small','df-dailies-detail','Streak: not tracked in demo'));
      label.append(check,details);row.append(label);
      check.addEventListener('change',()=>{
        t.done=check.checked;ctx.play?.();
        // Keep focus on the active checkbox; only update the count/status.
        const checkedCount=items.filter(item=>item.done).length;
        count.textContent=phase==='streaks'?`${checkedCount} / ${items.length} check-ins`:`${checkedCount} / ${items.length}`;
        ctx.announce?.(t.text + (t.done?' checked for this demo.':' unchecked.'));
      });
      if(editing) {
        const move=node('div','df-dailies-reorder');
        const up=makeButton('↑',()=>reorder(i,-1),'df-dailies-up');
        up.setAttribute('aria-label','Move '+t.text+' up');up.disabled=i===0;
        const down=makeButton('↓',()=>reorder(i,+1),'df-dailies-down');
        down.setAttribute('aria-label','Move '+t.text+' down');down.disabled=i===items.length-1;
        move.append(up,down);row.append(move);
      } else if(t.route && ctx.navigate) {
        const resume=makeButton('Open',()=>{ctx.play?.();ctx.navigate(t.route,{libraryStart:t.start});},'df-dailies-resume');
        resume.setAttribute('aria-label',t.start==='physics'?'Open Circular Motion book preview':'Open Recall demonstration');row.append(resume);
      }
      list.append(row);
    }
    const actions=node('div','df-dailies-actions');
    const reorderBtn=makeButton(editing?'Done reordering':'Reorder',()=>{ctx.play?.();editing=!editing;render();requestAnimationFrame(()=>view.querySelector('.df-dailies-edit-toggle')?.focus());},'df-dailies-edit-toggle');
    reorderBtn.setAttribute('aria-pressed',String(editing));
    const auto=makeButton('Show current phase',()=>{ctx.play?.();phase=phaseAt(new Date(),limits);editing=false;followPhase=true;render();ctx.announce?.('Current phase: '+LABELS[phase]);});
    const next=makeButton('Next task',()=>{
      const nextItem=items.find(t=>!t.done);
      if(!nextItem){ctx.announce?.('All sample tasks in this view are checked.');return;}
      view.querySelector('#df-daily-'+nextItem.id)?.focus();
    });
    actions.append(reorderBtn,auto,next);
    view.replaceChildren(head,list,actions);
    if(focusTask) {
      const target = list.querySelector('[data-task="'+focusTask+'"]');
      const which=target?.querySelector(focusMove || '.df-dailies-check');
      requestAnimationFrame(()=>{if(which?.disabled)target?.querySelector('.df-dailies-check')?.focus();else which?.focus();});
    }
  }
  function reorder(i,delta) {
    const items=tasks[phase],next=i+delta;
    if(next<0||next>=items.length)return;
    const t=items[i];[items[i],items[next]]=[items[next],items[i]];
    ctx.play?.();ctx.announce?.(t.text+' moved '+(delta<0?'up':'down')+'.');
    render(t.id,delta<0?'.df-dailies-up':'.df-dailies-down');
  }
  render();
  const timer = setInterval(()=>{
    const now=new Date(),current=phaseAt(now,limits);
    status.textContent=`Local time ${localClock(now)} • Current phase: ${LABELS[current]}`;
    if(followPhase&&current!==phase){phase=current;editing=false;render();ctx.announce?.('Current phase: '+LABELS[current]);}
  },30000);
  return ()=>clearInterval(timer);
}
