(()=>{
 const $=id=>document.getElementById(id), modal=$('social'),content=$('socialContent');
 let db,user,self,epoch=0,view=0;
 const playerID=m=>Number.isInteger(m?.player_id)&&m.player_id>0?String(m.player_id).padStart(6,'0'):'';
 const matches=(m,value,staff=false)=>{const q=value.trim().toLowerCase();return [m.name,playerID(m),m.id,staff?m.email:''].join(' ').toLowerCase().includes(q)||(/^\d{1,6}$/.test(q)&&Number(q)===m.player_id)};
 const publicLink=m=>new URL(playerID(m)||('?member='+encodeURIComponent(m.id)),document.baseURI).href;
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
 const richIcons={"bold":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><text x=\"12\" y=\"19\" text-anchor=\"middle\" font-family=\"Georgia,serif\" font-size=\"24\" font-weight=\"bold\" fill=\"currentColor\">B</text></svg>","italic":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><text x=\"12\" y=\"19\" text-anchor=\"middle\" font-family=\"Georgia,serif\" font-size=\"24\" font-weight=\"bold\" font-style=\"italic\" fill=\"currentColor\">I</text></svg>","underline":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><text x=\"12\" y=\"16\" text-anchor=\"middle\" font-family=\"Georgia,serif\" font-size=\"20\" font-weight=\"bold\" fill=\"currentColor\">U</text><path d=\"M5 21h14\"/></svg>","strike":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><text x=\"12\" y=\"19\" text-anchor=\"middle\" font-family=\"Georgia,serif\" font-size=\"24\" font-weight=\"bold\" fill=\"currentColor\">S</text><path d=\"M2 12h20\"/></svg>","spoiler":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 3l18 18M3 12c2-3 5-6 9-6 4 0 7 3 9 6-1 2-3 4-5 5M8 17c-2-1-4-3-5-5m6-4 6 6m-5-4a3 3 0 0 0 4 4\"/></svg>","heading":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><text x=\"12\" y=\"19\" text-anchor=\"middle\" font-family=\"Georgia,serif\" font-size=\"24\" font-weight=\"bold\" fill=\"currentColor\">H</text></svg>","link":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M10 15l4-6m-5-1 3-3a5 5 0 0 1 7 7l-3 3m-8-6-3 3a5 5 0 0 0 7 7l3-3\"/></svg>","image":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><circle cx=\"8\" cy=\"9\" r=\"1.5\" fill=\"currentColor\"/><path d=\"m3 17 5-4 3 3 5-6 5 5\"/></svg>","youtube":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"2\" y=\"5\" width=\"20\" height=\"14\" rx=\"4\" fill=\"currentColor\" stroke=\"none\"/><path d=\"m10 9 6 3-6 3Z\" fill=\"#22232e\" stroke=\"none\"/></svg>","video":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"2\" y=\"5\" width=\"14\" height=\"14\" rx=\"2\" fill=\"currentColor\" stroke=\"none\"/><path d=\"m16 10 5-4v12l-5-4z\" fill=\"currentColor\" stroke=\"none\"/></svg>","ordered":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 5h12M9 12h12M9 19h12\"/><text x=\"4\" y=\"7\" text-anchor=\"middle\" font-size=\"7\" font-family=\"sans-serif\" stroke=\"none\" fill=\"currentColor\">1</text><text x=\"4\" y=\"14\" text-anchor=\"middle\" font-size=\"7\" font-family=\"sans-serif\" stroke=\"none\" fill=\"currentColor\">2</text><text x=\"4\" y=\"21\" text-anchor=\"middle\" font-size=\"7\" font-family=\"sans-serif\" stroke=\"none\" fill=\"currentColor\">3</text></svg>","bullet":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 5h12M9 12h12M9 19h12\"/><circle cx=\"4\" cy=\"5\" r=\"1.4\" fill=\"currentColor\"/><circle cx=\"4\" cy=\"12\" r=\"1.4\" fill=\"currentColor\"/><circle cx=\"4\" cy=\"19\" r=\"1.4\" fill=\"currentColor\"/></svg>","center":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M7 4h10M3 9h18M7 14h10M3 19h18\"/></svg>","quote":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 6h7v7c0 3-2 6-5 6l-1-3c2 0 3-1 3-3H3zM14 6h7v7c0 3-2 6-5 6l-1-3c2 0 3-1 3-3h-4z\" fill=\"currentColor\" stroke=\"none\"/></svg>","code":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18\"/></svg>","emoji":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M7 14c2 3 8 3 10 0\"/><circle cx=\"9\" cy=\"9\" r=\"1\" fill=\"currentColor\"/><circle cx=\"15\" cy=\"9\" r=\"1\" fill=\"currentColor\"/></svg>"};
 const richLabels={bold:'Bold',italic:'Italic',underline:'Underline (legacy only)',strike:'Strikethrough',spoiler:'Spoiler',heading:'Heading',link:'Insert link',image:'Insert image',youtube:'Insert YouTube',video:'Insert video',ordered:'Numbered list',bullet:'Bullet list',center:'Center',quote:'Quote',code:'Code',emoji:'Custom emojis'};
 // One composer and rendering contract for Bio, Activity and legacy profile tools.
 function richEditor(p,name,stored,limit,options={}){
  const original=stored||'',bioFormat=options.biography&&window.ucBiography,decoded=bioFormat?bioFormat.decode(original):window.ucAFM.decode(original),initialMode=decoded.mode;let mode=initialMode;
  const box=make(p,'div','','ucEditor ucRichEditor');let modeSelect,modeHint;
  if(options.modeChooser){const modeLabel=make(box,'label','Formatting ','profileBioMode');modeSelect=make(modeLabel,'select');modeSelect.setAttribute('aria-label','Bio formatting');for(const [v,t] of [['legacy','UC legacy'],['afm','AniList Markdown']])modeSelect.append(new Option(t,v));modeSelect.value=mode;modeHint=make(modeLabel,'small','','profileDeviceNotice')}
  const label=make(box,'label',name),bar=make(box,'div','','ucRichToolbar'),area=make(box,'textarea'),preview=make(box,'div','','ucRichPreview');bar.setAttribute('role','group');bar.setAttribute('aria-label','Formatting tools');
  area.value=decoded.source;const initial=area.value;area.rows=4;area.setAttribute('aria-label',name);
  const buttons=new Map();let emojiPanel;
  function insert(before,after=''){const a=area.selectionStart,b=area.selectionEnd;area.setRangeText(before+area.value.slice(a,b)+after,a,b,'end');area.focus();area.dispatchEvent(new Event('input'))}
  function listInsert(numbered){const a=area.selectionStart,b=area.selectionEnd,raw=area.value.slice(a,b)||'text',prefix=a>0&&area.value[a-1]!=='\n'?'\n':'';const lines=raw.split('\n').map((line,i)=>(numbered?(i+1)+'. ':'- ')+line);area.setRangeText(prefix+lines.join('\n'),a,b,'end');area.focus();area.dispatchEvent(new Event('input'))}
  const actions={bold:()=>insert('**','**'),italic:()=>insert('*','*'),underline:()=>insert('__','__'),strike:()=>insert('~~','~~'),spoiler:()=>mode==='afm'?insert('~!','!~'):insert('||','||'),heading:()=>insert('# '),link:()=>insert('[','](https://)'),image:()=>insert('img220(',')'),youtube:()=>insert('youtube(',')'),video:()=>insert('webm(',')'),ordered:()=>listInsert(true),bullet:()=>listInsert(false),center:()=>insert('~~~','~~~'),quote:()=>insert('> '),code:()=>insert('`','`'),emoji:()=>{if(emojiPanel){emojiPanel.open=!emojiPanel.open;buttons.get('emoji').setAttribute('aria-expanded',String(emojiPanel.open));if(emojiPanel.open)emojiPanel.querySelector('input')?.focus()}}};
  for(const key of Object.keys(richIcons)){const b=make(bar,'button','','ucRichTool');b.type='button';b.innerHTML=richIcons[key];b.setAttribute('aria-label',richLabels[key]);b.title=richLabels[key];b.onclick=actions[key];b.addEventListener('pointerdown',e=>{if(key!=='emoji'&&e.pointerType==='mouse')e.preventDefault()});buttons.set(key,b)}
  picker(box,area);emojiPanel=box.querySelector('.ucEmojiPicker');buttons.get('emoji').setAttribute('aria-expanded','false');
  const refreshPreview=()=>{preview.replaceChildren();if(area.value){if(bioFormat&&decoded.extended){try{bioFormat.render(preview,bioFormat.encode(area.value,mode,true),{emojiText})}catch{preview.textContent=area.value}}else window.ucAFM.render(preview,area.value,{mode,emojiText,limit})}preview.hidden=!area.value;const max=bioFormat&&decoded.extended?limit-bioFormat.encode('x',mode,true).length+1:window.ucAFM.maxSourceLength(mode,limit);area.maxLength=max;label.textContent=name+' · '+Array.from(area.value).length+'/'+max;const underline=buttons.get('underline');underline.disabled=underline.hidden=mode==='afm';if(modeHint)modeHint.textContent=mode==='afm'?'__text__ is bold.':'Legacy underline is preserved; switch to AniList for its bold syntax.'};
  area.oninput=refreshPreview;if(modeSelect)modeSelect.onchange=()=>{mode=modeSelect.value;refreshPreview()};
  area.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey)return;const key={b:'bold',i:'italic',u:'underline'}[e.key.toLowerCase()];if(key&&!buttons.get(key)?.disabled){e.preventDefault();buttons.get(key).click()}});refreshPreview();
  const changed=()=>area.value!==initial||mode!==initialMode;
  return {input:area,preview,changed,value:()=>changed()?(bioFormat&&decoded.extended?bioFormat.encode(area.value,mode,true):window.ucAFM.encode(area.value,mode,limit)):original};
 }
 function editor(p,name,value,limit){return richEditor(p,name,value,limit).input}
 function profileBioField(p,stored){return richEditor(p,'Public bio',stored,2000,{biography:true})}
 // Historical posts keep their established renderer, new marked posts share the bio parser.
 function postText(p,stored){if(window.ucBiography?.isPost(stored))window.ucBiography.render(p,stored,{emojiText,kind:'post'});else if(typeof stored==='string'&&stored.startsWith(window.ucAFM.marker))window.ucAFM.render(p,stored,{emojiText,limit:4000});else formatted(p,stored||'')}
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
  if(m?.reason){const b=make(n,'span','','ucCheck');b.style.background='transparent';const image=make(b,'img','','ucVerifiedAsset');image.alt='Verified';image.src='assets/profile-identity/verified.png?v=e278bb9b';image.decoding='async';tip(b,m.reason)}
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
  const current=epoch,uid=user?.id;
  const guard=()=>{if(current!==epoch||uid!==user?.id)throw Error('Account changed. Please reopen.')};
  const next=await api('self');guard();
  self=next;window.refreshFeatureLocks?.();if(window.questStore?.key==='uc-quests-v1:'+uid)questStore.setFounder(founder());await loadEmojis().catch(console.warn);guard();
  const ranking=await api('directory');guard();self.rank=ranking.find(m=>m.id===uid&&m.score)?.place;
  await discoverActivity(uid);guard();
  window.applyMember?.(self);name($('dProfile').querySelector('strong'),me());
  $('ucID').textContent=playerID(me())?'Player ID · '+playerID(me()):'Player ID unavailable';$('ucPublic').hidden=false;$('ucAdmin').hidden=!admin();
  $('ucReview').hidden=!eligibleEvidence();$('ucReview').textContent=eligibleReview()?'Evidence & reviews':'My achievement evidence';
 }
 async function session(client,next){
  db=client;ensureProfileEditorAdapter();if(next?.id===user?.id)return;
  epoch++;user=next;self=null;window.refreshFeatureLocks?.();modal.close();$('ucReview').hidden=true;$('ucAdmin').hidden=true;$('ucID').textContent='';$('ucPublic').hidden=true;
  queueMicrotask(()=>{if(!self)window.applyMember?.(null)});name($('dProfile').querySelector('strong'),null);
  if(user)try{await refresh()}catch(e){$('ucID').textContent=e.message}
 }
 // The current RPC replaces all profile fields; omitted editor fields must
 // round-trip from authenticated self, not from local preview/form defaults.
 function ensureProfileEditorAdapter(){
  if(!db||!window.UCProfilePersistence||window.UCProfileDefinitiveAdapter)return;
  window.UCProfileDefinitiveAdapter=UCProfilePersistence.create({rpc:async(name,p)=>{
   if(name!=='uc_profile_editor_api'||!db)throw Error('Profile editor connection unavailable');
   const current=epoch,client=db,uid=user?.id;const result=await client.rpc(name,p);
   if(current!==epoch||client!==db||uid!==user?.id)throw Error('Account changed. Please reopen.');
   return result;
  },sessionGuard:async uid=>!!user&&user.id===uid&&self?.profile?.id===uid});
 }
 async function refreshEditorAccount(uid){if(user?.id!==uid||self?.profile?.id!==uid)return false;await refresh();return user?.id===uid&&self?.profile?.id===uid;}
 const appearanceFields=['region','avatar','banner','frame'];
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 async function saveProfile(changes={},expectedUid=user?.id){
  if(!user||!me()||me().id!==user.id||expectedUid!==user.id)throw Error('Account changed. Please reopen.');
  const current=epoch,uid=user.id,profile=me(),allowed=['name','status','bio','appearance','titleId'];
  const guard=()=>{if(current!==epoch||user?.id!==uid)throw Error('Account changed. Please reopen.')};
  if(!changes||typeof changes!=='object'||Array.isArray(changes)||Object.keys(changes).some(k=>!allowed.includes(k)))throw Error('Unsupported profile change.');
  const appearance={};
  for(const key of appearanceFields)if(own(profile.appearance||{},key))appearance[key]=profile.appearance[key];
  const payload={value:profile.name,status:profile.status,bio:profile.bio,appearance};
  let changed=false;
  for(const [key,field,limit] of [['name','value',32],['status','status',80],['bio','bio',2000]])if(own(changes,key)){
   const raw=changes[key];
   if(typeof raw!=='string')throw Error('Invalid '+key+'.');
   const value=key==='name'?raw.trim():raw;
   if(Array.from(value).length>limit||(key==='name'&&!value))throw Error('Invalid '+key+'.');
   if(payload[field]!==value){payload[field]=value;changed=true}
  }
  if(own(changes,'appearance')){
   const a=changes.appearance;
   if(!a||typeof a!=='object'||Array.isArray(a)||Object.keys(a).some(k=>!appearanceFields.includes(k)))throw Error('Unsupported profile appearance.');
   for(const key of Object.keys(a)){
    const val=a[key];
    if(typeof val!=='string')throw Error('Invalid '+key+'.');
    if((key==='avatar'||key==='banner')&&val&&!url(val))throw Error('Use a direct HTTPS image link.');
    if(key==='region'&&!/^([A-Z]{2})?$/.test(val))throw Error('Invalid country or region.');
    if(key==='frame'&&(!val||Array.from(val).length>100))throw Error('Invalid decoration.');
    if(val!==(appearance[key]??(key==='frame'?'None':''))){appearance[key]=val;changed=true}
   }
  }
  let equipChanged=false;
  if(own(changes,'titleId')){
   const id=changes.titleId;
   if(id!==null&&!(typeof id==='string'&&(self.titles||[]).some(t=>t.id===id)))throw Error('Title unavailable.');
   equipChanged=id!==(profile.title?.id||null)
  }
  // Validate both requests before writing. The RPC has no atomic combined
  // save+equip operation; refresh after a partial success before retrying.
  let saved=false;
  try{
   if(changed){guard();await api('save',payload);saved=true}
   if(equipChanged){guard();await api('equip',{id:changes.titleId});saved=true}
  }finally{if(saved){guard();await refresh();guard()}}
  return true
 }
 function edit(p,draft){
  if(!me())return ()=>true;
  const uid=user.id,block=make(p,'div','','socialBody');
  const dn=field(block,'Public display name',me().name,32),status=field(block,'Status',me().status,80),bio=profileBioField(block,me().bio);
  const initial={name:dn.value,status:status.value};
  picker(block,status);make(block,'small','Your name, status, bio and selected images will be public.');
  return async region=>{
   if(!dn.value.trim()){dn.focus();return false}
   const changes={appearance:{region,avatar:url(draft.avatar),banner:url(draft.banner),frame:draft.frame||'None'}};
   for(const [key,input] of [['name',dn],['status',status]])if(input.value!==initial[key])changes[key]=input.value;if(bio.changed())changes.bio=bio.value();
   return saveProfile(changes,uid)
  }
 }
 // Existing social RPC only. Bind the mutation to the exact authenticated session token;
 // the legacy endpoint has no expectedActor field and the token may otherwise switch in-flight.
 // Discover capability without indefinitely blocking the legacy profile. A slow
 // verified response may enable Activity later; stale session responses are ignored.
 let activityCapability=null;
 function activityAvailable(){return !!activityCapability?.enabled&&activityCapability.client===db&&activityCapability.epoch===epoch&&activityCapability.uid===user?.id&&me()?.id===user?.id}
 async function discoverActivity(uid){
  const current=epoch,client=db;
  if(!client||!uid||user?.id!==uid||me()?.id!==uid)return false;
  const previous=activityCapability;
  if(previous?.client===client&&previous.epoch===current&&previous.uid===uid){
   if(previous.enabled)return true;
   if(previous.pending||Date.now()<previous.retryAfter)return false;
  }
  const result={client,epoch:current,uid,enabled:false,pending:true,retryAfter:0};activityCapability=result;
  const valid=()=>activityCapability===result&&client===db&&current===epoch&&user?.id===uid&&me()?.id===uid;
  let softTimer,hardTimer,late=false,controller;
  const complete=(async()=>{
   try{
    let rpc=client.rpc('uc_activity_api',{op:'capabilities',p:{expectedActor:uid}});
    if(typeof rpc?.abortSignal==='function'){controller=new AbortController();rpc=rpc.abortSignal(controller.signal)}
    const response=await Promise.race([Promise.resolve(rpc),new Promise(resolve=>{hardTimer=setTimeout(()=>{controller?.abort();resolve(null)},20000)})]);
    if(!valid())return false;
    result.enabled=!response?.error&&response?.data?.version===1&&response?.data?.activity===true;
    if(result.enabled&&late)window.dispatchEvent(new Event('uc:activity-capability'));
    return result.enabled;
   }catch{return false}finally{clearTimeout(hardTimer);result.pending=false;result.retryAfter=Date.now()+30000}
  })();
  try{return await Promise.race([complete,new Promise(resolve=>{softTimer=setTimeout(()=>{late=true;resolve(false)},2500)})])}finally{clearTimeout(softTimer)}
 }
 // Bind every request to the exact authenticated session both client- and server-side.
 async function activityTransport(op,p={},expectedUid=user?.id){
  if(!activityAvailable())throw Error('Enhanced Activity is unavailable.');
  const current=epoch,uid=user?.id,client=db;
  const guard=()=>{if(!client||client!==db||current!==epoch||!uid||user?.id!==uid||me()?.id!==uid||expectedUid!==uid)throw Error('Account changed. Reopen Activity.');};guard();
  if(!['list','create','update','delete','pin'].includes(op)||typeof p.profile!=='string'||!p.profile)throw Error('Invalid Activity request.');
  const {data:sessionData,error:sessionError}=await client.auth.getSession();guard();
  const session=sessionData?.session;if(sessionError||session?.user?.id!==uid||typeof session.access_token!=='string'||!session.access_token)throw Error('Sign in again before changing Activity.');
  const rpc=client.rpc('uc_activity_api',{op,p:{...p,expectedActor:uid}});
  if(typeof rpc.setHeader!=='function')throw Error('Account connection cannot safely commit this action. Reconnect.');
  const {data,error}=await rpc.setHeader('Authorization','Bearer '+session.access_token);guard();if(error)throw Error(error.message);
  if(op==='list'){
   if(!data||!Array.isArray(data.entries)||data.entries.length>100||!(data.next===null||typeof data.next==='object'))throw Error('Activity response unavailable.');
   return data;
  }
  if(op==='delete'){if(data?.deleted!==true)throw Error('Activity deletion was not confirmed. Reopen Activity before retrying.');return data}
  const e=data?.entry;
  const same=!!e&&e.id===(op==='create'?p.requestId:p.id)&&e.recipient?.id===p.profile&&e.author?.id===uid&&e.kind===(op==='create'?(uid===p.profile?'post':'message'):p.kind)&&Number.isInteger(e.version)&&e.version>0;
  if(!same||(op==='create'&&e.body!==p.body)||(op==='update'&&(e.body!==p.body||e.version<=p.version))||(op==='pin'&&(e.pinned!==p.pinned||e.version<=p.version)))throw Error('Activity action was not confirmed. Reopen Activity before retrying.');
  return data;
 }
 async function refreshActivityPosts(uid){
  const current=epoch,client=db;const guard=()=>{if(!client||client!==db||current!==epoch||user?.id!==uid||me()?.id!==uid)throw Error('Account changed. Reopen Activity.')};guard();await refresh();guard();return true
 }
 const pendingActivityActions=new Set();
 async function activityLegacyTransport(op,p={},expectedUid=user?.id){
  const current=epoch,uid=user?.id,client=db;
  const moderator=op==='delete'&&p.profile!==uid&&admin(),owner=p.profile===uid;
  const guard=()=>{if(!client||client!==db||current!==epoch||!uid||user?.id!==uid||me()?.id!==uid||expectedUid!==uid||(!owner&&(!moderator||!admin())))throw Error('Account changed or action unavailable. Reopen Activity.')};guard();
  if(!['create','delete','pin'].includes(op)||(!owner&&op!=='delete'))throw Error('Unsupported Activity action.');
  if(typeof p.profile!=='string'||!p.profile)throw Error('Profile unavailable.');
  if(op==='create'&&(typeof p.body!=='string'||!p.body.trim()||Array.from(p.body).length>4000))throw Error('Post source is invalid or too long.');
  const old=owner&&op!=='create'?me().posts?.find(x=>x.id===p.id&&x.author===uid):null;
  if(owner&&op!=='create'&&!old)throw Error('Your post is unavailable.');
  if(op==='pin'&&typeof p.pinned!=='boolean')throw Error('Invalid pin request.');
  const key=uid+':'+(op==='create'?'new':p.profile+':'+p.id);if(pendingActivityActions.has(key))throw Error('Activity action is already updating.');pendingActivityActions.add(key);
  try{
   const {data:sessionData,error:sessionError}=await client.auth.getSession();guard();
   const session=sessionData?.session;if(sessionError||session?.user?.id!==uid||typeof session.access_token!=='string'||!session.access_token)throw Error('Sign in again before changing Activity.');
   const call=async(op,p)=>{
    guard();const rpc=client.rpc('uc_social_api',{op,p});
    if(typeof rpc.setHeader!=='function')throw Error('Account connection cannot safely commit this action. Reconnect.');
    const {data,error}=await rpc.setHeader('Authorization','Bearer '+session.access_token);guard();
    if(error)throw Error(error.message);return data;
   };
   if(moderator){const target=await call('profile',{id:p.profile});if(target?.id!==p.profile||!target.posts?.some(x=>x.id===p.id&&x.author===p.profile))throw Error('Post unavailable. Reopen Activity.')}
   if(op==='pin'&&!!old.pinned===p.pinned)return {refreshed:true};
   const data=await call(op==='create'?'post':op==='delete'?'remove':'pin',op==='create'?{value:p.body}:{id:p.id});
   if(data!==true)throw Error('Activity action was not confirmed. Reopen Activity before retrying.');
   if(moderator){
    let target;try{target=await call('profile',{id:p.profile})}catch(e){guard();return {refreshed:false}}
    if(target?.id!==p.profile||!Array.isArray(target.posts))return {refreshed:false};
    if(target.posts.some(x=>x.id===p.id&&x.author===p.profile))throw Error('Post remains available. Reopen Activity before trying again.');
    return {refreshed:true,member:target};
   }
   try{await refresh();guard()}catch(e){guard();return {refreshed:false}}
   // Legacy pin toggles without CAS. Report the server's actual refreshed
   // state instead of claiming the requested value or retrying a toggle.
   const actual=me().posts?.find(x=>x.id===p.id&&x.author===uid);
   if(op==='pin'&&(!actual||!!actual.pinned!==p.pinned))throw Error('Post changed. Activity refreshed; review the current pin before trying again.');
   if(op==='delete'&&actual)throw Error('Post remains available. Activity refreshed; review before trying again.');
   return {refreshed:true};
  }finally{pendingActivityActions.delete(key)}
 }
 const pendingPins=new Set();
 async function togglePostPin(id,expectedUid=user?.id){
  const uid=user?.id,current=epoch;
  if(!uid||me()?.id!==uid||expectedUid!==uid)throw Error('Account changed. Please reopen.');
  if(typeof id!=='string'||!me().posts?.some(post=>post.id===id&&post.author===uid))throw Error('Your post is unavailable.');
  const key=uid+':'+id;
  if(pendingPins.has(key))throw Error('Post pin is already updating.');
  pendingPins.add(key);
  try{
   await api('pin',{id});
   if(current!==epoch||user?.id!==uid)throw Error('Account changed. Please reopen.');
   await refresh();
   if(current!==epoch||user?.id!==uid)throw Error('Account changed. Please reopen.');
   return me().posts?.find(post=>post.id===id)?.pinned??false
  }finally{pendingPins.delete(key)}
 }
 function itemName(c){return ucFindAchievement(c.domain,c.item)?.name||c.item}
 const postActionIcons={pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 3 6 6-4 1-3 5-1 4-8-8 4-1 5-3 1-4ZM9 15l-6 6"/></svg>',unpin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 3 6 6-4 1-2 3M5 11l4-1 2-1M9 15l-6 6M3 3l18 18"/></svg>',delete:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m-9 0 1 14h10l1-14M10 11v6m4-6v6"/></svg>'};
 function postAction(p,label,kind,fn){const b=button(p,label,fn);b.innerHTML=postActionIcons[kind];b.className='ucPostAction';b.setAttribute('aria-label',label);b.title=label;return b}
 function posts(p,m){
  if(!m.posts.length)make(p,'p','No posts yet.');
  for(const post of m.posts){
   const card=make(p,'article','','ucCard');
   make(card,'small',(post.pinned?'Pinned · ':'')+new Date(post.created).toLocaleDateString('en-IE',{dateStyle:'medium'}));
   postText(card,post.body);
   const actions=row(card);actions.classList.add('ucPostActions');
   const redraw=async()=>{if(m.id===user?.id)await refresh();if(modal.open)await visit(m.id)};
   if(m.id===user?.id)postAction(actions,post.pinned?'Unpin':'Pin',post.pinned?'unpin':'pin',async()=>{await api('pin',{id:post.id});await redraw()});
   if(admin()||m.id===user?.id)postAction(actions,'Delete','delete',async()=>{if(confirm('Delete this post?')){await api('remove',{id:post.id});await redraw()}})
  }
 }
 function mine(p){
  const box=make(p,'div','','socialBody');
  if(!me()){make(box,'p','Sign in from Dashboard → Account to publish.');button(box,'Find members',directory);return}
  const draft=richEditor(box,'Public post','',4000);
  const publish=button(box,'Publish',async()=>{if(!draft.input.value.trim())return draft.input.focus();await api('post',{value:draft.value()});await refresh()});publish.className='ucPublish';draft.preview.before(publish);
  posts(box,me())
 }
 async function visit(id){
  const m=await api('profile',/^\d{1,6}$/.test(id)?{player_id:id}:{id});await loadEmojis().catch(console.warn);if(!m)throw Error('Profile unavailable.');modal.close();history.replaceState(history.state,'',publicLink(m)+'#profile');window.showMemberProfile(m);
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
  const tabs=make(p,'div','','ucAdminTabs'),sections={};for(const label of (founder()?['Members','Titles','Emojis','Invitations','Audit']:['Members','Audit'])){const b=make(tabs,'button',label);b.type='button';b.onclick=()=>{adminTab=label;selectTab()};const section=make(p,'section','','ucAdminSection');sections[label]={b,section};}function selectTab(){if(!sections[adminTab])adminTab='Members';for(const [label,{b,section}] of Object.entries(sections)){section.hidden=label!==adminTab;b.setAttribute('aria-pressed',String(label===adminTab))}}selectTab();const members=sections.Members.section,auditPanel=sections.Audit.section;
  if(eligibleReview())button(members,'Review evidence',evidence);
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
    const dn=field(panel,'Display name',member.name,32),status=field(panel,'Status',member.status||'',80),bio=profileBioField(panel,member.bio);
    picker(panel,status);
    const avatar=field(panel,'Avatar image URL',a.avatar||'',2000,'url'),banner=field(panel,'Banner image URL',a.banner||'',2000,'url');
    const region=field(panel,'Country code (blank = International)',a.region||'',2),frame=field(panel,'Decoration name',a.frame||'None',100);
    const options=(data.titles||[]).filter(t=>data.awards?.some(x=>x.member===id&&x.title===t.id));
    const equipped=select(panel,'Equipped awarded title',[['','None'],...options.map(t=>[t.id,t.name])]);equipped.value=member.title?.id||'';
    button(panel,'Save member profile',async()=>{
      const value=dn.value.trim(),r=region.value.trim().toUpperCase();
      if(!value||r&&!/^[A-Z]{2}$/.test(r)||avatar.value&&!url(avatar.value)||banner.value&&!url(banner.value))throw Error('Use a name, valid HTTPS image URLs and optional two-letter country code.');
      await action('editMember',{id,value,status:status.value.trim(),bio:bio.value(),appearance:{...a,avatar:url(avatar.value),banner:url(banner.value),region:r,frame:frame.value.trim()||'None'},target:equipped.value||null});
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
 window.UC={publishProgress:p=>api("publishProgress",p),publicPosts:posts,playerID,titleBadge,statusBubble,hash,session,edit,saveProfile,refreshEditorAccount,profileTextEditor:editor,richEditor,postText,profileEmojiPicker:picker,profileEmojiText:emojiText,togglePostPin,activityLegacyTransport,activityTransport,refreshActivityPosts,discoverActivity:()=>discoverActivity(user?.id),get activityAvailable(){return activityAvailable()},formatted,mine,name,identity:name,tip,directory:handle(directory),get self(){return self},get uid(){return user?.id},equip:id=>saveProfile({titleId:id})};
 addEventListener('load',()=>{const id=location.pathname.match(/\/([0-9]{6})\/?$/)?.[1]||new URLSearchParams(location.search).get('member');if(id&&(/^[0-9]{1,6}$/.test(id)||/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)))handle(async()=>{await window.connectUC();await visit(id)})()})
})();


