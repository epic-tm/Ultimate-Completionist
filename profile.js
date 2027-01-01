(()=>{
 const root=document.querySelector('#profile'),body=root.querySelector('#pContent'),scroll=root.querySelector('#pScroll');
 const tabRoot=root.querySelector('#pTabs'),dialog=root.querySelector('dialog'),form=dialog.querySelector('form');
 tabRoot.replaceChildren();const tabs=['Main','Completionist','Activity','Favourites'].map((label,i)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.sectionLabel=label;if(i!==3)tabRoot.append(b);return b});
 const [value,date]=form.querySelectorAll('input');
 const today=()=>visitor?.progress?.today||questStore.today();
 let tab=0,completionTab=0,metric,visitor=null,mainSignature=null,collectionView=null,legacyManagement=null,legacySection=null,activityDate=null,spotlightView=null,spotlightSignature=null,heatmapView=null;
 const metrics=[['Chess rapid','Elo'],['VO2 max','ml/kg/min'],['5 km','seconds',true],['Pi recall','digits'],['3x3 cube','seconds',true],['Typing speed','WPM'],['Marathon','seconds',true],['Strict pull-ups','reps'],['Plank','seconds'],['3x3 average of 5','seconds',true]];
 function add(tag,txt='',cls='',parent=body){
   const el=document.createElement(tag);el.className=cls;el.textContent=txt;parent.append(el);return el;
 }
 function grid(items,parent=body){
   const panel=add('div','','pGrid',parent);
   for(const [label,result] of items)add('small',label,'',add('div',result,'',panel));
 }
 function line(label,result){
   const row=add('div',label,'pLine');add('span',result,'',row);
 }
 function activity(data,type){
   const days=new Map();
   let run=0,best=0,last,perfect=0,hits=0,total=0;
   const now=today();
   for(const d of Object.keys(data.daily||data.plans||{}).sort()){
     if(d>now||!/^20\d\d-\d\d-\d\d$/.test(d)||!Number.isFinite(Date.parse(d))||new Date(d+'T00:00:00Z').toISOString().slice(0,10)!==d)continue;
     const plan=data.plans?.[d],done=n=>data.history?.[d]?.includes(n.toLowerCase());
     const items=plan?.[type],pair=data.daily?.[d];
     if(data.daily&&(!Array.isArray(pair)||pair.length!==2||!Number.isInteger(pair[0])||!Number.isInteger(pair[1])||pair[0]<0||pair[1]<pair[0]))continue;
     if(!data.daily&&!Array.isArray(items))continue;
     const size=data.daily?pair[1]:items.length;
     if(!size)continue;
     const n=data.daily?pair[0]:items.filter(x=>typeof x==='string'&&(type==='Schedule'&&x==='Dailies'?Array.isArray(plan.Dailies)&&plan.Dailies.every(done):done(x))).length;
     days.set(d,[n,size]);hits+=n;total+=size;
     if(d===now&&n<size)continue;
     run=n===size?(Date.parse(d)-last===86400000?run+1:1):0;
     if(run)perfect++;
     best=Math.max(best,run);last=Date.parse(d);
   }
   if(Date.parse(now)-last>86400000)run=0;
   return {days,run,best,perfect,rate:total?Math.round(100*hits/total)+'%':'-'};
 }
 const duration=n=>n+(n===1?' day':' days');
 const identity=root.querySelector('#identity'),face=identity.querySelector('img'),original=face.src, neutral='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#292929"/><circle cx="32" cy="24" r="11" fill="#aaa"/><path d="M10 60v-7a22 22 0 0 1 44 0v7" fill="#aaa"/></svg>');
 const panel=add('dialog','','wardrobe',root);
 panel.setAttribute('aria-labelledby','wardrobeTitle');
 let key='uc-profile-v1:guest-v2';
 let prefs={};
 try{prefs=JSON.parse(localStorage.getItem(key))||{}}catch{}
 const collections={
  "Moonlight": {
    "Lunar Flowers": "lunar_flowers.png",
    "Starlight Tiara": "starlight_tiara.png",
    "Astral Aura": "astral_aura.png",
    "Luna Moths": "luna_moths.png",
    "Moonlit Charms": "moonlit_charms.png",
    "Liquid Moon": "liquid_moon.png"
  },
  "Animals": {
    "Neon Cat Hoodie": "neon_cat_hoodie.png",
    "Neon Cat Hoodie (Blue)": "neon_cat_hoodie_blue.png",
    "Neon Cat Hoodie (Pink)": "neon_cat_hoodie_pink.png",
    "Neon Cat Hoodie (Black)": "neon_cat_hoodie_black.png",
    "Lazy Cat #1": "cat_1.png",
    "Lazy Cat #2": "cat_2.png",
    "Frog #1": "frog_1.png",
    "Holiday Cat Ears": "santa_cat_ears.png"
  },
  "Nature": {
    "Sakura": "sakura.png",
    "Pink Sakura": "sakura_pink.png",
    "Ukon Sakura": "sakura_ukon.png",
    "Gyoiko Sakura": "sakura_gyoiko.png",
    "Forest": "forest.png",
    "Autumn Foliage": "autumn_foliage.png",
    "Gleaming Icicle": "icicle_gleaming.png",
    "Snowing Icicle": "icicle_snowing.png"
  },
  "Arcade": {
    "Blue Headset": "disxcore_headset.png",
    "Pink Headset": "pink_headset.png",
    "Blue Futuristic UI": "blue_futuristic_ui.png",
    "Green Futuristic UI": "green_futuristic_ui.png",
    "Blue Smoke": "blue_smoke.png",
    "Blue Gyroscope": "blue_gyroscope.png",
    "Green Gyroscope": "green_gyroscope.png",
    "Pink Shine Helmet": "pink_shine_helmet.png"
  },
  "Celebration": {
    "Angel": "angel.png",
    "Devil": "devil.png",
    "Heartbloom": "heartbloom.png",
    "Heartbloom (Purple)": "heartbloom_purple.png",
    "Heartbloom (Blue)": "heartbloom_blue.png",
    "Fire Confetti": "confetti_fire.png",
    "Ice Confetti": "confetti_ice.png",
    "Star Confetti": "confetti_star.png",
    "White Box": "box_white_blue.png",
    "Blue Box": "box_blue_yellow.png"
  }
};
 Object.assign(collections.Arcade,{"Green Headset":"green_headset.png","Pink Futuristic UI":"pink_futuristic_ui.png","Green Smoke":"green_smoke.png","Pink Gyroscope":"pink_gyroscope.png","Blue Shine Helmet":"blue_shine_helmet.png"});
 collections["Seasonal & Holidays"]={"Trick Pumpkin":"trick_pumpkin.png","Heart-to-Heart":"heart_to_heart.png"};
 // Quest decorations: original gallery URLs, independently rendered before inclusion.
 collections.Quests={
  "Daredevil": "daredevil.png",
  "Lover Girl Autumn": "lover_girl_autumn.png",
  "Autumn Foliage": "autumn_foliage.png",
  "Moomoo Hood": "moomoo_hood.png",
  "VALORANT Summer Kickoff": "valorant_summer_kickoff.png",
  "I Love R.E.P.O.": "i_love_repo.png",
  "Freezer Bunny Lovebug": "freezer_bunny_lovebug.png",
  "LEGO® Fortnite": "lego_fortnite.png",
  "Fortnite Galactic Battle": "fortnite_galactic_battle.png",
  "Fortnite Boogie Bomb": "fortnite_boogie_bomb.png",
  "Street Fighter 6 Battle Field": "street_fighter_6_battle_field.png",
  "Fortnite Victory Crown": "victory_crown.png",
  "Marvel Snap Venom": "marvel_snap_venom.png",
  "Angela Avatar": "angela_avatar.png",
  "Phoenix": "jean_grey_phoenix.png",
  "How to Train Your Dragon": "how_to_train_your_dragon.png",
  "Dream Dive Stars": "dream_dive_stars.png",
  "Mecha BREAK": "mecha_break.png",
  "Starlight Revolver": "starlight_revolver.png",
  "Wallach IX Spaceport": "wallach_spaceport.png",
  "Champions Tactibear": "champions_tactibear.png",
  "Tactibear Flex": "tactibear_flex.png",
  "inZOI Psycat": "inzoi_psycat.png",
  "Cow Glider": "cow_glider.png"
};
 collections["Anime & TV"]={
  "One Piece": "https://cdn.discordapp.com/avatar-decoration-presets/a_35e64c0eb789d6019a76b1e95ba13497.png?size=512&passthrough=true",
  "Dragon Balls": "dragon_balls.png",
  "Cat Onesie": "cat_onesie.png",
  "Cat Onesie (Pink)": "cat_onesie_pink.png",
  "Cat Onesie (Black)": "cat_onesie_black.png",
  "Shy": "shy.png",
  "Rumbling": "rumbling.png",
  "Magical Girl": "magical_girl.png",
  "Sakura Scholar": "sakura_scholar.png",
  "Sushi Roll": "sushi_roll.png",
  "Ramen Bowl": "ramen_bowl.png",
  "Ramen Bowl (Toppings)": "ramen_bowl_toppings.png"
};
 const decorations=Object.assign({},...Object.values(collections));
 function decorate(el,frame){
   el.querySelector('.decoration')?.remove();el.querySelector('.warning')?.remove();
   if(!Object.hasOwn(decorations,frame))return;
   const overlay=add('img','','decoration',el);
   overlay.alt='';overlay.referrerPolicy='no-referrer';overlay.decoding='async';
   const button=el.closest('.frames button');
   if(button)overlay.loading='lazy';
   let loading;overlay.onload=()=>{if(button&&overlay.isConnected){button.disabled=false;button.removeAttribute('aria-busy');loading?.remove()}};if(button){button.disabled=true;button.setAttribute('aria-busy','true');loading=add('small','Loading preview…','profileDecorationLoading',button)}
   overlay.onerror=()=>{
     if(!overlay.isConnected)return;
     overlay.remove();
     if(button){button.disabled=true;button.removeAttribute('aria-busy');loading?.remove();add('small','Preview unavailable','profileDecorationUnavailable',button)}
     else if(el.closest('.preview,.profileEditorPreview')){el.querySelector('.warning')?.remove();add('small','Decoration unavailable','warning',el)}
   };
   overlay.src=decorations[frame].startsWith('https://')?decorations[frame]:'https://discord-decoration.art/decorations/'+decorations[frame];
 }
 function emblem(parent,symbol,node=null){
   const fallback=()=>pixelIcon(symbol,'#ffda78');
   parent.insertAdjacentHTML('afterbegin',node?ucAchievementSprites.achievement(node,fallback):fallback());
 }
 function titleIcon(label){
   return categories.find(d=>label===d.name+' Master')?.symbol||(label==='Ultimate Completionist'?'crown':'star');
 }
 const viewedPrefs=()=>{const m=visitor||UC.self?.profile,ext=m?.id?extById.get(m.id):null,base=visitor?{...visitor.appearance,...visitor.progress?.presentation}:prefs;if(!ext)return base;const s=extensionSettings(ext);return {...base,...s,profilePresentation:{...s.profilePresentation}}};
 const viewedProgress=(domain,node,data)=>achievementProgress.progress(domain,node,data.records,visitor?visitor.progress?.entries||{}:undefined);
 const viewedSummary=(domain,data)=>achievementProgress.summary(domain,data.records,visitor?visitor.progress?.entries||{}:undefined);
 // Titles earned under a published catalogue are permanent. Resolve those IDs
 // separately from the expanded review catalogue and from historical v1 rows.
 const publishedTitleIds=typeof ucPublishedV2Ids==='undefined'?new Set():ucPublishedV2Ids;
 const publishedTitleGroups=ucAllCategories.map(d=>({domain:d.id,name:d.name,nodes:[...publishedTitleIds].map(id=>ucFindAchievement(d.id,id)).filter(Boolean)}));
 const legacyTitleGroups=ucLegacyCategories.map(d=>({domain:d.id,name:d.name,nodes:(ucLegacyTrees[d.id]||[]).filter(n=>!publishedTitleIds.has(String(n.id))&&!n.retired&&n.kind!=='final')}));
 function historicalTitle(label,data=questStore.snapshot(),saved){
   const check=(d,n)=>achievementProgress.progress(d,n,data.records||{},saved).complete;
   return window.ucAchievementRelease.historicalTitle(label,publishedTitleGroups,legacyTitleGroups,check,publishedTitleIds.size);
 }

 let published='', publishing=false;
 async function publishProgress(){
   if(!window.UC?.self||!questStore.ready||publishing)return;
   const uid=UC.uid,release=window.ucAchievementRelease;
   const eligible=e=>release.publishable(e,typeof ucPublishedV2Ids==='undefined'?undefined:ucPublishedV2Ids,ucLegacyTrees);
   const payload={entries:achievementProgress.publicEntries().filter(eligible)};
   if(Array.isArray(prefs.slots)){
     const previous=UC.self.profile?.progress?.presentation?.slots||[];
     payload.slots=prefs.slots.map((slot,i)=>{
       if(!slot)return null;
       if(typeof slot!=='string')return previous[i]||null;
       const [domain,item]=slot.split('/');
       return eligible({domain,item})?slot:(previous[i]||null);
     });
   }
   // The server title is never downgraded just because a draft expands its requirements.
   if(Object.hasOwn(prefs,'title')&&(release.flags.cataloguePublish||historicalTitle(prefs.title)))payload.title=prefs.title;
   const signature=JSON.stringify([uid,payload]);if(signature===published)return;
   publishing=true;try{await UC.publishProgress(payload);if(UC.uid===uid)published=signature}catch(e){console.warn('Public profile sync pending',e)}finally{publishing=false}
 }
 window.publishProfileProgress=publishProgress;
 function save(change){
   prefs={...prefs,...change};
   try{localStorage.setItem(key,JSON.stringify(prefs))}catch{alert('Profile changes will last for this session only.')}
   panel.close();render();publishProgress();
 }
 function picture(parent,cls,src,fallback=''){
   const img=add('img','',cls,parent);
   img.alt='';img.referrerPolicy='no-referrer';
   img.onerror=()=>{img.onerror=null;if(fallback)img.src=fallback;else img.remove()};
   if(src)img.src=src;else if(fallback)img.src=fallback;else img.remove();
   return img;
 }
 const defaultPresentation={avatarSize:118,avatarZoom:100,avatarX:50,avatarY:50,bannerHeight:140,bannerZoom:100,bannerX:50,bannerY:25,accent:'#C2C2C2'};
 function presentation(settings={}){
   const raw=settings.profilePresentation||{},out={...defaultPresentation};
   const bounds={avatarSize:[72,160],avatarZoom:[100,220],avatarX:[0,100],avatarY:[0,100],bannerHeight:[120,360],bannerZoom:[100,200],bannerX:[0,100],bannerY:[0,100]};
   for(const [k,[min,max]] of Object.entries(bounds))if(!['avatarSize','bannerHeight'].includes(k)&&Number.isFinite(raw[k]))out[k]=Math.max(min,Math.min(max,raw[k]));
   if(/^#[0-9a-f]{6}$/i.test(raw.accent||''))out.accent=raw.accent.toUpperCase();
   if(['Default','Condensed','Editorial','Soft gradient'].includes(raw.nameStyle))out.nameStyle=raw.nameStyle;
   if(/^#[0-9a-f]{6}$/i.test(raw.nameColor||''))out.nameColor=raw.nameColor.toUpperCase();
   return out;
 }
 function readableAccent(hex){
   const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),lum=a=>a.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0),contrast=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
   let c=rgb(hex),h=hex;while(contrast(lum(c),lum([37,37,37]))<4.55){c=c.map(v=>Math.min(255,Math.ceil(v+(255-v)*.08)));h='#'+c.map(v=>v.toString(16).padStart(2,'0')).join('')};return h;
 }
 function imageTransform(img,zoom,x,y){if(!img)return;img.style.objectPosition=x+'% '+y+'%';img.style.transformOrigin=x+'% '+y+'%';img.style.transform='scale('+zoom/100+')'}
 function avatar(parent,settings){
   const el=add('span','','portrait',parent),mask=add('span','','profileFaceMask',el),p=presentation(settings);
   const img=picture(mask,'face',settings.avatar,settings.founder?original:neutral);
   imageTransform(img,p.avatarZoom,p.avatarX,p.avatarY);decorate(el,settings.frame);
   return el;
 }
 const country=()=>root.querySelector('#country');
 const titles=()=>{
   const data=questStore.snapshot(),release=window.ucAchievementRelease;
   const ordinary=[...new Set([...categories.map(d=>d.name),...ucLegacyCategories.map(d=>d.name)])];
   return [
     ['Ultimate Completionist',true,'Default'],
     ...ordinary.map(name=>{
       const d=categories.find(x=>x.name===name),x=d&&achievementProgress.summary(d.id);
       const historical=historicalTitle(name+' Master',data);
       return [name+' Master',historical||Boolean(release.flags.cataloguePublish&&x&&x.ratio===1),historical?'Earned in a published catalogue':x?x.finished+' / '+x.total+' '+name:'Historical title'];
     }),
     ['The One Who Remained Human',historicalTitle('The One Who Remained Human',data)||(release.flags.cataloguePublish&&ucAllCategories.every(({id})=>achievementProgress.summary(id).ratio===1)),'Complete every domain and the Convergence Core']
   ];
 };
 function openPanel(title){
   panel.replaceChildren();
   add('h2',title,'',panel).id='wardrobeTitle';
   panel.showModal();panel.scrollTop=0;
 }
 function closeButton(parent=panel){
   add('button','Cancel','',parent).onclick=()=>panel.close();
 }
 function showTitles(){
   if(visitor)return;
   openPanel('Equip title');const uid=UC.uid;
   const label=add('label','Search titles','',panel),search=add('input','','',label);search.type='search';search.placeholder='Search awarded and achievement titles';
   const list=add('div','','profileTitleList',panel);
   const draw=()=>{
     list.replaceChildren();const q=search.value.trim().toLowerCase(),all=UC.self?.titles||[];
     for(const t of all.filter(t=>String(t.name).toLowerCase().includes(q))){
       const b=add('button','','profileTitleOption',list);const visual=add('span','','',b),detail=UC.titleBadge(visual,t);add('small',detail||'Awarded by Founder','',b);
       b.setAttribute('aria-pressed',String(UC.self?.profile?.title?.id===t.id));b.onclick=async()=>{b.disabled=true;try{await UC.saveProfile({titleId:t.id},uid);panel.close()}catch(e){alert(e.message)}finally{b.disabled=false}};
     }
     for(const [name,available,hint] of titles().filter(t=>t[0].toLowerCase().includes(q))){
       const b=add('button',name,'profileTitleOption',list),draftAward=!window.ucAchievementRelease.flags.cataloguePublish&&!historicalTitle(name);
       emblem(b,titleIcon(name));b.disabled=!available||draftAward;b.setAttribute('aria-pressed',String(!UC.self?.profile?.title&&badge.textContent===name));add('small',draftAward?'Awaiting catalogue release':hint,'',b);
       b.onclick=async()=>{try{if(UC.self)await UC.saveProfile({titleId:null},uid);save({title:name})}catch(e){alert(e.message)}};
     }
     if(!list.children.length)add('p','No matching titles','',list);
   };search.oninput=draw;draw();closeButton();
 }
 const summary=add('div','','profileSummary',scroll);
 scroll.insertBefore(summary,body);summary.append(identity);summary.after(tabRoot);const completionNav=add('div','','profileCompletionNav',scroll);tabRoot.after(completionNav);
 completionNav.setAttribute('role','tablist');completionNav.setAttribute('aria-label','Completionist sections');
 const completionButtons=['Overview','Achievements'].map((name,i)=>{const b=add('button',name,'',completionNav);b.type='button';b.id='ucCompletionTab'+i;b.setAttribute('role','tab');b.setAttribute('aria-controls','ucCompletionPanel');b.onclick=()=>selectCompletionTab(i);b.onkeydown=e=>{let next;if(e.key==='ArrowRight'||e.key==='ArrowLeft')next=1-i;else if(e.key==='Home')next=0;else if(e.key==='End')next=1;else return;e.preventDefault();selectCompletionTab(next);completionButtons[next].focus()};return b});
 function activeMember(){const m=visitor||UC.self?.profile,e=extById.get(m?.id);if(!m||!e)return m;const t=!visitor?(UC.self?.titles||[]).find(x=>x.id===e.titleId):m.title;return {...m,name:e.name??m.name,status:e.status??m.status,bio:e.bio??m.bio,appearance:e.appearance||m.appearance,title:e.titleId===null?null:t||m.title}}
 function currentData(){return visitor?{daily:visitor.progress?.daily||{},records:visitor.progress?.records||{}}:questStore.snapshot()}
 function setCompletionTabs(){completionButtons.forEach((b,i)=>{b.setAttribute('aria-selected',String(i===completionTab));b.tabIndex=i===completionTab?0:-1});}
 function selectCompletionTab(index){if(tab!==1||!completionButtons[index]||index===completionTab)return;completionTab=index;setCompletionTabs();renderCompletionist(currentData(),visitor||UC.self?.profile)}
 function destroyCollection(){collectionView?.destroy();collectionView=null}
 function renderCompletionist(data,m){destroyCollection();body.replaceChildren();const content=add('div','','ucCompletionPanel');content.id='ucCompletionPanel';content.setAttribute('role','tabpanel');content.setAttribute('aria-labelledby',completionButtons[completionTab].id);const catalogue=ucCatalogue.achievements,progression=progressionView(data,m),options={catalogue,states:progression.states,progression,dailies:visitor?visitor.progress?.daily:activity(data,'Dailies').days,dailiesAvailable:visitor?!!visitor.progress?.daily:questStore.ready&&questStore.key==='uc-quests-v1:'+UC.uid,today:today(),accent:presentation(viewedPrefs()).accent,iconFor:(host,node)=>emblem(host,artwork[node.id]||node.symbol,node)};
 if(completionTab===0){UCCompletionOverview.mount(content,options);legacyDisclosure(content,data,m)}else collectionView=UCCompletionCollection.mount(content,options)}
 function legacyDisclosure(parent,data,m){
   const disclose=add('details','','ucCompletionLegacy',parent);add('summary','Existing records & history','',disclose);
   const controls=add('div','','ucLegacyControls',disclose),host=add('div','','ucLegacyDisplay',disclose);
   const entries=visitor?.progress?.entries,hasProgress=visitor?!!entries&&typeof entries==='object'&&!Array.isArray(entries):questStore.ready&&questStore.key===(UC.uid?'uc-quests-v1:'+UC.uid:questStore.guestKey);
   const hasRecords=visitor?metrics.some((_,i)=>results(data,i).length):hasProgress;
   const hasDaily=visitor?activity(data,'Dailies').days.size>0:hasProgress;
   const hasHistory=visitor?progressionView(data,m).events.some(e=>e.source==='recorded')||ucArchiveCategories.some(d=>(ucLegacyTrees[d.id]||[]).some(n=>{const p=viewedProgress(d.id,n,data);return p.complete&&p.date})):hasProgress;
   const slots=Array.isArray(viewedPrefs().slots)&&viewedPrefs().slots.some(Boolean);
   const choices=[];
   if(hasProgress&&(!visitor||slots))choices.push(['Hall of Fame',()=>showcases(data,host)]);
   if(hasRecords)choices.push(['Recorded statistics',()=>records(data,host,draw)]);
   if(hasProgress&&(!visitor||Object.keys(entries).length))choices.push(['Domain breakdown',()=>overview(data,host,false)]);
   if(hasHistory||hasRecords||hasDaily)choices.push(['Journey history',()=>historyView(data,host)]);
   if(hasDaily)choices.push(['Dailies calendar',()=>{add('h3','Dailies / Past year','',host);heatmap(activity(data,'Dailies'),host)}]);
   if(!visitor&&(window.ucAchievementAccess?.()??window.ucFounderAccess?.()))choices.push(['Browse achievements',()=>{panel.close();openChart()}]);
   if(!choices.length){disclose.remove();return}
   function draw(){host.replaceChildren();const selected=choices.find(([name])=>name===legacySection);if(selected)selected[1]();for(const b of controls.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.textContent===legacySection))}
   for(const [name] of choices){const b=add('button',name,'',controls);b.type='button';b.onclick=()=>{legacySection=name;draw()}}
   if(choices.some(([name])=>name===legacySection)){disclose.open=true;draw()}
 }

 // Profile Header V12: a single header chassis; the existing body/tabs and editor are unchanged.
 const info=identity.querySelector('div');info.classList.add('v12IdentityInfo');info.replaceChildren();
 const rail=add('span','','v12Rail',identity);add('span','Ultimate Completionist','v12RailBrand',rail);
 const edit=add('button','Edit Profile','v12Edit',rail);edit.type='button';
 const banner=add('div','','sky',identity);
 const identityCore=add('span','','v12IdentityCore',identity);identityCore.append(info);
 const playerName=add('span','Guest','founder-name',info);
 const badge=add('button','','',info);badge.type='button';badge.id='titleBadge';badge.title='Equip title';badge.onclick=showTitles;
 const footer=add('span','','v12Footer',identity),socials=add('span','','v12Socials',footer),metadata=add('span','','v12Metadata',footer);
 const locationLabel=add('span','','v12Country',metadata),playerIdLabel=add('span','','v12PublicId',metadata),barcode=add('span','','v12Barcode',metadata);
 playerIdLabel.id='profilePlayerId';playerIdLabel.hidden=true;barcode.hidden=true;barcode.setAttribute('aria-hidden','true');
 face.remove();
 // The public six-digit ID is already validated by UC.playerID. The decorative
 // marks encode that public value only; no internal account identifiers are used.
 function drawHeaderBarcode(id){
   barcode.replaceChildren();barcode.hidden=!id;if(!/^\d+$/.test(id))return;
   const patterns={'0':'nnnwwnwnn','1':'wnnwnnnnw','2':'nnwwnnnnw','3':'wnwwnnnnn','4':'nnnwwnnnw','5':'wnnwwnnnn','6':'nnwwwnnnn','7':'nnnwnnwnw','8':'wnnwnnwnn','9':'nnwwnnwnn','*':'nwnnwnwnn'};
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');let x=2;
   for(const ch of '*'+id+'*'){[...patterns[ch]].forEach((w,i)=>{const n=w==='w'?3:1;if(i%2===0){const bar=document.createElementNS(svg.namespaceURI,'rect');bar.setAttribute('x',x);bar.setAttribute('width',n);bar.setAttribute('height',26);bar.setAttribute('fill','currentColor');svg.append(bar)}x+=n});x++}
   svg.setAttribute('viewBox','0 0 '+(x+2)+' 26');svg.setAttribute('aria-hidden','true');svg.setAttribute('preserveAspectRatio','none');barcode.append(svg);
 }
 // Compact profile links use exact licensed-reference glyphs for matching brand
 // destinations only. Unknown or mismatched destinations stay neutral. Never rewrite saved links.
 const socialPlatforms=[["Discord","M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z",["discord.com","discord.gg","discordapp.com"]],["YouTube","M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M10 7.5l7 4.5-7 4.5z",["youtube.com","youtu.be"]],["AniList","M3 4h7c.8 0 1.6.4 2 1 .4-.6 1.2-1 2-1h7v15h-7c-.8 0-1.5.3-2 .9-.5-.6-1.2-.9-2-.9H3V4zm2 2v11h5c.4 0 .7.1 1 .2V7c0-.6-.4-1-1-1H5zm14 0h-5c-.6 0-1 .4-1 1v10.2c.3-.1.6-.2 1-.2h5V6z",["anilist.co"]],["Spotify","M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z",["spotify.com"]],["stats.fm","M3 19h18v2H1V3h2v16zm3-4 4.5-4.5 3.6 3.6 5.2-6.1 1.5 1.3-6.6 7.7-3.7-3.7L7.4 16.4z",["stats.fm"]],["GitHub","M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",["github.com"]],["Other","M13 3h8v8h-2V6.4l-9.3 9.3-1.4-1.4L17.6 5H13V3zM4 5h6v2H6v11h11v-4h2v6H4V5z",[]]];
 const genericSocialPath=socialPlatforms.find(x=>x[0]==='Other')[1],authenticSocialBrands=new Set(['Discord','Spotify','GitHub']);let headerSocialSignature='',headerSocialDataSignature='',lastHeaderSocialLinks=null;
 // Keep icon centers on the ID/country/barcode rail: reserve the natural
 // metadata width and use the overflow menu rather than squeeze or overlap.
 function directSocialCount(length){if(!length)return 0;const max=Math.min(4,length),mobile=matchMedia('(max-width:759px)').matches,width=mobile?30:32,spacing=mobile?5:12;const visible=[...metadata.children].filter(e=>!e.hidden&&e.getClientRects().length);const metaWidth=visible.reduce((sum,e)=>{const cs=getComputedStyle(e);return sum+Math.max(e.scrollWidth,e.getBoundingClientRect().width)+(parseFloat(cs.marginLeft)||0)+(parseFloat(cs.marginRight)||0)},0)+Math.max(0,visible.length-1)*(parseFloat(getComputedStyle(metadata).columnGap)||0);const footStyle=getComputedStyle(footer),room=footer.clientWidth-metaWidth-(parseFloat(footStyle.paddingLeft)||0)-(parseFloat(footStyle.paddingRight)||0)-(visible.length?(parseFloat(footStyle.columnGap)||0):0);if(footer.clientWidth>0)for(let n=max;n>=1;n--){const controls=n+(n<length?1:0);if(controls*width+(controls-1)*spacing<=room-.5)return n}return mobile?Math.min(length,length<=2?length:1):max;}
 function validHeaderSocial(v){try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password?u:null}catch{return null}}
 function drawHeaderSocials(links){
   lastHeaderSocialLinks=links||{};const available=Object.keys(lastHeaderSocialLinks).map(label=>{const platform=socialPlatforms.find(x=>x[0]===label),url=validHeaderSocial(links[label]);if(!platform||!url)return null;const host=url.hostname.toLowerCase(),domains=platform[2],matches=domains.some(d=>host===d||host.endsWith('.'+d)),brand=matches&&authenticSocialBrands.has(label),neutral=label==='Other'||domains.length&&!matches;return {label,path:neutral?genericSocialPath:platform[1],href:url.href,host,brand,neutral:!!neutral}}).filter(Boolean);
   const direct=directSocialCount(available.length),dataSignature=JSON.stringify(available),signature=JSON.stringify([dataSignature,direct]);if(signature===headerSocialSignature)return;const layoutOnly=dataSignature===headerSocialDataSignature,wasOpen=layoutOnly&&socials.querySelector('details')?.open,focused=layoutOnly&&socials.contains(document.activeElement)?document.activeElement?.dataset?.platform:null,focusedMore=layoutOnly&&document.activeElement===socials.querySelector('summary');headerSocialDataSignature=dataSignature;headerSocialSignature=signature;socials.replaceChildren();socials.hidden=!available.length;socials.setAttribute('role','group');socials.setAttribute('aria-label','Social links');
   function link(parent,entry){const {label,path,href,host,brand,neutral}=entry,a=add('a','','v12SocialIcon',parent);a.href=href;a.target='_blank';a.rel='noopener noreferrer';const name=neutral?label+' (external link to '+host+')':label;a.title=name;a.setAttribute('aria-label',name);a.dataset.platform=label;a.dataset.brand=String(brand);
     const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','currentColor');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');const mark=document.createElementNS(svg.namespaceURI,'path');mark.setAttribute('d',path);if(!brand)mark.setAttribute('fill-rule','evenodd');svg.append(mark);a.append(svg);return a;
   }
   available.slice(0,direct).forEach(entry=>link(socials,entry));if(available.length>direct){const more=add('details','','v12SocialOverflow',socials),toggle=add('summary','⋯','',more);toggle.setAttribute('aria-label','More social links');const menu=add('span','','v12SocialMenu',more);available.slice(direct).forEach(entry=>{const a=link(menu,entry);add('span',entry.neutral?entry.label+' · '+entry.host:entry.label,'',a)});more.onkeydown=e=>{if(e.key==='Escape'){more.open=false;toggle.focus();e.stopPropagation()}};function fitMenu(){if(!more.open)return;menu.style.removeProperty('max-height');menu.style.removeProperty('--social-menu-shift');more.dataset.popupSide='above';const anchor=toggle.getBoundingClientRect(),above=anchor.top-8,below=innerHeight-anchor.bottom-8;if(menu.scrollHeight+4>above&&below>above)more.dataset.popupSide='below';const space=more.dataset.popupSide==='below'?below:above;menu.style.maxHeight=Math.max(44,Math.floor(space-4))+'px';const bounds=menu.getBoundingClientRect(),shift=Math.min(0,innerWidth-8-bounds.right)+Math.max(0,8-bounds.left-Math.min(0,innerWidth-8-bounds.right));menu.style.setProperty('--social-menu-shift',shift+'px')};more.addEventListener('toggle',fitMenu);toggle.addEventListener('click',()=>queueMicrotask(fitMenu));if(wasOpen){more.open=true;fitMenu()}}
   if(focused){const next=[...socials.querySelectorAll('a')].find(e=>e.dataset.platform===focused);if(next){const disclosure=next.closest('details');if(disclosure)disclosure.open=true;next.focus({preventScroll:true})}}else if(focusedMore){socials.querySelector('summary')?.focus({preventScroll:true})}
 }
 if(typeof ResizeObserver==='function'){const socialRailObserver=new ResizeObserver(()=>{if(!root.inert&&lastHeaderSocialLinks)drawHeaderSocials(lastHeaderSocialLinks)});socialRailObserver.observe(footer);socialRailObserver.observe(metadata)}
 function headerTierInsignia(n){
   const el=document.createElement('span');el.className='v12TierInsignia';el.setAttribute('aria-hidden','true');
   const shapes=['M16 1 28 8 31 16 24 28 16 31 4 24 1 16 8 4Z','M16 2 30 16 16 30 2 16Z','M16 2 29 9 29 23 16 30 3 23 3 9Z','M16 2 29 7 27 23 16 30 5 23 3 7Z','M3 4H29L25 22 16 30 7 22Z','M16 2 30 12 24 29H8L2 12Z','M4 3H28V19L16 29 4 19Z','M16 3 28 8 26 24 16 29 6 24 4 8Z','M4 5H28L26 22 16 28 6 22Z','M6 4H26V21L16 28 6 21Z','M16 1 28 8 28 24 16 31 4 24 4 8Z'];
   el.innerHTML='<svg viewBox="0 0 32 32"><path d="'+shapes[n]+'" fill="#454545" stroke="#858585" stroke-width="1"/><text x="16" y="20.5" fill="#c2c2c2" font-size="12" font-weight="700" text-anchor="middle">'+n+'</text></svg>';return el;
 }
 window.dashboardIdentity=()=>({avatar:prefs.avatar||(questStore.founder?original:neutral),fallback:questStore.founder?original:neutral,title:titles().find(([name,ok])=>ok&&name===prefs.title)?.[0]||'Ultimate Completionist'});
 function refreshHeader(data){
   const settings=viewedPrefs(),m=activeMember(),p=presentation(settings);renderPublicExtension(m);const bg=settings.background||'';let wall=root.querySelector('.ucCustomProfileWallpaper');if(bg&&/^https:\/\//i.test(bg)){if(!wall){wall=document.createElement('img');wall.className='ucCustomProfileWallpaper';wall.alt='';wall.setAttribute('aria-hidden','true');wall.referrerPolicy='no-referrer';root.prepend(wall)}if(wall.getAttribute('src')!==bg){wall.src=bg;wall.onerror=()=>wall.remove()}const raw=settings.profilePresentation||{};imageTransform(wall,raw.backgroundZoom||100,raw.backgroundX??50,raw.backgroundY??50)}else wall?.remove();
   root.style.setProperty('--profile-accent',readableAccent(p.accent));root.style.setProperty('--uc-biography-accent',p.accent);identity.style.setProperty('--profile-avatar-size',p.avatarSize+'px');identity.style.setProperty('--profile-banner-height',p.bannerHeight+'px');
   banner.querySelector('img')?.remove();
   const image=picture(banner,'',settings.banner);imageTransform(image,p.bannerZoom,p.bannerX,p.bannerY);
   banner.hidden=!settings.banner;identity.classList.toggle('v12NoBanner',banner.hidden);
   image?.addEventListener('error',()=>{if(!banner.querySelector('img')){banner.hidden=true;identity.classList.add('v12NoBanner')}},{once:true});
   identity.querySelector('.portrait')?.remove();
   identity.insertBefore(avatar(identity,{...settings,founder:visitor?m.founder:questStore.founder}),identityCore);
   const code=settings.region||'';
   UCProfileRegion(locationLabel,code,Array.from(country().options).find(o=>o.value===code)?.text||'International');
   const publicTitle=visitor&&(historicalTitle(settings.title,data,visitor.progress?.entries||{})||(window.ucAchievementRelease.flags.cataloguePublish&&(categories.some(d=>settings.title===d.name+' Master'&&viewedSummary(d.id,data).ratio===1)||settings.title==='The One Who Remained Human'&&ucAllCategories.every(d=>viewedSummary(d.id,data).ratio===1))));
   badge.textContent=visitor?(publicTitle?settings.title:'Ultimate Completionist'):(titles().find(([name,ok])=>ok&&name===prefs.title)?.[0]||'Ultimate Completionist');
   (UC.identity||UC.name)(playerName,m);
   // Keep the final visible grapheme with its real verified badge, even when a
   // long name wraps. This is display-only; the member name remains unchanged.
   const check=playerName.querySelector('.ucCheck'),label=playerName.querySelector('.ucNameText');
   if(check&&label&&label.textContent){const chars=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(label.textContent)].map(x=>x.segment):Array.from(label.textContent);const last=chars.pop();label.textContent=chars.join('');const end=add('span','','v12NameEnd',label);add('span',last,'v12NameTail',end);end.append(check)}
   const id=UC.playerID(m);playerIdLabel.hidden=!id;playerIdLabel.textContent=id?'ID '+id:'';drawHeaderBarcode(id);drawHeaderSocials(settings.profileSocials);
   const raw=settings.profilePresentation||{};if(raw.nameTypeface)window.UCProfileNameStyle?.apply?.(playerName.querySelector('.ucNameText'),raw);identity.dataset.nameStyle=!raw.nameTypeface&&['Default','Condensed','Editorial','Soft gradient'].includes(raw.nameStyle)?raw.nameStyle:'Default';
   playerName.style.setProperty('--v12-name-colour',/^#[0-9a-f]{6}$/i.test(raw.nameColor||'')?readableAccent(raw.nameColor):'#FFFFFF');
   badge.style.color=m?.title?.color||'';
   if(m?.title)badge.textContent=m.title.name;
   badge.hidden=!!m&&!m.title&&(extById.get(m.id)?.titleId===null||badge.textContent==='Ultimate Completionist');
   badge.title=visitor?'Equipped title':'Equip title';
   badge.classList.remove('ucAwardTitle');badge.style.removeProperty('--award-color');if(m?.title)UC.titleBadge(badge,m.title);else emblem(badge,titleIcon(badge.textContent));
   identity.querySelector('.ucAvatarStatus')?.remove();UC.statusBubble(identity,m?.status);
   summary.querySelector('.ucIntro')?.remove();
 }
 // Account presentation extension is capability-gated. No device-only save or
 // implicit import of old local values. Only explicit authenticated/staging adapter.
 const extById=new Map(),extLoading=new Map(),extCaps=new Map(),extRetryAfter=new Map();let extensionEpoch=0;const EXT_RETRY_MS=30000;
 function extensionSettings(ext){
   if(!ext)return {};const a=ext.appearanceV2||{},p={...a};
   for(const k of ['avatar','banner','background']){const c=a[k+'Crop'];if(c){p[k+'Zoom']=100*c.zoom;p[k+'X']=c.x;p[k+'Y']=c.y}}
   const settings={region:'',avatar:'',banner:'',frame:'None',...ext.appearance,profilePresentation:p,profileSocials:{},background:a.backgroundSource?.url||'',favourites:ext.favourites,spotlight:ext.spotlight?{mode:ext.spotlight.mode,slots:ext.spotlight.items||[]}:undefined};if(Array.isArray(a.socialLinks))settings.profileSocials=Object.fromEntries(a.socialLinks.map(x=>[x.platform,x.url]));
   for(const k of ['avatar','banner'])if(a[k+'Source']?.url)settings[k]=a[k+'Source'].url;
   if(Array.isArray(ext.decorationSaved))settings.decorationSaved=ext.decorationSaved;
   return settings;
 }
 function fetchExtension(m,force=false){const adapter=window.UCProfileDefinitiveAdapter,id=m?.id;if(!id||!adapter||(!force&&(extById.has(id)||Date.now()<(extRetryAfter.get(id)||0))))return;
   if(extLoading.has(id))return extLoading.get(id);const epoch=extensionEpoch,actor=UC.uid;
   extLoading.set(id,Promise.resolve().then(()=>adapter.capabilities()).then(async c=>{if(c?.version!==2||typeof c.account!=='boolean')return null;if(id===actor&&!c.account){if(extensionEpoch===epoch&&UC.uid===actor){extById.delete(id);extCaps.delete(id)}return null;}const v=await adapter.load(id,id===actor?actor:undefined);return {c,v}}).then(result=>{const c=result?.c,v=result?.v;if(v?.id===id&&typeof v.revision==='string'&&/^(0|[1-9][0-9]{0,18})$/.test(v.revision)&&Array.isArray(v.favourites)&&['recent','showcase'].includes(v.spotlight?.mode)&&Array.isArray(v.spotlight.items)&&(id!==actor||Array.isArray(v.decorationSaved))&&extensionEpoch===epoch&&UC.uid===actor){extRetryAfter.delete(id);extCaps.set(id,{...c,account:id===actor&&c.account===true});extById.set(id,v);if((visitor||UC.self?.profile)?.id===id&&!root.inert)render();return true}return false}).catch(()=>false).then(ok=>{if(!ok&&extensionEpoch===epoch){extRetryAfter.set(id,Date.now()+EXT_RETRY_MS);if(!extById.has(id)&&(visitor||UC.self?.profile)?.id===id&&!root.inert)render()}return ok}).finally(()=>{if(extensionEpoch===epoch)extLoading.delete(id)}));return extLoading.get(id);
 }
 window.UCProfileDefinitive={getViewedState(id){const e=extById.get(id);return e?extensionSettings(e):undefined},refresh(id){extById.delete(id);extCaps.delete(id);extRetryAfter.delete(id);fetchExtension({id},true);if(!root.inert)render()}};
 const editorState=(m)=>{const a=m?.appearance||{},e=extById.get(m?.id),s=e?viewedPrefs():{...a,profilePresentation:presentation({...prefs,...a}),profileSocials:{}};
   return {...s,profilePresentation:{...presentation(s),...s.profilePresentation},frame:s.frame||'None',region:s.region||'',avatar:s.avatar||'',banner:s.banner||'',name:e?.name??m?.name??'',status:e?.status??m?.status??'',bio:e?.bio??m?.bio??'',titleId:e?e.titleId:(m?.title?.id??null),founder:!!m?.founder};};
 const editorTitle=(draft)=> (UC.self?.titles||[]).find(t=>t.id===draft.titleId)||null;
 function renderEditorPreview(host,draft,variant){
   host.replaceChildren();const p=presentation(draft),raw=draft.profilePresentation||{};host.style.setProperty('--preview-accent',raw.accent||'#C2C2C2');
   const effective=k=>draft.imageDrafts?.[k]?.previewUrl||draft[k]||'';
   const settings={...draft,avatar:effective('avatar'),banner:effective('banner'),profilePresentation:{...p,avatarSize:118}};
   let ident,meta;
   if(variant==='title'){ident=add('div','','ucDefTitlePreview',host);avatar(ident,settings);meta=ident}
   else{const cover=add('div','','ucDefMiniCover',host);const i=picture(cover,'',settings.banner);if(i)i.dataset.ucImagePreview='banner';imageTransform(i,p.bannerZoom,p.bannerX,p.bannerY);ident=add('div','','ucDefMiniIdentity',host);avatar(ident,settings);meta=add('div','','ucDefMiniMeta',ident)}
   const av=host.querySelector('.profileFaceMask .face');if(av)av.dataset.ucImagePreview='avatar';const name=add('span','','ucDefMiniName',meta);(UC.identity||UC.name)(name,{...UC.self?.profile,name:draft.name||'Guest'});const label=name.querySelector('.ucNameText'),check=name.querySelector('.ucCheck');if(label&&check&&label.textContent){const text=label.textContent,word=text.match(/^(.*\s)(\S{1,8})$/u),chars=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(text)].map(x=>x.segment):Array.from(text),last=word?word[2]:chars.pop();label.textContent=word?word[1]:chars.join('');const tail=add('span','','v12NameEnd',label);add('span',last,'v12NameTail',tail);tail.append(check)}if(raw.nameTypeface)window.UCProfileNameStyle?.apply?.(label,raw);else name.style.color=/^#[0-9a-f]{6}$/i.test(raw.nameColor||'')?readableAccent(raw.nameColor):'#FFFFFF';
   if(variant!=='title'&&draft.status){UC.statusBubble(ident,draft.status);ident.classList.add('ucDefWithStatus')}
   const t=editorTitle(draft);if(t){const badge=add('span','','ucDefMiniTitle',meta);UC.titleBadge(badge,t)}
   if(variant==='accent'){
     const m=UC.self?.profile,prog=progressionView(questStore.snapshot(),m),total=ucCatalogue.achievements.filter(a=>a.counts===true&&!a.retired&&a.kind!=='final').length,earned=prog.states.filter(x=>x.complete).length;
     const row=add('div','','ucDefMiniCompletion',host),left=add('span','Achievement Spotlight','',row),earnedItem=prog.events[0];if(earnedItem){const b=add('span','','ucDefAchievementIcon',left);emblem(b,artwork[earnedItem.node.id]||earnedItem.node.symbol,earnedItem.node)}
     const radar=document.createElementNS('http://www.w3.org/2000/svg','svg');radar.setAttribute('viewBox','0 0 100 100');radar.classList.add('ucDefMiniRadar');const axes=categories.map(c=>prog.states.filter(x=>x.domainId===c.id));const points=(values)=>values.map((v,i)=>{const a=i*2*Math.PI/7-Math.PI/2;return [50+40*v*Math.cos(a),50+40*v*Math.sin(a)].join(',')}).join(' ');for(const r of [0.25,0.5,0.75,1]){const poly=document.createElementNS(radar.namespaceURI,'polygon');poly.setAttribute('points',points(axes.map(()=>r)));poly.setAttribute('fill','none');poly.setAttribute('stroke','#555');radar.append(poly)}const earnedShape=document.createElementNS(radar.namespaceURI,'polygon');earnedShape.setAttribute('points',points(axes.map(xs=>xs.length?xs.filter(x=>x.complete).length/xs.length:0)));earnedShape.setAttribute('fill','var(--preview-accent)');earnedShape.setAttribute('fill-opacity','.30');earnedShape.setAttribute('stroke','var(--preview-accent)');radar.append(earnedShape);row.append(radar);const stats=add('div','Completion','ucDefMiniProgress',row),pct=total?earned/total*100:0;add('strong',pct.toFixed(2)+'%','',stats);const bar=add('div','','ucDefMiniBar',stats);add('i','','',bar).style.width=pct+'%';
     if(draft.bio){const bio=add('div','','ucDefAccentBio',host);bio.style.setProperty('--uc-biography-accent',raw.accent||'#C2C2C2');ucBiography.render(bio,draft.bio,{emojiText:UC.profileEmojiText,...publicBioMedia(UC.self?.profile)})}const heat=add('div','','ucDefMiniHeatmap',host),days=new Set(prog.events.map(e=>e.date)),last=Date.parse(today()+'T00:00:00Z');for(let j=77;j>=0;j--){const d=new Date(last-j*86400000).toISOString().slice(0,10),cell=add('i','','',heat);cell.dataset.active=String(days.has(d));cell.title=d}
   }
   add('small','Profile preview','ucDefPreviewLabel',host);
 }
 function renderPublicExtension(m){fetchExtension(m);}
 function publicBioMedia(m){const adapter=window.UCProfileDefinitiveAdapter;if(!m?.id||extCaps.get(m.id)?.media!==true||typeof adapter?.resolveAsset!=='function')return {};return {assetResolver:id=>adapter.resolveAsset(id)}}
 function editorBioMedia(uid){const adapter=window.UCProfileDefinitiveAdapter;if(!uid||extCaps.get(uid)?.media!==true||extCaps.get(uid)?.mediaCleanup!==true||!adapter?.resolveAsset||!adapter?.uploadOriginal||!adapter?.discardOriginal)return {};return {assetResolver:id=>adapter.resolveAsset(id),uploadOriginal:async file=>{if(UC.uid!==uid)throw Error('Account changed.');await UCImageEditor.validateFile(file);return adapter.uploadOriginal(file,{uid,kind:'biography'})},discardOriginal:id=>adapter.discardOriginal(id,{uid}),cancelPending:()=>adapter.cancelPending?.()}}
 function comparable(v){if(v===undefined)return null;if(Array.isArray(v))return v.map(comparable);if(v&&typeof v==='object'){const fields=v.type==='asset'?['type','assetId']:Object.keys(v).sort();return Object.fromEntries(fields.map(k=>[k,comparable(v[k])]))}return v;}
 function confirmedChange(changes,snapshot){const equal=(a,b)=>JSON.stringify(comparable(a))===JSON.stringify(comparable(b));for(const [k,v] of Object.entries(changes)){
   if(k==='appearance'||k==='appearanceV2'){for(const [prop,value] of Object.entries(v))if(!equal(snapshot[k]?.[prop]??(k==='appearance'?(prop==='frame'?'None':''):null),value))return false}
   else if(!equal(snapshot[k],k==='name'?v.trim():v))return false;
 }return true}
 async function saveDefinitive(d,old,k,uid){
   if(!uid||UC.uid!==uid||UC.self?.profile?.id!==uid)throw Error('Sign in to save changes to your account.');
   const adapter=window.UCProfileDefinitiveAdapter,ext=extById.get(uid);if(!ext||!adapter||extCaps.get(uid)?.account!==true){
   let changes;
   if(k==='name'||k==='status')changes={[k]:d[k]};
   else if(k==='biography')changes={bio:d.bio};
   else if(k==='title')changes={titleId:d.titleId};
   else if(['country','decoration','avatar','banner'].includes(k)){const prop=k==='country'?'region':k==='decoration'?'frame':k;changes={appearance:{[prop]:d[prop]}}}
   else throw Error('This setting is not available.');
   if(await UC.saveProfile(changes,uid)!==true)throw Error('Account save was not confirmed.');
   if(UC.uid!==uid||UC.self?.profile?.id!==uid)throw Error('Account changed.');
   const confirmed=UC.self.profile;
   const accepted=k==='name'?confirmed.name===d.name.trim():k==='title'?(confirmed.title?.id??null)===d.titleId:k==='status'?confirmed.status===d.status:k==='biography'?confirmed.bio===d.bio:Object.entries(changes.appearance||{}).every(([prop,value])=>(confirmed.appearance?.[prop]??(prop==='frame'?'None':''))===value);
   if(!accepted)throw Error('The saved value was not confirmed by your account. Your draft is retained.');
   prefs={...prefs,...confirmed.appearance};country().value=prefs.region||'';render();return editorState(confirmed);
   }
   const changes={};
   if(k==='name'||k==='status')changes[k]=d[k];else if(k==='biography')changes.bio=d.bio;else if(k==='title')changes.titleId=d.titleId;
   else if(k==='country')changes.appearance={region:d.region};else if(k==='decoration'){changes.appearance={frame:d.frame};if(JSON.stringify(d.decorationSaved)!==JSON.stringify(old.decorationSaved))changes.decorationSaved=d.decorationSaved;}
   else if(k==='accent'||k==='nameStyle'){const p=d.profilePresentation,keys=k==='accent'?['accent']:['nameTypeface','nameWeight','nameItalic','nameColor','nameColor2','nameEffect','nameMotion'];changes.appearanceV2=Object.fromEntries(keys.filter(x=>p[x]!=null).map(x=>[x,p[x]]))}
   else if(k==='socials')changes.appearanceV2={socialLinks:Object.entries(d.profileSocials).map(([platform,url])=>({platform,url}))};
   else if(k==='favourites')changes.favourites=d.favourites;
   else if(k==='spotlight')changes.spotlight={mode:d.spotlight.mode,items:d.spotlight.slots};
   else if(['avatar','banner','background'].includes(k)){
     const stage=d.imageDrafts?.[k],file=d.imageLocalFiles?.[k],p=d.profilePresentation,crop={zoom:p[k+'Zoom']/100,x:p[k+'X'],y:p[k+'Y']};let source=stage?.source??(d[k]?{type:'url',url:d[k]}:null);
     if(file){if(!adapter||!ext)throw Error('Secure account image storage is unavailable. Your original file is not saved.');const media=await adapter.capabilities();if(!media?.media)throw Error('Secure account image storage is unavailable. Your original file is not saved.');source=await adapter.uploadOriginal(file,{uid,kind:k})}
     if(k!=='background')changes.appearance={[k]:source?.type==='url'?source.url:''};
     if(ext&&adapter)changes.appearanceV2={[k+'Source']:source,[k+'Crop']:source?crop:null};
     else{const changedCrop=['Zoom','X','Y'].some(x=>d.profilePresentation[k+x]!==old.profilePresentation[k+x]),newDefault=source?.type==='url'&&source.url!==old[k]&&crop.zoom===1&&crop.x===50&&crop.y===(k==='banner'?25:50);if(k==='background'||source?.type==='asset'||file||(changedCrop&&source&&!newDefault))throw Error('Account-linked crop storage is unavailable. Use a URL with its default crop, or keep the current image.');}
   }
   if(ext&&adapter){if(k==='favourites'&&Object.values(d.favouriteLocalFiles||{}).some(Boolean)){const c=await adapter.capabilities();if(!c?.media)throw Error('Secure original artwork upload is unavailable.');const collection=structuredClone(changes.favourites);for(const category of collection)for(const entry of category.entries){const f=d.favouriteLocalFiles[entry.id];if(f){if(UC.uid!==uid)throw Error('Account changed.');const a=await adapter.uploadOriginal(f,{uid,kind:'favourite'});if(a?.type!=='asset'||!a.assetId)throw Error('Artwork upload not confirmed.');entry.cover={type:'asset',assetId:a.assetId}}}changes.favourites=collection}if(k==='favourites'&&window.UCFavourites)changes.favourites=UCFavourites.normalise(changes.favourites);const next=await adapter.save(uid,changes,ext.revision);if(UC.uid!==uid||next?.id!==uid||next.revision===ext.revision||!confirmedChange(changes,next))throw Error('The saved value was not confirmed by your account. Your draft is retained.');const fresh=await adapter.load(uid,uid);if(UC.uid!==uid||fresh?.id!==uid||!confirmedChange(changes,fresh))throw Error('The saved value was not confirmed by your account. Your draft is retained.');extById.set(uid,fresh);country().value=fresh.appearance?.region||'';if(UC.refreshEditorAccount&&await UC.refreshEditorAccount(uid)===false&&UC.uid!==uid)throw Error('Account changed.');render();return editorState(UC.self.profile);}
   throw Error('Account-linked storage is unavailable. Changes were not saved.');
 }
 async function openDefinitive(start){if(visitor||panel.open)return;const uid=UC.uid,m=UC.self?.profile;if(!uid||m?.id!==uid){alert('Sign in to edit your public profile.');return}const hadAccount=extCaps.get(uid)?.account===true,loaded=await fetchExtension(m,true);if(UC.uid!==uid||visitor||panel.open)return;if(hadAccount&&loaded!==true&&extCaps.get(uid)?.account===true){alert('Account profile storage could not be refreshed. Try again before editing.');return}const progression=progressionView(questStore.snapshot(),m),verified=progression.events.filter(e=>e.verified===true||e.source==='verified');
   UCDefinitiveEditor.open({panel,profile:m,uid,state:editorState(m),start,capabilities:extCaps.get(uid),bioMedia:editorBioMedia(uid),renderAvatar:(host,d)=>avatar(host,d),isCurrent:()=>UC.uid===uid&&!visitor&&UC.self?.profile?.id===uid,titles:UC.self?.titles||[],countries:Array.from(country().options).map(o=>({value:o.value,text:o.text})),region:UCProfileRegion,titleBadge:UC.titleBadge,emojiText:UC.profileEmojiText,emojiPicker:UC.profileEmojiPicker,renderPreview:renderEditorPreview,socialPlatforms:socialPlatforms.map(([n])=>n),earned:verified,iconFor:(host,e)=>emblem(host,artwork[e.node.id]||e.node.symbol,e.node),save:(draft,old,k)=>saveDefinitive(draft,old,k,uid),manage:kind=>{if(UC.uid===uid&&!visitor&&!panel.open)openLegacyManagement(kind)}});
 }
 edit.onclick=()=>{if(visitor){const link=new URL(UC.playerID(visitor),document.baseURI).href;navigator.clipboard.writeText(link).catch(()=>prompt('Profile link',link));return}openDefinitive()};
 badge.onclick=()=>openDefinitive('title');

 function showcases(data,parent=body){
   const earned=[...ucAllCategories.flatMap(d=>trees[d.id].filter(n=>n.kind!=='final'&&viewedProgress(d.id,n,data).complete).map(node=>({node,d,id:d.id+'/'+node.id}))),...ucArchiveCategories.flatMap(d=>(ucLegacyTrees[d.id]||[]).filter(n=>viewedProgress(d.id,n,data).complete).map(node=>({node,d,id:d.id+'/'+node.id})))].filter((x,i,all)=>all.findIndex(y=>y.id===x.id)===i);
   const slots=Array.from({length:6},(_,i)=>earned.find(x=>x.id===viewedPrefs().slots?.[i]));
   add('h3','Hall of Fame  /  '+earned.length+' current or historical earned','',parent);
   if(!visitor)add('small','Choose up to six completed achievements to display.','',parent);
   const shelf=add('div','','shelf',parent);
   function tile(parent,item){
     const b=add('button','','',parent);
     const stand=add('span','','stand',b);
     const seal=add('span',item||visitor?'':'+','seal',stand);
     add('span','','pillar',stand);
     if(item){
       const {node,d}=item;
       b.classList.add('earned');
       emblem(seal,artwork[node.id]||node.symbol,node);
       add('span',node.name,'',b);add('small',d.name,'',b);
     }else add('span',visitor?'Empty':'Add trophy','',b);
     return b;
   }
   slots.forEach((item,i)=>{
     tile(shelf,item).onclick=()=>{
       if(visitor&&!item)return;
       openPanel(item?item.node.name:'Choose a trophy');
       if(item){
         const p=viewedProgress(item.d.id,item.node,data);
         add('p',item.node.desc,'',panel);
         add('small',item.d.name+' / '+(p.date||'Date unavailable'),'',panel);
       }
       if(visitor){closeButton();return}
       const pick=x=>save({slots:slots.map((s,j)=>(i===j?x:s)?.id||null)});
       if(item)add('button','Remove '+item.node.name,'',panel).onclick=()=>pick(null);
       if(!earned.length){
         add('small','Complete an achievement to unlock your first trophy.','',panel);
         const view=add('button',(window.ucAchievementAccess?.()??window.ucFounderAccess?.())?'View achievements':'Achievements locked','',panel);view.disabled=!(window.ucAchievementAccess?.()??window.ucFounderAccess?.());view.onclick=()=>{panel.close();openChart()};
       }
       if(earned.some(x=>!slots.includes(x)))add('p',item?'Replace with':'Earned achievements','',panel);
       const list=add('div','','shelf',panel);
       for(const x of earned)if(!slots.includes(x))tile(list,x).onclick=()=>pick(x);
       closeButton();
     };
   });
 }
 function renderSummary(data){
   refreshHeader(data);
   const domains=categories.map(({id,name})=>{
     return {id,name,...viewedSummary(id,data)};
   });
   const core=viewedSummary('convergence',data),total=domains.reduce((s,x)=>s+x.total,core.total),earned=domains.reduce((s,x)=>s+x.n,core.n);
   const power=10-Math.floor(10*earned/total);
   const a=activity(data,'Dailies');
   const scale=['Boundless','Transcendent','Multiversal','Cosmic','Stellar','Planetary','Tectonic','Nuclear','Urban','Superhuman','Human'];
   summary.querySelector('.pGrid')?.remove();
   root.querySelector('.v5CompletionProgress')?.remove();
   const stats=add('span','','pGrid v12Stats',identityCore);const rankValue=(visitor?visitor.rank:UC.self?.rank)?'#'+(visitor?visitor.rank:UC.self.rank):'Unranked';
   function stat(label,value,cls){const cell=add('span','','v12StatCell '+cls,stats),line=add('span','','v12StatLine',cell),number=add('span',value,'v12StatValue',line);cell.dataset.long=String(value.length>8);add('small',label,'v12StatLabel',cell);return {cell,line,number}}
   const tier=stat('Tier',scale[power],'v12Tier');tier.line.prepend(headerTierInsignia(power));tier.cell.dataset.long=String(scale[power].length>5);tier.cell.dataset.extraLong=String(scale[power].length>10);tier.cell.setAttribute('aria-label','Tier '+power+' - '+scale[power]);
   const streak=stat('Momentum',String(a.run).padStart(2,'0'),'v12Momentum');add('span',a.run===1?'day':'days','v12StatUnit',streak.line);streak.cell.setAttribute('aria-label','Streak '+duration(a.run));if(String(a.run).length>4)streak.cell.dataset.long='true';
   const rank=stat('Global rank',rankValue,'v12Rank').cell;rank.onclick=UC.directory;rank.tabIndex=0;rank.setAttribute('role','button');rank.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();UC.directory()}};rank.title='Browse members and verified achievements';
   summary.firstChild.title=earned+' / '+total+' achievement stages. Every 10% advances one tier.';
   const xp=add('div','','xp v5CompletionProgress');completionNav.before(xp);xp.hidden=tab!==1;
   const pct=100*earned/total;
   add('span','Ultimate Completion','',xp);
   add('strong',pct.toFixed(2)+'%','',xp);
   const track=add('div','','track',xp);
   track.title=summary.firstChild.title;
   add('div','','',track).style.width=pct+'%';
   return {domains,overall:{n:earned,total}};
 }
 function overview(data,parent=body,includeDailies=true){
   const domains=categories.map(({id,name})=>({id,name,...viewedSummary(id,data)}));
   const a=activity(data,'Dailies');
   const point=(i,r)=>{const a=i*2*Math.PI/domains.length;return [180+Math.sin(a)*r,113-Math.cos(a)*r]};
   const points=r=>domains.map((x,i)=>point(i,78*(r??x.ratio)).join(',')).join(' ');
   const radar=add('div','','radar',parent);
   add('h3','Domain mastery','',radar);
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   const allowed=!visitor&&!!(window.ucAchievementAccess?.()??window.ucFounderAccess?.());
   svg.setAttribute('viewBox','0 0 360 224');svg.setAttribute('aria-label',allowed?'Domain progress. Select a domain to see achievements.':'Domain progress');
   svg.innerHTML=[.2,.4,.6,.8,1].map(r=>'<polygon fill="none" stroke="#56565d" points="'+points(r)+'"/>').join('')+
     domains.map((x,i)=>'<path d="M180 113 L'+point(i,78).join(' ')+'" stroke="#484850"/>').join('')+
     '<polygon points="'+points()+'" stroke="white" stroke-width="2" fill="white" fill-opacity=".2"/>';
   const go=id=>{if(allowed)openChart(id)};
   domains.forEach((x,i)=>{
     const [u,v]=point(i,78*x.ratio),[cx,cy]=point(i,99);
     const tx=cx+(i&&i<4?23:i?-23:0),ty=cy;
     const g=document.createElementNS(svg.namespaceURI,'g');
     if(allowed){g.setAttribute('tabindex','0');g.setAttribute('role','button')}
     g.setAttribute('aria-label',x.name+' '+x.n+' of '+x.total+' stages');
     g.innerHTML='<polygon fill="transparent" points="180,113 '+point(i-.5,87).join(',')+' '+point(i+.5,87).join(',')+'"/><rect x="'+(u-2.5)+'" y="'+(v-2.5)+'" width="5" height="5" fill="white"/><rect fill="transparent" x="'+(tx-55)+'" y="'+(ty-16)+'" width="110" height="34"/><text text-anchor="middle" x="'+tx+'" y="'+(ty-2)+'">'+x.name+'</text><text text-anchor="middle" x="'+tx+'" y="'+(ty+13)+'">'+Number((100*x.ratio).toFixed(1))+'%</text>';
     if(allowed){g.onclick=()=>{playClick();go(x.id)};
     g.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();g.onclick()}}}
     svg.append(g);
   });
   radar.append(svg);
   const domainList=add('div','','domainList',parent);
   add('h3','Achievements by domain','',domainList);
   for(const x of domains){
     const b=add('button','','domain',domainList);
     b.insertAdjacentHTML('beforeend',ucAchievementSprites.navigation(x.id,null,()=>pixelIcon(categories.find(d=>d.id===x.id)?.symbol||'star','#bbbbbb')));
     add('span',x.name,'',b);
     add('span',x.n+'/'+x.total,'domainCount',b);
     add('b','','',add('i','','',b)).style.width=x.ratio*100+'%';
     b.setAttribute('aria-disabled',String(!allowed));b.onclick=()=>go(x.id);if(!allowed)b.tabIndex=-1;
   }
   if(includeDailies){const year=add('div','','year',parent);add('h3','Dailies / Past year','',year);heatmap(a,year)}
 }
 function heatmap(a,parent=body){
 const heat=add('div','','',parent);heat.id='pHeat';heat.setAttribute('role','img');heat.setAttribute('aria-label','Daily completion over the past year');
 const end=Date.parse(today()),pad=(7-new Date(end).getUTCDay())%7;
 for(let i=370;i>=0;i--){
 const key=new Date(end+(pad-i)*86400000).toISOString().slice(0,10),r=a.days.get(key);
 const cell=add('span','','heatCell',heat);
 const shade=r?Math.round(58+197*r[0]/r[1]):41;
 cell.style.background=i<pad||i>=pad+365?'transparent':'rgb('+[shade,shade,shade]+')';
 }
 add('small',a.perfect+' perfect days  /  Best streak: '+duration(a.best),'heatSummary',parent);
 }
 const extraMetrics=[['10 km','seconds',true],['Half marathon','seconds',true],['Push-ups','reps'],['Dead hang','seconds'],['Resting heart rate','bpm',true],['Chess blitz','Elo'],['Chess bullet','Elo'],['Chess puzzles','rating'],['3x3 average of 12','seconds',true],['Typing accuracy','%'],['Flags identified','count'],['Capitals recalled','count'],['Juggling catches','count'],['Longest cycle','km'],['Longest swim','m'],['Reaction time','ms',true],['Memory test','level'],['Number memory','digits'],['Aim trainer','seconds',true],['Flag quiz','score'],['Pages read','pages'],['Hours studied','hours'],['Chess puzzles solved','count'],['Cubes solved','count'],['Language lessons','count'],['Drawings completed','count'],['Training sessions','count']];
 metrics.push(...extraMetrics);
 let statGroup=0,selectedMetric=0;
 function records(data,parent=body,refresh=render){
   const groups=['General','Performance','Minigames','Lifetime'];
   const ids=[[ ],Array.from({length:25},(_,i)=>i),[25,26,27,28,29],[30,31,32,33,34,35,36]];
   const nav=add('div','','statNav',parent);
   groups.forEach((g,i)=>{const b=add('button',g,'',nav);b.setAttribute('aria-pressed',i===statGroup);b.onclick=()=>{statGroup=i;selectedMetric=ids[i][0]??0;refresh()}});
   const a=activity(data,'Dailies');
   if(statGroup===0){
     const domains=categories.map(d=>viewedSummary(d.id,data));
     grid([['Achievements unlocked',String(domains.reduce((n,d)=>n+d.finished,viewedSummary('convergence',data).finished))],['Daily quests completed',String([...a.days.values()].reduce((n,r)=>n+r[0],0))],['Perfect days',String(a.perfect)],['Longest streak',duration(a.best)],['Domains mastered',domains.filter(d=>d.ratio===1).length+'/'+domains.length]],parent);
     return;
   }
   const layout=add('div','','statLayout',parent),side=add('div','','statSide',layout),detail=add('div','','statDetail',layout);
   const bestFor=i=>results(data,i).reduce((b,r)=>!b||better(i,r.value,b.value)?r:b,null);
   if(!ids[statGroup].includes(selectedMetric))selectedMetric=ids[statGroup][0];
   for(const i of ids[statGroup]){
     const b=add('button',metrics[i][0],'',side),best=bestFor(i);
     add('small',best?format(i,best.value):'—','',b);
     b.setAttribute('aria-pressed',i===selectedMetric);b.onclick=()=>{selectedMetric=i;refresh()};
   }
   const i=selectedMetric,[title,unit]=metrics[i],rows=results(data,i),best=bestFor(i),latest=rows.at(-1);
   add('h3',title,'',detail);
   grid([['Personal best',best?format(i,best.value):'—'],['Latest result',latest?format(i,latest.value):'—'],['Recorded results',String(rows.length)],['Last updated',latest?.date||'—']],detail);
   const chart=add('div','','statChart',detail);add('h3','Progress history','',chart);
   if(!rows.length)add('p','No recorded results','',chart);
   else{
     const vals=rows.map(r=>Number(r.value)),min=Math.min(...vals),max=Math.max(...vals),span=max-min||1;
     const pts=vals.map((v,j)=>[rows.length===1?290:20+j*270/(rows.length-1),105-(v-min)/span*85]);
     const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 310 130');svg.setAttribute('role','img');svg.setAttribute('aria-label','Recorded progress for '+title);
     svg.innerHTML=[20,48,76,105].map(y=>'<path d="M20 '+y+'H290" stroke="#444" stroke-dasharray="3 3"/>').join('')+'<polyline fill="none" stroke="#ffbf45" stroke-width="2" points="'+pts.map(p=>p.join(',')).join(' ')+'"/>'+pts.map(([x,y])=>'<rect x="'+(x-2)+'" y="'+(y-2)+'" width="4" height="4" fill="#ffbf45"/>').join('');
     chart.append(svg);add('small',rows[0].date+' — '+latest.date,'',chart);
   }
   if(!visitor&&statGroup===2)add('small','Manual records until minigames are connected.','',detail);
   if(!visitor&&statGroup===3)add('small','Record your cumulative total, not individual increments.','',detail);
   if(!visitor)add('button','Record result','',detail).onclick=()=>{metric=i;dialog.querySelector('h2').textContent=title+' ('+unit+')';value.value='';value.step='any';value.min='0.001';date.max=date.value=today();dialog.showModal()};
 }
 function openLegacyManagement(type){
   if(visitor||!UC.uid||!UC.self?.profile)return;
   legacyManagement=null;openPanel(type==='records'?'Personal records':'Hall of Fame trophies');const host=add('div','','ucLegacyManagement',panel);if(type==='records'){
     statGroup=0;selectedMetric=0;const uid=UC.uid;const draw=()=>{if(!panel.open||UC.uid!==uid||!host.isConnected||host.parentElement!==panel)return;host.replaceChildren();records(questStore.snapshot(),host,draw)};legacyManagement=draw;draw();
     panel.addEventListener('close',()=>{if(!panel.open&&legacyManagement===draw)legacyManagement=null},{once:true});
   }else showcases(questStore.snapshot(),host);
   add('button','Done','',panel).onclick=()=>panel.close();
 }
 function legacyRecords(data){
   for(const [group,ids] of [['Physical',[2,6,1,7,8]],['Chess and skills',[0,4,9,5,3]]]){
    add('h3',group);
    for(const i of ids){
     const [title,unit,low]=metrics[i];
     const rows=results(data,i);
     const best=rows.reduce((best,row)=>!best||better(i,row.value,best.value)?row:best,null);
     const row=add('div','','pRecord'),name=add('details','','',row);
     const summary=add('summary',title,'',name);
     add('small',best?format(i,best.value)+' / '+best.date:'No result yet','',summary);
     for(const r of rows.slice().reverse())add('small',r.date+' / '+format(i,r.value),'',name);
     add('button','Add','',row).onclick=()=>{
       metric=i;dialog.querySelector('h2').textContent=title+' ('+unit+')';
       value.value='';value.step=[0,3,7].includes(i)?'1':'any';value.min=[0,3,7].includes(i)?'1':'0.001';
       date.max=date.value=today();dialog.showModal();
     };
    }
   }
 }
 const results=(data,i)=>Object.values(data.records||{}).filter(r=>r&&r.metric===i&&Number.isFinite(Number(r.value))&&dateKey(r.date)).sort((a,b)=>a.date.localeCompare(b.date));
 const better=(i,n,previous)=>metrics[i][2]?n<previous:n>previous;
 function format(i,v){
   if(i!==2&&i!==6)return v+' '+metrics[i][1];
   const seconds=Math.round(v);
   return [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].slice(seconds>=3600?0:1).map((n,j)=>j?String(n).padStart(2,'0'):n).join(':');
 }
 function historyView(data,parent=body){
   const events=[];
   for(const d of [...ucAllCategories,...ucArchiveCategories])for(const item of (d.name.endsWith(' (legacy)')?ucLegacyTrees[d.id]:trees[d.id])){
     const p=viewedProgress(d.id,item,data);
     if(item.kind!=='final'&&p.complete&&p.date)events.push([p.date,item.name,'Achievement / '+d.name,artwork[item.id]||item.symbol,item]);
   }
   metrics.forEach(([title],i)=>{
     let best;
     for(const r of results(data,i))if(best===undefined||better(i,r.value,best)){
       events.push([r.date,title+' / '+format(i,r.value),best===undefined?'First result':'Personal best','star']);
       best=r.value;
     }
   });
   let n=0,last;
   for(const [day,[done,total]] of activity(data,'Dailies').days){
     n=done===total?(Date.parse(day)-last===86400000?n+1:1):0;last=Date.parse(day);
     if([7,14,30,60,90,180,365].includes(n)||n%365===0&&n>365)events.push([day,n+' day streak','Dailies','spark']);
   }
   add('h3','Journey history','',parent);
   if(!events.length)add('small','Earn an achievement, log a result or reach a 7-day streak to begin.','',parent);
   for(const [day,title,label,symbol,item] of events.sort((a,b)=>b[0].localeCompare(a[0]))){
     const row=add('div','','event',parent);
     emblem(row,symbol,item);
     add('small',label+' / '+day,'',add('div',title,'',row));
   }
 }

 // Canonical progression events, read-only (no new activity backend).
