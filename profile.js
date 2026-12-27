(()=>{
 const root=document.querySelector('#profile'),body=root.querySelector('#pContent'),scroll=root.querySelector('#pScroll');
 const tabs=[...root.querySelector('#pTabs').children],dialog=root.querySelector('dialog'),form=dialog.querySelector('form');
 const [value,date]=form.querySelectorAll('input');value.addEventListener('input',()=>value.setCustomValidity(''));dialog.addEventListener('close',()=>value.setCustomValidity(''));
 const today=()=>visitor?.progress?.today||questStore.today();
 let tab=0,metric,visitor=null;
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
   el.querySelector('.decoration')?.remove();
   if(!Object.hasOwn(decorations,frame))return;
   const overlay=add('img','','decoration',el);
   overlay.alt='';overlay.referrerPolicy='no-referrer';overlay.decoding='async';
   const button=el.closest('.frames button');
   if(button)overlay.loading='lazy';
   overlay.onerror=()=>{
     if(!overlay.isConnected)return;
     overlay.remove();
     if(button){button.disabled=true;add('small','Unavailable','',button)}
     else if(el.closest('.preview'))add('small','Decoration unavailable','warning',el.parentElement);
   };
   overlay.src=decorations[frame].startsWith('https://')?decorations[frame]:'https://discord-decoration.art/decorations/'+decorations[frame];
 }
 function emblem(parent,symbol){
   parent.insertAdjacentHTML('afterbegin',pixelIcon(symbol,'#ffda78'));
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
 function avatar(parent,settings){
   const el=add('span','','portrait',parent);
   picture(el,'face',settings.avatar,settings.founder?original:neutral);
   decorate(el,settings.frame);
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
   openPanel('Equip title');
   for(const t of UC.self?.titles||[]){
     const b=add('button',t.name,'',panel);const detail=UC.titleBadge(b,t);
     add('small',detail||'Awarded by Founder','',b);
     b.onclick=async()=>{try{await UC.equip(t.id);panel.close()}catch(e){alert(e.message)}};
   }
   for(const [label,available,hint] of titles()){
     const b=add('button',label,'',panel);
     const draftAward=!window.ucAchievementRelease.flags.cataloguePublish&&!historicalTitle(label);
     emblem(b,titleIcon(label));b.disabled=!available||draftAward;b.setAttribute('aria-pressed',badge.textContent===label);
     add('small',draftAward?'Awaiting catalogue release':hint,'',b);b.onclick=async()=>{try{if(UC.self)await UC.equip(null);save({title:label})}catch(e){alert(e.message)}};
   }
   closeButton();
 }
 const summary=add('div','','profileSummary',scroll);
 scroll.insertBefore(summary,body);summary.append(identity);summary.after(root.querySelector('#pTabs'));
 const banner=add('div','','sky',identity);
 const edit=add('button','Edit Profile','',banner);
 const info=identity.querySelector('div');
 info.replaceChildren();
 const playerName=add('span','Guest','founder-name',info);
 playerName.style.cssText='display:inline-flex;align-items:center;gap:.22em;line-height:1.15';
 const locationLabel=add('small','','',info),playerIdLabel=add('small','','',info),badge=add('button','','',info);playerIdLabel.id='profilePlayerId';playerIdLabel.hidden=true;
 badge.id='titleBadge';badge.title='Equip title';badge.onclick=showTitles;
 face.remove();identity.prepend(banner);
 window.dashboardIdentity=()=>({avatar:prefs.avatar||(questStore.founder?original:neutral),fallback:questStore.founder?original:neutral,title:titles().find(([name,ok])=>ok&&name===prefs.title)?.[0]||'Ultimate Completionist'});
 function refreshHeader(data){
   const settings=viewedPrefs(),m=visitor||UC.self?.profile;
   banner.querySelector('img')?.remove();
   picture(banner,'',settings.banner);
   identity.querySelector('.portrait')?.remove();
   info.before(avatar(identity,{...settings,founder:visitor?m.founder:questStore.founder}));
   const code=visitor?(settings.region||''):country().value;
   const flag=code?String.fromCodePoint(...[...code].map(c=>127397+c.charCodeAt(0))):'🌐';
   locationLabel.textContent=flag+' '+(visitor?(Array.from(country().options).find(o=>o.value===code)?.text||'International'):(country().selectedOptions[0]?.text||'International'));
   const publicTitle=visitor&&(historicalTitle(settings.title,data,visitor.progress?.entries||{})||(window.ucAchievementRelease.flags.cataloguePublish&&(categories.some(d=>settings.title===d.name+' Master'&&viewedSummary(d.id,data).ratio===1)||settings.title==='The One Who Remained Human'&&ucAllCategories.every(d=>viewedSummary(d.id,data).ratio===1))));
   badge.textContent=visitor?(publicTitle?settings.title:'Ultimate Completionist'):(titles().find(([name,ok])=>ok&&name===prefs.title)?.[0]||'Ultimate Completionist');
   UC.name(playerName,m);playerName.classList.remove('ucNamecard-stone','ucNamecard-obsidian','ucNamecard-gold','ucNamecard-frost');if(['stone','obsidian','gold','frost'].includes(settings.namecard))playerName.classList.add('ucNamecard-'+settings.namecard);const id=UC.playerID(m);playerIdLabel.hidden=!id;playerIdLabel.textContent=id?'Player ID · '+id:'';
   badge.style.color=m?.title?.color||'';
   if(m?.title)badge.textContent=m.title.name;
   badge.title=visitor?'Equipped title':'Equip title';
   badge.classList.remove('ucAwardTitle');badge.style.removeProperty('--award-color');if(m?.title)UC.titleBadge(badge,m.title);else emblem(badge,titleIcon(badge.textContent));
   identity.querySelector('.ucAvatarStatus')?.remove();UC.statusBubble(identity,m?.status);
   summary.querySelector('.ucIntro')?.remove();
   if(m?.bio){
    const block=add('div','','ucIntro',summary);
    if(m.bio){const more=add('details','','',block);add('summary','About me','',more);UC.formatted(more,m.bio)}
   }
 }
 edit.onclick=()=>{if(visitor){const link=new URL(UC.playerID(visitor),document.baseURI).href;navigator.clipboard.writeText(link).catch(()=>prompt('Profile link',link));return}
   openPanel('Edit Profile');
   const draft={...prefs,founder:questStore.founder},preview=add('div','','sky preview',panel);
   const publish=UC.edit(panel,draft);
   UC.privacyControl?.(panel);
   let portrait=avatar(preview,draft);
   const fields=[];
   for(const [prop,label] of [['banner','Header banner (1500 x 500)'],['avatar','Avatar']]){
     const wrap=add('label',label,'',panel),row=add('div','','urlRow',wrap);
     const input=add('input','','',row);input.type='url';input.placeholder='https://…';input.value=draft[prop]||'';
     const msg=add('small','','',wrap);
     fields.push(input);
     let timer;
     function refresh(){
       const src=input.value.trim();
       if(src&&!/^https:\/\//i.test(src)){msg.textContent='Use a direct HTTPS image link.';return}
       draft[prop]=src;
       if(prop==='banner')preview.querySelector(':scope > img')?.remove();
       else portrait.querySelector('.face')?.remove();
       const img=picture(prop==='banner'?preview:portrait,prop==='avatar'?'face':'',src,prop==='avatar'?original:'');
       msg.textContent='';
       if(src){
         msg.textContent='Loading preview…';
         const fail=img.onerror;
         img.onerror=()=>{if(img.isConnected){msg.textContent='Image unavailable. Check the link or reset.';fail()}};
         img.onload=()=>{if(img.isConnected&&img.src!==original){msg.textContent='';if(prop==='avatar')options()}};
       }
     }
     input.oninput=()=>{clearTimeout(timer);msg.textContent='Checking…';timer=setTimeout(refresh,320)};
     add('button','Reset','',row).onclick=()=>{input.value='';clearTimeout(timer);refresh();if(prop==='avatar')options()};
     refresh();
   }
   const region=country().cloneNode(true);region.hidden=false;region.removeAttribute('id');region.value=country().value;
   add('label','Country or region','',panel).append(region);
   const namecard=add('select','','',add('label','Namecard','',panel));
   for(const [k,v] of [['','Default'],['stone','Chiseled stone'],['obsidian','Obsidian'],['gold','Gold leaf'],['frost','Frost']])namecard.add(new Option(v,k));
   namecard.value=draft.namecard||'';
   const sample=add('span',playerName.textContent,'ucNamecardPreview',panel);const updateNamecard=()=>{draft.namecard=namecard.value;sample.className='ucNamecardPreview'+(draft.namecard?' ucNamecard-'+draft.namecard:'')};
   namecard.onchange=updateNamecard;updateNamecard();
   const search=add('input','','',add('label','Avatar decoration','',panel));
   search.placeholder='Search decorations';search.type='search';
   const group=add('select','','',panel);
   group.setAttribute('aria-label','Decoration category');
   for(const name of Object.keys(collections))group.add(new Option(name,name));
   group.value=Object.keys(collections).find(k=>Object.hasOwn(collections[k],draft.frame))||group.value;
   if(!Object.hasOwn(decorations,draft.frame))draft.frame='None';
   const list=add('div','','frames',panel);
   let page=0;
   const pager=add('div','','actions',panel);
   function options(){
     list.replaceChildren();pager.replaceChildren();
     const q=search.value.trim().toLowerCase();
     const matches=Object.keys(q?decorations:collections[group.value]).filter(x=>x.toLowerCase().includes(q));
     const pages=Math.max(1,Math.ceil(matches.length/24));page=Math.min(page,pages-1);
     if(pages>1){const prev=add('button','Previous','',pager);prev.disabled=page===0;prev.onclick=()=>{page--;options()};add('span',(page+1)+' / '+pages,'',pager);const next=add('button','Next','',pager);next.disabled=page===pages-1;next.onclick=()=>{page++;options()}}
     for(const frame of ['None',...matches.slice(page*24,page*24+24)]){
       const b=add('button','','',list);
       avatar(b,{frame,avatar:draft.avatar});add('span',frame,'',b);
       b.setAttribute('aria-pressed',frame===draft.frame);
       b.onclick=()=>{
         preview.querySelector('.warning')?.remove();
         draft.frame=frame;decorate(portrait,frame);
         for(const item of list.children)item.setAttribute('aria-pressed',item===b);
       };
     }
     if(!matches.length)add('small','No matches','',list);
   }
   options();search.oninput=()=>{page=0;options()};group.onchange=()=>{page=0;search.value='';options()};
   panel.addEventListener('close',()=>list.replaceChildren(),{once:true});
   add('small','Decorations sourced from discord-decoration.art. Images load from their hosts. Public appearance syncs when signed in; namecards require the reviewed account service.','',panel);
   const actions=add('div','','actions',panel);
   closeButton(actions);
   add('button','Save','',actions).onclick=async e=>{
     for(const input of fields)if(input.parentNode.nextSibling.textContent||!input.checkValidity()){input.focus();return}
     const submit=e.currentTarget;submit.disabled=true;
     try{if(!await publish(region.value))return;country().value=region.value;save({...draft,region:region.value})}catch(error){alert(error.message)}finally{submit.disabled=false}
   };
 };
 function showcases(data){
   const earned=[...ucAllCategories.flatMap(d=>trees[d.id].filter(n=>n.kind!=='final'&&viewedProgress(d.id,n,data).complete).map(node=>({node,d,id:d.id+'/'+node.id}))),...ucArchiveCategories.flatMap(d=>ucLegacyTrees[d.id].filter(n=>viewedProgress(d.id,n,data).complete).map(node=>({node,d,id:d.id+'/'+node.id})))];
   const slots=Array.from({length:6},(_,i)=>earned.find(x=>x.id===viewedPrefs().slots?.[i]));
   add('h3','Hall of Fame  /  '+earned.length+' earned');
   if(!visitor)add('small','Choose up to six completed achievements to display.');
   const shelf=add('div','','shelf');
   function tile(parent,item){
     const b=add('button','','',parent);
     const stand=add('span','','stand',b);
     const seal=add('span',item||visitor?'':'+','seal',stand);
     add('span','','pillar',stand);
     if(item){
       const {node,d}=item;
       b.classList.add('earned');
       emblem(seal,artwork[node.id]||node.symbol);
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
   summary.querySelector('.xp')?.remove();
   grid([['Tier',power+' - '+scale[power]],['Current streak',visitor?.privacy&&visitor.privacy.shareDaily===false?'Private':duration(a.run)],['Global rank',(visitor?visitor.rank:UC.self?.rank)?'#'+(visitor?visitor.rank:UC.self.rank):'Unranked']],summary);
   const rank=summary.querySelector('.pGrid')?.lastElementChild;
   if(rank){rank.onclick=UC.directory;rank.tabIndex=0;rank.setAttribute('role','button');rank.onkeydown=e=>{if(e.key==='Enter')UC.directory()};rank.title='Browse members and verified achievements'}
   summary.firstChild.title=earned+' / '+total+' achievement stages. Every 10% advances one tier.';
   const xp=add('div','','xp',summary);
   const pct=100*earned/total;
   add('span','Ultimate Completion','',xp);
   add('strong',pct.toFixed(2)+'%','',xp);
   const track=add('div','','track',xp);
   track.title=summary.firstChild.title;
   add('div','','',track).style.width=pct+'%';
 }
 function overview(data){
   const domains=categories.map(({id,name})=>({id,name,...viewedSummary(id,data)}));
   const a=activity(data,'Dailies');
   const point=(i,r)=>{const a=i*2*Math.PI/domains.length;return [180+Math.sin(a)*r,113-Math.cos(a)*r]};
   const points=r=>domains.map((x,i)=>point(i,78*(r??x.ratio)).join(',')).join(' ');
   const radar=add('div','','radar');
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
   const domainList=add('div','','domainList');
   add('h3','Achievements by domain','',domainList);
   for(const x of domains){
     const b=add('button','','domain',domainList);
     b.insertAdjacentHTML('beforeend',pixelIcon(categories.find(d=>d.id===x.id)?.symbol||'star','#bbbbbb'));
     add('span',x.name,'',b);
     add('span',x.n+'/'+x.total,'domainCount',b);
     add('b','','',add('i','','',b)).style.width=x.ratio*100+'%';
     b.setAttribute('aria-disabled',String(!allowed));b.onclick=()=>go(x.id);if(!allowed)b.tabIndex=-1;
   }
   const year=add('div','','year');
   add('h3','Dailies / Past year','',year);
   if(visitor?.privacy&&visitor.privacy.shareDaily===false)add('p','Activity history is private.','profile-note',year);
   else heatmap(a,year);
   if(!visitor)add('small','Achievement stages and practice records are self-tracked unless independently verified.','profile-note',body);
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
 add('small','Brighter cells represent a greater proportion of quests completed.','heatSummary',parent);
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
     grid([['Achievements unlocked',String(domains.reduce((n,d)=>n+d.finished,viewedSummary('convergence',data).finished))],['Daily quests completed',visitor?.privacy&&visitor.privacy.shareDaily===false?'Private':String([...a.days.values()].reduce((n,r)=>n+r[0],0))],['Current streak',visitor?.privacy&&visitor.privacy.shareDaily===false?'Private':duration(a.run)],['Domains mastered',domains.filter(d=>d.ratio===1).length+'/'+domains.length]]);
     return;
   }
   if(visitor?.privacy&&visitor.privacy.shareRecords===false){add('p','Personal records are private.','profile-note');return}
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
   if(!visitor&&statGroup===2)add('small','Manual personal records; not a verified score or ranking.','',detail);
   if(!visitor&&statGroup===3)add('small','Private cumulative totals, not individual increments.','',detail);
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
 function historyView(data){
   const events=[];
   for(const d of [...ucAllCategories,...ucArchiveCategories])for(const item of (d.name.endsWith(' (legacy)')?ucLegacyTrees[d.id]:trees[d.id])){
     const p=viewedProgress(d.id,item,data);
     if(item.kind!=='final'&&p.complete&&p.date)events.push([p.date,item.name,'Achievement / '+d.name,artwork[item.id]||item.symbol]);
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
   add('h3','Journey history');
   if(!events.length)add('small','Earn an achievement, log a result or reach a 7-day streak to begin.');
   for(const [day,title,label,symbol] of events.sort((a,b)=>b[0].localeCompare(a[0]))){
     const row=add('div','','event');
     emblem(row,symbol);
     add('small',label+' / '+day,'',add('div',title,'',row));
   }
 }
 window.showMemberProfile=m=>{visitor=m.id===UC.uid?null:m;tab=0;statGroup=0;openProfile();render();scroll.scrollTop=0};
 function render(){
   root.classList.toggle('public-view',!!visitor);
   edit.textContent=visitor?'Copy Profile Link':'Edit Profile';badge.disabled=false;badge.tabIndex=visitor?-1:0;badge.setAttribute('aria-disabled',String(!!visitor));tabs.forEach(b=>b.hidden=false);
   const data=visitor?{daily:visitor.progress?.daily||{},records:visitor.progress?.records||{}}:questStore.snapshot();
   if(!visitor)achievementProgress.reconcile(data.records);
   tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===tab));
   scroll.classList.toggle('overview',tab===0);
   renderSummary(data);
   body.replaceChildren();[overview,showcases,records,historyView,()=>visitor?UC.publicPosts(body,visitor):UC.mine(body)][tab](data);
   if(visitor&&tab===0&&visitor.verified?.length){add('h3','Verified achievements');for(const v of visitor.verified)add('div','✓ '+(ucFindAchievement(v.domain,v.item)?.name||v.item),'pLine')}
 }
 form.onsubmit=e=>{
   e.preventDefault();
   const v=value.valueAsNumber;
   if(visitor||!Number.isFinite(v)||v<=0||v>1000000000||!/^20[0-9]{2}-[0-9]{2}-[0-9]{2}$/.test(date.value)||date.value>today())return;
   if(metrics[metric]?.[1]==='%'&&v>100){value.setCustomValidity('Accuracy cannot exceed 100%.');value.reportValidity();return}
   questStore.addRecord({metric,value:v,date:date.value});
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
   if(next!==key){if(visitor?.id===UC.uid)visitor=null;panel.close();dialog.close();tab=0;published=''}
   key=next;
   try{prefs=JSON.parse(localStorage.getItem(key)||(s?.role==='Founder'&&localStorage.getItem('uc-profile-v1'))||'{}')}catch{prefs={}}
   prefs={...s?.profile.progress?.presentation,...prefs,...s?.profile.appearance};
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
 attach('#pTabs button',['overview','trophy','book','activity','book']);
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

