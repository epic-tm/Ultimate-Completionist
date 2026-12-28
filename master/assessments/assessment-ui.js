import {PROTOCOLS,PROTOCOL_VERSION,getProtocol} from './protocols.js';
import {createChallenge,validateWorld,validateElements,scoreQuestions,scoreSequence,scoreTyping,scorePatterns,scoreSignedGroups} from './engine.js';
const $=id=>document.getElementById(id);
const body=$('workspaceBody'),announcement=$('announcement');
const requestedProtocol=new URLSearchParams(location.search).get('protocol');let selected=getProtocol(requestedProtocol)||getProtocol('m-arithmetic'),unknownRequest=Boolean(requestedProtocol&&!getProtocol(requestedProtocol));
let attempt=null,ticker=null,typingSeries=[];
const facts={world:[],elements:[]};
let loadingFacts=true;
function h(tag,attrs={},...children){const el=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(v===false||v==null)continue;if(k==='class')el.className=v;else if(k==='text')el.textContent=String(v);else if(k==='on')Object.entries(v).forEach(([event,fn])=>el.addEventListener(event,fn));else if(k==='checked')el.checked=Boolean(v);else if(k==='disabled')el.disabled=Boolean(v);else if(k==='value')el.value=v;else el.setAttribute(k,String(v))}
 for(const c of children.flat(Infinity)){if(c==null||c===false)continue;el.append(c instanceof Node?c:document.createTextNode(String(c)))}return el}
