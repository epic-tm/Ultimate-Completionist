'use strict';
const $=s=>document.querySelector(s);
const viewport=$('#viewport'),world=$('#world'),nodesEl=$('#nodes'),wires=$('#connections');
const tablist=$('#domains'),dlg=$('#detail');
const legacyKey='uc-intellectual-v1',domainKey='uc-active-domain-v1',soundKey='uc-audio';
let selected='overview',activeSkill='',sound=true;
try{sound=localStorage.getItem(soundKey)!=='off'}catch{}
const {key:storageKey,rank,summary,progress}=achievementProgress;
const loadProgress=()=>achievementProgress.reconcile();
const data=()=>selected==='overview'?Object.values(trees).flat():trees[selected]||[];
const byId=id=>data().find(n=>n.id===id);
const status=n=>progress(n.domain,n).complete?'done':'ready';
const iconFor=n=>'<img class="ucItemSprite" alt="" draggable="false" src="assets/definitive/sprites/'+n.id+'.png">';
// Original UC artwork: tier I–II task, III–V goal, Legendary/core challenge.
const frameType=n=>n.tier==='L'||n.kind==='convergence'||n.kind==='final'?'challenge': ['III','IV','V'].includes(n.tier)?'goal':'task';
const frameFor=(n,done)=>'<span class="ucFrame '+frameType(n)+(done?' earned':'')+'" aria-hidden="true">'+(n.hidden&&!done?'<i class="secretIcon">?</i>':iconFor(n))+'</span>';
const visibleName=(n,done)=>n.hidden&&!done?'Hidden achievement':n.name;
const visibleDescription=(n,done)=>n.hidden&&!done?'Discover this challenge':n.desc;
const cardIconFor=(n,done)=>'<span class="ucCardIcon" aria-hidden="true">'+(n.hidden&&!done?'<i class="secretIcon">?</i>':iconFor(n))+'</span>';
function cardContent(n,done){return cardIconFor(n,done)+'<span class="ucCardCopy"><span class="nodeName"></span><small class="nodeDescription"></small></span>'}
function fillCard(el,n,done){
 el.innerHTML=cardContent(n,done);
 el.querySelector('.nodeName').textContent=visibleName(n,done);
 el.querySelector('.nodeDescription').textContent=visibleDescription(n,done);
}
// Measure the real card in the same CSS before laying out variable-height rows.
// Batching writes and reads avoids measuring each card in a separate layout pass.
function measureExpanded(nodes){
 const probe=document.createElement('div');probe.style.cssText='position:fixed;left:-10000px;top:0;visibility:hidden;pointer-events:none';
 const cards=nodes.map(n=>{const b=document.createElement('button');b.className='node expanded ucCardFace';b.dataset.frame=frameType(n);b.style.cssText='position:static;transform:none';fillCard(b,n,progress(n.domain,n).complete);probe.append(b);return b});
 document.body.append(probe);
 const heights=new Map(nodes.map((n,i)=>[n.id,Math.ceil(cards[i].offsetHeight/2)*2]));probe.remove();return heights;
}

const tooltip=document.createElement('div');tooltip.id='ucNodeTooltip';tooltip.className='ucCardFace ucTooltip';tooltip.hidden=true;tooltip.setAttribute('role','tooltip');
document.body.append(tooltip);
let tooltipAnchor=null;
function hideTooltip(){
 if(tooltipAnchor)tooltipAnchor.removeAttribute('aria-describedby');
 tooltipAnchor=null;tooltip.hidden=true;
}
function positionTooltip(){
 if(!tooltipAnchor||tooltip.hidden)return;
 const r=tooltipAnchor.getBoundingClientRect(),v=viewport.getBoundingClientRect();
 if(!tooltipAnchor.isConnected||r.right<v.left||r.left>v.right||r.bottom<v.top||r.top>v.bottom){hideTooltip();return}
 const w=tooltip.offsetWidth,h=tooltip.offsetHeight;
 let x=r.right+8;if(x+w>innerWidth-8)x=r.left-w-8;
 if(x<8)x=Math.max(8,Math.min(innerWidth-w-8,r.left));
 let y=r.top;if(x>=r.left-w+1&&x<r.right)y=r.bottom+8;
 if(y+h>innerHeight-8)y=Math.max(8,r.top-h-8);
 tooltip.style.left=Math.round(x)+'px';tooltip.style.top=Math.round(Math.max(8,Math.min(innerHeight-h-8,y)))+'px';
}
function showTooltip(anchor,n){
 if(mode!=='compact'||listMode||dlg.open)return;
 hideTooltip();const done=progress(n.domain,n).complete;
 tooltip.dataset.frame=frameType(n);tooltip.classList.toggle('done',done);
 fillCard(tooltip,n,done);
 tooltipAnchor=anchor;anchor.setAttribute('aria-describedby',tooltip.id);tooltip.hidden=false;positionTooltip();
}

