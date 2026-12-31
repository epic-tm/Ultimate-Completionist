(()=>{
 const root=document.querySelector('#profile'),body=root.querySelector('#pContent'),scroll=root.querySelector('#pScroll');
 const tabRoot=root.querySelector('#pTabs'),dialog=root.querySelector('dialog'),form=dialog.querySelector('form');
 tabRoot.replaceChildren();const tabs=['Main','Completionist','Lists','Activity'].map(label=>{const b=document.createElement('button');b.type='button';b.textContent=label;tabRoot.append(b);return b});
 const [value,date]=form.querySelectorAll('input');
 const today=()=>visitor?.progress?.today||questStore.today();
 let tab=0,completionTab=0,metric,visitor=null;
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
     if(d>now)continue;
     const plan=data.plans?.[d],done=n=>data.history?.[d]?.includes(n.toLowerCase());
     const items=plan?.[type];
     const size=data.daily?data.daily[d][1]:items?.length;
     if(!size)continue;
     const n=data.daily?data.daily[d][0]:items.filter(x=>type==='Schedule'&&x==='Dailies'?plan.Dailies.every(done):done(x)).length;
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
 const viewedPrefs=()=>visitor?{...visitor.appearance,...visitor.progress?.presentation}:prefs;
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
 const defaultPresentation={avatarSize:140,avatarZoom:100,avatarX:50,avatarY:50,bannerHeight:220,bannerZoom:100,bannerX:50,bannerY:25,accent:'#FFFFFF',surface:'#101014',opacity:90,blur:4,radius:14,nameStyle:'Default'};
 function presentation(settings={}){
   const raw=settings.profilePresentation||{},out={...defaultPresentation};
   const bounds={avatarSize:[72,160],avatarZoom:[100,220],avatarX:[0,100],avatarY:[0,100],bannerHeight:[120,360],bannerZoom:[100,200],bannerX:[0,100],bannerY:[0,100],opacity:[50,100],blur:[0,20],radius:[0,24]};
   for(const [k,[min,max]] of Object.entries(bounds))if(Number.isFinite(raw[k]))out[k]=Math.max(min,Math.min(max,raw[k]));
   if(/^#[0-9a-f]{6}$/i.test(raw.accent||''))out.accent=raw.accent.toUpperCase();
   if(/^#[0-9a-f]{6}$/i.test(raw.surface||''))out.surface=raw.surface.toUpperCase();
   if(['Default','Condensed','Editorial','Soft gradient'].includes(raw.nameStyle))out.nameStyle=raw.nameStyle;
   return out;
 }
 function theme(element,p){const rgb=[1,3,5].map(i=>parseInt(p.surface.slice(i,i+2),16));const dark=rgb.map(v=>Math.min(v,65));element.style.setProperty('--profile-surface-rgb',dark.join(','));element.style.setProperty('--profile-opacity',p.opacity/100);element.style.setProperty('--profile-blur',p.blur+'px');element.style.setProperty('--profile-radius',p.radius+'px');element.style.setProperty('--profile-accent',readableAccent(p.accent));element.dataset.nameStyle=p.nameStyle}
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
 const navHeader=root.querySelector(':scope > section > header'),back=root.querySelector('#pBack'),members=root.querySelector('#ucMembers');
 navHeader.classList.add('profileGlobalNav');navHeader.querySelector('h1')?.remove();back.textContent='UC';back.setAttribute('aria-label','Back to main menu');back.title='Main menu';
 const links=add('nav','','profileGlobalLinks',navHeader);links.setAttribute('aria-label','Main navigation');const routes=[['Achievements',()=>openChart()],['Dailies',()=>openQuests()],['Library',()=>openLibrary()],['Minigames',()=>openMinigames()]];
 for(const [label,go] of routes){const b=add('button',label,'',links);b.type='button';b.onclick=go}
 const searchWrap=add('div','','profileGlobalSearch',navHeader),search=add('input','','',searchWrap),suggestions=add('div','','profileSearchResults',searchWrap);search.type='search';search.placeholder='Search';search.setAttribute('aria-label','Search Ultimate Completionist');suggestions.hidden=true;
 const destinations=[...routes,...['Main','Completionist','Lists','Activity'].map((name,i)=>[name,()=>{tab=i;render();scroll.scrollTop=0}]),['Members',()=>UC.directory()],...categories.map(d=>[d.name,()=>openChart(d.id)])];
 const matches=()=>destinations.filter(([name])=>name.toLowerCase().includes(search.value.trim().toLowerCase())).slice(0,9);
 function choose(fn){search.value='';suggestions.hidden=true;fn()}
 search.oninput=()=>{suggestions.replaceChildren();if(!search.value.trim()){suggestions.hidden=true;return}for(const [label,fn] of matches()){const b=add('button',label,'',suggestions);b.type='button';b.onclick=()=>choose(fn)}if(!suggestions.children.length){const b=add('button','Search members','',suggestions);b.onclick=()=>choose(()=>UC.directory())}suggestions.hidden=false};
 search.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();suggestions.hidden=true;search.blur()}if(e.key==='Enter'){e.preventDefault();choose(matches()[0]?.[1]||(()=>UC.directory()))}};navHeader.addEventListener('focusout',e=>{if(!searchWrap.contains(e.relatedTarget))suggestions.hidden=true});
 navHeader.append(members);
 const summary=add('div','','profileSummary',scroll);
 scroll.insertBefore(summary,body);summary.append(identity);summary.append(tabRoot);const completionNav=add('div','','profileCompletionNav',scroll);summary.after(completionNav);
 const completionButtons=['Overview','Hall of Fame','Statistics','History'].map((name,i)=>{const b=add('button',name,'',completionNav);b.type='button';b.onclick=()=>{completionTab=i;render();scroll.scrollTop=0};return b});
 const banner=add('div','','sky',identity);
 const edit=add('button','Edit Profile','profileEditAction',identity);edit.type='button';
 const info=identity.querySelector('div');
 info.classList.add('profileIdentityMeta');info.replaceChildren();
 const playerName=add('span','Guest','founder-name',info);
 playerName.style.cssText='display:inline-flex;align-items:center;gap:.22em;line-height:1.15';
 const locationLabel=add('small','','profileCountry'),playerIdLabel=add('small','','',info),badge=add('button','','',info);playerIdLabel.id='profilePlayerId';playerIdLabel.hidden=true;const details=add('details','','playerIdDetails',info);add('summary','Profile details','',details);details.append(playerIdLabel);

 badge.id='titleBadge';badge.title='Equip title';badge.onclick=showTitles;
 face.remove();identity.prepend(banner);
 window.dashboardIdentity=()=>({avatar:prefs.avatar||(questStore.founder?original:neutral),fallback:questStore.founder?original:neutral,title:titles().find(([name,ok])=>ok&&name===prefs.title)?.[0]||'Ultimate Completionist'});
 function backgroundURL(value){try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&value.length<=2000?u.href:''}catch{return ''}}
 let backdropSource;
 function refreshHeader(data){
   const settings=viewedPrefs(),m=visitor||UC.self?.profile,p=presentation(settings);
   theme(root,p);identity.style.setProperty('--profile-avatar-size',p.avatarSize+'px');identity.style.setProperty('--profile-banner-height',p.bannerHeight+'px');
   const bg=backgroundURL(settings.background);if(bg!==backdropSource){backdropSource=bg;root.querySelector(':scope > .profileBackdrop')?.remove();if(bg){const image=picture(root,'profileBackdrop',bg);image.setAttribute('aria-hidden','true');root.prepend(image)}}
   banner.querySelector('img')?.remove();
   imageTransform(picture(banner,'',settings.banner),p.bannerZoom,p.bannerX,p.bannerY);
   identity.querySelector('.portrait')?.remove();
   info.before(avatar(identity,{...settings,founder:visitor?m.founder:questStore.founder}));
   const code=visitor?(settings.region||''):country().value;
   const flag=code?String.fromCodePoint(...[...code].map(c=>127397+c.charCodeAt(0))):'🌐';
   locationLabel.textContent='Country · '+flag+' '+(visitor?(Array.from(country().options).find(o=>o.value===code)?.text||'International'):(country().selectedOptions[0]?.text||'International'));
   const publicTitle=visitor&&(historicalTitle(settings.title,data,visitor.progress?.entries||{})||(window.ucAchievementRelease.flags.cataloguePublish&&(categories.some(d=>settings.title===d.name+' Master'&&viewedSummary(d.id,data).ratio===1)||settings.title==='The One Who Remained Human'&&ucAllCategories.every(d=>viewedSummary(d.id,data).ratio===1))));
   badge.textContent=visitor?(publicTitle?settings.title:'Ultimate Completionist'):(titles().find(([name,ok])=>ok&&name===prefs.title)?.[0]||'Ultimate Completionist');
   (UC.identity||UC.name)(playerName,m);const id=UC.playerID(m);details.hidden=!id;playerIdLabel.hidden=!id;playerIdLabel.textContent=id?'Player ID · '+id:'';
   badge.style.color=m?.title?.color||'';
   if(m?.title)badge.textContent=m.title.name;
   badge.title=visitor?'Equipped title':'Equip title';
   badge.classList.remove('ucAwardTitle');badge.style.removeProperty('--award-color');if(m?.title)UC.titleBadge(badge,m.title);else emblem(badge,titleIcon(badge.textContent));
   identity.querySelector('.ucAvatarStatus')?.remove();UC.statusBubble(identity,m?.status);
   summary.querySelector('.ucIntro')?.remove();
 }
 edit.onclick=()=>{if(visitor){const link=new URL(UC.playerID(visitor),document.baseURI).href;navigator.clipboard.writeText(link).catch(()=>prompt('Profile link',link));return}
   openPanel('Edit Profile');panel.classList.add('profileEditorPanel');const closeEditor=add('button','×','profileEditorClose',panel);closeEditor.type='button';closeEditor.setAttribute('aria-label','Close editor');closeEditor.onclick=()=>panel.close();
   const uid=UC.uid,m=UC.self?.profile,initialAppearance=m?.appearance||prefs;
   const draft={...prefs,...initialAppearance,founder:questStore.founder},originalAppearance={region:draft.region||'',avatar:draft.avatar||'',banner:draft.banner||'',background:draft.background||'',frame:draft.frame||'None'};
   const nextPresentation=presentation(draft),initialPresentation=JSON.stringify(nextPresentation),nextMusic={...(draft.profileMusic||{})};
   let titleId=m?.title?.id||null,selectedTitle=titleId;const pinChanges=new Map();
   const layout=add('div','','profileEditorLayout',panel),preview=add('div','','profileEditorPreview',layout),previewHero=add('div','','profilePreviewHero',preview),previewCover=add('div','','profilePreviewBanner',previewHero),previewIdentity=add('div','','profilePreviewIdentity',previewHero),previewMeta=add('div','','profilePreviewMeta',previewIdentity);
   const previewName=add('span','','profilePreviewName',previewMeta),previewRegion=add('div','','profilePreviewAbout',preview),previewTitle=add('span','','profilePreviewTitle',previewMeta);
   const config=add('div','','profileEditorConfig',layout),nav=add('div','','profileEditorTabs',config),pages=add('div','','profileEditorPages',config);
   const keys=['Avatar','Banner','Background','Status','Bio','Pinned','Colour','Music'],sections={};let section='Avatar';
   for(const name of keys){const button=add('button',name,'',nav);button.type='button';button.setAttribute('aria-pressed',String(name===section));const page=add('div','','profileEditorPage',pages);page.hidden=name!==section;sections[name]={button,page};button.onclick=()=>openSection(name)}
   function openSection(name){section=name;for(const [k,{button,page}] of Object.entries(sections)){button.setAttribute('aria-pressed',String(k===name));page.hidden=k!==name}if(name==='Pinned')drawPins();preview.hidden=(name==='Bio'||name==='Pinned')&&matchMedia('(max-width:600px)').matches;updatePreview()}
   const avatarPage=sections.Avatar.page,bannerPage=sections.Banner.page,statusPage=sections.Status.page,bioPage=sections.Bio.page,pinPage=sections.Pinned.page,colourPage=sections.Colour.page;
   const photo=add('div','','',avatarPage),decorationPage=add('div','','',avatarPage);decorationPage.hidden=true;
   const avatarActions=add('div','','profileEditorActions',photo);
   let previewPortrait,previewStatus,previewBackgroundSource,previewBannerSource,previewAvatarSource,previewFrame;
   const settings=()=>({...draft,profilePresentation:nextPresentation});
   function updatePreview(){
     const bg=backgroundURL(draft.background);if(bg!==previewBackgroundSource){previewBackgroundSource=bg;preview.querySelector(':scope > .profilePreviewBackdrop')?.remove();if(bg){const image=picture(preview,'profilePreviewBackdrop',bg);preview.prepend(image)}}
     if(previewBannerSource!==draft.banner){previewBannerSource=draft.banner;previewCover.replaceChildren();if(draft.banner)picture(previewCover,'',draft.banner)}
     imageTransform(previewCover.querySelector('img'),nextPresentation.bannerZoom,nextPresentation.bannerX,nextPresentation.bannerY);
     previewHero.style.setProperty('--preview-banner-height',Math.max(65,Math.round(nextPresentation.bannerHeight*.58))+'px');
     if(!previewPortrait){previewPortrait=avatar(previewIdentity,settings());previewIdentity.prepend(previewPortrait);previewAvatarSource=draft.avatar;previewFrame=draft.frame}
     if(previewAvatarSource!==draft.avatar){previewAvatarSource=draft.avatar;const mask=previewPortrait.querySelector('.profileFaceMask');mask.replaceChildren();picture(mask,'face',draft.avatar,draft.founder?original:neutral)}
     imageTransform(previewPortrait.querySelector('.face'),nextPresentation.avatarZoom,nextPresentation.avatarX,nextPresentation.avatarY);
     if(previewFrame!==draft.frame){previewFrame=draft.frame;decorate(previewPortrait,draft.frame)}
     previewPortrait.style.width=Math.max(42,Math.round(nextPresentation.avatarSize*.56))+'px';previewHero.style.setProperty('--preview-size',previewPortrait.style.width);
     previewName.replaceChildren();(UC.identity||UC.name)(previewName,m?{...m,name:displayName?.value||m.name}:null);
     const code=draft.region||'',found=Array.from(country().options).find(o=>o.value===code);previewRegion.textContent='Country · '+(code?String.fromCodePoint(...[...code].map(c=>127397+c.charCodeAt(0))):'🌐')+' '+(found?.text||'International');
     previewTitle.replaceChildren();const t=(UC.self?.titles||[]).find(t=>t.id===selectedTitle);if(t)UC.titleBadge(previewTitle,t);else previewTitle.textContent='Ultimate Completionist';
     previewStatus?.remove();const st=statusInput?.value??m?.status;if(st){UC.statusBubble(previewIdentity,st);previewStatus=previewIdentity.querySelector('.ucAvatarStatus')}
     theme(preview,nextPresentation);
   }
   function button(parent,text,fn,cls=''){const b=add('button',text,cls,parent);b.type='button';b.onclick=fn;return b}
   function inputField(parent,label,value,max=2000,type='text'){const wrap=add('label',label,'profileEditorField',parent),input=add('input','','',wrap);input.type=type;input.maxLength=max;input.value=value||'';input.setAttribute('aria-label',label);return input}
   const fieldStates={};
   function urlEditor(parent,prop,label,actions){
     const wrap=add('div','','profileUrlBox',parent),input=inputField(wrap,label,draft[prop],2000,'url'),msg=add('small','','profileInputMessage',wrap);input.placeholder='https://…';let timer;
     fieldStates[prop]={input,msg,valid:true};
     function check(){
       const value=input.value.trim(),state=fieldStates[prop];state.valid=true;msg.textContent='';
       if(value===originalAppearance[prop]){draft[prop]=originalAppearance[prop];updatePreview();return}
       let u;try{u=value?new URL(value):null}catch{state.valid=false}
       if(value&&(!u||u.protocol!=='https:'||u.username||u.password)){state.valid=false;msg.textContent='Use a direct HTTPS image URL.';return}
       draft[prop]=value;updatePreview();
       if(value){state.valid=false;msg.textContent='Checking image…';const img=new Image();img.referrerPolicy='no-referrer';
         img.onload=()=>{if(input.value.trim()===value){state.valid=true;msg.textContent='Image ready.'}};
         img.onerror=()=>{if(input.value.trim()===value){state.valid=false;msg.textContent='Image unavailable. Check or reset the link.'}};img.src=value}
     }
     input.oninput=()=>{clearTimeout(timer);fieldStates[prop].valid=false;msg.textContent='Checking…';timer=setTimeout(check,250)};
     button(actions,'Change image',()=>{wrap.hidden=false;input.focus()});button(actions,'Reset',()=>{clearTimeout(timer);input.value='';check()});
     wrap.hidden=true;
     return input
   }
   function sliderValue(key){const v=nextPresentation[key],mobile=matchMedia('(max-width:759px)').matches;return key==='avatarSize'&&mobile?Math.round(v*.74)+' px (desktop '+v+')':key==='bannerHeight'&&mobile?Math.round(v*.62)+' px target (desktop '+v+')':v+(/Size|Height|blur|radius/.test(key)?' px':'%')}
   function slider(parent,label,key,min,max,step){const row=add('label','','profileSlider',parent),name=add('span',label,'',row),out=add('output',sliderValue(key),'',row),input=add('input','','',row);input.type='range';input.min=min;input.max=max;input.step=step;input.value=nextPresentation[key];input.setAttribute('aria-label',label);input.oninput=()=>{nextPresentation[key]=+input.value;out.textContent=sliderValue(key);updatePreview()};return input}
   urlEditor(photo,'avatar','Avatar image URL',avatarActions);
   button(avatarActions,'Decoration ›',()=>{photo.hidden=true;decorationPage.hidden=false;options();});
   for(const args of [['Avatar size','avatarSize',72,160,2],['Image zoom','avatarZoom',100,220,5],['Horizontal position','avatarX',0,100,1],['Vertical position','avatarY',0,100,1]])slider(photo,...args);
   add('small','Avatar size and crop stay on this device.','profileDeviceNotice',photo);
   button(decorationPage,'‹ Back to avatar',()=>{decorationPage.hidden=true;photo.hidden=false},'profileTextAction');
   const current=add('p','','profileCurrentDecoration',decorationPage),search=inputField(decorationPage,'Search decorations','','80','search'),group=add('select','','',decorationPage);
   group.setAttribute('aria-label','Decoration category');group.add(new Option('All existing collections','all'));for(const [g,items] of Object.entries(collections))group.add(new Option(g+' · '+Object.keys(items).length,g));
   group.value=Object.keys(collections).find(k=>Object.hasOwn(collections[k],draft.frame))||'all';
   const list=add('div','','frames',decorationPage),pager=add('div','','profilePickerPager',decorationPage);let pageNo=0;button(decorationPage,'Retry visible previews',()=>{options();if(previewPortrait)decorate(previewPortrait,draft.frame)},'profileTextAction');
   function options(){
     current.textContent='Selected: '+(draft.frame||'None')+' · '+Object.keys(decorations).length+' existing decorations'+(draft.frame&&draft.frame!=='None'&&!Object.hasOwn(decorations,draft.frame)?' · saved historical decoration not in this catalogue; retained':'');
     list.replaceChildren();pager.replaceChildren();const q=search.value.trim().toLowerCase(),matches=Object.keys(q||group.value==='all'?decorations:collections[group.value]||{}).filter(x=>x.toLowerCase().includes(q)),pages=Math.max(1,Math.ceil(matches.length/24));pageNo=Math.min(pageNo,pages-1);
     if(pages>1){const prev=button(pager,'Previous',()=>{pageNo--;options()});prev.disabled=pageNo===0;add('span',(pageNo+1)+' / '+pages,'',pager);const next=button(pager,'Next',()=>{pageNo++;options()});next.disabled=pageNo===pages-1}
     for(const frame of [...(!q||'none'.includes(q)?['None']:[]),...matches.slice(pageNo*24,pageNo*24+24)]){
       const b=button(list,'',()=>{if(b.disabled)return;draft.frame=frame;current.textContent='Selected: '+frame+' · '+Object.keys(decorations).length+' existing decorations';for(const item of list.children)item.setAttribute('aria-pressed',String(item===b));updatePreview()});
       avatar(b,{...draft,frame,profilePresentation:defaultPresentation});add('span',frame,'',b);b.setAttribute('aria-pressed',String(frame===(draft.frame||'None')));
     }
     if(!matches.length&&q!=='none')add('small','No matches','',list)
   }
   search.oninput=()=>{pageNo=0;options()};group.onchange=()=>{pageNo=0;search.value='';options()};
   add('small','Existing decorations load from their established sources. Unavailable artwork cannot be newly selected; your saved selection is retained.','profileDeviceNotice',decorationPage);
   const bannerActions=add('div','','profileEditorActions',bannerPage);urlEditor(bannerPage,'banner','Header banner URL',bannerActions);
   for(const args of [['Banner height','bannerHeight',120,360,5],['Image zoom','bannerZoom',100,200,5],['Horizontal position','bannerX',0,100,1],['Vertical position','bannerY',0,100,1]])slider(bannerPage,...args);
   add('small','Height is a target and can expand to fit your identity. Size and crop stay on this device.','profileDeviceNotice',bannerPage);
   const backgroundPage=sections.Background.page,backgroundActions=add('div','','profileEditorActions',backgroundPage);urlEditor(backgroundPage,'background','Profile background URL',backgroundActions);
   add('small','Independent of your header banner. Reset restores the Completionist background. This image is public when signed in.','profileDeviceNotice',backgroundPage);
   const statusMain=add('div','','',statusPage),countryPage=add('div','','',statusPage),titlePage=add('div','','',statusPage);countryPage.hidden=titlePage.hidden=true;
   let displayName=null,statusInput=null,bioInput=null;
   const initialFields={};
   if(m){
     displayName=inputField(statusMain,'Public display name',m.name,32);statusInput=inputField(statusMain,'Status',m.status,80);
     initialFields.name=displayName.value;initialFields.status=statusInput.value;displayName.oninput=statusInput.oninput=updatePreview;
     const row=add('div','','profileEditorActions',statusMain);button(row,'Country ›',()=>{statusMain.hidden=true;countryPage.hidden=false;drawCountries()});button(row,'Title ›',()=>{statusMain.hidden=true;titlePage.hidden=false;drawTitles()});
     UC.profileEmojiPicker(statusMain,statusInput);
     bioInput=UC.richEditor(bioPage,'Public bio',m.bio||'',2000,{modeChooser:true});
     add('small','Your bio and selected images are public. Formatting changes are saved only with Save.','profileDeviceNotice',bioPage);
   }else{
     add('small','Sign in to edit your public name, status, bio and awarded titles.','',statusMain);button(statusMain,'Country ›',()=>{statusMain.hidden=true;countryPage.hidden=false;drawCountries()});add('small','Sign in to edit your public bio.','',bioPage)
   }
   button(countryPage,'‹ Back to status',()=>{countryPage.hidden=true;statusMain.hidden=false},'profileTextAction');const qCountry=inputField(countryPage,'Search country or region','','80','search'),countryList=add('div','','profilePickerList',countryPage);
   function drawCountries(){countryList.replaceChildren();const q=qCountry.value.toLowerCase().trim();for(const opt of Array.from(country().options).filter(o=>o.text.toLowerCase().includes(q)||o.value.toLowerCase().includes(q))){const b=button(countryList,opt.text,()=>{draft.region=opt.value;drawCountries();updatePreview()});b.setAttribute('aria-pressed',String((draft.region||'')===opt.value))}}
   qCountry.oninput=drawCountries;
   button(titlePage,'‹ Back to status',()=>{titlePage.hidden=true;statusMain.hidden=false},'profileTextAction');const qTitle=inputField(titlePage,'Search awarded titles','','80','search'),titleList=add('div','','profilePickerList',titlePage);
   function drawTitles(){titleList.replaceChildren();const q=qTitle.value.toLowerCase().trim();if('default title'.includes(q)){const b=button(titleList,'Default title',()=>{selectedTitle=null;drawTitles();updatePreview()});b.setAttribute('aria-pressed',String(selectedTitle===null))}for(const t of (UC.self?.titles||[]).filter(t=>String(t.name).toLowerCase().includes(q))){const b=button(titleList,'',()=>{selectedTitle=t.id;drawTitles();updatePreview()});const visual=add('span','','',b);UC.titleBadge(visual,t);b.setAttribute('aria-pressed',String(selectedTitle===t.id))}add('small','Achievement titles remain in the title picker on your profile header.','',titleList)}
   qTitle.oninput=drawTitles;
   function drawPins(){pinPage.replaceChildren();if(!m){add('small','Sign in to pin a post.','',pinPage);return}add('small','Choose any existing post to pin or unpin. Changes apply only on Save; Cancel discards them. Create new content in Activity.','',pinPage);
     for(const post of UC.self?.profile?.posts||[]){const item=add('div','','profilePinRow',pinPage),desired=pinChanges.has(post.id)?pinChanges.get(post.id):!!post.pinned;UC.postText(item,post.body);add('small',desired!==!!post.pinned?(desired?'Will pin on Save':'Will unpin on Save'):(post.pinned?'Currently pinned':'Not pinned'),'',item);button(item,desired?'Unpin on Save':'Pin on Save',()=>{const next=!desired;if(next===!!post.pinned)pinChanges.delete(post.id);else pinChanges.set(post.id,next);drawPins()})}
     button(pinPage,'Open Activity to create a post',()=>{if(confirm('Leave the editor? Unsaved edits are discarded.')){panel.close();tab=3;render();scroll.scrollTop=0}})
   }
   const choices=[['White','#FFFFFF'],['Gold','#F1C778'],['Rose','#F49AB4'],['Coral','#F18D88'],['Violet','#B5A2F5'],['Blue','#8AB7FB'],['Cyan','#75D4E5'],['Mint','#8CD7B1']];
   add('h3','Profile accent','',colourPage);const swatches=add('div','','profileAccentChoices',colourPage);
   const hex=inputField(colourPage,'Custom hex',nextPresentation.accent,7),native=add('input','','',colourPage);native.type='color';native.setAttribute('aria-label','Choose custom colour');native.value=nextPresentation.accent.toLowerCase();
   function accent(value){if(!/^#[0-9a-f]{6}$/i.test(value))return;nextPresentation.accent=value.toUpperCase();hex.value=nextPresentation.accent;native.value=value.toLowerCase();for(const el of swatches.children)el.setAttribute('aria-pressed',String(el.dataset.colour===nextPresentation.accent));updatePreview()}
   for(const [name,value] of choices){const b=button(swatches,name,()=>accent(value));b.dataset.colour=value;b.style.setProperty('--swatch',value);b.setAttribute('aria-pressed',String(nextPresentation.accent===value))}
   hex.onchange=()=>accent(hex.value.trim());native.oninput=()=>accent(native.value);button(colourPage,'Reset to white',()=>accent('#FFFFFF'),'profileTextAction');add('small','Colour is device-only until public appearance storage supports it.','profileDeviceNotice',colourPage);
   const themeHeading=add('h3','Theme','',colourPage);
   const surface=add('input','','',add('label','Base colour','profileEditorField',colourPage));surface.type='color';surface.value=nextPresentation.surface.toLowerCase();surface.setAttribute('aria-label','Profile base colour');surface.oninput=()=>{nextPresentation.surface=surface.value;updatePreview()};
   slider(colourPage,'Container opacity','opacity',50,100,5);slider(colourPage,'Wallpaper blur','blur',0,20,1);slider(colourPage,'Corner radius','radius',0,24,2);
   const nameStyle=add('select','','',add('label','Name style','profileEditorField',colourPage));nameStyle.setAttribute('aria-label','Name style');for(const style of ['Default','Condensed','Editorial','Soft gradient'])nameStyle.add(new Option(style,style));nameStyle.value=nextPresentation.nameStyle;nameStyle.onchange=()=>{nextPresentation.nameStyle=nameStyle.value;updatePreview()};
   const musicPage=sections.Music.page;
   const track=inputField(musicPage,'Track',nextMusic.track||'',120),artist=inputField(musicPage,'Artist',nextMusic.artist||'',120),musicLink=inputField(musicPage,'Track link (HTTPS)',nextMusic.link||'',2000,'url'),coverLink=inputField(musicPage,'Artwork link (HTTPS)',nextMusic.cover||'',2000,'url');
   const placement=add('select','','',add('label','Placement','profileEditorField',musicPage));placement.setAttribute('aria-label','Music placement');for(const [v,t] of [['off','Hidden'],['bio','Inside biography'],['standalone','Above biography and showcase']])placement.add(new Option(t,v));placement.value=nextMusic.placement||'off';
   add('small','Optional pinned track, not live listening data. Opens the linked music service; no autoplay. Saved on this device.','profileDeviceNotice',musicPage);
   const actions=add('div','','profileEditorFooter',panel);add('small','Existing public fields save to your account. Theme, crop, name style and music stay on this device.','',actions);
   button(actions,'Cancel',()=>panel.close());const submit=button(actions,'Save',async()=>{
     if(Object.values(fieldStates).some(f=>!f.valid)){alert('Check the image links before saving.');return}
     if(m&&UC.uid!==uid){alert('Account changed. Reopen the editor.');panel.close();return}
     const appearance={};for(const k of Object.keys(originalAppearance)){const value=draft[k]||(k==='frame'?'None':'');if(value!==originalAppearance[k])appearance[k]=value}
     const changes={};if(Object.keys(appearance).length)changes.appearance=appearance;
     if(m){for(const [key,input] of [['name',displayName],['status',statusInput]])if(input&&input.value!==initialFields[key])changes[key]=input.value;if(bioInput?.changed()){try{changes.bio=bioInput.value()}catch(e){alert(e.message);return}}if(selectedTitle!==titleId)changes.titleId=selectedTitle}
     if([musicLink.value,coverLink.value].some(v=>v.trim()&&!backgroundURL(v.trim()))){alert('Music and artwork links must use HTTPS.');return}
     Object.assign(nextMusic,{track:track.value.trim(),artist:artist.value.trim(),link:musicLink.value.trim(),cover:coverLink.value.trim(),placement:placement.value});
     submit.disabled=true;
     try{
       if(m&&Object.keys(changes).length)await UC.saveProfile(changes,uid);
       if(m)for(const [id,desired] of pinChanges){
         if(UC.uid!==uid)throw Error('Account changed. Please reopen.');
         const post=UC.self?.profile?.posts?.find(p=>p.id===id);
         if(!post)throw Error('A selected post is no longer available.');
         if(!!post.pinned!==desired)await UC.togglePostPin(id,uid);
       }
       prefs={...prefs,...(!m?appearance:{}),profilePresentation:nextPresentation,profileMusic:nextMusic};
       if(m)Object.assign(prefs,UC.self?.profile?.appearance||{});
       country().value=prefs.region||'';
       try{localStorage.setItem(key,JSON.stringify(prefs))}catch{alert('Device-specific profile settings will last for this session only.')}
       panel.close();render();
     }catch(e){alert(e.message);if(section==='Pinned')drawPins()}finally{submit.disabled=false}
   });
   panel.addEventListener('close',()=>{panel.classList.remove('profileEditorPanel');list.replaceChildren()}, {once:true});
   updatePreview();
 };

 function showcases(data,parent=body,compact=false){
   const earned=[...ucAllCategories.flatMap(d=>trees[d.id].filter(n=>n.kind!=='final'&&viewedProgress(d.id,n,data).complete).map(node=>({node,d,id:d.id+'/'+node.id}))),...ucArchiveCategories.flatMap(d=>ucLegacyTrees[d.id].filter(n=>viewedProgress(d.id,n,data).complete).map(node=>({node,d,id:d.id+'/'+node.id})))];
   const slots=Array.from({length:6},(_,i)=>earned.find(x=>x.id===viewedPrefs().slots?.[i]));
   if(compact){const head=add('div','','profileSectionHead',parent);add('h3','Showcase','',head);const view=add('button','View all','profileTextAction',head);view.onclick=()=>{tab=1;completionTab=1;render();scroll.scrollTop=0}}
   else{add('h3','Hall of Fame  /  '+earned.length+' earned','',parent);if(!visitor)add('small','Choose up to six completed achievements to display.','',parent)}
   const shelf=add('div','','shelf'+(compact?' profileShowcaseSlots':''),parent);
   function tile(parent,item){
     const b=add('button','','',parent);b.type='button';b.setAttribute('aria-label',item?item.node.name:'Add trophy');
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
     if(compact&&visitor&&!item)return;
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
   if(compact&&visitor&&!slots.some(Boolean))add('small','No achievements showcased yet.','profileEmpty',parent);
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
   summary.querySelector('.xp')?.remove();
   grid([['Tier',power+' - '+scale[power]],['Streak',duration(a.run)],['Global rank',(visitor?visitor.rank:UC.self?.rank)?'#'+(visitor?visitor.rank:UC.self.rank):'Unranked']],identity);
   const rank=summary.querySelector('.pGrid')?.lastElementChild;
   if(rank){rank.onclick=UC.directory;rank.tabIndex=0;rank.setAttribute('role','button');rank.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();UC.directory()}};rank.title='Browse members and verified achievements'}
   summary.firstChild.title=earned+' / '+total+' achievement stages. Every 10% advances one tier.';
   const xp=add('div','','xp',summary);tabRoot.before(xp);xp.hidden=tab===0;
   const pct=100*earned/total;
   add('span','Ultimate Completion','',xp);
   add('strong',pct.toFixed(2)+'%','',xp);
   const track=add('div','','track',xp);
   track.title=summary.firstChild.title;track.setAttribute('role','progressbar');track.setAttribute('aria-label','Ultimate Completion');track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax','100');track.setAttribute('aria-valuenow',pct.toFixed(2));
   add('div','','',track).style.width=pct+'%';
 }
 function domainRadar(data,parent=body){
   const domains=categories.map(({id,name})=>({id,name,...viewedSummary(id,data)}));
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
   radar.append(svg);return radar;
 }
 function overview(data){
   const domains=categories.map(({id,name})=>({id,name,...viewedSummary(id,data)}));
   const a=activity(data,'Dailies');
   domainRadar(data);
   const allowed=!visitor&&!!(window.ucAchievementAccess?.()??window.ucFounderAccess?.()),go=id=>{if(allowed)openChart(id)};
   const domainList=add('div','','domainList');
   add('h3','Achievements by domain','',domainList);
   for(const x of domains){
     const b=add('button','','domain',domainList);
     b.insertAdjacentHTML('beforeend',ucAchievementSprites.navigation(x.id,null,()=>pixelIcon(categories.find(d=>d.id===x.id)?.symbol||'star','#bbbbbb')));
     add('span',x.name,'',b);
     add('span',x.n+'/'+x.total,'domainCount',b);
     add('b','','',add('i','','',b)).style.width=x.ratio*100+'%';
     b.setAttribute('aria-disabled',String(!allowed));b.onclick=()=>go(x.id);if(!allowed)b.tabIndex=-1;
   }
   const year=add('div','','year');
   add('h3','Dailies / Past year','',year);
   heatmap(a,year);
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
 function records(data){
   const groups=['General','Performance','Minigames','Lifetime'];
   const ids=[[ ],Array.from({length:25},(_,i)=>i),[25,26,27,28,29],[30,31,32,33,34,35,36]];
   const nav=add('div','','statNav');
   groups.forEach((g,i)=>{const b=add('button',g,'',nav);b.setAttribute('aria-pressed',i===statGroup);b.onclick=()=>{statGroup=i;selectedMetric=ids[i][0]??0;render()}});
   const a=activity(data,'Dailies');
   if(statGroup===0){
     const domains=categories.map(d=>viewedSummary(d.id,data));
     grid([['Achievements unlocked',String(domains.reduce((n,d)=>n+d.finished,viewedSummary('convergence',data).finished))],['Daily quests completed',String([...a.days.values()].reduce((n,r)=>n+r[0],0))],['Perfect days',String(a.perfect)],['Longest streak',duration(a.best)],['Domains mastered',domains.filter(d=>d.ratio===1).length+'/'+domains.length]]);
     return;
   }
   const layout=add('div','','statLayout'),side=add('div','','statSide',layout),detail=add('div','','statDetail',layout);
   const bestFor=i=>results(data,i).reduce((b,r)=>!b||better(i,r.value,b.value)?r:b,null);
   if(!ids[statGroup].includes(selectedMetric))selectedMetric=ids[statGroup][0];
   for(const i of ids[statGroup]){
     const b=add('button',metrics[i][0],'',side),best=bestFor(i);
     add('small',best?format(i,best.value):'—','',b);
     b.setAttribute('aria-pressed',i===selectedMetric);b.onclick=()=>{selectedMetric=i;render()};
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
 const results=(data,i)=>Object.values(data.records||{}).filter(r=>r.metric===i).sort((a,b)=>a.date.localeCompare(b.date));
 const better=(i,n,previous)=>metrics[i][2]?n<previous:n>previous;
 function format(i,v){
   if(i!==2&&i!==6)return v+' '+metrics[i][1];
   const seconds=Math.round(v);
   return [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].slice(seconds>=3600?0:1).map((n,j)=>j?String(n).padStart(2,'0'):n).join(':');
 }
 function historyEvents(data){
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
   return events.sort((a,b)=>b[0].localeCompare(a[0]));
 }
 function eventCard(parent,[day,title,label,symbol,item]){const row=add('div','','event',parent);emblem(row,symbol,item);add('small',label+' · '+day,'',add('div',title,'',row));return row}
 function historyView(data){const events=historyEvents(data);add('h3','Journey history');if(!events.length)add('small','No journey history yet.');for(const e of events)eventCard(body,e)}
 // New profile collections are deliberately device/account-scoped. No public backend
 // schema or privacy boundary is changed in this review.
 const listStatuses=['Planned','In progress','Completed','Dropped'];
 function collection(){const source=visitor?visitor.progress?.presentation?.lists:prefs.profileLists;return Array.isArray(source)?source.filter(x=>x&&typeof x.name==='string'&&typeof x.id==='string'):[]}
 function storeCollection(rows,log){prefs={...prefs,profileLists:rows,profileListLog:log?[{...log,date:new Date().toISOString()},...(prefs.profileListLog||[])].slice(0,200):prefs.profileListLog||[]};try{localStorage.setItem(key,JSON.stringify(prefs))}catch{alert('Could not save this device’s lists.')}render()}
 function listEditor(existing){if(visitor)return;openPanel(existing?'Edit list entry':'Add list entry');const form=add('form','','profileListForm',panel);function field(label,value,max,type='text'){const input=add('input','','',add('label',label,'',form));input.type=type;input.maxLength=max;input.value=value||'';return input}
   const name=field('Title',existing?.name,120),category=field('Category',existing?.category||'Anime',48),art=field('Cover image (HTTPS, optional)',existing?.cover,2000,'url'),link=field('Link (HTTPS, optional)',existing?.link,2000,'url'),status=add('select','','',add('label','Status','',form));status.setAttribute('aria-label','Status');for(const v of listStatuses)status.add(new Option(v,v));status.value=existing?.status||'Planned';
   const fav=add('input','','',add('label','Favourite','profileFavouriteCheck',form));fav.type='checkbox';fav.setAttribute('aria-label','Favourite');fav.checked=!!existing?.favorite;name.required=category.required=true;const saveButton=add('button','Save entry','',form);saveButton.type='submit';const cancel=add('button','Cancel','',form);cancel.type='button';cancel.onclick=()=>panel.close();form.onsubmit=e=>{e.preventDefault();if(!name.value.trim()||!category.value.trim())return;if([art.value,link.value].some(v=>v.trim()&&!backgroundURL(v.trim()))){alert('Use HTTPS links.');return}const item={id:existing?.id||crypto.randomUUID(),name:name.value.trim(),category:category.value.trim(),cover:art.value.trim(),link:link.value.trim(),status:status.value,favorite:fav.checked};panel.close();storeCollection([...collection().filter(x=>x.id!==item.id),item],{name:item.name,category:item.category,status:item.status})};}
 function listTile(parent,item){const tile=add('div','','profileListTile',parent);const cover=add('div','','profileListCover',tile);if(backgroundURL(item.cover))picture(cover,'',item.cover);else add('span',item.name.slice(0,1).toUpperCase(),'profileListInitial',cover);const title=add('div',item.name,'profileListTitle',tile);title.title=item.name;if(!visitor){const edit=add('button','Edit','profileTextAction',tile);edit.onclick=()=>listEditor(item)}else if(backgroundURL(item.link)){const a=add('a','Open','profileTextAction',tile);a.href=item.link;a.target='_blank';a.rel='noopener noreferrer'}return tile}
 function favourites(parent){const holder=add('div','','profileFavourites',parent),head=add('div','','profileSectionHead',holder);add('h3','Favourites','',head);if(!visitor){const view=add('button','Manage favourites','profileTextAction',head);view.onclick=()=>{tab=2;render();scroll.scrollTop=0}}
   const rows=collection().filter(x=>x.favorite),groups=[...new Set(rows.map(x=>x.category))];if(!groups.length){add('small',visitor?'No favourites yet.':'Mark list entries as favourites to display them here.','profileEmpty',holder);return}for(const category of groups){add('h4',category,'',holder);const rail=add('div','','profileFavouriteRail',holder);for(const item of rows.filter(x=>x.category===category))listTile(rail,item)}}
 function listsView(){const head=add('div','','profileSectionHead');add('h3','Lists','',head);if(!visitor){const create=add('button','Add entry','profileTextAction',head);create.onclick=()=>listEditor();add('small','Lists are saved on this device.','profileDeviceNotice')}
   const rows=collection();if(!rows.length){add('small','No list entries yet.','profileEmpty');return}const filter=add('input','','profileListSearch');filter.type='search';filter.placeholder='Filter your entries';filter.setAttribute('aria-label','Filter lists');const entries=add('div','','profileListEntries');function draw(){entries.replaceChildren();for(const item of rows.filter(x=>(x.name+' '+x.category+' '+x.status).toLowerCase().includes(filter.value.toLowerCase()))){const tile=listTile(entries,item);add('small',item.category+' · '+item.status+(item.favorite?' · Favourite':''),'',tile);if(!visitor){const remove=add('button','Remove','profileTextAction',tile);remove.onclick=()=>{if(confirm('Remove '+item.name+' from your lists?'))storeCollection(rows.filter(x=>x.id!==item.id))}}}}filter.oninput=draw;draw()}
 function music(parent,placement){const m=viewedPrefs().profileMusic;if(!m?.track||m.placement!==placement)return;const card=add('div','','profileMusic',parent);if(backgroundURL(m.cover))picture(card,'profileMusicCover',m.cover);const text=add('div','','profileMusicText',card);add('small','Profile track','',text);add('strong',m.track,'',text);if(m.artist)add('small',m.artist,'',text);if(backgroundURL(m.link)){const a=add('a','Listen ↗','',card);a.href=m.link;a.target='_blank';a.rel='noopener noreferrer'}}
 function mainProfile(data){
   const m=visitor||UC.self?.profile;
   music(body,'standalone');
   const layout=add('div','','profileMainCanvas'),bio=add('aside','','profileBio',layout),side=add('div','','profileProgressSide',layout);
   bio.setAttribute('aria-label','Biography');if(m?.bio)window.ucAFM.render(bio,m.bio,{emojiText:UC.profileEmojiText});else add('small',visitor?'No bio yet.':m?'Add a bio in Edit profile.':'Sign in to customise your profile.','profileEmpty',bio);
   music(bio,'bio');const meta=add('div','','profileBioMeta',bio);meta.append(locationLabel);if(!details.hidden)meta.append(details);
   const showcase=add('div','','profileShowcase',side);showcases(data,showcase,true);
   const progress=add('div','','profileMainProgress',side);domainRadar(data,progress);
   const info=add('div','','profileCompletionReadout',progress),domains=categories.map(d=>viewedSummary(d.id,data)),core=viewedSummary('convergence',data),total=domains.reduce((s,x)=>s+x.total,core.total),earned=domains.reduce((s,x)=>s+x.n,core.n),pct=total?earned/total*100:0;
   add('small','Ultimate completion','',info);add('strong',pct.toFixed(2)+'%','',info);const track=add('div','','profileMiniTrack',info);add('span','','',track).style.width=pct+'%';add('small',domains.reduce((s,x)=>s+x.finished,core.finished)+' achievements unlocked','',info);
   const view=add('button','View statistics →','profileTextAction',info);view.onclick=()=>{tab=1;completionTab=2;render();scroll.scrollTop=0};
   const year=add('div','','year profileMainHeat',body);add('h3','Dailies / Past year','',year);heatmap(activity(data,'Dailies'),year);favourites(body);
 }
 function activityView(data){const m=visitor||UC.self?.profile,host=add('div','','profileActivityHost');if(visitor)UC.publicPosts(host,{...visitor,posts:visitor.posts||[]});else UC.mine(host);
   const cards=[...host.querySelectorAll('article.ucCard')],posts=m?.posts||[],rows=cards.map((card,i)=>({node:card,date:posts[i]?.created||'',kind:'Status'}));const timeline=add('div','','profileTimeline',host);const head=add('div','','profileSectionHead',timeline);add('h3','Activity','',head);
   const filter=add('select','','',head);filter.setAttribute('aria-label','Activity filter');for(const name of ['All','Status','Achievement','Record','List','Dailies'])filter.add(new Option(name,name));const entries=add('div','','profileTimelineEntries',timeline);
   const events=historyEvents(data);for(const e of events){const kind=e[2].startsWith('Achievement')?'Achievement':e[2]==='Dailies'?'Dailies':'Record';rows.push({node:eventCard(document.createDocumentFragment(),e),date:e[0],kind})}
   if(!visitor)for(const e of prefs.profileListLog||[]){const node=eventCard(document.createDocumentFragment(),[e.date.slice(0,10),e.name,e.category+' · '+e.status,'star']);rows.push({node,date:e.date,kind:'List'})}
   rows.sort((a,b)=>String(b.date).localeCompare(String(a.date)));function draw(){entries.replaceChildren();for(const row of rows.filter(r=>filter.value==='All'||r.kind===filter.value))entries.append(row.node);if(!entries.children.length)add('small','No matching activity.','profileEmpty',entries)}filter.onchange=draw;draw();
 }
 window.showMemberProfile=m=>{visitor=m.id===UC.uid?null:m;tab=0;completionTab=0;statGroup=0;openProfile();render();scroll.scrollTop=0};
 function render(){
   root.classList.toggle('public-view',!!visitor);
   root.classList.toggle('profileMain',tab===0);root.classList.toggle('profileCompletionist',tab===1);root.classList.toggle('profileLists',tab===2);root.classList.toggle('profileActivity',tab===3);
   edit.textContent=visitor?'Copy Profile Link':'Edit Profile';edit.setAttribute('aria-label',edit.textContent);edit.title=edit.textContent;badge.disabled=false;badge.tabIndex=visitor?-1:0;badge.setAttribute('aria-disabled',String(!!visitor));tabs.forEach(b=>b.hidden=false);
   const data=visitor?{daily:visitor.progress?.daily||{},records:visitor.progress?.records||{}}:questStore.snapshot();
   if(!visitor)achievementProgress.reconcile(data.records);
   tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===tab));completionNav.hidden=tab!==1;completionButtons.forEach((b,i)=>b.setAttribute('aria-pressed',i===completionTab));
   scroll.classList.toggle('overview',tab===1&&completionTab===0);
   renderSummary(data);
   body.replaceChildren();
   if(tab===0)mainProfile(data);
   else if(tab===1)[overview,showcases,records,historyView][completionTab](data);
   else if(tab===2)listsView();else activityView(data);
   if(visitor&&tab===1&&completionTab===0&&visitor.verified?.length){add('h3','Verified achievements');for(const v of visitor.verified)add('div','✓ '+(ucFindAchievement(v.domain,v.item)?.name||v.item),'pLine')}
 }

 form.onsubmit=e=>{
   e.preventDefault();
   if(visitor||value.valueAsNumber<=0)return;
   questStore.addRecord({metric,value:value.valueAsNumber,date:date.value});
   dialog.close();render();
 };
 form.querySelector('[type=button]').onclick=()=>dialog.close();
 tabs.forEach((b,i)=>b.onclick=()=>{tab=i;render();scroll.scrollTop=0});
 function leaveProfile(){visitor=null;history.replaceState({},'',document.baseURI+'#profile');returnToMenu()}
 root.querySelector('#pBack').onclick=leaveProfile;
 root.onclick=e=>{if(e.target.closest('button'))playClick()};
 root.onkeydown=e=>{if(e.key==='Escape'&&!dialog.open&&!panel.open)leaveProfile()};
 window.addEventListener('popstate',()=>{dialog.close();panel.close();if(!location.hash.includes('profile'))visitor=null});
 window.memberPortrait=avatar;
 window.applyMember=s=>{
   const next='uc-profile-v1:'+(UC.uid||'guest-v2');
   if(next!==key){if(visitor?.id===UC.uid)visitor=null;panel.close();dialog.close();tab=0;completionTab=0;published=''}
   key=next;
   try{prefs=JSON.parse(localStorage.getItem(key)||(s?.role==='Founder'&&localStorage.getItem('uc-profile-v1'))||'{}')}catch{prefs={}}
   prefs={...s?.profile.progress?.presentation,...prefs,...s?.profile.appearance};if(s?.profile&&!Object.prototype.hasOwnProperty.call(s.profile.appearance||{},'background'))delete prefs.background;
   country().value=prefs.region??(s?.role==='Founder'?localStorage.getItem('uc-region')||'':'');
   render();window.refreshAccountDashboard?.();
 };
 window.refreshProfile=()=>{tabs[0].onclick();achievementCatalog.refresh()};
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

