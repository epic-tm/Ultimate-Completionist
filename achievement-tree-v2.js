'use strict';
const $=s=>document.querySelector(s);
const viewport=$('#viewport'),world=$('#world'),nodesEl=$('#nodes'),wires=$('#connections');
const tablist=$('#domains'),dlg=$('#detail');
const legacyKey='uc-intellectual-v1',domainKey='uc-active-domain-v1',soundKey='uc-audio';
let selected='overview',activeSkill='',sound=true;
try{sound=localStorage.getItem(soundKey)!=='off'}catch{}
const {key:storageKey,rank,summary,progress}=achievementProgress;
const loadProgress=()=>achievementProgress.reconcile();
const data=()=>trees[selected]||[];
const byId=id=>data().find(n=>n.id===id);
const status=n=>progress(selected,n).complete?'done':'ready';
const iconFor=n=>pixelIcon(n.symbol,n.color);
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
const tierOrder=['I','II','III','IV','V','L'];
const overviewItems=()=>ucAllCategories.map(d=>({...d,id:d.id,label:d.name}));
function layout(){
 const positions=new Map(),hubs=new Map(),bands=[],lanes=[],columns=[];
 if(selected==='overview'){
  const mobile=viewport.clientWidth<600,cols=mobile?2:4,cellW=mobile?164:202,cellH=mobile?126:154;
  const items=overviewItems(),width=cols*cellW+36,height=Math.ceil(items.length/cols)*cellH+36;
  items.forEach((n,i)=>positions.set(n.id,{x:18+cellW*(i%cols+.5),y:18+cellH*(Math.floor(i/cols)+.5)}));
  return {positions,hubs,bands,lanes,columns,width,height,origin:{x:width/2,y:height/2}};
 }
 const all=data(),nodes=typeof activeSkill!=='undefined'&&activeSkill?all.filter(n=>n.skill===activeSkill):all,d=domInfo(selected),compact=mode==='compact';
 const cardW=compact?52:336,cardH=compact?52:80,gapX=compact?Math.max(52,Math.min(120,Math.round(((viewport.clientWidth||390)-100)/6-52))):56,gapY=compact?24:32;
 const measured=compact?null:typeof measureExpanded==='function'?measureExpanded(nodes):null;
 const nodeH=n=>compact?52:Math.max(cardH,measured?.get(n.id)??(32+22*Math.ceil((n.title||n.name||'').length/26)+22*Math.ceil((n.desc||n.requirement||'').length/26)));
 const pad=26,labelW=0,stepX=cardW+gapX,stepY=cardH+gapY;
 const skillNames=[...new Set([...(d.skills||[]).map(s=>s.name),...nodes.map(n=>n.skill)])];
 let y=20,first=null,maxDepth=0;
 for(const skill of skillNames){
  const group=nodes.filter(n=>n.skill===skill);if(!group.length)continue;
  const byId=new Map(group.map(n=>[n.id,n])),depths=new Map(),visiting=new Set();
  // Links are suggested progression, not unlock prerequisites. Only the layout uses them.
  function depth(n){if(depths.has(n.id))return depths.get(n.id);if(visiting.has(n.id))return 0;visiting.add(n.id);const parents=(n.links||[]).map(id=>byId.get(id)).filter(Boolean);const value=parents.length?1+Math.max(...parents.map(depth)):0;visiting.delete(n.id);depths.set(n.id,value);return value}
  group.forEach(depth);const max=Math.max(...depths.values());maxDepth=Math.max(maxDepth,max);
  const bandStart=y;hubs.set(skill,{x:pad,y:y+14});y+=typeof activeSkill!=='undefined'&&activeSkill?4:40;
  for(const discipline of [...new Set(group.map(n=>n.discipline||'General'))]){
   const list=group.filter(n=>(n.discipline||'General')===discipline),buckets=Array.from({length:max+1},(_,i)=>list.filter(n=>depths.get(n.id)===i));
   const laneTop=y,rows=Math.max(...buckets.map(b=>b.length),1);
   const rowHeights=Array.from({length:rows},(_,row)=>Math.max(cardH,...buckets.map(b=>b[row]?nodeH(b[row]):0)));
   let offset=30;const centres=rowHeights.map(h=>{const cy=offset+h/2;offset+=h+gapY;return cy});
   const lane={skill,discipline,top:laneTop,height:offset,mid:laneTop+centres[0]};lanes.push(lane);
   for(let c=0;c<buckets.length;c++) for(let row=0;row<buckets[c].length;row++){
    const n=buckets[c][row],p={x:pad+cardW/2+c*stepX,y:laneTop+centres[row],h:nodeH(n),rowH:rowHeights[row],lane,c,row};positions.set(n.id,p);if(!first)first=p;
   }
   y+=offset+12;
  }
  bands.push({skill,top:bandStart,height:y-bandStart,count:group.length});y+=20;
 }
 const width=pad*2+cardW+maxDepth*stepX;
 const origin=first?{x:first.x,y:first.y}:{x:width/2,y:32};
 return {positions,hubs,bands,lanes,columns,width,height:y+pad,origin,cardW,cardH,labelW,pad,stepX,stepY};
}
let graph=layout(),view={x:0,y:0,scale:1},scheduled=0,needsFit=true;
const MIN=.48,MAX=1.75;
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
function bounds(){
 const w=viewport.clientWidth,h=viewport.clientHeight;
 view.x=graph.width*view.scale<=w?(w-graph.width*view.scale)/2:clamp(view.x,64-graph.width*view.scale,w-64);
 view.y=graph.height*view.scale<=h-54?(h-54-graph.height*view.scale)/2:clamp(view.y,64-graph.height*view.scale,h-64);
}
function apply(){
 scheduled=0;world.style.transform='translate3d('+view.x+'px,'+view.y+'px,0) scale('+view.scale+')';
 $('#zoom').textContent=Math.round(view.scale*100)+'%';positionTooltip();
 $('#minus').disabled=selected==='overview'||view.scale<=MIN+.001;$('#plus').disabled=selected==='overview'||view.scale>=MAX-.001;
}
function update(){bounds();if(!scheduled)scheduled=requestAnimationFrame(apply)}
function focusPoint(p){if(!p)return;const c=center();view.x=c.x-p.x*view.scale;view.y=c.y-p.y*view.scale;update()}
function entryPoint(){return graph.origin}
function fit(){
 const w=viewport.clientWidth,h=viewport.clientHeight-58;if(w<=0||h<=0){needsFit=true;return}
 // On mobile start at the first unlock rather than the centre of an enormous map.
 if(selected==='overview'){view.scale=Math.min(1,w/Math.max(1,graph.width),h/graph.height);focusPoint(entryPoint())}
 else{view.scale=1;
  // Preserve the skill/discipline labels with the first card on compact phones
  // when both fit. Expanded intentionally favours the full readable card.
  const mobile=viewport.clientWidth<600;
  view.x=mobile?Math.min(12,w/2-graph.origin.x):12;view.y=12;update()}
 needsFit=false;
}
function zoomTo(value,from,to=from){
 if(selected==='overview')return; const next=clamp(value,MIN,MAX),ratio=next/view.scale;
 view.x=to.x-(from.x-view.x)*ratio;view.y=to.y-(from.y-view.y)*ratio;view.scale=next;update();
}
function center(){return{x:viewport.clientWidth/2,y:(viewport.clientHeight-48)/2}}
const ns='http://www.w3.org/2000/svg';
function edge(a,b,kind='normal'){
 if(!a||!b)return;
 const path=document.createElementNS(ns,'path');
 let route;
 if(!a.lane||!b.lane){route='M'+a.x+' '+a.y+' L'+b.x+' '+b.y}
 else{
  // Endpoints at card edges; horizontal segments run through the gutter,
  // never along the middle of intermediate cards.
  const half=graph.cardW/2,ah=a.h/2,bh=b.h/2;
  if(a.lane===b.lane&&a.row===b.row&&Math.abs(a.c-b.c)===1){
   const dir=Math.sign(b.x-a.x);route='M'+(a.x+dir*half)+' '+a.y+' H'+(b.x-dir*half);
  }else if(a.c===b.c&&a.lane===b.lane&&Math.abs(a.row-b.row)===1){
   const dir=Math.sign(b.y-a.y);route='M'+a.x+' '+(a.y+dir*ah)+' V'+(b.y-dir*bh);
  }else{
   const dir=b.x>=a.x?1:-1,ax=a.x+dir*half,bx=b.x-dir*half;
   const gutter=ax+dir*10,endGutter=bx-dir*10;
   const bridge=Math.min(a.y-a.rowH/2,b.y-b.rowH/2)-9;
   route='M'+ax+' '+a.y+' H'+gutter+' V'+bridge+' H'+endGutter+' V'+b.y+' H'+bx;
  }
 }
 path.setAttribute('d',route);path.setAttribute('class','uc-edge '+kind);wires.append(path);
}
function panel(className,style,text=''){
 const e=document.createElement('div');e.className=className;Object.assign(e.style,style);e.textContent=text;nodesEl.append(e);return e;
}
function placed(el,p){el.style.left=p.x+'px';el.style.top=p.y+'px';nodesEl.append(el)}
function totals(){return ucAllCategories.reduce((acc,c)=>{const x=summary(c.id);acc.n+=x.n;acc.total+=x.total;return acc},{n:0,total:0})}
function skillNames(){return selected==='overview'?[]:[...new Set(data().map(n=>n.skill))]}
function selectSkill(skill){
 if(skill&&!skillNames().includes(skill))return;
 if(dlg.open)dlg.close();current=null;activeSkill=skill;query='';$('#findAchievement').value='';setSearch(false);needsFit=true;switchView(false);render();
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
function renderKey(){
 const key=$('#difficultyKey');key.hidden=selected==='overview'||listMode;key.replaceChildren();
 const label=document.createElement('span');label.textContent='Key';key.append(label);
 for(const tier of tierOrder){const chip=document.createElement('span');chip.className='tierKey';chip.textContent=tier;chip.title=tier==='L'?'Legendary':'Tier '+tier;chip.style.setProperty('--tier',ucCatalogue.tiers[tier].color);key.append(chip)}
}
function render(){
 hideTooltip();graph=layout();world.style.width=graph.width+'px';world.style.height=graph.height+'px';wires.setAttribute('viewBox','0 0 '+graph.width+' '+graph.height);wires.replaceChildren();nodesEl.replaceChildren();
 const total=totals(),domain=selected==='overview'?total:summary(selected);
 const scoped=activeSkill?data().filter(n=>n.skill===activeSkill&&n.kind!=='final'):null,shown=scoped?{n:scoped.filter(n=>progress(selected,n).complete).length,total:scoped.length}:domain;
 $('#count').textContent=total.n+' / '+total.total;$('#count').setAttribute('aria-label',total.n+' of '+total.total+' achievements');$('#sample').textContent='Player tier '+rank(total.n/total.total);
 $('#domainTitle').textContent=selected==='overview'?'Achievement Atlas':activeSkill||domInfo(selected).label;
 $('#domainCount').textContent=shown.n+' / '+shown.total+' earned';
 $('.domainProgress').setAttribute('aria-valuenow',Math.floor(shown.n/Math.max(1,shown.total)*100));$('.domainProgress i').style.width=(shown.n/Math.max(1,shown.total)*100)+'%';
 renderSkillNavigation();renderKey();
 if(selected==='overview'){
  for(const n of overviewItems()){
   const p=graph.positions.get(n.id);
   const b=document.createElement('button');b.type='button';b.className='node constellation '+(n.id==='convergence'?'core':'');b.dataset.domain=n.id;b.innerHTML=pixelIcon(n.symbol,n.color)+'<span></span>';b.querySelector('span').textContent=n.label;const info=summary(n.id);const c=document.createElement('small');c.className='overviewCount';c.textContent=info.n+' / '+info.total+' earned';b.append(c);b.onclick=()=>select(n.id);placed(b,p);
  }
 }else{
  const d=domInfo(selected);
  // Branch labels remain free of large enclosing rectangles and tier columns.
  for(const band of graph.bands){
   if(activeSkill)continue;
   const info=data().filter(n=>n.skill===band.skill&&n.kind!=='final'),earned=info.filter(n=>progress(selected,n).complete).length;
   panel('uc-skill-title',{left:graph.pad+'px',top:(band.top+4)+'px'},band.skill+' · '+earned+'/'+info.length);
  }
  for(const lane of graph.lanes){
   panel('uc-lane-label',{left:graph.pad+'px',top:(lane.top+10)+'px'},lane.discipline);
  }
  const linkSet=new Set();
  for(const n of data()){
   const p=graph.positions.get(n.id);if(!p)continue;
   for(const id of n.links){
    const target=graph.positions.get(id);if(!target||target.lane.skill!==p.lane.skill)continue;
    const key=[id,n.id].sort().join(':');if(linkSet.has(key))continue;linkSet.add(key);edge(target,p,target.lane!==p.lane||n.kind==='convergence'?'converge':'normal');
   }
   const b=document.createElement('button');b.type='button';b.className='node '+status(n)+' '+mode+(n.kind==='convergence'?' convergent':'')+(n.kind==='final'?' ultimate':'');b.dataset.id=n.id;b.style.setProperty('--tier',n.color);
   const done=progress(selected,n).complete,name=visibleName(n,done);
   b.dataset.frame=frameType(n);b.dataset.tier=n.tier;
   b.setAttribute('aria-label',name+', '+(n.tier==='L'?'Legendary':'Tier '+n.tier)+(done?', earned':''));
   if(mode==='compact'){b.innerHTML=frameFor(n,done)}else fillCard(b,n,done);
   if(mode==='expanded'){b.classList.add('ucCardFace');b.style.height=p.h+'px'}
   b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')showTooltip(b,n)});
   b.addEventListener('pointerleave',hideTooltip);
   b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))showTooltip(b,n)});
   b.addEventListener('blur',hideTooltip);
   b.onclick=()=>{hideTooltip();playClick();show(n.id)};placed(b,p);
  }
 }
 renderList();if(needsFit)fit();else update();
}
function tabs(){
 tablist.replaceChildren();
 for(const cat of [{id:'overview',name:'Overview',symbol:'star'},...ucAllCategories]){
  const b=document.createElement('button');b.type='button';b.dataset.domain=cat.id;b.id='tab-'+cat.id;b.setAttribute('role','tab');b.setAttribute('aria-controls','panel');b.innerHTML=pixelIcon(cat.id==='convergence'?'cube':cat.symbol,'#ddd')+'<span></span>';b.querySelector('span').textContent=cat.name;b.setAttribute('aria-label',cat.name);b.title=cat.name;b.onclick=()=>select(cat.id);tablist.append(b)
 }updateTabs()
}
function updateTabs(){for(const b of tablist.querySelectorAll('button')){b.setAttribute('aria-selected',String(b.dataset.domain===selected));b.tabIndex=b.dataset.domain===selected?0:-1}$('#panel').setAttribute('aria-labelledby','tab-'+selected);
 const active=$('#tab-'+selected);if(active){const r=active.getBoundingClientRect(),t=tablist.getBoundingClientRect();if(r.left<t.left)tablist.scrollLeft-=t.left-r.left+6;if(r.right>t.right)tablist.scrollLeft+=r.right-t.right+6}}