let current=null,listMode=false,mode='compact',query='';
try{if(localStorage.getItem('uc-tree-view-v2')==='expanded')mode='expanded'}catch{}
const domInfo=id=>ucCatalogue.domains.find(d=>d.id===id);
// A stable chapter map, not a radial scatter plot. Every skill has a band,
// every discipline has a lane, and every difficulty has its own column.
// New nodes automatically reserve space instead of overlapping old ones.
const navigationCategories=()=>ucAllCategories.filter(d=>d.id!=='convergence');
const parents=typeof ucDefinitive!=='undefined'?ucDefinitive.parents:{};
const compactLayouts=new Map();
function layout(){
 const compact=mode==='compact',all=data(),cacheKey=selected+':'+all.length;if(compact&&compactLayouts.has(cacheKey))return compactLayouts.get(cacheKey);const measured=compact?null:measureExpanded(all);
 let result;
 if(selected==='overview'&&compact&&typeof ucDefinitiveOverview!=='undefined'){
  const snap=ucDefinitiveOverview[ucDefinitiveActive?'review':'published'],signature=JSON.stringify(all.map(n=>[n.id,parents[n.id]??null]));
  // trees group by consistent domain order; build snapshot signature is the
  // canonical insertion order. Compare sorted ID/parent pairs to prevent stale
  // layouts without coupling to the grouping order.
  const key=s=>JSON.stringify(JSON.parse(s).sort((a,b)=>a[0].localeCompare(b[0])));
  if(key(signature)===key(snap.signature)){
   const records=new Map(all.map(n=>[n.id,n])),positions=new Map(snap.positions.map(([id,p])=>[id,{...p,node:p.node||records.get(id)}]));
   result={...snap,positions,origin:positions.get(snap.origin)};
  }
 }
 if(!result)result=selected==='overview'?ucDefinitiveLayout.radial(all,compact,measured,parents):ucDefinitiveLayout.geometry(all,selected,compact,measured,parents);if(compact)compactLayouts.set(cacheKey,result);return result;
}
let graph=null,view={x:0,y:0,scale:1},scheduled=0,needsFit=true;
const MIN=.48,MAX=1.75;
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
function bounds(){
 const w=viewport.clientWidth,h=viewport.clientHeight;
 view.x=graph.width*view.scale<=w?(w-graph.width*view.scale)/2:clamp(view.x,64-graph.width*view.scale,w-64);
 view.y=graph.height*view.scale<=h-54?(h-54-graph.height*view.scale)/2:clamp(view.y,64-graph.height*view.scale,h-64);
}
function apply(){
 scheduled=0;world.style.transform='translate3d('+view.x+'px,'+view.y+'px,0) scale('+view.scale+')';world.style.setProperty('--sector-label-scale',String(Math.max(1,.52/view.scale)));world.style.setProperty('--wire-outline',String(Math.max(7,1.35/view.scale)));world.style.setProperty('--wire-white',String(Math.max(3,.6/view.scale)));
 $('#zoom').textContent=Math.round(view.scale*100)+'%';positionTooltip();
 $('#minus').disabled=view.scale<=minimumZoom()+.001;$('#plus').disabled=view.scale>=MAX-.001;
}
function update(){if(!graph)return;bounds();if(!scheduled)scheduled=requestAnimationFrame(apply)}
function focusPoint(p){if(!p)return;const c=center();view.x=c.x-p.x*view.scale;view.y=c.y-p.y*view.scale;update()}
function entryPoint(){return graph.origin}
function fit(full=false){
 const w=viewport.clientWidth,h=viewport.clientHeight-58;if(w<=0||h<=0){needsFit=true;return}
 view.scale=full?Math.min(1,(w-24)/graph.width,(h-20)/graph.height):1;
 if(full||selected==='overview')focusPoint(graph.origin);
 else {view.x=Math.max(10,w*.18-graph.origin.x);view.y=h/2-graph.origin.y;update()}
 needsFit=false;
}
function minimumZoom(){return Math.min(.38,Math.max(1,viewport.clientWidth-24)/graph.width,Math.max(1,viewport.clientHeight-78)/graph.height)}
function zoomTo(value,from,to=from){
 const next=clamp(value,minimumZoom(),MAX),ratio=next/view.scale;
 view.x=to.x-(from.x-view.x)*ratio;view.y=to.y-(from.y-view.y)*ratio;view.scale=next;update();
}
function center(){return{x:viewport.clientWidth/2,y:(viewport.clientHeight-48)/2}}
const ns='http://www.w3.org/2000/svg';
function drawEdges(){
 const group=document.createElementNS(ns,'g');
 if(graph.translate)group.setAttribute('transform','translate('+graph.translate.join(' ')+')');
 const rim=document.createElementNS(ns,'g'),inside=document.createElementNS(ns,'g');
 rim.setAttribute('class','defWireOutline');inside.setAttribute('class','defWireWhite');
 for(const edge of graph.edges){for(const [target,layer] of [[rim,'outline'],[inside,'white']]){
   const path=document.createElementNS(ns,'path');path.setAttribute('d',edge.d);path.dataset.from=edge.from;path.dataset.children=edge.children.join(' ');path.setAttribute('class','defWire '+layer);target.append(path);
 }}
 group.append(rim,inside);wires.append(group);
}
function panel(className,style,text=''){
 const e=document.createElement('div');e.className=className;Object.assign(e.style,style);e.textContent=text;nodesEl.append(e);return e;
}
function placed(el,p){el.style.left=p.x+'px';el.style.top=p.y+'px';nodesEl.append(el)}
function totals(){return ucAllCategories.reduce((acc,c)=>{const x=summary(c.id);acc.n+=x.n;acc.total+=x.total;return acc},{n:0,total:0})}
function skillNames(){return selected==='overview'?[]:[...new Set(data().map(n=>n.skill))]}
function selectSkill(skill){
 if(skill&&!skillNames().includes(skill))return;
 if(dlg.open)dlg.close();current=null;activeSkill=skill;query='';$('#findAchievement').value='';setSearch(false);switchView(false);renderSkillNavigation();
 if(!skill){fit(false);return}
 const items=data().filter(n=>n.skill===skill);
 const p=items.map(n=>graph.positions.get(n.id)).filter(Boolean).sort((a,b)=>a.depth-b.depth)[0];
 view.scale=1;focusPoint(graph.positions.get('@'+selected+':'+skill)||p);
}
function renderSkillNavigation(){
 const skills=skillNames(),jump=$('#skillJump'),buttons=$('#skillButtons');
 jump.hidden=selected==='overview';jump.replaceChildren(new Option('All skills',''));buttons.replaceChildren();
 $('#sidebarSkills').hidden=selected==='overview';
 if(selected==='overview')return;
 const domain=summary(selected);$('#sidebarDomain').textContent=domInfo(selected).label;$('#sidebarProgress').textContent=domain.n+' / '+domain.total+' earned';
 for(const skill of ['',...skills]){
  if(skill)jump.add(new Option(skill,skill));
  const items=skill?data().filter(n=>n.skill===skill&&n.kind!=='final'):data().filter(n=>n.kind!=='final');
  const earned=items.filter(n=>progress(selected,n).complete).length;
  const b=document.createElement('button');b.type='button';b.dataset.skill=skill;b.setAttribute('aria-pressed',String(skill===activeSkill));
  const name=document.createElement('span');name.textContent=skill||'All skills';const count=document.createElement('small');count.textContent=earned+'/'+items.length;b.append(name,count);b.onclick=()=>{selectSkill(skill);buttons.querySelectorAll('button')[['',...skills].indexOf(skill)]?.focus({preventScroll:true})};buttons.append(b);
 }
 jump.value=activeSkill;
}
function render(){
 hideTooltip();graph=layout();world.style.width=graph.width+'px';world.style.height=graph.height+'px';wires.setAttribute('viewBox','0 0 '+graph.width+' '+graph.height);wires.replaceChildren();nodesEl.replaceChildren();
 const total=totals(),domain=selected==='overview'?total:summary(selected);
 $('#count').textContent=total.n+' / '+total.total;$('#count').setAttribute('aria-label',total.n+' of '+total.total+' achievements');$('#sample').textContent='Player tier '+rank(total.n/total.total);
 $('#domainTitle').textContent=selected==='overview'?'Achievement Atlas':domInfo(selected).label;
 $('#domainCount').textContent=domain.n+' / '+domain.total+' earned';
 $('.domainProgress').setAttribute('aria-valuenow',Math.floor(domain.n/Math.max(1,domain.total)*100));$('.domainProgress i').style.width=(domain.n/Math.max(1,domain.total)*100)+'%';
 renderSkillNavigation();drawEdges();
 const items=data(),lookup=new Map(items.map(n=>[n.id,n]));
 for(const [id,p] of graph.positions){
  const n=lookup.get(id);
  if(!n){const d=domInfo(p.sector);const b=document.createElement('button');b.type='button';b.className='node defRoot '+mode+(p.node.junction?' defJunction':'');b.dataset.root=p.node.junction?p.node.id:d.id;b.dataset.domain=d.id;
    b.setAttribute('aria-label',p.node.junction?p.node.skill+' branch':d.label+' domain root');b.title=p.node.junction?p.node.skill:d.label;b.innerHTML=p.node.junction?'<span class="defJunctionDot"></span>':'<span class="ucFrame task">'+pixelIcon(d.icon,'#ddd')+'</span><span class="defRootLabel"></span>';if(!p.node.junction)b.querySelector('.defRootLabel').textContent=d.label;
    b.onclick=()=>{if(selected==='overview'){select(d.id);if(p.node.junction)selectSkill(p.node.skill)}else if(p.node.junction)selectSkill(p.node.skill);else fit(false)};placed(b,p);continue;
  }
  const done=progress(n.domain,n).complete,name=visibleName(n,done);
  const b=document.createElement('button');b.type='button';b.className='node '+status(n)+' '+mode+(n.kind==='convergence'?' convergent':'')+(n.kind==='final'?' ultimate':'');b.dataset.id=n.id;b.dataset.frame=frameType(n);b.dataset.domain=n.domain;if(achievementProgress.canTrack()&&achievementMastery.get(n.domain,n.id).pin)b.classList.add('defPinned');
  b.setAttribute('aria-label',name+', '+(n.tier==='L'?'Legendary':'Tier '+n.tier)+(done?', earned':''));
  if(mode==='compact'){b.innerHTML=frameFor(n,done)}else{fillCard(b,n,done);b.classList.add('ucCardFace');b.style.height=p.h+'px'}
  if(n.kind==='final'){const label=document.createElement('span');label.className='defFinalLabel';label.textContent='The One Who Remained Human';b.append(label)}
  b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')showTooltip(b,n)});b.addEventListener('pointerleave',hideTooltip);
  b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))showTooltip(b,n)});b.addEventListener('blur',hideTooltip);
  b.onclick=()=>{hideTooltip();playClick();show(n.id)};placed(b,p);
 }
 if(listMode)renderList();if(needsFit)fit(false);else update();
}
function tabs(){
 tablist.replaceChildren();
 for(const cat of [{id:'overview',name:'Overview',symbol:'star'},...navigationCategories()]){
  const b=document.createElement('button');b.type='button';b.dataset.domain=cat.id;b.id='tab-'+cat.id;b.setAttribute('role','tab');b.setAttribute('aria-controls','panel');b.innerHTML=pixelIcon(cat.id==='convergence'?'cube':cat.symbol,'#ddd')+'<span></span>';b.querySelector('span').textContent=cat.name;b.setAttribute('aria-label',cat.name);b.title=cat.name;b.onclick=()=>select(cat.id);tablist.append(b)
 }updateTabs()
}
function updateTabs(){for(const b of tablist.querySelectorAll('button')){b.setAttribute('aria-selected',String(b.dataset.domain===selected));b.tabIndex=b.dataset.domain===selected?0:-1}$('#panel').setAttribute('aria-labelledby','tab-'+selected);
 const active=$('#tab-'+selected);if(active){const r=active.getBoundingClientRect(),t=tablist.getBoundingClientRect();if(r.left<t.left)tablist.scrollLeft-=t.left-r.left+6;if(r.right>t.right)tablist.scrollLeft+=r.right-t.right+6}}

