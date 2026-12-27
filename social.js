(()=>{
 const $=id=>document.getElementById(id), modal=$('social'),content=$('socialContent');
 let db,user,self,epoch=0,view=0;
 const playerID=m=>Number.isInteger(m?.player_id)&&m.player_id>0?String(m.player_id).padStart(6,'0'):'';
 const matches=(m,value,staff=false)=>{const q=value.trim().toLowerCase();return [m.name,playerID(m),m.id,staff?m.email:''].join(' ').toLowerCase().includes(q)||(/^\d{1,6}$/.test(q)&&Number(q)===m.player_id)};
 const publicLink=m=>new URL(playerID(m)||('?member='+encodeURIComponent(m.id)),document.baseURI).href;
 const communityReady=()=>self?.communityVersion===1;
 const me=()=>self?.profile,admin=()=>['Founder','Admin'].includes(self?.role),founder=()=>self?.role==='Founder';
 const eligibleEvidence=()=>window.ucAchievementRelease?.evidence({uid:user?.id,self})??founder();
 const eligibleReview=()=>window.ucAchievementRelease?.review({uid:user?.id,self})??founder();
 const make=(parent,tag,text='',cls='')=>{let n=document.createElement(tag);n.className=cls;n.textContent=text;parent.append(n);return n};
 const row=p=>make(p,'div','','socialRow');
 function button(p,label,fn){
  const b=make(p,'button',label);b.type='button';
  b.onclick=async()=>{if(b.disabled)return;b.disabled=true;try{await fn()}catch(e){alert(e.message)}finally{b.disabled=false}};
  return b
 }
 function field(p,name,value='',limit=80,kind='text'){
  const label=make(p,'label',name),i=make(label,'input');i.type=kind;i.maxLength=limit;i.value=value;i.autocomplete='off';return i
 }
 const select=(p,name,list)=>{const s=make(make(p,'label',name),'select');for(const [v,t] of list)s.add(new Option(t,v));return s};
 const url=v=>{try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}};
 const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),n=>n.toString(16).padStart(2,'0')).join('');
 const generate=()=>Array.from(crypto.getRandomValues(new Uint8Array(20)),n=>n.toString(16).padStart(2,'0')).join('');
 async function api(op,p={}){
  if(!db)await window.connectUC();
  const current=epoch;
  if(!db)throw Error('Connection unavailable. Try again.');
  const {data,error}=await db.rpc('uc_social_api',{op,p});
  if(current!==epoch)throw Error('Account changed. Please reopen.');
  if(error)throw Error(error.code==='23505'?'Already submitted or in use.':error.message);
  return data
 }
 const emojis=new Map();
 async function loadEmojis(){if(!db)await window.connectUC();if(!db)return;const {data,error}=await db.from('uc_emojis').select('name,image_url').order('name');if(error)throw error;emojis.clear();for(const e of data)if(url(e.image_url))emojis.set(e.name,e.image_url)}
 function emojiText(parent,value){for(const part of String(value||'').split(/(:[a-z0-9_]{1,32}:)/g)){const src=emojis.get(part.slice(1,-1));if(src&&part.startsWith(':')&&part.endsWith(':')){const im=make(parent,'img','','ucEmoji');im.alt=part;im.title=part;im.referrerPolicy='no-referrer';im.src=src;im.onerror=()=>im.replaceWith(document.createTextNode(part))}else parent.append(part)}}
 const emojiPickers=new WeakSet();
 function picker(p,input){if(emojiPickers.has(input))return;emojiPickers.add(input);const panel=make(p,'details','','ucEmojiPicker');make(panel,'summary','Emojis · '+(input.getAttribute('aria-label')||'Text'));const search=field(panel,'Search emojis','',32,'search'),list=row(panel);const draw=()=>{list.replaceChildren();for(const [key] of emojis)if(key.includes(search.value.toLowerCase())){const b=button(list,'',()=>{input.setRangeText(':'+key+':',input.selectionStart,input.selectionEnd,'end');input.dispatchEvent(new Event('input'));input.focus()});b.title=key;emojiText(b,':'+key+':')}};search.oninput=draw;draw()}
 function formatted(parent,src){
  const out=make(parent,'div','','ucText');
  for(const line of src.split('\n')){
   if(line==='---'){make(out,'hr');continue}
   const node=make(out,line.startsWith('# ')?'h3':line.startsWith('> ')?'blockquote':'div');
   if(line.startsWith(':: '))node.style.textAlign='center';
   const str=line.replace(/^(#|>|::) /,'');
   const re=/(!?)\[([^\]]{0,120})\]\((https:\/\/[^\s)]+)\)|(\*\*|__|~~|\|\||\*)(.+?)\4/g;
   let pos=0;
   for(const m of str.matchAll(re)){
    emojiText(node,str.slice(pos,m.index));pos=m.index+m[0].length;
    if(m[4]){
     const t=make(node,({'**':'b','*':'i','__':'u','~~':'s','||':'button'})[m[4]],m[5]);
     t.replaceChildren();emojiText(t,m[5]);if(m[4]==='||'){t.type='button';t.className='spoiler';t.onclick=()=>t.classList.toggle('revealed')}
    }else if(url(m[3])){
     if(m[1]){const im=make(node,'img');im.alt=m[2];im.loading='lazy';im.referrerPolicy='no-referrer';im.src=url(m[3])}
     else{const a=make(node,'a',m[2]||m[3]);a.href=url(m[3]);a.target='_blank';a.rel='noopener noreferrer nofollow'}
    }else node.append(m[0])
   }
   emojiText(node,str.slice(pos)||(!str?'\u00a0':''))
  }
 }
 function editor(p,name,value,limit){
  const box=make(p,'div','','ucEditor'),label=make(box,'label',name),bar=row(box),area=make(box,'textarea'),preview=make(box,'div');
  area.value=value;area.maxLength=limit;area.rows=4;area.setAttribute('aria-label',name);
  for(const [text,start,end] of [['B','**','**'],['I','*','*'],['U','__','__'],['Spoiler','||','||'],['Link','[','](https://)'],['Image','![','](https://)'],['H','# ',''],['Centre',':: ','']]){
   button(bar,text,()=>{let a=area.selectionStart,b=area.selectionEnd;area.setRangeText(start+area.value.slice(a,b)+end,a,b,'end');area.focus();area.dispatchEvent(new Event('input'))})
  }
  area.oninput=()=>{preview.replaceChildren();if(area.value)formatted(preview,area.value);label.textContent=name+' · '+area.value.length+'/'+limit};
  picker(box,area);area.oninput();return area
 }
 function tip(node,text){
  if(!text)return;
  node.tabIndex=0;node.setAttribute('aria-label',text);
  const show=()=>{const t=$('ucTip');(node.closest('dialog')||document.body).append(t);t.textContent=text;t.hidden=false;let r=node.getBoundingClientRect();t.style.left=Math.max(6,Math.min(innerWidth-t.offsetWidth-6,r.left))+'px';t.style.top=Math.max(4,Math.min(innerHeight-t.offsetHeight-6,r.bottom+6))+'px'};
  node.onmouseenter=node.onfocus=node.onclick=show;node.onmouseleave=node.onblur=()=>{$('ucTip').hidden=true};
 }
 document.addEventListener('pointerdown',()=>$('ucTip').hidden=true,true);
 document.addEventListener('scroll',()=>$('ucTip').hidden=true,true);
 function name(n,m){
  n.replaceChildren();n.classList.add('ucNameInline');const label=make(n,'span',m?.name||'Guest','ucNameText');label.title=m?.name||'Guest';
  if(m?.reason){const b=make(n,'span','','ucCheck');b.innerHTML="<svg aria-label=\"Verified\" role=\"img\" viewBox=\"0 0 48 48\" style=\"display:block;width:.76em;height:.76em;flex:none;transform:translateY(.04em)\"><path d=\"M24 2 30 8 38 7 40 15 46 18 42 25 46 32 38 35 37 43 29 41 24 47 18 41 10 43 9 35 2 32 6 25 2 18 9 14 10 7 18 8Z\" fill=\"#fff\" stroke=\"#aaa\" stroke-width=\"1.5\"/><path d=\"m13 24 7 7 15-15\" fill=\"none\" stroke=\"#181818\" stroke-width=\"5\" stroke-linejoin=\"miter\"/></svg>";tip(b,m.reason)}
 }
 function titleBadge(n,t){
  n.replaceChildren();n.classList.add('ucAwardTitle');
  const color=/^#[0-9a-f]{6}$/i.test(t.color)?t.color:'#ffe694';
  n.style.setProperty('--award-color',color);
  let detail=t.detail||'',icon='★';
  if(detail.startsWith('~')){try{const data=JSON.parse(detail.slice(1));icon=data.i||icon;detail=data.d||''}catch{}}
  if(url(icon)){const im=make(n,'img','','ucTitleIcon');im.referrerPolicy='no-referrer';im.alt='';im.src=url(icon);im.onerror=()=>im.replaceWith(document.createTextNode('★'))}
  else emojiText(make(n,'span','','ucTitleGlyph'),icon);
  emojiText(make(n,'span'),t.name);n.title=detail||'Awarded by Founder';return detail;
 }
 function statusBubble(p,status){if(!status)return;const b=make(p,'span','','ucBubble ucAvatarStatus');emojiText(make(b,'span','','ucStatusPreview'),status)}
 function page(title){
  view++;content.replaceChildren();$('socialName').textContent=title;
  if(!modal.open)modal.showModal();modal.scrollTop=0;return make(content,'div','','socialBody')
 }
 $('socialClose').onclick=()=>modal.close();
 modal.onclose=()=>{document.body.append($('ucTip'));view++;content.replaceChildren();$('ucTip').hidden=true};
 async function refresh(){
  self=await api('self');window.refreshFeatureLocks?.();if(window.questStore?.key==='uc-quests-v1:'+user.id)questStore.setFounder(founder());await loadEmojis().catch(console.warn);
  const ranking=await api('directory');self.rank=ranking.find(m=>m.id===user.id&&m.score)?.place;
  window.applyMember?.(self);name($('dProfile').querySelector('strong'),me());
  $('ucID').textContent=playerID(me())?'Player ID · '+playerID(me()):'Player ID unavailable';$('ucPublic').hidden=false;$('ucPublic').textContent=me()?.privacy?.profilePublic===false?'My private profile':'My public profile';$('ucAdmin').hidden=!admin();
  communitySettings.hidden=!communityReady();
  $('ucReview').hidden=!eligibleEvidence();$('ucReview').textContent=eligibleReview()?'Evidence & reviews':'My achievement evidence';
 }
 async function session(client,next){
  db=client;if(next?.id===user?.id)return;
  epoch++;user=next;self=null;window.refreshFeatureLocks?.();modal.close();$('ucReview').hidden=true;$('ucAdmin').hidden=true;$('ucID').textContent='';$('ucPublic').hidden=true;communitySettings.hidden=true;
  queueMicrotask(()=>{if(!self)window.applyMember?.(null)});name($('dProfile').querySelector('strong'),null);
  if(user)try{await refresh()}catch(e){$('ucID').textContent=e.message}
 }
 function edit(p,draft){
  if(!me())return ()=>true;
  const block=make(p,'div','','socialBody');
  const dn=field(block,'Public display name',me().name,32),status=field(block,'Status',me().status,80),bio=editor(block,'Public bio',me().bio,2000);
  picker(block,status);make(block,'small',me()?.privacy?.profilePublic===false?'Your profile is currently private. These details appear if you enable public visibility.':'Your name, status, bio and selected images appear on your public profile.');
  return async region=>{
   if(!dn.value.trim()){dn.focus();return false}
   const appearance={region,avatar:url(draft.avatar),banner:url(draft.banner),frame:draft.frame||'None',namecard:['stone','obsidian','gold','frost'].includes(draft.namecard)?draft.namecard:''};
   await api('save',{value:dn.value.trim(),status:status.value.trim(),bio:bio.value.trim(),appearance});await refresh();return true
  }
 }
 function itemName(c){return ucFindAchievement(c.domain,c.item)?.name||c.item}
 function posts(p,m){
  if(!m.posts.length)make(p,'p','No posts yet.');
  for(const post of m.posts){
   const card=make(p,'article','','ucCard');
   make(card,'small',(post.pinned?'Pinned · ':'')+new Date(post.created).toLocaleDateString('en-IE',{dateStyle:'medium'}));
   formatted(card,post.body);
   const actions=row(card);
   const redraw=async()=>{if(m.id===user?.id)await refresh();if(modal.open)await visit(m.id)};
   if(m.id===user?.id)button(actions,post.pinned?'Unpin':'Pin',async()=>{await api('pin',{id:post.id});await redraw()});
   if(admin()||m.id===user?.id)button(actions,'Delete',async()=>{if(confirm('Delete this post?')){await api('remove',{id:post.id});await redraw()}})
  }
 }
 function mine(p){
  const box=make(p,'div','','socialBody');
  if(!me()){make(box,'p','Sign in from Dashboard → Account to publish.');button(box,'Find members',directory);return}
  const a=editor(box,'Public post','',4000);
  button(box,'Publish',async()=>{if(!a.value.trim())return a.focus();await api('post',{value:a.value});await refresh()});
  posts(box,me())
 }
 async function visit(id){
  const m=await api('profile',/^\d{1,6}$/.test(id)?{player_id:id}:{id});await loadEmojis().catch(console.warn);if(!m)throw Error('Profile unavailable.');modal.close();history.replaceState(history.state,'',publicLink(m)+'#profile');window.showMemberProfile(m);
 }
 const gameNames={world:'World Explorer',memory:'Memory Arena',maths:'Maths Rush',reflex:'Reflex Lab',typing:'Type Battle',knowledge:'Knowledge Arena',personal:'Personal practice'};
 function openChallengeGame(activity){
  if(activity==='personal')return;
  if(typeof window.ucMasterOpen==='function'&&window.ucMasterOpen('minigames',activity)!==false)return;
  if(window.ucAchievementRelease&&!window.ucAchievementRelease.canConnect(location)){
   const link=new URL('master/games/index.html',document.baseURI);link.searchParams.set('game',activity);location.assign(link.href);return;
  }
  window.openMinigames?.();
 }
 function privacyControl(parent){
  const block=make(parent,'section','','ucPrivacyEntry');make(block,'h3','Profile privacy');
  if(communityReady()){
   make(block,'small',me()?.privacy?.profilePublic?'Public profile · sharing preferences configured separately.':'Private profile · excluded from public directory.');
   button(block,'Manage visibility',privacy);
  }else make(block,'small',me()?'Account privacy controls require the validated community service; these are not live yet.':'Sign in after the reviewed community release to manage public profile visibility.');
 }
 async function privacy(){
  if(!communityReady())return;
  const p=page('Profile privacy'),pref=me().privacy||{};
  make(p,'p','Control what others can see. These changes are enforced by the account service, not just hidden on your device.');
  const form=make(p,'form','','ucPrivacyForm');
  const box=(label,key,detail)=>{const l=make(form,'label','','ucPrivacyOption'),i=make(l,'input');i.type='checkbox';i.checked=Boolean(pref[key]);
   const copy=make(l,'span');make(copy,'strong',label);make(copy,'small',detail);return i};
  const pub=box('Public profile','profilePublic','Anyone with your profile link can view your public identity and achievement showcase.');
  const rank=box('Appear in rankings','ranking','Rank only independently approved achievements. Unranked profiles remain discoverable if public.');
  const daily=box('Share daily activity','shareDaily','Share current streak and aggregate heatmap. Quest names and instructions remain private.');
  const records=box('Share personal records','shareRecords','Eligible skill and sport records only. Private study totals and health-related records remain excluded.');
  const syncOptions=()=>[rank,daily,records].forEach(i=>i.disabled=!pub.checked);pub.onchange=syncOptions;syncOptions();
  form.onsubmit=e=>e.preventDefault();
  button(form,'Save visibility',async()=>{await api('masterPrivacy',{profilePublic:pub.checked,ranking:rank.checked,shareDaily:daily.checked,shareRecords:records.checked});await refresh();await privacy()});
  button(p,'Friends & challenges',community);
 }
 async function community(){
  if(!communityReady())return;
  const p=page('Friends & challenges'),token=view,result=await api('masterCommunity');if(view!==token)return;
  const friends=result?.friends||[],challenges=result?.challenges||[],blocked=result?.blocked||[];
  const action=async(op,id,more={})=>{await api(op,{id,...more});await community()};
  const top=row(p);button(top,'Find members',directory);button(top,'Privacy',privacy);
  make(p,'p','Practice together by invitation. Self-reported challenges are private and never grant achievement verification or ranking points.','ucCommunityNotice');
  make(p,'h3','Friends & requests');
  if(!friends.length)make(p,'p','No friends or requests yet.');
  for(const f of friends){
   const item=make(p,'div','','ucCard ucCommunityRow'),label=make(item,'div');make(label,'strong',f.name);make(label,'small',(playerID(f)||'Member')+' · '+(f.state==='accepted'?'Friend':f.incoming?'Incoming request':'Request sent'));
   const actions=row(item);
   if(f.state==='pending'&&f.incoming)button(actions,'Accept',()=>action('masterFriendAccept',f.id));
   button(actions,f.state==='accepted'?'Remove':f.incoming?'Decline':'Cancel request',()=>{if(f.state==='accepted'&&!confirm('Remove this friend? Open challenges will be cancelled; old history remains.'))return;return action('masterFriendRemove',f.id)});
   button(actions,'Block requests',()=>{if(!confirm('Block requests from this member? Open challenges and friendship end; public profiles may still be visible.'))return;return action('masterBlock',f.id)});
  }
  if(blocked.length){make(p,'h3','Blocked requests');for(const b of blocked){const item=row(p);make(item,'span',b.name);button(item,'Unblock',()=>action('masterUnblock',b.id))}}
  const eligible=friends.filter(f=>f.state==='accepted');
  if(eligible.length){
   const create=make(p,'div','','ucCard');make(create,'h3','Invite a friend to practise');
   const target=select(create,'Friend',eligible.map(f=>[f.id,f.name]));
   const activity=select(create,'Activity',Object.entries(gameNames));
   const goal=field(create,'Goal (max 120 characters)','','120');goal.placeholder='e.g. Recall 30 flags without hints';
   button(create,'Send private challenge',()=>{if(!goal.value.trim()){goal.focus();return}return action('masterChallengeCreate',target.value,{activity:activity.value,goal:goal.value.trim()})});
  }
  make(p,'h3','Challenges');
  if(!challenges.length)make(p,'p','No challenge history.');
  for(const c of challenges){
   const item=make(p,'article','','ucCard');make(item,'h3',gameNames[c.activity]||'Practice');
   make(item,'p',c.goal);make(item,'small',c.peer_name+' · '+c.state+' · '+(c.incoming?'Received':'Sent'));
   if(['accepted','completed'].includes(c.state))make(item,'small',(c.my_done?'You logged completion':'Your completion pending')+' · Partner '+((c.incoming?c.sender_done:c.recipient_done)?'logged completion':'pending'));
   const actions=row(item);
   if(c.state==='pending'&&c.incoming){button(actions,'Accept',()=>action('masterChallengeAccept',c.id));button(actions,'Decline',()=>action('masterChallengeDecline',c.id))}
   if(c.state==='accepted'){if(c.activity!=='personal')button(actions,'Open activity',()=>openChallengeGame(c.activity));if(!c.my_done)button(actions,'Log my completion',()=>action('masterChallengeComplete',c.id))}
   if(['pending','accepted'].includes(c.state))button(actions,'Cancel',()=>action('masterChallengeCancel',c.id));
  }
 }
 async function directory(){
  const p=page('Member directory'),token=view;
  const controls=make(p,'div','','ucDirectoryControls');
  const q=field(controls,'Find a member by display name or Player ID','',80,'search');
  const hint=make(p,'small','Ranks count verified achievements among members.');
  if(communityReady())button(p,'Friends & challenges',community);
  const list=make(p,'div','','socialBody');
  let people=await api('directory');if(view!==token)return;
  let selector;
  if(communityReady()||people.some(m=>Object.hasOwn(m,'region'))){
   const names=new Intl.DisplayNames(['en'],{type:'region'});
   const regions=[...new Set(people.map(m=>m.region).filter(x=>/^[A-Z]{2}$/.test(x||'')))].map(code=>[code,names.of(code)]).sort((a,b)=>a[1].localeCompare(b[1]));
   selector=select(controls,'Ranking region',[['','Global'],...regions]);
   hint.textContent='Ranks use distinct active-catalogue achievements approved by another member. Country rankings use self-selected profile regions.';
  }
  let friends=[],blocked=[];
  if(communityReady()){const c=await api('masterCommunity');if(view!==token)return;friends=c.friends||[];blocked=c.blocked||[]}
  const draw=()=>{list.replaceChildren();for(const m of people.filter(m=>matches(m,q.value))){
   const item=make(list,'div','','ucDirectoryRow'),b=button(item,'',()=>visit(m.id));b.className='ucMember';make(b,'span',(m.score&&m.place?'#'+m.place:'—')+'  '+m.name+(m.reason?' ✓':''));make(b,'small',(playerID(m)||'—')+' · '+(m.ranking===false?'Ranking private':m.score+' verified')+(m.region?' · '+m.region:''));
   if(communityReady()&&m.id!==user.id){
    const friend=friends.find(f=>f.id===m.id);
    if(blocked.some(b=>b.id===m.id))make(item,'small','Requests blocked','ucFriendStatus');
    else if(friend)make(item,'small',friend.state==='accepted'?'Friend':friend.incoming?'Incoming request':'Request sent','ucFriendStatus');
    else{const actions=make(item,'div','','ucDirectoryActions');button(actions,'Add friend',async()=>{await api('masterFriendRequest',{id:m.id});friends.push({id:m.id,state:'pending',incoming:false});draw()});button(actions,'Block requests',async()=>{if(!confirm('Block requests from '+m.name+'?'))return;await api('masterBlock',{id:m.id});blocked.push({id:m.id});draw()})}
   }
  }if(!list.childElementCount)make(list,'p','No members found.')};
  q.oninput=draw;
  if(selector)selector.onchange=async()=>{try{const selected=selector.value,items=await api('directory',{region:selected});if(view!==token||selector.value!==selected)return;people=items;draw()}catch(error){alert(error.message)}};
  draw();
 }
 async function evidence(){
  if(!eligibleEvidence())return;
  const p=page('Achievement evidence'),list=await api('claims');
  const options=ucAllCategories.flatMap(d=>trees[d.id].filter(n=>n.kind!=='final'&&typeof ucPublishedV2Ids!=='undefined'&&ucPublishedV2Ids.has(String(n.id))).map(n=>[JSON.stringify([d.id,String(n.id)]),d.name+' · '+n.name]));
  const item=select(p,'Achievement',options),link=field(p,'Private evidence link (HTTPS)','',2000,'url');
  make(p,'small','Evidence uses the previously published criteria; new and revised achievements are self-tracked while verification is refined. Only you and authorised reviewers can see evidence.');
  button(p,'Submit for review',async()=>{const [domain,key]=JSON.parse(item.value);if(!url(link.value))return link.focus();await api('submit',{domain,item:key,value:url(link.value)});await evidence()});
  for(const c of list){
   const card=make(p,'div','','ucCard');make(card,'h3',itemName(c)+' · '+c.state);
   if(c.member!==user.id)button(card,'View member',()=>visit(c.member));
   if(url(c.evidence)){const a=make(card,'a','Open evidence · '+new URL(c.evidence).hostname);a.href=url(c.evidence);a.target='_blank';a.rel='noopener noreferrer'}
   if(c.notes)make(card,'p',c.notes);
   if(eligibleReview()&&c.member!==user.id&&c.state==='Pending'){
    const notes=field(card,'Review notes','',500);for(const value of ['Approved','Rejected'])button(card,value==='Approved'?'Approve':'Reject',async()=>{await api('review',{id:c.id,value,notes:notes.value});await evidence()})
   }
  }
 }
 let adminTab='Members';
 async function manage(){
  const p=page('Administration'),data=await api('manage');
  const action=async(op,params)=>{await api(op,params);await refresh();await manage()};
  const tabs=make(p,'div','','ucAdminTabs'),sections={};for(const label of [...(founder()?['Members','Titles','Emojis','Invitations','Audit']:['Members','Audit']),...(communityReady()?['Content','System']:[])]){const b=make(tabs,'button',label);b.type='button';b.onclick=()=>{adminTab=label;selectTab()};const section=make(p,'section','','ucAdminSection');sections[label]={b,section};}function selectTab(){if(!sections[adminTab])adminTab='Members';for(const [label,{b,section}] of Object.entries(sections)){section.hidden=label!==adminTab;b.setAttribute('aria-pressed',String(label===adminTab))}}selectTab();const members=sections.Members.section,auditPanel=sections.Audit.section;
  if(eligibleReview())button(members,'Review evidence',evidence);
  if(communityReady()){
   const health=sections.System.section;make(health,'h3','Account service status');
   const refreshHealth=async()=>{health.querySelector('.ucHealthResults')?.remove();const d=await api('masterHealth'),results=make(health,'dl','','ucHealthResults');
    for(const [label,value] of [['Catalogue domain rows',d.catalogueRows],['Registered members',d.members],['Pending evidence',d.pendingEvidence],['Open private challenges',d.openChallenges],['Content awaiting review',d.pendingContent],['Last audit',d.lastAudit?new Date(d.lastAudit).toLocaleString('en-IE'):'None'],['Database checked',new Date(d.databaseTime).toLocaleString('en-IE')]]){make(results,'dt',label);make(results,'dd',String(value))}};
   make(health,'p','Live response from the authenticated account service. Not a comprehensive uptime or security monitoring system.');button(health,'Check service',refreshHealth);
   const content=sections.Content.section;make(content,'h3','Content review queue');make(content,'p','Record a reviewed Git revision and an independent approval. This queue never publishes, merges or edits content automatically.');
   const proposal=make(content,'div','','ucCard'),kind=select(proposal,'Content type',['achievements','encyclopedia','handbook','recall','minigames','academics'].map(v=>[v,v[0].toUpperCase()+v.slice(1)]));
   const entry=field(proposal,'Content ID','','121'),revision=field(proposal,'Git commit SHA (40 or 64 hex digits)','','64'),summary=field(proposal,'Change summary','','500');
   const refreshContent=async()=>{content.querySelector('.ucContentQueue')?.remove();const d=await api('masterContentQueue'),list=make(content,'div','','ucContentQueue');
    if(!d.length)make(list,'p','No content reviews.');
    for(const c of d){const card=make(list,'article','','ucCard');make(card,'h3',c.kind+' · '+c.content_id);make(card,'p',c.change_summary);make(card,'small','Revision '+c.revision_ref+' · '+c.state);
      if(c.notes)make(card,'p',c.notes);
      if(!c.mine&&c.state==='pending'){const notes=field(card,'Review notes','','500');for(const state of ['approved','rejected'])button(card,state==='approved'?'Approve revision':'Reject revision',async()=>{await api('masterContentReview',{id:c.id,state,notes:notes.value});await refreshContent()})}
      else if(c.mine&&c.state==='pending')make(card,'small','Another administrator must review this proposal.');
    }};
   button(proposal,'Submit review proposal',async()=>{await api('masterContentPropose',{kind:kind.value,contentId:entry.value.trim(),revision:revision.value.trim().toLowerCase(),summary:summary.value.trim()});entry.value=revision.value=summary.value='';await refreshContent()});
   button(content,'Load review queue',refreshContent);
  }
  if(founder()){
   await loadEmojis();
   const ec=make(sections.Emojis.section,'div','','ucCard');make(ec,'h3','Custom emojis');const en=field(ec,'Emoji name','',32),eu=field(ec,'HTTPS image URL','',2000,'url'),ep=make(ec,'img','','ucEmoji');ep.referrerPolicy='no-referrer';ep.hidden=true;eu.oninput=()=>{const u=url(eu.value);ep.hidden=!u;if(u)ep.src=u;else ep.removeAttribute('src')};
   button(ec,'Add or update emoji',async()=>{const key=en.value.trim().toLowerCase(),image_url=url(eu.value);if(!/^[a-z0-9_]{1,32}$/.test(key)||!image_url)throw Error('Use a valid emoji name and HTTPS image URL.');const {error}=await db.from('uc_emojis').upsert({name:key,image_url});if(error)throw error;await refresh();await manage()});
   const emojiSearch=field(ec,'Search emojis','','32','search'),emojiGrid=make(ec,'div','','ucEmojiAdminGrid');emojiSearch.oninput=()=>{for(const er of emojiGrid.children)er.hidden=!er.dataset.name.includes(emojiSearch.value.toLowerCase())};for(const [key] of emojis){const er=row(emojiGrid);er.dataset.name=key;emojiText(er,':'+key+':');make(er,'span',':'+key+':');button(er,'Remove',async()=>{if(!confirm('Remove :'+key+':?'))return;const {error}=await db.from('uc_emojis').delete().eq('name',key);if(error)throw error;await refresh();await manage()})}
   const invite=make(sections.Invitations.section,'div','','ucCard'),email=field(invite,'Invite by email (optional)','',254,'email');
   make(invite,'small','Leave email blank to issue a single-use invitation for anyone you choose.');
   button(invite,'Issue access code',async()=>{
    if(!email.reportValidity())return;
    const value=email.value.trim().toLowerCase();
    if(data.invites?.includes(value)&&!confirm('Replace the pending code?'))return;
    const code=generate(),proof=await hash(await hash(code));await api(value?'invite':'inviteOpen',{value,proof});
    invite.replaceChildren();const secret=field(invite,'Share privately'+(value?' with '+value:'')+' · shown once',code,40);secret.readOnly=true;secret.select();
    button(invite,'Copy code',async()=>{await navigator.clipboard.writeText(code);secret.select()});button(invite,'Done',manage)
   });
   for(const value of data.invites||[])button(sections.Invitations.section,'Cancel invitation · '+value,()=>action('cancel',{value}));
   for(const inv of data.openInvites||[])button(sections.Invitations.section,'Cancel unused invitation · '+inv.id.slice(0,8),()=>action('cancelOpen',{id:inv.id}));
   const form=make(sections.Titles.section,'div','','ucCard'),title=field(form,'New title','',48),detail=field(form,'Tooltip','',160),color=field(form,'Colour','#ffe694',7,'color');
   const preset=select(form,'Icon preset',[['★','★ Star'],['♛','♛ Crown'],['✦','✦ Sparkle'],['⚔','⚔ Swords'],['🔥','🔥 Flame'],['💎','💎 Gem'],['🏆','🏆 Trophy'],['☾','☾ Moon']]),custom=field(form,'Custom emoji or HTTPS image URL','',140),preview=make(form,'span','','ucTitle');
   const render=()=>titleBadge(preview,{name:title.value||'Title preview',color:color.value,detail:'~'+JSON.stringify({i:custom.value||preset.value,d:detail.value})});
   picker(form,custom);for(const input of [title,detail,color,preset,custom])input.addEventListener('input',render);render();
   button(form,'Create title',()=>{const packed='~'+JSON.stringify({i:custom.value.trim()||preset.value,d:detail.value});if(packed.length>160)throw Error('Shorten the icon URL or tooltip to fit 160 characters.');return action('createTitle',{value:title.value,detail:packed,color:color.value})});
   const catalog=make(sections.Titles.section,'div','','ucCard');make(catalog,'h3','Title collection');const tq=field(catalog,'Search titles','',48,'search'),tl=make(catalog,'div','','ucTitleAdminGrid');tq.oninput=()=>{for(const item of tl.children)item.hidden=!item.dataset.name.includes(tq.value.toLowerCase())};for(const t of data.titles||[]){const item=make(tl,'div','','ucCard');item.dataset.name=t.name.toLowerCase();titleBadge(make(item,'span'),t);make(item,'small',(data.awards||[]).filter(a=>a.title===t.id).length+' awarded');const member=select(item,'Member',(data.members||[]).map(m=>[m.id,m.name+' · '+(playerID(m)||'—')]));button(item,'Award',()=>action('award',{id:member.value,target:t.id}));button(item,'Revoke',()=>action('revoke',{id:member.value,target:t.id}))}
  }
  const q=field(members,'Find member by name or Player ID','',254,'search'),list=make(members,'div','','socialBody');
  q.oninput=()=>{list.replaceChildren();for(const m of data.members.filter(m=>matches(m,q.value,true))){
   const card=make(list,'details','','ucCard');make(card,'summary',m.name+' · '+m.role+' · '+(playerID(m)||'—'));make(card,'small',m.email||'Player ID · '+(playerID(m)||'—'));
   const id=m.id;
   if(founder()&&id!==user.id)button(card,'Edit public profile',async()=>{
    const member=await api(communityReady()?'masterModerationProfile':'profile',{id}),panel=page('Edit '+member.name),a=member.appearance||{};
    button(panel,'‹ Administration',manage);
    const dn=field(panel,'Display name',member.name,32),status=field(panel,'Status',member.status||'',80),bio=editor(panel,'Public bio',member.bio||'',2000);
    picker(panel,status);
    const avatar=field(panel,'Avatar image URL',a.avatar||'',2000,'url'),banner=field(panel,'Banner image URL',a.banner||'',2000,'url');
    const region=field(panel,'Country code (blank = International)',a.region||'',2),frame=field(panel,'Decoration name',a.frame||'None',100);
    const options=(data.titles||[]).filter(t=>data.awards?.some(x=>x.member===id&&x.title===t.id));
    const equipped=select(panel,'Equipped awarded title',[['','None'],...options.map(t=>[t.id,t.name])]);equipped.value=member.title?.id||'';
    button(panel,'Save member profile',async()=>{
      const value=dn.value.trim(),r=region.value.trim().toUpperCase();
      if(!value||r&&!/^[A-Z]{2}$/.test(r)||avatar.value&&!url(avatar.value)||banner.value&&!url(banner.value))throw Error('Use a name, valid HTTPS image URLs and optional two-letter country code.');
      await action('editMember',{id,value,status:status.value.trim(),bio:bio.value.trim(),appearance:{...a,avatar:url(avatar.value),banner:url(banner.value),region:r,frame:frame.value.trim()||'None'},target:equipped.value||null});
    })
   });
   if(m.role!=='Founder'){
    if(founder()){
     const role=select(card,'Permissions',['Member','Verifier','Admin'].map(t=>[t,t]));role.value=m.role;
     button(card,'Save role',()=>action('role',{id,value:role.value}));
     const reason=field(card,'Verification reason (blank to remove)',m.reason||'',160);button(card,'Update checkmark',()=>action('verify',{id,value:reason.value}))
    }
    button(card,'Clear public profile',()=>confirm('Clear this member’s name, images, status and bio?')&&action('moderate',{id}))
   }
   if(founder())for(const t of data.titles||[]){
    const has=data.awards?.some(a=>a.member===id&&a.title===t.id);
    button(card,(has?'Revoke · ':'Award · ')+t.name,()=>action(has?'revoke':'award',{id,target:t.id}))
   }
  }};q.oninput();
  const audit=make(auditPanel,'div','','ucCard');make(audit,'h3','Recent actions');
  for(const a of data.audit||[])make(audit,'p',new Date(a.created).toLocaleString('en-IE')+' · '+(playerID(data.members.find(m=>m.id===a.actor))||'Former member')+' · '+a.action+' '+(playerID(data.members.find(m=>m.id===a.subject))||a.subject.slice(0,8)))
 }
 const handle=fn=>()=>fn().catch(e=>alert(e.message));
 const communitySettings=document.createElement('button');communitySettings.type='button';communitySettings.textContent='Privacy, friends & challenges';communitySettings.hidden=true;
 $('ucPublic').after(communitySettings);communitySettings.onclick=handle(privacy);
 $('ucAdmin').onclick=handle(manage);$('ucReview').onclick=handle(evidence);$('ucMembers').onclick=handle(directory);
 $('ucPublic').onclick=handle(()=>visit(playerID(me())||user.id));
 $('ucRotate').onclick=handle(async()=>{
  const p=page('Change password'),password=field(p,'New password','',128,'password'),confirmPassword=field(p,'Confirm password','',128,'password');
  password.autocomplete=confirmPassword.autocomplete='new-password';
  button(p,'Update password',async()=>{
   if(password.value.length<8||password.value!==confirmPassword.value)throw Error('Enter matching passwords of at least 8 characters.');
   const {error}=await db.auth.updateUser({password:password.value});if(error)throw error;p.replaceChildren();make(p,'p','Your new password is active.')
  })
 });
 window.UC={privacyControl,publishProgress:p=>api("publishProgress",p),publicPosts:posts,playerID,titleBadge,statusBubble,hash,session,edit,formatted,mine,name,tip,directory:handle(directory),get self(){return self},get uid(){return user?.id},equip:async id=>{await api('equip',{id});await refresh()}};
 addEventListener('load',()=>{const id=location.pathname.match(/\/([0-9]{6})\/?$/)?.[1]||new URLSearchParams(location.search).get('member');if(id&&(/^[0-9]{1,6}$/.test(id)||/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)))handle(async()=>{await window.connectUC();await visit(id)})()})
})();


