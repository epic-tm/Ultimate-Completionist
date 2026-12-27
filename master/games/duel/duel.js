'use strict';
const API='/api/duels/v1',KEY='uc.master.private-duel.v1';
const screen=document.querySelector('#screen'),status=document.querySelector('#server-status'),notice=document.querySelector('#offline'),live=document.querySelector('#live');
let identity=null,state=null,phaseKey='',busy=false,polling=false,connected=true,requestEpoch=0,localDeadline=0,lobbyDeadline=0;
function el(tag,props={},...children){const e=document.createElement(tag);for(const [k,v] of Object.entries(props)){if(k==='class')e.className=v;else if(k==='on')e.addEventListener('click',v);else if(k==='text')e.textContent=v;else if(k==='disabled')e.disabled=v;else e.setAttribute(k,String(v));}for(const c of children.flat())if(c!=null)e.append(typeof c==='string'?document.createTextNode(c):c);return e}
const button=(text,fn,cls='')=>el('button',{type:'button',class:cls,on:fn,text});
const p=(text,cls='')=>el('p',{class:cls,text});
function readIdentity(){try{const x=JSON.parse(sessionStorage.getItem(KEY)||'null');if(x&&/^[A-HJ-NP-Z2-9]{8}$/.test(x.room)&&/^[A-Za-z0-9_-]{43}$/.test(x.token))return x;}catch{}return null}
function remember(value){identity=value;try{if(value)sessionStorage.setItem(KEY,JSON.stringify(value));else sessionStorage.removeItem(KEY)}catch{}}
function error(text){const e=document.querySelector('#error');if(e)e.textContent=text;else{notice.hidden=false;notice.textContent=text}}
function setConnection(ok,msg=''){const changed=connected!==ok;connected=ok;notice.hidden=ok;if(ok)notice.replaceChildren();else if(changed||!notice.firstChild){notice.replaceChildren(p(msg||'Connection interrupted. Reconnecting…'),button('Forget local room',()=>{if(confirm('Forget this room on this browser? The server may mark it disconnected.'))home()}));}let submit=document.querySelector('#submit-answer');if(submit)submit.disabled=busy||!ok||state?.submitted||performance.now()>=localDeadline;}
async function call(action,body={},{get=false,publicAction=false}={}){
 const headers={'Accept':'application/json'};if(!publicAction&&identity)headers.Authorization='Bearer '+identity.token;
 if(!get)headers['Content-Type']='application/json';
 let res,data;try{res=await fetch(API+'/'+action+(get?'?room='+encodeURIComponent(body.room):''),{method:get?'GET':'POST',headers,body:get?undefined:JSON.stringify(body),cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(6000)});data=await res.json()}catch{throw Object.assign(new Error('Local duel server unavailable. Run tools/serve-duel-review.py and use its loopback URL.'),{network:true})}
 if(!res.ok)throw Object.assign(new Error(data.error||'Request rejected.'),{status:res.status});
 if(!data.state||typeof data.state.phase!=='string')throw Object.assign(new Error('Unexpected server response.'),{network:true});
 return data;
}
function update(s){
 const previous=state;state=s;setConnection(true);
 localDeadline=performance.now()+Math.max(0,s.remainingMs||0);lobbyDeadline=performance.now()+Math.max(0,s.roomExpiresMs||0);
 const key=[s.phase,s.number,s.submitted,s.you,s.players.length,...s.players.flatMap(x=>[x.ready,x.connected,x.score])].join(':');
 if(key!==phaseKey){phaseKey=key;render(previous)}
 status.textContent=s.players.filter(p=>p.connected).length+' / 2 connected players · '+(s.phase==='round'?'Playing':s.phase==='feedback'?'Round complete':s.phase==='lobby'?'Lobby':s.phase==='results'?'Finished':'Ended');
 tick()
}
function uiError(){return el('div',{id:'error',class:'error',role:'status'})}
function home(){
 requestEpoch++;state=null;phaseKey='';remember(null);setConnection(true);status.textContent='Local review · not connected';
 screen.replaceChildren(el('h2',{text:'Join a private room'}),p('Create a room, share its code with one other real player and start when both are ready.'),
  button('Create room',()=>enter('create',{}),'primary'),el('div',{class:'divider'}),el('label',{class:'label',for:'room-code',text:'Enter invitation code'}),
  el('form',{id:'join-form'},el('div',{class:'join-row'},el('input',{id:'room-code',name:'room',maxlength:8,placeholder:'8-character code',autocomplete:'off',spellcheck:'false',autocapitalize:'characters'}),el('button',{type:'submit',text:'Join room'}))),uiError());
 document.querySelector('#join-form').addEventListener('submit',e=>{e.preventDefault();const room=document.querySelector('#room-code').value.trim().toUpperCase();if(!/^[A-HJ-NP-Z2-9]{8}$/.test(room)){error('Enter the eight-character room code.');return}enter('join',{room})});
}
async function enter(action,body){
 if(busy)return;busy=true;const epoch=++requestEpoch;screen.querySelectorAll('button').forEach(b=>b.disabled=true);
 try{const data=await call(action,body,{publicAction:true});if(epoch!==requestEpoch)return;remember({room:data.state.room,token:data.token});phaseKey='';update(data.state);live.textContent='Room joined. You are player '+state.you;screen.querySelector('h2')?.focus();}catch(e){if(epoch===requestEpoch){error(e.message);screen.querySelectorAll('button').forEach(b=>b.disabled=false)}}finally{busy=false}
}
function players(s,showScores=false){const list=el('div',{class:'players',role:'group','aria-label':'Player seats'});for(let n=1;n<=2;n++){const q=s.players.find(x=>x.seat===n),me=s.you===n;list.append(el('div',{class:'player'+(me?' me':'')},el('div',{},p('Player '+n+(me?' (you)':'')),el('div',{class:'state'+(q?.ready&&q.connected?' ready':''),text:!q?'Waiting for a real player':!q.connected?'Disconnected':showScores?'Connected':q.ready?'Ready':'Not ready'})),showScores?el('span',{class:'score',text:q?String(q.score):'–'}):null))}return list}
function render(previous){
 const s=state;
 if(!s)return home();
 const focusBefore=document.activeElement?.id,oldInput=document.querySelector('#answer'),typed=oldInput?.value||'';
 const heading=el('h2',{id:'view-heading',tabindex:'-1',text:s.phase==='lobby'?'Private lobby':s.phase==='round'?'Arithmetic round':s.phase==='feedback'?'Round complete':s.phase==='results'?'Duel results':'Duel ended'});
 screen.replaceChildren(heading);
 if(s.phase==='lobby'){
  screen.append(el('p',{class:'label',text:'Invitation code'}),el('div',{class:'code-box'},el('strong',{class:'code',id:'invitation',text:s.room}),button('Copy code',async()=>{try{await navigator.clipboard.writeText(s.room);live.textContent='Room code copied';error('Room code copied.')}catch{error('Select and copy the displayed room code.')}})),players(s),
   p(s.players.length<2?'Share this code with one real player.':'Both players must be ready to start.','uc-muted'),el('p',{class:'state',id:'lobby-expiry',text:'Lobby expires in 5 minutes.'}),
   button(s.players.find(x=>x.seat===s.you)?.ready?'Cancel ready':'Ready',()=>act('ready',{ready:!s.players.find(x=>x.seat===s.you)?.ready}),'primary'),button('Leave room',leave,'leave'),uiError());
 }else if(s.phase==='round'){
  screen.append(el('div',{class:'round-head'},el('span',{text:'Round '+s.number+' / '+s.total}),el('span',{class:'timer',id:'timer',role:'timer','aria-label':'Time remaining'})),el('progress',{class:'bar',id:'progress',max:20000,value:s.remainingMs,'aria-label':'Time remaining'}),players(s,true),el('div',{class:'question',id:'question',text:s.prompt}));
  if(s.submitted)screen.append(p('Answer submitted. Waiting for the other player or time limit.','uc-gold'));
  else{const form=el('form',{id:'answer-form'},el('label',{class:'label',for:'answer',text:'Your whole-number answer'}),el('div',{class:'answer-row'},el('input',{id:'answer',inputmode:'numeric',autocomplete:'off',maxlength:7,placeholder:'Answer'}),el('button',{id:'submit-answer',type:'submit',text:'Submit'})));screen.append(form);const input=form.querySelector('input');if(previous?.number===s.number)input.value=typed;form.addEventListener('submit',e=>{e.preventDefault();const val=input.value.trim();if(!/^-?\d{1,6}$/.test(val)||Math.abs(Number(val))>100000){error('Enter a whole number.');return}if(performance.now()>=localDeadline){error('Time elapsed. Waiting for server.');return}act('answer',{round:s.number,answer:Number(val)})});if(previous?.number!==s.number||focusBefore==='answer')input.focus();}
  screen.append(button('Leave duel',leave,'leave'),uiError());
 }else if(s.phase==='feedback'){
  const feedback=s.feedback;const yours=feedback.players[s.you-1];screen.append(p('Round '+feedback.number+' / '+s.total,'uc-muted'),el('div',{class:'question',text:feedback.prompt.replace('?',String(feedback.correctAnswer))}),p(yours.correct?'Correct! +1 point':yours.answer==null?'No answer submitted':'Incorrect. Your answer: '+yours.answer,yours.correct?'correct':'wrong'),players(s,true),p('Next round starts automatically.','uc-muted'),button('Leave duel',leave,'leave'),uiError());live.textContent=yours.correct?'Correct answer.':'Round finished.';
 }else if(s.phase==='results'){
  const me=s.players[s.you-1],other=s.players.find(p=>p.seat!==s.you),outcome=me.score===other.score?'Tie':me.score>other.score?'You won':'Other player won';
  screen.append(p(outcome,'uc-gold'),el('div',{class:'result-score',id:'result-score',text:me.score+' : '+other.score}),p('Server-scored correct answers · equal points are a tie','uc-muted'),players(s,true));
  const table=el('table',{class:'history'},el('thead',{},el('tr',{},...['Question','Answer','You','Other'].map(v=>el('th',{scope:'col',text:v})))));const body=el('tbody');for(const r of s.results)body.append(el('tr',{},el('td',{text:r.prompt}),el('td',{text:String(r.correctAnswer)}),...([r.players[s.you-1],r.players[other.seat-1]].map(x=>el('td',{class:x.correct?'correct':'wrong',text:x.answer==null?'–':(x.correct?'✓ ':'× ')+String(x.answer)})))));table.append(body);screen.append(table,button('Back to room menu',home,'primary'));live.textContent=outcome;
 }else screen.append(p(s.reason||'Match no longer available.','uc-error'),p('No winner or record is awarded for an abandoned duel.','uc-muted'),button('Back to room menu',home,'primary'));
 if(s.phase!==previous?.phase&&s.phase!=='round')heading.focus();
}
async function act(action,extra){
 if(busy||!identity)return;if(!connected){error('Connection interrupted. Wait for reconnection or forget this room.');return}busy=true;const epoch=++requestEpoch;screen.querySelectorAll('button').forEach(b=>b.disabled=true);
 try{const data=await call(action,{room:identity.room,...extra});if(epoch===requestEpoch)update(data.state)}
 catch(e){if(epoch===requestEpoch){if(e.network)setConnection(false,e.message);error(e.message);if(e.status===401||e.status===404){home();error('Room ended or expired. Create a new room.')}}}
 finally{busy=false;screen.querySelectorAll('button').forEach(b=>b.disabled=false);tick()}
}
async function leave(){if(!confirm('Leave this private duel? An unfinished match will be abandoned.'))return;await act('leave',{});if(state?.phase==='abandoned')return;}
async function poll(){
 if(!identity||busy||polling)return;polling=true;const epoch=requestEpoch,who=identity;
 try{const data=await call('state',{room:who.room},{get:true});if(epoch===requestEpoch&&identity===who)update(data.state)}
 catch(e){if(epoch===requestEpoch&&identity===who){if(e.status===401||e.status===404){home();error('Room ended or expired. Create a new room.')}else setConnection(false,e.message)}}
 finally{polling=false}
}
function tick(){if(state?.phase==='lobby'){const e=document.querySelector('#lobby-expiry');if(e){const mins=Math.ceil(Math.max(0,lobbyDeadline-performance.now())/60000);e.textContent=mins?'Lobby expires in '+mins+' minute'+(mins===1?'':'s')+'.':'Lobby expiring…'}return}if(state?.phase!=='round')return;const left=Math.max(0,localDeadline-performance.now());const t=document.querySelector('#timer'),bar=document.querySelector('#progress'),submit=document.querySelector('#submit-answer');if(t)t.textContent=Math.ceil(left/1000)+'s';if(bar)bar.value=left;if(submit)submit.disabled=busy||!connected||left<=0||state.submitted;}
identity=readIdentity();if(identity){screen.append(el('h2',{text:'Reconnecting to your room…'}),button('Forget saved room',home));poll()}else home();
setInterval(poll,900);setInterval(tick,100);