function dateKey(v){if(typeof v!=='string'||!/^20\d\d-\d\d-\d\d$/.test(v))return null;const t=Date.parse(v+'T00:00:00Z');return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===v?v:null}
function reviewDate(v){if(typeof v!=='string')return null;if(dateKey(v))return v;if(!dateKey(v.slice(0,10))||!/^20\d\d-\d\d-\d\dT(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,9})?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/.test(v))return null;const t=Date.parse(v);return Number.isFinite(t)?dateKey(new Date(t).toISOString().slice(0,10)):null}
function progression(candidates,claims,memberId,today){
 const now=dateKey(today)||new Date().toISOString().slice(0,10),known=new Map(),best=new Map();
 for(const x of Array.isArray(candidates)?candidates:[]){if(!x||typeof x.id!=='string'||!x.node||x.node.kind==='final'||x.retired||known.has(x.id))continue;known.set(x.id,x)}
 for(const x of known.values()){const completed=dateKey(x.date);if(x.complete===true&&completed&&completed<=now)best.set(x.id,{id:x.id,domain:x.domain,domainId:x.domainId,item:x.item,name:x.name,description:x.description,node:x.node,date:completed,verified:false,source:'recorded'})}
 for(const claim of Array.isArray(claims)?claims:[]){
  const id=claim?.domain+'/'+claim?.item,x=known.get(id),reviewed=reviewDate(claim?.date);
  // Public profile verified entries are generated by the existing Approved
  // claims RPC. Do not treat self-reviewed or undated data as independent proof.
  if(!x||typeof claim.by!=='string'||!claim.by||String(claim.by).toLowerCase()===String(memberId||'').toLowerCase()||!reviewed||reviewed>now)continue;
  const previous=best.get(id);
  if(previous){if(!previous.verifiedAt||reviewed<previous.verifiedAt){previous.verified=true;previous.verifiedAt=reviewed;if(previous.source==='verified')previous.date=reviewed}}
  else best.set(id,{id:x.id,domain:x.domain,domainId:x.domainId,item:x.item,name:x.name,description:x.description,node:x.node,date:reviewed,verified:true,verifiedAt:reviewed,source:'verified'});
 }
 return [...best.values()].sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id));
}
 function progressionView(data,m=visitor||UC.self?.profile){
   const entries=m?.progress?.entries;
   const remoteAvailable=!!entries&&typeof entries==='object'&&!Array.isArray(entries);
   const ownerReady=!visitor&&!!UC.uid&&m?.id===UC.uid&&questStore.ready&&questStore.key==='uc-quests-v1:'+UC.uid;
   const verifiedAvailable=Array.isArray(m?.verified),available=!!m&&(ownerReady||remoteAvailable||verifiedAvailable);
   const candidates=[];
   const canonical=new Set(ucCatalogue.achievements.filter(a=>a.counts===true&&!a.retired&&a.kind!=='final').map(a=>a.domain+'/'+a.id));
   for(const d of ucAllCategories)for(const node of trees[d.id]||[]){
     const id=d.id+'/'+node.id;if(!canonical.has(id)||node.kind==='final')continue;
     const p=ownerReady?viewedProgress(d.id,node,data):remoteAvailable?achievementProgress.progress(d.id,node,m?.progress?.records||{},entries):{};
     candidates.push({id,domain:d.name,domainId:d.id,item:node.id,name:node.name,description:node.desc,node,complete:p.complete,date:p.date});
   }
   return {available,partial:available&&!ownerReady&&!remoteAvailable,states:candidates,events:m?progression(candidates,m.verified,m.id,today()):[]};
 }
 function refreshCompletion(host,snapshot,m){
   const entries=visitor?.progress?.entries;
   const available=visitor?!!entries&&typeof entries==='object'&&!Array.isArray(entries):!UC.uid||!!UC.self?.profile;
   const memberKey=visitor?('visitor:'+visitor.id):('self:'+(UC.uid||'guest'));
   UCCompletionV5.mount(host,{memberKey,domains:available?snapshot.domains:[],overall:available?snapshot.overall:null,onViewStatistics:()=>{tab=1;completionTab=0;legacySection=null;statGroup=0;selectedMetric=0;render();scroll.scrollTop=0}});
 }
 function destroyMainProgression(){spotlightView?.destroy();spotlightView=null;spotlightSignature=null;heatmapView?.destroy();heatmapView=null}
 function refreshMainProgression(data,m){
   const progression=progressionView(data,m),recorded=UCRecordedDisplay.read(progression,ucCatalogue.achievements,today()),accent=presentation(viewedPrefs()).accent,mode=extById.get(m?.id)?.spotlight?.mode==='showcase'?'showcase':'recent',entries=mode==='showcase'?ucSpotlight.resolveEntries({mode,slots:viewedPrefs().spotlight.slots,earned:progression.events.filter(e=>e.verified===true||e.source==='verified')}):recorded.entries.slice(0,10);
   const sig=JSON.stringify([UC.uid||null,m?.id||null,recorded.available,accent,mode,entries.map(e=>[e.id,e.date,e.verified,e.verifiedAt,e.name,e.description])]);
   const spotlightHost=body.querySelector('.profileCorrectionSpotlight'),heatmapHost=body.querySelector('.ucHeatmapHost');
   if(spotlightHost&&(!spotlightView||sig!==spotlightSignature)){spotlightView?.destroy();spotlightView=ucSpotlight.mount(spotlightHost,{entries,mode,trust:'recorded',available:recorded.available,accent,iconFor:item=>ucAchievementSprites.achievement(item.node,()=>pixelIcon(artwork[item.node.id]||item.node.symbol,item.node.color||'#ffda78'))});spotlightSignature=sig}
   if(heatmapHost)heatmapView=UCActivityHeatmap.mount(heatmapHost,{available:recorded.available,partial:false,events:recorded.entries,memberKey:JSON.stringify([UC.uid||null,m?.id||null]),today:today(),accent,onSelect:day=>{activityDate=day;tab=2;render();scroll.scrollTop=0}});
 }
 // Only a verified account extension snapshot can enable Favourites; never device prefs.
 function favouriteCollection(m){const v=window.UCProfileDefinitive?.getViewedState?.(m?.id);return m?.id&&window.UCFavourites?UCFavourites.readable(v?.favourites):null}
 function favouriteTabSync(collection){const visible=Array.isArray(collection);const changed=tabs[3].isConnected!==visible;if(visible&&!tabs[3].isConnected)tabRoot.insertBefore(tabs[3],tabs[2]);if(!visible&&tabs[3].isConnected)tabs[3].remove();if(!visible&&tab===3)tab=0;return changed}
 function mountFavourites(host,m,collection,preview=false){if(!Array.isArray(collection)){host?.remove();return}const key=JSON.stringify([UC.uid||null,m?.id||null,collection]);if(host.dataset.favouritesKey===key&&host.querySelector('.ucFavRoot'))return;host.dataset.favouritesKey=key;host.replaceChildren();const gallery=add('div','','ucFavRoot',host);UCFavourites.showGallery(gallery,collection,{preview,onViewAll:()=>{tab=3;activityDate=null;render();scroll.scrollTop=0}})}
 function updateMainFavourites(m,collection){const heatmap=body.querySelector('.profileCorrectionHeatmap');if(!heatmap)return;let host=body.querySelector('.profileCorrectionFavourites');if(!Array.isArray(collection)){host?.remove();return}if(!host){host=document.createElement('div');host.className='profileCorrectionFavourites';heatmap.after(host)}mountFavourites(host,m,collection,true)}
 function mainProfile(m,completionSnapshot,data,collection){
   const layout=add('div','','profileMainCanvas profileCorrectionCanvas');
   const columns=add('div','','profileCorrectionColumns',layout);
   const bio=add('aside','','profileBio profileCorrectionBio',columns);
   bio.setAttribute('role','region');bio.setAttribute('aria-label','Personal biography');bio.tabIndex=0;
   if(m?.bio)ucBiography.render(bio,m.bio,{emojiText:UC.profileEmojiText,...publicBioMedia(m)});
   else add('small',visitor?'No bio yet.':m?'Add a bio in Edit profile.':'Sign in to customize your profile.','profileBioEmpty',bio);
   const right=add('div','','profileCorrectionRight',columns);
   add('div','','profileCorrectionSpotlight',right);
   const host=add('div','','profileCorrectionCompletion ucCompletionHost',right);
   refreshCompletion(host,completionSnapshot,m);
   add('div','','profileCorrectionHeatmap ucHeatmapHost',layout);refreshMainProgression(data,m);updateMainFavourites(m,collection);
   // Main intentionally omits pins; stored Activity pin data remains unchanged.
 }
 function activityOptions(m,data){
   const progression=progressionView(data,m);
   return {member:m,uid:UC.uid,progression:progression.events,progressionAvailable:progression.available,progressionPartial:progression.partial,selectedDay:activityDate,onClearDay:()=>{activityDate=null;render();scroll.scrollTop=0},renderPost:UC.postText,emojiText:UC.profileEmojiText,emojiPicker:UC.profileEmojiPicker,accent:presentation(viewedPrefs()).accent,iconFor:(host,e)=>{if(e.node)emblem(host,artwork[e.node.id]||e.node.symbol,e.node)},legacyTransport:UC.activityLegacyTransport,transport:UC.activityAvailable===true?UC.activityTransport:undefined,refreshPersonalPosts:UC.refreshActivityPosts,canModerate:['Founder','Admin'].includes(UC.self?.role),onModeratedMember:next=>{if(visitor?.id===next?.id){visitor=next;render()}}};
 }
 window.showMemberProfile=m=>{visitor=m.id===UC.uid?null:m;if(visitor){extById.delete(m.id);extCaps.delete(m.id)}fetchExtension(m,true);tab=0;completionTab=0;legacySection=null;activityDate=null;statGroup=0;openProfile();render();scroll.scrollTop=0};
 function render(){
   const member=visitor||UC.self?.profile,favouriteItems=favouriteCollection(member),favouriteChanged=favouriteTabSync(favouriteItems);
   root.classList.toggle('public-view',!!visitor);if(tab===2&&activityDate)body.dataset.selectedActivityDay=activityDate;else delete body.dataset.selectedActivityDay;
   root.classList.toggle('profileMain',tab===0);root.classList.toggle('profileCompletionist',tab===1);root.classList.toggle('profileActivity',tab===2);root.classList.toggle('profileFavourites',tab===3);
   edit.textContent=visitor?'Copy Profile Link':'Edit Profile';badge.disabled=false;badge.tabIndex=visitor?-1:0;badge.setAttribute('aria-disabled',String(!!visitor));tabs.forEach(b=>b.hidden=false);
   const data=visitor?{daily:visitor.progress?.daily||{},records:visitor.progress?.records||{}}:questStore.snapshot();
   if(!visitor)achievementProgress.reconcile(data.records);
   tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===tab));if(favouriteChanged)tabRoot.dispatchEvent(new Event('uc:profile-tabs'));completionNav.hidden=tab!==1;setCompletionTabs();
   scroll.classList.remove('overview');
   const completionSnapshot=renderSummary(data);
   const m=activeMember();
   // Routine task refreshes retain the biography's independent scroll and
   // connected animated media. Refresh genuine progress while the public
   // identity, biography and selected pin have not changed.
   const v=viewedPrefs(),sig=JSON.stringify([UC.uid||null,!!visitor,m?.id||null,m?.bio||'',m?.name||'',m?.founder||false,v.avatar||'',extCaps.get(m?.id)?.media===true]);
   const completionHost=body.querySelector('.ucCompletionHost');
   if(tab===0&&sig===mainSignature&&body.querySelector('.profileCorrectionBio')&&completionHost){refreshCompletion(completionHost,completionSnapshot,m);refreshMainProgression(data,m);updateMainFavourites(m,favouriteItems);return}
   mainSignature=tab===0?sig:null;
   if(tab===2&&body.querySelector('.ucActivityRoot')){UCProfileActivity.mount(body,activityOptions(m,data));return}
   if(tab===3&&body.querySelector(':scope > .ucFavRoot')){mountFavourites(body,m,favouriteItems);return}
   delete body.dataset.favouritesKey;UCProfileActivity.destroy(body);destroyCollection();destroyMainProgression();body.replaceChildren();
   if(tab===0)mainProfile(m,completionSnapshot,data,favouriteItems);
   else if(tab===1)renderCompletionist(data,m);
   else if(tab===3)mountFavourites(body,m,favouriteItems);
   else UCProfileActivity.mount(body,activityOptions(m,data));
 }

 form.onsubmit=e=>{
   e.preventDefault();
   if(visitor||value.valueAsNumber<=0)return;
   questStore.addRecord({metric,value:value.valueAsNumber,date:date.value});
   dialog.close();render();legacyManagement?.();
 };
 form.querySelector('[type=button]').onclick=()=>dialog.close();
 tabs.forEach((b,i)=>b.onclick=()=>{const offset=scroll.scrollTop;tab=i;activityDate=null;render();scroll.scrollTop=Math.min(offset,Math.max(0,scroll.scrollHeight-scroll.clientHeight));if(i===2&&!UC.activityAvailable)UC.discoverActivity?.().then(enabled=>{if(enabled&&tab===2&&!root.inert)render()})});
 window.addEventListener('uc:activity-capability',()=>{if(tab===2&&!root.inert)render()});
 function leaveProfile(){UCProfileActivity.destroy(body);destroyCollection();destroyMainProgression();activityDate=null;legacySection=null;mainSignature=null;visitor=null;history.replaceState({},'',document.baseURI+'#profile');returnToMenu()}
 root.querySelector('#pBack').onclick=leaveProfile;
 root.onclick=e=>{if(e.target.closest('button'))playClick()};
 root.onkeydown=e=>{if(e.key==='Escape'&&!dialog.open&&!panel.open)leaveProfile()};
 window.addEventListener('popstate',()=>{dialog.close();panel.close();if(!location.hash.includes('profile')){UCProfileActivity.destroy(body);destroyCollection();destroyMainProgression();activityDate=null;legacySection=null;mainSignature=null;visitor=null}});
 window.memberPortrait=avatar;
 window.applyMember=s=>{
   const next='uc-profile-v1:'+(UC.uid||'guest-v2');
   if(next!==key){extensionEpoch++;extById.clear();extLoading.clear();extCaps.clear();extRetryAfter.clear();if(visitor?.id===UC.uid)visitor=null;panel.close();dialog.close();tab=0;completionTab=0;activityDate=null;legacySection=null;published=''}
   key=next;
   try{prefs=JSON.parse(localStorage.getItem(key)||(s?.role==='Founder'&&localStorage.getItem('uc-profile-v1'))||'{}')}catch{prefs={}}
   prefs={...s?.profile.progress?.presentation,...prefs,...s?.profile.appearance};
   country().value=prefs.region??(s?.role==='Founder'?localStorage.getItem('uc-region')||'':'');
   render();window.refreshAccountDashboard?.();
 };
 window.refreshProfile=()=>{fetchExtension(visitor||UC.self?.profile,true);tabs[0].onclick();achievementCatalog.refresh()};
 window.updateProfile=()=>{if(!root.inert)render();publishProgress()};
 window.addEventListener('achievementcatalog',()=>{if(!root.inert)render()});
 achievementCatalog.refresh();
})();