function select(id){
 if(id==='convergence')id='overview';
 if(id!=='overview'&&!Object.hasOwn(trees,id))return;
 if(dlg.open)dlg.close();current=null;selected=id;activeSkill='';query='';$('#findAchievement').value='';setSearch(false);closeOptions();needsFit=true;switchView(false);updateTabs();render()
}
tablist.addEventListener('keydown',e=>{
 const cats=[{id:'overview'},...navigationCategories()],current=cats.findIndex(d=>d.id===selected);
 let next;
 if(e.key==='ArrowRight'||e.key==='ArrowDown')next=(current+1)%cats.length;
 else if(e.key==='ArrowLeft'||e.key==='ArrowUp')next=(current+cats.length-1)%cats.length;
 else if(e.key==='Home')next=0;
 else if(e.key==='End')next=cats.length-1;
 else return;
 e.preventDefault();select(cats[next].id);$('#tab-'+selected).focus();playClick();
});
function renderList(){
 const list=$('#milestoneList');list.replaceChildren();
 const all=(query||selected==='overview'?Object.values(trees).flat():data()).filter(n=>!query||(n.hidden&&!progress(n.domain,n).complete?['Hidden achievement']: [n.name,n.desc,n.skill,n.discipline,n.domain]).join(' ').toLowerCase().includes(query));
 for(const n of all){
  const done=progress(n.domain,n).complete,b=document.createElement('button');b.className='listItem ucCardFace '+(done?'done':'ready');b.type='button';b.dataset.frame=frameType(n);fillCard(b,n,done);b.setAttribute('aria-label',visibleName(n,done)+', '+(n.tier==='L'?'Legendary':'Tier '+n.tier)+(done?', earned':''));
  b.onclick=()=>{if(selected!=='overview'&&n.domain!==selected)select(n.domain);if(!listMode){view.scale=1;focusPoint(graph.positions.get(n.id))}show(n.id)};list.append(b)
 }
}
function switchView(list){
 hideTooltip();listMode=list;$('#viewLabel').textContent=list?'Catalogue':mode==='expanded'?'Expanded':'Compact';$('#milestoneList').hidden=!list;viewport.hidden=list;$('#controls').hidden=list;
 $('#treeView').setAttribute('aria-pressed',String(!list&&mode==='compact'));$('#expandedView').setAttribute('aria-pressed',String(!list&&mode==='expanded'));$('#listView').setAttribute('aria-pressed',String(list));
 if(list)renderList();else update()
}
function modeTo(m){const previous=mode;mode=m;try{localStorage.setItem('uc-tree-view-v2',m)}catch{}switchView(false);if(previous!==m){needsFit=true;render()}}
const options=$('#viewOptions'),searchPanel=$('#searchPanel'),searchToggle=$('#searchToggle');
function closeOptions(refocus=false){if(options.open){options.open=false;if(refocus)$('#viewToggle').focus({preventScroll:true})}}
function setSearch(open,refocus=false){
 searchPanel.hidden=!open;searchToggle.setAttribute('aria-expanded',String(open));
 if(open){closeOptions();$('#findAchievement').focus({preventScroll:true})}
 else{if(query){query='';$('#findAchievement').value='';switchView(false)}if(refocus)searchToggle.focus({preventScroll:true})}
}
searchToggle.onclick=()=>setSearch(searchPanel.hidden,true);
$('#searchClose').onclick=()=>setSearch(false,true);
options.addEventListener('toggle',()=>{if(options.open)hideTooltip()});
document.addEventListener('pointerdown',e=>{if(options.open&&!options.contains(e.target))closeOptions()});
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||dlg.open)return;if(options.open){closeOptions(true);e.preventDefault()}else if(!searchPanel.hidden){setSearch(false,true);e.preventDefault()}});
function chooseView(m){if(query){query='';$('#findAchievement').value=''}setSearch(false);if(m==='list')switchView(true);else modeTo(m);closeOptions(true)}
$('#treeView').onclick=()=>chooseView('compact');$('#expandedView').onclick=()=>chooseView('expanded');$('#listView').onclick=()=>chooseView('list');
$('#findAchievement').oninput=e=>{query=e.target.value.trim().toLowerCase();switchView(true)};
$('#skillJump').onchange=e=>selectSkill(e.target.value);
let saveTimer;
function notifySave(earned=null){const el=$('#save');el.textContent=earned?'Achievement earned · '+earned.name:'Progress saved';el.classList.add('visible');clearTimeout(saveTimer);saveTimer=setTimeout(()=>{el.classList.remove('visible');el.textContent=''},2600)}
function saveState(n,value){
 if(!achievementProgress.canTrack())return;
 const before=progress(n.domain,n).complete;
 if(!achievementProgress.set(n.domain,n,value)){$('#trackingInfo').textContent='Storage unavailable. No changes saved.';return}
 const after=progress(n.domain,n).complete;if(before!==after)achievementMastery.completion(n.domain,n.id,after);render();show(n.id);notifySave(after&&!before?n:null);try{parent.updateProfile?.()}catch{}
}
function show(id){
 const n=byId(id);if(!n)return;const changed=current!==id;current=id;const result=progress(n.domain,n),done=result.complete;
 $('#milestoneBody').hidden=false;$('#guideBody').hidden=true;
 $('#detailIcon').className=done?'done':'ready';$('#detailIcon').innerHTML=frameFor(n,done);
 $('#status').textContent=done?'Achievement earned':n.kind==='final'?'Ultimate title':n.status==='candidate'?'Proposed achievement':n.kind==='convergence'?'Convergence achievement':'Achievement';$('#status').className=done?'done':'ready';
 $('#milestoneTitle').textContent=n.name;$('#milestoneTitle').style.color='';$('#detail').dataset.frame=frameType(n);$('#detail').classList.toggle('done',done);$('#difficulty').textContent=(n.tier==='L'?'Legendary':'Tier '+n.tier)+' · '+n.skill;
 $('#requirement').textContent=n.desc;$('#verification').textContent=n.verification;
 $('#prerequisite').textContent=n.description;$('#related').replaceChildren();
 // The map draws same-lane routes only. Both incoming and outgoing
 // cross-lane/domain progression links remain explicit and directly navigable.
 const relatedIds=new Set([...(n.links||[]),parents[n.id],...ucCatalogue.achievements.filter(a=>a.links?.includes(n.id)||parents[a.id]===n.id).map(a=>a.id)].filter(Boolean));
 const active=new Map(Object.values(trees).flat().map(x=>[x.id,x]));const related=[...relatedIds].map(id=>active.get(id)).filter(Boolean);
 if(related.length){
  const heading=document.createElement('h3');heading.textContent='Related achievements';$('#related').append(heading);
  const local=document.createElement('small');local.textContent='Suggested progression, not prerequisites.';$('#related').append(local)
 }
 for(const target of related){
  const b=document.createElement('button');b.type='button';b.className='uc-related';
  const displayName=target.hidden&&!progress(target.domain,target).complete?'Hidden achievement':target.title;
  const crossDomain=target.domain!==n.domain,crossLane=target.skill!==n.skill||target.discipline!==n.discipline;
  const prefix=crossDomain?domInfo(target.domain)?.label:crossLane?target.discipline:null;
  b.textContent=prefix?prefix+' · '+displayName:displayName;
  b.setAttribute('aria-label','Open '+b.textContent);
  b.onclick=()=>{
   if(selected!=='overview'&&target.domain!==selected)select(target.domain);
   else if(activeSkill&&target.skill!==activeSkill)selectSkill(target.skill);
   focusPoint(graph.positions.get(target.id));show(target.id)
  };
  $('#related').append(b)
 }
 $('#progressLabel').textContent=done?'1 / 1':'0 / 1';$('#milestoneProgress').setAttribute('aria-valuenow',done?100:0);$('#milestoneProgress i').style.width=done?'100%':'0%';$('#milestoneProgress').classList.toggle('earned',done);
 const canTrack=achievementProgress.canTrack();
 $('#trackingInfo').textContent=n.kind==='final'?'Automatically earned when all '+totals().total+' counted achievements are completed.':!canTrack?'Sign in to track your achievement progress.':ucDefinitiveActive?'Synthetic member self-tracking on this device only; not a verified award or production account.':'Self-tracked completion; submit evidence separately for verification.';$('#completionDate').textContent=result.date?'Earned '+result.date:'';
 $('#allTiers').hidden=true;$('#counterForm').hidden=true;
 const action=$('#action');action.hidden=n.kind==='final'||!canTrack;action.disabled=!canTrack;action.textContent=done?'Undo completion':'Mark complete';action.onclick=()=>saveState(n,Number(!done));
 const mastery=$('#defMastery');mastery.hidden=!canTrack||n.kind==='final'||(n.hidden&&!done);
 if(!mastery.hidden){const note=achievementMastery.get(n.domain,n.id),pin=$('#pinToggle'),practice=$('#practiceForm'),hist=$('#historyRows');
  pin.textContent=note.pin?'Unpin achievement':'Pin achievement';pin.setAttribute('aria-pressed',String(note.pin));pin.onclick=()=>{if(achievementMastery.togglePin(n.domain,n.id)){render();show(n.id)}};
  practice.hidden=done;$('#practiceValue').value=note.partial;practice.onsubmit=e=>{e.preventDefault();if(achievementMastery.partial(n.domain,n.id,Number($('#practiceValue').value))){render();show(n.id);notifySave()}};
  if(!done&&note.partial){$('#progressLabel').textContent=note.partial+'% practice';$('#milestoneProgress').setAttribute('aria-valuenow',note.partial);$('#milestoneProgress i').style.width=note.partial+'%'}
  hist.replaceChildren();if(!note.history.length){const li=document.createElement('li');li.textContent='No local history yet.';hist.append(li)}
  for(const event of note.history.slice().reverse()){const li=document.createElement('li');li.textContent=(event.day||'')+' · '+(event.type==='practice'?event.value+'% practice':event.type==='earned'?'Earned':'Completion undone');hist.append(li)}
 }
 const link=$('#guideBtn');link.hidden=n.hidden&&!done;link.href='definitive/guide.html?id='+encodeURIComponent(n.id)+(ucDefinitiveActive&&canTrack?'&member=1':'');link.onclick=null;
 if(!ucDefinitiveActive&&canTrack){link.href='index.html#handbook/'+n.domain+'/'+n.id;link.onclick=e=>{if(parent.openHandbook&&!e.ctrlKey&&!e.metaKey){e.preventDefault();parent.openHandbook(n.domain,n.id)}}}
 const reference=$('#reviewSources');reference.replaceChildren();if(!n.hidden||done){if(n.status==='candidate'){const p=document.createElement('p');p.textContent='Review proposal · not yet a published or verified accomplishment.';reference.append(p)}for(const url of n.sources||[]){if(!url.startsWith('https://'))continue;const a=document.createElement('a');a.href=url;a.textContent='Reference: '+new URL(url).hostname;a.target='_blank';a.rel='noopener noreferrer';reference.append(a)}}
 if(n.hidden&&!done){$('#milestoneTitle').textContent='Hidden achievement';$('#requirement').textContent='Discover this achievement through genuine accomplishments. Its requirement is not displayed while undiscovered.';$('#verification').textContent='Hidden criteria are retained in the catalogue for review; do not infer them from the tree.';$('#prerequisite').textContent='';$('#related').replaceChildren();if(!canTrack||ucDefinitiveActive){action.hidden=true;action.disabled=true}}
 if(changed)$('#milestoneBody').scrollTop=0;
 if(!dlg.open){if(matchMedia('(min-width:1000px)').matches)dlg.show();else dlg.showModal();dlg.scrollTop=0;$('#milestoneBody').scrollTop=0}
}
$('#close').onclick=()=>dlg.close();
dlg.addEventListener('close',()=>{if(!dlg.open)current=null});
matchMedia('(min-width:1000px)').addEventListener('change',()=>{if(dlg.open)dlg.close()});

