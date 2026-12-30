import {STORAGE_KEY,blank,makeScheduler,seedDeck,matching,dailyQueue,rate,parseBackup,storeState} from './recall/core.mjs';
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

document.body.dataset.view='recall';document.body.dataset.mode='book';
const localPrefix='uc.learning.wip.recall.v1.';
const storage={getItem:k=>localStorage.getItem(localPrefix+k),setItem:(k,v)=>localStorage.setItem(localPrefix+k,v)};
const date=t=>new Date(t).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});
const r=await fetch('decks.json',{credentials:'omit'});
if(!r.ok)throw Error('Preview decks unavailable');
const deckDefs=await r.json();
if(!Array.isArray(deckDefs)||deckDefs.length!==8||deckDefs.flatMap(x=>x[1]).length!==231)throw Error('Unexpected deck scope');
async function recall(){
 const panel=el('div');replace(reader,el('div',{class:'book-cover'},[el('div',{},[el('h2',{text:'Focused Recall'}),paragraph('Experimental preview · separate practice data.')])]),panel);
 let scheduler,state;
 try{scheduler=await makeScheduler(window.FSRS);const raw=storage.getItem(STORAGE_KEY);state=raw?parseBackup(raw,scheduler):blank();for(const [d,cards] of deckDefs)seedDeck(state,scheduler,d,cards);storeState(storage,state)}catch(e){replace(panel,paragraph('Recall storage could not be opened safely. Existing data was not reset. Try a different browser or clear only this specific local practice data after backing it up.'));return;}
 let deck=deckDefs.some(x=>x[0].id===query.get('deck'))?query.get('deck'):'';
 let current=null,shown=false,advanced=false,stage='overview',responses=0,lastMessage='',optionsOpen=false,shortcuts=false;
 // A private display preference only; FSRS state and ratings remain unchanged.
 try{advanced=storage.getItem('recallAdvancedRatings')==='true';shortcuts=storage.getItem('recallKeyboardShortcuts')==='true'}catch{}
 const filter=()=>deck?{deckId:deck}:{};
 const focus=(id,top=false)=>{const target=panel.querySelector('#'+id);if(!target)return;target.focus({preventScroll:true});if(top)window.scrollTo(0,0);else target.scrollIntoView({block:'nearest',behavior:'auto'});};
 const setStage=value=>{stage=value;document.body.dataset.recallState=value;reader.setAttribute('aria-live',value==='overview'?'polite':'off');};
 const advance=()=>{current=dailyQueue(state,filter()).queue[0]||null;shown=false;setStage(current?'active':'finished');draw();focus(current?'recall-question':'recall-finished',true);};
 const start=()=>{responses=0;optionsOpen=false;advance()};
 const endReview=()=>{current=null;shown=false;optionsOpen=false;setStage('overview');draw();focus('recall-deck',true);};
 const reveal=()=>{shown=true;draw();focus('recall-answer')};
 const saveRating=rating=>{
  if(stage!=='active'||!current||!shown)return;
  let next,log;try{next=JSON.parse(JSON.stringify(state));log=rate(next,scheduler,current.id,rating);storeState(storage,next)}catch(e){draw('Review not saved: '+e.message);focus('recall-error');return}
  state=next;responses++;lastMessage='Last response saved locally. Next review: '+date(log.dueAt)+'.';advance();
 };
 function draw(error=''){
  if(stage==='active'&&current){
   const names=['Forgot','Hard','Remembered','Easy'],ratings=advanced?[1,2,3,4]:[1,3];
   const prompt=el('h3',{id:'recall-question',tabindex:'-1',text:current.front});
   const card=el('article',{class:'recall-card'},[prompt,...(shown?[el('div',{id:'recall-answer',class:'recall-answer',tabindex:'-1',text:current.back})]:[])]);
   const action=shown?el('div',{id:'recall-ratings',class:advanced?'recall-rating recall-rating-advanced':'recall-rating',role:'group','aria-label':'Rate your recall'},ratings.map(r=>b(names[r-1],()=>saveRating(r),{'data-rating':r,'aria-keyshortcuts':shortcuts?String(advanced?r:r===1?1:2):null}))):b('Show answer',reveal,{class:'primary recall-reveal','aria-keyshortcuts':shortcuts?'Space':null});
   replace(panel,el('section',{class:'recall-study'},[b('End review',endReview,{class:'recall-exit'}),card,action,error?el('p',{id:'recall-error',role:'alert',tabindex:'-1',text:error}):null]));
   return;
  }
  if(stage==='finished'){
   replace(panel,el('section',{class:'recall-finished'},[el('h2',{id:'recall-finished',tabindex:'-1',text:'Review complete'}),paragraph('No cards are currently available in this deck. Return later.'),paragraph(responses+' '+(responses===1?'response':'responses')+' saved on this browser.'),b('Back to deck',endReview,{class:'primary'})]));
   return;
  }
  const queue=dailyQueue(state,filter()),select=el('select',{id:'recall-deck','aria-label':'Choose Recall deck'},[el('option',{value:'',text:'All text decks'}),...deckDefs.map(([d,c])=>el('option',{value:d.id,text:d.title+' ('+c.length+')'}))]);
  select.value=deck;select.onchange=()=>{deck=select.value;history.replaceState(null,'',safeUrl('recall',deck?{deck}:{}));lastMessage='';draw();focus('recall-deck')};
  const counts=paragraph(matching(state,filter()).length+' cards · '+queue.due.length+' due · '+queue.allowedNew.length+' new available · remaining new-card limit today '+queue.remaining,'recall-count');
  const top=el('div',{class:'recall-filter'},[select]);
  const preference=b('Advanced ratings',()=>{optionsOpen=true;advanced=!advanced;try{storage.setItem('recallAdvancedRatings',String(advanced))}catch{}draw();focus('recall-rating-mode')},{id:'recall-rating-mode',class:'recall-rating-mode','aria-pressed':String(advanced)});
  const keyboard=b('Keyboard shortcuts',()=>{optionsOpen=true;shortcuts=!shortcuts;try{storage.setItem('recallKeyboardShortcuts',String(shortcuts))}catch{}draw();focus('recall-keyboard-mode')},{id:'recall-keyboard-mode',class:'recall-rating-mode','aria-pressed':String(shortcuts)});
  const help=el('details',{class:'recall-tutorial'},[el('summary',{text:'Recall tutorial'}),paragraph('Answer aloud or on paper before revealing. Choose Forgot if you could not recall the answer, or Remembered if you could. Advanced ratings optionally let you distinguish Hard and Easy. Your personal rating schedules the next review; it is not a verified test.')]);
  const options=el('details',{class:'recall-options',open:optionsOpen?'':null},[el('summary',{text:'Options & details'}),preference,keyboard,shortcuts?paragraph('When focus is on the card, Space reveals. In simple mode 1 = Forgot, 2 = Remembered. In advanced mode 1–4 match the four buttons. Escape ends review, even on a focused button. Native Tab and Enter still work.'):null,counts,paragraph('Scheduling uses FSRS-6. Preview history stays in the separate WIP storage on this browser; no account sync or achievement awards.'),lastMessage?paragraph(lastMessage):null,b('Refresh ready cards',()=>draw()),help]);
  options.ontoggle=()=>{optionsOpen=options.open};
  replace(panel,top,el('p',{class:'recall-ready',text:queue.queue.length+' '+(queue.queue.length===1?'card':'cards')+' ready'}),queue.queue.length?b('Start review ›',start,{class:'primary'}):paragraph('Nothing is due in this deck right now. Return later.'),options);
 }
 document.addEventListener('keydown',e=>{
  if(!shortcuts||stage!=='active'||!current||e.defaultPrevented||e.repeat||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  // Leave form editing/IME and browser/assistive shortcuts alone. Escape also works
  // on focused buttons or links during active study; Space/numbers defer to native controls.
  const target=e.target instanceof Element?e.target:null;
  if(target&&(target.closest('input,textarea,select,[contenteditable=true],[role=textbox]')||target.isContentEditable))return;
  if(e.code==='Escape'){e.preventDefault();endReview();return;}
  if(target&&target.closest('button,a,summary,[role=button],[role=link]'))return;
  if(!shown&&e.code==='Space'){e.preventDefault();reveal();return;}
  if(shown&&/^[1-4]$/.test(e.key)){const r=advanced?Number(e.key):({1:1,2:3})[e.key];if(r){e.preventDefault();saveRating(r)}}
 });
 setStage('overview');
 draw();
}

try{await recall()}catch(e){replace(reader,paragraph('The WIP preview could not open. Return to Work in Progress or reload.'))}
