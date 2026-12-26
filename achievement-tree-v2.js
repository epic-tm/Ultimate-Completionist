'use strict';
const $=s=>document.querySelector(s);
const viewport=$('#viewport'),world=$('#world'),nodesEl=$('#nodes'),wires=$('#connections');
const tablist=$('#domains'),dlg=$('#detail');
const legacyKey='uc-intellectual-v1',domainKey='uc-active-domain-v1',soundKey='uc-audio';
let selected='overview',sound=true;
try{sound=localStorage.getItem(soundKey)!=='off'}catch{}
const {key:storageKey,rank,summary,progress}=achievementProgress;
const loadProgress=()=>achievementProgress.reconcile();
const data=()=>trees[selected]||[];
const byId=id=>data().find(n=>n.id===id);
const status=n=>progress(selected,n).complete?'done':'ready';
const iconFor=n=>pixelIcon(n.symbol,n.color);
let current=null,listMode=false,mode='compact',query='';
try{if(localStorage.getItem('uc-tree-view-v2')==='expanded')mode='expanded'}catch{}
const domInfo=id=>ucCatalogue.domains.find(d=>d.id===id);
const overviewItems=()=>ucAllCategories.map((d,i)=>({...d,id:d.id,label:d.name,x:d.id==='convergence'?0:Math.round(244*Math.cos(-Math.PI/2+i*2*Math.PI/7)),y:d.id==='convergence'?0:Math.round(244*Math.sin(-Math.PI/2+i*2*Math.PI/7))}));
function layout(){
 const positions=new Map(),hubs=new Map();
 if(selected==='overview'){
  for(const n of overviewItems())positions.set(n.id,{x:n.x+340,y:n.y+340});
  return {positions,hubs,width:680,height:680,origin:{x:340,y:340}};
 }
 const nodes=data(),d=domInfo(selected);
 const raw=nodes.map(n=>n.position[mode]);
 const sx=(d.skills||[]).filter(s=>s.position).map(s=>s.position[mode]);
 const all=[...raw,...sx,[0,0]];
 const pad=mode==='expanded'?170:90;
 const minX=Math.min(...all.map(x=>x[0]))-pad,minY=Math.min(...all.map(x=>x[1]))-pad;
 const maxX=Math.max(...all.map(x=>x[0]))+pad,maxY=Math.max(...all.map(x=>x[1]))+pad;
 nodes.forEach(n=>positions.set(n.id,{x:n.position[mode][0]-minX,y:n.position[mode][1]-minY}));
 (d.skills||[]).filter(s=>s.position).forEach(s=>hubs.set(s.name,{x:s.position[mode][0]-minX,y:s.position[mode][1]-minY}));
 return {positions,hubs,width:maxX-minX,height:maxY-minY,origin:{x:-minX,y:-minY}};
}
let graph=layout(),view={x:0,y:0,scale:1},scheduled=0,needsFit=true;
const MIN=.75,MAX=1.75;
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
function bounds(){
 const w=viewport.clientWidth,h=viewport.clientHeight;
 view.x=clamp(view.x,64-graph.width*view.scale,w-64);
 view.y=clamp(view.y,64-graph.height*view.scale,h-64);
}
function apply(){
 scheduled=0;world.style.transform='translate3d('+view.x+'px,'+view.y+'px,0) scale('+view.scale+')';
 $('#zoom').textContent=Math.round(view.scale*100)+'%';
 $('#minus').disabled=selected==='overview'||view.scale<=MIN+.001;$('#plus').disabled=selected==='overview'||view.scale>=MAX-.001;
}
function update(){bounds();if(!scheduled)scheduled=requestAnimationFrame(apply)}
function focusPoint(p){const c=center();view.x=c.x-p.x*view.scale;view.y=c.y-p.y*view.scale;update()}
function entryPoint(){
 if(mode==='expanded'&&selected!=='overview'&&selected!=='convergence'){const first=data().find(n=>n.kind==='achievement')||data()[0];if(first)return graph.positions.get(first.id)}
 return graph.origin;
}
function fit(){
 const w=viewport.clientWidth,h=viewport.clientHeight-58;if(w<=0||h<=0){needsFit=true;return}
 view.scale=selected==='overview'?Math.min(1,Math.min(w,h)/680):1;focusPoint(entryPoint());needsFit=false;
}
function zoomTo(value,from,to=from){
 if(selected==='overview')return; const next=clamp(value,MIN,MAX),ratio=next/view.scale;
 view.x=to.x-(from.x-view.x)*ratio;view.y=to.y-(from.y-view.y)*ratio;view.scale=next;update();
}
function center(){return{x:viewport.clientWidth/2,y:(viewport.clientHeight-48)/2}}
const ns='http://www.w3.org/2000/svg';
function edge(a,b,kind='normal'){
 if(!a||!b)return;const path=document.createElementNS(ns,'path');path.setAttribute('d','M'+a.x+' '+a.y+' L'+b.x+' '+b.y);path.setAttribute('class','uc-edge '+kind);wires.append(path);
}
function placed(el,p){el.style.left=p.x+'px';el.style.top=p.y+'px';nodesEl.append(el)}
function totals(){return ucAllCategories.reduce((acc,c)=>{const x=summary(c.id);acc.n+=x.n;acc.total+=x.total;return acc},{n:0,total:0})}
function render(){
 graph=layout();world.style.width=graph.width+'px';world.style.height=graph.height+'px';wires.setAttribute('viewBox','0 0 '+graph.width+' '+graph.height);wires.replaceChildren();nodesEl.replaceChildren();
 const total=totals(),domain=selected==='overview'?total:summary(selected);
 $('#count').textContent=total.n+' / '+total.total+' achievements';$('#sample').textContent='Player tier '+rank(total.n/total.total);
 $('#domainTitle').textContent=selected==='overview'?'Achievement Constellation':domInfo(selected).label;
 $('#domainCount').textContent=domain.n+' / '+domain.total+' earned';
 $('.domainProgress').setAttribute('aria-valuenow',Math.floor(domain.n/domain.total*100));$('.domainProgress i').style.width=(domain.n/domain.total*100)+'%';
 $('#skillJump').hidden=selected==='overview'||selected==='convergence';$('#skillJump').replaceChildren(new Option('Jump to skill',''));
 if(selected==='overview'){
  for(const n of overviewItems()){
   const p=graph.positions.get(n.id);if(n.id!=='convergence')edge(graph.origin,p,'branch');
   const b=document.createElement('button');b.type='button';b.className='node constellation '+(n.id==='convergence'?'core':'');b.dataset.domain=n.id;b.innerHTML=pixelIcon(n.symbol,n.color)+'<span></span>';b.querySelector('span').textContent=n.label;b.onclick=()=>select(n.id);placed(b,p);
  }
 }else{
  const d=domInfo(selected);
  if(selected!=='convergence'){
   const root=document.createElement('div');root.className='uc-root';root.innerHTML=pixelIcon(d.icon,'#fff')+'<span></span>';root.querySelector('span').textContent=d.label;placed(root,graph.origin);
   for(const [name,p] of graph.hubs){edge(graph.origin,p,'branch');const label=document.createElement('div');label.className='uc-skill';label.textContent=name;placed(label,p);$('#skillJump').add(new Option(name,name));}
  }
  for(const n of data()){
   const p=graph.positions.get(n.id);
   if(selected==='convergence'){if(n.kind!=='final')edge(p,graph.origin,'converge')}
   else{const connected=n.links.filter(id=>graph.positions.has(id));if(connected.length)for(const id of connected)edge(graph.positions.get(id),p,n.kind==='convergence'?'converge':'normal');else edge(graph.hubs.get(n.skill)||graph.origin,p,'normal')}
   const b=document.createElement('button');b.type='button';b.className='node '+status(n)+' '+mode+(n.kind==='convergence'?' convergent':'')+(n.kind==='final'?' ultimate':'');b.dataset.id=n.id;b.style.setProperty('--tier',n.color);
   const name=n.hidden&&!progress(selected,n).complete?'Hidden achievement':n.name;
   b.setAttribute('aria-label',name+', '+(n.tier==='L'?'Legendary':'Tier '+n.tier));b.title=name+' — '+(n.hidden&&!progress(selected,n).complete?'Tap to discover':n.desc);
   b.innerHTML=(n.hidden&&!progress(selected,n).complete?'<i class="secretIcon">?</i>':iconFor(n))+'<span class="nodeName"></span><small class="nodeDescription"></small>';
   b.querySelector('.nodeName').textContent=name;b.querySelector('.nodeDescription').textContent=n.hidden&&!progress(selected,n).complete?'Discover this challenge':n.desc;
   b.onclick=()=>{playClick();show(n.id)};placed(b,p);
  }
 }
 paintBlocks(selected);renderList();if(needsFit)fit();else update();
}
function tabs(){
 tablist.replaceChildren();
 for(const cat of [{id:'overview',name:'Overview',symbol:'star'},...ucAllCategories]){
  const b=document.createElement('button');b.type='button';b.dataset.domain=cat.id;b.id='tab-'+cat.id;b.setAttribute('role','tab');b.setAttribute('aria-controls','panel');b.innerHTML=pixelIcon(cat.symbol,'#ddd')+'<span></span>';b.querySelector('span').textContent=cat.name;b.onclick=()=>select(cat.id);tablist.append(b)
 }updateTabs()
}
function updateTabs(){for(const b of tablist.querySelectorAll('button')){b.setAttribute('aria-selected',String(b.dataset.domain===selected));b.tabIndex=b.dataset.domain===selected?0:-1}$('#panel').setAttribute('aria-labelledby','tab-'+selected)}
function select(id){
 if(id!=='overview'&&!Object.hasOwn(trees,id))return;
 if(dlg.open)dlg.close();current=null;selected=id;query='';$('#findAchievement').value='';needsFit=true;switchView(false);updateTabs();render()
}
tablist.addEventListener('keydown',e=>{
 const cats=[{id:'overview'},...ucAllCategories],current=cats.findIndex(d=>d.id===selected);
 let next;
 if(e.key==='ArrowRight')next=(current+1)%cats.length;
 else if(e.key==='ArrowLeft')next=(current+cats.length-1)%cats.length;
 else if(e.key==='Home')next=0;
 else if(e.key==='End')next=cats.length-1;
 else return;
 e.preventDefault();select(cats[next].id);$('#tab-'+selected).focus();playClick();
});
function renderList(){
 const list=$('#milestoneList');list.replaceChildren();
 const all=(selected==='overview'?Object.values(trees).flat():data()).filter(n=>!query||[n.name,n.skill,n.discipline,n.domain].join(' ').toLowerCase().includes(query));
 for(const n of all){
  const done=progress(n.domain,n).complete,b=document.createElement('button');b.className='listItem '+(done?'done':'ready');b.type='button';b.innerHTML='<span class="listIcon">'+iconFor(n)+'</span><span class="listText"><strong></strong><small></small></span><span class="listValue"></span>';
  b.querySelector('strong').textContent=n.hidden&&!done?'Hidden achievement':n.name;b.querySelector('strong').style.color=n.color;b.querySelector('small').textContent=n.hidden&&!done?'Tap to discover':n.desc;b.querySelector('.listValue').textContent=done?'Earned':n.tier==='L'?'Legendary':'Tier '+n.tier;
  b.onclick=()=>{if(n.domain!==selected)select(n.domain);show(n.id)};list.append(b)
 }
}
function switchView(list){
 listMode=list;$('#milestoneList').hidden=!list;viewport.hidden=list;$('#controls').hidden=list;
 $('#treeView').setAttribute('aria-pressed',String(!list&&mode==='compact'));$('#expandedView').setAttribute('aria-pressed',String(!list&&mode==='expanded'));$('#listView').setAttribute('aria-pressed',String(list));
 if(list)renderList();else update()
}
function modeTo(m){const previous=mode;mode=m;try{localStorage.setItem('uc-tree-view-v2',m)}catch{}switchView(false);if(previous!==m){needsFit=true;render()}}
$('#treeView').onclick=()=>modeTo('compact');$('#expandedView').onclick=()=>modeTo('expanded');$('#listView').onclick=()=>switchView(true);
$('#findAchievement').oninput=e=>{query=e.target.value.trim().toLowerCase();switchView(true)};
$('#skillJump').onchange=e=>{const skill=e.target.value,first=mode==='expanded'&&data().find(n=>n.skill===skill);const p=first?graph.positions.get(first.id):graph.hubs.get(skill);if(p){switchView(false);focusPoint(p)}};
function saveState(n,value){
 if(!achievementProgress.set(selected,n,value)){$('#trackingInfo').textContent='Storage unavailable. No changes saved.';return}
 render();show(n.id);try{parent.updateProfile?.()}catch{}
}
function show(id){
 const n=byId(id);if(!n)return;current=id;const result=progress(selected,n),done=result.complete;
 $('#milestoneBody').hidden=false;$('#guideBody').hidden=true;
 $('#detailIcon').className=done?'done':'ready';$('#detailIcon').innerHTML=iconFor(n);
 $('#status').textContent=done?'Achievement earned':n.kind==='final'?'Ultimate title':n.kind==='convergence'?'Convergence achievement':'Achievement';$('#status').className=done?'done':'ready';
 $('#milestoneTitle').textContent=n.name;$('#milestoneTitle').style.color=n.color;$('#difficulty').textContent=(n.tier==='L'?'Legendary':'Tier '+n.tier)+' · '+n.skill;
 $('#requirement').textContent=n.desc;$('#verification').textContent=n.verification;
 $('#prerequisite').textContent=n.description;$('#related').replaceChildren();
 for(const link of n.links){const target=ucById[link];if(!target)continue;const b=document.createElement('button');b.className='uc-related';b.textContent=target.title;b.onclick=()=>{select(target.domain);focusPoint(graph.positions.get(target.id));show(target.id)};$('#related').append(b)}
 $('#progressLabel').textContent=done?'1 / 1':'0 / 1';$('#milestoneProgress').setAttribute('aria-valuenow',done?100:0);$('#milestoneProgress i').style.width=done?'100%':'0%';$('#milestoneProgress').classList.toggle('earned',done);
 $('#trackingInfo').textContent=n.kind==='final'?'Automatically earned when all 166 achievements are completed.':'Self-tracked completion; submit evidence separately for verification.';$('#completionDate').textContent=result.date?'Earned '+result.date:'';
 $('#allTiers').hidden=true;$('#counterForm').hidden=true;
 const action=$('#action');action.hidden=n.kind==='final';action.textContent=done?'Undo completion':'Mark complete';action.onclick=()=>saveState(n,Number(!done));
 const link=$('#guideBtn');link.href='index.html#handbook/'+selected+'/'+n.id;link.onclick=e=>{if(parent.openHandbook&&!e.ctrlKey&&!e.metaKey){e.preventDefault();parent.openHandbook(selected,n.id)}};
 if(!dlg.open){if(matchMedia('(min-width:1000px)').matches)dlg.show();else dlg.showModal()}
}
$('#close').onclick=()=>dlg.close();
dlg.addEventListener('close',()=>{current=null});
matchMedia('(min-width:1000px)').addEventListener('change',()=>{if(dlg.open)dlg.close()});

