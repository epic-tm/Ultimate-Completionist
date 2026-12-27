import {getQueue,SOURCES} from './core.mjs';
import {makeScheduler} from '../recall/core.mjs';
const $=id=>document.getElementById(id);
const names={recall:'Recall',academics:'Academics',paths:'Learning Paths',knowledge:'Knowledge & Handbook'};
const icons={recall:'recall',academics:'academics',paths:'atlas',knowledge:'encyclopedia'};
const limits={due:4,next:4,upcoming:3,saved:3};
const emptyMessages={due:'No reliable due checks to show right now. Choose optional practice if you want.',next:'Nothing to resume from the available local history yet. Choose a learning recipe or browse the library.',upcoming:'No later academic checkpoint to show.',saved:'No saved bookmarks to show.'};
const expanded={due:false,next:false,upcoming:false,saved:false};
const storage={getItem:k=>localStorage.getItem(k)};
const make=(tag,text='',cls='')=>{const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;return el};
const dateFormat=n=>new Date(n).toLocaleString('en-IE',{dateStyle:'medium',timeStyle:'short'});
let scheduler=null,queue=null;
function task(r){
 const root=make('article','','task');root.dataset.section=r.section;root.dataset.id=r.id;
 const slot=make('div','','task-icon'),img=make('img','','uc-pixel');img.src='../shared/icons/'+icons[r.source]+'.png';img.alt='';img.width=32;img.height=32;slot.append(img);
 const copy=make('div','','task-copy');copy.append(make('h3',r.title),make('span',r.detail+(r.dueAt?' · '+dateFormat(r.dueAt):''),'detail'),make('p',r.description));
 const action=make('a',r.action,'uc-button task-action');action.href=r.href;action.setAttribute('aria-label',r.action+': '+r.title);
 root.append(slot,copy,action);return root;
}
function renderGroup(id){
 const all=queue[id],list=$(id+'-list'),more=$(id+'-more'),count=$(id+'-count');
 count.textContent=all.length+' '+(all.length===1?'choice':'choices');
 list.replaceChildren();if(!all.length)list.append(make('p',emptyMessages[id],'empty'));else for(const r of all.slice(0,expanded[id]?all.length:limits[id]))list.append(task(r));
 more.hidden=all.length<=limits[id];more.textContent=expanded[id]?'Show fewer':'Show all '+all.length;more.setAttribute('aria-expanded',String(expanded[id]));more.setAttribute('aria-controls',id+'-list');
}
function render(){
 for(const id of Object.keys(limits))renderGroup(id);
 const states=$('source-states');states.replaceChildren();
 const label={ready:'Available',missing:'No saved data',invalid:'Needs review',unavailable:'Unavailable'};
 for(const id of SOURCES){const s=queue.states[id],li=make('li'),bad=s.status==='invalid'||s.status==='unavailable';li.append(make('span',names[id]),make('span',label[s.status],'source-value'+(bad?' bad':'')));states.append(li)}
 $('notes').replaceChildren(...queue.notes.map(n=>make('p',n)));
 const bad=SOURCES.filter(id=>['invalid','unavailable'].includes(queue.states[id].status));
 $('status').className='notice'+(bad.length?' warning':'');
 $('status').textContent=bad.length?'Some records could not be read: '+bad.map(id=>names[id]).join(', ')+'. They were not changed or interpreted as zero. Check local record status.':'Refreshed from this browser · no changes.';
 $('checked').textContent='Checked '+dateFormat(queue.checkedAt);
 $('queue').hidden=false;
}
function refresh(){
 try{queue=getQueue({storage,scheduler,academicContent:window.UCAcademicContent,academicStatus:window.UCLearning?.status});render()}
 catch{$('queue').hidden=true;$('status').className='notice warning';$('status').textContent='Required learning validators are unavailable. No records have changed. Refresh after reloading the review.'}
}
for(const id of Object.keys(limits))$(id+'-more').onclick=()=>{expanded[id]=!expanded[id];if(queue)renderGroup(id)};
$('refresh').onclick=refresh;
async function boot(){try{if(window.FSRS)scheduler=await makeScheduler(window.FSRS)}catch{}refresh();$('refresh').disabled=false}
boot();