// Pointer events support mouse dragging, touch dragging and two-finger pinch.
const pointers=new Map();
let moved=false,suppressUntil=0,origin=null;
function local(e){const r=viewport.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
function centerOf(a,b){return{x:(a.x+b.x)/2,y:(a.y+b.y)/2}}
function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
viewport.addEventListener('pointerdown',e=>{
 hideTooltip();
 if(e.button!==0&&e.pointerType!=='touch')return;
 if(!pointers.size){moved=false;suppressUntil=0;origin=local(e)}
 pointers.set(e.pointerId,local(e));
 const target=e.target.closest('.node')||viewport;
 try{target.setPointerCapture(e.pointerId)}catch{}
 if(pointers.size>=2){moved=true;viewport.classList.add('dragging')}
});
viewport.addEventListener('pointermove',e=>{
 if(!pointers.has(e.pointerId))return;
 const prev=pointers.get(e.pointerId),next=local(e);
 if(pointers.size>=2){
  const other=[...pointers].find(([id])=>id!==e.pointerId)[1];
  const oldCenter=centerOf(prev,other),newCenter=centerOf(next,other);
  const diff=distance(prev,other);
  if(diff>0)zoomTo(view.scale*distance(next,other)/diff,oldCenter,newCenter);
 }else{
  if(!moved&&origin&&distance(next,origin)>5)moved=true;
  if(moved){view.x+=next.x-prev.x;view.y+=next.y-prev.y;update()}
 }
 pointers.set(e.pointerId,next);
 if(moved)viewport.classList.add('dragging');
});
function endPointer(e){
 if(!pointers.has(e.pointerId))return;
 pointers.delete(e.pointerId);
 if(moved)suppressUntil=performance.now()+350;
 if(!pointers.size){viewport.classList.remove('dragging');origin=null}
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])viewport.addEventListener(type,endPointer);
viewport.addEventListener('click',e=>{
 if(performance.now()<suppressUntil){e.preventDefault();e.stopImmediatePropagation()}
},true);
viewport.addEventListener('wheel',e=>{
 hideTooltip();
 e.preventDefault();
 const amount=e.deltaMode===1?e.deltaY*16:e.deltaMode===2?e.deltaY*viewport.clientHeight:e.deltaY;
 zoomTo(view.scale*Math.exp(-amount*.0017),local(e));
},{passive:false});
viewport.addEventListener('keydown',e=>{
 if(e.key==='Escape'){hideTooltip();return}
 if(e.target!==viewport)return;
 const step=40;
 if(e.key==='ArrowLeft')view.x+=step;
 else if(e.key==='ArrowRight')view.x-=step;
 else if(e.key==='ArrowUp')view.y+=step;
 else if(e.key==='ArrowDown')view.y-=step;
 else if(e.key==='+'||e.key==='=')zoomTo(view.scale*1.25,center());
 else if(e.key==='-')zoomTo(view.scale/1.25,center());
 else if(e.key==='0')fit(false);
 else return;
 e.preventDefault();update();
});
nodesEl.addEventListener('focusin',e=>{
 const n=e.target.closest('.node');if(!n||!n.matches(':focus-visible')||pointers.size)return;
 const r=n.getBoundingClientRect(),v=viewport.getBoundingClientRect();
 const minX=v.left+12,maxX=v.right-12,minY=v.top+12,maxY=v.bottom-65;
 if(r.left<minX)view.x+=minX-r.left;
 if(r.right>maxX)view.x-=r.right-maxX;
 if(r.top<minY)view.y+=minY-r.top;
 if(r.bottom>maxY)view.y-=r.bottom-maxY;
 update();
});
$('#plus').onclick=()=>zoomTo(view.scale*(selected==='overview'&&view.scale<.4?1.6:1.25),center());
$('#minus').onclick=()=>zoomTo(view.scale/1.25,center());
$('#fit').onclick=()=>fit(true);$('#startView').onclick=()=>fit(false);
let previousSize='';
const observer=new ResizeObserver(()=>{
 const size=viewport.clientWidth+'x'+viewport.clientHeight;
 if(size!==previousSize){previousSize=size;if(needsFit)fit();else update()}
});
observer.observe(viewport);

