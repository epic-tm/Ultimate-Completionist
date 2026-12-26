(()=>{
 const $=id=>document.getElementById(id), modal=$('social'),content=$('socialContent');
 let db,user,self,epoch=0,view=0;
 const playerID=m=>Number.isInteger(m?.player_id)&&m.player_id>0?String(m.player_id).padStart(6,'0'):'';
 const matches=(m,value,staff=false)=>{const q=value.trim().toLowerCase();return [m.name,playerID(m),m.id,staff?m.email:''].join(' ').toLowerCase().includes(q)||(/^\d{1,6}$/.test(q)&&Number(q)===m.player_id)};
 const publicLink=m=>new URL(playerID(m)||('?member='+encodeURIComponent(m.id)),document.baseURI).href;
 const me=()=>self?.profile,admin=()=>['Founder','Admin'].includes(self?.role),founder=()=>self?.role==='Founder';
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
  $('ucID').textContent=playerID(me())?'Player ID · '+playerID(me()):'Player ID unavailable';$('ucPublic').hidden=false;$('ucAdmin').hidden=!admin();
  $('ucReview').hidden=!founder();$('ucReview').textContent='Evidence & reviews';
 }
 async function session(client,next){
  db=client;if(next?.id===user?.id)return;
  epoch++;user=next;self=null;window.refreshFeatureLocks?.();modal.close();$('ucReview').hidden=true;$('ucAdmin').hidden=true;$('ucID').textContent='';$('ucPublic').hidden=true;
  queueMicrotask(()=>{if(!self)window.applyMember?.(null)});name($('dProfile').querySelector('strong'),null);
  if(user)try{await refresh()}catch(e){$('ucID').textContent=e.message}
 }
 function edit(p,draft){
  if(!me())return ()=>true;
  const block=make(p,'div','','socialBody');
  const dn=field(block,'Public display name',me().name,32),status=field(block,'Status',me().status,80),bio=editor(block,'Public bio',me().bio,2000);
  picker(block,status);make(block,'small','Your name, status, bio and selected images will be public.');
  return async region=>{
   if(!dn.value.trim()){dn.focus();return false}
   const appearance={region,avatar:url(draft.avatar),banner:url(draft.banner),frame:draft.frame||'None'};
   await api('save',{value:dn.value.trim(),status:status.value.trim(),bio:bio.value.trim(),appearance});await refresh();return true
  }
 }
 function itemName(c){return trees[c.domain]?.find(n=>String(n.id)===c.item)?.name||c.item}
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
  const p=page('Player Profile');button(p,'‹ Rankings & members',directory);
  const m=await api('profile',/^\d{1,6}$/.test(id)?{player_id:id}:{id});await loadEmojis().catch(console.warn);if(!m){make(p,'p','Profile unavailable.');return}
  if(!p.isConnected)return;
  const a=m.appearance;
  if(url(a.banner)){const banner=make(p,'img','','ucBanner');banner.referrerPolicy='no-referrer';banner.src=url(a.banner)}
  const head=row(p);window.memberPortrait(head,{avatar:url(a.avatar),frame:a.frame,founder:m.founder===true});
  const identity=make(head,'div');name(make(identity,'h2'),m);
  if(a.region&&/^[A-Z]{2}$/.test(a.region))make(identity,'small',new Intl.DisplayNames(['en'],{type:'region'}).of(a.region));
  if(m.title){const b=make(identity,'span',m.title.name,'ucTitle');tip(b,titleBadge(b,m.title)||'Awarded by Founder')}
  statusBubble(head,m.status);head.classList.add('ucPublicHead');
  make(p,'small',playerID(m)?'Player ID · '+playerID(m):'Player ID unavailable');
  button(p,'Copy profile link',async()=>{const link=publicLink(m);try{await navigator.clipboard.writeText(link);$('socialName').textContent='Link copied'}catch{prompt('Profile link',link)}});
  if(m.id===user?.id)button(p,'Edit Profile',()=>{modal.close();openProfile();document.querySelector('#identity .sky button')?.click()});
  if(m.bio){make(p,'h3','About me');formatted(p,m.bio)}
  if(m.verified.length){make(p,'h3','Verified achievements');for(const v of m.verified){const b=make(p,'div','✓ '+itemName(v));tip(b,'Approved '+new Date(v.date).toLocaleDateString('en-IE'))}}
  make(p,'h3','Posts');posts(p,m)
 }
 async function directory(){
  const p=page('Global rankings'),q=field(p,'Find a member by display name or Player ID','',80,'search'),list=make(p,'div','','socialBody');
  make(p,'small','Ranks count verified achievements among members.');
  const people=await api('directory');
  q.oninput=()=>{list.replaceChildren();for(const m of people.filter(m=>matches(m,q.value))){
   const b=button(list,'',()=>visit(m.id));b.className='ucMember';make(b,'span',(m.score?'#'+m.place:'—')+'  '+m.name+(m.reason?' ✓':''));make(b,'small',(playerID(m)||'—')+' · '+m.score+' verified')
  }if(!list.childElementCount)make(list,'p','No members found.')};q.oninput()
 }
 async function evidence(){
  if(!founder())return;
  const p=page('Achievement evidence'),list=await api('claims');
  const options=categories.flatMap(d=>trees[d.id].map(n=>[JSON.stringify([d.id,String(n.id)]),d.name+' · '+n.name]));
  const item=select(p,'Achievement',options),link=field(p,'Private evidence link (HTTPS)','',2000,'url');
  make(p,'small','Only you and authorised reviewers can see evidence. Approved achievements appear publicly.');
  button(p,'Submit for review',async()=>{const [domain,key]=JSON.parse(item.value);if(!url(link.value))return link.focus();await api('submit',{domain,item:key,value:url(link.value)});await evidence()});
  for(const c of list){
   const card=make(p,'div','','ucCard');make(card,'h3',itemName(c)+' · '+c.state);
   if(c.member!==user.id)button(card,'View member',()=>visit(c.member));
   if(url(c.evidence)){const a=make(card,'a','Open evidence · '+new URL(c.evidence).hostname);a.href=url(c.evidence);a.target='_blank';a.rel='noopener noreferrer'}
   if(c.notes)make(card,'p',c.notes);
   if(c.member!==user.id&&c.state==='Pending'){
    const notes=field(card,'Review notes','',500);for(const value of ['Approved','Rejected'])button(card,value==='Approved'?'Approve':'Reject',async()=>{await api('review',{id:c.id,value,notes:notes.value});await evidence()})
   }
  }
 }
 let adminTab='Members';
 async function manage(){
  const p=page('Administration'),data=await api('manage');
  const action=async(op,params)=>{await api(op,params);await refresh();await manage()};
  const tabs=make(p,'div','','ucAdminTabs'),sections={};for(const label of (founder()?['Members','Titles','Emojis','Invitations','Audit']:['Members','Audit'])){const b=make(tabs,'button',label);b.type='button';b.onclick=()=>{adminTab=label;selectTab()};const section=make(p,'section','','ucAdminSection');sections[label]={b,section};}function selectTab(){if(!sections[adminTab])adminTab='Members';for(const [label,{b,section}] of Object.entries(sections)){section.hidden=label!==adminTab;b.setAttribute('aria-pressed',String(label===adminTab))}}selectTab();const members=sections.Members.section,auditPanel=sections.Audit.section;
  if(founder())button(members,'Review evidence',evidence);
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
    const member=await api('profile',{id}),panel=page('Edit '+member.name),a=member.appearance||{};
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
 window.UC={playerID,titleBadge,statusBubble,hash,session,edit,formatted,mine,name,tip,directory:handle(directory),get self(){return self},get uid(){return user?.id},equip:async id=>{await api('equip',{id});await refresh()}};
 addEventListener('load',()=>{const id=location.pathname.match(/\/([0-9]{6})\/?$/)?.[1]||new URLSearchParams(location.search).get('member');if(id&&(/^[0-9]{1,6}$/.test(id)||/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)))handle(async()=>{await window.connectUC();await visit(id)})()})
})();

