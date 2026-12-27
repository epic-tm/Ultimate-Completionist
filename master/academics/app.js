(() => {
 'use strict';
 const C=window.UCAcademicContent,E=window.UCLearning,X=window.UCAcademicExams, $=id=>document.getElementById(id);
 const ids=C.lessons.map(l=>l.id),byId=new Map(C.lessons.map(l=>[l.id,l]));
 let storage;try{storage=localStorage;}catch{storage={getItem(){return null},setItem(){throw Error('Storage unavailable')}}}let state=E.read(storage,ids),search='',view='lesson',stage='learn',path='problem',feedback=null,revealed=false,hint=false,submitted=false,mixed=false,browse=false,examFilter='all';
 const query=new URLSearchParams(location.search);
 let lesson=byId.get(query.get('topic'))||byId.get(state.selected)||byId.get('lc2028:physics:acceleration')||C.lessons[0],sub=lesson.subject;
 const stages=[['diagnose','Diagnose'],['learn','Learn'],['guided','Practise'],['independent','Correct'],['transfer','Verify'],['retention','Retain']];
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function link(url,label,external=true){return '<a href="'+esc(url)+'"'+(external?' target="_blank" rel="noopener noreferrer"':'')+'>'+esc(label)+'</a>'}
 function pulse(id){const el=$(id);if(el){el.setAttribute('tabindex','-1');el.focus({preventScroll:true});}}
 const current=()=>E.status(state.topics[lesson.id]);
 const subjectLessons=()=>C.lessons.filter(l=>l.subject===sub);
 function save(){state.selected=lesson.id;try{storage.setItem(E.key,JSON.stringify(state));$('ac-saved').textContent='Saved on this browser • local only.';}catch{$('ac-saved').textContent='Storage unavailable • session only.';}}
 function url(){const u=new URL(location.href);u.searchParams.set('topic',lesson.id);history.replaceState(null,'',u);}
 function resetAnswer(){feedback=null;revealed=false;hint=false;submitted=false;}
 function stageTo(s,focus=true){stage=s;view='lesson';mixed=false;resetAnswer();render();if(focus){pulse('ac-stage-title');}}
 function select(id,s='learn',focus=false){const l=byId.get(id);if(!l)return;lesson=l;sub=l.subject;view='lesson';stage=s;mixed=false;resetAnswer();save();url();render();if(focus)pulse('ac-stage-title');}
 function subjectTo(s){if(!Object.hasOwn(C.subjects,s))return;const l=C.lessons.find(l=>l.subject===s);if(l)select(l.id);else{sub=s;view='map';render()}}
 function dueLessons(){return C.lessons.filter(l=>E.status(state.topics[l.id]).ready&&!E.status(state.topics[l.id]).retained);}
 const fmtDate=t=>new Intl.DateTimeFormat('en-IE',{dateStyle:'medium',timeStyle:'short'}).format(new Date(t));
 function nav(){
  $('ac-count').textContent=C.lessons.length;
  $('ac-subjects').innerHTML=Object.entries(C.subjects).map(([id,s])=>'<div><button class="ac-subject" type="button" data-subject="'+id+'" aria-pressed="'+(sub===id)+'" aria-label="'+esc(s.name+' '+s.level)+'"><img class="uc-pixel" src="assets/'+id+'.png" alt=""><span>'+esc(s.name)+'</span><small>'+s.level+'</small></button>'+(id===sub?'<div class="ac-topic-list">'+subjectLessons().map(l=>topicButton(l,true)).join('')+'</div>':'')+'</div>').join('');
  $('ac-mobile-sub').innerHTML=Object.entries(C.subjects).map(([id,s])=>'<option value="'+id+'"'+(id===sub?' selected':'')+'>'+esc(s.name+' '+s.level)+'</option>').join('');
  $('ac-subjects').classList.toggle('ac-browse-open',browse);$('ac-browse').setAttribute('aria-expanded',String(browse));
  $('ac-mobile-topic').innerHTML=subjectLessons().map(l=>'<option value="'+esc(l.id)+'"'+(l.id===lesson.id?' selected':'')+'>'+esc(l.title)+'</option>').join('');
  $('ac-due-count').textContent='('+dueLessons().length+')';
  $('ac-views').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
  const found=search?C.lessons.filter(l=>(l.title+' '+l.strand+' '+C.subjects[l.subject].name+' '+l.goal).toLowerCase().includes(search)):[];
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
  const refs=X.records.filter(r=>r.lessonIds.includes(lesson.id));
  const article=lesson.article?link('../knowledge/index.html?mode=encyclopedia&entry='+encodeURIComponent(lesson.article),'Encyclopedia • related concept',false):'';
  return '<div class="ac-links"><strong>Continue learning</strong>'+article+link('../recall/index.html?topic='+encodeURIComponent(lesson.id),'Recall • '+lesson.recall.length+' linked cards',false)+(refs.length?'<button data-action="lesson-exams">Exam refs • '+refs.length+' linked excerpt'+(refs.length===1?'':'s')+'</button>':'')+link('../knowledge/index.html?mode=encyclopedia&entry=knowledge.psychology.practice','Encyclopedia • how to practise and transfer',false)+((lesson.subject==='maths')?link('../games/index.html?game=maths','Minigames • Maths Rush',false):'')+'</div>';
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
   out+='<section class="ac-box ac-reading"><h3 id="ac-stage-title">Key concepts</h3><div class="'+(diagram()?'ac-concept-grid':'')+'"><ul>'+lesson.notes.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'+diagram()+'</div></section>';
   if(lesson.prerequisites.length)out+='<section class="ac-box"><h3>Prerequisites</h3>'+lesson.prerequisites.map(id=>topicButton(byId.get(id))).join('')+'</section>';
   out+='<section class="ac-box ac-reading"><h3>Worked example</h3><ol>'+lesson.worked.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol></section>';
   if(lesson.warning)out+='<section class="ac-box ac-reading"><h3>Important</h3><p>'+esc(lesson.warning)+'</p></section>';
   out+='<section class="ac-box"><h3>Recall from memory</h3>'+lesson.recall.map(c=>'<details class="ac-rec-card"><summary>'+esc(c.front)+'</summary><p>'+esc(c.back)+'</p></details>').join('')+'</section><div class="ac-actions"><button data-action="learned" class="primary">Start guided question ›</button><button data-stage="diagnose">Test yourself first</button></div>';
  } else if(stage==='retention'&&!status.ready){
   out+='<section class="ac-box ac-reading"><h3 id="ac-stage-title">Delayed retention</h3><p>'+ (status.retained?'Delayed practice check passed. Revisit with new questions in future; this is not independently verified mastery.':status.due?'This check unlocks on '+esc(fmtDate(status.due))+'. A delay tests whether you can still solve the task without notes.':'Complete an independent and transfer question unaided with full rubric or numeric success before scheduling a delayed check.') +'</p><p>Use Recall for spaced review; the academic retention checkpoint is a distinct 24-hour minimum practice check, not FSRS and not an official grade.</p></section><div class="ac-actions"><button data-view="revision">Open revision queue</button><button data-stage="independent">Independent question</button></div>';
  } else {
   const q=stage==='diagnose'?{prompt:lesson.recall[0].front,solution:lesson.recall[0].back,grading:'self',rubric:['Explained the concept accurately without notes']}:lesson[stage];
   const promptTitle={diagnose:'Baseline recall',guided:'Guided question',independent:'Independent question • correct & retry',transfer:'Transfer to a different context',retention:'Delayed recall challenge'}[stage];
   out+='<section class="ac-box ac-reading"><h3 id="ac-stage-title">'+promptTitle+'</h3><p class="ac-subhead">'+(stage==='guided'?'Use the hint when you need it.':stage==='diagnose'?'Try without reading the lesson.':'Attempt without looking at the worked example or answer. Repeat questions are practice, not evidence of general proficiency.')+'</p><p class="ac-prompt">'+esc(q.prompt)+'</p><form id="ac-answer" class="ac-answer" autocomplete="off"><label for="ac-entry">'+(q.grading==='numeric'?'Answer (number or fraction; use a decimal point)':'Your response (or think/speak it, then use rubric)')+'</label>'+(q.grading==='numeric'?'<input id="ac-entry" type="text" inputmode="decimal" maxlength="80" placeholder="Enter your answer" required>':'<textarea id="ac-entry" maxlength="2000" placeholder="Write your answer, or type a summary"></textarea>')+'<div class="ac-actions">'+(!submitted&&!revealed?'<button class="primary" type="submit">'+(q.grading==='numeric'?'Check answer':'Reveal answer & self-assess')+'</button>':'')+(stage==='guided'&&!submitted?'<button type="button" data-action="hint">Show hint</button>':'')+'</div></form>'+(hint?'<p class="ac-feedback">'+esc(q.hint)+'</p>':'')+'<div id="ac-result" aria-live="polite"></div></section>';
   if(submitted||revealed)out+='<div class="ac-actions"><button data-action="retry">Try again</button>'+nextBtn()+'</div>';
  }
  out+=crosslinks()+sources(s)+'</div>';return out;
 }
 function diagram(){
  if(lesson.id==='lc2028:physics:acceleration')return '<figure class="ac-diagram"><svg viewBox="0 0 300 160" role="img" aria-label="Velocity-time graph: velocity grows from 4 to 12 metres per second over four seconds"><path d="M37 18v116h238M33 95h8M33 33h8M267 130v8" stroke="#c3c6c7" fill="none" stroke-width="2"/><path d="M37 95L267 33" stroke="#91cc81" stroke-width="3"/><path d="M37 95H267V33" stroke="#e5ca73" fill="none" stroke-dasharray="4 4"/><g fill="#ddd" font-size="12"><text x="8" y="13">v (m/s)</text><text x="24" y="98">4</text><text x="20" y="37">12</text><text x="34" y="151">0</text><text x="262" y="151">4</text><text x="225" y="155">t(s)</text><text x="130" y="112">Δt = 4 s</text><text x="180" y="48">Δv = 8 m/s</text></g></svg><figcaption>Original diagram. Gradient = change in velocity ÷ time.</figcaption></figure>';
  if(lesson.id==='lc2028:maths:trigonometry')return '<figure class="ac-diagram"><svg viewBox="0 0 300 146" role="img" aria-label="A right triangle marked opposite, adjacent and hypotenuse"><path d="M35 113H255V24Z" stroke="#c3c6c7" fill="#404040" stroke-width="2"/><path d="M240 113V98H255" stroke="#e5ca73" fill="none"/><path d="M70 113a35 35 0 0 0 -3 -12" stroke="#91cc81" fill="none" stroke-width="3"/><g fill="#ddd" font-size="12"><text x="115" y="132">Adjacent</text><text x="262" y="73">Opp.</text><text x="115" y="52">Hypotenuse</text><text x="77" y="109">θ</text></g></svg><figcaption>Side names depend on the angle θ.</figcaption></figure>';
  if(lesson.id==='lc2028:chemistry:moles')return '<figure class="ac-diagram"><svg viewBox="0 0 300 110" role="img" aria-label="A mole can connect measured mass to number of particles"><rect x="10" y="23" width="70" height="62" fill="#555" stroke="#888" stroke-width="2"/><rect x="110" y="23" width="80" height="62" fill="#4a5143" stroke="#91cc81" stroke-width="2"/><rect x="220" y="23" width="70" height="62" fill="#555" stroke="#888" stroke-width="2"/><g fill="#f3f3f3" font-size="13" text-anchor="middle"><text x="45" y="48">mass</text><text x="45" y="67">g</text><text x="150" y="48">amount</text><text x="150" y="67">mol</text><text x="255" y="48">particles</text><text x="255" y="67">count</text></g><path d="M80 53h29M190 53h29" stroke="#e5ca73" stroke-width="3"/></svg><figcaption>Use molar mass between grams and moles; use the Avogadro constant between moles and entity count.</figcaption></figure>';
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
  return pageHeader(C.subjects[sub].name+' examination references','<p>Official sample excerpts • links to source, not reproduced questions</p>')+'<div class="ac-page"><section class="ac-box ac-reading ac-exam-source"><h3>Read the official excerpt</h3><p>Verified question references from Oide educator webinars. Revised 2025 courses; not full papers. <strong>The SEC has not published marking schemes for the sample papers.</strong> Advice here is original, not official marks.</p><details><summary>About sources and marking</summary><p>Current indexed excerpts: revised Physics, Chemistry and Business, first examination 2027. Page numbers refer to the Oide PDFs, not the original SEC papers. Use the complete SEC paper for context and official live marking schemes for the correct year, level and syllabus version. No paraphrased questions are presented as official.</p></details>'+link('https://www.examinations.ie/scr/?l=en&sc=scr','SEC redeveloped sample materials')+' • '+link(C.examArchive,'SEC past paper archive')+'</section><div class="ac-filter"><label for="ac-exam-filter">Filter by lesson</label><select id="ac-exam-filter"><option value="all"'+(examFilter==='all'?' selected':'')+'>All subject references ('+all.length+')</option>'+options+'</select><span aria-live="polite">'+rset.length+' found</span></div>'+ (rset.length?rset.map(examCard).join(''):'<section class="ac-box ac-reading"><h3>No verified question index yet</h3><p>We have not opened and confirmed an official paper excerpt for this subject or chosen lesson. Use the archive and syllabus links below; no unofficial question will be presented as an official one.</p></section>')+sources(C.subjects[sub])+'</div>';
 }
 function examCard(r){return '<article class="ac-exam-card"><div class="ac-exam-head"><h3>'+esc(r.topic)+'</h3><span class="ac-label-chip">'+(r.extension?'Extension':'Linked')+'</span></div><p class="ac-meta">'+esc(r.level+' · '+r.paper+' · '+r.number+' · 2025 specification')+'</p><p class="ac-reading">'+esc(r.advice)+'</p><div class="ac-exam-lessons"><span>Related lessons:</span>'+r.lessonIds.map(id=>'<button data-topic="'+esc(id)+'">'+esc(byId.get(id).title)+'</button>').join('')+'</div><a class="uc-button" href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">Open Oide excerpt • PDF p. '+r.page+' ↗</a></article>'}
 function render(){nav();$('ac-body').innerHTML=view==='exams'?renderExams():view==='map'?renderMap():view==='progress'?renderProgress():view==='revision'?renderProgress(true):view==='methods'?renderMethods():renderLesson();if(view==='lesson')showFeedback();}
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
  if(b.dataset.subject){browse=false;subjectTo(b.dataset.subject);}
  else if(b.dataset.topic){search='';$('ac-search').value='';select(b.dataset.topic,b.dataset.targetStage||'learn',true);}
  else if(b.dataset.stage)stageTo(b.dataset.stage);
  else if(b.dataset.view){view=b.dataset.view;if(view==='exams')examFilter='all';resetAnswer();render();}
  else if(b.id==='ac-browse'){browse=!browse;nav();}
  else if(b.id==='ac-methods'){view='methods';render();}
  else if(b.id==='ac-revision'){view='revision';render();}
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
 window.addEventListener('popstate',()=>{const id=new URLSearchParams(location.search).get('topic');if(byId.has(id))select(id)});
 url();render();
})();
