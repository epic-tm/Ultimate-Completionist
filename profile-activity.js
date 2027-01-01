/* Safe legacy Activity: existing public posts + canonical progression only.
 * No RPC probing, unsupported public-message/edit controls or invented data. */
(function(){'use strict';
const mounted=new WeakMap(),dayPattern=/^20\d\d-\d\d-\d\d$/;
function validDay(s){return dayPattern.test(s||'')&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s}
function timestamp(s){if(typeof s!=='string'||!validDay(s.slice(0,10))||!/^20\d\d-\d\d-\d\dT(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,9})?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/i.test(s))return NaN;return Date.parse(s)}
function dayOf(s){const n=timestamp(s);return Number.isFinite(n)?new Date(n).toISOString().slice(0,10):''}
function safeImage(raw){try{const u=new URL(String(raw));return u.protocol==='https:'&&u.hostname&&!u.username&&!u.password?u.href:''}catch{return ''}}
const identity=m=>({id:m?.id||'',name:String(m?.name||'Member').slice(0,80),avatar:m?.appearance?.avatar||m?.avatar||''});
function legacyEntries(member){return (Array.isArray(member?.posts)?member.posts:[]).filter(p=>p&&p.author===member.id&&typeof p.id==='string'&&typeof p.body==='string'&&Number.isFinite(timestamp(p.created))).map(p=>({...p,kind:'post',author:identity(member),day:dayOf(p.created),key:'post:'+p.id,sortAt:timestamp(p.created)}))}
function sorted(entries,progression,day){
 // Date-only achievement records never acquire a fabricated visible time.
 const rows=[...entries];for(const e of progression||[])if(e&&validDay(e.date)&&typeof e.id==='string'&&typeof e.name==='string')rows.push({...e,kind:'achievement',day:e.date,key:'achievement:'+e.id,sortAt:null});
 return [...new Map(rows.map(x=>[x.key,x])).values()].filter(e=>!day||e.day===day).sort((a,b)=>b.day.localeCompare(a.day)||(a.kind==='post'&&b.kind==='post'?b.sortAt-a.sortAt:a.kind==='post'?-1:b.kind==='post'?1:0)||a.key.localeCompare(b.key));
}
function mount(parent,options){const memberKey=JSON.stringify([options.uid||null,options.member?.id||null]),previous=mounted.get(parent);if(previous?.memberKey===memberKey&&previous.el.isConnected){previous.update(options);return previous}previous?.destroy();const state=create(parent,options,memberKey);mounted.set(parent,state);return state}
function destroy(parent){mounted.get(parent)?.destroy();mounted.delete(parent)}
function create(parent,initial,memberKey){
 let opts=initial,selected=validDay(opts.selectedDay)?opts.selectedDay:null,alive=true,composer=null,busy=false;
 const doc=parent.ownerDocument,add=(p,t,text='',cls='')=>{const el=doc.createElement(t);el.className=cls;el.textContent=text;p.append(el);return el};
 const el=add(parent,'section','','ucActivityRoot');el.setAttribute('aria-label','Profile activity');
 const compose=add(el,'div','','ucActivityComposer');
 const header=add(el,'div','','ucActivityHeader'),heading=add(header,'h2','Recent activity'),clearDay=add(header,'button','All activity','ucActivityQuiet');clearDay.type='button';clearDay.onclick=()=>opts.onClearDay?.();
 const notice=add(el,'p','','ucActivityService');notice.setAttribute('role','status');const status=add(el,'p','','ucActivityService');status.setAttribute('role','status');
 const feed=add(el,'div','','ucActivityFeed');
 const button=(p,label,action,cls='')=>{const b=add(p,'button',label,cls);b.type='button';b.onclick=action;return b};
 const own=()=>!!opts.uid&&opts.uid===opts.member?.id&&typeof opts.legacyTransport==='function';
 const current=()=>alive&&el.isConnected&&memberKey===JSON.stringify([opts.uid||null,opts.member?.id||null]);
 const accent=()=>/^#[0-9a-f]{6}$/i.test(opts.accent||'')?opts.accent:'#ffffff';
 function displayDay(day){return validDay(day)?new Intl.DateTimeFormat('en-IE',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(day+'T00:00:00Z')):''}
 function displayTime(time){const n=timestamp(time);if(!Number.isFinite(n))return '';const d=new Date(n);return new Intl.DateTimeFormat('en-IE',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(d)+' · '+d.toISOString().slice(11,16)}
 function text(parent,body){if(typeof opts.renderPost==='function')opts.renderPost(parent,body);else if(ucBiography.isPost(body))ucBiography.render(parent,body,{emojiText:opts.emojiText,kind:'post'});else ucAFM.render(parent,body,{emojiText:opts.emojiText,limit:4000})}
 function say(v=''){status.textContent=v;status.hidden=!v}
 function updateComposer(){
  if(selected||!own()){compose.hidden=true;if(!own()&&composer){composer=null;compose.replaceChildren()}return}
  compose.hidden=false;if(composer){composer.setAccent(accent());return}
  compose.replaceChildren();composer=ucBiography.editor(compose,'',{kind:'post',label:'Public post',placeholder:'Write something…',emojiText:opts.emojiText,emojiPicker:opts.emojiPicker,accent:accent(),renderLegacy:opts.renderPost});
  const footer=add(compose,'div','','ucActivityComposerFooter'),error=add(footer,'small','','ucActivityError');error.setAttribute('role','status');
  const publish=button(footer,'Post',async()=>{
   if(busy||!current()||!own()||selected)return;if(!composer.input.value.trim())return composer.input.focus();let body;try{body=composer.value()}catch(e){error.textContent=e.message;return}
   busy=true;publish.disabled=true;error.textContent='';
   try{const response=await opts.legacyTransport('create',{profile:opts.member.id,body},opts.uid);if(!current())return;composer=null;compose.replaceChildren();updateComposer();draw();say(response?.refreshed===false?'Post saved. Reopen Activity to refresh.':'')}
   catch(e){if(current())error.textContent=e?.message||'Post was not confirmed. Reopen Activity before retrying.'}
   finally{busy=false;if(current())compose.querySelector('.ucPublish')?.removeAttribute('disabled');if(current()&&compose.querySelector('.ucPublish'))compose.querySelector('.ucPublish').disabled=!composer?.input.value.trim()}
  },'ucActivityPrimary ucPublish');publish.setAttribute('aria-label','Publish');publish.disabled=!composer.input.value.trim();
  composer.input.addEventListener('input',()=>{publish.disabled=busy||!composer.input.value.trim();if(error.textContent)error.textContent=''});
 }
 function portrait(p,person){const box=add(p,'span',(person.name||'?').trim().slice(0,1).toUpperCase(),'ucActivityAvatar');box.setAttribute('aria-hidden','true');const url=safeImage(person.avatar);if(url){const i=add(box,'img');i.alt='';i.loading='lazy';i.decoding='async';i.referrerPolicy='no-referrer';i.onerror=()=>i.remove();i.src=url}}
 function actions(card,head,entry){
  const author=own()&&entry.author.id===opts.uid,moderator=!!opts.uid&&opts.canModerate===true&&typeof opts.legacyTransport==='function'&&entry.author.id===opts.member?.id;if(!author&&!moderator)return;
  const menu=add(head,'details','','ucActivityMenu'),summary=add(menu,'summary','⋯');summary.setAttribute('aria-label','More actions for post');summary.title='More actions';
  const choices=add(menu,'div','','ucActivityMenuChoices'),error=add(card,'small','','ucActivityError');error.setAttribute('role','status');
  async function mutate(e,op,payload){if(!current()||(!own()&&(op!=='delete'||opts.canModerate!==true))||busy)return;const b=e.currentTarget;b.disabled=true;busy=true;error.textContent='';try{const response=await opts.legacyTransport(op,{profile:opts.member.id,id:entry.id,...payload},opts.uid);if(current()){if(response?.member?.id===opts.member?.id){opts.onModeratedMember?.(response.member);if(!opts.onModeratedMember)opts={...opts,member:response.member}}draw();say(response?.refreshed===false?'Action saved. Reopen Activity to refresh.':'')}}catch(ex){if(current()){if(error.isConnected)error.textContent=ex.message;else say(ex.message)}}finally{busy=false;b.disabled=false}}
  button(choices,'Delete',e=>{if(confirm('Delete this post?'))mutate(e,'delete',{})});if(author)button(choices,entry.pinned?'Unpin':'Pin',e=>mutate(e,'pin',{pinned:!entry.pinned}));
 }
 function draw(){
  if(!current())return;heading.textContent=selected?displayDay(selected):'Recent activity';clearDay.hidden=!selected;
  const notes=[];if(!opts.member?.id)notes.push('Sign in to view your activity.');else if(!Array.isArray(opts.member.posts))notes.push('Posts unavailable.');else if(opts.member.posts.length>=100)notes.push('Older posts may be unavailable.');if(opts.member?.id&&!opts.progressionAvailable)notes.push('Progression history unavailable.');else if(opts.progressionPartial)notes.push('Only verified progression history is available.');notice.textContent=notes.join(' ');notice.hidden=!notes.length;
  feed.replaceChildren();const rows=sorted(legacyEntries(opts.member),opts.progression,selected);
  if(!rows.length){const complete=!!opts.member?.id&&Array.isArray(opts.member.posts)&&opts.member.posts.length<100&&opts.progressionAvailable&&!opts.progressionPartial;add(feed,'p',complete?(selected?'No activity recorded on this date.':'No activity yet.'):(selected?'No available entries for this date.':'No available activity entries.'),'ucActivityEmpty')}
  for(const entry of rows){const card=add(feed,'article','','ucActivityCard ucActivity-'+entry.kind+(entry.kind==='post'?' ucCard':''));
   if(entry.kind==='achievement'){const icon=add(card,'span','','ucActivityAchievementIcon');opts.iconFor?.(icon,entry);const description=add(card,'div','','ucActivityAchievementDescription');add(description,'span',entry.source==='verified'?'Verified achievement ':'Recorded achievement ','ucActivityEarned');add(description,'span',entry.name,'ucActivityAccent');if(entry.verified&&entry.source==='recorded'){const v=add(description,'small',' · Verified','ucActivityPin');v.title='Verified '+displayDay(entry.verifiedAt)}const t=add(card,'time',displayDay(entry.date),'ucActivityTime');t.dateTime=entry.date;continue}
   const head=add(card,'div','','ucActivityCardHead');portrait(head,entry.author);const names=add(head,'div','','ucActivityNames');add(names,'span',entry.author.name,'ucActivityAccent');if(entry.pinned)add(names,'span','Pinned','ucActivityPin');const time=add(head,'time',displayTime(entry.created),'ucActivityTime');time.dateTime=entry.created;time.setAttribute('aria-label',displayTime(entry.created)+' UTC');time.title='UTC';const body=add(card,'div','','ucActivityCardBody');text(body,entry.body);actions(card,head,entry)
  }
 }
 function update(nextOpts){opts=nextOpts;selected=validDay(opts.selectedDay)?opts.selectedDay:null;el.style.setProperty('--uc-biography-accent',accent());updateComposer();draw()}
 function dispose(){alive=false;el.remove();composer=null}
 el.style.setProperty('--uc-biography-accent',accent());say();updateComposer();draw();return {el,memberKey,update,destroy:dispose,canUpgrade:()=>!busy&&!composer?.input?.value.length&&!el.contains(doc.activeElement)}
}
window.UCProfileActivity=Object.freeze({mount,destroy,validDay,dayOf,sorted,legacyEntries});
})();
