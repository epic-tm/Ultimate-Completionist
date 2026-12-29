/* Study content and device-local learning state. No external API or account data. */
(() => {
  const root=document.getElementById('study'), $=id=>document.getElementById(id);
  const subjects=[['Mathematics','HL'],['Physics','HL'],['Chemistry','HL'],['Business','HL'],['English','HL'],['Music','HL'],['Irish','OL']];
  const spec='https://www.curriculumonline.ie/getmedia/aec702a9-4818-45f1-917e-497c3a9a2466/SC-PHYSICS-Spec-EN.pdf#page=14';
  const base='https://www.thephysicsteacher.ie/Exam%20Material/LC%20Physics/pdf/Higher%20Level/';
  const recall=[
    {q:'Define acceleration and give its SI unit.',a:'Acceleration is the rate of change of velocity. Its unit is m/s² (m s⁻²).'},
    {q:'A car moves at constant velocity. What is its acceleration, and why?',a:'Zero. Its velocity is not changing.'},
    {q:'What does the slope of a velocity–time graph represent?',a:'Acceleration: change in velocity divided by the time interval.'},
    {q:'How can an object have constant speed but still accelerate?',a:'Its direction can change, so its velocity changes even though its speed stays constant.'},
    {q:'Derive v = u + at from the definition of acceleration.',a:'For constant acceleration, a = (v − u)/t. Multiply by t: at = v − u. Add u to both sides: v = u + at.'}
  ];
  const practice=[
    {q:'A bicycle changes its velocity from 3 m/s to 15 m/s in 6 s. Find its acceleration.',unit:'m/s²',ans:2,hint:'Find the change in velocity first, then divide by the elapsed time.',work:'a = (15 − 3)/6 = 2 m/s².'},
    {q:'A car travelling in the positive direction at 18 m/s comes to rest in 6 s. Find its signed acceleration.',unit:'m/s²',ans:-3,hint:'Final velocity is zero. Keep the sign of the change in velocity.',work:'a = (0 − 18)/6 = −3 m/s². The acceleration is opposite the direction of travel.'},
    {q:'A runner has an initial velocity of 2 m/s and accelerates uniformly at 1.5 m/s² for 4 s. Find the final velocity.',unit:'m/s',ans:8,hint:'Use the equation connecting u, v, a and t.',work:'v = u + at = 2 + (1.5 × 4) = 8 m/s.'},
    {q:'Starting from rest, a trolley accelerates uniformly at 3 m/s² for 4 s. Find its displacement.',unit:'m',ans:24,hint:'Use s = ut + ½at². The u term is zero.',work:'s = 0 × 4 + ½ × 3 × 4² = 24 m.'},
    {q:'A vehicle increases its velocity from 36 km/h to 72 km/h in 5 s. Find its acceleration.',unit:'m/s²',ans:2,hint:'Convert both velocities to m/s before using the acceleration formula.',work:'36 ÷ 3.6 = 10 m/s; 72 ÷ 3.6 = 20 m/s. a = (20 − 10)/5 = 2 m/s².'}
  ];
  const exams=[
    {year:2021,ref:'Q6(a)',paperPage:5,schemePage:11,marks:7,q:'Define acceleration. Hence derive the expression v = u + at.',solution:'Acceleration is the rate of change of velocity. For constant acceleration, a = (v − u)/t. Multiplying by t gives at = v − u, so v = u + at.',points:[[3,'Correct definition of acceleration (or formula with quantities identified)'],[2,'Use a = (v − u)/t'],[2,'Rearrange to v = u + at']]},
    {year:2023,ref:'Q6(a)',paperPage:5,schemePage:11,marks:7,q:'An aircraft accelerates from rest to 290 km/h in 33 s. Express its average acceleration as a multiple of g, taking g = 9.8 m/s².',paraphrased:true,solution:'Convert: 290 ÷ 3.6 = 80.56 m/s. Use a = (v − u)/t = (80.56 − 0)/33 = 2.44 m/s². Then a/g = 2.44/9.8 ≈ 0.25, so a ≈ 0.25g.',points:[[2,'Convert to 80.56 m/s'],[2,'Use the appropriate equation, v = u + at or equivalent'],[2,'Find 2.44 m/s²'],[1,'Give the result as approximately 0.25g']]}
  ];
  let key='uc-study-v1:guest-v2';
  const blank=()=>({subject:'Physics',notes:{},read:false,recall:{},practice:{},exam:{}});
  let state=blank(), storageOK=true;
  try {const saved=JSON.parse(localStorage.getItem(key)||'null');if(saved&&typeof saved==='object'){state={...state,...saved};for(const k of ['notes','recall','practice','exam'])if(!state[k]||typeof state[k]!=='object')state[k]={};}}catch{}
  if(!subjects.some(s=>s[0]===state.subject))state.subject='Physics';
  let subject=state.subject, mode=subject==='Physics'?'Learn':'Notes', cursor=0, search='', opened=false;
  const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));storageOK=true}catch{storageOK=false} const info=$('sStorage');if(info)info.textContent=storageOK?'Saved on this device.':'Storage unavailable — changes last for this session.'};
  const source=(url,label)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+' ↗</a>';
  const correct=(o,n)=>Array.from({length:n},(_,i)=>o[i]).filter(x=>x===true).length;
  const examMarks=()=>exams.reduce((sum,e,i)=>sum+(state.exam[i]?.score??0),0);
  const modes=['Learn','Recall','Practice','Exam','Progress','Notes'];
  function matches(s){return !search||s[0].toLowerCase().includes(search)||(s[0]==='Physics'&&('acceleration motion forces mechanics linear kinematics velocity'.includes(search)));}
  function renderNav(){
    const items=subjects.filter(matches);
    $('sSubjects').innerHTML=items.map(([name,level])=>'<button type="button" class="study-subject" data-subject="'+name+'" aria-pressed="'+(subject===name)+'"><span>'+name+'</span><small>'+level+'</small></button>'+(subject===name&&name==='Physics'?'<button type="button" class="study-topic" data-mode="Learn">↳ Acceleration</button>':'')).join('');
    $('sSubjectSelect').innerHTML=items.length?items.map(([name,level])=>'<option value="'+name+'">'+name+' · '+level+'</option>').join(''):'<option value="">No matches</option>';
    $('sSubjectSelect').value=items.some(s=>s[0]===subject)?subject:'';
    $('sSubjectSelect').disabled=!items.length;
    $('sNavStatus').textContent=search?(items.length?items.length+' matching subject'+(items.length===1?'':'s'):'No matching topics'):'';
  }
  function selectSubject(name){
    if(!subjects.some(s=>s[0]===name))return;
    subject=name;state.subject=name;mode=name==='Physics'?'Learn':'Notes';cursor=0;save();render();
  }
  function selectMode(name){
    if(!(subject==='Physics'?modes:['Notes']).includes(name))return;
    mode=name;cursor=0;render();
  }
  function header(){
    $('sTopicHeader').innerHTML=subject==='Physics'?'<p class="study-path">Physics · Forces and Motion · 1.1</p><h2>Acceleration</h2><p class="study-subtitle">Higher Level • Particle motion in a straight line</p>':'<p class="study-path">Leaving Certificate · '+subjects.find(s=>s[0]===subject)[1]+'</p><h2>'+subject+'</h2><p class="study-subtitle">Personal notes</p>';
    $('sModes').innerHTML=(subject==='Physics'?modes:['Notes']).map(m=>'<button type="button" data-mode="'+m+'" aria-pressed="'+(m===mode)+'">'+m+'</button>').join('');
  }
  function learning(){
    return `<div class="study-reading">
      <div class="study-summary"><h3>The idea in one sentence</h3><p class="study-intro">Acceleration tells you how quickly <strong>velocity changes</strong>. It is not how fast you are moving.</p></div>
      <div class="study-grid">
       <section class="study-card"><h3>Exam definition</h3><p><strong>Acceleration is the rate of change of velocity.</strong></p><p class="study-muted">A vector quantity: it has magnitude and direction.</p></section>
       <section class="study-card"><h3>Formula</h3><div class="study-equation">a = (v − u) / t</div><div class="study-symbols"><div><b>a</b> acceleration (m/s²)</div><div><b>v</b> final velocity (m/s)</div><div><b>u</b> initial velocity (m/s)</div><div><b>t</b> elapsed time (s)</div></div></section>
      </div>
      <section class="study-card">
       <h3>See it happen</h3><p>A vehicle starts at 10 m/s. Change its acceleration and watch its velocity after each second.</p>
       <div class="study-inline"><label for="sAcceleration">Acceleration (m/s²)</label><strong id="sAccelValue">2</strong></div>
       <input class="study-range" type="range" id="sAcceleration" min="-2" max="4" step="1" value="2">
       <div class="study-diagrams">
        <svg id="sMotion" class="study-figure" viewBox="0 0 360 112" role="img" aria-label="Velocity arrows at successive seconds"></svg>
        <svg id="sGraph" class="study-figure" viewBox="0 0 360 218" role="img" aria-label="Velocity against time"></svg>
       </div>
       <p id="sGraphText" aria-live="polite"></p>
       <p class="study-muted">The slope of a velocity–time graph is acceleration. The signed area under it is displacement.</p>
      </section>
      <section class="study-card"><h3>Worked example</h3><p>A cyclist moves at 4 m/s, then reaches 12 m/s in 4 s. Calculate the average acceleration.</p><div class="study-step">1. Write down: u = 4, v = 12, t = 4.</div><div class="study-step">2. Choose: a = (v − u) / t.</div><div class="study-step">3. Substitute: a = (12 − 4) / 4 = 2 m/s².</div><p>Meaning: velocity increases by 2 m/s each second if acceleration is constant.</p>
       <details class="study-detail"><summary>Try one with help</summary><p>A car goes from 5 to 20 m/s in 5 s. What is its acceleration?</p><details class="study-detail"><summary>Hint</summary><p>Change = 20 − 5; divide by 5 s.</p></details><details class="study-detail"><summary>Solution</summary><p>15 ÷ 5 = <strong>3 m/s²</strong>.</p></details></details>
      </section>
      <section class="study-card"><h3>Choose the right equation</h3><p>For constant acceleration, choose an equation containing your known quantities and the unknown.</p><table class="study-formula-table"><thead><tr><th>Equation</th><th>Useful when you don't need</th></tr></thead><tbody><tr><td>v = u + at</td><td>Displacement s</td></tr><tr><td>s = ut + ½at²</td><td>Final velocity v</td></tr><tr><td>v² = u² + 2as</td><td>Time t</td></tr></tbody></table>
      <details class="study-detail"><summary>Derive the equations</summary><p>Start from a = (v − u)/t. Rearrange: v = u + at.</p><p>With constant acceleration, the area under the velocity–time graph gives s = (u + v)t/2. Substitute v = u + at to get s = ut + ½at².</p><p>Alternatively, for a ≠ 0, replace t in s = (u + v)t/2 with (v − u)/a. Then 2as = (u + v)(v − u) = v² − u², giving v² = u² + 2as. When a = 0, v = u and the last equation still holds.</p></details></section>
      <section class="study-card"><h3>Common mistakes</h3><ul><li>Velocity and speed are not identical: velocity has direction.</li><li>Negative acceleration does not always mean slowing down; it depends on velocity's direction.</li><li>Convert km/h to m/s by dividing by 3.6.</li><li>Show the equation, substitution, answer and unit.</li></ul></section>
      <p class="study-source">Curriculum: ${source(spec,'NCCA Physics specification, Strand 1.1')} (2025 specification). This first topic is not the whole strand.</p>
      <div class="study-actions"><button type="button" class="study-primary" data-action="read">${state.read?'Notes reviewed · Start recall':'Mark reviewed & start recall'}</button><button type="button" data-mode="Practice">Go to practice</button></div>
    </div>`;
  }
  function draw(){
    const input=$('sAcceleration');if(!input)return;const a=Number(input.value), v=t=>10+a*t;
    $('sAccelValue').textContent=String(a);
    let motion='<path d="M22 84H340" stroke="#696b73" stroke-width="1"/>';
    [0,1,2,3,4,5].forEach((t,i)=>{
      const x=29+i*56, len=v(t)*1.25, y=47;
      motion+='<rect x="'+(x-6)+'" y="77" width="12" height="8" fill="#c6c8cf"/><text x="'+x+'" y="101" text-anchor="middle">'+t+' s</text>';
      if(len>0)motion+='<path d="M'+(x-16)+' '+y+'h'+len+'" stroke="#bce3d0" stroke-width="2"/><path d="M'+(x-16+len)+' '+y+'l-5 -4v8z" fill="#bce3d0"/>';
      motion+='<text x="'+x+'" y="27" text-anchor="middle">'+v(t)+'</text>';
    });
    motion+='<text x="180" y="13" text-anchor="middle" fill="#a8abb2">velocity (m/s) • snapshots</text>';
    $('sMotion').innerHTML=motion;
    const px=t=>53+t*53, py=n=>177-n*4.85;
    let graph='';
    for(let n=0;n<=30;n+=5)graph+='<path d="M53 '+py(n)+'H318" stroke="#373a42"/><text x="43" y="'+(py(n)+4)+'" text-anchor="end">'+n+'</text>';
    for(let t=0;t<=5;t++)graph+='<path d="M'+px(t)+' 31V177" stroke="#373a42"/><text x="'+px(t)+'" y="195" text-anchor="middle">'+t+'</text>';
    graph+='<path d="M53 31V177H318" fill="none" stroke="#b7bac2"/><text x="180" y="213" text-anchor="middle" class="chartLabel">Time (s)</text><text x="14" y="104" transform="rotate(-90 14 104)" text-anchor="middle" class="chartLabel">Velocity (m/s)</text>';
    graph+='<path d="M'+px(0)+' '+py(v(0))+' L'+px(5)+' '+py(v(5))+' L318 177H53Z" fill="#bce3d013"/><path d="M'+px(0)+' '+py(v(0))+' L'+px(5)+' '+py(v(5))+'" stroke="#bce3d0" stroke-width="2.5"/>';
    [0,5].forEach(t=>graph+='<circle cx="'+px(t)+'" cy="'+py(v(t))+'" r="3.5" fill="#bce3d0"/>');
    $('sGraph').innerHTML=graph;
    $('sGraphText').innerHTML='<strong>After 5 s: '+v(5)+' m/s.</strong> '+(a===0?'Velocity stays unchanged.':a<0?'Velocity decreases by '+Math.abs(a)+' m/s each second.':'Velocity increases by '+a+' m/s each second.')+' Slope = '+a+' m/s².';
  }
  function pager(n){return '<div class="study-actions"><button type="button" data-action="prev" '+(cursor===0?'disabled':'')+'>Previous</button><button type="button" data-action="next" '+(cursor===n-1?'disabled':'')+'>Next question</button></div>'}
  function recallPage(){
    const item=recall[cursor], rated=state.recall[cursor];
    return '<div class="study-reading"><div class="study-inline"><h3>Written recall</h3><small id="sModeScore">'+correct(state.recall,recall.length)+' / '+recall.length+' correct</small></div><p class="study-muted">Answer without your notes, then compare and self-mark honestly.</p><section class="study-card"><p class="study-path">Question '+(cursor+1)+' of '+recall.length+'</p><h3>'+item.q+'</h3><label for="sWritten">Your answer</label><textarea id="sWritten" placeholder="Write from memory…"></textarea><div class="study-actions"><button type="button" class="study-primary" data-action="reveal">Reveal answer</button></div><div id="sReveal" class="study-answer" hidden><p><strong>Model answer</strong></p><p>'+item.a+'</p><div class="study-actions"><button type="button" data-action="recall-correct">Got it</button><button type="button" data-action="recall-retry">Needs review</button></div><p id="sFeedback" class="study-muted" aria-live="polite"></p></div>'+(rated===undefined?'':'<p class="study-muted">Last result: '+(rated?'correct':'needs review')+'</p>')+'</section>'+pager(recall.length)+'</div>';
  }
  function practicePage(){
    const item=practice[cursor], rated=state.practice[cursor];
    return '<div class="study-reading"><div class="study-inline"><h3>Independent practice</h3><small id="sModeScore">'+correct(state.practice,practice.length)+' / '+practice.length+' correct</small></div><p class="study-muted">Original practice questions — not past exam questions. Write your working separately, then check the result.</p><section class="study-card"><p class="study-path">Question '+(cursor+1)+' of '+practice.length+'</p><h3>'+item.q+'</h3><form id="sPracticeForm"><label for="sNumber">Numerical answer ('+item.unit+')</label><input id="sNumber" type="number" step="any" required placeholder="Enter your answer"><div class="study-actions"><button class="study-primary" type="submit">Check answer</button><button type="button" data-action="solution">Show solution</button></div></form><details class="study-detail"><summary>Need a hint?</summary><p>'+item.hint+'</p></details><div id="sFeedback" class="study-answer" role="status"></div>'+(rated===undefined?'':'<p class="study-muted">Last result: '+(rated?'correct':'needs review')+'</p>')+'</section>'+pager(practice.length)+'</div>';
  }
  function examPage(){
    const item=exams[cursor], saved=state.exam[cursor];
    return '<div class="study-reading"><div class="study-inline"><h3>Real exam questions</h3><small id="sModeScore">'+examMarks()+' / 14 marks logged</small></div><p class="study-muted">These are actual Higher Level past-paper items from the previous specification, selected for relevance to the new curriculum. Not predictions of your 2028 paper.</p><section class="study-card"><p class="study-path">'+item.year+' · Higher Level · '+item.ref+' · '+item.marks+' marks'+(item.paraphrased?' · paraphrased':'')+'</p><h3>'+item.q+'</h3><p class="study-source">'+source(base+'Papers/'+item.year+'.pdf#page='+item.paperPage,'Original exam paper')+' &nbsp;·&nbsp; '+source(base+'Marking%20Schemes/'+item.year+'.pdf#page='+item.schemePage,'Official marking scheme')+'</p><label for="sWritten">Show your working</label><textarea id="sWritten" placeholder="Write your full exam answer…" rows="5">'+escape(saved?.draft||'')+'</textarea><div class="study-actions"><button type="button" class="study-primary" data-action="exam-reveal">Show marking guide</button></div><div id="sReveal" class="study-answer" hidden><p><strong>Worked answer</strong></p><p>'+item.solution+'</p><p>Self-mark using these points adapted from the published scheme:</p><div class="study-points">'+item.points.map(([n,p],i)=>'<label><input type="checkbox" class="sMark" value="'+n+'" '+(saved?.checked?.includes(i)?'checked':'')+'><span>'+escape(p)+' <strong>('+n+')</strong></span></label>').join('')+'</div><p class="study-muted">Check the original scheme for full examiner guidance and any deductions.</p><div class="study-actions"><button type="button" data-action="exam-save">Record marks</button></div><p id="sFeedback" role="status" class="study-muted"></p></div>'+(saved?.score===undefined?'':'<p class="study-muted">Last recorded: '+saved.score+' / '+item.marks+' marks (self-marked)</p>')+'</section>'+pager(exams.length)+'</div>';
  }
  function notesPage(){
    return '<div class="study-reading"><h3>My notes</h3><p class="study-muted">'+(subject==='Physics'?'Your own notes and reminders for Physics.':'The guided course for this subject has not been added yet. You can already write your own notes.')+'</p><label for="sNotes">'+subject+' notes</label><textarea id="sNotes" rows="12" placeholder="Write or paste class notes here…">'+escape(state.notes[subject]||'')+'</textarea><p id="sStorage" class="study-source">'+(storageOK?'Saved on this device automatically.':'Storage unavailable — changes last for this session.')+'</p></div>';
  }
  function progressPage(){
    const rows=[['Notes',state.read?'Reviewed':'Not reviewed',state.read?100:0,'Learn'],['Recall',correct(state.recall,recall.length)+' / '+recall.length+' correct',100*correct(state.recall,recall.length)/recall.length,'Recall'],['Practice',correct(state.practice,practice.length)+' / '+practice.length+' correct',100*correct(state.practice,practice.length)/practice.length,'Practice'],['Past papers',examMarks()+' / 14 marks',100*examMarks()/14,'Exam']];
    const retry=[...recall.map((x,i)=>({x,i,m:'Recall',miss:state.recall[i]===false})),...practice.map((x,i)=>({x,i,m:'Practice',miss:state.practice[i]===false})),...exams.map((x,i)=>({x,i,m:'Exam',miss:state.exam[i]?.score!==undefined&&state.exam[i].score<x.marks}))].filter(x=>x.miss);
    return '<div class="study-reading"><h3>Acceleration progress</h3><p class="study-muted">Local record of your latest results, not a Leaving Cert grade.</p><section class="study-card">'+rows.map(([name,label,pct,m])=>'<div class="study-stat"><span>'+name+'</span><strong>'+label+'</strong></div><div class="study-progress"><span style="width:'+pct+'%"></span></div>').join('')+'</section><section class="study-card"><h3>Review mistakes</h3>'+(retry.length?retry.map(r=>'<div class="study-stat"><span>'+escape(r.x.q)+'</span><button type="button" data-retry="'+r.m+':'+r.i+'">Retry</button></div>').join(''):'<p class="study-muted">No mistakes logged yet. Start recall or practice to build your review list.</p>')+'</section><p class="study-source">Results and personal notes are stored in this browser only.</p></div>';
  }
  function render(){
    renderNav();header();
    $('sContent').innerHTML=({Learn:learning,Recall:recallPage,Practice:practicePage,Exam:examPage,Progress:progressPage,Notes:notesPage})[mode]();
    $('sContent').scrollTop=0;draw();
    if(mode==='Notes')$('sNotes').addEventListener('input',e=>{state.notes[subject]=e.target.value;save()});
    if(mode==='Exam')$('sWritten').addEventListener('input',e=>{state.exam[cursor]={...state.exam[cursor],draft:e.target.value};save()});
    if(mode==='Practice')$('sPracticeForm').addEventListener('submit',e=>{e.preventDefault();const n=$('sNumber').valueAsNumber;if(!Number.isFinite(n))return;const item=practice[cursor],ok=Math.abs(n-item.ans)<=Math.max(.0001,Math.abs(item.ans)*.005);state.practice[cursor]=ok;save();$('sModeScore').textContent=correct(state.practice,practice.length)+' / '+practice.length+' correct';$('sFeedback').innerHTML='<div class="study-result '+(ok?'is-right':'is-wrong')+'">'+(ok?'Correct!':'Not quite — compare your working.')+'</div><p>'+item.work+'</p>';});
  }
  root.addEventListener('click',e=>{
    const button=e.target.closest('button');if(!button||button.disabled)return;
    if(typeof playClick==='function')playClick();
    if(button.id==='sBack'){if(history.state?.fromDashboard)returnToMenu();else openLibrary();return}
    if(button.dataset.subject){selectSubject(button.dataset.subject);return}
    if(button.dataset.mode){selectMode(button.dataset.mode);return}
    if(button.dataset.retry){const [m,i]=button.dataset.retry.split(':');mode=m;cursor=Number(i);render();return}
    switch(button.dataset.action){
      case 'read':state.read=true;save();selectMode('Recall');break;
      case 'prev':if(cursor>0){cursor--;render()}break;
      case 'next':if(cursor<({Recall:recall.length,Practice:practice.length,Exam:exams.length}[mode]||1)-1){cursor++;render()}break;
      case 'reveal':case 'exam-reveal':$('sReveal').hidden=false;button.hidden=true;break;
      case 'recall-correct':case 'recall-retry':state.recall[cursor]=button.dataset.action==='recall-correct';save();$('sModeScore').textContent=correct(state.recall,recall.length)+' / '+recall.length+' correct';$('sFeedback').textContent=state.recall[cursor]?'Correct recorded.':'Added to your review list.';break;
      case 'solution':$('sFeedback').innerHTML='<p><strong>Solution</strong></p><p>'+practice[cursor].work+'</p><p class="study-muted">This does not count as a correct attempt.</p>';break;
      case 'exam-save':{const checked=[...root.querySelectorAll('.sMark')].flatMap((x,i)=>x.checked?[i]:[]);const score=checked.reduce((s,i)=>s+exams[cursor].points[i][0],0);state.exam[cursor]={...state.exam[cursor],checked,score};save();$('sModeScore').textContent=examMarks()+' / 14 marks logged';$('sFeedback').textContent='Saved '+score+' / '+exams[cursor].marks+' marks.';break;}
    }
  });
  root.addEventListener('input',e=>{if(e.target.id==='sAcceleration')draw()});
  $('sSearch').addEventListener('input',e=>{search=e.target.value.trim().toLowerCase();const found=subjects.filter(matches);if(found.length&&!found.some(s=>s[0]===subject))selectSubject(found[0][0]);else renderNav()});
  $('sSubjectSelect').addEventListener('change',e=>selectSubject(e.target.value));
  root.addEventListener('keydown',e=>{if(e.key==='Escape')openLibrary()});
  window.selectStudyAccount=next=>{
    const account=next===questStore.guestKey?'guest-v2':next.split(':').slice(1).join(':');
    key='uc-study-v1:'+account;state=blank();
    try{const saved=JSON.parse(localStorage.getItem(key)||(questStore.founder&&localStorage.getItem('uc-study-v1'))||'null');if(saved&&typeof saved==='object')state={...state,...saved}}catch{}
    subject=subjects.some(s=>s[0]===state.subject)?state.subject:'Physics';mode=subject==='Physics'?'Learn':'Notes';cursor=0;search='';$('sSearch').value='';render();
  };
  window.refreshStudy=()=>{if(!opened){render();opened=true}};
  render();
})();
