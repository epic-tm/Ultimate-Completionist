import {atlasPathway,atlasCards} from './knowledge/atlas-pathway.js';
import {languageStarters,starters,irishCards,languageCards} from './knowledge/language-starters.js';
import {languageRoadmaps,roadmapPanel} from './knowledge/language-roadmaps.js';
import {filipinoCards} from './knowledge/filipino-starter.js';
import {mentalDevelopmentArticle} from './knowledge/mental-development.js';
import {renderMentalPathway} from './knowledge/mental-pathway.mjs';
import {renderCardistryPractice} from './knowledge/cardistry-practice.js';
import {renderF2L} from './knowledge/f2l-foundation.js';
import {STORAGE_KEY,blank,makeScheduler,seedDeck,matching,dailyQueue,previews,rate,parseBackup,storeState} from './recall/core.mjs';
const $=id=>document.getElementById(id),reader=$('reader');
const el=(tag,attrs={},children=[])=>{const x=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(v==null)continue;if(k==='class')x.className=v;else if(k==='text')x.textContent=v;else x.setAttribute(k,String(v));}for(const c of children.flat()){if(c==null)continue;x.append(c instanceof Node?c:document.createTextNode(String(c)));}return x;};
const replace=(node,...children)=>node.replaceChildren(...children.flat().filter(x=>x!=null));
const paragraph=(text,cls)=>el('p',{class:cls,text});
const section=(title,children)=>el('section',{},[el('h3',{text:title}),...children]);
const list=(items,ordered=false,cls='')=>el(ordered?'ol':'ul',{class:cls},items.map(text=>el('li',{text})));
const box=(cls,title,text)=>el('div',{class:cls},[el('h3',{text:title}),paragraph(text)]);
const a=(href,text,attrs={})=>el('a',{href,text,...attrs});
const b=(text,on,attrs={})=>{const x=el('button',{type:'button',text,...attrs});x.onclick=on;return x};
const ext=(url,text)=>a(url,text,{target:'_blank',rel:'noopener noreferrer'});
const safeUrl=(view,fields={})=>'?'+new URLSearchParams({view,...fields}).toString();
const query=new URLSearchParams(location.search);
const views=['home','academy','atlas','languages','mental','skills','recall'];
const view=views.includes(query.get('view'))?query.get('view'):'home';document.body.dataset.view=view;document.body.dataset.mode=(view==='home'||(view==='academy'&&!query.has('topic'))||(view==='languages'&&!query.has('lang'))||(view==='skills'&&!query.has('skill')))?'shelf':'book';
const catalogue=[
 ['home','Library index'],['academy','Leaving Cert practice'],['atlas','World capitals'],['languages','Language starters'],['mental','Mental development'],['skills','Cardistry & speedcubing'],['recall','Scheduled Recall']
];
for(const [id,title] of catalogue)$('shelf').append(a(safeUrl(id),title,{class:'nav-link','aria-current':id===view?'page':null}));
if(matchMedia('(max-width:780px)').matches&&view!=='home'){const n=$('shelf'),x=n.querySelector('[aria-current=page]');if(x)n.scrollLeft=Math.max(0,x.offsetLeft-n.offsetLeft-8);}
const cover=(title,sub,tag)=>el('div',{class:'book-cover'},[el('div',{},[el('h2',{text:title}),paragraph(sub)]),el('span',{class:'tag',text:tag})]);
const bookLink=href=>a(href,'',{class:'book-choice'}); // build children without HTML
const choice=(href,title,sub)=>{const x=bookLink(href),kind=new URL(href,location.href).searchParams.get('view');x.dataset.kind=kind;x.append(el('span',{class:'book-art'},[el('span',{class:'book-emblem','aria-hidden':'true'},[el('img',{src:'covers/'+kind+'.svg',alt:'',width:64,height:64})]),el('strong',{text:title})]),el('small',{text:sub}));return x;};
const localPrefix='uc.learning.public.v1.';
const storage={getItem:k=>localStorage.getItem(localPrefix+k),setItem:(k,v)=>localStorage.setItem(localPrefix+k,v)};
const resumeCatalog=Object.fromEntries(catalogue);
try{
 const last=JSON.parse(storage.getItem('lastBook')||'null');
 if(view==='home'&&last&&views.includes(last.view)&&last.view!=='home'&&typeof last.search==='string'&&last.search.startsWith('?')){
  const q=new URLSearchParams(last.search);if(q.get('view')===last.view)$('resume').append(a('?'+q.toString(),'Resume: '+resumeCatalog[last.view],{class:'resume-link'}));
 } else if(document.body.dataset.mode==='book')storage.setItem('lastBook',JSON.stringify({view,search:location.search}));
}catch{}

