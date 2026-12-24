(()=>{
 const root=document.querySelector('#profile'),body=root.querySelector('#pContent'),scroll=root.querySelector('#pScroll');
 const tabs=[...root.querySelector('#pTabs').children],dialog=root.querySelector('dialog'),form=dialog.querySelector('form');
 const [value,date]=form.querySelectorAll('input');
 const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Dublin'}).format(new Date());
 let tab=0,metric,filter='Dailies';
 const metrics=[['Chess rapid','Elo'],['VO2 max','ml/kg/min'],['5 km','seconds',true],['Pi recall','digits'],['3x3 cube','seconds',true],['Typing speed','WPM']];
 function add(tag,txt='',cls='',parent=body){
   const el=document.createElement(tag);el.className=cls;el.textContent=txt;parent.append(el);return el;
 }
 function grid(items){
   const panel=add('div','','pGrid');
   for(const [label,result] of items)add('small',label,'',add('div',result,'',panel));
 }
 function line(label,result){
   const row=add('div',label,'pLine');add('span',result,'',row);
 }
 function activity(data,type){
   const days=new Map();
   let run=0,best=0,last,perfect=0,hits=0,total=0;
   const now=today();
   for(const d of Object.keys(data.plans||{}).sort()){
     if(d>now)continue;
     const plan=data.plans[d],done=n=>data.history[d]?.includes(n.toLowerCase());
     const items=plan[type];
     if(!items?.length)continue;
     const n=items.filter(x=>type==='Schedule'&&x==='Dailies'?plan.Dailies.every(done):done(x)).length;
     days.set(d,[n,items.length]);hits+=n;total+=items.length;
     if(d===now&&n<items.length)continue;
     run=n===items.length?(Date.parse(d)-last===86400000?run+1:1):0;
     if(run)perfect++;
     best=Math.max(best,run);last=Date.parse(d);
   }
   if(Date.parse(now)-last>86400000)run=0;
   return {days,run,best,perfect,rate:total?Math.round(100*hits/total)+'%':'-'};
 }
 const duration=n=>n+(n===1?' day':' days');
 const identity=root.querySelector('#identity'),face=identity.querySelector('img'),original=face.src;
 const panel=add('dialog','','wardrobe',root);
 panel.setAttribute('aria-labelledby','wardrobeTitle');
 const key='uc-profile-v1';
 let prefs={};
 try{prefs=JSON.parse(localStorage.getItem(key))||{}}catch{}
 const decorations={'Lunar Flowers':'lunar_flowers','Starlight Tiara':'starlight_tiara','Astral Aura':'astral_aura','Luna Moths':'luna_moths','Moonlit Charms':'moonlit_charms','Liquid Moon':'liquid_moon','Neon Cat Hoodie (Blue)':'neon_cat_hoodie_blue','Neon Cat Hoodie (Black)':'neon_cat_hoodie_black','Angel':'angel','Sakura':'sakura'};
 const frames=['None',...Object.keys(decorations)];
 function decorate(el,frame){
   el.dataset.frame='0';
   el.querySelector('.decoration')?.remove();
   if(!Object.hasOwn(decorations,frame))return;
   const overlay=picture(el,'decoration','https://discord-decoration.art/decorations/'+decorations[frame]+'.png');
   overlay.loading='lazy';
   Object.assign(overlay.style,{inset:'-10%',width:'120%',height:'120%',borderRadius:'0',objectFit:'contain',imageRendering:'auto',background:'transparent',zIndex:'2',pointerEvents:'none'});
 }
 function save(change){
   prefs={...prefs,...change};
   try{localStorage.setItem(key,JSON.stringify(prefs))}catch{alert('Profile changes will last for this session only.')}
   panel.close();render();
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
   picture(el,'',settings.avatar,original);
   decorate(el,settings.frame);
   return el;
 }
 const country=()=>root.querySelector('#country');
 const titles=()=>[
   ['Ultimate Completionist',true,'Default'],
   ...categories.map(({id,name})=>{
     const x=achievementProgress.summary(id);
     return [name+' Master',x.finished===trees[id].length,x.finished+' / '+trees[id].length+' '+name];
   }),
   ['The One Who Remained Human',categories.every(({id})=>achievementProgress.summary(id).ratio===1),'Complete every domain']
 ];
 function openPanel(title){
   panel.replaceChildren();
   add('h2',title,'',panel).id='wardrobeTitle';
   panel.showModal();panel.scrollTop=0;
 }
 function closeButton(parent=panel){
   add('button','Cancel','',parent).onclick=()=>panel.close();
 }
 function showTitles(){
   openPanel('Equip title');
   for(const [label,available,hint] of titles()){
     const b=add('button',label,'',panel);
     b.disabled=!available;b.setAttribute('aria-pressed',badge.textContent===label);
     add('small',hint,'',b);b.onclick=()=>save({title:label});
   }
   closeButton();
 }
 const banner=add('div','','sky',identity);
 const edit=add('button','Edit Profile','',banner);
 const info=identity.querySelector('div');
 info.replaceChildren('Epic');
 const locationLabel=add('small','','',info),badge=add('button','','',info);
 badge.id='titleBadge';badge.title='Equip title';badge.onclick=showTitles;
 face.remove();identity.prepend(banner);
 function refreshHeader(){
   banner.querySelector('img')?.remove();
   picture(banner,'',prefs.banner);
   identity.querySelector('.portrait')?.remove();
   info.before(avatar(identity,prefs));
   locationLabel.textContent=country().selectedOptions[0]?.text||'International';
   badge.textContent=titles().find(([name,ok])=>ok&&name===prefs.title)?.[0]||'Ultimate Completionist';
 }
 edit.onclick=()=>{
   openPanel('Edit Profile');
   const draft={...prefs},preview=add('div','','sky preview',panel);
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
       else portrait.querySelector('img')?.remove();
       const img=picture(prop==='banner'?preview:portrait,'',src,prop==='avatar'?original:'');
       msg.textContent='';
       if(src){
         msg.textContent='Loading preview…';
         const fail=img.onerror;
         img.onerror=()=>{if(img.isConnected){msg.textContent='Image unavailable. Check the link or reset.';fail()}};
         img.onload=()=>{if(img.isConnected&&img.src!==original)msg.textContent=''};
       }
     }
     input.oninput=()=>{clearTimeout(timer);msg.textContent='Checking…';timer=setTimeout(refresh,320)};
     add('button','Reset','',row).onclick=()=>{input.value='';clearTimeout(timer);refresh()};
     refresh();
   }
   const region=country().cloneNode(true);region.hidden=false;region.removeAttribute('id');region.value=country().value;
   add('label','Country or region','',panel).append(region);
   const search=add('input','','',add('label','Avatar decoration','',panel));
   search.placeholder='Search decorations';search.type='search';
   const list=add('div','','frames',panel);
   function options(){
     list.replaceChildren();
     for(const frame of frames.filter(x=>x.toLowerCase().includes(search.value.trim().toLowerCase()))){
       const b=add('button','','',list);
       avatar(b,{frame});add('span',frame,'',b);
       b.setAttribute('aria-pressed',frame===(frames.includes(draft.frame)?draft.frame:'None'));
       b.onclick=()=>{
         draft.frame=frame;decorate(portrait,frame);
         for(const item of list.children)item.setAttribute('aria-pressed',item===b);
       };
     }
     if(!list.children.length)add('small','No matches','',list);
   }
   options();search.oninput=options;
   add('small','Decorations sourced from discord-decoration.art. Images load from their hosts. Saved in this browser.','',panel);
   const actions=add('div','','actions',panel);
   closeButton(actions);
   add('button','Save','',actions).onclick=()=>{
     for(const input of fields)if(input.parentNode.nextSibling.textContent||!input.checkValidity()){input.focus();return}
     country().value=region.value;country().onchange();save(draft);
   };
 };
 function showcases(data){
   const earned=categories.flatMap(d=>trees[d.id].filter(n=>achievementProgress.progress(d.id,n,data.records).complete)
     .map(node=>({node,d,id:d.id+'/'+node.id})));
   const slots=Array.from({length:6},(_,i)=>earned.find(x=>x.id===prefs.slots?.[i]));
   add('h3','Trophy room  /  '+earned.length+' earned');
   add('small','Choose up to six completed achievements to display.');
   const shelf=add('div','','shelf');
   function tile(parent,item){
     const b=add('button','','',parent);
     if(item){
       const {node,d}=item,icon=add('span','','pixelIcon',b);
       for(const bit of (shapes[artwork[node.id]||node.symbol]||shapes.star).join(''))add('i','','',icon).style.background=bit==='1'?'#ffcd54':'transparent';
       add('span',node.name,'',b);add('small',d.name,'',b);
     }else add('span','+  Add trophy','',b);
     return b;
   }
   slots.forEach((item,i)=>{
     tile(shelf,item).onclick=()=>{
       openPanel('Showcase slot '+(i+1));
       const pick=x=>save({slots:slots.map((s,j)=>(i===j?x:s)?.id||null)});
       if(item)add('button','Remove '+item.node.name,'',panel).onclick=()=>pick(null);
       if(!earned.length){
         add('small','Complete an achievement to unlock your first trophy.','',panel);
         add('button','View achievements','',panel).onclick=()=>{panel.close();openChart()};
       }
       const list=add('div','','shelf',panel);
       for(const x of earned)if(!slots.includes(x))tile(list,x).onclick=()=>pick(x);
       closeButton();
     };
   });
 }
 function overview(data){
   refreshHeader();
   achievementProgress.reconcile(data.records);
   const domains=categories.map(({id,name})=>{
     return {id,name,...achievementProgress.summary(id)};
   });
   const total=domains.reduce((s,x)=>s+x.total,0),earned=domains.reduce((s,x)=>s+x.n,0);
   const tier=achievementProgress.rank(earned/total),level=achievementProgress.roman.indexOf(tier);
   const name=['','Novice','Apprentice','Adept','Expert','Master','Grandmaster','Completionist'][level];
   const power=10-Math.floor(10*earned/total);
   const scale=['Boundless','Transcendent','Multiversal','Cosmic','Stellar','Planetary','Tectonic','Nuclear','Urban','Superhuman','Human'];
   grid([['Rank',name],['Tier',power+' - '+scale[power]],['Global rank','Unranked']]);
   body.firstChild.title=earned+' / '+total+' achievement stages. Every 10% advances one tier.';
   const point=(i,r)=>{const a=i*2*Math.PI/domains.length;return [180+Math.sin(a)*86*r,124-Math.cos(a)*86*r]};
   const points=r=>domains.map((x,i)=>point(i,r??x.ratio).join(',')).join(' ');
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   svg.setAttribute('viewBox','0 0 360 258');svg.setAttribute('role','img');svg.setAttribute('aria-label','Achievement completion by domain');
   svg.innerHTML=[.2,.4,.6,.8,1].map(r=>'<polygon fill="none" stroke="#595959" points="'+points(r)+'"/>').join('')+
    domains.map((x,i)=>{const [a,b]=point(i,1.34);return '<path d="M180 124 L'+point(i,1).join(' ')+'" stroke="#555"/><text fill="#eee" font-size="18" text-anchor="middle" x="'+a+'" y="'+(b+13)+'">'+x.name+'</text>'}).join('')+
    '<polygon points="'+points()+'" stroke="white" stroke-width="2" fill="white" fill-opacity=".16"/>'+
    domains.map((x,i)=>{const [a,b]=point(i,x.ratio);return '<rect x="'+(a-3)+'" y="'+(b-3)+'" width="6" height="6" fill="white"/>'}).join('');
   const radar=add('div','','radar');
   add('h3','Domain mastery','',radar);
   radar.append(svg);
   const domainList=add('div','','domainList');
   add('h3','Achievements by domain','',domainList);
   for(const x of domains){
     const b=add('button',x.name+' '+achievementProgress.rank(x.ratio),'domain',domainList);
     add('b','','',add('i','','',b)).style.width=x.ratio*100+'%';
     add('span',x.n+' / '+x.total,'',b);
     b.onclick=()=>{document.querySelector('#chart').contentWindow.select(x.id);openChart()};
   }
   const a=activity(data,'Dailies');
   const streaks=add('div','','pStreaks');
   for(const [label,value] of [['Perfect days',a.perfect],['Current streak',duration(a.run)],['Best streak',duration(a.best)]]){
     add('span',value,'',add('div',label,'pLine',streaks));
   }
   const year=add('div','','year');
   add('h3','Dailies / Past year','',year);
   heatmap(a,year);
 }
 function heatmap(a,parent=body){
   const heat=add('div','','',parent); 
   heat.id='pHeat';
   const detail=add('small','','',parent),end=Date.parse(today()),pad=(7-new Date(end).getUTCDay())%7;
   for(let i=370;i>=0;i--){
     const key=new Date(end+(pad-i)*86400000).toISOString().slice(0,10),r=a.days.get(key);
     const b=add('button','','',heat);
     b.disabled=i<pad||i>=pad+365;
     const shade=!r?41:Math.round(58+197*r[0]/r[1]);
     b.style.background=b.disabled?'transparent':'rgb('+[shade,shade,shade]+')';
     b.title=key+' / '+(r?r.join(' of ')+' completed':'No recorded plan');
     b.setAttribute('aria-label',b.title);
     b.onclick=()=>detail.textContent=b.title;
     if(i===pad)b.onclick();
   }
 }
 function records(data){
   const entries=Object.values(data.records||{});
   metrics.forEach(([title,unit,low],i)=>{
     const rows=entries.filter(r=>r.metric===i).sort((a,b)=>low?a.value-b.value:b.value-a.value);
     const row=add('div','','pRecord'),name=add('div',title,'',row);
     add('small',rows.length?rows[0].value+' '+unit+' / '+rows[0].date:'No result yet','',name);
     add('button','Add','',row).onclick=()=>{
       metric=i;dialog.querySelector('h2').textContent=title+' ('+unit+')';
       value.value='';value.step=[0,3].includes(i)?'1':'any';value.min=[0,3].includes(i)?'1':'0.001';
       date.max=date.value=today();dialog.showModal();
     };
   });
   if(entries.length)add('h3','History');
   for(const r of entries.sort((a,b)=>b.date.localeCompare(a.date))){
     if(metrics[r.metric])line(r.date+' / '+metrics[r.metric][0],r.value+' '+metrics[r.metric][1]);
   }
 }
 function historyView(data){
   const a=activity(data,filter);
   grid([['Perfect days',a.perfect],['Best streak',duration(a.best)],['Completion',a.rate]]);
   const controls=add('div','','pLine');
   for(const name of ['Dailies','Schedule']){
     const b=add('button',name,'',controls);b.setAttribute('aria-pressed',filter===name);b.onclick=()=>{filter=name;render()};
   }
   add('h3','Past year');
   heatmap(a);
   add('h3','Daily streaks');
   const latest=[...a.days.keys()].pop();
   for(const n of data.plans?.[latest]?.Dailies||[]){
     const s=questStats(data,n,today());line(n,duration(s.streak)+' / Best '+s.best);
   }
   if(!latest)add('small','Open Quests to start tracking.');
 }
 function render(){
   const data=questStore.snapshot();
   tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===tab));
   scroll.classList.toggle('overview',tab===0);
   body.replaceChildren();[overview,showcases,records,historyView][tab](data);
 }
 form.onsubmit=e=>{
   e.preventDefault();
   if(value.valueAsNumber<=0)return;
   questStore.addRecord({metric,value:value.valueAsNumber,date:date.value});
   dialog.close();render();
 };
 form.querySelector('[type=button]').onclick=()=>dialog.close();
 tabs.forEach((b,i)=>b.onclick=()=>{tab=i;render();scroll.scrollTop=0});
 root.querySelector('#pBack').onclick=()=>returnToMenu();
 root.onclick=e=>{if(e.target.closest('button'))playClick()};
 root.onkeydown=e=>{if(e.key==='Escape'&&!dialog.open&&!panel.open)returnToMenu()};
 window.addEventListener('popstate',()=>{dialog.close();panel.close()});
 window.refreshProfile=()=>{tabs[0].onclick();achievementCatalog.refresh()};
 window.updateProfile=()=>{if(!root.inert)render()};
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
 attach('nav a',['trophy','quests','player','book']);
 attach('#pTabs button',['overview','trophy','book','activity']);
 attach('#qTabs button',['calendar','flame']);
})();