const button=(text,handler,attrs={})=>h('button',{type:'button',on:{click:handler},...attrs},text);
const fmtMs=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const fmtNum=(n,p=1)=>Number.isFinite(n)?Number(n.toFixed(p)).toString():'—';
const announce=text=>{announcement.textContent=text};
function seed(){try{return Array.from(crypto.getRandomValues(new Uint32Array(2)),n=>n.toString(16).padStart(8,'0')).join('')}catch{return 'practice-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8)}}
function stopTicker(){if(ticker!==null)clearInterval(ticker);ticker=null}
function active(){return attempt!==null&&!['result','invalid'].includes(attempt.phase)}
function clearAttempt(){stopTicker();attempt=null;document.body.classList.remove('in-practice')}
function setTimer(){stopTicker();if(active())ticker=setInterval(tick,70)}
function availability(p){
 if(!p.playable)return 'Observer protocol only; no simulated verification player.';
 if(p.starter!==undefined){if(loadingFacts)return 'Checking the integrated country roster…';if(!validateWorld(facts.world))return 'Complete 195-country game roster not present. Flag free-recall practice is disabled rather than generating misleading coverage.'}
 if(p.id==='i-periodic'){if(loadingFacts)return 'Checking the IUPAC factual key…';if(!validateElements(facts.elements))return 'Complete 118-element factual key not present. Periodic recall is unavailable in this checkout.'}
 return '';
}
function linkStrip(p){const l=p.links||{},routes=[['Achievement details','../atlas.html?achievement='+encodeURIComponent(p.domain+'/'+p.id)]];
 if(l.guide)routes.push(['Handbook foundation','../knowledge/index.html?mode=handbook&entry='+encodeURIComponent(l.guide)]);
 for(const article of l.articles||[])routes.push(['Encyclopedia: '+article.split('.').at(-1).replace(/-/g,' '),'../knowledge/index.html?mode=encyclopedia&entry='+encodeURIComponent(article)]);
 if(l.game)routes.push(['Related Minigame','../games/index.html?game='+encodeURIComponent(l.game)]);
 return h('div',{class:'link-strip','aria-label':'Related learning routes'},routes.map(([label,href])=>h('a',{class:'uc-button',href},label)))
}
function renderNav(){
 const list=$('protocolList'),select=$('mobileProtocol');list.replaceChildren();select.replaceChildren();
 const query=String($('protocolFilter').value||'').trim().toLowerCase().split(/\s+/).filter(Boolean);
 const matches=PROTOCOLS.filter(p=>query.every(x=>[p.title,p.category,p.domain,p.id,p.catalogue,p.playable?'practice':'observer'].join(' ').toLowerCase().includes(x)));
 const desktopVisible=new Set([...matches,selected].map(p=>p.id));
 $('protocolMatchCount').textContent=query.length?matches.length+' matching · active protocol retained':PROTOCOLS.length+' protocols';
 const cats=[...new Set(PROTOCOLS.map(p=>p.category))];
 for(const cat of cats){const group=h('optgroup',{label:cat});if(PROTOCOLS.some(p=>p.category===cat&&desktopVisible.has(p.id)))list.append(h('div',{class:'nav-group'},cat));
  for(const p of PROTOCOLS.filter(x=>x.category===cat)){
   const suffix=p.playable?'Practice':'Observer';
   const label=p.title+' · '+suffix+(p.catalogue==='Candidate'?' (proposed)':'');
   group.append(h('option',{value:p.id},label));
   if(!desktopVisible.has(p.id))continue;
   list.append(button('',()=>choose(p.id),{class:'nav-item','data-protocol':p.id,'aria-current':String(p.id===selected.id)}));
   const b=list.lastElementChild;b.append(h('span',{},p.title+(p.catalogue==='Candidate'?' · Proposed':'')),h('small',{},suffix));
  }
  select.append(group)
 }
 select.value=selected.id;select.onchange=()=>choose(select.value);
 $('protocolFilter').oninput=renderNav;
 if(!query.length&&innerWidth>850){const active=list.querySelector('[aria-current=true]');if(active)list.scrollTop=Math.max(0,active.offsetTop-list.offsetTop-8);}
}
function choose(id){
 const p=getProtocol(id);if(!p)return;
 if(active()&&!confirm('End the current public practice attempt? It has not been saved.')){$('mobileProtocol').value=selected.id;return}
 clearAttempt();selected=p;unknownRequest=false;try{const u=new URL(location.href);u.searchParams.set('protocol',p.id);u.searchParams.delete('seed');history.replaceState(null,'',u)}catch{}
 renderNav();renderIntro();
}
function renderHeader(){const p=selected;$('category').textContent=p.category+' · '+p.catalogue;$('protocolTitle').textContent=p.title;$('statusBadge').textContent=p.catalogue==='Candidate'?'Proposed':'Published criteria';$('availability').textContent=availability(p)||(unknownRequest?'Requested protocol is not written yet. Choose an available practice or observer protocol.':'')}
function info(title,text){return h('div',{class:'info-box'},h('h3',{},title),h('p',{},text))}
function references(p){return h('ul',{class:'reference-list'},p.references.map(url=>{let label;try{const u=new URL(url);label=u.hostname+' · '+(u.pathname.split('/').filter(Boolean).at(-1)||'reference').replaceAll('-',' ')}catch{label='Reference'}return h('li',{},h('a',{href:url,target:'_blank',rel:'noopener noreferrer'},label))}))}
function renderIntro(){
 renderHeader();const p=selected,blocked=availability(p);body.replaceChildren();
 const time=p.seconds?fmtMs(p.seconds*1000):p.studySeconds?`Encode ${fmtMs(p.studySeconds*1000)} / Recall ${fmtMs(p.recallSeconds*1000)}`:p.kind==='pattern'?'2 minutes presentation':p.kind==='patterns'?'2 minutes presentation':'Defined by protocol';
 body.append(h('p',{class:'intro-lead'},'Public self-practice only. No verification, rankings or achievement awards.'),
 h('section',{class:'criterion'},h('strong',{},'Achievement criterion'),p.criterion));
 if(p.practiceScope)body.append(h('p',{class:'notice'},p.practiceScope));
 const protocolDetails=h('div',{class:'protocol-details'},h('div',{class:'info-grid'},info('Conditions',p.conditions),info('Scoring',p.scoring)),
 h('details',{class:'conditions'},h('summary',{},'Independent evidence and limitations'),h('p',{},h('strong',{},'Evidence: '),p.evidence),h('p',{},h('strong',{},'Failure: '),p.failure),h('p',{},h('strong',{},'Retry: '),p.retry),h('p',{},h('strong',{},'Limitations: '),p.limitations),h('p',{},h('strong',{},'Accessibility: '),p.safeguards),h('p',{},'Protocol version: '+p.version),references(p)));
 if(p.playable){
  const supplied=new URLSearchParams(location.search).get('seed'),initialSeed=supplied&&supplied.length<=120?supplied:seed();
  const seedInput=h('input',{id:'practiceSeed',name:'seed',value:initialSeed,maxlength:'120',autocomplete:'off',spellcheck:'false',required:'required'});
  const controls=h('form',{id:'startPractice',class:'start-controls',on:{submit:e=>{e.preventDefault();start(seedInput.value.trim(),Number($('practiceYear')?.value||2026))}}},h('label',{for:'practiceSeed'},'Public practice seed',seedInput));
  if(p.range==='year')controls.append(h('label',{for:'practiceYear'},'Declared year',h('input',{id:'practiceYear',type:'number',min:1900,max:2099,step:1,value:2026,required:'required'})));
  controls.append(button('New seed',()=>{seedInput.value=seed()}),h('button',{type:'submit',class:'primary',disabled:Boolean(blocked)},'Start practice'));
  if(!p.practiceScope)body.append(h('p',{class:'notice'},`Timing: ${time}. Attempt unaided except where the protocol explicitly permits a calculator or other tools. Seeded examples are public, not unseen evidence.`));
  body.append(controls);if(p.practiceScope)body.append(h('p',{class:'scope'},'Untimed public seed; no saved score. Use tools only where allowed in the protocol.'))
 }else{
  body.append(h('p',{class:'notice'},'This achievement needs independent supervision or physical apparatus. Read the protocol; this page deliberately does not pretend to verify it.'));
  if(p.alphabet==='digits')body.append(button('Generate public example sequence',()=>{const c=createChallenge(p.id,seed());const x=$('exampleSequence');x.textContent='Public example · seed '+c.seed+' · '+c.sequence.join(' ');x.hidden=false}),h('p',{id:'exampleSequence',class:'notice',hidden:'hidden'}))
 }
 body.append(protocolDetails,linkStrip(p));
 window.scrollTo(0,0)
}
function start(seedText,year){
 if(availability(selected))return;
 try{
  clearAttempt();const c=createChallenge(selected.id,seedText,{...facts,year});document.body.classList.add('in-practice');attempt={challenge:c,index:0,responses:[],phase:'intro',started:performance.now(),invalidReason:null,typed:'',rawAttempts:0,rawCorrect:0};
  if(c.kind==='questions'){attempt.phase='question';attempt.start=performance.now();attempt.deadline=selected.seconds?attempt.start+selected.seconds*1000:null;renderQuestion();setTimer()}
  else if(c.kind==='sequence'){attempt.phase='memorize';attempt.studyStart=performance.now();attempt.deadline=attempt.studyStart+selected.studySeconds*1000;renderMemorize();setTimer()}
  else if(c.kind==='typing'){attempt.phase='typing-ready';renderTyping()}
  else if(c.kind==='paced-sum'){attempt.phase='sum-show';beginSum()}
  else if(c.kind==='patterns'){attempt.phase='pattern-show';attempt.patternIndex=0;attempt.displayStart=performance.now();attempt.displayedIndex=0;attempt.deadline=attempt.displayStart+selected.count*selected.intervalSeconds*1000;renderPatternShow();setTimer()}
  else throw new Error('Unsupported practice mode');
  announce('Public practice started. No achievement will be awarded.')
 }catch(err){clearAttempt();renderIntro();$('availability').textContent=String(err.message||err)}
}
function invalidate(reason){if(!attempt)return;stopTicker();document.body.classList.remove('in-practice');attempt.phase='invalid';attempt.invalidReason=reason;body.replaceChildren(h('section',{class:'invalid'},h('h3',{},'Attempt interrupted'),h('p',{},reason),h('p',{},'This timed or unaided practice is not comparable. No score, claim or record was saved.')),button('Return to protocol',()=>{clearAttempt();renderIntro()},{class:'primary'}),linkStrip(selected));announce('Attempt interrupted. '+reason)}
function exitAttempt(){if(!active()||confirm('End this unsaved practice attempt?')){clearAttempt();renderIntro()}}
function practiceHead(label){
 const remaining=attempt?.deadline==null?null:attempt.deadline-performance.now();
 return h('div',{class:'practice-head'},h('strong',{},label),remaining!==null?h('span',{id:'timer',class:'timer','aria-label':'Time remaining'},fmtMs(remaining)):h('span',{class:'uc-kicker'},'Public practice'),button('Exit',exitAttempt,{class:'exit-attempt','aria-label':'Exit attempt'}))
}
function updateTimer(now){const el=$('timer');if(el&&attempt.deadline!=null)el.textContent=fmtMs(attempt.deadline-now)}
function tick(){
 if(!active())return;const a=attempt,now=performance.now();updateTimer(now);
 if(a.phase==='question'){if(a.deadline!==null&&now>=a.deadline)finishQuestions('Time window ended; unanswered questions were missed.')}
 else if(a.phase==='memorize'){if(now>=a.deadline)beginRecall(selected.studySeconds*1000)}
 else if(a.phase==='recall'){if(now>=a.deadline)finishRecall(selected.recallSeconds*1000)}
 else if(a.phase==='typing'){if(now>=a.deadline)finishTyping(60000)}
 else if(a.phase==='pattern-show'){
  const i=Math.floor((now-a.displayStart)/(selected.intervalSeconds*1000));
  if(i>=selected.count){if(i>selected.count||a.displayedIndex!==selected.count-1){invalidate('Visual presentation timing was interrupted.');return}beginPatternRecall();return}
  if(i>a.displayedIndex){if(i!==a.displayedIndex+1){invalidate('Visual presentation timing skipped a pattern.');return}a.displayedIndex=i;renderPatternShow()}
 }
 else if(a.phase==='sum-show'){
  const i=Math.floor((now-a.displayStart)/(selected.intervalSeconds*1000));
  if(i>=selected.itemsPerRound){if(i>selected.itemsPerRound||a.displayedIndex!==selected.itemsPerRound-1){invalidate('Paced-number presentation timing was interrupted.');return}beginSumAnswer();return}
  if(i>a.displayedIndex){if(i!==a.displayedIndex+1){invalidate('Paced presentation skipped an item.');return}a.displayedIndex=i;renderSumShow()}
 }else if(a.phase==='sum-answer'&&now>=a.deadline)acceptSum('',true)
}
function safeInput(input){input.addEventListener('paste',e=>{e.preventDefault();announce('Pasting is outside this practice protocol.')});input.addEventListener('drop',e=>{e.preventDefault();announce('Dropping text is outside this practice protocol.')});return input}
function answerInput(id,options={}){return safeInput(h('input',{id,name:id,autocomplete:'off',autocapitalize:'off',spellcheck:'false',maxlength:'150',...options}))}
function opticsDiagram(){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.classList.add('diagram');svg.setAttribute('viewBox','0 0 360 160');svg.setAttribute('role','img');svg.setAttribute('aria-label','Unsolved converging-lens geometry: vertical lens at centre, two focal markers on either side, object arrow left of twice the focal length. Draw rays on paper.');
 const el=(name,attrs,text)=>{const x=document.createElementNS(ns,name);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,v);if(text)x.textContent=text;svg.append(x);return x};
 el('line',{x1:14,y1:90,x2:346,y2:90,stroke:'#b9b9b9','stroke-width':1});
 el('path',{d:'M180 14 Q202 90 180 146 Q158 90 180 14',fill:'#749aaa','fill-opacity':'.25',stroke:'#c1d9e3','stroke-width':2});
 for(const [x,txt] of [[60,'2F'],[120,'F'],[240,'F'],[300,'2F']]){el('line',{x1:x,y1:83,x2:x,y2:96,stroke:'#e5ca73','stroke-width':2});el('text',{x:x-6,y:110},txt)}
 el('line',{x1:28,y1:90,x2:28,y2:39,stroke:'#e5ca73','stroke-width':3});el('path',{d:'M22 46L28 35L34 46Z',fill:'#e5ca73'});el('text',{x:14,y:25},'Object');el('text',{x:163,y:13},'Lens');return svg
}
function renderQuestion(){
 const a=attempt,q=a.challenge.questions[a.index];if(!q){finishQuestions();return}
 body.replaceChildren(practiceHead(`Question ${a.index+1} / ${a.challenge.questions.length}`));
 const prompt=h('div',{class:'question-box'},h('p',{class:'question-category'},q.category||selected.category),h('p',{class:'question-prompt'+(q.id.startsWith('product-')?' large-number':'')},q.prompt));
 if(q.flag){const im=h('img',{src:'../games/assets/flags/'+q.flag.toLowerCase()+'.svg',alt:'National flag to identify'});im.onerror=()=>invalidate('A flag image was unavailable. The incomplete artwork cannot support this practice test.');prompt.append(h('div',{class:'flag-wrap'},im))}
 if(q.context)prompt.append(h('details',{class:'case-context',open:'open'},h('summary',{},'Case facts'),h('p',{},q.context)));
 if(q.diagram)prompt.append(opticsDiagram());body.append(prompt);
 const form=h('form',{id:'answerForm',class:'answer-form',on:{submit:e=>{e.preventDefault();if(attempt.deadline!==null&&performance.now()>=attempt.deadline){finishQuestions('Time window ended.');return}
  const value=q.type==='element'?{name:$('elementName').value,symbol:$('elementSymbol').value}:$('answerValue').value;acceptQuestion(value)
 }}});
 if(q.type==='element')form.append(h('div',{class:'dual-answer'},h('label',{for:'elementName'},'Element name',answerInput('elementName')),h('label',{for:'elementSymbol'},'Symbol (case-sensitive)',answerInput('elementSymbol',{maxlength:3}))));
 else if(q.type==='manual')form.append(h('label',{for:'answerValue'},'Written answer / notes on paper diagram (not auto-graded)',safeInput(h('textarea',{id:'answerValue',rows:4,maxlength:1000,placeholder:'Describe your reasoning or record that you completed the diagram on paper.'}))));
 else{const label=q.type==='integer'?'Exact integer answer':q.type==='number'?`Exact value or decimal to ${q.precision} places${q.unit?' ('+q.unit+')':''}`:q.type==='flag'?'Country name':q.type==='weekday'?'Weekday':q.type==='morse'?'Dot/dash code (. and - only)':q.type==='letter'?'One letter or digit':q.type==='token'?'Exact uppercase text':'Your answer';
 form.append(h('label',{for:'answerValue'},label,answerInput('answerValue',{inputmode:q.type==='integer'?'numeric':q.type==='number'?'decimal':'text'})))}
 if(q.type==='morse'){
  const input=form.querySelector('#answerValue');input.maxLength=8;
  const change=symbol=>{if(symbol==='delete')input.value=input.value.slice(0,-1);else if(input.value.length<8)input.value+=symbol;announce(input.value?'Entered '+Array.from(input.value,c=>c==='.'?'dot':c==='-'?'dash':c).join(' '):'Symbol cleared')};
  form.append(h('div',{class:'morse-keypad','aria-label':'Morse entry controls'},button('· Dot',()=>change('.'),{'aria-label':'Append dot'}),button('– Dash',()=>change('-'),{'aria-label':'Append dash'}),button('⌫ Delete',()=>change('delete'),{'aria-label':'Delete last mark'})));
 }
 form.append(h('div',{class:'form-actions'},h('button',{class:'primary',type:'submit'},'Submit answer'),button('Skip',()=>acceptQuestion(q.type==='element'?{name:'',symbol:''}:''))));
 body.append(form,h('p',{class:'scope'},'One pass. No hints or marks are shown until all items are submitted.'));
 if(q.type!=='morse'||innerWidth>850)($('answerValue')||$('elementName'))?.focus({preventScroll:true})
}
function acceptQuestion(value){if(attempt.phase!=='question')return;if(attempt.deadline!==null&&performance.now()>=attempt.deadline){finishQuestions('Time window ended.');return}attempt.responses.push(value);attempt.index++;if(attempt.index===attempt.challenge.questions.length)finishQuestions();else renderQuestion()}
function resultBase(title,notice,metrics=[]){
 stopTicker();attempt.phase='result';document.body.classList.remove('in-practice');body.replaceChildren(h('section',{class:'result-top'},h('h3',{},title),h('p',{},notice),h('p',{},'Public practice • not independently verified • no award, profile update or score upload.')),h('div',{class:'result-metrics'},metrics.map(([label,value])=>h('div',{class:'result-metric'},label,h('strong',{},value)))),h('p',{class:'scope'},'Protocol '+attempt.challenge.version+' · public seed '+attempt.challenge.seed+(attempt.challenge.dataKey?' · '+attempt.challenge.dataKey:'')));
}
function resultEnd(){body.append(h('div',{class:'link-strip'},button('Try a new seed',()=>{clearAttempt();const u=new URL(location.href);u.searchParams.delete('seed');history.replaceState(null,'',u);renderIntro()},{class:'primary'}),button('Read protocol',()=>{clearAttempt();renderIntro()})),linkStrip(selected));announce('Practice result ready. No achievement award.');if(innerWidth>850)window.scrollTo(0,0);else body.closest('.workspace')?.scrollIntoView({block:'start',behavior:'auto'})}
function finishQuestions(reason=''){
 if(attempt.phase!=='question')return;const a=attempt,p=selected,elapsed=p.seconds?Math.min(performance.now()-a.start,p.seconds*1000):performance.now()-a.start;
 const s=scoreQuestions(a.challenge,a.responses,{elapsedMs:elapsed}),manual=s.review;
 const title=s.numericDiagnostic===true?'Practice target met':s.numericDiagnostic===false?'Practice complete':'Paper practice complete';
 const extra=p.practiceScope?' '+p.practiceScope+' No automatic mastery or award.':p.id==='i-probability'?' Numeric answers alone cannot establish independent reasoning.':p.id==='i-optics'?' Manual diagram and applications still need an assessor.':p.id==='i-titration'?' This paper exercise cannot demonstrate supervised laboratory competence.':p.starter!==undefined?' Standardized flag artwork requires formal key approval.':'';
 resultBase(title,(reason?reason+' ':'')+'Review the marked answers and the conditions before trying fresh items.'+extra,[['Correct objective answers',s.correct+' / '+a.challenge.questions.filter(q=>q.type!=='manual').length],['Pending review',String(manual)],['Time',fmtMs(elapsed)]]);
 const list=h('div',{class:'review-list','aria-label':'Answer review'});
 a.challenge.questions.forEach((q,i)=>{
  const r=s.results[i],raw=a.responses[i],given=typeof raw==='object'?(raw?.name||'')+' / '+(raw?.symbol||''):String(raw??'');
  const expected=q.type==='manual'?'Independent assessment required':q.type==='number'?fmtNum(q.answer,q.precision)+(q.unit?' '+q.unit:''):String(q.answer);
  const title='Q'+(i+1)+' · '+(r.status==='correct'?'Correct':r.status==='review'?'Review required':'Missed');
  const details=h('details',{class:'review-row '+r.status},h('summary',{},title),...(q.context?[h('p',{class:'case-context'},q.context)]:[]),h('p',{},q.prompt),h('p',{},'Submitted: '+(given.trim()||'—')),h('p',{class:'answer-key'},'Expected: '+expected),h('p',{},q.solution));
  if(q.flag)details.append(h('img',{src:'../games/assets/flags/'+q.flag.toLowerCase()+'.svg',alt:'Flag from this question',width:120}));
  list.append(details)
 });
 body.append(h('details',{class:'conditions'},h('summary',{},'Review all '+s.total+' answers'),list));resultEnd()
}
function renderMemorize(){
 const a=attempt,p=selected,grid=h('div',{class:'sequence-display'+(p.alphabet==='cards'?' cards':'')});
 for(const x of a.challenge.sequence){
  if(p.alphabet==='cards'){const suit=x.at(-1),symbol={S:'♠',H:'♥',D:'♦',C:'♣'}[suit];grid.append(h('div',{class:'sequence-token card'+(['H','D'].includes(suit)?' red':''),'aria-label':x},h('span',{},x.slice(0,-1)+symbol),h('small',{},x)))}
  else grid.append(h('div',{class:'sequence-token'},x))
 }
 body.replaceChildren(practiceHead('Encode · remember in exact order'),h('p',{class:'notice'},'Study the displayed sequence. No notes, copying or screenshots. When ready, hide it and start recall.'),grid,button('Hide sequence · begin recall',()=>beginRecall(Math.min(performance.now()-a.studyStart,p.studySeconds*1000)),{class:'primary'}))
}
function beginRecall(studyMs){if(attempt.phase!=='memorize')return;attempt.studyMs=studyMs;attempt.phase='recall';attempt.recallStart=performance.now();attempt.deadline=attempt.recallStart+selected.recallSeconds*1000;attempt.lastRecallValue='';
 const form=h('form',{class:'answer-form',on:{submit:e=>{e.preventDefault();finishRecall(Math.min(performance.now()-attempt.recallStart,selected.recallSeconds*1000))}}},h('label',{for:'recallValue'},selected.alphabet==='cards'?'Reproduce the full ordered deck (e.g. AS 10D 2C).':'Recall the full sequence. Spaces are optional.',safeInput(h('textarea',{id:'recallValue',rows:7,maxlength:500,autocomplete:'off',autocapitalize:'off',spellcheck:'false'}))),h('button',{class:'primary',type:'submit'},'Finish recall'));
 body.replaceChildren(practiceHead('Recall · sequence hidden'),h('p',{class:'notice'},'No replay. Submit the exact sequence in order before the recall timer ends.'),form);
 const input=$('recallValue');
 input.addEventListener('beforeinput',e=>{if(attempt?.phase==='recall'&&performance.now()>=attempt.deadline){e.preventDefault();finishRecall(selected.recallSeconds*1000)}});
 input.addEventListener('input',()=>{if(attempt?.phase!=='recall')return;if(performance.now()>=attempt.deadline){input.value=attempt.lastRecallValue;finishRecall(selected.recallSeconds*1000)}else attempt.lastRecallValue=input.value});
 input.focus({preventScroll:true});setTimer()
}
function finishRecall(recallMs){if(attempt.phase!=='recall')return;const a=attempt,raw=a.lastRecallValue||'',s=scoreSequence(a.challenge,raw,{studyMs:a.studyMs,recallMs});
 const title=s.numericDiagnostic?'Practice target met':'Practice complete';
 const note=(s.studyOk&&s.recallOk?'Timing window matched.':'Encoding or recall timing did not meet the stated condition.')+(s.requiredAttempts>1?' The criterion requires two separate independently proctored attempts.':'')+(s.exact?' Exact sequence matched.':' Review the position errors and use a new seed rather than memorising this source.');
 resultBase(title,note,[['Positions correct',s.correct+' / '+s.total],['Entered items',String(s.submittedLength)],['Encoding time',fmtMs(a.studyMs)],['Recall time',fmtMs(recallMs)]]);
 body.append(h('details',{class:'conditions'},h('summary',{},'Review original and submitted sequence'),h('p',{},'Original: '+a.challenge.sequence.join(' ')),h('p',{},'Submitted: '+(raw||'—')),h('p',{},s.firstError<0?(s.exact?'All positions correct.':'Length mismatch.'):'First different position: '+(s.firstError+1))));resultEnd()
}
function typingWindow(){const a=attempt,t=a.challenge.text,pos=a.typed.length,start=Math.max(0,Math.floor(pos/140)*140-20),end=Math.min(t.length,start+280);return h('div',{class:'typing-window',id:'typingWindow','aria-label':'Text to copy'},h('span',{class:'typing-past'},t.slice(start,pos)),h('span',{class:'typing-current'},t[pos]||' '),h('span',{class:'typing-future'},t.slice(pos+1,end)))}
function typingStats(){const a=attempt,elapsed=a.phase==='typing'?Math.max(1,performance.now()-a.start):0,s=scoreTyping(a.challenge.text,a.typed,{elapsedMs:elapsed,rawAttempts:a.rawAttempts,rawCorrect:a.rawCorrect});
 return h('div',{class:'typing-stats',id:'typingStats'},[['Correct chars',s.correct],['Final accuracy',fmtNum(s.accuracy,1)+'%'],['Current WPM',fmtNum(s.wpm,1)]].map(([label,v])=>h('div',{class:'typing-stat'},label,h('strong',{},v))))}
function updateTyping(){const windowEl=$('typingWindow'),stats=$('typingStats');windowEl?.replaceWith(typingWindow());stats?.replaceWith(typingStats())}
function renderTyping(){
 const a=attempt;const input=h('textarea',{id:'typingValue',rows:4,maxlength:a.challenge.text.length+20,autocomplete:'off',autocorrect:'off',autocapitalize:'off',spellcheck:'false','aria-label':'Type the displayed passage'},a.typed);
 input.addEventListener('paste',e=>{e.preventDefault();announce('Pasting is not allowed in timed typing practice.')});input.addEventListener('drop',e=>{e.preventDefault();announce('Dropping text is not allowed in timed typing practice.')});
 input.addEventListener('beforeinput',e=>{
  if(attempt.phase==='typing'&&performance.now()>=attempt.deadline){e.preventDefault();finishTyping(60000);return}
  if(!['insertText','deleteContentBackward'].includes(e.inputType)||e.isComposing){e.preventDefault();announce('Use direct English text entry and Backspace; no replacement, IME or assisted insertion.');return}
  if(input.selectionStart!==input.value.length||input.selectionEnd!==input.value.length){e.preventDefault();input.setSelectionRange(input.value.length,input.value.length);announce('Append characters or Backspace from the end.');return}
  if(e.inputType==='insertText'){
   const char=e.data;if(typeof char!=='string'||Array.from(char).length!==1||!/[\x20-\x7e]/.test(char)){e.preventDefault();announce('Enter one ordinary text character at a time.');return}
   if(attempt.phase==='typing-ready'){attempt.phase='typing';attempt.start=performance.now();attempt.deadline=attempt.start+60000;const old=body.querySelector('.practice-head');old?.replaceWith(practiceHead('Typing · continuous 60 seconds'));setTimer()}
   a.rawAttempts++;if(char===a.challenge.text[input.value.length])a.rawCorrect++;
  }
 });
 input.addEventListener('input',()=>{if(attempt.phase!=='typing'){input.value=a.typed;return}a.typed=input.value;updateTyping()});
 body.replaceChildren(practiceHead('Typing · begins on first character'),h('p',{class:'notice'},'Copy the text exactly. Timer starts on first accepted character. Backspace is allowed; paste, drop and replacement are blocked. Mobile autocorrection cannot be certified.'),typingWindow(),h('div',{class:'typing-fields'},h('label',{for:'typingValue'},'Type the displayed text'),input),typingStats(),button('Finish early (diagnostic only)',()=>{if(attempt.phase==='typing')finishTyping(Math.min(performance.now()-a.start,60000));else exitAttempt()}));
 input.focus({preventScroll:true})
}
function finishTyping(elapsedMs){if(attempt.phase!=='typing')return;const a=attempt,s=scoreTyping(a.challenge.text,a.typed,{elapsedMs,rawAttempts:a.rawAttempts,rawCorrect:a.rawCorrect});
 const old=typingSeries.findIndex(x=>x.seed===a.challenge.seed);if(old<0)typingSeries.push({seed:a.challenge.seed,meets:s.numericDiagnostic});else typingSeries[old]={seed:a.challenge.seed,meets:s.numericDiagnostic};typingSeries=typingSeries.slice(-3);
 const meets=typingSeries.filter(x=>x.meets).length;
 resultBase(s.numericDiagnostic?'Practice target met for one passage':'Typing practice complete',(s.full?'Full 60-second run.':'Early finish; not comparable to the 60-second criterion.')+' Distinct local practice passages meeting target: '+meets+' / 3. Three independently observed fresh tests are required; these in-memory scores are not evidence.',[['Correct WPM',fmtNum(s.wpm,1)],['Final accuracy',fmtNum(s.accuracy,2)+'%'],['Insertion accuracy',s.rawAccuracy===null?'—':fmtNum(s.rawAccuracy,2)+'%'],['Time',fmtMs(elapsedMs)]]);
 body.append(h('p',{class:'notice'},'Correct-position WPM counts five characters per standard word at the elapsed time. Final alignment and uncorrected insertion accuracy are reported separately; use frozen supervised scoring for claims.'));resultEnd()
}
function patternGrid(cells,recall=false){return h('div',{class:'pattern-grid',role:recall?'group':'img','aria-label':recall?'Reconstruct the five by five grid':'Five by five visual pattern to memorise'},cells.map((v,i)=>recall?button('',e=>{const b=e.currentTarget,pressed=b.getAttribute('aria-pressed')==='true';b.setAttribute('aria-pressed',String(!pressed));attempt.currentCells[i]=Number(!pressed)},{class:'pattern-cell recall','aria-pressed':String(Boolean(v)),'aria-label':'Row '+(Math.floor(i/5)+1)+', column '+(i%5+1)}):h('div',{class:'pattern-cell'+(v?' filled':''),'aria-hidden':'true'})))}
function renderPatternShow(){const a=attempt,i=a.displayedIndex;body.replaceChildren(practiceHead('Memorise pattern '+(i+1)+' / 12'),h('p',{class:'notice'},'Each pattern is shown once for ten seconds. Remember both the cell positions and the order.'),patternGrid(a.challenge.patterns[i]));announce('Pattern '+(i+1)+' of 12')}
function beginPatternRecall(){attempt.phase='pattern-recall';attempt.index=0;attempt.deadline=null;stopTicker();renderPatternRecall()}
function renderPatternRecall(){const a=attempt;a.currentCells=Array(25).fill(0);body.replaceChildren(practiceHead('Reconstruct pattern '+(a.index+1)+' / 12'),h('p',{class:'notice'},'Toggle the marked cells for this pattern. No feedback until all twelve are submitted.'),patternGrid(a.currentCells,true),button('Submit pattern',()=>{a.responses.push([...a.currentCells]);a.index++;if(a.index===12)finishPatterns();else renderPatternRecall()},{class:'primary'}))}
function finishPatterns(){const s=scorePatterns(attempt.challenge,attempt.responses);resultBase(s.numericDiagnostic?'Practice target met':'Practice complete','Pattern scores require exact 25-cell matches. The proposed criterion still needs a frozen recall-time rule and independent verification.',[['Exact patterns',s.correct+' / '+s.total]]);body.append(h('details',{class:'conditions'},h('summary',{},'Review pattern comparisons'),h('div',{class:'review-list'},attempt.challenge.patterns.map((p,i)=>h('section',{class:'review-row '+(s.rows[i]?'correct':'incorrect')},h('h3',{},'Pattern '+(i+1)+' · '+(s.rows[i]?'Exact':'Different')),h('p',{},'Original'),patternGrid(p),h('p',{},'Your reconstruction'),patternGrid(attempt.responses[i]))))));resultEnd()}
function beginSum(){const a=attempt;a.phase='sum-show';a.displayedIndex=0;a.displayStart=performance.now();a.deadline=a.displayStart+selected.itemsPerRound*selected.intervalSeconds*1000;renderSumShow();setTimer()}
function renderSumShow(){const a=attempt,v=a.challenge.groups[a.index].values[a.displayedIndex];body.replaceChildren(practiceHead(`Round ${a.index+1} / 10 · Item ${a.displayedIndex+1} / 8`),h('p',{class:'notice'},'Keep a running total mentally. Each signed number appears once for three seconds.'),h('p',{class:'big-number'},v>0?'+'+v:String(v)));announce('Number '+(a.displayedIndex+1)+' of 8')}
function beginSumAnswer(){attempt.phase='sum-answer';attempt.deadline=performance.now()+selected.answerSeconds*1000;body.replaceChildren(practiceHead('Round '+(attempt.index+1)+' / 10 · answer'),h('form',{class:'answer-form',on:{submit:e=>{e.preventDefault();acceptSum($('sumAnswer').value)}}},h('label',{for:'sumAnswer'},'Enter final signed integer sum',answerInput('sumAnswer',{inputmode:'text'})),h('button',{class:'primary',type:'submit'},'Submit total')));$('sumAnswer').focus({preventScroll:true});setTimer()}
function acceptSum(value,timedOut=false){if(attempt.phase!=='sum-answer')return;if(!timedOut&&performance.now()>=attempt.deadline)value='';attempt.responses.push(value);attempt.index++;if(attempt.index===10)finishSums();else beginSum()}
function finishSums(){const s=scoreSignedGroups(attempt.challenge,attempt.responses);resultBase(s.numericDiagnostic?'Practice target met':'Practice complete','The proposed running-total criterion is 8/10. This public practice adds a consistent 15-second response window, which is not yet a published requirement.',[['Correct sums',s.correct+' / '+s.total]]);body.append(h('details',{class:'conditions'},h('summary',{},'Review sums'),attempt.challenge.groups.map((g,i)=>h('p',{},`Round ${i+1}: ${g.values.map(n=>n>0?'+'+n:n).join(' ')} = ${g.answer}; you entered ${attempt.responses[i]||'—'}.`))));resultEnd()}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active())invalidate('The page became hidden during active practice; timing/unaided conditions cannot be compared.')});
const localReview=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
if(!localReview){
 $('protocolTitle').textContent='Review fixture unavailable';$('statusBadge').textContent='Review only';
 body.replaceChildren(h('p',{class:'notice'},'This assessment workbench is a localhost review fixture. It is not a deployed verification service.'));
 $('mobileProtocol').disabled=true;
}else{
 renderNav();renderIntro();
// Only factual local data is imported, not the games UI, account or sync code.
Promise.allSettled([import('../games/world-data.js'),import('../games/extra-data.js')]).then(([w,e])=>{
 if(w.status==='fulfilled')facts.world=w.value.WORLD||[];
 if(e.status==='fulfilled')facts.elements=e.value.ELEMENTS||[];
 loadingFacts=false;if(!attempt&&(selected.starter!==undefined||selected.id==='i-periodic'))renderIntro()
});
}