const date=t=>new Date(t).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
let lessons=[],academicCards=[];
try{
 const r=await fetch('academic/lessons.json',{credentials:'omit'});
 if(!r.ok)throw Error('Lesson data unavailable');
 lessons=await r.json();if(!Array.isArray(lessons)||lessons.length!==3)throw Error('Unexpected lesson scope');const cardsResponse=await fetch('academic/cards.json',{credentials:'omit'});if(!cardsResponse.ok)throw Error('Recall data unavailable');academicCards=await cardsResponse.json();if(!Array.isArray(academicCards)||academicCards.length!==6)throw Error('Unexpected academic Recall scope');
}catch(e){reader.textContent='The learning content did not load. Return to the Library or reload.';throw e}
const subjects={
 maths:{name:'Mathematics',level:'Higher Level',version:'Leaving Certificate Mathematics syllabus (2015 onwards)'},physics:{name:'Physics',level:'Higher Level',version:'Revised Leaving Certificate Physics specification'},chemistry:{name:'Chemistry',level:'Higher Level',version:'Revised Leaving Certificate Chemistry specification'}
};
const deckDefs=[
 [{id:'universal:atlas-capitals-v1',title:'World capitals',description:'195 role-qualified capital prompts.'},atlasCards],
 [{id:'universal:ja-starter-v1',title:'Japanese · First meeting',description:'8 starter prompts; listening/production need authentic communication.'},languageCards],
 [{id:'universal:ga-starter-v1',title:'Irish · Meeting people',description:'8 starter prompts; listening/production need authentic communication.'},irishCards],
 [{id:'universal:fil-starter-v1',title:'Filipino · First meeting',description:'10 starter prompts; listening/production need authentic communication.'},filipinoCards],
 [{id:'universal:mental-next-ten-v1',title:'Mental development · Next 10 minutes',description:'4 concepts; no diagnostic or mastery claim.'},mentalDevelopmentArticle.recall.map((c,i)=>({id:mentalDevelopmentArticle.id+'.recall.'+(i+1),front:c.question,back:c.answer,links:{article:mentalDevelopmentArticle.id},tags:['Mental development']}))],
 ...lessons.map(l=>[{id:'universal:'+l.id,title:l.title+' · concepts',description:'2 concept prompts, separate from independent problem practice.'},academicCards.filter(c=>c.topicId===l.id).map(c=>({id:c.id,front:c.front,back:c.back,links:{topic:l.id},tags:c.tags||[]}))])
];
const langDefinitions=[['irish','Irish'],['filipino','Filipino'],['japanese','Japanese'],['korean','Korean'],['spanish','Spanish'],['french','French'],['german','German'],['mandarin','Mandarin Chinese'],['russian','Russian'],['arabic','Arabic'],['italian','Italian'],['asl','American Sign Language (ASL)']];
function home(){replace(reader,cover('Choose a book','Six collections · representative lessons, not complete courses.','Open shelves'),el('div',{class:'grid'},[
 choice(safeUrl('academy'),'Leaving Cert Higher Level','3 original topics · 600 independently checked problem variants'),
 choice(safeUrl('atlas'),'World capitals','195 countries / UN roster · text retrieval'),
 choice(safeUrl('languages'),'Language starters','Irish, Filipino, Japanese, ASL · 8 other plans'),
 choice(safeUrl('mental'),'Take Back the Next 10 Minutes','An optional study and attention method'),
 choice(safeUrl('skills'),'Foundation motor practice','Cardistry and 3×3 F2L · local self-observation'),
 choice(safeUrl('recall'),'Scheduled Recall','231 text cards · FSRS-6 local scheduling')
]));}
function landingAcademy(){replace(reader,cover('Leaving Cert practice','Three representative original Higher Level lessons; not comprehensive exam coverage.','Nothing auto-awarded'),el('div',{class:'grid'},lessons.map(l=>choice(safeUrl('academy',{topic:l.id}),l.title,subjects[l.subject].name+' · examples, new calculation practice, delayed check'))));}
function academy(){
 const lesson=lessons.find(x=>x.id===query.get('topic'));if(!lesson)return landingAcademy();
 const E=window.UCLearning,allowed=lessons.map(x=>x.id);let state;
 try{state=E.read(storage,allowed)}catch{state=E.empty()}
 let warning='';
 const save=()=>{try{storage.setItem(E.key,JSON.stringify(state));warning=''}catch{warning='Practice could not be saved to this browser. Do not rely on a recorded result.'}};
 state.selected=lesson.id;save();
 const header=cover('Leaving Cert practice','Original local practice · Higher Level subjects · no exam marks or official certification.','3 representative topics'),body=el('div',{id:'ac-body'}),warnings=el('p',{role:'status',class:'ac-detail'});
 const host={storage,esc,link:(url,text)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(text)+'</a>',lesson:()=>lesson,subject:()=>subjects[lesson.subject],status:()=>E.status(state.topics[lesson.id]),date,
 topicButton:id=>{const other=lessons.find(x=>x.id===id);return other?'<p><a href="'+esc(safeUrl('academy',{topic:id}))+'">'+esc(other.title)+'</a></p>':'<p class="ac-detail">Related prerequisite not authored in this small release. Review it in your school materials.</p>';},
 crosslinks:()=>'<section class="ac-box"><h3>Spaced concept review</h3><a href="'+esc(safeUrl('recall',{deck:'universal:'+lesson.id}))+'">Open these two concept prompts in Recall</a></section>',
 sources:()=>'<section class="ac-box"><h3>Learning method</h3><p>Practise from a worked example, solve a fresh problem without notes, compare the correction and revisit later. This does not certify exam mastery. See <a target="_blank" rel="noopener noreferrer" href="https://ies.ed.gov/ncee/wwc/PracticeGuide/1">IES learning guide</a>.</p></section>',
 log:(kind,score,meta)=>{E.log(state,lesson.id,kind,score,meta);save()},
 learned:()=>{E.recordFor(state,lesson.id).learnedAt=Date.now();save()},
 render:()=>{body.innerHTML=vp.render();warnings.textContent=warning},
 focus:id=>{const x=$(id);if(x){if(!x.hasAttribute('tabindex'))x.tabIndex=-1;x.focus({preventScroll:true});x.scrollIntoView({block:'start',behavior:'auto'})}}
 };
 const vp=window.createValidatedPracticeUI(host);
 replace(reader,header,a(safeUrl('academy'),'← All three practice books'),warnings,body);
 body.addEventListener('click',e=>{const x=e.target.closest('[data-vp-action]');if(x)try{vp.action(x.dataset.vpAction)}catch(err){warnings.textContent='Practice action unavailable: '+err.message}});
 body.addEventListener('submit',e=>{if(e.target.id==='ac-vp-answer'){e.preventDefault();try{vp.submit()}catch(err){warnings.textContent='Practice could not continue: '+err.message}}});
 host.render();
}
function atlas(){replace(reader,cover('World Atlas','195 capitals, exact role-qualified factual practice. Text only; no licensed artwork or maps copied.','Factual practice'),el('div',{class:'paper'},[atlasPathway(),section('Source and scope',[paragraph('Includes 193 UN member States and two UN observer States. Role-specific notes and adapted practice definitions do not adjudicate sovereignty. Derived factual extracts: United Nations DESA, Population Division (2025), World Urbanization Prospects: The 2025 Revision, Online Edition, File 20; CC BY 3.0 IGO. No UN endorsement.'),ext('https://creativecommons.org/licenses/by/3.0/igo/','Source license'),paragraph('The typed test retains its answers on this browser only; use Pass for an unanswered item. Text mastery is not independently verified.')])]));}
function languages(){
 const slug=query.get('lang'),item=langDefinitions.find(x=>x[0]===slug);
 if(!item){replace(reader,cover('Languages','Long-term pathways for all twelve choices. Four partial starters and eight planned pathways, not full courses.','Partial content'),el('div',{class:'grid'},langDefinitions.map(([id,title])=>choice(safeUrl('languages',{lang:id}),title,starters.has('planned.language.'+id)?'Open one starter · not proficiency':'Plan and source links · not authored'))));return;}
 const id='planned.language.'+slug;
 replace(reader,cover(item[1],starters.has(id)?'One introductory learning objective, not CEFR qualification.':'Planned pathway; no original course written.',starters.has(id)?'Starter':'Plan'),a(safeUrl('languages'),'← All languages'),el('div',{class:'paper'},[...(starters.has(id)?languageStarters(id):[]),roadmapPanel(slug)]));
}
function mental(){
 const entry=mentalDevelopmentArticle;
 const renderRecall=()=>section('Retrieve without reading',[...entry.recall.map(c=>el('details',{},[el('summary',{text:c.question}),paragraph(c.answer)])),a(safeUrl('recall',{deck:'universal:mental-next-ten-v1'}),'Schedule these 4 prompts in Recall')]);
 const renderReference=()=>section('References',entry.references.map(r=>el('p',{},[ext(r.url,r.title)])));
 replace(reader,cover(entry.title,'Optional practical method. Not diagnosis, treatment or proof of behavior change.','Original chapter'),el('div',{class:'paper'},renderMentalPathway(entry,{el,section,paragraph,list,box,renderRecall,renderConnections:()=>[],renderReference})));
}
function skills(){
 const skill=query.get('skill');
 if(skill!=='cardistry'&&skill!=='f2l'){replace(reader,cover('Foundation practice','Use your own deck or cube. These local drills are self-observation and correction, not verified skills.','2 practical slices'),el('div',{class:'grid'},[choice(safeUrl('skills',{skill:'cardistry'}),'Cardistry','Charlier and swing cuts · guided repetitions'),choice(safeUrl('skills',{skill:'f2l'}),'3×3 speedcubing','Intuitive F2L · legal worked cases')]));return}
 const render=skill==='cardistry'?renderCardistryPractice:renderF2L;
 replace(reader,cover(skill==='cardistry'?'Cardistry · first two cuts':'Speedcubing · fix slow F2L','Original practical lesson. No automatic award or reported speed without actual observation.','Local self-check'),a(safeUrl('skills'),'← Foundation practice'),el('div',{class:'paper'},[render({el,paragraph,section,replace})]));
}
async function recall(){
 const panel=el('div');replace(reader,cover('Scheduled Recall','Real FSRS-6 scheduling for the bounded text decks below. Local history only, no account sync or award.','231 text cards'),panel);
 let scheduler,state;
 try{scheduler=await makeScheduler(window.FSRS);const raw=storage.getItem(STORAGE_KEY);state=raw?parseBackup(raw,scheduler):blank();for(const [d,cards] of deckDefs)seedDeck(state,scheduler,d,cards);storeState(storage,state)}catch(e){replace(panel,paragraph('Recall storage could not be opened safely. Existing data was not reset. Try a different browser or clear only this specific local practice data after backing it up.'));return;}
 let deck=deckDefs.some(x=>x[0].id===query.get('deck'))?query.get('deck'):'';
 let current=null,shown=false,advanced=false;
 // This is a private display preference only; FSRS state and ratings remain unchanged.
 try{advanced=storage.getItem('recallAdvancedRatings')==='true'}catch{}

 const filter=()=>deck?{deckId:deck}:{};
 const saveRating=rating=>{if(!current||!shown)return;try{const next=JSON.parse(JSON.stringify(state)),log=rate(next,scheduler,current.id,rating);storeState(storage,next);state=next;current=null;shown=false;draw('Last response saved locally. Next review: '+date(log.dueAt)+'.');}catch(e){draw('Review not saved: '+e.message)}};
 const start=()=>{current=dailyQueue(state,filter()).queue[0]||null;shown=false;draw()};
 function draw(message=''){
  const queue=dailyQueue(state,filter()),select=el('select',{'aria-label':'Choose Recall deck'},[el('option',{value:'',text:'All text decks'}),...deckDefs.map(([d,c])=>el('option',{value:d.id,text:d.title+' ('+c.length+')'}))]);
  select.value=deck;select.onchange=()=>{deck=select.value;history.replaceState(null,'',safeUrl('recall',deck?{deck}:{}));try{storage.setItem('lastBook',JSON.stringify({view:'recall',search:location.search}))}catch{}current=null;shown=false;draw()};
  const counts=paragraph(matching(state,filter()).length+' cards · '+queue.due.length+' due · '+queue.allowedNew.length+' new available · remaining new-card limit today '+queue.remaining,'recall-count');
  const top=el('div',{class:'recall-filter'},[select,b('Refresh due',()=>{current=null;shown=false;draw()})]),content=[];
  if(current){content.push(el('article',{class:'recall-card'},[el('h3',{text:current.front}),
   ...(shown?[el('div',{class:'recall-answer',text:current.back})]:[b('Show answer',()=>{shown=true;draw()},{class:'primary'})])]));
   if(shown){
    const previewsBy=previews(scheduler,current),names=['Forgot','Hard','Remembered','Easy'];
    const visible=previewsBy.filter(x=>advanced||x.rating===1||x.rating===3);
    content.push(el('div',{id:'recall-ratings',class:'recall-rating',role:'group','aria-label':'Rate your recall'},visible.map(x=>b(names[x.rating-1]+' · '+date(x.dueAt),()=>saveRating(x.rating),{'data-rating':x.rating}))));
    content.push(b(advanced?'Use simple ratings':'Show advanced ratings',()=>{
     advanced=!advanced;try{storage.setItem('recallAdvancedRatings',String(advanced))}catch{}
     draw();panel.querySelector('#recall-rating-mode')?.focus({preventScroll:true});
    },{id:'recall-rating-mode',class:'recall-rating-mode','aria-controls':'recall-ratings','aria-expanded':String(advanced)}));
   }
  }else if(queue.queue.length)content.push(b('Start review ›',start,{class:'primary'}));
  else content.push(paragraph('Nothing is due in this deck right now. Return later for a genuine scheduled review; new card limits are deliberately bounded.'));
  if(!current)content.push(el('details',{class:'recall-tutorial'},[el('summary',{text:'Recall tutorial'}),paragraph('Answer aloud or on paper before revealing. Choose Forgot if you could not recall the answer, or Remembered if you could. Advanced ratings optionally let you distinguish Hard and Easy. Your personal rating schedules the next review; it is not a verified test.')]));
  replace(panel,top,counts,el('p',{role:'status',text:message||'Your own ratings determine the next due date.'}),...content);
 }
 draw();
}
const actions={home,academy,atlas,languages,mental,skills,recall};
try{await actions[view]()}catch(e){replace(reader,paragraph('This learning section could not be opened. Reload or return to the Library. ('+e.message+')'));}
