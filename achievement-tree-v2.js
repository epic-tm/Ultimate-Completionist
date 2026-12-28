'use strict';
if(ucMasterCataloguePreview){document.documentElement.classList.add('uc-master-review');if(new URLSearchParams(location.search).get('assets')==='licensed')document.documentElement.classList.add('licensed-assets')}
const $=s=>document.querySelector(s);
const viewport=$('#viewport'),world=$('#world'),nodesEl=$('#nodes'),wires=$('#connections');
const tablist=$('#domains'),dlg=$('#detail');
const legacyKey='uc-intellectual-v1',domainKey='uc-active-domain-v1',soundKey='uc-audio';
// Resolve a valid deep link before the initial layout. Opening a domain node
// does not need to construct and discard the complete overview first.
const deepRequest=new URLSearchParams(location.search).get('achievement');
const [deepDomain,deepId,...deepExtra]=(deepRequest||'').split('/');
const deepNode=!deepExtra.length&&deepId&&ucById[deepId]?.domain===deepDomain?ucById[deepId]:null;
let selected=deepNode&&deepDomain!=='convergence'&&Object.hasOwn(trees,deepDomain)?deepDomain:'overview',activeSkill='',sound=true;
function readSound(){try{return ucMasterCataloguePreview?parent.ucMasterSound?.enabled()===true:localStorage.getItem(soundKey)!=='off'}catch{return !ucMasterCataloguePreview}}
sound=readSound();
const {key:storageKey,rank,summary:rawSummary,progress:rawProgress}=achievementProgress;
let snapshot=null;
function captureProgress(){
 const records=achievementProgress.records(),saved={};
 try{Object.assign(saved,(window.parent.UC||window.UC)?.self?.profile?.progress?.entries||{})}catch{}
 for(const domain of Object.keys(trees)){try{const local=JSON.parse(localStorage.getItem(storageKey(domain)))||{};for(const [id,value] of Object.entries(local))if(value)saved[domain+'/'+id]=value}catch{}}
 return {records,saved}
}
const progress=(d,n)=>snapshot?rawProgress(d,n,snapshot.records,snapshot.saved):rawProgress(d,n);
const summary=d=>snapshot?rawSummary(d,snapshot.records,snapshot.saved):rawSummary(d);
const loadProgress=()=>achievementProgress.reconcile();
const data=()=>selected==='overview'?Object.values(trees).flat():trees[selected]||[];
const byId=id=>data().find(n=>n.id===id);
const status=n=>progress(n.domain,n).complete?'done':'ready';
const iconFor=n=>ucRemasteredIcon(n);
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
const cardMeasureCache=new Map();
function measureExpanded(nodes){
 const heights=new Map(),missing=[],keys=new Map();
 for(const n of nodes){const done=progress(n.domain,n).complete,key=n.id+'|'+visibleName(n,done)+'|'+visibleDescription(n,done);keys.set(n.id,key);if(cardMeasureCache.has(key))heights.set(n.id,cardMeasureCache.get(key));else missing.push(n)}
 if(!missing.length)return heights;
 const probe=document.createElement('div');probe.style.cssText='position:fixed;left:-10000px;top:0;visibility:hidden;pointer-events:none';
 const cards=missing.map(n=>{const b=document.createElement('button');b.className='node expanded ucCardFace';b.dataset.frame=frameType(n);b.style.cssText='position:static;transform:none';fillCard(b,n,progress(n.domain,n).complete);probe.append(b);return b});
 document.body.append(probe);
 missing.forEach((n,i)=>{const h=Math.ceil(cards[i].offsetHeight/2)*2;heights.set(n.id,h);cardMeasureCache.set(keys.get(n.id),h)});probe.remove();return heights;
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

let current=null,listMode=false,mode='compact',query='',pinnedOnly=false,listLimit=100;
try{if(localStorage.getItem('uc-tree-view-v2')==='expanded')mode='expanded'}catch{}
const domInfo=id=>ucCatalogue.domains.find(d=>d.id===id);
// A stable chapter map, not a radial scatter plot. Every skill has a band,
// every discipline has a lane, and every difficulty has its own column.
// New nodes automatically reserve space instead of overlapping old ones.
const tierOrder=['I','II','III','IV','V','L']; // Detail classifications remain in the catalogue.
const navigationCategories=()=>ucAllCategories.filter(d=>d.id!=='convergence');
// Build a deterministic ordered forest from progression relationships. Sibling
// branches occupy separate leaf spans; each parent sits at the centre of its
// immediate children, not at a fixed difficulty tier. Root hubs are navigation
// junctions only and never confer achievement credit. Secondary links are
// preserved as explicit related nodes and same-family orthogonal routes.
function familyLayout(nodes,skill,compact,measured){
 const positions=new Map(),lookup=new Map(nodes.map(n=>[n.id,n]));
 const cardW=compact?52:336,cardH=compact?52:80,gapX=compact?46:68,gapY=compact?18:24;
 const heightOf=n=>compact?52:Math.max(cardH,measured?.get(n.id)??(32+22*Math.ceil((n.title||n.name||'').length/26)+22*Math.ceil((n.desc||n.requirement||'').length/26)));
 const h=Math.max(cardH,...nodes.map(heightOf)),stepY=h+gapY,stepX=cardW+gapX,pad=12;
 const parent=new Map(),children=new Map(nodes.map(n=>[n.id,[]]));
 // A primary relationship is selected only when it cannot create a cycle.
 // The catalogue is ordered, so ties remain deterministic over future growth.
 function loops(child,ancestor){const seen=new Set([child]);while(ancestor){if(seen.has(ancestor))return true;seen.add(ancestor);ancestor=parent.get(ancestor)}return false}
 for(const n of nodes){const candidates=(n.links||[]).filter(id=>id!==n.id&&lookup.has(id)&&!loops(n.id,id));
  const preferred=candidates.find(id=>lookup.get(id).discipline===n.discipline)||candidates[0];
  if(preferred){parent.set(n.id,preferred);children.get(preferred).push(n.id)}
 }
 const roots=nodes.filter(n=>!parent.has(n.id)).map(n=>n.id),lane={skill};
 let leaf=0,maxDepth=0;
 function place(id,depth){
  const n=lookup.get(id),kids=children.get(id),ys=kids.map(k=>place(k,depth+1)),y=ys.length?(ys[0]+ys[ys.length-1])/2:pad+h/2+leaf++*stepY;
  maxDepth=Math.max(maxDepth,depth);
  positions.set(id,{x:pad+cardW/2+gapX+depth*stepX,y,h:heightOf(n),rowH:h,lane:{...lane,discipline:n.discipline||'General'},family:skill,c:depth,row:y,primary:parent.get(id)});
  return y;
 }
 roots.forEach(id=>place(id,0));
 const hub={x:pad,y:(positions.get(roots[0])?.y+positions.get(roots.at(-1))?.y)/2||32};
 return {positions,width:pad*2+gapX+cardW+maxDepth*stepX,height:Math.max(58,pad*2+Math.max(1,leaf)*stepY-gapY),hub,roots,skill};
}
function layoutDomain(nodes,d,compact,showSkillHeaders=true,measuredOverride=null){
 const positions=new Map(),hubs=new Map(),bands=[],lanes=[],columns=[],families=[];
 const cardW=compact?52:336,cardH=compact?52:80;
 const measured=measuredOverride||(compact?null:typeof measureExpanded==='function'?measureExpanded(nodes):null),pad=10;
 const skillNames=[...new Set([...(d.skills||[]).map(s=>s.name),...nodes.map(n=>n.skill)])];
 let y=16,maxW=0,first=null;
 for(const skill of skillNames){
  const list=nodes.filter(n=>n.skill===skill);if(!list.length)continue;
  const f=familyLayout(list,skill,compact,measured),bandStart=y,dx=pad,dy=y+(showSkillHeaders?32:4);
  f.hub={x:f.hub.x+dx,y:f.hub.y+dy};f.nodeIds=list.map(n=>n.id);f.label={x:dx,y:bandStart};
  f.width+=pad;f.height+=dy;
  for(const [id,p] of f.positions){const newP={...p,x:p.x+dx,y:p.y+dy};positions.set(id,newP);if(id===f.roots[0]&&!first)first=newP}
  families.push(f);hubs.set(skill,f.hub);bands.push({skill,top:bandStart,height:f.height-bandStart,count:list.length});maxW=Math.max(maxW,f.width);
  y=f.height+22;
 }
 const origin=first?{x:first.x,y:first.y}:{x:maxW/2,y:32};
 return {positions,hubs,bands,lanes,columns,families,width:maxW+pad,height:y+pad,origin,cardW,cardH,pad};
}
function layout(){
 const compact=mode==='compact',all=data();
 if(selected!=='overview'){
  const scoped=typeof activeSkill!=='undefined'&&activeSkill;
  return layoutDomain(scoped?all.filter(n=>n.skill===scoped):all,domInfo(selected),compact,!scoped);
 }
 const cardW=compact?52:336,cardH=compact?52:80;
 const measured=compact?null:typeof measureExpanded==='function'?measureExpanded(all):null;
 const positions=new Map(),sectors=[],hubs=new Map(),bands=[],lanes=[],columns=[],families=[];
 const categories=[...navigationCategories(),...ucAllCategories.filter(d=>d.id==='convergence')];
 for(const d of categories){
  const nodes=all.filter(n=>n.domain===d.id),skills=[...new Set(nodes.map(n=>n.skill))];
  if(d.id==='convergence'){
   // The title is the actual central node. Other convergence milestones fan
   // out to two open columns, allowing the same ordinary connector grammar.
   const rest=nodes.filter(n=>n.kind!=='final'),final=nodes.find(n=>n.kind==='final');
   const maxH=compact?52:Math.max(80,...nodes.map(n=>measured?.get(n.id)??(32+22*Math.ceil((n.title||n.name||'').length/26)+22*Math.ceil((n.desc||n.requirement||'').length/26))));
   const rows=Math.ceil(rest.length/2),stepY=maxH+(compact?18:28),stepX=cardW+(compact?78:94),w=3*stepX,h=Math.max(210,(rows+1)*stepY);
   const layout={positions:new Map(),width:w,height:h,roots:[],hub:null};
   const put=(n,c,y)=>layout.positions.set(n.id,{x:(c+.5)*stepX,y,h:compact?52:Math.max(80,measured?.get(n.id)??maxH),rowH:maxH,lane:{skill:n.skill,discipline:n.discipline},family:'Core',c,row:y,primary:n.kind==='final'?null:'x-final'});
   if(final)put(final,1,h/2);
   rest.forEach((n,i)=>put(n,i%2?2:0,stepY*(Math.floor(i/2)+.8)));
   sectors.push({id:d.id,name:'Convergence',blocks:[{skill:'',layout,x:0,y:38}],width:w+24,height:h+76,x:0,y:0});continue;
  }
  const blocks=skills.map(skill=>({skill,layout:familyLayout(nodes.filter(n=>n.skill===skill),skill,compact,measured)}));
  const area=blocks.reduce((sum,b)=>sum+b.layout.width*(b.layout.height+28),0);
  const target=Math.max(Math.sqrt(area*1.6),...blocks.map(b=>b.layout.width));
  let x=0,y=44,rowH=0,w=0;
  for(const b of blocks){const l=b.layout;if(x&&x+l.width>target){x=0;y+=rowH+20;rowH=0}
   b.x=x;b.y=y;rowH=Math.max(rowH,l.height+30);w=Math.max(w,x+l.width);x+=l.width+24}
  sectors.push({id:d.id,name:d.name||d.label,blocks,width:w+36,height:y+rowH+18,x:0,y:0});
 }
 const core=sectors.find(d=>d.id==='convergence'),outer=sectors.filter(d=>d!==core);
 // Pack the seven unequal branch sectors into manually ordered neighbourhoods
 // around the core. Reserve gutters based on actual block sizes, not a circle
 // inflated to the largest sector: this cuts wasted space at full-map scale.
 const gap=compact?112:160;
 const places={communication:[0,0],physical:[1,0],mental:[2,0],practical:[0,1],convergence:[1,1],intellectual:[2,1],technical:[0,2],creative:[2,2]};
 const cw=[0,0,0],rh=[0,0,0];
 for(const sector of sectors){const [c,r]=places[sector.id];cw[c]=Math.max(cw[c],sector.width);rh[r]=Math.max(rh[r],sector.height)}
 const cx=[-(cw[0]+cw[1])/2-gap,0,(cw[1]+cw[2])/2+gap],cy=[-(rh[0]+rh[1])/2-gap,0,(rh[1]+rh[2])/2+gap];
 for(const sector of sectors){const [c,r]=places[sector.id];sector.x=cx[c];sector.y=cy[r];sector.col=c;sector.row=r}
 const left=Math.min(...sectors.map(s=>s.x-s.width/2))-35,top=Math.min(...sectors.map(s=>s.y-s.height/2))-35;
 const width=Math.ceil(Math.max(...sectors.map(s=>s.x+s.width/2))-left+35),height=Math.ceil(Math.max(...sectors.map(s=>s.y+s.height/2))-top+35);
 for(const sector of sectors){
  sector.x-=left;sector.y-=top;sector.left=sector.x-sector.width/2;sector.top=sector.y-sector.height/2;
  for(const block of sector.blocks){
   const dx=sector.left+12+block.x,dy=sector.top+block.y+(block.skill?28:0),l=block.layout;
   block.label={x:dx+8,y:dy-27,width:l.width-8};
   for(const [id,p] of l.positions)positions.set(id,{...p,x:p.x+dx,y:p.y+dy,sector:sector.id,block});
   if(l.hub){families.push({skill:block.skill,hub:{x:l.hub.x+dx,y:l.hub.y+dy},roots:l.roots,sector:sector.id});}
  }
 }
 return {positions,hubs,bands,lanes,columns,sectors,families,width,height,origin:{x:-left,y:-top},cardW,cardH,pad:26};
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
 scheduled=0;world.style.transform='translate3d('+view.x+'px,'+view.y+'px,0) scale('+view.scale+')';world.style.setProperty('--sector-label-scale',String(Math.max(1,.52/view.scale)));
 $('#zoom').textContent=Math.round(view.scale*100)+'%';$('#fit').setAttribute('aria-label',$('#zoom').textContent+' '+$('#fit small').textContent+(selected==='overview'?' — fit whole atlas':' — return to beginning'));positionTooltip();
 $('#minus').disabled=view.scale<=minimumZoom()+.001;$('#plus').disabled=view.scale>=MAX-.001;
}
function update(){bounds();if(!scheduled)scheduled=requestAnimationFrame(apply)}
function focusPoint(p){if(!p)return;const c=center();view.x=c.x-p.x*view.scale;view.y=c.y-p.y*view.scale;update()}
function entryPoint(){return graph.origin}
function fit(full=false){
 const w=viewport.clientWidth,h=viewport.clientHeight-58;if(w<=0||h<=0){needsFit=true;return}
 // On mobile start at the first unlock rather than the centre of an enormous map.
 if(selected==='overview'){view.scale=full?Math.min(1,(w-20)/Math.max(1,graph.width),(h-28)/graph.height):1;focusPoint(graph.positions.get('x-final')||entryPoint())}
 else{view.scale=1;
  // Preserve the skill/discipline labels with the first card on compact phones
  // when both fit. Expanded intentionally favours the full readable card.
  const mobile=viewport.clientWidth<600;
  const p=graph.origin;view.x=mobile?Math.min(8,w/2-p.x):12;view.y=Math.min(12,h/2-p.y);update()}
 needsFit=false;
}
function minimumZoom(){return selected==='overview'?Math.min(MIN,Math.max(1,viewport.clientWidth-20)/graph.width,Math.max(1,viewport.clientHeight-86)/graph.height):MIN}
function zoomTo(value,from,to=from){
 const next=clamp(value,minimumZoom(),MAX),ratio=next/view.scale;
 view.x=to.x-(from.x-view.x)*ratio;view.y=to.y-(from.y-view.y)*ratio;view.scale=next;update();
}
function center(){return{x:viewport.clientWidth/2,y:(viewport.clientHeight-48)/2}}
const ns='http://www.w3.org/2000/svg';
function edge(a,b,kind='normal'){
 if(!a||!b)return;
 const path=document.createElementNS(ns,'path');
 const half=graph.cardW/2,dir=b.x>=a.x?1:-1,ax=a.x+dir*half,bx=b.x-dir*half;
 // Primary family links form a shared vertical spine; no difficulty styling.
 const mid=(ax+bx)/2,route=a.y===b.y?'M'+ax+' '+a.y+' H'+bx:'M'+ax+' '+a.y+' H'+mid+' V'+b.y+' H'+bx;
 path.setAttribute('d',route);path.setAttribute('class','uc-edge '+kind);wires.append(path);
}
function wire(points){const path=document.createElementNS(ns,'path');path.setAttribute('d',points);path.setAttribute('class','uc-edge normal');wires.append(path)}
function panel(className,style,text=''){
 const e=document.createElement('div');e.className=className;Object.assign(e.style,style);e.textContent=text;nodesEl.append(e);return e;
}
function placed(el,p){el.style.left=p.x+'px';el.style.top=p.y+'px';nodesEl.append(el)}
function totals(){return ucAllCategories.reduce((acc,c)=>{const x=summary(c.id);acc.n+=x.n;acc.total+=x.total;return acc},{n:0,total:0})}
function skillNames(){return selected==='overview'?[]:[...new Set(data().map(n=>n.skill))]}
function selectSkill(skill){
 if(skill&&!skillNames().includes(skill))return;
 if(dlg.open)dlg.close();current=null;activeSkill=skill;pinnedOnly=false;query='';$('#findAchievement').value='';setSearch(false);needsFit=true;switchView(false);render();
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
 const previous=snapshot;snapshot=captureProgress();try{
 hideTooltip();graph=layout();world.style.width=graph.width+'px';world.style.height=graph.height+'px';wires.setAttribute('viewBox','0 0 '+graph.width+' '+graph.height);wires.replaceChildren();nodesEl.replaceChildren();
 const total=totals(),domain=selected==='overview'?total:summary(selected);
 const scoped=activeSkill?data().filter(n=>n.skill===activeSkill&&n.kind!=='final'):null,shown=scoped?{n:scoped.filter(n=>progress(selected,n).complete).length,total:scoped.length}:domain;
 $('#count').textContent=total.n+' / '+total.total;$('#count').setAttribute('aria-label',total.n+' of '+total.total+' achievements');$('#sample').textContent='Player tier '+rank(total.n/total.total);
 $('#domainTitle').textContent=selected==='overview'?(ucMasterCataloguePreview?'Review Atlas':'Achievement Atlas'):activeSkill||domInfo(selected).label;
 $('#domainCount').textContent=shown.n+' / '+shown.total+' earned';
 $('.domainProgress').setAttribute('aria-valuenow',Math.floor(shown.n/Math.max(1,shown.total)*100));$('.domainProgress i').style.width=(shown.n/Math.max(1,shown.total)*100)+'%';
 renderSkillNavigation();$('#fit small').textContent=selected==='overview'?'Fit':'Start';
 if(selected==='overview'){
  // Labels sit above each sector and skill block; domain navigation remains
  // available in the left/top tabs. Only real progression links join cards.
  for(const sector of graph.sectors){
   const label=document.createElement('button');label.type='button';label.className='uc-sector-title';label.style.left=sector.x+'px';label.style.top=sector.top+'px';label.textContent=sector.name;label.dataset.sector=sector.id;label.setAttribute('aria-label','Focus '+sector.name+' sector');label.onclick=()=>{view.scale=1;focusPoint(sector.id==='convergence'?graph.positions.get('x-final'):graph.positions.get(sector.blocks[0]?.layout.roots?.[0])||sector)};nodesEl.append(label);
   for(const block of sector.blocks)if(block.skill)panel('uc-overview-skill',{left:block.label.x+'px',top:block.label.y+'px',maxWidth:block.label.width+'px'},block.skill);
  }
  // Ordinary right-angle structural links from the convergence title to
  // sector entry junctions. Same stroke for every branch.
  const core=graph.sectors.find(s=>s.id==='convergence'),final=graph.positions.get('x-final');if(final)panel('uc-ultimate-caption',{left:final.x+'px',top:(final.y+final.h/2+6)+'px'},'The One Who Remained Human');
  for(const sector of graph.sectors.filter(s=>s!==core)){
   const vertical=sector.row!==core.row,dy=sector.y-core.y,dx=sector.x-core.x;
   const a=vertical?{x:core.x,y:core.y+Math.sign(dy)*core.height/2}:{x:core.x+Math.sign(dx)*core.width/2,y:core.y};
   const b=vertical?{x:sector.x,y:sector.y-Math.sign(dy)*sector.height/2}:{x:sector.x-Math.sign(dx)*sector.width/2,y:sector.y};
   const mid=vertical?(a.y+b.y)/2:(a.x+b.x)/2;
   wire(vertical?`M${a.x} ${a.y} V${mid} H${b.x} V${b.y}`:`M${a.x} ${a.y} H${mid} V${b.y} H${b.x}`);
   // Route around each sector perimeter; a row's header gutter is a shared
   // branch bus. This avoids crossing intermediate achievement cards.
   const members=graph.families.filter(f=>f.sector===sector.id),entryX=sector.left+4,entryY=sector.top+30;
   wire(vertical?`M${b.x} ${b.y} H${entryX} V${entryY}`:`M${b.x} ${b.y} V${entryY} H${entryX}`);
   for(const f of members){
    const block=sector.blocks.find(k=>k.skill===f.skill),busY=block.label.y-8,busX=f.hub.x-7;
    wire(`M${entryX} ${entryY} V${busY} H${busX} V${f.hub.y} H${f.hub.x}`);
   }
   if(final){
    const dir=vertical?Math.sign(a.y-final.y):1,edgeY=final.y+dir*final.h/2,outerY=vertical?a.y:core.top;
    wire(`M${final.x} ${edgeY} V${outerY} H${a.x} V${a.y}`);
   }
  }
 }else{
  for(const band of graph.bands){
   if(activeSkill)continue;
   const info=data().filter(n=>n.skill===band.skill&&n.kind!=='final'),earned=info.filter(n=>progress(n.domain,n).complete).length;
   panel('uc-skill-title',{left:graph.pad+'px',top:(band.top+4)+'px'},band.skill+' · '+earned+'/'+info.length);
  }
  
 }
  if(selected!=='overview'&&(graph.families||[]).length>1){
  const first=graph.families[0].hub,last=graph.families.at(-1).hub,spine=3;
  wire(`M${spine} ${first.y} V${last.y}`);for(const f of graph.families)wire(`M${spine} ${f.hub.y} H${f.hub.x}`);
 }
 for(const f of graph.families||[]){
  panel('uc-junction',{left:(f.hub.x-3)+'px',top:(f.hub.y-3)+'px'});
  for(const root of f.roots){const p=graph.positions.get(root);if(p)wire(`M${f.hub.x} ${f.hub.y} V${p.y} H${p.x-graph.cardW/2}`);}
 }
 const linkSet=new Set();
  for(const n of data()){
   const p=graph.positions.get(n.id);if(!p)continue;
   if(p.primary){const from=graph.positions.get(p.primary);if(from){const key=[p.primary,n.id].sort().join(':');if(!linkSet.has(key)){linkSet.add(key);edge(from,p)}}}
   const b=document.createElement('button');b.type='button';b.className='node '+status(n)+' '+mode+(n.kind==='convergence'?' convergent':'')+(n.kind==='final'?' ultimate':'');b.dataset.id=n.id;
   const done=progress(n.domain,n).complete,name=visibleName(n,done);
   b.dataset.frame=frameType(n);b.dataset.domain=n.domain;const note=achievementMastery.get(n.domain,n.id);if(note.pin)b.classList.add('pinned');if(note.partial&&!done){b.classList.add('partial');b.style.setProperty('--partial',note.partial+'%')}
   b.setAttribute('aria-label',name+', '+(n.tier==='L'?'Legendary':'Tier '+n.tier)+(done?', earned':''));
   if(mode==='compact'){b.innerHTML=frameFor(n,done)}else fillCard(b,n,done);if(note.pin){const marker=document.createElement('span');marker.className='pinMark';marker.setAttribute('aria-hidden','true');marker.textContent='◆';b.append(marker)}
   if(mode==='expanded'){b.classList.add('ucCardFace');b.style.height=p.h+'px'}
   b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')showTooltip(b,n)});
   b.addEventListener('pointerleave',hideTooltip);
   b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))showTooltip(b,n)});
   b.addEventListener('blur',hideTooltip);
   b.onclick=()=>{hideTooltip();playClick();show(n.id)};placed(b,p);
  }
 if(listMode)renderList();if(needsFit)fit();else update();
 }finally{snapshot=previous}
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
 if(dlg.open)dlg.close();current=null;selected=id;activeSkill='';pinnedOnly=false;query='';$('#findAchievement').value='';setSearch(false);closeOptions();needsFit=true;switchView(false);updateTabs();render()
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
 const previous=snapshot;if(!snapshot)snapshot=captureProgress();try{
 const list=$('#milestoneList');list.replaceChildren();
 const all=(selected==='overview'||pinnedOnly?Object.values(trees).flat():data()).filter(n=>!pinnedOnly||achievementMastery.get(n.domain,n.id).pin).filter(n=>!query||[n.hidden&&!progress(n.domain,n).complete?'Hidden achievement':n.name,n.skill,n.discipline,n.domain].join(' ').toLowerCase().includes(query));
 if(!all.length){const empty=document.createElement('p');empty.className='uc-list-empty';empty.textContent=pinnedOnly?'No pinned achievements yet. Pin any achievement in its details.':'No matching achievements.';list.append(empty)}
 for(const n of all.slice(0,listLimit)){
  const done=progress(n.domain,n).complete,b=document.createElement('button');b.className='listItem ucCardFace '+(done?'done':'ready');b.type='button';b.dataset.frame=frameType(n);fillCard(b,n,done);b.setAttribute('aria-label',visibleName(n,done)+', '+(n.tier==='L'?'Legendary':'Tier '+n.tier)+(done?', earned':''));
  b.onclick=()=>{if(selected!=='overview'&&n.domain!==selected)select(n.domain);show(n.id)};if(achievementMastery.get(n.domain,n.id).pin)b.classList.add('pinned');list.append(b)
 }
 if(all.length>listLimit){const more=document.createElement('button');more.className='uc-list-more';more.type='button';more.textContent='Show more ('+listLimit+' of '+all.length+')';more.onclick=()=>{listLimit+=100;renderList();list.querySelector('.uc-list-more')?.focus({preventScroll:true})};list.append(more)}
 }finally{snapshot=previous}
}
function switchView(list){
 hideTooltip();if(list&&!listMode)listLimit=100;listMode=list;$('#viewLabel').textContent=list?(pinnedOnly?'Pinned':'Catalogue'):mode==='expanded'?'Expanded':'Compact';$('#viewToggle').setAttribute('aria-label',$('#viewLabel').textContent+' view and settings');$('#milestoneList').hidden=!list;viewport.hidden=list;$('#controls').hidden=list;
 $('#treeView').setAttribute('aria-pressed',String(!list&&mode==='compact'));$('#expandedView').setAttribute('aria-pressed',String(!list&&mode==='expanded'));$('#listView').setAttribute('aria-pressed',String(list&&!pinnedOnly));$('#pinnedView').setAttribute('aria-pressed',String(list&&pinnedOnly));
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
function chooseView(m){pinnedOnly=m==='pinned';if(query){query='';$('#findAchievement').value=''}setSearch(false);if(m==='list'||m==='pinned')switchView(true);else modeTo(m);closeOptions(true)}
$('#treeView').onclick=()=>chooseView('compact');$('#expandedView').onclick=()=>chooseView('expanded');$('#listView').onclick=()=>chooseView('list');$('#pinnedView').onclick=()=>chooseView('pinned');
$('#findAchievement').oninput=e=>{pinnedOnly=false;listLimit=100;query=e.target.value.trim().toLowerCase();switchView(true)};
$('#skillJump').onchange=e=>selectSkill(e.target.value);
let saveTimer;
function notifySave(n=null){const el=$('#save');if(dlg.open&&el.parentElement!==dlg)dlg.append(el);if(typeof el.showPopover==='function'){el.setAttribute('popover','manual');if(!el.matches(':popover-open'))el.showPopover()}el.replaceChildren();el.classList.toggle('earnedToast',Boolean(n));if(n){const icon=document.createElement('span');icon.innerHTML=iconFor(n);const copy=document.createElement('span'),head=document.createElement('strong'),name=document.createElement('span');head.textContent='Achievement made!';name.textContent=n.name;copy.append(head,name);el.append(icon,copy)}else el.textContent='Progress saved';el.classList.add('visible');clearTimeout(saveTimer);saveTimer=setTimeout(()=>{el.classList.remove('visible');el.textContent='';if(typeof el.hidePopover==='function'&&el.matches(':popover-open'))el.hidePopover()},2600)}
function saveState(n,value){
 const before=progress(n.domain,n).complete;
 if(!achievementProgress.set(n.domain,n,value)){$('#trackingInfo').textContent='Storage unavailable. No changes saved.';return}
 const after=progress(n.domain,n).complete;if(before!==after)achievementMastery.completion(n.domain,n.id,after);render();show(n.id);notifySave(after&&!before?n:null);try{parent.updateProfile?.()}catch{}
}
let benchmarkRegistryPromise=null;
function show(id){
 const n=ucById[id]&&Object.values(trees).flat().find(x=>x.id===id);if(!n)return;current=id;const result=progress(n.domain,n),done=result.complete;
 $('#milestoneBody').hidden=false;$('#guideBody').hidden=true;
 $('#detailIcon').className=done?'done':'ready';$('#detailIcon').innerHTML=frameFor(n,done);
 $('#status').textContent=done?'Achievement earned':n.kind==='final'?'Ultimate title':n.status==='candidate'?'Proposed achievement':n.kind==='convergence'?'Convergence achievement':'Achievement';$('#status').className=done?'done':'ready';
 $('#milestoneTitle').textContent=n.name;$('#milestoneTitle').style.color='';$('#detail').dataset.frame=frameType(n);$('#detail').classList.toggle('done',done);$('#difficulty').textContent=(n.tier==='L'?'Legendary':'Tier '+n.tier)+' · '+n.skill;
 $('#requirement').textContent=n.desc;$('#verification').textContent=n.verification;
 $('#prerequisite').textContent=n.description;$('#related').replaceChildren();
 const benchmark=$('#benchmarkBtn');benchmark.hidden=true;benchmark.removeAttribute('href');
 if(ucMasterCataloguePreview&&(!n.hidden||done)&&n.kind!=='final'){
  benchmarkRegistryPromise??=import('./master/assessments/protocols.js').catch(()=>null);
  benchmarkRegistryPromise.then(registry=>{if(!registry||current!==id||!dlg.open)return;const protocol=registry.getProtocol(n.domain+'/'+n.id);if(!protocol)return;
   const target=new URL('master/assessments/index.html',document.baseURI);target.searchParams.set('protocol',n.domain+'/'+n.id);
   benchmark.href=target.href;benchmark.textContent=protocol.playable?'Benchmark practice · unverified':'Observer protocol · review';benchmark.hidden=false;
  });
 }

 const sources=$('#reviewSources');sources.replaceChildren();
 if(ucMasterCataloguePreview&&(n.status==='candidate'||n.reviewNote)){
  const note=document.createElement('small');note.textContent=n.status==='candidate'?'Proposed milestone, not yet published or verified.':n.reviewNote;sources.append(note);
  for(const url of n.sources||[]){try{const u=new URL(url);if(u.protocol!=='https:')continue;const a=document.createElement('a');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Reference: '+u.hostname+' · '+(u.pathname.split('/').filter(Boolean).at(-1)||'source').replace(/[-_]/g,' ');sources.append(a)}catch{}}
 }
 // The map draws same-lane routes only. Both incoming and outgoing
 // cross-lane/domain progression links remain explicit and directly navigable.
 const relatedIds=new Set([...(n.links||[]),...ucCatalogue.achievements.filter(a=>a.links?.includes(n.id)).map(a=>a.id)]);
 // Resolve actual active nodes, which carry tracking metadata. Raw catalogue
 // records do not and would throw when checking a hidden related achievement.
 const activeById=new Map(Object.values(trees).flat().map(item=>[item.id,item]));
 const related=[...relatedIds].map(id=>activeById.get(id)).filter(Boolean);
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
 $('#trackingInfo').textContent=n.kind==='final'?'Automatically earned when all '+totals().total+' counted achievements are completed.':'Self-tracked completion; submit evidence separately for verification.';$('#completionDate').textContent=result.date?'Earned '+result.date:'';
 const note=achievementMastery.get(n.domain,n.id),practice=$('#practiceForm'),pin=$('#pinToggle'),hist=$('#historyRows');
 pin.textContent=note.pin?'Unpin achievement':'Pin achievement';pin.setAttribute('aria-pressed',String(note.pin));
 pin.onclick=()=>{if(!achievementMastery.togglePin(n.domain,n.id)){$('#trackingInfo').textContent='Pin could not be saved.';return}render();show(n.id)};
 practice.hidden=n.kind==='final'||done;$('#practiceValue').value=note.partial;
 practice.onsubmit=e=>{e.preventDefault();const v=Number($('#practiceValue').value);if(!achievementMastery.partial(n.domain,n.id,v)){$('#trackingInfo').textContent='Practice progress could not be saved.';return}render();show(n.id);notifySave()};
 if(!done&&note.partial){$('#progressLabel').textContent=note.partial+'% practice';$('#milestoneProgress').setAttribute('aria-valuenow',note.partial);$('#milestoneProgress i').style.width=note.partial+'%'}
 hist.replaceChildren();if(!note.history.length){const li=document.createElement('li');li.textContent=result.date?'Earned '+result.date+' (existing record)':'No practice history on this device.';hist.append(li)}
 for(const event of note.history.slice().reverse()){const li=document.createElement('li'),date=new Date(event.at);li.textContent=(Number.isNaN(+date)?'':(event.day||date.toLocaleDateString())+' · ')+(event.type==='practice'?event.value+'% practice':event.type==='earned'?'Earned':'Completion undone');hist.append(li)}
 $('#allTiers').hidden=true;$('#counterForm').hidden=true;
 const action=$('#action');action.hidden=n.kind==='final';action.textContent=done?'Undo completion':'Mark complete';action.onclick=()=>saveState(n,Number(!done));
 const link=$('#guideBtn');link.href=ucMasterCataloguePreview?'master/knowledge/index.html?mode=handbook&achievement='+encodeURIComponent(n.domain+'/'+n.id):'index.html#handbook/'+n.domain+'/'+n.id;link.onclick=e=>{if(parent.openHandbook&&!e.ctrlKey&&!e.metaKey){e.preventDefault();parent.openHandbook(n.domain,n.id)}};
 if(!dlg.open){if(matchMedia('(min-width:1000px)').matches)dlg.show();else dlg.showModal();dlg.scrollTop=0}
}
$('#close').onclick=()=>dlg.close();
dlg.addEventListener('close',()=>{if(!dlg.open){current=null;const el=$('#save');if(el.parentElement===dlg){if(typeof el.hidePopover==='function'&&el.matches(':popover-open'))el.hidePopover();el.classList.remove('visible');document.body.append(el)}}});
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
 const n=e.target.closest('.node,.uc-sector-title');if(!n||!n.matches(':focus-visible')||pointers.size)return;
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
$('#fit').onclick=()=>fit(true);$('#homeCore').onclick=()=>{if(selected!=='overview')select('overview');fit(false)};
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
 loadProgress();sound=readSound();
 label();render();if(dlg.open&&current!==null)show(current);achievementCatalog.refresh();
}
window.addEventListener('storage',e=>{if(e.key===soundKey||(ucMasterCataloguePreview&&e.key==='uc.master.ui-sound.v1')||ucAllCategories.some(c=>storageKey(c.id)===e.key))refreshProgress()});
dlg.addEventListener('cancel',()=>playClick());
document.addEventListener('click',e=>{
 const button=e.target.closest('button');
 if(!button||button.classList.contains('node'))return;
 if(button.id==='sound'){sound=!sound;label();try{if(ucMasterCataloguePreview)parent.ucMasterSound?.set(sound);else localStorage.setItem(soundKey,sound?'on':'off')}catch{}}
 if(button.id==='return'){playClick();returnToMenu();return}
 playClick();
},true);
try{$('#legacyArchive').hidden=parent.ucLegacyArchiveVisible?.()===false}catch{}
const desktopTabs=matchMedia('(min-width:1000px)');
function orientTabs(){tablist.setAttribute('aria-orientation',desktopTabs.matches?'vertical':'horizontal')}
desktopTabs.addEventListener('change',orientTabs);orientTabs();
tabs();label();render();switchView(false);
 // Read-only deep links from the learning hub, validation precedes any navigation.
 if(deepNode)requestAnimationFrame(()=>{view.scale=1;focusPoint(graph.positions.get(deepId));show(deepId)});
document.fonts?.ready.then(()=>{cardMeasureCache.clear();if(mode==='expanded'){needsFit=true;render()}});
window.addEventListener('achievementcatalog',()=>{loadProgress();render();if(dlg.open&&current!==null){if(byId(current))show(current);else dlg.close()}});
achievementCatalog.refresh();