function select(id){
 if(id!=='overview'&&!Object.hasOwn(trees,id))return;
 if(dlg.open)dlg.close();current=null;selected=id;activeSkill='';query='';$('#findAchievement').value='';setSearch(false);closeOptions();needsFit=true;switchView(false);updateTabs();render()
}
tablist.addEventListener('keydown',e=>{
 const cats=[{id:'overview'},...ucAllCategories],current=cats.findIndex(d=>d.id===selected);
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
 const all=(selected==='overview'?Object.values(trees).flat():data()).filter(n=>!query||[n.hidden&&!progress(n.domain,n).complete?'Hidden achievement':n.name,n.skill,n.discipline,n.domain].join(' ').toLowerCase().includes(query));
 for(const n of all){
  const done=progress(n.domain,n).complete,b=document.createElement('button');b.className='listItem ucCardFace '+(done?'done':'ready');b.type='button';b.dataset.frame=frameType(n);fillCard(b,n,done);b.setAttribute('aria-label',visibleName(n,done)+', '+(n.tier==='L'?'Legendary':'Tier '+n.tier)+(done?', earned':''));
  b.onclick=()=>{if(n.domain!==selected)select(n.domain);show(n.id)};list.append(b)
 }
}
function switchView(list){
 hideTooltip();listMode=list;$('#viewLabel').textContent=list?'Catalogue':mode==='expanded'?'Expanded':'Compact';$('#milestoneList').hidden=!list;viewport.hidden=list;$('#controls').hidden=list;
 $('#treeView').setAttribute('aria-pressed',String(!list&&mode==='compact'));$('#expandedView').setAttribute('aria-pressed',String(!list&&mode==='expanded'));$('#listView').setAttribute('aria-pressed',String(list));
 renderKey();if(list)renderList();else update()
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
function notifySave(){const el=$('#save');el.textContent='Progress saved';el.classList.add('visible');clearTimeout(saveTimer);saveTimer=setTimeout(()=>{el.classList.remove('visible');el.textContent=''},2600)}
function saveState(n,value){
 if(!achievementProgress.set(selected,n,value)){$('#trackingInfo').textContent='Storage unavailable. No changes saved.';return}
 render();show(n.id);notifySave();try{parent.updateProfile?.()}catch{}
}
function show(id){
 const n=byId(id);if(!n)return;current=id;const result=progress(selected,n),done=result.complete;
 $('#milestoneBody').hidden=false;$('#guideBody').hidden=true;
 $('#detailIcon').className=done?'done':'ready';$('#detailIcon').innerHTML=frameFor(n,done);
 $('#status').textContent=done?'Achievement earned':n.kind==='final'?'Ultimate title':n.kind==='convergence'?'Convergence achievement':'Achievement';$('#status').className=done?'done':'ready';
 $('#milestoneTitle').textContent=n.name;$('#milestoneTitle').style.color='';$('#detail').dataset.frame=frameType(n);$('#detail').classList.toggle('done',done);$('#difficulty').textContent=(n.tier==='L'?'Legendary':'Tier '+n.tier)+' · '+n.skill;
 $('#requirement').textContent=n.desc;$('#verification').textContent=n.verification;
 $('#prerequisite').textContent=n.description;$('#related').replaceChildren();
 // The map draws same-lane routes only. Both incoming and outgoing
 // cross-lane/domain progression links remain explicit and directly navigable.
 const relatedIds=new Set([...(n.links||[]),...ucCatalogue.achievements.filter(a=>a.links?.includes(n.id)).map(a=>a.id)]);
 const related=[...relatedIds].map(id=>ucById[id]).filter(Boolean);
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
   if(target.domain!==selected)select(target.domain);
   else if(activeSkill&&target.skill!==activeSkill)selectSkill(target.skill);
   focusPoint(graph.positions.get(target.id));show(target.id)
  };
  $('#related').append(b)
 }
 $('#progressLabel').textContent=done?'1 / 1':'0 / 1';$('#milestoneProgress').setAttribute('aria-valuenow',done?100:0);$('#milestoneProgress i').style.width=done?'100%':'0%';$('#milestoneProgress').classList.toggle('earned',done);
 $('#trackingInfo').textContent=n.kind==='final'?'Automatically earned when all '+totals().total+' counted achievements are completed.':'Self-tracked completion; submit evidence separately for verification.';$('#completionDate').textContent=result.date?'Earned '+result.date:'';
 $('#allTiers').hidden=true;$('#counterForm').hidden=true;
 const action=$('#action');action.hidden=n.kind==='final';action.textContent=done?'Undo completion':'Mark complete';action.onclick=()=>saveState(n,Number(!done));
 const link=$('#guideBtn');link.href='index.html#handbook/'+selected+'/'+n.id;link.onclick=e=>{if(parent.openHandbook&&!e.ctrlKey&&!e.metaKey){e.preventDefault();parent.openHandbook(selected,n.id)}};
 if(!dlg.open){if(matchMedia('(min-width:1000px)').matches)dlg.show();else dlg.showModal();dlg.scrollTop=0}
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
 else if(e.key==='0')fit();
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
$('#plus').onclick=()=>zoomTo(view.scale*1.25,center());
$('#minus').onclick=()=>zoomTo(view.scale/1.25,center());
$('#fit').onclick=fit;
let previousSize='';
const observer=new ResizeObserver(()=>{
 const size=viewport.clientWidth+'x'+viewport.clientHeight;
 if(size!==previousSize){previousSize=size;if(selected==='overview'){const isMobile=viewport.clientWidth<600,wasMobile=graph.width<500;if(isMobile!==wasMobile){needsFit=true;render();return}}if(needsFit||selected==='overview')fit();else update()}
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
tabs();label();render();switchView(false);
document.fonts?.ready.then(()=>{if(mode==='expanded'&&selected!=='overview'){needsFit=true;render()}});
window.addEventListener('achievementcatalog',()=>{loadProgress();render();if(dlg.open&&current!==null){if(byId(current))show(current);else dlg.close()}});
achievementCatalog.refresh();