(()=>{
 const choice=document.createElement('select'),region=new Intl.DisplayNames(['en'],{type:'region'});
 choice.setAttribute('aria-label','Country or region');choice.id='country';
 choice.add(new Option('International',''));
 for(const code of 'AW AF AO AI AX AL AD AE AR AM AS AQ TF AG AU AT AZ BI BE BJ BQ BF BD BG BH BS BA BL BY BZ BM BO BR BB BN BT BV BW CF CA CC CH CL CN CI CM CD CG CK CO KM CV CR CU CW CX KY CY CZ DE DJ DM DK DO DZ EC EG ER EH ES EE ET FI FJ FK FR FO FM GA GB GE GG GH GI GN GP GM GW GQ GR GD GL GT GF GU GY HK HM HN HR HT HU ID IM IN IO IE IR IQ IS IL IT JM JE JO JP KZ KE KG KH KI KN KR KW LA LB LR LY LC LI LK LS LT LU LV MO MF MA MC MD MG MV MX MH MK ML MT MM ME MN MP MZ MR MS MQ MU MW MY YT NA NC NE NF NG NI NU NL NO NP NR NZ OM PK PA PN PE PH PW PG PL PR KP PT PY PS PF QA RE RO RU RW SA SD SN SG GS SH SJ SB SL SV SM SO PM RS SS ST SR SK SI SE SZ SX SC SY TC TD TG TH TJ TK TM TL TO TT TN TR TV TW TZ UG UA UM UY US UZ VA VC VE VG VI VN VU WF WS YE ZA ZM ZW'.split(' ').sort((a,b)=>region.of(a).localeCompare(region.of(b))))choice.add(new Option(region.of(code),code));
 try{choice.value=localStorage.getItem('uc-region')||''}catch{}
 choice.onchange=()=>{try{localStorage.setItem('uc-region',choice.value)}catch{choice.title='Selection lasts for this session'}};
 choice.hidden=true;document.querySelector('#profile').append(choice);
})();