// Pointer events support mouse dragging, touch dragging and two-finger pinch.
const pointers=new Map();
let moved=false,suppressUntil=0,origin=null;
function local(e){const r=viewport.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
function centerOf(a,b){return{x:(a.x+b.x)/2,y:(a.y+b.y)/2}}
function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
viewport.addEventListener('pointerdown',e=>{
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
 e.preventDefault();
 const amount=e.deltaMode===1?e.deltaY*16:e.deltaMode===2?e.deltaY*viewport.clientHeight:e.deltaY;
 zoomTo(view.scale*Math.exp(-amount*.0017),local(e));
},{passive:false});
viewport.addEventListener('keydown',e=>{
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
 if(size!==previousSize){previousSize=size;if(needsFit||selected==='overview')fit();else update()}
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
tabs();label();render();switchView(false);
window.addEventListener('achievementcatalog',()=>{loadProgress();render();if(dlg.open&&current!==null){if(byId(current))show(current);else dlg.close()}});
achievementCatalog.refresh();

// Original 16-pixel block patterns for each domain.
function paintBlocks(domain){
 const stage=$('#stage');if(stage.dataset.block===domain)return;
 stage.dataset.block=domain;
 const tile=document.createElement('canvas');tile.width=tile.height=64;
 const ctx=tile.getContext('2d');
 let seed=2983;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const tint=[98,99,104];
 function rect(x,y,w,h,light){
  ctx.fillStyle='rgb('+tint.map(c=>Math.round(c*light)).join(',')+')';ctx.fillRect(x,y,w,h);
 }
 rect(0,0,64,64,.1);
 for(let y=0;y<64;y+=16)for(let x=0;x<64;x+=16){
  rect(x,y,15,15,.24+rand()*.1);
  for(let i=0;i<42;i++)rect(x+Math.floor(rand()*13),y+Math.floor(rand()*15),1+Math.floor(rand()*3),1,.2+rand()*.2);
  if(domain==='physical'||domain==='practical'){
   for(let j=0;j<15;j+=5){rect(x,y+j,15,1,.14);rect(x+(j===5?4:10),y+j,1,5,.14)}
  }else if(domain==='dexterity'){
   for(let j=0;j<15;j+=5){rect(x,y+j,15,1,.14);rect(x+1,y+j+1,13,1,.42)}
  }else if(domain==='strategic'){
   rect(x,y,7,7,.42);rect(x+8,y+8,7,7,.42)
  }else{
   for(let i=0;i<4;i++){const u=x+1+Math.floor(rand()*11),v=y+2+Math.floor(rand()*10);rect(u,v,2,2,.52);rect(u+1,v-1,2,2,.77)}
  }
 }
 stage.style.setProperty('--blocks','url('+tile.toDataURL()+')');
}

