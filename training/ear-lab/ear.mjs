import {variants,modes,levels,dayKey,midiToHz,questionFor,scoreResponse,record,readRecords,readBests,personalBest} from './engine.mjs';
const $=id=>document.getElementById(id),params=new URLSearchParams(location.search);
const storage={getItem:k=>window.localStorage.getItem(k),setItem:(k,v)=>window.localStorage.setItem(k,v)};
const el=(tag,text,cls)=>{let e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
for(const v of variants){const option=el('option',v.name);option.value=v.id;$('variant').append(option)}
$('variant').value=variants.some(v=>v.id===params.get('variant'))?params.get('variant'):'intervals';
if(modes.includes(params.get('mode')))$('mode').value=params.get('mode');
if(levels.includes(params.get('level')))$('level').value=params.get('level');
let session=null,q=null,answers=[],answered=false,played=false,context=null,sources=[],timer=0,generation=0;
function lobby(){
 const v=variants.find(v=>v.id===$('variant').value);$('variant-description').textContent=v.description;
 const best=personalBest(readBests(storage),v.id,$('level').value,$('mode').value);
 $('best-record').textContent=$('mode').value==='unlimited'?'Unlimited results are practice history, not ranked.':best==null?'Personal best: unplayed':`Personal best: ${best}/10`;
}
for(const id of ['variant','mode','level'])$(id).addEventListener('change',lobby);function volume(value){$('volume').value=value;$('play-volume').value=value;$('volume-text').textContent=value+'%';$('play-volume-text').textContent=value+'%'}$('volume').oninput=()=>volume($('volume').value);$('play-volume').oninput=()=>volume($('play-volume').value);
function stopAudio(){generation++;clearTimeout(timer);for(const source of sources)try{source.stop()}catch{};sources=[];document.querySelector('.audio-stage').classList.remove('playing')}
function start(){
 stopAudio();const variant=$('variant').value,mode=$('mode').value,level=$('level').value;
 const startedDay=dayKey(),seed=mode==='daily'?['ear-v2-utc',startedDay,variant,level].join(':'):Array.from(crypto.getRandomValues(new Uint32Array(2))).join(':');
 session={variant,mode,level,seed,index:0,startedDay};answers=[];document.querySelector('.ear-layout').classList.add('playing');
 $('welcome').hidden=$('results').hidden=$('records').hidden=true;$('play-area').hidden=false;
 const u=new URL(location.href);u.searchParams.set('variant',variant);u.searchParams.set('mode',mode);u.searchParams.set('level',level);history.replaceState(null,'',u.href);renderQuestion();$('listen').focus({preventScroll:true});
}
function renderQuestion(){
 stopAudio();answered=played=false;q=questionFor(session.variant,session.level,session.seed,session.index);
 $('question').textContent=q.question;$('counter').textContent=session.mode==='unlimited'?'Question '+(session.index+1):`Question ${session.index+1}/10`;$('score').textContent=answers.filter(a=>a.correct).length+' correct';
 $('listen').disabled=false;$('listen').textContent='Listen';$('audio-status').textContent='Press Listen to hear the tones.';$('audio-status').className='';$('feedback').hidden=true;$('next').disabled=true;
 $('choices').replaceChildren();q.choices.forEach((value,i)=>{const b=el('button',null,'choice');b.type='button';b.disabled=true;b.append(el('span',String(i+1),'num'),el('span',value));b.onclick=()=>respond(value);$('choices').append(b)});
}
async function listen(){
 if(!q||!session)return;stopAudio();const my=generation;
 const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio){$('audio-status').textContent='Audio playback is not supported on this browser.';$('audio-status').className='error';return}
 if(Number($('volume').value)===0){$('audio-status').textContent='Increase tone volume to hear this exercise.';$('audio-status').className='error';return}
 try{
  context??=new Audio();await context.resume();if(my!==generation)return;if(context.state!=='running')throw Error('Audio unavailable');
  const start=context.currentTime+.04,volume=Number($('volume').value)/100,simultaneous=session.variant==='triads'?3:1;
  for(const t of q.tones){
   const osc=context.createOscillator(),gain=context.createGain(),begin=start+t.start,end=begin+t.duration;
   osc.type='sine';osc.frequency.setValueAtTime(midiToHz(t.midi),begin);gain.gain.setValueAtTime(0,begin);
   gain.gain.linearRampToValueAtTime(Math.min(.12,.12*volume*t.weight/Math.sqrt(simultaneous)),begin+Math.min(.015,t.duration/4));
   gain.gain.linearRampToValueAtTime(0,end);osc.connect(gain);gain.connect(context.destination);osc.start(begin);osc.stop(end+.004);
   osc.onended=()=>{try{osc.disconnect();gain.disconnect()}catch{}};sources.push(osc);
  }
  $('audio-status').textContent='Listening…';$('audio-status').className='';$('listen').textContent='Replay';
  document.querySelector('.audio-stage').classList.add('playing');
  const duration=Math.max(...q.tones.map(t=>t.start+t.duration))+.1;
  timer=setTimeout(()=>{if(my!==generation)return;sources=[];document.querySelector('.audio-stage').classList.remove('playing');played=true;$('audio-status').textContent=answered?'Replay complete.':'Sound played. Choose your answer.';if(!answered)for(const b of $('choices').querySelectorAll('button'))b.disabled=false},duration*1000);
 }catch(e){if(my===generation){stopAudio();$('audio-status').textContent='Could not start audio. Check playback and tap Listen again.';$('audio-status').className='error'}}
}
function respond(value){
 if(!session||!q||!played||answered)return;
 const correct=scoreResponse(q,value);answered=true;answers.push({correct,value,expected:q.answer});$('score').textContent=answers.filter(a=>a.correct).length+' correct';
 [...$('choices').children].forEach((b,i)=>{b.disabled=true;if(q.choices[i]===q.answer)b.classList.add('right');else if(q.choices[i]===value)b.classList.add('wrong')});
 $('feedback').replaceChildren(el('strong',correct?'Correct!':'Correct answer: '+q.answer,correct?'correct-text':'wrong-text'),el('span',q.explain));$('feedback').hidden=false;
 $('next').disabled=false;$('next').textContent=session.mode!=='unlimited'&&session.index===9?'See result ›':'Next question ›';$('next').focus({preventScroll:true});
}
function finish(){
 if(!session)return;stopAudio();const [year,month,day]=session.startedDay.split('-').map(Number);const saved=record(storage,session,answers,new Date(Date.UTC(year,month-1,day)));const r=saved.result;$('play-area').hidden=true;$('results').hidden=false;
 const b=el('div',null,'result-card');b.append(el('b',r.correct+' / '+r.count),el('span',r.count?r.accuracy+'% correct':'No answers recorded.'));$('result-summary').replaceChildren(b);
 const missed=[...new Set(answers.filter(x=>!x.correct).map(x=>x.expected))];
 if(missed.length)$('result-summary').append(el('p','Revisit: '+missed.join(' · ')+'. Listen again with fresh tones after a break.'));
 else if(r.count)$('result-summary').append(el('p','All answered items correct in this recognition session. Try fresh tones later; this does not prove absolute pitch.'));
 
 $('saved-status').textContent=!r.count?'No record saved.':saved.saved?(session.mode==='daily'?'Daily practice result saved for '+session.startedDay+' (UTC date).':'This local practice result is saved.'):'Storage unavailable; this record was not saved.';
 if(session.hidden)$('saved-status').textContent+=' Page was hidden; result is practice only, not a personal best.';$('counter').textContent='Session complete';session=null;lobby();$('again').focus({preventScroll:true});
}
$('start').onclick=start;$('listen').onclick=listen;$('next').onclick=()=>{if(!answered)return;if(session.mode!=='unlimited'&&session.index===9||session.index>=999){finish();return}session.index++;renderQuestion();$('listen').focus({preventScroll:true})};
$('finish').onclick=()=>finish();$('again').onclick=start;$('change-settings').onclick=()=>{document.querySelector('.ear-layout').classList.remove('playing');$('results').hidden=true;$('welcome').hidden=false;$('counter').textContent='Not started';$('start').focus()};
$('record-toggle').onclick=()=>{if(session){finish()}stopAudio();document.querySelector('.ear-layout').classList.add('playing');$('welcome').hidden=$('play-area').hidden=$('results').hidden=true;$('records').hidden=false;$('counter').textContent='Personal history';const list=$('record-list');list.replaceChildren();const records=readRecords(storage);for(const r of records.slice(0,20)){const row=el('div',null,'record-row'),label=el('span',variants.find(v=>v.id===r.variant).name);label.append(el('small',r.date+' · '+r.level+' · '+r.mode+(r.mode==='daily'&&r.dailyBasis!=='utc-v2'?' · legacy local date':'')));row.append(label,el('b',r.correct+'/'+r.count));list.append(row)}if(!records.length)list.append(el('p','No practice records yet.'));$('return-arena').focus({preventScroll:true})};
$('return-arena').onclick=()=>{document.querySelector('.ear-layout').classList.remove('playing');$('records').hidden=true;$('welcome').hidden=false;$('counter').textContent='Not started';$('start').focus({preventScroll:true})};
addEventListener('keydown',e=>{if(!session||e.ctrlKey||e.altKey||e.metaKey||e.repeat||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;const i=Number(e.key)-1;if(i>=0&&i<q.choices.length&&played&&!answered){e.preventDefault();respond(q.choices[i])}});
addEventListener('pagehide',stopAudio);document.addEventListener('visibilitychange',()=>{if(document.hidden){stopAudio();if(session){session.hidden=true;played=false;$('audio-status').textContent='Paused. Press Listen again.';if(!answered)for(const b of $('choices').querySelectorAll('button'))b.disabled=true}}});lobby();if(params.get('start')==='1')start();
