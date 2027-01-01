/* Capability-gated public Activity V1. Preserve exact legacy Activity without this verified deployment flag. No private messaging. */
(function(){
'use strict';
const legacy=window.UCProfileActivity,mounted=new WeakMap(),selectedModules=new WeakMap(),legacyStates=new WeakMap(),dayPattern=/^20\d{2}-\d{2}-\d{2}$/;
function validDay(s){return dayPattern.test(s||'')&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s}
function timestamp(s){if(typeof s!=='string'||!validDay(s.slice(0,10))||!/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/i.test(s))return NaN;const n=Date.parse(s);return Number.isFinite(n)?n:NaN}
function dayOf(s){const n=timestamp(s);return Number.isFinite(n)?new Date(n).toISOString().slice(0,10):''}
function safeImage(raw){try{const u=new URL(String(raw));return u.protocol==='https:'&&u.hostname&&!u.username&&!u.password?u.href:''}catch{return ''}}
const identity=m=>({id:m?.id||'',name:String(m?.name||'Member').slice(0,80),avatar:m?.appearance?.avatar||m?.avatar||'',player_id:m?.player_id});
function normalize(entry,member){
 if(!entry||typeof entry.id!=='string'||!['post','message'].includes(entry.kind)||typeof entry.body!=='string'||!Number.isFinite(timestamp(entry.created)))return null;
 const author=identity(entry.author),recipient=identity(entry.recipient);
 if(!author.id||recipient.id!==member?.id||(entry.kind==='post'&&author.id!==recipient.id)||(entry.kind==='message'&&author.id===recipient.id))return null;
 return {...entry,author,recipient,day:dayOf(entry.created),key:entry.kind+':'+entry.id,version:Number.isInteger(entry.version)&&entry.version>0&&entry.version<=999999999?entry.version:null};
}
function legacyEntries(member){
 return (Array.isArray(member?.posts)?member.posts:[]).filter(p=>p?.author===member.id).map(p=>normalize({...p,kind:'post',author:identity(member),recipient:identity(member)},member)).filter(Boolean);
}
function sorted(entries,progression,day){
 const rows=entries.map(e=>({...e,type:e.kind,sortAt:timestamp(e.created)}));
 // Date-only achievement records never acquire a fabricated timestamp.
 for(const event of progression||[])if(event&&validDay(event.date)&&typeof event.id==='string'&&typeof event.name==='string')rows.push({...event,type:'achievement',day:event.date,key:'achievement:'+event.id,sortAt:null});
 return [...new Map(rows.map(x=>[x.key,x])).values()].filter(e=>!day||e.day===day).sort((a,b)=>b.day.localeCompare(a.day)||(a.type==='achievement'||b.type==='achievement'?a.type===b.type?0:a.type==='achievement'?1:-1:b.sortAt-a.sortAt)||a.key.localeCompare(b.key));
}
function mount(parent,options){
 const memberKey=JSON.stringify([options.uid||null,options.member?.id||null]);
 const previous=mounted.get(parent);
 if(previous?.memberKey===memberKey&&previous.el.isConnected){previous.update(options);return previous}
 previous?.destroy();const state=create(parent,options,memberKey);mounted.set(parent,state);return state;
}
function create(parent,initial,memberKey){
 let opts=initial,mode='loading',entries=[],next=null,selected=validDay(opts.selectedDay)?opts.selectedDay:null;
 let alive=true,sequence=0,composer=null,busy=false,createRetry=null,editors=new Map(),everReady=false;
 const doc=parent.ownerDocument;
 const add=(p,t,text='',cls='')=>{const el=doc.createElement(t);el.className=cls;el.textContent=text;p.append(el);return el};
 const el=add(parent,'section','','ucActivityRoot');el.setAttribute('aria-label','Profile activity');
 const compose=add(el,'div','','ucActivityComposer');
 const header=add(el,'div','','ucActivityHeader'),heading=add(header,'h2','Recent activity'),clearDay=add(header,'button','All activity','ucActivityQuiet');
 clearDay.type='button';clearDay.onclick=()=>opts.onClearDay?.();clearDay.hidden=!selected;
 const serviceStatus=add(el,'p','','ucActivityService');serviceStatus.setAttribute('role','status');
 const progressionNotice=add(el,'p','','ucActivityService');
 const feed=add(el,'div','','ucActivityFeed');
 const more=add(el,'button','Load more activity','ucActivityQuiet ucActivityMore');more.type='button';more.hidden=true;
 const retry=add(el,'button','Retry activity','ucActivityQuiet ucActivityMore');retry.type='button';retry.hidden=true;retry.onclick=()=>load(false);
 const button=(p,label,action,cls='')=>{const b=add(p,'button',label,cls);b.type='button';b.onclick=action;return b};
 function online(){return !!opts.uid&&!!opts.member?.id&&typeof opts.transport==='function'}
 async function refreshPersonal(){if(mode==='ready'&&own()&&typeof opts.refreshPersonalPosts==='function')try{const ok=await opts.refreshPersonalPosts(opts.uid);if(ok!==true)throw Error('Refresh failed')}catch{if(current())status('Post saved. Profile settings will refresh when reconnected.')}}
 function own(){return !!opts.uid&&opts.uid===opts.member?.id}
 function current(){return alive&&el.isConnected&&memberKey===JSON.stringify([opts.uid||null,opts.member?.id||null])}
 function accent(){return /^#[0-9a-f]{6}$/i.test(opts.accent||'')?opts.accent:'#ffffff'}
 function status(text){serviceStatus.textContent=text||'';serviceStatus.hidden=!text}
 function displayDay(day){
  if(!validDay(day))return '';
  return new Intl.DateTimeFormat('en-IE',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(day+'T00:00:00Z'));
 }
 function displayTime(time){
  const n=timestamp(time);if(!Number.isFinite(n))return '';
  const d=new Date(n),date=new Intl.DateTimeFormat('en-IE',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(d);
  return date+' · '+d.toISOString().slice(11,16);
 }
 function text(parent,body){
  if(typeof opts.renderPost==='function')opts.renderPost(parent,body);
  else if(ucBiography.isPost(body))ucBiography.render(parent,body,{emojiText:opts.emojiText,kind:'post'});
  else ucAFM.render(parent,body,{emojiText:opts.emojiText,limit:4000});
 }
 function makeEditor(p,stored,label,placeholder){
  return ucBiography.editor(p,stored,{kind:'post',label,placeholder,emojiText:opts.emojiText,emojiPicker:opts.emojiPicker,accent:accent(),renderLegacy:opts.renderPost});
 }
 function updateComposer(){
  // Selected day is history-only; publishing today would otherwise appear to vanish.
  if(selected){compose.hidden=true;return}
  const permitted=mode==='ready'&&online()||mode==='legacy'&&!everReady&&own()&&typeof opts.legacyTransport==='function';
  if(!permitted){
   // Hide but retain an already-entered draft while a verified service is unavailable.
   compose.hidden=true;return;
  }
  compose.hidden=false;if(composer){composer.setAccent(accent());return}
  compose.replaceChildren();
  composer=makeEditor(compose,'',own()?'Public post':'Public message',own()?'Write something…':'Leave a public message for '+identity(opts.member).name+'…');
  const footer=add(compose,'div','','ucActivityComposerFooter'),note=add(footer,'small',own()?'':'Public message · visible on this profile','ucActivityComposerNote');
  const error=add(footer,'small','','ucActivityError');error.setAttribute('role','status');
  const publish=button(footer,own()?'Post':'Send message',async()=>{
   if(busy||!current()||selected||!(mode==='ready'&&online()||mode==='legacy'&&!everReady&&own()))return;if(!composer.input.value.trim())return composer.input.focus();
   let body;try{body=composer.value()}catch(e){error.textContent=e.message;return}
   if(!createRetry||createRetry.body!==body)createRetry={body,requestId:crypto.randomUUID()};
   busy=true;publish.disabled=true;error.textContent='';
   try{
    if(mode==='legacy'){const response=await opts.legacyTransport('create',{profile:opts.member.id,body},opts.uid);if(response?.refreshed===false)status('Post saved. Reopen Activity to refresh.')}
    else {await opts.transport('create',{profile:opts.member.id,body,requestId:createRetry.requestId},opts.uid);if(own())await refreshPersonal()}
    if(!current())return;
    composer=null;createRetry=null;compose.replaceChildren();updateComposer();await load(false);
   }catch(e){if(current())error.textContent=e?.message||'Message was not saved. Try again.'}
   finally{busy=false;if(current()&&publish.isConnected)publish.disabled=!composer?.input.value.trim()}
  },'ucActivityPrimary ucPublish');if(own())publish.setAttribute('aria-label','Publish');
  publish.disabled=!composer.input.value.trim();
  composer.input.addEventListener('input',()=>{publish.disabled=busy||!composer.input.value.trim();if(error.textContent)error.textContent=''});
 }
 function portrait(p,person){
  const box=add(p,'span',(person.name||'?').trim().slice(0,1).toUpperCase(),'ucActivityAvatar');box.setAttribute('aria-hidden','true');
  const url=safeImage(person.avatar);if(url){const i=add(box,'img');i.alt='';i.loading='lazy';i.decoding='async';i.referrerPolicy='no-referrer';i.onerror=()=>i.remove();i.src=url}
 }
 async function mutate(entry,op,extra={}){
  if(!current())throw Error('Profile changed. Reopen Activity.');
  const payload={profile:opts.member.id,id:entry.id,kind:entry.kind,version:entry.version,...extra};
  if(entry.kind==='post'&&entry.author.id!==opts.uid&&op==='delete'&&opts.canModerate===true&&typeof opts.legacyTransport==='function'){const result=await opts.legacyTransport(op,payload,opts.uid);if(current()&&result?.member?.id===opts.member?.id)opts.onModeratedMember?.(result.member);return result}
  if(mode==='legacy'){if(everReady||!own()||entry.kind!=='post'||entry.author.id!==opts.uid||!['delete','pin'].includes(op))throw Error('This action requires the activity service.');return opts.legacyTransport(op,payload,opts.uid)}
  if(mode!=='ready'||!online())throw Error('Activity service unavailable.');
  const result=await opts.transport(op,payload,opts.uid);if(own()&&entry.kind==='post')await refreshPersonal();return result;
 }
 function editorFor(card,body,entry,menu){
  if(editors.size){editors.values().next().value.edit.input.focus();return}
  menu?.removeAttribute('open');body.hidden=true;const host=add(card,'div','','ucActivityEditHost');const edit=makeEditor(host,entry.body,'Edit '+entry.kind,'');
  const row=add(host,'div','','ucActivityComposerFooter'),err=add(row,'small','','ucActivityError');err.setAttribute('role','status');
  const cancel=button(row,'Cancel',()=>{editors.delete(entry.key);host.remove();body.hidden=false;if(!editors.size)draw()},'ucActivityQuiet');
  const save=button(row,'Save',async()=>{
   if(!current()||!edit.input.value.trim())return edit.input.focus();let value;try{value=edit.value()}catch(e){err.textContent=e.message;return}
   if(value===entry.body){cancel.click();return}
   save.disabled=true;cancel.disabled=true;err.textContent='';
   try{await mutate(entry,'update',{body:value});if(current()){editors.delete(entry.key);await load(false)}}catch(e){if(current())err.textContent=e?.message||'Edit was not saved.'}finally{if(current()){save.disabled=false;cancel.disabled=false}}
  },'ucActivityPrimary');
  editors.set(entry.key,{edit,host,body});edit.input.focus()
 }
 function actions(card,head,body,entry){
  const author=!!opts.uid&&entry.author.id===opts.uid,owner=own();
  const editable=mode==='ready'&&author&&entry.version!==null;
  const moderator=!!opts.uid&&opts.canModerate===true&&entry.kind==='post'&&!author&&Array.isArray(opts.member?.posts)&&opts.member.posts.some(x=>x.id===entry.id&&x.author===opts.member.id)&&typeof opts.legacyTransport==='function';
  const removable=(mode==='ready'&&entry.version!==null&&(author||owner&&entry.kind==='message'))||(mode==='legacy'&&!everReady&&owner&&author&&entry.kind==='post')||moderator;
  const pinnable=owner&&author&&entry.kind==='post'&&(mode==='legacy'&&!everReady||mode==='ready'&&entry.version!==null);
  if(!editable&&!removable&&!pinnable)return;
  const menu=add(head,'details','','ucActivityMenu'),summary=add(menu,'summary','⋯');summary.setAttribute('aria-label','More actions for '+entry.kind);summary.title='More actions';
  const choices=add(menu,'div','','ucActivityMenuChoices'),error=add(card,'small','','ucActivityError');error.setAttribute('role','status');
  if(editable)button(choices,'Edit',()=>editorFor(card,body,entry,menu));
  if(removable)button(choices,author||moderator?'Delete':'Remove',async(e)=>{
   if(busy||!confirm(author||moderator?'Delete this '+entry.kind+'?':'Remove this public message from your profile?'))return;
   const b=e.currentTarget;b.disabled=true;busy=true;error.textContent='';try{await mutate(entry,'delete');menu.open=false;if(current())await load(false)}catch(ex){if(current())error.textContent=ex.message}finally{b.disabled=false;busy=false}
  });
  if(pinnable)button(choices,entry.pinned?'Unpin':'Pin',async(e)=>{if(busy)return;const b=e.currentTarget;b.disabled=true;busy=true;error.textContent='';try{await mutate(entry,'pin',{pinned:!entry.pinned});menu.open=false;if(current())await load(false)}catch(ex){if(current())error.textContent=ex.message}finally{b.disabled=false;busy=false}});
 }
 function draw(){
  if(!current())return;
  heading.textContent=selected?displayDay(selected):'Recent activity';clearDay.hidden=!selected;
  const notes=[];if(opts.member?.id&&(mode==='legacy'||mode==='offline')&&!Array.isArray(opts.member.posts))notes.push('Posts unavailable.');else if((mode==='legacy'||mode==='offline')&&opts.member?.posts?.length>=100)notes.push('Older posts may be unavailable.');if(opts.member?.id&&!opts.progressionAvailable)notes.push('Progression history unavailable.');else if(opts.progressionPartial)notes.push('Only verified progression history is available.');progressionNotice.textContent=notes.join(' ');progressionNotice.hidden=!progressionNotice.textContent;
  more.hidden=!next||mode!=='ready';
  if(editors.size)return; // routine refresh never discards an active edit.
  feed.replaceChildren();
  const rows=sorted(entries,opts.progression,selected);
  if(!rows.length&&mode!=='loading'){const complete=mode==='ready'&&opts.progressionAvailable&&!opts.progressionPartial;add(feed,'p',complete?(selected?'No activity recorded on this date.':'No activity yet.'):(selected?'No available entries for this date.':'No available activity entries.'),'ucActivityEmpty')}
  for(const entry of rows){
   const card=add(feed,'article','','ucActivityCard ucActivity-'+entry.type+(entry.type==='post'?' ucCard':''));
   if(entry.type==='achievement'){
    const icon=add(card,'span','','ucActivityAchievementIcon');opts.iconFor?.(icon,entry);
    const description=add(card,'div','','ucActivityAchievementDescription');add(description,'span',entry.source==='verified'?'Verified achievement ':'Recorded achievement ','ucActivityEarned');add(description,'span',entry.name,'ucActivityAccent');if(entry.verified&&entry.source==='recorded'){const v=add(description,'small',' · Verified','ucActivityPin');v.title='Verified '+displayDay(entry.verifiedAt)}
    const t=add(card,'time',displayDay(entry.date),'ucActivityTime');t.dateTime=entry.date;continue;
   }
   const head=add(card,'div','','ucActivityCardHead');portrait(head,entry.author);const names=add(head,'div','','ucActivityNames');
   add(names,'span',entry.author.name,entry.author.id===opts.member?.id?'ucActivityAccent':'');
   if(entry.kind==='message'){add(names,'span',' → ','ucActivityArrow');add(names,'span',entry.recipient.name,'ucActivityAccent')}
   if(entry.pinned)add(names,'span','Pinned','ucActivityPin');
   const time=add(head,'time',displayTime(entry.created),'ucActivityTime');time.dateTime=entry.created;time.setAttribute('aria-label',displayTime(entry.created)+' UTC');time.title='UTC'+(entry.updated&&entry.updated!==entry.created?' · edited':'');
   const body=add(card,'div','','ucActivityCardBody');text(body,entry.body);actions(card,head,body,entry);
  }
 }
 async function load(append){
  const token=++sequence,member=opts.member;
  if(!member?.id){mode='guest';entries=[];next=null;status('Sign in to view profile activity.');updateComposer();draw();return}
  retry.hidden=true;
  if(!online()){
   mode='legacy';entries=legacyEntries(member);next=null;status(opts.uid?'Public messages unavailable.':'Sign in to leave public messages.');updateComposer();draw();return;
  }
  if(!append){mode='loading';status('Loading activity…');updateComposer();draw()}more.disabled=true;
  try{
   const response=await opts.transport('list',{profile:member.id,...(selected?{day:selected}:{}),...(append&&next?{before:next}:{})},opts.uid);
   if(!current()||token!==sequence)return;
   if(!response||!Array.isArray(response.entries))throw Error('Activity response unavailable.');
   const incoming=response.entries.map(e=>normalize(e,member)).filter(Boolean);
   entries=append?[...entries,...incoming]:incoming;next=response.next||null;mode='ready';everReady=true;status('');retry.hidden=true;
  }catch(e){
   if(!current()||token!==sequence)return;
   if(append){status('More activity could not be loaded. Try again.');retry.hidden=false;return}
   // The existing authorized profile payload is the only fallback; never
   // invent messages or grant edit permission when the newer RPC is unavailable.
   entries=legacyEntries(opts.member);next=null;mode=everReady?'offline':'legacy';status('Public messages and editing are unavailable; existing posts and recorded achievements are shown.');retry.hidden=false;
  }finally{if(current()&&token===sequence)more.disabled=false}
  updateComposer();draw();
 }
 more.onclick=()=>{if(next&&mode==='ready')load(true)};
 function update(nextOpts){
  const date=validDay(nextOpts.selectedDay)?nextOpts.selectedDay:null;
  const changedDate=date!==selected,changedProgress=opts.progressionAvailable!==nextOpts.progressionAvailable||opts.progressionPartial!==nextOpts.progressionPartial||JSON.stringify((opts.progression||[]).map(x=>[x.id,x.date,x.verified]))!==JSON.stringify((nextOpts.progression||[]).map(x=>[x.id,x.date,x.verified])),changedLegacy=JSON.stringify(opts.member?.posts||[])!==JSON.stringify(nextOpts.member?.posts||[]);opts=nextOpts;selected=date;
  el.style.setProperty('--uc-biography-accent',accent());composer?.setAccent(accent());for(const x of editors.values())x.edit.setAccent(accent());
  if(changedDate){editors.clear();updateComposer();load(false)}
  else if(mode==='legacy'&&(changedLegacy||changedProgress)){entries=legacyEntries(opts.member);draw()}
  else if(mode!=='loading'&&changedProgress)draw();
 }
 function destroy(){alive=false;sequence++;el.remove();editors.clear()}
 el.style.setProperty('--uc-biography-accent',accent());load(false);
 return {el,memberKey,update,destroy};
}
function choose(parent,options){
 const enabled=typeof options.transport==='function'&&!!options.uid&&!!options.member?.id;
 const previous=selectedModules.get(parent),old=legacyStates.get(parent),memberKey=JSON.stringify([options.uid||null,options.member?.id||null]);
 // A late capability must never discard an active legacy composer or mutation.
 // Remain in the current state until its next safe mount/user navigation.
 if(enabled&&previous===false&&old?.memberKey===memberKey&&old.el.isConnected&&!old.canUpgrade?.()){const state=legacy.mount(parent,options);legacyStates.set(parent,state);return state}
 if(previous!==enabled){if(previous===true)mounted.get(parent)?.destroy();else legacy.destroy(parent);mounted.delete(parent);legacyStates.delete(parent);selectedModules.set(parent,enabled)}
 if(enabled)return mount(parent,options);
 const state=legacy.mount(parent,options);legacyStates.set(parent,state);return state;
}
function teardown(parent){mounted.get(parent)?.destroy();mounted.delete(parent);legacy.destroy(parent);legacyStates.delete(parent);selectedModules.delete(parent)}
window.UCProfileActivity=Object.freeze({mount:choose,destroy:teardown,validDay,dayOf,sorted:legacy.sorted,legacyEntries:legacy.legacyEntries});
})();