// Small monochrome glyphs use an integer pixel grid.
(()=>{
 const glyphs={
   book:'M1 1h6v1h2V1h6v13H9v1H7v-1H1zM3 3v9h4V3zM9 3v9h4V3z',
   trophy:'M3 1h10v2h3v5h-2v2h-3v1H9v2h4v2H3v-2h4v-2H5v-1H2V8H0V3h3zM2 5v2h2V5zM12 5v2h2V5z',
   quests:'M2 2h3V0h6v2h3v14H2zM5 4h6V2H5zM4 8v2h2v2h2v-2h2V8h2V6H9v2H7v1H6V8z',
   player:'M5 1h6v6H5zM4 9h8v2h2v4H2v-4h2z',
   overview:'M1 1h6v6H1zM9 1h6v6H9zM1 9h6v6H1zM9 9h6v6H9z',
   activity:'M0 8h3V5h2V2h2v5h2v4h1V8h2V6h2v2h2v2h-3v2h-1v3H9v-2H7V9H5v1H0z',
   calendar:'M1 3h3V1h2v2h4V1h2v2h3v12H1zM3 7v6h10V7zM5 9h2v2H5zM9 9h2v2H9z',
   flame:'M7 0h2v2h2v3h1v2h1V5h1v4h1v3h-2v2h-2v1H5v-1H3v-2H2V7h2V5h1v3h1V4h1zM7 9v2H6v3h4v-3H9V9z'
 };
 function attach(target,keys){
   document.querySelectorAll(target).forEach((el,i)=>{
     el.insertAdjacentHTML('afterbegin','<svg class="uiGlyph" aria-hidden="true" viewBox="0 0 16 16" fill="currentColor"><path fill-rule="evenodd" d="'+glyphs[keys[i]]+'"/></svg>');
   });
 }
 attach('nav a',['trophy','quests','player','book','book']);
 attach('#qTabs button',['calendar','flame']);
})();

