(() => {
 'use strict';
 const C=window.UCAcademicContent,E=window.UCLearning,X=window.UCAcademicExams,P=window.UCAcademicPractice, $=id=>document.getElementById(id);
 const ids=C.lessons.map(l=>l.id),byId=new Map(C.lessons.map(l=>[l.id,l])),byPack=new Map(P.sets.filter(p=>p.topicIds.some(id=>byId.get(id)?.subject===p.subject)).map(p=>[p.id,p]));
 let storage;try{storage=localStorage;}catch{storage={getItem(){return null},setItem(){throw Error('Storage unavailable')}}}let state=E.read(storage,ids),search='',view='lesson',stage='learn',path='problem',feedback=null,revealed=false,hint=false,submitted=false,mixed=false,browse=false,examFilter='all';
 const query=new URLSearchParams(location.search);
 let practice=null;
 let audioContext=null,toneRound=null,toneScore=0,toneTotal=0,toneBusy=false;
 const toneOptions=[[0,'Unison'],[3,'Minor third'],[4,'Major third'],[7,'Perfect fifth'],[12,'Octave']];
 let lesson=byId.get(query.get('topic'))||byId.get(state.selected)||byId.get('lc2028:physics:acceleration')||C.lessons[0],sub=lesson.subject;
 const stages=[['diagnose','Diagnose'],['learn','Learn'],['guided','Practise'],['independent','Correct'],['transfer','Verify'],['retention','Retain']];
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 // Preserve every authored character while offering a line break at mathematical
 // operators (rather than inside a decimal) in compact practice feedback.
 const practiceText=s=>esc(s).replace(/([=×÷⇌→+])/g,'<wbr>$1').replace(/([0-9])\/(?=[0-9(])/g,'$1<wbr>/');
 function link(url,label,external=true){return '<a href="'+esc(url)+'"'+(external?' target="_blank" rel="noopener noreferrer"':'')+'>'+esc(label)+'</a>'}
 function taskFocus(id){pulse(id);$(id)?.scrollIntoView({block:'start'});}
 function pulse(id){const el=$(id);if(el){el.setAttribute('tabindex','-1');el.focus({preventScroll:true});}}
 const current=()=>E.status(state.topics[lesson.id]);
 const subjectLessons=()=>C.lessons.filter(l=>l.subject===sub);
 const topicGroups=()=>Object.keys(C.subjects[sub].map).map(strand=>({strand,lessons:subjectLessons().filter(l=>l.strand===strand)})).filter(g=>g.lessons.length);
 function groupedTopics(){return topicGroups().map(g=>'<div class="ac-topic-group"><span class="ac-group-label">'+esc(g.strand)+'</span>'+g.lessons.map(l=>topicButton(l,true)).join('')+'</div>').join('')}
 function groupedOptions(){return topicGroups().map(g=>'<optgroup label="'+esc(g.strand)+'">'+g.lessons.map(l=>'<option value="'+esc(l.id)+'"'+(l.id===lesson.id?' selected':'')+'>'+esc(l.title)+'</option>').join('')+'</optgroup>').join('')}

 function save(){state.selected=lesson.id;try{storage.setItem(E.key,JSON.stringify(state));$('ac-saved').textContent='Saved on this browser • local only.';}catch{$('ac-saved').textContent='Storage unavailable • session only.';}}
 function url(mode='replace'){
  const u=new URL(location.href);
  if(view==='practice'&&practice){u.searchParams.delete('topic');u.searchParams.set('practice',practice.pack.id);}
  else{u.searchParams.delete('practice');u.searchParams.set('topic',lesson.id);}
  history[mode==='push'?'pushState':'replaceState']({acView:view},'',u);
 }
 function startPractice(id,focus=false,route=true){
  const pack=byPack.get(id);if(!pack)return false;
  const wasPractice=view==='practice';
  if(route&&!wasPractice)url();
  const linked=pack.topicIds.includes(lesson.id)&&lesson.subject===pack.subject?lesson:pack.topicIds.map(id=>byId.get(id)).find(l=>l?.subject===pack.subject);
  if(!linked)return false;
  lesson=linked;sub=linked.subject;stage='learn';examFilter='all';mixed=false;resetAnswer();
  practice={pack,index:0,revealed:false,results:[]};view='practice';
  if(route)url(wasPractice?'replace':'push');
  render();if(focus)taskFocus('ac-practice-title');return true;
 }
 function leavePractice(nextView){
  const wasPractice=view==='practice';practice=null;view=nextView;resetAnswer();if(wasPractice)url();
 }
 function restoreRoute(){
  const q=new URLSearchParams(location.search);
  if(byPack.has(q.get('practice'))){startPractice(q.get('practice'),false,false);url();return;}
  practice=null;lesson=byId.get(q.get('topic'))||byId.get(state.selected)||byId.get('lc2028:physics:acceleration')||C.lessons[0];sub=lesson.subject;stage='learn';mixed=false;examFilter='all';resetAnswer();
  const prev=history.state?.acView;
  view=['lesson','exams','map','progress','methods','revision'].includes(prev)?prev:'lesson';
  url();render();
 }
 function resetAnswer(){feedback=null;revealed=false;hint=false;submitted=false;}
 function stageTo(s,focus=true){if(view==='practice')leavePractice('lesson');stage=s;view='lesson';mixed=false;resetAnswer();render();if(focus){pulse('ac-stage-title');}}
 function select(id,s='learn',focus=false){const l=byId.get(id);if(!l)return;practice=null;lesson=l;sub=l.subject;view='lesson';stage=s;mixed=false;resetAnswer();save();url();render();if(focus)pulse('ac-stage-title');}
 function subjectTo(s){if(!Object.hasOwn(C.subjects,s))return;const l=C.lessons.find(l=>l.subject===s);if(l)select(l.id);else{sub=s;view='map';render()}}
 function dueLessons(){return C.lessons.filter(l=>E.status(state.topics[l.id]).ready&&!E.status(state.topics[l.id]).retained);}
 const fmtDate=t=>new Intl.DateTimeFormat('en-IE',{dateStyle:'medium',timeStyle:'short'}).format(new Date(t));
 function nav(){
  $('ac-count').textContent=C.lessons.length;
  $('ac-subjects').innerHTML=Object.entries(C.subjects).map(([id,s])=>'<div><button class="ac-subject" type="button" data-subject="'+id+'" aria-pressed="'+(sub===id)+'"><img class="uc-pixel" src="assets/'+id+'.png" alt=""><span>'+esc(s.name)+'</span><small>'+s.level+'</small></button>'+(id===sub?'<div class="ac-topic-list">'+groupedTopics()+'</div>':'')+'</div>').join('');
  $('ac-mobile-sub').innerHTML=Object.entries(C.subjects).map(([id,s])=>'<option value="'+id+'"'+(id===sub?' selected':'')+'>'+esc(s.name+' '+s.level)+'</option>').join('');
  $('ac-subjects').classList.toggle('ac-browse-open',browse);$('ac-browse').setAttribute('aria-expanded',String(browse));
  $('ac-mobile-topic').innerHTML=groupedOptions();
  const activeList=$('ac-subjects').querySelector('.ac-topic-list'),activeTopic=activeList?.querySelector('[aria-current=true]');if(activeTopic)activeList.scrollTop=Math.max(0,activeTopic.getBoundingClientRect().top-activeList.getBoundingClientRect().top-2);
  $('ac-due-count').textContent='('+dueLessons().length+')';
  $('ac-views').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view||(b.dataset.view==='exams'&&view==='practice'))));
  const found=search?C.lessons.filter(l=>(l.title+' '+l.strand+' '+C.subjects[l.subject].name+' '+l.goal+' '+(l.curriculumAlignment?.section||'')).toLowerCase().includes(search)):[];
  $('ac-search-status').textContent=search?found.length+' matching lessons':'';
  $('ac-search-results').hidden=!search;
  $('ac-search-results').innerHTML=found.map(l=>'<button class="ac-search-result" data-topic="'+esc(l.id)+'">'+esc(l.title)+'<small>'+esc(C.subjects[l.subject].name)+'</small></button>').join('');
  $('ac-subjects').hidden=!!search;
 }
 function topicButton(l,small=false){const st=E.status(state.topics[l.id]);return '<button class="ac-topic" data-topic="'+esc(l.id)+'" aria-current="'+(l.id===lesson.id?'true':'false')+'"><span>'+esc(l.title)+'</span>'+(st.retained?'<span class="ac-status" title="Retained in practice">✓</span>':st.verified?'<span class="ac-status" title="Practice checks passed">V</span>':'')+'</button>'}
 function pageHeader(heading,extra=''){
  const s=C.subjects[sub];return '<p class="ac-breadcrumb">'+esc(s.name)+' • '+s.level+' • '+esc(s.version)+'</p><div class="ac-lesson-head"><div><h2>'+esc(heading)+'</h2>'+extra+'</div></div>';
 }
 function sources(s){
  const items=[link(s.source,'NCCA official subject page'),link(s.spec,'Applicable curriculum / syllabus'),s.prescribed?link(s.prescribed,'Prescribed material for June 2028'):null,s.aac?link(s.aac,'Official investigation guidelines'):null,s.aac?link('https://www.examinations.ie/scr/?l=en&sc=scr','SEC Senior Cycle Redevelopment • sample papers and briefs'):null,s.aac?link('https://prelive.oireachtas.ie/en/debates/question/2026-10-06/213/','Official statement on sample papers and marking schemes'):null,link(C.examArchive,'SEC Exam Material Archive • official papers & schemes')].filter(Boolean);
  return '<div class="ac-box ac-reading"><h3>Official references</h3><ul class="ac-source-list">'+items.map(x=>'<li>'+x+'</li>').join('')+'</ul><p class="ac-detail">The original drills in this preview are <strong>not SEC questions</strong> or official marking schemes. In the SEC archive choose examination, subject, level and year; compare actual written work against that paper\'s marking scheme. For revised subjects use the new-specification sample papers and guidance. The SEC does not issue official marking schemes for its sample papers; marks available on samples are not a model marking scheme. Old questions may practise shared concepts; they do not establish the 2028 format.</p></div>';
 }
 function crosslinks(){
  const refs=X.records.filter(r=>r.lessonIds.includes(lesson.id));const packs=P.sets.filter(p=>p.topicIds.includes(lesson.id));
  const article=lesson.article?link('../knowledge/index.html?mode=encyclopedia&entry='+encodeURIComponent(lesson.article),'Encyclopedia • related concept',false):'';
  return '<div class="ac-links"><strong>Continue learning</strong>'+article+link('../recall/index.html?topic='+encodeURIComponent(lesson.id),'Recall • '+lesson.recall.length+' linked cards',false)+(refs.length?'<button data-action="lesson-exams">Exam refs • '+refs.length+' linked excerpt'+(refs.length===1?'':'s')+'</button>':'')+(packs.length?'<button data-pack="'+esc(packs[0].id)+'">Original mixed practice • '+esc(packs[0].title)+'</button>':'')+link('../knowledge/index.html?mode=encyclopedia&entry=knowledge.psychology.practice','Encyclopedia • how to practise and transfer',false)+((lesson.subject==='maths')?link('../games/index.html?game=maths','Minigames • Maths Rush',false):'')+'</div>';
 }
 function isDone(s){
  const r=state.topics[lesson.id];
  if(s==='learn')return !!r?.learnedAt;
  if(s==='retention')return current().retained;
  return !!r?.attempts.some(a=>a.kind===s&&a.score===1);
 }
 function stageStrip(){return '<nav class="ac-step-strip" aria-label="Learning cycle">'+stages.map(([id,n],i)=>'<button data-stage="'+id+'" aria-pressed="'+(stage===id)+'" class="'+(stage===id?'current':isDone(id)?'done':'')+'"><small>'+('0'+(i+1))+'</small>'+n+'</button>').join('')+'</nav>'}
 function renderLesson(){
  const status=current(),s=C.subjects[sub];
  let out='<p class="ac-breadcrumb">'+esc(s.name)+' • '+s.level+' • '+esc(lesson.strand)+'</p><div class="ac-lesson-head"><div><h2>'+esc(lesson.title)+'</h2><p>'+esc(lesson.goal)+'</p></div><span class="ac-label-chip">'+esc(status.stage)+'</span></div>'+stageStrip()+'<div class="ac-page">';
  if(stage==='learn'){
   out+='<section class="ac-box ac-reading"><h3 id="ac-stage-title">Key concepts</h3><div class="'+(diagram()?'ac-concept-grid':'')+'"><ul>'+lesson.notes.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'+diagram()+'</div>'+(lesson.pitfall?'<div class="ac-pitfall"><strong>Common mistake</strong><p>'+esc(lesson.pitfall)+'</p></div>':'')+'</section>';
   if(lesson.prerequisites.length)out+='<details class="ac-box ac-prereq"><summary>Prerequisites ('+lesson.prerequisites.length+')</summary>'+lesson.prerequisites.map(id=>topicButton(byId.get(id))).join('')+'</details>';
   out+='<section class="ac-box ac-reading"><h3>Worked example</h3><ol>'+lesson.worked.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol></section>';
   if(lesson.warning)out+='<section class="ac-box ac-reading"><h3>Important</h3><p>'+esc(lesson.warning)+'</p></section>';
   if(lesson.id==='lc2028:music:aural-intervals')out+=tonePanel();
   out+='<section class="ac-box"><h3>Recall from memory</h3>'+lesson.recall.map(c=>'<details class="ac-rec-card"><summary>'+esc(c.front)+'</summary><p>'+esc(c.back)+'</p></details>').join('')+'</section><div class="ac-actions"><button data-action="learned" class="primary">Start guided question ›</button><button data-stage="diagnose">Test yourself first</button></div>';
  } else if(stage==='retention'&&!status.ready){
   out+='<section class="ac-box ac-reading"><h3 id="ac-stage-title">Delayed retention</h3><p>'+ (status.retained?'Delayed practice check passed. Revisit with new questions in future; this is not independently verified mastery.':status.due?'This check unlocks on '+esc(fmtDate(status.due))+'. A delay tests whether you can still solve the task without notes.':'Complete an independent and transfer question unaided with full rubric or numeric success before scheduling a delayed check.') +'</p><p>Use Recall for spaced review; the academic retention checkpoint is a distinct 24-hour minimum practice check, not FSRS and not an official grade.</p></section><div class="ac-actions"><button data-view="revision">Open revision queue</button><button data-stage="independent">Independent question</button></div>';
  } else {
   const q=stage==='diagnose'?{prompt:lesson.recall[0].front,solution:lesson.recall[0].back,grading:'self',rubric:['Explained the concept accurately without notes']}:lesson[stage];
   const promptTitle={diagnose:'Baseline recall',guided:'Guided question',independent:'Independent question • correct & retry',transfer:'Transfer to a different context',retention:'Delayed recall challenge'}[stage];
   out+='<section class="ac-box ac-reading"><h3 id="ac-stage-title">'+promptTitle+'</h3><p class="ac-subhead">'+(stage==='guided'?'Use the hint when you need it.':stage==='diagnose'?'Try without reading the lesson.':'Attempt without looking at the worked example or answer. Repeat questions are practice, not evidence of general proficiency.')+'</p><p class="ac-prompt">'+esc(q.prompt)+'</p><form id="ac-answer" class="ac-answer" autocomplete="off"><label for="ac-entry">'+(q.grading==='numeric'?'Answer (number or fraction; use a decimal point)':'Your response (or think/speak it, then use rubric)')+'</label>'+(q.grading==='numeric'?'<input id="ac-entry" type="text" inputmode="decimal" maxlength="80" placeholder="Enter your answer" required>':'<textarea id="ac-entry" maxlength="2000" placeholder="Write your answer, or type a summary"></textarea>')+'<div class="ac-actions">'+(!submitted&&!revealed?'<button class="primary" type="submit">'+(q.grading==='numeric'?'Check answer':'Reveal answer & self-assess')+'</button>':'')+(stage==='guided'&&!submitted?'<button type="button" data-action="hint">Show hint</button>':'')+'</div></form>'+(hint?'<p class="ac-feedback">'+esc(q.hint)+'</p>':'')+'<div id="ac-result" aria-live="polite"></div></section>';
   if(submitted||revealed)out+='<div class="ac-actions"><button data-action="retry">Try again</button>'+nextBtn()+'</div>';
  }
  const a=lesson.curriculumAlignment;out+=crosslinks()+(a?'<section class="ac-box ac-reading ac-alignment"><h3>Curriculum alignment</h3><div class="ac-meta">'+esc(s.version)+'</div><p>'+esc(a.section)+' • '+esc(a.scope)+'</p>'+link(a.url,a.pdfPage?'Official '+(s.prescribed&&a.url.startsWith(s.prescribed)?'prescribed material':'syllabus')+' PDF · viewer page '+a.pdfPage:'Official curriculum source')+'</section>':'')+sources(s)+'</div>';return out;
 }
 function tonePanel(){
  return '<section class="ac-box ac-reading"><h3>Isolated pitch practice</h3><p>Hear two short pure tones. Set a comfortable low device volume before playing. This optional drill uses synthetic pitches, not repertoire or exam audio; the score lasts only for this session.</p><div class="ac-actions"><button data-action="tone-new" id="ac-tone-new" class="primary"'+(toneBusy?' disabled':'')+'>'+(toneBusy?'Playing…':'Play new pair')+'</button><button data-action="tone-replay" id="ac-tone-replay"'+(!toneRound||toneBusy?' disabled':'')+'>Replay pair</button></div><div class="ac-tone-choices">'+toneOptions.map(([n,label])=>'<button data-tone="'+n+'"'+(!toneRound||toneRound.answered||!toneRound.heard||toneBusy?' disabled':'')+'>'+label+'</button>').join('')+'</div><p id="ac-tone-status" role="status">'+(toneRound?.message||'Listen before choosing an interval.')+' Session: '+toneScore+'/'+toneTotal+'.</p></section>';
 }
 async function playTone(newRound){
  if(toneBusy)return;
  if(!newRound&&!toneRound)return;
  if(newRound)toneRound={base:57+Math.floor(Math.random()*8),interval:toneOptions[Math.floor(Math.random()*toneOptions.length)][0],answered:false,heard:false,message:'Listen to the two tones.'};
  const round=toneRound;
  toneBusy=true;render();
  try{
   const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error('Audio unavailable');
   audioContext=audioContext||new Audio();await audioContext.resume();
   if(audioContext.state!=='running')throw Error('Audio unavailable');
   const now=audioContext.currentTime+.06;
   [round.base,round.base+round.interval].forEach((midi,i)=>{
    const start=now+i*.46,end=start+.32,osc=audioContext.createOscillator(),gain=audioContext.createGain();
    osc.type='sine';osc.frequency.value=440*2**((midi-69)/12);
    gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(.035,start+.025);gain.gain.setValueAtTime(.035,end-.035);gain.gain.linearRampToValueAtTime(0,end);
    osc.connect(gain);gain.connect(audioContext.destination);osc.start(start);osc.stop(end+.01);osc.onended=()=>{osc.disconnect();gain.disconnect()};
   });
   await new Promise(resolve=>setTimeout(resolve,930));
   round.heard=true;round.message=round.answered?round.message:'Choose the interval you heard.';
  }catch{round.heard=false;round.message='Audio could not play. Try a supported browser or use a partner.';}
  finally{toneBusy=false;if(lesson.id==='lc2028:music:aural-intervals'&&view==='lesson'&&stage==='learn'){render();pulse('ac-tone-status')}}
 }
 function gradeTone(n){
  if(toneBusy||!toneRound||!toneRound.heard||toneRound.answered)return;
  toneRound.answered=true;toneTotal++;if(n===toneRound.interval)toneScore++;
  const label=toneOptions.find(([value])=>value===toneRound.interval)[1];
  toneRound.message=(n===toneRound.interval?'Correct: ':'Not yet: ')+label+'. Listen again or play a new pair.';
  render();pulse('ac-tone-status');
 }
 function diagram(){
  if(lesson.id==='lc2028:physics:acceleration')return '<figure class="ac-diagram"><svg viewBox="0 0 300 160" role="img" aria-label="Velocity-time graph: velocity grows from 4 to 12 metres per second over four seconds"><path d="M37 18v116h238M33 95h8M33 33h8M267 130v8" stroke="#c3c6c7" fill="none" stroke-width="2"/><path d="M37 95L267 33" stroke="#91cc81" stroke-width="3"/><path d="M37 95H267V33" stroke="#e5ca73" fill="none" stroke-dasharray="4 4"/><g fill="#ddd" font-size="12"><text x="8" y="13">v (m/s)</text><text x="24" y="98">4</text><text x="20" y="37">12</text><text x="34" y="151">0</text><text x="262" y="151">4</text><text x="225" y="155">t(s)</text><text x="130" y="112">Δt = 4 s</text><text x="180" y="48">Δv = 8 m/s</text></g></svg><figcaption>Original diagram. Gradient = change in velocity ÷ time.</figcaption></figure>';
  if(lesson.id==='lc2028:maths:trigonometry')return '<figure class="ac-diagram"><svg viewBox="0 0 300 146" role="img" aria-label="A right triangle marked opposite, adjacent and hypotenuse"><path d="M35 113H255V24Z" stroke="#c3c6c7" fill="#404040" stroke-width="2"/><path d="M240 113V98H255" stroke="#e5ca73" fill="none"/><path d="M70 113a35 35 0 0 0 -3 -12" stroke="#91cc81" fill="none" stroke-width="3"/><g fill="#ddd" font-size="12"><text x="115" y="132">Adjacent</text><text x="262" y="73">Opp.</text><text x="115" y="52">Hypotenuse</text><text x="77" y="109">θ</text></g></svg><figcaption>Side names depend on the angle θ.</figcaption></figure>';
  if(lesson.id==='lc2028:chemistry:moles')return '<figure class="ac-diagram"><svg viewBox="0 0 300 110" role="img" aria-label="A mole can connect measured mass to number of particles"><rect x="10" y="23" width="70" height="62" fill="#555" stroke="#888" stroke-width="2"/><rect x="110" y="23" width="80" height="62" fill="#4a5143" stroke="#91cc81" stroke-width="2"/><rect x="220" y="23" width="70" height="62" fill="#555" stroke="#888" stroke-width="2"/><g fill="#f3f3f3" font-size="13" text-anchor="middle"><text x="45" y="48">mass</text><text x="45" y="67">g</text><text x="150" y="48">amount</text><text x="150" y="67">mol</text><text x="255" y="48">particles</text><text x="255" y="67">count</text></g><path d="M80 53h29M190 53h29" stroke="#e5ca73" stroke-width="3"/></svg><figcaption>Use molar mass between grams and moles; use the Avogadro constant between moles and entity count.</figcaption></figure>';
  if(lesson.id==='lc2028:physics:circular-motion')return '<figure class="ac-diagram"><svg viewBox="0 0 310 170" role="img" aria-label="Object on circular path has tangent velocity upward and centripetal acceleration pointing toward the centre"><circle cx="130" cy="90" r="63" stroke="#bcbcbc" fill="none" stroke-width="2" stroke-dasharray="5 3"/><circle cx="130" cy="90" r="4" fill="#ddd"/><circle cx="193" cy="90" r="7" stroke="#111" stroke-width="2" fill="#e5ca73"/><path d="M193 82V27l-5 9m5 -9 5 9" fill="none" stroke="#91cc81" stroke-width="3"/><path d="M184 90H136l9 -5m-9 5 9 5" fill="none" stroke="#e5ca73" stroke-width="3"/><g fill="#e4e4e4" font-size="12"><text x="202" y="30">velocity</text><text x="135" y="111">inward a</text><text x="100" y="80">centre</text><text x="39" y="158">Path radius r</text></g></svg><figcaption>Original diagram. Velocity is tangent; centripetal acceleration points inward even at constant speed.</figcaption></figure>';
  if(lesson.id==='lc2028:physics:refraction')return '<figure class="ac-diagram"><svg viewBox="0 0 300 180" role="img" aria-label="Ray travels from lower-index medium to higher-index medium, bending toward the surface normal"><rect x="10" y="90" width="280" height="80" fill="#3c545a"/><path stroke="#bcbcbc" stroke-width="2" d="M10 90H290"/><path stroke="#ddd" stroke-dasharray="4 4" d="M150 14V169"/><path stroke="#e5ca73" stroke-width="3" fill="none" d="M69 22L150 90L179 160"/><path stroke="#e5ca73" d="M127 70l-10 0 4 -8 M170 141l-8 -6 10 0" fill="#e5ca73"/><path stroke="#91cc81" d="M150 56a34 34 0 0 0 -26 12M150 124a34 34 0 0 0 13 -2" fill="none" stroke-width="2"/><g fill="#f3f3f3" font-size="12"><text x="156" y="16">normal</text><text x="17" y="78">n₁ lower</text><text x="17" y="108">n₂ higher</text><text x="128" y="54">θ₁</text><text x="154" y="138">θ₂</text></g></svg><figcaption>Original ray sketch, not to scale. Angles are taken from the normal.</figcaption></figure>';
  if(lesson.id==='lc2028:chemistry:volumetric-analysis')return '<figure class="ac-diagram"><svg viewBox="0 0 300 175" role="img" aria-label="Illustrative strong acid strong base pH titration curve, pH rises sharply near equivalence"><path d="M35 14V146H286" stroke="#ddd" stroke-width="2" fill="none"/><path d="M37 134C93 132 137 130 150 118C159 109 155 94 160 80C164 57 164 37 177 29C204 21 245 20 279 17" stroke="#91cc81" stroke-width="3" fill="none"/><path d="M35 80H160V146" stroke="#e5ca73" stroke-dasharray="4 4" fill="none"/><g fill="#ddd" font-size="12"><text x="7" y="11">pH</text><text x="13" y="26">14</text><text x="20" y="84">7</text><text x="19" y="146">0</text><text x="145" y="164">volume</text><text x="168" y="75">equivalence</text></g></svg><figcaption>Original illustrative strong acid–strong base curve with base added; not measured data and not an SEC graph.</figcaption></figure>';
  if(lesson.id==='lc2028:chemistry:molecular-shapes')return '<figure class="ac-diagram"><svg viewBox="0 0 320 140" role="img" aria-label="Linear carbon dioxide with cancelling bond dipoles compared to bent water with noncancelling dipoles"><g stroke="#ddd" stroke-width="3"><path d="M35 55H125M35 62H125M205 40L178 100M205 40L232 100"/></g><g stroke="#111" stroke-width="2"><circle cx="35" cy="58" r="15" fill="#b78777"/><circle cx="80" cy="58" r="15" fill="#777"/><circle cx="125" cy="58" r="15" fill="#b78777"/><circle cx="205" cy="40" r="15" fill="#b78777"/><circle cx="178" cy="100" r="12" fill="#bbb"/><circle cx="232" cy="100" r="12" fill="#bbb"/></g><g fill="#fff" font-size="12" text-anchor="middle"><text x="35" y="62">O</text><text x="80" y="62">C</text><text x="125" y="62">O</text><text x="205" y="44">O</text><text x="178" y="104">H</text><text x="232" y="104">H</text><text x="80" y="98">linear</text><text x="205" y="128">bent</text></g><path d="M75 26H37l6 -4m-6 4 6 4 M85 26H123l-6 -4m6 4 -6 4 M205 85V55l-4 6m4 -6 4 6" stroke="#e5ca73" fill="none" stroke-width="2"/></svg><figcaption>Original schematic. Equal opposite C=O dipoles cancel; bent water has a net dipole.</figcaption></figure>';
  if(lesson.id==='lc2028:maths:normal-distribution')return '<figure class="ac-diagram"><svg viewBox="0 0 300 145" role="img" aria-label="Symmetric bell curve with centre zero and marked z scores negative one and positive one"><path d="M12 112H290" stroke="#ddd" stroke-width="2"/><path d="M12 111C60 111 75 97 100 59S130 18 151 18S178 27 201 59S240 111 290 111" fill="none" stroke="#91cc81" stroke-width="3"/><path d="M100 112V59M151 112V18M201 112V59" stroke="#e5ca73" stroke-dasharray="4 4"/><g fill="#e5e5e5" font-size="12" text-anchor="middle"><text x="100" y="130">−1</text><text x="151" y="130">0</text><text x="201" y="130">+1</text><text x="285" y="130">z</text></g></svg><figcaption>Original idealised bell curve. Standardisation places the mean at z = 0.</figcaption></figure>';
  if(lesson.id==='lc2028:music:staff-key-signatures')return '<figure class="ac-diagram"><svg viewBox="0 0 300 135" role="img" aria-label="Five staff lines with labelled isolated treble-clef line notes E G B D F, not a melody"><g stroke="#c7c7c7" stroke-width="2"><path d="M18 29H284M18 49H284M18 69H284M18 89H284M18 109H284"/></g><g fill="#e5ca73" stroke="#111" stroke-width="1"><ellipse cx="46" cy="109" rx="8" ry="5"/><ellipse cx="96" cy="89" rx="8" ry="5"/><ellipse cx="146" cy="69" rx="8" ry="5"/><ellipse cx="196" cy="49" rx="8" ry="5"/><ellipse cx="246" cy="29" rx="8" ry="5"/></g><g fill="#eee" font-size="13" text-anchor="middle"><text x="46" y="126">E</text><text x="96" y="126">G</text><text x="146" y="126">B</text><text x="196" y="126">D</text><text x="246" y="126">F</text></g></svg><figcaption>Treble-clef line-note positions from bottom to top. Isolated notation exercise, not a score.</figcaption></figure>';
  if(lesson.id==='lc2028:english:comparative-genre')return '<figure class="ac-diagram"><svg viewBox="0 0 300 135" role="img" aria-label="Comparative reasoning joins evidence from text A and text B through a shared technique to a comparative judgment"><g fill="#404040" stroke="#aaa" stroke-width="2"><rect x="15" y="10" width="116" height="45"/><rect x="169" y="10" width="116" height="45"/><rect x="56" y="82" width="188" height="42" stroke="#91cc81"/></g><g fill="#eee" font-size="12" text-anchor="middle"><text x="73" y="28">Text A</text><text x="73" y="43">Technique/effect</text><text x="227" y="28">Text B</text><text x="227" y="43">Technique/effect</text><text x="150" y="100">Relationship</text><text x="150" y="115">Comparative judgment</text></g><path d="M73 55V68H150V82M227 55V68H150" stroke="#e5ca73" fill="none" stroke-width="2"/></svg><figcaption>Link evidence through a criterion; explain why the comparison matters.</figcaption></figure>';
  if(lesson.id==='lc2028:maths:trig-graphs')return '<figure class="ac-diagram"><svg viewBox="0 0 310 150" role="img" aria-label="Graph five plus three cosine two x, maximum 8 at 0 and pi, minimum 2 at pi over two, midline 5"><path d="M37 15V130H290M33 31h8M33 76h8M33 121h8" stroke="#ddd" stroke-width="2" fill="none"/><path d="M37 76H290" stroke="#e5ca73" fill="none" stroke-dasharray="4 4"/><path d="M37.00 31.00L40.94 31.22L44.88 31.86L48.81 32.94L52.75 34.43L56.69 36.31L60.62 38.58L64.56 41.21L68.50 44.18L72.44 47.45L76.38 51.00L80.31 54.79L84.25 58.78L88.19 62.94L92.12 67.22L96.06 71.59L100.00 76.00L103.94 80.41L107.88 84.78L111.81 89.06L115.75 93.22L119.69 97.21L123.62 101.00L127.56 104.55L131.50 107.82L135.44 110.79L139.38 113.42L143.31 115.69L147.25 117.57L151.19 119.06L155.12 120.14L159.06 120.78L163.00 121.00L166.94 120.78L170.88 120.14L174.81 119.06L178.75 117.57L182.69 115.69L186.62 113.42L190.56 110.79L194.50 107.82L198.44 104.55L202.38 101.00L206.31 97.21L210.25 93.22L214.19 89.06L218.12 84.78L222.06 80.41L226.00 76.00L229.94 71.59L233.88 67.22L237.81 62.94L241.75 58.78L245.69 54.79L249.62 51.00L253.56 47.45L257.50 44.18L261.44 41.21L265.38 38.58L269.31 36.31L273.25 34.43L277.19 32.94L281.12 31.86L285.06 31.22L289.00 31.00" stroke="#91cc81" stroke-width="3" fill="none"/><g fill="#e5e5e5" font-size="12"><text x="20" y="35">8</text><text x="20" y="80">5</text><text x="20" y="125">2</text><text x="33" y="145">0</text><text x="153" y="145">π/2</text><text x="284" y="145">π</text></g></svg><figcaption>Original idealised graph of y = 5 + 3 cos(2x). One full period is π, with midline y = 5.</figcaption></figure>';
  if(lesson.id==='lc2028:physics:lenses')return '<figure class="ac-diagram"><svg viewBox="0 0 300 160" role="img" aria-label="Thin converging lens ray diagram, object 30 centimetres left of lens, inverted image 15 centimetres right"><path d="M10 100H290" stroke="#ccc" stroke-width="2"/><path d="M160 25Q141 100 160 145Q179 100 160 25Z" stroke="#bbb" fill="#43555a" stroke-width="2"/><path d="M40 100V60l-6 10m6 -10 6 10M220 100V120l-5 -7m5 7 5 -7" stroke="#e5ca73" fill="none" stroke-width="3"/><path d="M40 60H160L220 120M40 60L220 120" stroke="#91cc81" fill="none" stroke-width="2"/><g fill="#eee" font-size="11"><text x="22" y="50">object</text><text x="205" y="138">image</text><text x="116" y="115">F</text><text x="196" y="115">F</text><text x="154" y="17">lens</text><text x="70" y="153">u = 30 cm</text><text x="171" y="153">v = 15 cm</text></g><circle cx="120" cy="100" r="3" fill="#ddd"/><circle cx="200" cy="100" r="3" fill="#ddd"/></svg><figcaption>Original thin-lens sketch (f = 10 cm): the rays converge to a real, inverted image.</figcaption></figure>';
  if(lesson.id==='lc2028:physics:standing-waves')return '<figure class="ac-diagram"><svg viewBox="0 0 300 150" role="img" aria-label="String fixed at both ends: first harmonic single antinode, second harmonic two antinodes and centre node"><g stroke="#aaa" stroke-width="2"><path d="M20 52H280M20 112H280"/></g><g stroke="#91cc81" stroke-width="3" fill="none"><path d="M20 52Q150 -16 280 52M20 112Q85 59 150 112Q215 165 280 112"/></g><g fill="#ddd" font-size="12"><text x="20" y="15">1st harmonic</text><text x="20" y="85">2nd harmonic</text><text x="132" y="128">node</text><text x="106" y="42">antinode</text></g><g fill="#e5ca73"><circle cx="20" cy="52" r="4"/><circle cx="280" cy="52" r="4"/><circle cx="20" cy="112" r="4"/><circle cx="150" cy="112" r="4"/><circle cx="280" cy="112" r="4"/></g></svg><figcaption>Original schematic snapshots of ideal string modes; yellow marks are fixed nodes.</figcaption></figure>';
  if(lesson.id==='lc2028:chemistry:equilibrium-ice')return '<figure class="ac-diagram"><svg viewBox="0 0 300 155" role="img" aria-label="Initial change equilibrium table for A reversibly forming B. Initial A 0.60, B 0; change minus 0.20 plus 0.20; equilibrium A 0.40, B 0.20"><g stroke="#aaa" fill="#353535" stroke-width="1"><rect x="12" y="13" width="276" height="130"/><path d="M107 13V143M197 13V143M12 43H288M12 74H288M12 105H288"/></g><g fill="#ddd" text-anchor="middle" font-size="12"><text x="152" y="32">A</text><text x="242" y="32">B</text><text x="60" y="62">Initial</text><text x="152" y="62">0.60</text><text x="242" y="62">0</text><text x="60" y="93">Change</text><text x="152" y="93">−0.20</text><text x="242" y="93">+0.20</text><g fill="#91cc81"><text x="60" y="126">Equilibrium</text><text x="152" y="126">0.40</text><text x="242" y="126">0.20</text></g></g></svg><figcaption>Original ICE table in mol/L for A ⇌ B. Use only equilibrium values in Kc.</figcaption></figure>';
  return '';
 }
 function nextBtn(){const next={diagnose:'learn',guided:'independent',independent:'transfer',transfer:'retention',retention:'learn'}[stage];return next?'<button class="primary" data-stage="'+next+'">Continue ›</button>':''}
 function question(){return stage==='diagnose'?{prompt:lesson.recall[0].front,solution:lesson.recall[0].back,grading:'self',rubric:['Explained concept accurately without notes']}:lesson[stage]}
 function showFeedback(){
  const f=$('ac-result');if(!f||!feedback)return;const q=question();
  if(revealed&&!submitted&&q.grading==='self'){
   f.innerHTML='<div class="ac-feedback"><strong>Compare with model (self-assessed)</strong><p>'+esc(q.solution)+'</p><fieldset><legend>What did your response actually demonstrate?</legend><div class="ac-rubric">'+q.rubric.map((x,i)=>'<label><input type="checkbox" class="ac-rubric-item" value="'+i+'">'+esc(x)+'</label>').join('')+'</div></fieldset><button type="button" data-action="grade">Record self-assessment</button></div>';
  } else if(submitted){
   if(q.grading==='numeric'&&$('ac-entry')){$('ac-entry').value=feedback.entry||'';$('ac-entry').readOnly=true;}
   let a=feedback.score===1?'Matched expected answer':feedback.score===0?'Correction needed':'Partly met rubric';
   if(q.grading==='self')a=feedback.score===1?'Self-assessed: all criteria met':feedback.score===0?'Self-assessed: not yet':'Self-assessed: some criteria met';
   f.innerHTML='<div class="ac-feedback '+(feedback.score===1?'ok':'error')+'"><strong>'+a+'</strong><p>'+esc(q.solution)+'</p><p>'+ (feedback.score===1?'Explain why your method applies, then try the next context.':'Identify the error, revisit the method and practise again. Do not copy the model and count it as a new independent result.')+'</p><p class="ac-quiet">'+(q.grading==='numeric'?'Numeric result checked, not written reasoning or units.':'Self-assessment, not automated grading or official marks.')+'</p></div>';
  } else f.textContent=feedback.error||'';
 }
 function renderMap(){
  const s=C.subjects[sub];return pageHeader(s.name+' curriculum','<p>Scope map, versioned for 2028 • '+subjectLessons().length+' original lesson '+(subjectLessons().length===1?'entry':'entries')+'</p>')+'<div class="ac-page"><div class="ac-box ac-reading"><h3>Assessment & syllabus version</h3><p>'+esc(s.assessment)+'</p><p>Coverage is a starter map, not a fully enumerated or completed syllabus. Each open strand lists current lessons; unbuilt areas are shown explicitly. A lesson does not mean that the entire strand has been mastered.</p></div><div class="ac-map">'+Object.entries(s.map).map(([name,list])=>'<section class="ac-strand"><div class="ac-row"><h3>'+esc(name)+'</h3><span class="ac-meta">'+C.lessons.filter(l=>l.subject===sub&&l.strand===name).length+' '+(C.lessons.filter(l=>l.subject===sub&&l.strand===name).length===1?'lesson':'lessons')+'</span></div><p>'+esc(list.join('; '))+'</p>'+((C.lessons.filter(l=>l.subject===sub&&l.strand===name).map(l=>topicButton(l)).join(''))||'<span class="empty">Content not yet built • consult the official syllabus.</span>')+'</section>').join('')+'</div>'+sources(s)+'</div>';
 }
 function renderProgress(revision=false){
  const ll=revision?C.lessons:subjectLessons(),stats=ll.map(l=>({l,st:E.status(state.topics[l.id])})),verified=stats.filter(x=>x.st.verified).length,retained=stats.filter(x=>x.st.retained).length,started=stats.filter(x=>x.st.attempts||state.topics[x.l.id]?.learnedAt).length;
  const rows=revision?stats.filter(x=>x.st.due&&!x.st.retained).sort((a,b)=>a.st.due-b.st.due):stats;
  return pageHeader(revision?'Revision queue':C.subjects[sub].name+' practice record','<p>On-device, unverified practice only • no grade prediction</p>')+'<div class="ac-page"><div class="ac-track"><div class="ac-metric"><b>'+started+'/'+ll.length+'</b><span>Started</span></div><div class="ac-metric"><b>'+verified+'</b><span>Practice checks passed</span></div><div class="ac-metric"><b>'+retained+'</b><span>Delayed retention</span></div></div><section class="ac-box ac-reading"><h3>'+ (revision?'Due first':'Your topic history')+'</h3><p>'+ (revision?'Once independent and transfer checks pass, the 24-hour delayed checkpoint appears here. Recall uses its own scheduler.':'Topic status after separate independent, transfer and delayed checks. Numbers reflect your logged practice and self-assessment, not official marks or independent evidence.')+'</p>'+ (rows.length?rows.map(({l,st})=>'<div class="ac-progress-row"><button data-topic="'+esc(l.id)+'"'+(revision?' data-target-stage="retention"':'')+'>'+esc(l.title)+'</button><span>'+esc(st.stage)+(revision?'<br>'+esc(st.ready?'Due now':fmtDate(st.due)):' • '+st.attempts+' attempts')+'</span></div>').join(''):'<p>No delayed checks scheduled yet. Work through a topic first.</p>')+'</section><div class="ac-actions"><button data-action="mixed">Mixed practice • choose another topic</button><a class="uc-button" href="../recall/index.html">Open Recall library</a></div>'+ (revision?'':'<section class="ac-box ac-reading"><h3>Selected topic measures</h3>'+metrics()+'</section>')+'</div>';
 }
 function metrics(){const st=current(),r=state.topics[lesson.id];const pct=x=>x==null?'Not tested':Math.round(x*100)+'%';return '<p>'+esc(lesson.title)+'</p><ul><li>All logged attempts fully correct: '+pct(st.accuracy)+'</li><li>First / latest exercise outcome: '+pct(st.first)+' / '+pct(st.last)+'</li><li>Repeated attempts: '+st.repeated+'</li><li>Independent: '+pct(st.independent)+' • Transfer: '+pct(st.transfer)+' • Delayed test: '+pct(st.retention)+'</li></ul><details><summary>Attempt history ('+st.attempts+')</summary><ul>'+((r?.attempts||[]).slice().reverse().map(a=>'<li>'+esc(fmtDate(a.at))+' · '+esc(a.kind)+' · '+pct(a.score)+' · '+esc(a.grading)+(a.assisted?' · assisted':'')+(a.delayed?' · delayed':'')+'</li>').join(''))+'</ul></details>'}
 function renderMethods(){
  const item=E.pathways.find(p=>p.id===path)||E.pathways[0];return pageHeader('Learning methods','<p>A different practice route for each kind of skill.</p>')+'<div class="ac-page"><section class="ac-box"><h3>Choose a pathway</h3><select class="ac-path-select" id="ac-path">'+E.pathways.map(p=>'<option value="'+p.id+'"'+(item.id===p.id?' selected':'')+'>'+esc(p.name)+'</option>').join('')+'</select><div class="ac-path-list">'+[['Diagnose','diagnose'],['Learn','learn'],['Practise','practise'],['Correct','correct'],['Verify','verify'],['Retain','retain']].map(([n,k])=>'<div class="ac-path-step"><strong>'+n+'</strong><span>'+esc(item[k])+'</span></div>').join('')+'</div><p class="ac-reading"><b>Measure:</b> '+esc(item.measure)+'</p></section><section class="ac-box ac-reading"><h3>Methods for this pathway</h3><div class="ac-method-list">'+item.methods.map(id=>method(E.sources.find(s=>s.id===id))).join('')+'</div></section><section class="ac-box ac-reading"><h3>All research references</h3><p>Evidence strength descriptions are qualitative summaries, not formal grades. Results depend on task, learner, conditions and measurement; no technique guarantees mastery.</p><div class="ac-method-list">'+E.sources.map(method).join('')+'</div></section></div>';
 }
 function method(s){return '<details><summary>'+esc(s.name)+' • '+esc(s.evidence)+'</summary><p>'+esc(s.why)+'</p>'+link(s.url,'Research / official practice guide')+'</details>'}
 function renderExams(){
  const all=X.records.filter(r=>r.subject===sub),rset=all.filter(r=>examFilter==='all'||r.lessonIds.includes(examFilter)).sort((a,b)=>Number(a.extension)-Number(b.extension));
  const options=subjectLessons().map(l=>'<option value="'+esc(l.id)+'"'+(examFilter===l.id?' selected':'')+'>'+esc(l.title)+'</option>').join('');
  const filteredPacks=P.sets.filter(p=>p.subject===sub&&(examFilter==='all'||p.topicIds.includes(examFilter)));
  const filter='<div class="ac-filter" id="ac-exam-filterbar"><label for="ac-exam-filter">Filter by lesson</label><select id="ac-exam-filter"><option value="all"'+(examFilter==='all'?' selected':'')+'>All lessons</option>'+options+'</select><span aria-live="polite">'+rset.length+' excerpts • '+filteredPacks.length+' sets</span></div>';
  const excerpts='<section class="ac-box ac-reading ac-exam-source"><h3 id="ac-exam-title" tabindex="-1">Official question excerpts</h3>'+(all.length?'<p>Verified question references from Oide educator webinars. Revised 2025 courses; not full papers. <strong>The SEC has not published marking schemes for the sample papers.</strong> Advice here is original, not official marks.</p><details><summary>About sources and marking</summary><p>Current indexed excerpts: revised Physics, Chemistry and Business, first examination 2027. Page numbers refer to the Oide PDFs, not the original SEC papers. Use the complete SEC paper for context and official live marking schemes for the correct year, level and syllabus version.</p></details>'+link('https://www.examinations.ie/scr/?l=en&sc=scr','SEC redeveloped sample materials')+' • ':'<p><strong>No verified question index yet.</strong> We could not open and verify an official question excerpt for this subject. No third-party transcription or original practice prompt is labelled official.</p>')+link(C.examArchive,'SEC past paper archive')+'</section>'+ (rset.length?rset.map(examCard).join(''):all.length?'<section class="ac-box ac-reading"><h3>No verified question index yet for this lesson</h3><p>Use the archive or choose another lesson.</p></section>':'');
  return pageHeader(C.subjects[sub].name+' examination references','<p>Official references and clearly labelled original mixed practice</p>')+'<div class="ac-page">'+filter+'<nav class="ac-exam-jumps" aria-label="Examination sections"><button data-exam-jump="ac-pack-title">Mixed practice</button><button data-exam-jump="ac-exam-title">Official excerpts</button><button data-exam-jump="ac-guidance-title">Curriculum guidance</button></nav>'+practiceLibrary()+excerpts+officialGuidance()+sources(C.subjects[sub])+'</div>';
 }
 function practiceLibrary(){
  const packs=P.sets.filter(p=>p.subject===sub&& (examFilter==='all'||p.topicIds.includes(examFilter)));
  return '<section class="ac-box ac-reading"><h3 id="ac-pack-title" tabindex="-1">Original mixed practice</h3><p>These are original study exercises aligned with the syllabus, not SEC questions, marks or 2028 paper layouts. Try the suggested time as a personal target; no timer or grade prediction.</p>'+(packs.length?'<div class="ac-pack-grid">'+packs.map(p=>'<article class="ac-pack"><div><h4>'+esc(p.title)+'</h4><p>'+esc(p.description)+'</p><p class="ac-meta">'+p.items.length+' tasks • Suggested '+p.minutes+' min</p></div><button data-pack="'+esc(p.id)+'" class="primary">Open practice set ›</button></article>').join('')+'</div>':'<p>No mixed set yet for this selection. Individual lesson exercises remain available.</p>')+'</section>';
 }
 function officialGuidance(){
  const records=P.official.filter(r=>r.subject===sub);
  if(!records.length)return '';
  return '<section class="ac-box ac-reading"><h3 id="ac-guidance-title" tabindex="-1">Verified curriculum and assessment guidance</h3><p>Official documents reviewed at the indicated pages. These are not question-level references or marking schemes; historical adjustments are explicitly labelled.</p><div class="ac-guidance-list">'+records.map(r=>'<details><summary>'+esc(r.title)+' · '+esc(r.level)+'</summary><p>'+esc(r.scope)+'</p>'+link(r.url,'Open official source · PDF p. '+r.page)+'</details>').join('')+'</div></section>';
 }
 function renderPractice(){
  if(!practice){view='exams';return renderExams()}
  const p=practice.pack,done=practice.index>=p.items.length,q=p.items[practice.index];
  const head=pageHeader(p.title,'<p>Original mixed practice • '+p.items.length+' tasks • Suggested '+p.minutes+' min</p>');
  const back='<div class="ac-actions"><button data-action="practice-back">‹ Return to examination references</button></div>';
  if(done){const met=practice.results.reduce((n,r)=>n+r.met,0),total=practice.results.reduce((n,r)=>n+r.total,0);
   return head+'<div class="ac-page">'+back+'<section class="ac-box ac-reading"><h3 id="ac-practice-title">Practice set complete</h3><p class="ac-practice-result">'+met+' / '+total+' self-assessed criteria</p><p>This is your own rubric result, not a Leaving Certificate grade, official mark or proof of mastery. Correct missed concepts, then try fresh questions. Results remain in this session only.</p><ol>'+practice.results.map((r,i)=>'<li>Task '+(i+1)+': '+r.met+'/'+r.total+' criteria</li>').join('')+'</ol><div class="ac-actions"><button class="primary" data-pack="'+esc(p.id)+'">Try the set again</button></div></section>'+practiceRelated(p)+'</div>';
  }
  return head+'<div class="ac-page">'+back+'<section class="ac-box ac-reading"><div class="ac-meta">Task '+(practice.index+1)+' of '+p.items.length+'</div><h3 id="ac-practice-title">Attempt independently</h3><p class="ac-prompt">'+practiceText(q.prompt)+'</p><p>Work on paper or type a brief response. Answer before revealing the model. Responses are not saved or sent anywhere.</p><label for="ac-practice-entry">Your response (optional, local only)</label><textarea id="ac-practice-entry" maxlength="4000" rows="5" placeholder="Your working or response"></textarea><div class="ac-actions"><button data-action="practice-reveal" id="ac-practice-reveal" class="primary">Reveal model and assess</button></div><div id="ac-practice-feedback" aria-live="polite"></div></section>'+practiceRelated(p)+'</div>';
 }
 function showPracticeModel(){
  const q=practice.pack.items[practice.index];$('ac-practice-reveal').hidden=true;
  $('ac-practice-feedback').innerHTML='<div class="ac-feedback"><h4 id="ac-practice-answer">Original model • self-assess</h4><p>'+practiceText(q.model)+'</p><fieldset><legend>What did your response actually demonstrate?</legend><div class="ac-rubric">'+q.criteria.map(c=>'<label><input type="checkbox" class="ac-practice-criteria">'+esc(c)+'</label>').join('')+'</div></fieldset><button data-action="practice-record" class="primary">Record criteria and continue ›</button></div>';
 }
 function practiceRelated(p){return '<section class="ac-box ac-reading"><h3>Review related topics</h3><div class="ac-practice-topics">'+p.topicIds.map(id=>topicButton(byId.get(id))).join('')+'</div><p>'+link(p.sourceUrl,'Official syllabus alignment · viewer p. '+p.page)+' • Original prompts and criteria, not official questions or scheme.</p></section>'}
 function examCard(r){return '<article class="ac-exam-card"><div class="ac-exam-head"><h3>'+esc(r.topic)+'</h3><span class="ac-label-chip">'+(r.extension?'Extension':'Linked')+'</span></div><p class="ac-meta">'+esc(r.level+' · '+r.paper+' · '+r.number+' · 2025 specification')+'</p><p class="ac-reading">'+esc(r.advice)+'</p><div class="ac-exam-lessons"><span>Related lessons:</span>'+r.lessonIds.map(id=>'<button data-topic="'+esc(id)+'">'+esc(byId.get(id).title)+'</button>').join('')+'</div><a class="uc-button" href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">Open Oide excerpt • PDF p. '+r.page+' ↗</a></article>'}
 function render(){nav();$('ac-body').innerHTML=view==='practice'?renderPractice():view==='exams'?renderExams():view==='map'?renderMap():view==='progress'?renderProgress():view==='revision'?renderProgress(true):view==='methods'?renderMethods():renderLesson();if(view==='lesson')showFeedback();}
 function storeGrade(score,q,entry=''){
  E.log(state,lesson.id,stage,score,{grading:q.grading,assisted:stage==='guided'||hint});submitted=true;revealed=false;feedback={score,entry};save();render();pulse('ac-result');
 }
 document.addEventListener('submit',e=>{
  if(e.target.id!=='ac-answer')return;e.preventDefault();if(submitted||revealed)return;const q=question();if(q.grading==='numeric'){
   const v=E.numeric($('ac-entry').value,q.answer);if(v==null){$('ac-result').textContent='Enter a valid number or fraction, e.g. 0.25 or 1/4.';return;}storeGrade(v,q,$('ac-entry').value);
  }else{revealed=true;feedback={};const f=$('ac-entry');f.readOnly=true;document.querySelector('#ac-answer button[type=submit]').disabled=true;showFeedback();pulse('ac-result')}
 });
 document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.pack){startPractice(b.dataset.pack,true);}
  else if(b.dataset.examJump&&view==='exams'&&['ac-pack-title','ac-exam-title','ac-guidance-title'].includes(b.dataset.examJump)){const target=$(b.dataset.examJump);if(target){target.focus({preventScroll:true});target.scrollIntoView({block:'start'});}}
  else if(b.dataset.action==='practice-back'){leavePractice('exams');render();taskFocus('ac-exam-filterbar')}
  else if(b.dataset.action==='practice-reveal'&&practice&&!practice.revealed){practice.revealed=true;const el=$('ac-practice-entry');if(el)el.readOnly=true;showPracticeModel();taskFocus('ac-practice-answer')}
  else if(b.dataset.action==='practice-record'&&practice?.revealed){const q=practice.pack.items[practice.index],n=document.querySelectorAll('.ac-practice-criteria:checked').length;practice.results.push({met:n,total:q.criteria.length});practice.index++;practice.revealed=false;render();taskFocus('ac-practice-title')}
  else if(b.dataset.action==='tone-new'){playTone(true);}
  else if(b.dataset.action==='tone-replay'){playTone(false);}
  else if(b.dataset.tone!==undefined){gradeTone(Number(b.dataset.tone));}
  else if(b.dataset.subject){browse=false;subjectTo(b.dataset.subject);}
  else if(b.dataset.topic){search='';$('ac-search').value='';select(b.dataset.topic,b.dataset.targetStage||'learn',true);}
  else if(b.dataset.stage)stageTo(b.dataset.stage);
  else if(b.dataset.view){leavePractice(b.dataset.view);if(view==='exams')examFilter='all';resetAnswer();render();if(view==='exams')taskFocus('ac-exam-filterbar');}
  else if(b.id==='ac-browse'){browse=!browse;nav();}
  else if(b.id==='ac-methods'){leavePractice('methods');render();}
  else if(b.id==='ac-revision'){leavePractice('revision');render();}
  else if(b.dataset.action==='learned'){E.recordFor(state,lesson.id).learnedAt=Date.now();save();stageTo('guided');}
  else if(b.dataset.action==='hint'){hint=true;const el=$('ac-result');if(el)el.innerHTML='<p class="ac-feedback">'+esc(question().hint)+'</p>'}
  else if(b.dataset.action==='grade'&&!submitted&&revealed){const q=question(),n=document.querySelectorAll('.ac-rubric-item:checked').length,total=q.rubric.length;storeGrade(n===total?1:n===0?0:.5,q);}
  else if(b.dataset.action==='retry'){resetAnswer();render();pulse('ac-stage-title');}
  else if(b.dataset.action==='lesson-exams'){view='exams';examFilter=lesson.id;resetAnswer();render();}
  else if(b.dataset.action==='mixed'){
   const group=subjectLessons().filter(l=>l.id!==lesson.id);const started=group.filter(l=>state.topics[l.id]?.learnedAt);const pool=started.length?started:group;if(pool.length){const l=pool[Math.floor(Math.random()*pool.length)];select(l.id,'independent',true);}
  }
 });
 document.addEventListener('change',e=>{if(e.target.id==='ac-mobile-sub'){browse=false;subjectTo(e.target.value);}else if(e.target.id==='ac-mobile-topic')select(e.target.value,'learn',true);else if(e.target.id==='ac-exam-filter'){examFilter=e.target.value;render();$('ac-exam-filter').focus();}else if(e.target.id==='ac-path'){path=e.target.value;render();$('ac-path').focus();}});
 $('ac-search').addEventListener('input',e=>{search=e.target.value.trim().toLowerCase();nav();});
 window.addEventListener('popstate',restoreRoute);
 restoreRoute();
})();
