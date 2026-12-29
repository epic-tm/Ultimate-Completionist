/* Isolated three-topic review flow. Keeps original content, Recall links and history. */
window.createValidatedPracticeUI=function(host){
 'use strict';
 const M=window.UCValidatedPractice,E=window.UCLearning,{esc,link}=host;
 let run=null,cursor=null;
 const phases={guided:'Guided practice',independent:'Independent problem',assessA:'Application check 1 of 2',assessB:'Application check 2 of 2',retention:'Delayed mixed check'};
 const b=(action,label,primary=false)=>'<button type="button" data-vp-action="'+action+'"'+(primary?' class="primary"':'')+'>'+label+'</button>';
 const actions=(...buttons)=>'<div class="ac-actions vp-actions">'+buttons.join('')+'</div>';
 const topic=()=>host.lesson().id;
 const record=()=>{if(!cursor)cursor=M.read(host.storage);return cursor.topics[topic()]};
 function persist(){if(!M.write(host.storage,cursor))run.storageWarning=true}
 function reset(stage='learn'){
  run={id:topic(),phase:'learn',q:null,result:null,entry:null,hint:false,revealed:false,passedIndependent:false,passedA:false,passedAssessment:false,storageWarning:false};
  if(stage==='retention')run.phase='retention';
  else if(stage==='independent')issue('independent');
 }
 function issue(phase){if(!cursor)cursor=M.read(host.storage);run.phase=phase;run.q=M.issue(cursor,topic(),phase);run.result=null;run.entry=null;run.hint=false;run.revealed=false;if(run.q)persist()}
 function checkpoint(){
  const local=record(),status=host.status();
  // Prior static work remains visible but cannot unlock a generator-specific delay without a new full check.
  const due=local?.verifiedAt?Math.max(local.verifiedAt+E.DAY,status.due||0):0;
  return {verified:!!local?.verifiedAt&&status.verified,due,ready:!!due&&status.ready&&Date.now()>=due,retained:!!local?.retainedAt&&status.retained};
 }
 const extra={
  [M.ids.physics]:{title:'Why the topology matters',text:'Use a junction test: series shares current; parallel shares potential difference. Reduce the parallel pair before adding the series resistor. The equivalent of two positive parallel resistors must be smaller than either branch.',worked:['A 6 V ideal source supplies 4 Ω in series with a 6 Ω and 12 Ω parallel pair.','Parallel pair: Rp=6×12/(6+12)=4 Ω. Total 4+4=8 Ω.','Supply I=6/8=0.75 A. The pair voltage is I×Rp=3 V; branch currents 0.50 A and 0.25 A.','Check: both branch currents sum to 0.75 A and voltage drops sum to 6 V.']},
  [M.ids.chemistry]:{title:'From mass to the limiting reagent',text:'Mass is not a mole amount. Convert each reactant separately using its molar mass, divide by the balanced coefficient, then use the smaller reaction extent (the amount of reaction as written). Multiply extent by product coefficient and molar mass before calculating yield.',worked:['CaCO₃ + 2HCl → CaCl₂ + CO₂ + H₂O. Hypothetical quantities: 10.0 g CaCO₃ (100 g/mol) and 0.120 mol HCl; CO₂ molar mass 44 g/mol.','n(CaCO₃)=10/100=0.100 mol. Compare 0.100/1 and 0.120/2=0.060 mol. HCl is limiting.','CO₂ theoretical amount=0.060 mol; theoretical mass=0.060×44=2.64 g.','If hypothetical measured mass is 2.10 g, yield=2.10/2.64×100≈79.55%. Actual lab conditions and data are not supplied.']},
  [M.ids.maths]:{title:'From the coefficient to the graph',text:'The leading coefficient determines which way the parabola opens. The vertex gives the axis and extremum. Roots are where y=0, not the vertex unless the discriminant is zero; y-intercept is f(0).',worked:['f(x)=−2x²+8x−3. Factor −2 from the x² and x terms.','f(x)=−2(x²−4x)−3=−2[(x−2)²−4]−3=−2(x−2)²+5.','Turning point (2,5), maximum; range y≤5. The axis is x=2.','Set f(x)=0: (x−2)²=2.5, so x=2±√2.5. y-intercept = −3. Check by expanding the completed square.']}
 };
 function overviewDiagram(id){
  if(id===M.ids.physics)return '<figure class="ac-diagram"><svg viewBox="0 0 310 160" role="img" aria-label="Series resistor feeds a split into two parallel resistor branches; both branches rejoin."><g stroke="#d4d7d0" stroke-width="2.5" fill="none"><path d="M25 35H70M125 35H165V20H205M165 35V50H205M255 20H285V90H150M255 50H285M140 90H25V35M140 80V100M150 84V96"/><rect x="70" y="25" width="55" height="20"/><rect x="205" y="10" width="50" height="20"/><rect x="205" y="40" width="50" height="20"/></g><g fill="#e5ca73" font-size="12" text-anchor="middle"><text x="97" y="39">R₁</text><text x="230" y="24">R₂</text><text x="230" y="54">R₃</text><circle cx="165" cy="35" r="4"/><circle cx="285" cy="35" r="4"/></g><g fill="#ddd" font-size="12"><text x="15" y="115">Rtotal = R₁ + Rp</text><text x="15" y="135">Rp = R₂R₃/(R₂+R₃)</text><text x="15" y="151">Ideal circuit model, no physical setup.</text></g></svg><figcaption>One series resistor, two parallel branches. Reduce the pair first.</figcaption></figure>';
  if(id===M.ids.chemistry)return '<figure class="ac-diagram"><svg viewBox="0 0 300 154" role="img" aria-label="Flowchart: mass to moles, compare moles per coefficient, smaller extent predicts product amount and mass"><g stroke="#aaa" stroke-width="2" fill="#333"><rect x="17" y="9" width="266" height="32"/><rect x="17" y="55" width="266" height="38"/><rect x="17" y="107" width="266" height="38" stroke="#91cc81"/></g><path d="M150 41V54m-4 -5 4 5 4 -5M150 93V106m-4 -5 4 5 4 -5" fill="none" stroke="#e5ca73" stroke-width="2"/><g fill="#eee" text-anchor="middle" font-size="13"><text x="150" y="29">Mass ÷ molar mass = moles</text><text x="150" y="71">Compare n / coefficient</text><text x="150" y="85">Smaller extent limits</text><text x="150" y="124">Extent × product coefficient</text><text x="150" y="138">then × molar mass</text></g></svg><figcaption>Original calculation roadmap; compare reaction extent, not mass.</figcaption></figure>';
  return '<figure class="ac-diagram"><svg viewBox="0 0 300 184" role="img" aria-label="Graph of minus two times x minus two squared plus five; maximum at 2,5, axis x equals 2, roots about 0.42 and 3.58, y-intercept minus 3"><path stroke="#aaa" stroke-width="2" d="M12 113H290M45 14V170"/><path stroke="#e5ca73" stroke-dasharray="4 4" d="M149 14V170"/><path stroke="#91cc81" stroke-width="3" fill="none" d="M45 158Q149 -82 253 158"/><g fill="#e5ca73"><circle cx="149" cy="38" r="4"/><circle cx="67" cy="113" r="3"/><circle cx="231" cy="113" r="3"/><circle cx="45" cy="158" r="3"/></g><g fill="#ddd" font-size="12"><text x="155" y="34">(2,5)</text><text x="155" y="18">x = 2</text><text x="53" y="106">0.42</text><text x="216" y="106">3.58</text><text x="50" y="172">(0,−3)</text><text x="281" y="108">x</text><text x="31" y="15">y</text></g></svg><figcaption>Worked example: y = −2(x−2)²+5. Maximum at (2,5); roots approximately 0.42 and 3.58.</figcaption></figure>';
 }
 function taskDiagram(q){
  if(q.topic!==M.ids.physics||q.family!=='mixed')return '';
  const p=q.p,svg='<figure class="ac-diagram vp-task-diagram"><svg viewBox="0 0 310 115" role="img" aria-label="Equivalent topology: series resistor '+p.a+' ohms, parallel branches '+p.b+' ohms and '+p.r+' ohms"><g fill="none" stroke="#ddd" stroke-width="2"><path d="M15 50H50M125 50H155V20H190M155 50V80H190M265 20H295V80H265"/><rect x="50" y="38" width="75" height="24"/><rect x="190" y="8" width="75" height="24"/><rect x="190" y="68" width="75" height="24"/></g><g fill="#eee" text-anchor="middle" font-size="13"><text x="87" y="54">'+p.a+' Ω</text><text x="227" y="24">'+p.b+' Ω</text><text x="227" y="84">'+p.r+' Ω</text><text x="155" y="111">Topological diagram; ideal model</text></g><circle cx="155" cy="50" r="4" fill="#e5ca73"/><circle cx="295" cy="50" r="4" fill="#e5ca73"/></svg></figure>';
  return svg;
 }
 function render(){
  if(!run||run.id!==topic())reset();const l=host.lesson(),s=host.subject(),p=run.phase,q=run.q,result=run.result,cp=checkpoint();
  const active=p.startsWith('assess')||p==='finish'?'check':p;
  let out='<p class="ac-breadcrumb">'+esc(s.name)+' • '+esc(s.level)+' • '+esc(l.strand)+'</p><div class="ac-lesson-head"><div><h2>'+esc(l.title)+'</h2><p>'+esc(l.goal)+'</p></div><span class="ac-label-chip">'+(cp.retained?'Delayed check passed':cp.verified?'Local check passed':'Practice')+'</span></div><ol class="cm-flow vp-flow" aria-label="Learning path">'+[['learn','Example'],['guided','Guided'],['independent','Independent'],['check','Check']].map(([id,t],i)=>'<li'+(active===id?' aria-current="step"':'')+'><span>'+String(i+1).padStart(2,'0')+'</span>'+t+'</li>').join('')+'</ol><div class="ac-page">';
  if(p==='learn'){
   const x=extra[topic()];out+='<section class="ac-box ac-reading"><h3 id="ac-stage-title">Key concepts</h3><div class="ac-concept-grid"><div><ul>'+l.notes.map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul><p><strong>'+esc(x.title)+'</strong> '+esc(x.text)+'</p></div>'+overviewDiagram(topic())+'</div><div class="ac-pitfall"><strong>Common mistake</strong><p>'+esc(l.pitfall)+'</p></div></section><section class="ac-box ac-reading"><h3>Worked example</h3><ol>'+x.worked.map(w=>'<li>'+esc(w)+'</li>').join('')+'</ol><p>Practise on paper or mentally; guided practice allows hints or a reveal without declaring success.</p>'+actions(b('guided','Start guided practice ›',true),b('independent','Skip to independent check'))+'</section>';
   if(cp.verified||host.status().verified)out+='<section class="ac-box ac-reading"><h3>Retention</h3><p>'+(cp.verified?'The generated check is recorded locally.':'Previous original fixed-question progress is preserved. Complete the new checks to open the generated delay.')+'</p>'+actions(b('retention','View delayed check'))+'</section>';
   if(l.prerequisites.length)out+='<details class="ac-box ac-prereq"><summary>Prerequisites ('+l.prerequisites.length+')</summary>'+l.prerequisites.map(host.topicButton).join('')+'</details>';
   out+='<section class="ac-box"><h3>Recall from memory</h3>'+l.recall.map(c=>'<details class="ac-rec-card"><summary>'+esc(c.front)+'</summary><p>'+esc(c.back)+'</p></details>').join('')+'</section>';
  }else if(p==='finish'){
   out+='<section class="ac-box ac-reading"><h3 id="ac-stage-title">'+(run.retained?'Delayed practice check passed':'Local practice check passed')+'</h3><p>'+(run.retained?'A fresh problem was solved after a minimum 24-hour delay.':'You solved one independent problem and two different application checks in this local session.')+'</p><p><strong>Evidence:</strong> two numerical results (including intermediate or related quantities), the requested units where applicable, and a selected reasoning statement. Written algebra, explanation quality, exam marks, general mastery and achievements are not independently certified.</p><p>'+(cp.due&&!cp.retained?'Next delayed check: '+esc(host.date(cp.due))+'.':'Keep reviewing the concepts with Recall and real examination material.')+'</p>'+actions(b('retention','Delayed check',true),b('learn','Review example'))+'</section>';
  }else if(p==='retention'&&!q){
   out+='<section class="ac-box ac-reading"><h3 id="ac-stage-title">Delayed practice check</h3><p>'+(cp.retained?'Delayed local practice check already passed.':cp.ready?'Ready for a fresh mixed problem without notes.':cp.verified&&cp.due?'Available after '+esc(host.date(cp.due))+'.':'Complete a new independent calculation and both new application checks first.')+'</p><p>The 24-hour minimum is a local practice checkpoint, distinct from Recall scheduling.</p>'+actions(cp.ready&&!cp.retained?b('retention-start','Start delayed check',true):b('learn','Review lesson',true))+'</section>';
  }else if(!q){
   out+='<section class="ac-box ac-reading"><h3 id="ac-stage-title">Fresh variants exhausted</h3><p>All '+M.N+' variants for this step were opened on this browser. Reuse will not be silently treated as fresh evidence.</p>'+actions(b('learn','Review example',true))+'</section>';
  }else{
   const locked=!!result||run.revealed,entry=run.entry||{answers:[],concept:null};
   out+='<section class="ac-box ac-reading"><h3 id="ac-stage-title">'+esc(phases[p])+'</h3><p class="ac-subhead">'+(p==='guided'?'Try on paper or use the fields, then get feedback.':'Work without notes. Show your method on paper first; handwritten working is not graded.')+' Use exact values or four significant figures. '+(q.topic===M.ids.physics?'Report resistance in Ω, current in A, voltage in V and power in W.':q.topic===M.ids.chemistry?'Report amounts in mol, mass in g and yield in %.':'Answers are unitless.')+'</p><p class="ac-prompt">'+esc(q.desc)+'</p>'+taskDiagram(q)+'<form id="ac-vp-answer" class="cm-form vp-form" autocomplete="off" novalidate>';
   out+=q.fields.map((f,i)=>'<div class="vp-field"><label for="vp-value-'+i+'">'+esc(f.label)+'</label><div class="cm-answer-grid'+(!f.unit?' vp-no-unit':'')+'"><input id="vp-value-'+i+'" aria-label="'+esc(f.label)+'" type="text" inputmode="'+(q.topic===M.ids.maths?'text':'decimal')+'" maxlength="80" placeholder="Number" value="'+esc(entry.answers[i]?.value||'')+'"'+(locked?' readonly':'')+'>'+(f.unit?'<select id="vp-unit-'+i+'" aria-label="'+esc(f.label)+' unit"'+(locked?' disabled':'')+'><option value="">Unit…</option>'+M.unitsFor(q.topic).map(u=>'<option'+(entry.answers[i]?.unit===u?' selected':'')+'>'+esc(u)+'</option>').join('')+'</select>':'')+'</div></div>').join('');
   out+='<fieldset class="cm-concept vp-concept"><legend>'+esc(q.concept.prompt)+'</legend>'+q.concept.choices.map(c=>'<label><input type="radio" name="vp-concept" value="'+esc(c.id)+'"'+(entry.concept===c.id?' checked':'')+(locked?' disabled':'')+'> <span>'+esc(c.label)+'</span></label>').join('')+'</fieldset>';
   if(!locked)out+='<div class="ac-actions vp-actions"><button class="primary" type="submit">Check answer</button>'+(p==='guided'?(!run.hint?b('hint','Show hint'):'')+b('reveal','Reveal worked answer'):'')+'</div>';
   out+='</form>'+(run.hint?'<p class="ac-feedback">'+esc(q.hint)+'</p>':'')+'<div id="vp-validation" role="status"></div>';
   if(locked){
    out+='<div id="vp-feedback" class="cm-feedback '+(result?.correct?'cm-correct':'cm-incorrect')+'" tabindex="-1"><h4>'+(run.revealed?'Worked answer (unscored)':result?.correct?'Correct':'Review your answer')+'</h4>';
    if(result)out+='<ul>'+result.parts.map(r=>'<li><strong>'+esc(r.label)+':</strong> '+esc(r.text)+'</li>').join('')+'<li><strong>Reasoning:</strong> '+(result.conceptOK?'Correct selection. ':'Review the selected statement. ')+esc(q.concept.why)+'</li></ul>';
    else out+='<p>No independent score recorded for a revealed answer.</p>';
    out+='<h4>Worked correction</h4><ol>'+q.steps.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol><p><strong>Results:</strong> '+q.fields.map(f=>esc(f.label+': '+M.display(f.value)+(f.unit?' '+f.unit:''))).join(' • ')+'</p><p>'+esc(q.concept.why)+'</p></div>';
    out+=result?.correct?actions(b('next',p==='guided'?'Try independent problem ›':p==='independent'?'Start application check ›':p==='assessA'?'Next application check ›':'View practice summary ›',true),p==='guided'?b('retry','Another guided question'):''):p==='retention'?actions(b('retention','View delayed check schedule',true)):actions(b('retry','Try a fresh question ›',true));
   }
   out+='</section>';
  }
  if(run.storageWarning)out+='<p class="ac-detail">Local variant storage unavailable. Freshness cannot be guaranteed across reloads.</p>';
  const a=l.curriculumAlignment;out+=host.crosslinks()+'<section class="ac-box ac-reading ac-alignment"><h3>Curriculum alignment</h3><div class="ac-meta">'+esc(s.version)+'</div><p>'+esc(a.section)+' • '+esc(a.scope)+'. Original practice problems, not SEC questions or marks.</p>'+link(a.url,'Official curriculum PDF · viewer page '+a.pdfPage)+(topic()===M.ids.physics?' • '+link(a.url.replace('#page=24','#page=25'),'Series/parallel outcomes · viewer page 25'):'')+'</section>'+host.sources(s)+'</div>';return out;
 }
 function action(a){
  if(!run||run.id!==topic())reset();const p=run.phase;
  if(a==='hint'&&p==='guided'&&!run.result&&!run.revealed){
   run.hint=true;document.getElementById('ac-vp-answer').insertAdjacentHTML('afterend','<p class="ac-feedback" role="status">'+esc(run.q.hint)+'</p>');document.querySelector('[data-vp-action=hint]')?.remove();return;
  }
  if(a==='reveal'&&p==='guided'&&!run.result&&!run.revealed){run.revealed=true;run.entry=readEntry();host.render();host.focus('vp-feedback');return}
  if(a==='learn')reset();
  else if(a==='guided'||a==='independent'){host.learned();reset();issue(a);}
  else if(a==='retention'){run.phase='retention';run.q=null;run.result=null;run.revealed=false;}
  else if(a==='retention-start'&&checkpoint().ready&&!checkpoint().retained)issue('retention');
  else if(a==='retry'&&(run.result||run.revealed)&&p!=='retention')issue(p);
  else if(a==='next'&&run.result?.correct){
   if(p==='guided')issue('independent');else if(p==='independent')issue('assessA');else if(p==='assessA')issue('assessB');else if(p==='assessB'||p==='retention'){run.phase='finish';run.q=null;run.result=null;run.retained=p==='retention';}
  }
  host.render();host.focus('ac-stage-title');
 }
 function readEntry(){return {answers:run.q.fields.map((f,i)=>({value:document.getElementById('vp-value-'+i).value,unit:document.getElementById('vp-unit-'+i)?.value||null})),concept:document.querySelector('[name=vp-concept]:checked')?.value}}
 function submit(){
  if(!run?.q||run.result||run.revealed)return;
  const entry=readEntry(),grade=M.grade(run.q,entry.answers,entry.concept);
  if(grade.invalid){document.getElementById('vp-validation').textContent=grade.invalid;return;}
  const p=run.phase,local=record();
  if(p==='independent'&&grade.correct)run.passedIndependent=true;
  if(p==='assessA'&&grade.correct)run.passedA=true;
  if(p==='assessB'&&grade.correct&&run.passedIndependent&&run.passedA){run.passedAssessment=true;local.verifiedAt=Date.now();local.retainedAt=0;persist();}
  const kind=p.startsWith('assess')?'transfer':p,score=p==='assessA'||p==='assessB'&&!run.passedAssessment?Math.min(grade.score,.5):grade.score;
  if(p==='retention'&&grade.correct&&checkpoint().ready){local.retainedAt=Date.now();persist();}
  host.log(kind,score,{grading:'numeric',assisted:p==='guided'});
  run.entry=entry;run.result=grade;host.render();host.focus('vp-feedback');
 }
 return{reset,render,action,submit};
};
