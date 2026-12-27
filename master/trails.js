'use strict';
const q=(p)=>new URLSearchParams(location.search).get(p);
const link=(module,params={})=>module+'?'+new URLSearchParams(params);
const article=id=>link('knowledge/index.html',{mode:'encyclopedia',entry:id});
const guide=id=>link('knowledge/index.html',{mode:'handbook',entry:id});
const recall=id=>link('recall/index.html',{guide:id});
const game=id=>link('games/index.html',{game:id});
const atlas=id=>link('atlas.html',{achievement:id});
const paths=[
 {id:'geography',name:'World geography',tag:'Flags & maps',icon:'encyclopedia',summary:'Build geographic understanding and move towards recognising national flags without relying on multiple-choice guesses.',steps:[
 ['Diagnose','Try a World Explorer session. Record which countries or regions you confuse.',game('world'),'Try game'],
 ['Learn','Study how coordinates describe locations, then use the geography guide for flags and capitals.',article('knowledge.geography.coordinates'),'Read article'],
 ['Practise','Train small groups of flags, then mix regions and identify unfamiliar order.',guide('skill.geography'),'Open guide'],
 ['Correct','Return to World Explorer. Repeat missed items without using answer choices as clues.',game('world'),'Practise'],
 ['Verify','Standard Bearer: read the actual 50-flag requirement and evidence criteria.',atlas('intellectual/i-flags50'),'View standard'],
 ['Retain','Recall geographical concepts later and test new samples rather than memorising one fixed order.',recall('skill.geography'),'Review cards']
 ]},
 {id:'mental-maths',name:'Mental maths',tag:'Calculation',icon:'academics',summary:'Use structured practice, error correction and mental calculation rather than racing through repeated familiar problems.',steps:[
 ['Diagnose','Try a Maths Rush session without written aids. Identify slow operations and recurring mistakes.',game('maths'),'Try game'],
 ['Learn','Study the mental maths guide and understand decomposing and recombining numbers.',guide('skill.mental-maths'),'Open guide'],
 ['Practise','Play arithmetic challenges; try a different number range after achieving accuracy.',game('maths'),'Practise'],
 ['Correct','Use the guide to diagnose calculation errors and retry with new examples.',guide('skill.mental-maths'),'Fix mistakes'],
 ['Verify','Mental Maths: 20 independently generated two-digit multiplication pairs in five minutes, mentally.',atlas('mental/m-arithmetic'),'View standard'],
 ['Retain','Review the guide’s linked prompts and practise again with unseen pairs after a delay.',recall('skill.mental-maths'),'Review cards']
 ]},
 {id:'running',name:'First run',tag:'Endurance',icon:'atlas',summary:'Build an uninterrupted 1 km run safely. Physical performance requires real-world practice; no minigame score substitutes.',steps:[
 ['Diagnose','Read the running entry point. Choose an appropriate effort and measure your starting ability safely.',guide('skill.running'),'Open guide'],
 ['Learn','Understand motion, speed and distance before using a measured route.',article('knowledge.physics.motion'),'Read article'],
 ['Practise','Follow the guide’s progressive sessions, adjusting for discomfort and recovery.',guide('skill.running'),'Train safely'],
 ['Correct','Review common technique and pacing mistakes; plan the next practice target in Dailies.','../index.html#dashboard','Open Dailies'],
 ['Verify','First Steps: run 1 km continuously without a walking break. Check the evidence requirement.',atlas('physical/p-run1'),'View standard'],
 ['Retain','Use the guide-linked recall prompts, and reassess the skill with safe repeated practice over time.',recall('skill.running'),'Review cards']
 ]}
];
const key='uc.master.trails.v1';let state={};try{const raw=JSON.parse(localStorage.getItem(key)||'{}');if(raw&&typeof raw==='object'&&!Array.isArray(raw))for(const p of paths)if(Array.isArray(raw[p.id]))state[p.id]=raw[p.id].filter(i=>Number.isInteger(i)&&i>=0&&i<6)}catch{}
const make=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e};
let active=paths.find(p=>p.id===q('path'))||paths[0];
function select(path){active=path;history.replaceState(null,'','?'+new URLSearchParams({path:path.id}));render();document.querySelector('.path-button[aria-current=true]')?.focus()}
function render(){
 const nav=document.getElementById('path-list');nav.replaceChildren();for(const p of paths){const b=make('button',undefined,'path-button');b.type='button';b.setAttribute('aria-current',String(p===active));const icon=make('img');icon.src='shared/icons/'+p.icon+'.png';icon.alt='';icon.width=32;icon.height=32;const span=make('span');span.append(make('strong',p.name),make('small',p.tag));b.append(icon,span);b.onclick=()=>select(p);nav.append(b)}
 document.getElementById('path-title').textContent=active.name;document.getElementById('path-summary').textContent=active.summary;
 document.getElementById('path-index').textContent=(paths.indexOf(active)+1)+' / '+paths.length;
 const list=document.getElementById('step-list');list.replaceChildren();const saved=new Set(state[active.id]||[]);
 active.steps.forEach(([stage,desc,href,label],i)=>{const li=make('li',undefined,'step'),num=make('span',saved.has(i)?'✓':String(i+1),'step-number'),copy=make('div',undefined,'step-copy');li.setAttribute('data-done',String(saved.has(i)));copy.append(make('h3',stage),make('p',desc));const l=make('label'),input=make('input');input.type='checkbox';input.checked=saved.has(i);input.setAttribute('aria-label','Mark '+stage+' practice completed');l.append(input,document.createTextNode('Logged'));const a=make('a',label,'uc-button');a.href=href;const actions=make('div',undefined,'step-actions');actions.append(l,a);li.append(num,copy,actions);list.append(li);input.onchange=()=>{const set=new Set(state[active.id]||[]);if(input.checked)set.add(i);else set.delete(i);state[active.id]=[...set];try{localStorage.setItem(key,JSON.stringify(state))}catch{};num.textContent=input.checked?'✓':String(i+1);li.setAttribute('data-done',String(input.checked));progress()};});
 progress();
}
function progress(){const n=(new Set(state[active.id]||[])).size;document.getElementById('path-progress-text').textContent=n+' / 6 practice steps logged';const t=document.querySelector('.progress-track');t.setAttribute('aria-valuenow',String(n));t.firstElementChild.style.width=(n/6*100)+'%'}
render();
