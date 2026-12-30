import {GAMES,MODES,WORLD_MAP,FACES,KNOWLEDGE} from './game-data.js';
import {readRecords as readEarRecords,readBests as readEarBests,personalBest as earBest,dayKey as earDay} from './ear-lab/engine.mjs';
import {regions,worldItems,readWeak,updateWeak,worldCoverage,practiceWorldQuestion,mathsSkill,readMathWeak,updateMathWeak,mathsReviewVariant} from './training.mjs';
import {loadBests,FLAG_CONFUSABLES,countriesByCode,RECORD_KEY,SCORE_SCHEMA,WORLD_DATASET_VERSION,LEGACY_WORLD_DATASET_VERSION,WORLD_CAPITAL_RECALL_VERSION,worldEdition,capitalAnswer,normalizeCapitalAnswer,variantSlug,variantFromSlug,UTCday,makeRng,shuffle,choose,randint,CARDS,ARROWS,worldQuestion,mathsQuestion,knowledgeQuestion,numericAnswer,memoryChallenge,memoryScore,typingTarget,typingScore,median,loadRecords,saveRecord,bestRecord,bestGame,formatResult} from './engine.js';

const $=id=>document.getElementById(id);
const h=(tag,attrs={},...children)=>{
 const el=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){
  if(v===undefined||v===null||v===false)continue;
  if(k.startsWith('on')&&typeof v==='function')el.addEventListener(k.slice(2).toLowerCase(),v);
  else if(k==='class')el.className=v;
  else if(k==='text')el.textContent=v;
  else el.setAttribute(k,v===true?'':String(v));
 }
 for(const child of children.flat(Infinity))if(child!==null&&child!==undefined)el.append(child instanceof Node?child:String(child));
 return el;
};
const clear=el=>el.replaceChildren();
const btn=(label,fn,attrs={})=>h('button',{type:'button',onClick:fn,...attrs},label);
const par=(s,cls='')=>h('p',{class:cls},s);
const storage={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)};
const aliases={'world-explorer':'world','memory-arena':'memory','maths-rush':'maths','reflex-lab':'reflex','type-battle':'typing','knowledge-arena':'knowledge','ear-lab':'ear','strategy-arena':'strategy'};
const params=new URLSearchParams(location.search);
const ACTIVE_GAMES=['world','memory','maths','ear'];
const wanted=aliases[params.get('game')]||params.get('game');
const requested=ACTIVE_GAMES.includes(wanted)?wanted:'world';
let requestedArticle=/^knowledge\.[a-z0-9._-]{1,110}$/i.test(params.get('article')||'')?params.get('article'):null;
let pendingVariantSlug=params.get('variant')||null;
let game=GAMES.find(g=>g.id===requested)||GAMES[0];
let settings={id:game.id,variant:variantFromSlug(game.id,pendingVariantSlug)||game.variants[0][0],mode:'practice',level:'normal'};
let records=loadRecords(storage),session=null,screen='browser',articleQuestions=[],linkedArticles=[],linkedGuides=[];
let timers=new Set();
let weakState=readWeak(storage),mathWeak=readMathWeak(storage);
function renderSoundPreference(){const enabled=window.ucMasterSound?.enabled()||false;$('sound-preference').textContent='Sound: '+(enabled?'On':'Off');$('sound-preference').setAttribute('aria-pressed',String(enabled))}
$('sound-preference').addEventListener('click',()=>{window.ucMasterSound?.set(!window.ucMasterSound.enabled());renderSoundPreference()});renderSoundPreference();
function later(fn,ms){const id=setTimeout(()=>{timers.delete(id);fn()},ms);timers.add(id);return id}
function repeat(fn,ms){const id=setInterval(fn,ms);timers.add(id);return id}
function stopTimer(id){clearTimeout(id);clearInterval(id);timers.delete(id)}
function stopAll(){for(const id of timers){clearTimeout(id);clearInterval(id)}timers.clear()}
function routeGame(){const url=new URL(location.href);url.searchParams.set('game',game.id);url.searchParams.set('variant',variantSlug(settings.variant));if(game.id!=='knowledge'||!requestedArticle)url.searchParams.delete('article');history.replaceState(null,'',url)}
function sprite(id){return h('span',{class:'server-icon','aria-hidden':'true'},h('img',{src:id==='ear'?'ear-lab/ear.png':'assets/'+id+'.png',alt:'',width:64,height:64}))}
function showPage(which){
 screen=which;$('browser-page').hidden=which!=='browser';$('play-page').hidden=which!=='play';$('record-page').hidden=which!=='records';
 window.scrollTo({top:0,behavior:'auto'});
}
function selectGame(g,open=false){if(!ACTIVE_GAMES.includes(g.id))return;if(game.id!==g.id){game=g;settings={id:g.id,variant:g.variants[0][0],mode:'practice',level:'normal'};requestedArticle=null;pendingVariantSlug=null;}renderBrowser();routeGame();if(open){$('browser').classList.add('lobby-open');$('lobby').querySelector('.mobile-back')?.focus();window.scrollTo(0,0)}else $('server-list').querySelector('[aria-pressed=true]')?.focus()}
function renderBrowser(){
 const list=$('server-list');clear(list);
 for(const g of GAMES.filter(g=>ACTIVE_GAMES.includes(g.id))){
  const current=g.id===game.id,last=g.id==='ear'?readEarRecords(storage)[0]:bestGame(records,g.id);
  const title=h('span',{class:'server-info'},h('span',{class:'server-title'},g.name),h('span',{class:'server-desc'},g.description));
  const meta=h('span',{class:'server-meta'},h('span',{class:'offline-label'},last?'Last session':'Solo'),h('span',{class:'server-record'},last?(g.id==='ear'?last.correct+'/'+last.count+' correct':formatResult(last)):'Unplayed'));
  const row=btn('',()=>selectGame(g,matchMedia('(max-width:720px)').matches),{class:'server-row','aria-pressed':String(current),'data-game':g.id});
  row.replaceChildren(sprite(g.id),title,meta);list.append(h('li',{},row))
 }
 renderLobby();
 $('configure').textContent='Choose '+game.name+' mode ›'
}
function renderLobby(){
 const lobby=$('lobby');clear(lobby);
 const back=btn('‹ Server list',()=>{location.href='index.html'},{class:'mobile-back'});
 lobby.append(back,h('div',{class:'lobby-head'},sprite(game.id),h('div',{},h('h2',{},game.name),h('span',{class:'uc-muted'},game.skill))),par(game.detail,'lobby-desc'));
 lobby.append(h('h3',{},'Game mode'));
 const modes=h('div',{class:'mode-options',role:'group','aria-label':'Game mode'});
 for(const [id,label,desc] of MODES)modes.append(btn(label,()=>{settings.mode=id;renderLobby();lobby.querySelector('[data-mode="'+id+'"]')?.focus()},{'aria-pressed':String(settings.mode===id),'data-mode':id}));
 const trainingCaption=settings.mode!=='daily'&&['world','maths'].includes(game.id)?'Recall first, reveal and correct; unranked training':settings.mode!=='daily'&&game.id==='memory'?'Study, hide and independently recall; unranked practice':MODES.find(m=>m[0]===settings.mode)[2];
 lobby.append(modes,par(trainingCaption+(settings.mode==='daily'?' · '+('UTC date '+UTCday()) : ''),'mode-caption'));
 if(game.id==='reflex'&&settings.mode==='daily')lobby.append(par('Reaction waits remain unpredictable even in a daily challenge.','variant-caption'));
 lobby.append(h('h3',{},'Challenge'));
 const selector=h('select',{id:'variant',class:'variant-select','aria-label':'Challenge',onChange:e=>{const selected=game.variants.find(v=>v[0]===e.target.value)?.[0];if(!selected)return;settings.variant=selected;pendingVariantSlug=null;if(selected!=='Article recall')requestedArticle=null;routeGame();renderLobby();$('variant').focus()}},game.variants.map(([id])=>h('option',{value:id,selected:id===settings.variant},id)));
 lobby.append(selector,par(game.id==='world'&&settings.mode!=='daily'&&['Capitals','Capital recall'].includes(settings.variant)?'Recall the city or specified government seat before revealing.':game.variants.find(v=>v[0]===settings.variant)?.[1]||'','variant-caption'));
 if(game.id==='world'&&settings.mode!=='daily'){
  if(settings.variant!=='Geographic knowledge'){
   const available=regions.filter(r=>worldItems(settings.variant,r).length);
   if(!available.includes(settings.region))settings.region='All regions';
   const reg=h('select',{id:'world-region','aria-label':'Region',onChange:e=>{settings.region=e.target.value;renderLobby();$('world-region').focus()}},available.map(r=>h('option',{value:r,selected:r===settings.region},r)));
   lobby.append(h('h3',{},'Region'),reg);
  }else settings.region='All regions';
  const coverage=worldCoverage(weakState,settings.variant,settings.region||'All regions');
  lobby.append(h('div',{class:'training-note',id:'coverage'},h('strong',{},`${coverage.seen} / ${coverage.total} items attempted · ${coverage.weak} to revisit`),par(`${coverage.crossDay} recalled on at least two separate days (self-marked; not mastery). ${coverage.weakNames.length?'Review: '+coverage.weakNames.join(', '):''}`)));
 }
 if(game.id==='maths'&&settings.mode!=='daily'){
  const weak=Object.entries(mathWeak).filter(([skill,item])=>!item.lastCorrect&&(settings.variant==='Mixed'||mathsReviewVariant(skill)===settings.variant)).map(([skill])=>skill);
  lobby.append(h('div',{class:'training-note',id:'math-weak'},h('strong',{},weak.length?'Techniques to revisit':'No unresolved techniques from last practice'),par(weak.length?weak.join(' · '):'Self-marked practice, then fresh problems and a separate Daily challenge.')));
 }
 if(game.id==='memory'&&settings.mode!=='daily'&&['Digits','Playing cards'].includes(settings.variant)){
  const isCards=settings.variant==='Playing cards',hard=settings.level==='challenge',n=isCards?(hard?12:5):(hard?15:7),max=isCards?52:100;
  const cfg=settings.memoryConfig?.variant===settings.variant?settings.memoryConfig:{variant:settings.variant,length:n,seconds:isCards?(hard?35:18):(hard?25:12)};settings.memoryConfig=cfg;
  lobby.append(h('h3',{},'Custom sequence'),h('label',{for:'memory-length'},'Items (1–'+max+')'),h('input',{id:'memory-length',type:'number',min:1,max,value:cfg.length,onInput:e=>cfg.length=Number(e.target.value)}),h('label',{for:'memory-time'},'Study seconds (3–300)'),h('input',{id:'memory-time',type:'number',min:3,max:300,value:cfg.seconds,onInput:e=>cfg.seconds=Number(e.target.value)}),par('Use chunking for digits; for cards try stable card images and a familiar mental route. Select a manageable length, then increase only after exact recall. Custom practice is not a comparable record.','variant-caption'));
 }
 if(game.id==='world'&&['Flags','Map','Location markers'].includes(settings.variant))lobby.append(par('Visual challenge. For text-only practice, choose Country clues, Capitals or Capital recall.','variant-caption'));
 if(game.id==='memory'&&['Names & faces','Visual patterns'].includes(settings.variant))lobby.append(par('Visual challenge. For nonvisual practice, choose Digits or Sequence recall.','variant-caption'));
 if(game.id==='knowledge'&&settings.variant==='Article recall'&&requestedArticle){const article=linkedArticles.find(a=>a.id===requestedArticle);if(article)lobby.append(par('From article: '+article.title,'variant-caption'),btn('Use all articles',()=>{requestedArticle=null;routeGame();renderLobby()}))}
 if(game.id==='typing'&&settings.variant==='Custom text'){
  lobby.append(h('label',{for:'custom-text',class:'uc-kicker'},'Your private practice text'),h('textarea',{id:'custom-text',maxlength:1200,rows:4,placeholder:'Enter at least 20 characters…',onInput:e=>settings.custom=e.target.value},settings.custom||''));
 }
 if(game.id!=='reflex'&&game.id!=='typing'){
  lobby.append(h('h3',{},'Difficulty'));
  const difficulty=h('div',{class:'difficulty',role:'group','aria-label':'Difficulty'});
  for(const [id,label] of [['normal','Normal'],['challenge','Challenge']])difficulty.append(btn(label,()=>{settings.level=id;settings.memoryConfig=null;renderLobby();lobby.querySelector('[data-level="'+id+'"]')?.focus()},{'aria-pressed':String(settings.level===id),'data-level':id}));
  lobby.append(difficulty);
 }
 const best=game.id==='ear'?earBest(readEarBests(storage),variantSlug(settings.variant),settings.level==='challenge'?'challenge':'foundation',settings.mode):bestRecord(loadBests(storage,records),settings);
 lobby.append(h('div',{class:'best-row'},h('span',{},settings.mode==='daily'?'Today’s local best':'Historical local best'),h('strong',{},game.id==='ear'?(settings.mode==='unlimited'?'Practice history':best===null?'Unplayed':best+'/10 correct'):formatResult(best))));
 const worldHistoryNote=game.id==='world'&&records.some(r=>r.id==='world'&&(!r.contentVersion||r.contentVersion===LEGACY_WORLD_DATASET_VERSION))?par('Expanded edition: older 87-entry results remain in history, separate from new personal bests.','variant-caption'):null;
 if(worldHistoryNote&&settings.variant!=='Capital recall')lobby.append(worldHistoryNote);
 const multiplayerNote=par('Multiplayer modes are not available in this release.','no-multiplayer');
 if(game.id==='knowledge'&&settings.variant==='Motion application')lobby.append(par('Fresh numeric applications, separate from article recall. Each result includes a worked explanation.','variant-caption'));
 if(game.id==='knowledge'&&settings.variant!=='Motion application')lobby.append(par(articleQuestions.length?`${articleQuestions.length} linked Encyclopedia recall prompts loaded.`:'Standalone sourced question bank; article recall appears when Encyclopedia content is present.','variant-caption'));
 const error=h('div',{id:'lobby-error',role:'status',class:'uc-muted'});
 lobby.append(btn('Play '+game.name,()=>start(),{class:'join',id:'join'}),error);
 if(settings.variant==='Capital recall'){lobby.append(par(settings.mode==='daily'?'Normal: 10 questions. Challenge: 12. Only reviewed spellings match.':'Recall mentally, then reveal; regional coverage and missed items are self-reported.','variant-caption'));if(worldHistoryNote)lobby.append(worldHistoryNote)}
 lobby.append(multiplayerNote)
}
$('configure').addEventListener('click',()=>{$('browser').classList.add('lobby-open');$('lobby').querySelector('.mobile-back')?.focus();window.scrollTo(0,0)});
$('show-records').addEventListener('click',renderRecords);
function leaveSession(){if(session&&!session.finished&&!confirm('Leave this session? The unfinished session result will not be recorded. Item and technique ratings already saved remain.'))return;returnBrowser()}
function returnBrowser(){stopAll();session=null;location.href='index.html'}
function start(){
 if(!ACTIVE_GAMES.includes(settings.id))return;
 if(settings.id==='ear'){const target=new URL('ear-lab/index.html',location.href);target.searchParams.set('variant',variantSlug(settings.variant));target.searchParams.set('mode',settings.mode);target.searchParams.set('level',settings.level==='challenge'?'challenge':'foundation');target.searchParams.set('start','1');location.assign(target.href);return}
 if(settings.id==='typing'&&settings.variant==='Custom text'&&String(settings.custom||'').trim().length<20){$('lobby-error').textContent='Enter at least 20 characters for a useful timing session.';$('custom-text')?.focus();return}
 if(settings.id==='memory'&&settings.mode!=='daily'&&['Digits','Playing cards'].includes(settings.variant)){
  const c=settings.memoryConfig,max=settings.variant==='Playing cards'?52:100;
  if(!c||!Number.isInteger(c.length)||c.length<1||c.length>max||!Number.isInteger(c.seconds)||c.seconds<3||c.seconds>300){$('lobby-error').textContent='Enter a valid whole-number length and study time.';return}
 }
 stopAll();const date=UTCday();
 session={...settings,date,game,started:performance.now(),rng:makeRng({...settings,date}),finished:false,hidden:false,questions:0,correct:0,seen:new Set(),seenPrompts:new Set(),retry:[],limit:settings.mode==='unlimited'?Infinity:(settings.level==='challenge'?12:10)};
 if(session.variant==='Article recall'){session.articlePool=requestedArticle?articleQuestions.filter(q=>q.article===requestedArticle):articleQuestions;if(!session.articlePool.length)session.articlePool=articleQuestions;if(Number.isFinite(session.limit))session.limit=Math.min(session.limit,session.articlePool.length)}
 showPage('play');renderSessionShell();
 if(['world','maths','knowledge'].includes(game.id))nextQuiz();
 else if(game.id==='memory')startMemory();
 else if(game.id==='reflex')startReflex();
 else startTyping();
}
function renderSessionShell(){
 const page=$('play-page');clear(page);
 page.append(h('div',{class:'session-heading'},h('span',{class:'session-head-icon','aria-hidden':'true'},h('img',{src:'assets/'+game.id+'.png',alt:''})),h('div',{class:'session-title'},h('h2',{},game.name),par(session.variant+' · '+MODES.find(m=>m[0]===session.mode)[1])),btn('Leave session',leaveSession)));
 page.append(h('div',{class:'session-panel',id:'session-content'}));
}
const content=()=>$('session-content');
function hud(left,right,progress=null){
 const c=content();c.append(h('div',{class:'hud'},h('span',{},left),h('span',{},right)));
 if(progress!==null)c.append(h('div',{class:'progress-track','aria-hidden':'true'},h('span',{style:`width:${Math.max(0,Math.min(100,progress))}%`})));
}
function relatedPanel(){
 const panel=h('div',{class:'related'},h('h3',{},'Continue learning'),par('Review the correction, then try fresh questions. Results remain unverified and device-local; no achievement is automatically unlocked.','uc-muted'));
 panel.append(h('a',{href:'sources.html'},'Sources & limitations'));
 panel.append(h('a',{href:'../index.html#minigames'},'Back to Ultimate Completionist'));return panel;
}
function result({value,metric,detail,eligible=true,extra=null,note=''}){
 stopAll();if(!session||session.finished)return;
 session.finished=true;const c=content();clear(c);
 eligible=eligible&&!session.hidden&&(!( ['world','maths','memory'].includes(session.id))||session.mode==='daily');
 const rec={schema:SCORE_SCHEMA,id:session.id,variant:session.variant,mode:session.mode,level:session.level,metric,value:Number(value.toFixed?value.toFixed(1):value),eligible,date:new Date().toISOString(),dailyDate:session.mode==='daily'?session.date:undefined,practiceLength:session.challenge?.items.length,practiceSeconds:session.challenge?.seconds,contentVersion:session.id==='world'?worldEdition(session.variant):undefined};
 const previous=bestRecord(loadBests(storage,records),session);
 const newPB=eligible&&(!previous||(metric==='ms'?rec.value<previous.value:rec.value>previous.value));
 const saved=saveRecord(storage,records,rec);records=saved.records;
 c.append(h('h2',{},'Session complete'),h('div',{class:'score-board'},h('div',{class:'uc-kicker'},newPB?'NEW LOCAL PERSONAL BEST':eligible?'YOUR RESULT':'PRACTICE RESULT · NOT A RECORD'),h('div',{class:'score-big',id:'result-score'},formatResult(rec)),h('div',{class:'score-sub'},detail),par(previous?(eligible?'Previous best: ':'Historical best (separate training format): ')+formatResult(previous):'No previous eligible result in this mode.','score-note')));
 if(note)c.append(par(note,'score-note'));
 if(session.hidden)c.append(par('The page was hidden during the session. Result is kept as practice only, not a personal best.','score-note'));
 if(!saved.persisted)c.append(par('Browser storage is unavailable. This result is only held in the current page.','score-note'));
 if(extra)c.append(extra);
 c.append(h('div',{class:'session-actions'},btn('Play again',()=>start(),{class:'join',style:'width:auto'}),btn('Server list',returnBrowser),btn('Personal records',renderRecords)),relatedPanel());
 c.querySelector('h2').setAttribute('tabindex','-1');c.querySelector('h2').focus();
}
function finishQuiz(){
 if(!session.questions)return returnBrowser();
 const val=Math.round(1000*session.correct/session.questions)/10;
 result({value:val,metric:'accuracy',detail:`${session.correct} of ${session.questions} correct`,eligible:session.questions>=10&&session.variant!=='Article recall',note:['world','maths'].includes(session.id)&&session.mode!=='daily'?'Self-marked retrieval attempts, including retries. Not an independent score or verified mastery. Revisit weak items on later days.':session.variant==='Article recall'?'Self-marked retrieval practice is not a verified test.':session.questions<10?'Play at least ten questions for a comparable personal record.':session.variant==='Capital recall'?'Exact-match retrieval practice; unlisted spellings can miss. This is not a verified geography test or achievement.':'Multiple-choice and generated problems are practice, not comprehensive certification.'})
}
function mapVisual(visual){
 const marker=visual.type==='map-marker',box=h('div',{class:'map-wrap'+(marker?' marker-map':'')});
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 const node=(name,attrs)=>{const el=document.createElementNS('http://www.w3.org/2000/svg',name);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));return el};
 let x,y,width,height;
 if(marker){
  const [px,py]=visual.point;
  const wide=visual.region==='Oceania'?120:visual.region==='Africa'?80:visual.region==='Europe'?42:56;
  width=wide;height=wide*.61;x=px-width/2;y=Math.max(0,Math.min(360-height,py-height/2));
 }else{
  const [left,top,w,ht]=visual.frame;
  const span=Math.max(w,ht,12);width=Math.min(720,span*2.7);height=Math.min(360,span*1.7);
  x=left+w/2-width/2;y=Math.max(0,Math.min(360-height,top+ht/2-height/2));
  if(width>=720)x=0;
 }
 svg.setAttribute('viewBox',`${x} ${y} ${width} ${height}`);svg.setAttribute('role','img');
 svg.setAttribute('aria-label',marker?'A simplified regional map with a visible gold location marker and coordinate grid':'A simplified regional map with the target country shape highlighted in gold');
 const drawPath=(d,fill,stroke,offset=0)=>{
  if(!d)return;const p=node('path',{d,fill,stroke,'stroke-width':'.65','vector-effect':'non-scaling-stroke'});
  if(offset)p.setAttribute('transform','translate('+offset+' 0)');svg.append(p)
 };
 // Repeat the world at the edges so Pacific island maps can straddle the
 // antimeridian instead of placing the target off screen or clipping the region.
 const offsets=[0];if(x<0)offsets.push(-720);if(x+width>720)offsets.push(720);
 for(const offset of offsets)drawPath(WORLD_MAP,'#78837c','#34433f',offset);
 if(!marker){
  for(const offset of offsets)drawPath(visual.path,'#e3bf64','#fff0ad',offset);
 }else{
  const [px,py]=visual.point;
  // A sparse graticule gives island locations meaningful geographic context.
  const grid=node('g',{'aria-hidden':'true','stroke':'#a0b2aa','stroke-width':'.45','stroke-dasharray':'3 4','vector-effect':'non-scaling-stroke','opacity':'.45'});
  const step=width>90?20:10;
  for(let lon=Math.ceil(x/step)*step;lon<x+width;lon+=step)grid.append(node('line',{x1:lon,y1:y,x2:lon,y2:y+height,'vector-effect':'non-scaling-stroke'}));
  for(let lat=Math.ceil(y/step)*step;lat<y+height;lat+=step)grid.append(node('line',{x1:x,y1:lat,x2:x+width,y2:lat,'vector-effect':'non-scaling-stroke'}));
  svg.append(grid);
  const font=width*.024;
  const labels=node('g',{'aria-hidden':'true',fill:'#e5e9e7','font-size':font,'font-family':'monospace','paint-order':'stroke',stroke:'#182528','stroke-width':font*.21,'stroke-linejoin':'round'});
  for(let lon=Math.ceil(x/step)*step;lon<x+width-width*.07;lon+=step){
   let deg=((lon/2-180+540)%360)-180;const t=node('text',{x:lon+width*.005,y:y+font*1.25});t.textContent=Math.abs(Math.round(deg))+'°'+(deg<0?'W':deg>0?'E':'');labels.append(t)
  }
  for(let lat=Math.ceil(y/step)*step;lat<y+height-font;lat+=step){
   let deg=90-lat/2;const t=node('text',{x:x+width*.01,y:lat-font*.22});t.textContent=Math.abs(Math.round(deg))+'°'+(deg<0?'S':deg>0?'N':'');labels.append(t)
  }
  svg.append(labels);
  const radius=width*.022,stroke=width*.0045;
  svg.append(node('circle',{cx:px,cy:py,r:radius*1.2,fill:'#202523','fill-opacity':'.65',stroke:'#151515','stroke-width':stroke*1.7}));
  svg.append(node('circle',{cx:px,cy:py,r:radius,fill:'none',stroke:'#f4d16e','stroke-width':stroke}));
  svg.append(node('circle',{cx:px,cy:py,r:radius*.2,fill:'#fff0ad'}));
  svg.setAttribute('data-marker','true');
 }
 box.append(svg);return box
}
function nextQuiz(){
 if(!session||session.finished)return;
 if(session.questions>=session.limit)return finishQuiz();
 const s=session,c=content();clear(c);
 const selfPractice=['world','maths'].includes(s.id)&&s.mode!=='daily';
 const ready=s.retry.findIndex(r=>r.after<=s.questions);
 const retry=selfPractice&&ready>=0?s.retry.splice(ready,1)[0]:null;
 let q=s.id==='world'?(selfPractice?practiceWorldQuestion(s.variant,s.region||'All regions',s.rng,s.level,s.seen,weakState,s.date,retry?.id):worldQuestion(s.variant,s.rng,s.level,s.seen)):s.id==='maths'?mathsQuestion(retry?.skill?mathsReviewVariant(retry.skill)||s.variant:s.variant,s.rng,s.level):s.variant==='Article recall'?{...choose(s.rng,s.articlePool.filter(q=>!s.seen.has(q.question)).length?s.articlePool.filter(q=>!s.seen.has(q.question)):s.articlePool),self:true}:knowledgeQuestion(s.variant,s.rng,s.level,s.seen);
 if(s.id==='maths'&&selfPractice){
  const variant=retry?.skill?mathsReviewVariant(retry.skill)||s.variant:s.variant;
  for(let i=0;i<100&&(s.seenPrompts.has(q.prompt)||(retry?.skill&&mathsSkill(q)!==retry.skill));i++)q=mathsQuestion(variant,s.rng,s.level);
  if(retry?.skill&&mathsSkill(q)!==retry.skill)s.retry.push({...retry,after:s.questions+2});
  s.seenPrompts.add(q.prompt);
 }
 if(q.self){q.prompt=q.question;q.id=q.question}
 if(selfPractice&&s.id==='world'&&q.visual?.type==='flag'){
  q.prompt='Which country or flag family does this illustration represent?';
  const family=FLAG_CONFUSABLES.find(g=>g.includes(q.id));
  if(family){q.answer=family.map(c=>countriesByCode.get(c).name).join(' / ');q.why='These standardised flag drawings are visually confusable. Recall the possible flag family; do not infer a unique country from this image alone.';}
 }
 if(selfPractice&&s.id==='world'&&q.prompt.startsWith('Which of these'))q.prompt=q.prompt.replace('Which of these entries','Which entry');
 if(q.id)s.seen.add(q.id);
 const n=s.questions+1;
 hud(`Question ${n}${Number.isFinite(s.limit)?' / '+s.limit:''}`,`${selfPractice?'Self-marked recalled':'Correct'}: ${s.correct}`,Number.isFinite(s.limit)?100*s.questions/s.limit:null);
 if(retry)c.append(par(s.id==='world'?'Review again · a previous missed item':'Fresh problem · revisit a previous technique','session-instruction'));
 if(q.topic)c.append(par(q.topic,'session-instruction'));
 c.append(h('p',{class:'question',id:'question',tabindex:'-1'},q.prompt));
 if(q.visual?.type==='flag')c.append(h('div',{class:'flag-wrap'},h('img',{src:`assets/flags/${q.visual.code.toLowerCase()}.svg`,alt:'Flag illustration to identify'})));
 if(q.visual?.type==='map')c.append(mapVisual(q.visual),par('Simplified Natural Earth map · boundaries are de facto, not a political statement.','map-note'));
 if(q.visual?.type==='map-marker')c.append(mapVisual(q.visual),par('Gold marker = representative mapped land location, not the capital or entire territory. Grid shows approximate coordinates.','map-note'));
 if(q.visual?.type==='morse')c.append(h('div',{class:'morse-display',role:'img','aria-label':q.visual.code.split(' ').map(x=>x==='.'?'dot':'dash').join(' ')},q.visual.code));
 const feedback=h('div',{id:'feedback',role:'status'});let answered=false;
 const controls=h('div',{class:'session-actions'});
 const answer=(value,selected,skipped=false)=>{
  if(answered||!session||session!==s)return;answered=true;
  const correct=q.textAnswer?capitalAnswer(value,q.answer,q.alternatives):q.numeric?numericAnswer(value,q.answer):value===q.answer;
  s.questions++;if(correct)s.correct++;
  c.querySelectorAll('button.answer').forEach(el=>{
   el.disabled=true;if(el.dataset.option===q.answer)el.classList.add('correct');else if(el===selected)el.classList.add('wrong')
  });
  const input=$(q.textAnswer?'capital-answer':'numeric-answer');if(input)input.disabled=true;
  feedback.className='feedback '+(correct?'good':'bad');
  if(q.textAnswer){
   c.querySelectorAll('#capital-form button').forEach(el=>{el.disabled=true});$('capital-form').hidden=true;
   c.querySelector('.hud span:last-child').textContent='Correct: '+s.correct;
   if(Number.isFinite(s.limit))c.querySelector('.progress-track span').style.width=100*s.questions/s.limit+'%';
   feedback.classList.add('capital-feedback');
   feedback.append(h('strong',{},(correct?'Correct! Reference answer: ':skipped?'Not recalled. Expected answer: ':'Not matched. Expected answer: ')+q.answer));
   if(!skipped)feedback.append(par('Your answer: '+String(value).trim(),'capital-response'));
   feedback.append(par(q.why||'','capital-explanation'));
   const sources=h('details',{class:'capital-references'},h('summary',{},q.alternatives.length?'Accepted spellings & references':'Source references'));
   if(q.alternatives.length)sources.append(par('Also accepted: '+q.alternatives.map(a=>a.name).join(' · '),'capital-alternates'));
   if(q.source)sources.append(h('a',{href:q.source,target:'_blank',rel:'noopener'},'Read reference ›'));
   if(q.relatedSource)sources.append(h('br'),h('a',{href:q.relatedSource,target:'_blank',rel:'noopener'},'Additional context ›'));
   const extras=[...new Set(q.alternatives.map(a=>a.source))].filter(source=>source!==q.source&&source!==q.relatedSource);
   for(const [i,source] of extras.entries())sources.append(h('br'),h('a',{href:source,target:'_blank',rel:'noopener'},'Alternative spelling reference'+(extras.length>1?' '+(i+1):'')+' ›'));
   feedback.append(sources)
  }else{
   feedback.append(h('strong',{},correct?'Correct!':'Not quite. Correct answer: '+q.answer),h('span',{},q.why||''));
   if(q.source)feedback.append(h('br'),h('a',{href:q.source,target:'_blank',rel:'noopener'},'Read reference ›'));
   if(q.relatedSource)feedback.append(h('br'),h('a',{href:q.relatedSource,target:'_blank',rel:'noopener'},'Additional context ›'))
  }
  clear(controls);controls.append(btn(s.questions>=s.limit?'View result':'Next question',nextQuiz,{class:'join',style:'width:auto'}));
  if(s.mode==='unlimited')controls.append(btn('Finish session',finishQuiz));controls.firstChild.focus()
 };
 if(selfPractice){
  c.append(par('Say or think of the answer before revealing it. No typing required.','session-instruction'));
  const show=btn('Reveal answer',()=>{
   show.hidden=true;feedback.className='feedback';
   feedback.append(h('strong',{},'Reference answer: '+q.answer),par(q.why||''));
   if(q.source)feedback.append(h('a',{href:q.source,target:'_blank',rel:'noopener'},'Read reference ›'));
   const rate=correct=>{
    if(answered||!session||session!==s)return;answered=true;s.questions++;if(correct)s.correct++;
    if(s.id==='world'){
     const changed=updateWeak(storage,weakState,s.variant,q.id,correct,s.date);weakState=changed.state;
     if(!changed.saved)feedback.append(par('Item review saved only for this page.','score-note'));
     if(!correct&&!s.retry.some(r=>r.id===q.id))s.retry.push({id:q.id,after:s.questions+2});
    }else if(s.id==='maths'){
     const skill=mathsSkill(q),changed=updateMathWeak(storage,mathWeak,skill,correct);mathWeak=changed.state;
     if(!changed.saved)feedback.append(par('Technique review saved only for this page.','score-note'));
     if(!correct&&!s.retry.some(r=>r.skill===skill))s.retry.push({skill,after:s.questions+2});
    }
    if(s.questions>=s.limit)finishQuiz();else nextQuiz();
   };
   clear(controls);controls.classList.add('training-rating');controls.append(btn('Recalled',()=>rate(true)),btn('Needs review',()=>rate(false)));
   if(s.questions>0)controls.append(btn('Finish session',finishQuiz));controls.firstChild.focus();
  },{class:'join',id:'reveal-training'});
  c.append(show,feedback,controls);
 }else if(q.self){
  const response=h('textarea',{class:'typing-input',placeholder:'Recall the answer before revealing it. Your response stays on this page.','aria-label':'Your answer'});
  const show=btn('Reveal answer',()=>{show.disabled=true;show.hidden=true;response.disabled=true;feedback.className='feedback';feedback.append(h('strong',{},'Reference answer'),q.answer,h('br'),h('a',{href:'sources.html'},'Sources & limitations'));clear(controls);
   const mark=correct=>{if(answered)return;answered=true;s.questions++;if(correct)s.correct++;nextQuiz()};controls.append(btn('I recalled it',()=>mark(true)),btn('Needs review',()=>mark(false)));controls.firstChild.focus()},{class:'join'});
  c.append(response,show,feedback,controls);
 }else if(q.textAnswer){
  const form=h('form',{id:'capital-form',class:'capital-form',onSubmit:e=>{
   e.preventDefault();const inp=$('capital-answer');
   if(!normalizeCapitalAnswer(inp.value)){inp.setCustomValidity('Enter a city or district name, or choose Skip and reveal.');inp.reportValidity();return}
   answer(inp.value)
  }},h('label',{for:'capital-answer',class:'capital-label'},'Your answer'),
  h('input',{id:'capital-answer',type:'text',inputmode:'text',autocomplete:'off',autocorrect:'off',autocapitalize:'none',spellcheck:'false',enterkeyhint:'done',maxlength:120,required:true,'aria-describedby':'question capital-hint',placeholder:'Type city or district name',onInput:e=>e.target.setCustomValidity('')}),
  h('p',{id:'capital-hint',class:'capital-hint'},'Exact reviewed names only. Case and accent marks are ignored. Your text stays on this page.'),
  h('div',{class:'capital-actions'},h('button',{type:'submit',class:'join'},'Submit answer'),btn('Skip & reveal',()=>answer(null,null,true))));
  c.append(form,feedback,controls);
 }else if(q.numeric){
  const form=h('form',{class:'numeric-form',onSubmit:e=>{e.preventDefault();const inp=$('numeric-answer');if(!inp.value.trim()||!/^[+-]?\d+(?:\.\d+)?$/.test(inp.value.trim())){inp.setCustomValidity('Enter a number.');inp.reportValidity();return}answer(inp.value);form.querySelector('button').disabled=true}},h('input',{id:'numeric-answer',type:'text',inputmode:'decimal',autocomplete:'off',spellcheck:'false','aria-label':'Your numerical answer',placeholder:'Enter your answer',required:true,onInput:e=>e.target.setCustomValidity('')}),h('button',{type:'submit'},'Submit'));
  c.append(form,feedback,controls);
 }else{
  c.append(h('div',{class:'choices'},q.options.map((o,i)=>btn(o,e=>answer(o,e.currentTarget),{class:'answer'+(q.topic==='International Morse'&&/^[.-](?: [.-])*$/.test(o)?' morse-answer':''),'aria-label':q.topic==='International Morse'&&/^[.-](?: [.-])*$/.test(o)?o+' ('+o.split(' ').map(x=>x==='.'?'dot':'dash').join(' ')+')':null,'data-option':o,'data-index':i+1}))),feedback,controls);
 }
 if((s.mode==='unlimited'||selfPractice)&&s.questions>0)controls.append(btn('Finish session',finishQuiz));
 if(selfPractice){c.querySelector('#question').focus({preventScroll:true});c.scrollIntoView({block:'start'});}else if(q.textAnswer)c.querySelector('#capital-answer')?.focus({preventScroll:true});else if(q.numeric)c.querySelector('#numeric-answer')?.focus({preventScroll:true});else c.querySelector('#question').focus({preventScroll:true});
}
function card(code,click,disabled=false){const item=CARDS.find(x=>x.code===code),classes='memory-card'+(item.red?' red':'');return click?btn(item.label,click,{class:classes,'data-card':code,disabled}):h('span',{class:classes},item.label)}
function patternGrid(items,click=null){
 return h('div',{class:'memory-grid',role:'group','aria-label':'5 by 5 pattern grid'},Array.from({length:25},(_,i)=>click?btn(items.includes(i)?'●':'',e=>click(i,e.currentTarget),{class:'cell'+(items.includes(i)?' on':''),'aria-label':`Row ${Math.floor(i/5)+1}, column ${i%5+1}`,'aria-pressed':String(items.includes(i))}):h('div',{class:'cell'+(items.includes(i)?' on':'')},items.includes(i)?'●':'')))
}
function memoryDisplay(challenge){
 if(session.variant==='Visual patterns')return patternGrid(challenge.items);
 if(session.variant==='Playing cards')return h('div',{class:'memory-seq'},challenge.items.map(c=>card(c)));
 if(session.variant==='Names & faces')return h('div',{class:'face-tray'},challenge.items.map((name,i)=>h('div',{class:'face'},h('img',{src:`assets/face-${challenge.portraits[i]}.png`,alt:'Fictional portrait',width:64,height:64}),name)));
 return h('div',{class:'memory-seq'},challenge.items.map(x=>h('span',{class:'memory-digit'},x)));
}
function startMemory(){
 const s=session,c=content();clear(c);
 const ch=memoryChallenge(s.variant,s.rng,s.level,s.mode==='daily'?null:s.memoryConfig?.variant===s.variant?s.memoryConfig:null);s.challenge=ch;s.entered=[];
 hud('Memorise','Study phase');
 c.append(par('Look at the sequence. Once hidden, reproduce it from memory.','session-instruction'));
 const begin=btn('Begin memorising',()=>{
  clear(c);const t=performance.now();
  hud('Memorise',`${ch.seconds}s`);
  let status=c.querySelector('.hud span:last-child');
  c.append(memoryDisplay(ch),par('Recall as soon as you are ready, or the timer will hide the sequence.','session-instruction'),h('div',{class:'session-actions'},btn('Recall now',()=>memoryRecall(),{class:'join',style:'width:auto'})));
  s.memTimer=repeat(()=>{const remaining=Math.max(0,Math.ceil(ch.seconds-(performance.now()-t)/1000));status.textContent=remaining+'s';if(!remaining)memoryRecall()},100)
 },{class:'join'});
 c.append(h('div',{class:'score-board'},h('div',{class:'score-big'},ch.items.length+' items'),par(`${ch.seconds} seconds of study time.`),begin));
}
function memoryComparison(s){
 const ch=s.challenge;
 if(s.variant==='Visual patterns'){
  const missed=ch.items.filter(x=>!s.entered.includes(x)),extra=s.entered.filter(x=>!ch.items.includes(x)),tile=x=>`row ${Math.floor(x/5)+1}, column ${x%5+1}`;
  if(!missed.length&&!extra.length)return null;
  return h('div',{class:'training-note'},h('h3',{},'Pattern correction'),par(missed.length?'Missed: '+missed.map(tile).join(' · '):'No missing tiles.'),par(extra.length?'Extra: '+extra.map(tile).join(' · '):'No extra tiles.'))
 }
 const bad=ch.items.map((expected,index)=>({expected,index,entered:s.entered[index]})).filter(x=>x.expected!==x.entered);
 if(!bad.length)return null;
 const label=x=>x===undefined?'Not recalled':s.variant==='Playing cards'?CARDS.find(c=>c.code===x).label:x;
 return h('details',{class:'memory-correction'},h('summary',{},`Review ${bad.length} incorrect or missing ${s.variant==='Names & faces'?'pairings':'positions'}`),bad.map(x=>h('div',{class:'memory-correction-row'},s.variant==='Names & faces'?h('img',{src:`assets/face-${ch.portraits[x.index]}.png`,alt:'Fictional portrait',width:48,height:48}):h('strong',{},'Position '+(x.index+1)),h('span',{},'Expected: '+label(x.expected)),h('span',{},'Recalled: '+label(x.entered)))));
}
function memoryRecall(){
 const s=session;if(!s||s.finished||s.recalling)return;s.recalling=true;stopTimer(s.memTimer);
 const c=content();clear(c);const ch=s.challenge;
 hud('Recall',`${ch.items.length} items`);
 const done=()=>{if(s.finished)return;const score=memoryScore(ch.items,s.entered,s.variant==='Visual patterns');
  const expected=s.variant==='Visual patterns'?patternGrid(ch.items):s.variant==='Playing cards'?h('div',{class:'memory-seq'},ch.items.map(x=>card(x))):h('div',{class:'result-answer'},ch.items.join(' '));
  result({value:score.value,metric:'accuracy',detail:`${score.correct} / ${score.total} positions or tiles correct${score.exact?' · Exact recall':''}`,extra:h('div',{},h('h3',{},'Original sequence'),expected,h('h3',{},'Your recall'),h('div',{class:'result-answer'},s.variant==='Visual patterns'?s.entered.map(x=>x+1).join(', '):s.entered.map(x=>s.variant==='Playing cards'?CARDS.find(c=>c.code===x).label:x).join(' ')||'No items recalled'),par(score.exact?'Exact recall. Try a fresh sequence after a break.':`Compare each position. ${Math.max(0,ch.items.length-s.entered.length)} missing items; next attempt uses a new sequence.`),memoryComparison(s)),note:`${ch.items.length} items · ${ch.seconds} seconds study. Partial recall counts correct positions/tiles. Local practice is not formal memory-sport achievement evidence.`});
 };
 if(s.variant==='Digits'){
  c.append(par('Enter the digits in their original order, without spaces.','session-instruction'));
  const inp=h('input',{class:'digit-entry',type:'text',inputmode:'numeric',pattern:'[0-9]*',maxlength:ch.items.length,autocomplete:'off','aria-label':'Remembered digits',id:'digits',onInput:e=>{e.target.value=e.target.value.replace(/[^0-9]/g,'');s.entered=Array.from(e.target.value)}});
  c.append(h('form',{onSubmit:e=>{e.preventDefault();done()}},inp,h('div',{class:'session-actions'},h('button',{type:'submit',class:'join',style:'width:auto'},'Check recall'))));inp.focus()
 }else if(s.variant==='Visual patterns'){
  c.append(par(`Select the ${ch.items.length} highlighted tiles you remember.`,'session-instruction'));
  c.append(patternGrid(s.entered,(i,b)=>{if(s.entered.includes(i))s.entered=s.entered.filter(x=>x!==i);else if(s.entered.length<ch.items.length)s.entered.push(i);b.classList.toggle('on',s.entered.includes(i));b.textContent=s.entered.includes(i)?'●':'';b.setAttribute('aria-pressed',String(s.entered.includes(i)))}),h('div',{class:'session-actions'},btn('Check pattern',done,{class:'join',style:'width:auto'})))
 }else if(s.variant==='Playing cards'||s.variant==='Sequence recall'){
  c.append(par('Recreate the sequence in order. Undo is available.','session-instruction'));
  const out=h('div',{class:'memory-seq','aria-live':'polite'});c.append(out);
  const selection=h('div',{class:s.variant==='Playing cards'?'card-picker':'arrow-entry'});
  const update=()=>{
   clear(out);out.append(s.entered.length?s.entered.map(x=>s.variant==='Playing cards'?card(x):h('span',{class:'memory-digit'},x)):h('span',{class:'uc-muted'},'No items selected'));
   selection.querySelectorAll('button').forEach(b=>b.disabled=s.entered.length>=ch.items.length||(s.variant==='Playing cards'&&s.entered.includes(b.dataset.card)))
  };
  const add=x=>{if(s.entered.length<ch.items.length){s.entered.push(x);update()}};
  if(s.variant==='Playing cards')selection.append(...CARDS.map(x=>card(x.code,()=>add(x.code))));else selection.append(...ARROWS.map(x=>btn(x,()=>add(x),{'aria-label':'Arrow '+x})));
  c.append(selection,h('div',{class:'session-actions'},btn('Undo',()=>{s.entered.pop();update()}),btn('Check sequence',done,{class:'join',style:'width:auto'})));update()
 }else{
  c.append(par('Choose the name paired with each fictional portrait.','session-instruction'));
  let index=0;const facearea=h('div',{});c.append(facearea);const order=shuffle(s.rng,ch.items.map((_,i)=>i));
  const display=()=>{clear(facearea);if(index===order.length){done();return}const position=order[index];facearea.append(h('img',{class:'face-single',src:`assets/face-${ch.portraits[position]}.png`,alt:'Fictional pixel portrait'}),par(`${index+1} of ${order.length}`,'session-instruction'),
   h('div',{class:'choices'},shuffle(s.rng,FACES).map(name=>btn(name,()=>{s.entered[position]=name;index++;display()},{class:'answer'}))));};
  display()
 }
}
function startReflex(){
 const s=session,c=content();clear(c);
 if(s.variant==='Reaction time')return reactionGame();
 return targetGame();
}
function reactionGame(){
 const s=session,c=content();clear(c);let phase='idle',samples=[],falseStarts=0,waitId,signalStart=0;
 const total=5;
 hud('Reaction test','0 / '+total);
 const progress=c.querySelector('.hud span:last-child');
 const target=btn('Start trial',()=>advance(),{class:'reaction-target idle','aria-describedby':'reaction-guidance reaction-limitations'});
 const status=par('A green signal will appear after an unpredictable delay. Click only when you see “Go!”.','session-instruction');status.id='reaction-guidance';status.setAttribute('role','status');
 const limits=par('Device display refresh, browser timing precision, input hardware and touch latency affect results. This is a visual task; screen-reader or auditory timing is not comparable. Use the same device and conditions, not as a medical or certified test.','map-note');limits.id='reaction-limitations';c.append(target,status,limits);
 const advance=()=>{
  if(phase==='idle'){
   phase='waiting';target.className='reaction-target';target.textContent='Wait…';status.textContent='Do not click until the green signal.';
   waitId=later(()=>{if(phase!=='waiting')return;phase='ready';target.className='reaction-target ready';target.textContent='GO!';signalStart=performance.now();status.textContent='Green signal: click now.'},randint(Math.random,1100,3800));
  }else if(phase==='waiting'){
   stopTimer(waitId);falseStarts++;phase='idle';target.className='reaction-target idle';target.textContent='Too early · Try again';status.textContent='False start. This attempt is not included in reaction time.';
  }else if(phase==='ready'){
   const elapsed=performance.now()-signalStart;samples.push(elapsed);progress.textContent=samples.length+' / '+total;
   if(samples.length===total){
    const value=Math.round(median(samples));
    result({value,metric:'ms',detail:`Median of five trials · ${falseStarts} false start${falseStarts===1?'':'s'}`,eligible:falseStarts===0,extra:h('div',{class:'result-answer'},'Trials: '+samples.map(v=>Math.round(v)+' ms').join(' · ')),note:'Only sessions without false starts qualify for local bests. Browser measured latency includes device effects.'});return
   }
   phase='idle';target.className='reaction-target idle';target.textContent=Math.round(elapsed)+' ms · Next trial';status.textContent='Click to begin the next trial.'
  }
 };
}
function targetGame(){
 const s=session,c=content();clear(c);
 const coordination=s.variant==='Coordination',tracking=s.variant==='Visual tracking',limit=tracking?15:12;
 let attempts=0,hits=0,target=-1,previous=-1,timer,ended=false,roundStart=0;
 hud(s.variant,'0 / '+limit);const stat=c.querySelector('.hud span:last-child');
 c.append(par(coordination?'Alternate between left and right targets. Tap only the highlighted tile.':tracking?'Find the moving tile before it changes position. One attempt per target.':'Hit the highlighted tile. Each tap counts as an attempt.','session-instruction'));
 const board=h('div',{class:'reflex-board',role:'group','aria-label':'Target practice board',style:coordination?'grid-template-columns:repeat(2,1fr)':''});
 const cells=Array.from({length:coordination?2:16},(_,i)=>btn('',()=>hit(i),{'aria-label':coordination?(i===0?'Left target':'Right target'):`Target tile ${i+1}`}));
 board.append(...cells);c.append(board);
 const begin=btn('Start challenge',()=>{begin.disabled=true;roundStart=performance.now();next();if(tracking)timer=repeat(()=>{if(ended)return;attempts++;update();if(attempts>=limit)finish();else next()},800)},{class:'join'});
 const status=par('Ready when you are.','session-instruction');c.append(begin,status);
 const update=()=>{stat.textContent=`${attempts} / ${limit} · ${hits} hits`};
 const next=()=>{previous=target;target=coordination?(previous===0?1:0):choose(s.rng,Array.from({length:cells.length},(_,i)=>i).filter(i=>i!==previous));cells.forEach((b,i)=>{b.classList.toggle('target',i===target);b.textContent=i===target?'×':'';b.setAttribute('aria-pressed',String(i===target));b.setAttribute('aria-label',(coordination?(i===0?'Left target':'Right target'):`Target tile ${i+1}`)+(i===target?' × marked target':''))});status.textContent='Find the marked tile.'};
 const finish=()=>{ended=true;stopTimer(timer);const val=Math.round(100*hits/limit);result({value:val,metric:'accuracy',detail:`${hits} / ${limit} target hits · ${((performance.now()-roundStart)/1000).toFixed(1)} seconds`,note:'Input and screen size affect precision; use this as a training metric, not a device-independent rating.'})};
 const hit=i=>{if(target<0||ended||begin.disabled===false)return;if(i===target)hits++;attempts++;update();if(attempts>=limit)finish();else{next();if(tracking){stopTimer(timer);timer=repeat(()=>{if(ended)return;attempts++;update();if(attempts>=limit)finish();else next()},800)}}};
}
function startTyping(){
 const s=session,c=content();clear(c);
 const target=typingTarget(s.variant,s.rng,s.custom);const endurance=s.variant==='Endurance';
 let startTime=null,last='',pasted=false,timer=null,finished=false;
 hud('Type the passage',endurance?'60 seconds':'Finish the passage');
 c.append(par('Timer starts on the first typed character. Correct characters determine WPM; final text determines accuracy.','session-instruction'));
 const passage=h('div',{class:'typing-passage','aria-label':'Passage to copy',role:'region',tabindex:'0'});
 const stats=h('div',{class:'typing-stats',role:'status'},'0 WPM · 0% accuracy');
 const input=h('textarea',{id:'typing-input',class:'typing-input',spellcheck:'false',autocapitalize:'off',autocorrect:'off',autocomplete:'off',maxlength:target.length,placeholder:'Start typing here…','aria-label':'Type the passage',onPaste:e=>{e.preventDefault();pasted=true;status.textContent='Paste is disabled. This session cannot set a personal record.'},onDrop:e=>{e.preventDefault();pasted=true;status.textContent='Drop is disabled. This session cannot set a personal record.'},onInput:e=>change(e)});
 const status=par('','session-instruction');
 const finishBtn=btn('Finish practice',()=>finish(false),{class:'join',style:'width:auto',disabled:true});
 const redraw=()=>{clear(passage);let chars=Array.from(target),entered=Array.from(last);const visible=chars.slice(0,Math.min(chars.length,Math.max(entered.length+250,300)));visible.forEach((ch,i)=>passage.append(h('span',{class:i<entered.length?(entered[i]===ch?'ok':'mistake'):i===entered.length?'current':''},ch)));if(visible.length<chars.length)passage.append(' …');const cursor=passage.querySelector('.current');if(cursor&&cursor.offsetTop+cursor.offsetHeight>passage.scrollTop+passage.clientHeight)passage.scrollTop=cursor.offsetTop-passage.offsetTop-40};
 const seconds=()=>startTime===null?0:(performance.now()-startTime)/1000;
 const tick=()=>{const t=seconds(),score=typingScore(target,last,Math.max(1,t));stats.textContent=`${score.wpm} WPM · ${score.accuracy}% accuracy · ${endurance?Math.max(0,60-Math.floor(t))+'s remaining':t.toFixed(1)+'s'}`;if(endurance&&t>=60)finish(true)};
 const finish=complete=>{if(finished||startTime===null)return;finished=true;stopTimer(timer);const t=endurance?Math.min(60,seconds()):seconds(),score=typingScore(target,last,Math.max(1,t));const eligible=(complete||score.complete)&&!pasted&&s.variant!=='Custom text'&&score.accuracy>=90&&t>=5&&(!endurance||t>=59||score.complete);result({value:score.wpm,metric:'wpm',detail:`${score.accuracy}% final accuracy · ${score.correct} correct characters · ${t.toFixed(1)}s`,eligible,note:s.variant==='Custom text'?'Custom text is not retained or sent. Its practice result is not eligible for a record.':'A local practice record requires at least 90% final accuracy and a complete passage (or full endurance timer). Corrected typos are not counted in the final accuracy figure.'})};
 const change=e=>{if(finished)return;if(e.inputType==='insertFromPaste'||e.inputType==='insertFromDrop')pasted=true;if(startTime===null&&e.target.value){startTime=performance.now();timer=repeat(tick,120);finishBtn.disabled=false}last=e.target.value;redraw();tick();if(Array.from(last).length===Array.from(target).length&&startTime!==null)finish(true)};
 c.append(passage,stats,input,status,h('div',{class:'session-actions'},finishBtn));
 redraw();input.focus()
}
function renderRecords(){
 if(session&&!session.finished&&!confirm('Leave this session to view records? The unfinished result will not be recorded.'))return;
 stopAll();session=null;showPage('records');const page=$('record-page');clear(page);
 const wrap=h('div',{class:'records-wrap uc-panel',style:'padding:16px'});
 page.append(h('div',{class:'session-heading'},h('h2',{id:'record-heading',class:'session-title'},'Personal records'),btn('‹ Server list',returnBrowser)),wrap);
 wrap.append(par('Most recent completed sessions on this browser. Records are separate by game, mode, variant, difficulty and World Explorer dataset edition; no global or verified ranking.','uc-muted'));
 const earRecords=readEarRecords(storage),activeRecords=records.filter(r=>ACTIVE_GAMES.includes(r.id));if(!activeRecords.length&&!earRecords.length){wrap.append(par('No results yet. Play any game to begin.','empty'));return}
 const table=h('table',{class:'records-table'},h('thead',{},h('tr',{},h('th',{},'Game'),h('th',{},'Mode'),h('th',{},'Result'))));
 const body=h('tbody',{},[...activeRecords].reverse().map(r=>h('tr',{},h('td',{},GAMES.find(g=>g.id===r.id)?.name||r.id,h('small',{},r.variant),r.id==='world'?h('small',{},r.contentVersion===WORLD_CAPITAL_RECALL_VERSION?'195-entry capital recall · v1':r.contentVersion===WORLD_DATASET_VERSION?'195-entry edition':(!r.contentVersion||r.contentVersion===LEGACY_WORLD_DATASET_VERSION?'87-entry edition (historical)':'Earlier geography edition')):null),h('td',{},r.mode,h('small',{},(r.dailyDate||r.date.slice(0,10))+' · '+r.level+(r.practiceLength?' · '+r.practiceLength+' items / '+r.practiceSeconds+'s':''))),h('td',{},formatResult(r),h('small',{},r.eligible?'Local record eligible':'Practice only')))));
 if(activeRecords.length){table.append(body);wrap.append(table)}
 if(earRecords.length){wrap.append(h('h3',{},'Ear Lab records'),h('div',{class:'ear-history'},earRecords.slice(0,20).map(r=>h('p',{},h('strong',{},r.correct+'/'+r.count+' correct'), ' · '+r.variant.replaceAll('-',' ')+' · '+r.level+' · '+r.mode+' · '+r.date))))}

}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&session&&!session.finished)session.hidden=true});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(screen==='play')leaveSession();else if(screen==='records')returnBrowser();else if($('browser').classList.contains('lobby-open')){$('browser').classList.remove('lobby-open');$('server-list').querySelector('[aria-pressed=true]')?.focus()}}});
renderBrowser();if(params.get('view')==='records')renderRecords();if(params.has('game')||params.has('variant')||params.has('article')){routeGame();if(requested&&GAMES.some(g=>g.id===requested)&&matchMedia('(max-width:720px)').matches)$('browser').classList.add('lobby-open')}