(()=>{
 const choice=document.createElement('select'),region=new Intl.DisplayNames(['en'],{type:'region'});
 choice.setAttribute('aria-label','Country or region');choice.id='country';
 choice.add(new Option('International',''));
 for(const code of 'AW AF AO AI AX AL AD AE AR AM AS AQ TF AG AU AT AZ BI BE BJ BQ BF BD BG BH BS BA BL BY BZ BM BO BR BB BN BT BV BW CF CA CC CH CL CN CI CM CD CG CK CO KM CV CR CU CW CX KY CY CZ DE DJ DM DK DO DZ EC EG ER EH ES EE ET FI FJ FK FR FO FM GA GB GE GG GH GI GN GP GM GW GQ GR GD GL GT GF GU GY HK HM HN HR HT HU ID IM IN IO IE IR IQ IS IL IT JM JE JO JP KZ KE KG KH KI KN KR KW LA LB LR LY LC LI LK LS LT LU LV MO MF MA MC MD MG MV MX MH MK ML MT MM ME MN MP MZ MR MS MQ MU MW MY YT NA NC NE NF NG NI NU NL NO NP NR NZ OM PK PA PN PE PH PW PG PL PR KP PT PY PS PF QA RE RO RU RW SA SD SN SG GS SH SJ SB SL SV SM SO PM RS SS ST SR SK SI SE SZ SX SC SY TC TD TG TH TJ TK TM TL TO TT TN TR TV TW TZ UG UA UM UY US UZ VA VC VE VG VI VN VU WF WS YE ZA ZM ZW'.split(' ').sort((a,b)=>region.of(a).localeCompare(region.of(b))))choice.add(new Option(region.of(code),code));
 choice.value='';
 choice.onchange=()=>{};
 choice.hidden=true;document.querySelector('#profile').append(choice);
})();

