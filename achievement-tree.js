'use strict';
const $=s=>document.querySelector(s);
const viewport=$('#viewport'),world=$('#world'),nodesEl=$('#nodes'),wires=$('#connections');
const tablist=$('#domains'),dlg=$('#detail');
const legacyKey='uc-intellectual-v1',domainKey='uc-active-domain-v1',soundKey='uc-audio';
let selected='intellectual',sound=true;
try{
 const remembered=localStorage.getItem(domainKey);
 if(Object.hasOwn(trees,remembered))selected=remembered;
 sound=localStorage.getItem(soundKey)!=='off';
}catch{}
const completion=new Map();
const storageKey=achievementProgress.key;
function loadProgress(){
 achievementProgress.reconcile();
 for(const {id} of categories)completion.set(id,achievementProgress.saved(id));
}
loadProgress();
const data=()=>trees[selected];
const done=()=>completion.get(selected);
const byId=id=>data().find(node=>node.id===id);
const secret=node=>node.hidden&&!done().has(node.id)&&(node.parent===null||!done().has(node.parent));
const status=node=>done().has(node.id)?'done':secret(node)?'secret':node.parent===null||done().has(node.parent)?'ready':'locked';
const iconFor=node=>secret(node)?'<b class="secretIcon">?</b>':node.legacy?legacyIcon(node.id):pixelIcon(node.symbol,node.color);
const nameFor=node=>secret(node)?'Hidden milestone':node.name;
let current=null, listMode=false;
// Lay out trees automatically, using leaves as rows and the depth as the column.
// Integer positions keep the orthogonal edges and node frames aligned.
function layout(items){
 const children=new Map(items.map(n=>[n.id,[]]));
 for(const node of items)if(node.parent!==null)children.get(node.parent)?.push(node);
 const positions=new Map(),dx=184,dy=132,marginX=88,marginY=70;
 let row=0,maxDepth=0;
 function visit(node,depth){
  maxDepth=Math.max(maxDepth,depth);
  const kids=children.get(node.id);
  let y;
  if(kids.length){
   const rows=kids.map(child=>visit(child,depth+1));
   y=(rows[0]+rows[rows.length-1])/2;
  }else y=row++*dy;
  positions.set(node.id,{x:marginX+depth*dx,y:marginY+y});
  return y;
 }
 for(const root of items.filter(n=>n.parent===null))visit(root,0);
 return{positions,width:marginX*2+maxDepth*dx,height:marginY*2+Math.max(0,row-1)*dy+28};
}
let graph=layout(data()),view={x:0,y:0,scale:1},scheduled=0,needsFit=true;
const MIN=.28,MAX=2.6;
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
function bounds(){
 const w=viewport.clientWidth,h=viewport.clientHeight;
 view.x=clamp(view.x,64-graph.width*view.scale,w-64);
 view.y=clamp(view.y,64-graph.height*view.scale,h-64);
}
function apply(){
 scheduled=0;
 world.style.transform='translate3d('+view.x+'px,'+view.y+'px,0) scale('+view.scale+')';
 $('#zoom').textContent=Math.round(view.scale*100)+'%';
 $('#minus').disabled=view.scale<=MIN+.001;
 $('#plus').disabled=view.scale>=MAX-.001;
}
function update(){bounds();if(!scheduled)scheduled=requestAnimationFrame(apply)}
function fit(){
 const w=viewport.clientWidth,h=viewport.clientHeight-58;
 if(w<=0||h<=0){needsFit=true;return}
 view.scale=clamp(Math.min((w-22)/graph.width,(h-18)/graph.height,1.3),MIN,MAX);
 view.x=(w-graph.width*view.scale)/2;
 view.y=(h-graph.height*view.scale)/2;
 needsFit=false;update();
}
function zoomTo(value,from,to=from){
 const next=clamp(value,MIN,MAX),ratio=next/view.scale;
 view.x=to.x-(from.x-view.x)*ratio;view.y=to.y-(from.y-view.y)*ratio;view.scale=next;update();
}
function center(){return{x:viewport.clientWidth/2,y:(viewport.clientHeight-48)/2}}
const ns='http://www.w3.org/2000/svg';
function render(){
 graph=layout(data());
 world.style.width=graph.width+'px';world.style.height=graph.height+'px';
 wires.setAttribute('viewBox','0 0 '+graph.width+' '+graph.height);
 wires.replaceChildren();nodesEl.replaceChildren();
 let completed=0;
 for(const node of data()){
  const st=status(node),p=graph.positions.get(node.id);
  if(st==='done')completed++;
  if(node.parent!==null){
   const q=graph.positions.get(node.parent),start=q.x+36,end=p.x-36,mid=(start+end)/2;
   for(const width of [9,3]){
    const path=document.createElementNS(ns,'path');
    path.setAttribute('d','M'+start+' '+q.y+' H'+mid+' V'+p.y+' H'+end);
    path.setAttribute('fill','none');path.setAttribute('stroke-width',width);
    path.setAttribute('stroke',width===9?'#08080b':st==='done'?'#ffcf56':st==='ready'?'#d7d7dc':'#57575e');
    wires.append(path);
   }
  }
  const button=document.createElement('button');button.type='button';
  button.className='node '+st;button.dataset.id=String(node.id);
  button.style.left=p.x+'px';button.style.top=p.y+'px';
  button.setAttribute('aria-label',nameFor(node)+', '+({done:'completed',ready:'available',locked:'locked',secret:'hidden'}[st]));
  button.innerHTML=iconFor(node)+'<span></span>';
  button.querySelector('span').textContent=nameFor(node);
  button.addEventListener('click',()=>{playClick();show(node.id)});
  nodesEl.append(button);
 }
 const total=categories.reduce((sum,c)=>sum+trees[c.id].length,0);
 const earned=categories.reduce((sum,c)=>sum+trees[c.id].filter(n=>completion.get(c.id).has(n.id)).length,0);
 $('#count').textContent=earned+' / '+total+' earned';
 $('#sample').textContent=achievementCatalog.loaded?'Catalog online · sample milestones':'Sample milestones';
 $('#domainTitle').textContent=categories.find(c=>c.id===selected).name;
 $('#domainCount').textContent=completed+' / '+data().length+' complete';
 const percent=Math.round(completed/data().length*100);
 $('.domainProgress').setAttribute('aria-valuenow',percent);
 $('.domainProgress i').style.width=percent+'%';
 renderList();
 if(needsFit)fit();else update();
}
function tabs(){
 tablist.replaceChildren();
 for(const cat of categories){
  const button=document.createElement('button');button.type='button';
  button.id='tab-'+cat.id;button.dataset.domain=cat.id;
  button.setAttribute('role','tab');button.setAttribute('aria-controls','panel');
  button.innerHTML=pixelIcon(cat.symbol,cat.color)+'<span></span>';
  button.querySelector('span').textContent=cat.name;
  button.addEventListener('click',()=>select(cat.id));
  tablist.append(button);
 }
 updateTabs();
}
function updateTabs(){
 for(const el of tablist.querySelectorAll('button')){
  const active=el.dataset.domain===selected;
  el.setAttribute('aria-selected',String(active));el.tabIndex=active?0:-1;
 }
 $('#panel').setAttribute('aria-labelledby','tab-'+selected);
}
function select(id){
 if(!Object.hasOwn(trees,id)||id===selected)return;
 if(dlg.open)dlg.close();current=null;
 selected=id;needsFit=true;try{localStorage.setItem(domainKey,id)}catch{}
 updateTabs();render();
}
tablist.addEventListener('keydown',e=>{
 const current=categories.findIndex(d=>d.id===selected);
 let next;
 if(e.key==='ArrowRight')next=(current+1)%categories.length;
 else if(e.key==='ArrowLeft')next=(current+categories.length-1)%categories.length;
 else if(e.key==='Home')next=0;
 else if(e.key==='End')next=categories.length-1;
 else return;
 e.preventDefault();select(categories[next].id);$('#tab-'+selected).focus();playClick();
});
function renderList(){
 const list=$('#milestoneList');list.replaceChildren();
 for(const node of data()){
  const st=status(node),result=achievementProgress.progress(selected,node);
  const el=document.createElement('button');el.className='listItem '+st;el.type='button';
  el.innerHTML='<span class="listIcon">'+iconFor(node)+'</span><span class="listText"><strong></strong><small></small></span><span class="listValue"></span>';
  el.querySelector('strong').textContent=nameFor(node);
  el.querySelector('small').textContent=secret(node)?'Discover a previous milestone':node.desc;
  el.querySelector('.listValue').textContent=st==='done'?'Earned':st==='secret'?'Hidden':st==='locked'?'Locked':Math.round(result.ratio*100)+'%';
  el.onclick=()=>show(node.id);list.append(el);
 }
}
function switchView(list){
 listMode=list;$('#milestoneList').hidden=!list;viewport.hidden=list;$('#controls').hidden=list;
 $('#treeView').setAttribute('aria-pressed',String(!list));$('#listView').setAttribute('aria-pressed',String(list));
 if(!list)fit();
}
$('#treeView').onclick=()=>switchView(false);$('#listView').onclick=()=>switchView(true);
function saveState(node,complete,value){
 const ok=achievementProgress.set(selected,node,complete,value);
 $('#save').textContent=ok?'Progress saved on this device':'Browser storage unavailable';
 loadProgress();render();
 try{parent.updateProfile?.()}catch{}
}
function show(id){
 const node=byId(id);if(!node)return;
 current=id;
 const st=status(node),hidden=secret(node),result=achievementProgress.progress(selected,node), dependent=data().some(n=>n.parent===id&&done().has(n.id));
 $('#milestoneBody').hidden=false;$('#guideBody').hidden=true;
 $('#detailIcon').className=st;$('#detailIcon').innerHTML=iconFor(node);
 $('#status').textContent={done:'Milestone earned',locked:'Locked',secret:'Undiscovered',ready:'Milestone'}[st];
 $('#status').className=st;
 $('#milestoneTitle').textContent=nameFor(node);
 $('#difficulty').textContent=hidden?'':('Difficulty '+(node.difficulty||'—'));
 $('#requirement').textContent=hidden?'Complete the preceding milestone to reveal this challenge.':node.desc;
 $('#prerequisite').textContent=st==='locked'?'Requires '+byId(node.parent).name:dependent?'Undo later completed milestones first.':'';
 $('#progressLabel').textContent=hidden?'—':Math.round(result.ratio*100)+'%';
 const ratio=hidden?0:Math.round(result.ratio*100);
 $('#milestoneProgress').setAttribute('aria-valuenow',ratio);$('#milestoneProgress i').style.width=ratio+'%';
 $('#milestoneProgress').classList.toggle('earned',result.complete);
 $('#trackingInfo').textContent=hidden?'':result.kind==='record'?'Best saved result: '+result.value+' / '+result.target+' '+result.unit+' · Updates from Profile records':result.kind==='counter'?result.value+' / '+result.target+' '+result.unit:'Mark complete after meeting the requirement.';
 $('#completionDate').textContent=result.complete?(result.date?'Earned '+result.date:'Earned before this update'):'';
 const form=$('#counterForm');form.hidden=hidden||st==='locked'||result.kind!=='counter'||result.complete;
 $('#counterValue').value=result.value;
 form.onsubmit=e=>{e.preventDefault();const n=$('#counterValue').valueAsNumber;if(!Number.isFinite(n)||n<0)return;saveState(node,n>=result.target,n);show(id)};
 const action=$('#action');action.hidden=hidden||st==='locked'||dependent||(result.kind==='record'&&result.met&&result.complete);
 action.textContent=st==='done'?'Undo completion':'Mark complete';
 action.onclick=()=>{if(status(node)==='locked'||secret(node)||dependent)return;saveState(node,!result.complete,result.kind==='counter'?(result.complete?0:result.target):undefined);show(id)};
 $('#guideBtn').hidden=hidden;
 $('#guideBtn').onclick=()=>{
  const steps=$('#guideSteps');steps.replaceChildren();
  for(const step of node.guide||[]){const li=document.createElement('li');li.textContent=step;steps.append(li)}
  $('#milestoneBody').hidden=true;$('#guideBody').hidden=false;$('#guideBack').focus();
 };
 $('#guideBack').onclick=()=>show(id);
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
 if(size!==previousSize){previousSize=size;fit()}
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
window.addEventListener('storage',e=>{if(e.key===achievementProgress.metaKey||e.key===soundKey||categories.some(c=>storageKey(c.id)===e.key))refreshProgress()});
dlg.addEventListener('cancel',()=>playClick());
document.addEventListener('click',e=>{
 const button=e.target.closest('button');
 if(!button||button.classList.contains('node'))return;
 if(button.id==='sound'){sound=!sound;label();try{localStorage.setItem(soundKey,sound?'on':'off')}catch{}}
 if(button.id==='return'){playClick();returnToMenu();return}
 playClick();
},true);
tabs();label();render();
window.addEventListener('achievementcatalog',()=>{loadProgress();render();if(dlg.open&&current!==null){if(byId(current))show(current);else dlg.close()}});
achievementCatalog.refresh();