function label(){
 $('#sound').textContent=sound?'Sound on':'Sound off';$('#sound').setAttribute('aria-pressed',String(sound));
}

function returnToMenu(){
 if(window.parent!==window){
  try{if(typeof parent.returnToMenu==='function'){parent.returnToMenu();return}}catch{}
 }
 location.assign('index.html');
}
function refreshProgress(){
 loadProgress();try{sound=localStorage.getItem(soundKey)!=='off'}catch{}
 label();render();if(dlg.open&&current!==null)show(current);achievementCatalog.refresh();
}
window.addEventListener('storage',e=>{if(e.key===soundKey||ucAllCategories.some(c=>storageKey(c.id)===e.key))refreshProgress()});
dlg.addEventListener('cancel',()=>playClick());
document.addEventListener('click',e=>{
 const button=e.target.closest('button');
 if(!button||button.classList.contains('node'))return;
 if(button.id==='sound'){sound=!sound;label();try{localStorage.setItem(soundKey,sound?'on':'off')}catch{}}
 if(button.id==='return'){playClick();returnToMenu();return}
 playClick();
},true);
try{$('#legacyArchive').hidden=parent.ucLegacyArchiveVisible?.()===false}catch{}
const desktopTabs=matchMedia('(min-width:1000px)');
function orientTabs(){tablist.setAttribute('aria-orientation',desktopTabs.matches?'vertical':'horizontal')}
desktopTabs.addEventListener('change',orientTabs);orientTabs();
tabs();label();const params=new URLSearchParams(location.search),requested=params.get('domain');if(requested&&navigationCategories().some(c=>c.id===requested))selected=requested;updateTabs();render();switchView(false);if(params.get('fit')==='1')requestAnimationFrame(()=>fit(true));const requestedId=params.get('id');if(requestedId&&byId(requestedId))requestAnimationFrame(()=>{const n=byId(requestedId);if(!n.hidden||progress(n.domain,n).complete){focusPoint(graph.positions.get(requestedId));show(requestedId)}});
document.fonts?.ready.then(()=>{if(mode==='expanded'){needsFit=true;render()}});
window.addEventListener('achievementcatalog',()=>{loadProgress();render();if(dlg.open&&current!==null){if(byId(current))show(current);else dlg.close()}});
achievementCatalog.refresh();

