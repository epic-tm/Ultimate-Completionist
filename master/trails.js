'use strict';
const q=(p)=>new URLSearchParams(location.search).get(p);
import {paths} from './trails-data.mjs';
const key='uc.master.trails.v1';let state={};try{const raw=JSON.parse(localStorage.getItem(key)||'{}');if(raw&&typeof raw==='object'&&!Array.isArray(raw))for(const p of paths)if(Array.isArray(raw[p.id]))state[p.id]=raw[p.id].filter(i=>Number.isInteger(i)&&i>=0&&i<6)}catch{}
const make=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e};
let active=paths.find(p=>p.id===q('path'))||paths[0];
function select(path,{focus=true}={}){active=path;history.replaceState(null,'','?'+new URLSearchParams({path:path.id}));render();if(focus)document.querySelector('.path-button[aria-current=true]')?.focus()}
function render(){
 const nav=document.getElementById('path-list');nav.replaceChildren();document.getElementById('recipe-count').textContent=paths.length+' recipes';const mobile=document.getElementById('path-mobile');mobile.replaceChildren(...paths.map(p=>{const o=make('option',p.name+' · '+p.tag);o.value=p.id;return o}));mobile.value=active.id;for(const p of paths){const b=make('button',undefined,'path-button');b.type='button';b.setAttribute('aria-current',String(p===active));const icon=make('img');icon.src='shared/icons/'+p.icon+'.png';icon.alt='';icon.width=32;icon.height=32;const span=make('span');span.append(make('strong',p.name),make('small',p.tag));b.append(icon,span);b.onclick=()=>select(p);nav.append(b)}
 document.getElementById('path-title').textContent=active.name;document.getElementById('path-summary').textContent=active.summary;
 document.getElementById('path-index').textContent=(paths.indexOf(active)+1)+' / '+paths.length;
 const list=document.getElementById('step-list');list.replaceChildren();const saved=new Set(state[active.id]||[]);
 active.steps.forEach(([stage,desc,href,label],i)=>{const li=make('li',undefined,'step'),num=make('span',saved.has(i)?'✓':String(i+1),'step-number'),copy=make('div',undefined,'step-copy');li.setAttribute('data-done',String(saved.has(i)));copy.append(make('h3',stage),make('p',desc));const l=make('label'),input=make('input');input.type='checkbox';input.checked=saved.has(i);input.setAttribute('aria-label','Mark '+stage+' practice completed');l.append(input,document.createTextNode('Logged'));const a=make('a',label,'uc-button');a.href=href;const actions=make('div',undefined,'step-actions');actions.append(l,a);li.append(num,copy,actions);list.append(li);input.onchange=()=>{const set=new Set(state[active.id]||[]);if(input.checked)set.add(i);else set.delete(i);state[active.id]=[...set];try{localStorage.setItem(key,JSON.stringify(state))}catch{};num.textContent=input.checked?'✓':String(i+1);li.setAttribute('data-done',String(input.checked));progress()};});
 progress();
}
function progress(){const n=(new Set(state[active.id]||[])).size;document.getElementById('path-progress-text').textContent=n+' / 6 practice steps logged';const t=document.querySelector('.progress-track');t.setAttribute('aria-valuenow',String(n));t.firstElementChild.style.width=(n/6*100)+'%'}
document.getElementById('path-mobile').onchange=e=>{const p=paths.find(p=>p.id===e.target.value);if(p)select(p,{focus:false})};
render();
