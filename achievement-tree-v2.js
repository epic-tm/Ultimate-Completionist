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
// A Minecraft-style family tree uses one primary progression parent per node.
// All remaining progression/convergence links remain in the detail panel.
// Category roots are navigation, not claimable milestones or prerequisites.
const tierOrder=['I','II','III','IV','V','L'];
const navigationCategories=()=>ucAllCategories.filter(d=>d.id!=='convergence');
const TREE_PAD=24;
// The supplied standard frame is a 44px visible image in a 52px box;
// challenge frames occupy the full box. Java's reference is approximately
// 44/32 horizontally and 38/32 vertically. Keep the 52px click/frame size
// and establish matching 60px horizontal and 54px vertical pitches.
const COMPACT_PAD=12,COMPACT_X=8,COMPACT_Y=2,COMPACT_FAMILY=12;
function makeTree(nodes,d,scope=''){
 const lookup=new Map(nodes.map(n=>[n.id,n])),depths=new Map(),visiting=new Set();
 function depth(n){if(depths.has(n.id))return depths.get(n.id);if(visiting.has(n.id))return 0;visiting.add(n.id);
  const parents=(n.links||[]).map(id=>lookup.get(id)).filter(p=>p&&p.skill===n.skill);
  const value=parents.length?1+Math.max(...parents.map(depth)):0;visiting.delete(n.id);depths.set(n.id,value);return value;
 }
 nodes.forEach(depth);
 const root={id:'@'+d.id,domain:d.id,label:scope||d.label||d.name,icon:d.icon||d.symbol,kind:'domain',children:[]};
 const names=[...new Set([...(d.skills||[]).map(s=>s.name),...nodes.map(n=>n.skill)])];
 const skills=new Map(),items=new Map(nodes.map(n=>[n.id,{...n,children:[],kind:'achievement'}]));
 for(const name of names){const group=nodes.filter(n=>n.skill===name);if(!group.length)continue;
  const hub={id:'@'+d.id+':'+name,domain:d.id,skill:name,label:name,icon:(group.find(n=>!n.hidden)?.icon||group.find(n=>!n.hidden)?.symbol||d.icon||d.symbol),kind:'skill',children:[]};
  skills.set(name,hub);
  for(const n of group){
   // Prefer a concrete cross-discipline progression only when there is no
   // equally direct path within the same discipline. Deepest real parent
   // wins so milestones do not bypass their intermediate route.
   const parents=(n.links||[]).map(id=>lookup.get(id)).filter(p=>p&&p.skill===n.skill&&depth(p)<depth(n));
   parents.sort((a,b)=>depth(b)-depth(a)||Number(b.discipline===n.discipline)-Number(a.discipline===n.discipline));
   (parents[0]?items.get(parents[0].id):hub).children.push(items.get(n.id));
  }
  // Single trunk skills already have a natural entry; no artificial node.
  if(scope){root.children=hub.children;root.icon=hub.icon;root.skill=scope}
  else if(hub.children.length===1){root.children.push(hub.children[0]);skills.set(name,hub.children[0])}
  else root.children.push(hub);
 }
 return {root,skills};
}
function tidyTree(tree,compact,measured,axis='right',pad=compact?COMPACT_PAD:TREE_PAD){
 const vertical=axis==='up'||axis==='down',flip=axis==='up'||axis==='left',cardW=compact?52:336,cardH=compact?52:80;
 const nodeHeight=n=>n.kind!=='achievement'?52:compact?52:Math.max(cardH,measured?.get(n.id)??(32+22*Math.ceil((n.title||n.name||'').length/26)+22*Math.ceil((n.desc||n.requirement||'').length/26)));
 const nodeWidth=n=>n.kind==='achievement'?cardW:52;
 const sizes=n=>({w:nodeWidth(n),h:nodeHeight(n)});
 const minGap=compact?(vertical?COMPACT_X:COMPACT_Y):20,depthGap=compact?(vertical?COMPACT_Y:COMPACT_X):30;
 const across=n=>vertical?nodeWidth(n):nodeHeight(n),along=n=>vertical?nodeHeight(n):nodeWidth(n);
 // Arrange siblings against each other's depth contours. Unlike a lane or
 // leaf-row grid, differently shaped subtrees can share their empty pockets.
 const merge=(a,b)=>{for(const [depth,r] of b){const q=a.get(depth);a.set(depth,q?{min:Math.min(q.min,r.min),max:Math.max(q.max,r.max)}:{...r})}};
 const levelSizes=[];
 function build(n,depth=0){
  levelSizes[depth]=Math.max(levelSizes[depth]||0,along(n));
  const records=[],contour=new Map(),roots=[];
  for(const child of n.children){const block=build(child,depth+1);let offset=0;
   if(roots.length){let shift=-Infinity;for(const [column,r] of block.contour){const occupied=contour.get(column);if(occupied)shift=Math.max(shift,occupied.max+minGap-r.min)}offset=Number.isFinite(shift)?shift:0;}
   for(const r of block.records){r.cross+=offset;records.push(r)}
   merge(contour,new Map([...block.contour].map(([d,r])=>[d,{min:r.min+offset,max:r.max+offset}])));roots.push(offset);
  }
  const centre=roots.length?Math.round((roots[0]+roots[roots.length-1])/2):0;
  for(const r of records)r.cross-=centre;
  for(const r of contour.values()){r.min-=centre;r.max-=centre}
  contour.set(depth,{min:-across(n)/2,max:across(n)/2});records.unshift({node:n,depth,cross:0});
  return {records,contour};
 }
 const {records}=build(tree.root),depths=[];
 let step=0;for(let i=0;i<levelSizes.length;i++){depths[i]=step+levelSizes[i]/2;step+=levelSizes[i]+depthGap;}
 const positions=new Map(),anchors=new Map(),allPoints=new Map(),edges=[];
 for(const r of records){const n=r.node,{w,h}=sizes(n),alongCoord=depths[r.depth]*(flip?-1:1);const p={x:vertical?r.cross:alongCoord,y:vertical?alongCoord:r.cross,w,h,levelHalf:levelSizes[r.depth]/2,levelGap:depthGap,rowH:h,c:r.depth,row:r.cross,lane:{skill:n.skill,discipline:n.discipline},node:n};
  allPoints.set(n.id,p);(n.kind==='achievement'?positions:anchors).set(n.id,p);
 }
 // Store a direction per actual edge; the parent and sibling gutter are
 // shared naturally, and all cards stay upright in every overview direction.
 for(const r of records)for(const child of r.node.children)edges.push({from:r.node.id,to:child.id,axis});
 const points=[...allPoints.values()],left=Math.min(...points.map(p=>p.x-p.w/2)),right=Math.max(...points.map(p=>p.x+p.w/2)),top=Math.min(...points.map(p=>p.y-p.h/2)),bottom=Math.max(...points.map(p=>p.y+p.h/2));
 for(const p of points){p.x=Math.round(p.x-left+pad);p.y=Math.round(p.y-top+pad)}
 return {positions,anchors,allPoints,edges,width:Math.ceil(right-left+2*pad),height:Math.ceil(bottom-top+2*pad),origin:allPoints.get(tree.root.id),cardW,cardH,skills:tree.skills,axis,levelSizes};
}
// A shared central spine avoids a single extremely tall fan of unrelated
// skills. Each naturally sized skill family opens above or below the spine,
// progressing outward from its own junction. No rectangular lane headings or
// invented achievement prerequisites. The focused skill view remains the
// classical tidy tree with its own single root.
function packDomainTree(tree,compact,measured,axis){
 if(tree.root.children.length<3)return tidyTree(tree,compact,measured,axis);
 const vertical=axis==='up'||axis==='down',flip=axis==='up'||axis==='left',sign=flip?-1:1;
 const localPad=compact?6:TREE_PAD,pad=compact?COMPACT_PAD:TREE_PAD,spineGap=compact?6:24,familyGap=compact?COMPACT_FAMILY:40;
 const positions=new Map(),anchors=new Map(),allPoints=new Map(),edges=[],sectionEnds=compact?[28,28]:[32,32];
 const root={x:0,y:0,w:52,h:52,node:tree.root,c:0,levelHalf:26,levelGap:compact?COMPACT_X:30};anchors.set(tree.root.id,root);allPoints.set(tree.root.id,root);
 const toXY=(u,v)=>vertical?{x:v,y:u*sign}:{x:u*sign,y:v};
 for(const child of tree.root.children){
  const layout=tidyTree({root:child,skills:new Map()},compact,measured,axis,localPad);
  const uSize=vertical?layout.height:layout.width,vSize=vertical?layout.width:layout.height;
  const lane=sectionEnds[0]<=sectionEnds[1]?0:1,uStart=sectionEnds[lane],vStart=lane===0?-vSize-spineGap:spineGap;
  for(const [id,p] of layout.allPoints){
   const localAlong=vertical?p.y:p.x,u=uStart+(flip?uSize-localAlong:localAlong),v=vStart+(vertical?p.x:p.y);
   const q={...p,...toXY(u,v)};allPoints.set(id,q);(layout.positions.has(id)?positions:anchors).set(id,q);
  }
  edges.push({from:tree.root.id,to:child.id,axis,trunk:true,gutter:familyGap/2},...layout.edges);
  sectionEnds[lane]+=uSize+familyGap-2*localPad; // gap measured between actual family edges
 }
 const points=[...allPoints.values()],left=Math.min(...points.map(p=>p.x-p.w/2)),right=Math.max(...points.map(p=>p.x+p.w/2)),top=Math.min(...points.map(p=>p.y-p.h/2)),bottom=Math.max(...points.map(p=>p.y+p.h/2));
 for(const p of points){p.x=Math.round(p.x-left+pad);p.y=Math.round(p.y-top+pad)}
 return {positions,anchors,allPoints,edges,width:Math.ceil(right-left+2*pad),height:Math.ceil(bottom-top+2*pad),origin:root,cardW:compact?52:336,cardH:compact?52:80,skills:tree.skills,axis};
}
function layoutDomain(nodes,d,compact,scope='',measuredOverride=null,axis='right'){
 const measured=measuredOverride||(compact?null:typeof measureExpanded==='function'?measureExpanded(nodes):null),tree=makeTree(nodes,d,scope);
 return scope?tidyTree(tree,compact,measured,axis):packDomainTree(tree,compact,measured,axis);
}
function layout(){
 const compact=mode==='compact',all=data();
 if(selected!=='overview'){
  const scope=typeof activeSkill!=='undefined'&&activeSkill||'';
  return layoutDomain(scope?all.filter(n=>n.skill===scope):all,domInfo(selected),compact,scope);
 }
 const cardW=compact?52:336,cardH=compact?52:80,measured=compact?null:typeof measureExpanded==='function'?measureExpanded(all):null;
 const positions=new Map(),anchors=new Map(),allPoints=new Map(),edges=[],sectors=[];
 // Seven outward-facing families. Align their actual shared roots toward the
 // middle; their cards are never rotated. Pack only the sector bounds, not
 // disconnected skill blocks.
 const directions=['up','right','right','down','down','left','left'];
 const categories=navigationCategories();
 for(let i=0;i<categories.length;i++){
  const d=categories[i],axis=directions[i],layout=layoutDomain(all.filter(n=>n.domain===d.id),domInfo(d.id),compact,'',measured,axis);
  sectors.push({id:d.id,name:d.name||d.label,layout,axis,width:layout.width,height:layout.height,x:0,y:0});
 }
 const coreNodes=all.filter(n=>n.domain==='convergence'),final=coreNodes.find(n=>n.kind==='final'),rest=coreNodes.filter(n=>n.kind!=='final');
 // Convergence achievements are organised around the final node, with room
 // in the four axial streets for the seven outward domain trunks.
 const maxH=compact?52:Math.max(80,...coreNodes.map(n=>measured?.get(n.id)??(32+22*Math.ceil((n.title||n.name||'').length/26)+22*Math.ceil((n.desc||n.requirement||'').length/26))));
 const pad=compact?COMPACT_PAD:TREE_PAD,sx=cardW+(compact?COMPACT_X:32),sy=maxH+(compact?COMPACT_Y:32);
 const groups=[[],[],[],[]],groupNames=[...new Set(rest.map(n=>n.skill))];rest.forEach(n=>groups[groupNames.indexOf(n.skill)%4].push(n));
 const rings=Math.max(2,Math.ceil(Math.sqrt(Math.max(1,...groups.map(g=>g.length)))));
 const coreW=sx*rings*2+cardW,coreH=sy*rings*2+maxH;
 const core={id:'convergence',name:'Convergence Core',width:coreW+2*pad,height:coreH+2*pad,x:0,y:0};
 const coreSlots=[];
 for(const [signX,signY] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
  const quadrant=[];for(let x=1;x<=rings;x++)for(let y=1;y<=rings;y++)quadrant.push([x*signX,y*signY]);
  quadrant.sort((a,b)=>Math.max(Math.abs(a[0]),Math.abs(a[1]))-Math.max(Math.abs(b[0]),Math.abs(b[1]))||Math.abs(a[0])+Math.abs(a[1])-Math.abs(b[0])-Math.abs(b[1]));
  coreSlots.push(quadrant);
 }
 // Convergence families occupy their own quadrant around the shared title.
 const slots=new Map();groups.forEach((g,i)=>g.forEach((n,j)=>slots.set(n.id,coreSlots[i][j])));
 const coreLocal=new Map();
 function putCore(n,x,y){const p={x,y,w:cardW,h:compact?52:Math.max(80,measured?.get(n.id)??maxH),node:{...n,kind:'achievement'},sector:'convergence',lane:{skill:n.skill,discipline:n.discipline}};coreLocal.set(n.id,p)}
 rest.forEach((n,i)=>{const [x,y]=slots.get(n.id);putCore(n,x*sx,y*sy)});if(final)putCore(final,0,0);
 const gaps=compact?12:56;
 const overlapping=(a,b)=>Math.abs(a.x-b.x)<(a.width+b.width)/2+gaps&&Math.abs(a.y-b.y)<(a.height+b.height)/2+gaps;
 // Pack sector rectangles from their inward roots, not a rigid ring whose
 // radius is dictated by the single largest domain. Nearby sectors can
 // nest against the empty corners of their neighbours. A small angular
 // cost maintains the broad circular clockwise order without forcing symmetry.
 const firstChoice=(sector,packed)=>{
  const i=sectors.indexOf(sector),angle=-Math.PI/2+i*Math.PI*2/sectors.length,vertical=sector.axis==='up'||sector.axis==='down',dir=sector.axis==='up'||sector.axis==='left'?-1:1;
  const root=sector.layout.origin,offX=root.x-sector.width/2,offY=root.y-sector.height/2,alongSize=vertical?sector.height:sector.width,crossSize=vertical?sector.width:sector.height;
  const coreAlong=vertical?core.height:core.width,coreCross=vertical?core.width:core.height,rootAlongOffset=vertical?offY:offX,rootCrossOffset=vertical?offX:offY;
  const firstU=Math.ceil(coreAlong/2+gaps+alongSize/2+dir*rootAlongOffset+1);
  const idealCross=(vertical?Math.cos(angle):Math.sin(angle))*Math.min(coreCross/2+crossSize/4,compact?200:650);
  // An optimum rectangle either sits at the nearest allowed coordinate or
  // touches a separating gutter beside an already packed rectangle. Test
  // those exact boundaries rather than a giant arbitrary grid search.
  const us=new Set([firstU]),vs=new Set([Math.round(idealCross),0]);
  for(const p of packed){const pa=vertical?p.y:p.x,pc=vertical?p.x:p.y,aw=vertical?p.height:p.width,cw=vertical?p.width:p.height;
   const ad=(aw+alongSize)/2+gaps+2,cd=(cw+crossSize)/2+gaps+2;
   us.add(Math.ceil(dir*pa+ad+dir*rootAlongOffset));us.add(Math.floor(dir*pa-ad+dir*rootAlongOffset));
   vs.add(Math.ceil(pc+cd+rootCrossOffset));vs.add(Math.floor(pc-cd+rootCrossOffset));
  }
  let best=null,bestCost=Infinity;
  for(const u of us){if(u<firstU)continue;for(const v of vs){
   if(Math.abs(idealCross)>12&&Math.sign(v)!==Math.sign(idealCross)&&Math.abs(v)>12)continue;
   const cost=Math.hypot(u,v)+Math.abs(v-idealCross)*.14;if(cost>=bestCost)continue;
   const candidate={...sector,x:Math.round((vertical?v:dir*u)-offX),y:Math.round((vertical?dir*u:v)-offY),distance:Math.hypot(u,v)};
   if(packed.some(p=>overlapping(p,candidate)))continue;
   best=candidate;bestCost=cost;
  }}
  if(!best){let u=firstU;do{u+=32;const v=idealCross;best={...sector,x:Math.round((vertical?v:dir*u)-offX),y:Math.round((vertical?dir*u:v)-offY),distance:Math.hypot(u,v)}}while(packed.some(p=>overlapping(p,best)))}
  return best;
 };
 // A deterministic set of clockwise/counterclockwise orderings avoids
 // penalising whichever domain happens to be packed last. Choose the most
 // compact radial family silhouette, then tighten each rectangle in place.
 const variants=[];for(let i=0;i<sectors.length;i++){const order=sectors.slice(i).concat(sectors.slice(0,i));variants.push(order,order.slice().reverse())}
 variants.push(sectors.slice().sort((a,b)=>a.width*a.height-b.width*b.height),sectors.slice().sort((a,b)=>b.width*b.height-a.width*a.height));
 let bestPacked=null,bestScore=Infinity;
 for(const order of variants){const packed=[core];for(const sector of order)packed.push(firstChoice(sector,packed));
  const outer=packed.slice(1),spanX=Math.max(...packed.map(p=>p.x+p.width/2))-Math.min(...packed.map(p=>p.x-p.width/2)),spanY=Math.max(...packed.map(p=>p.y+p.height/2))-Math.min(...packed.map(p=>p.y-p.height/2));
  const score=outer.reduce((sum,p)=>sum+p.distance,0)+Math.max(...outer.map(p=>p.distance))*1.6+Math.sqrt(spanX*spanY)*.45;
  if(score<bestScore){bestScore=score;bestPacked=outer}
 }
 for(const sector of sectors){const best=bestPacked.find(p=>p.id===sector.id);sector.x=best.x;sector.y=best.y}
 const allSectors=[...sectors,core];
 const left=Math.floor(Math.min(...allSectors.map(s=>s.x-s.width/2)))-pad,top=Math.floor(Math.min(...allSectors.map(s=>s.y-s.height/2)))-pad;
 const width=Math.ceil(Math.max(...allSectors.map(s=>s.x+s.width/2))-left+pad),height=Math.ceil(Math.max(...allSectors.map(s=>s.y+s.height/2))-top+pad);
 for(const sector of sectors){sector.x-=left;sector.y-=top;sector.left=Math.round(sector.x-sector.width/2);sector.top=Math.round(sector.y-sector.height/2);
  for(const [id,p] of sector.layout.allPoints){const q={...p,x:p.x+sector.left,y:p.y+sector.top,sector:sector.id};allPoints.set(id,q);(sector.layout.positions.has(id)?positions:anchors).set(id,q)}
  edges.push(...sector.layout.edges);sector.root=allPoints.get(sector.layout.origin.node.id);
 }
 core.x=-left;core.y=-top;core.left=core.x-core.width/2;core.top=core.y-core.height/2;sectors.push(core);
 for(const [id,p] of coreLocal){const q={...p,x:p.x+core.x,y:p.y+core.y};positions.set(id,q);allPoints.set(id,q)}
 // Each convergence node connects to the closest already placed node in
 // its quadrant. Shared root and those conceptual links are layout only.
 const placedCore=[];
 for(const n of rest){const q=allPoints.get(n.id),dx=q.x-core.x,dy=q.y-core.y;const axis=Math.abs(dx/sx)>=Math.abs(dy/sy)?(dx>0?'right':'left'):(dy>0?'down':'up');
  const candidates=placedCore.filter(p=>Math.sign(p.x-core.x)===Math.sign(dx)&&Math.sign(p.y-core.y)===Math.sign(dy)&&(p.x===q.x||p.y===q.y));
  candidates.sort((a,b)=>Math.hypot(a.x-q.x,a.y-q.y)-Math.hypot(b.x-q.x,b.y-q.y));const p=candidates[0];
  if(final)edges.push({from:p?.node.id||final.id,to:n.id,axis:p?(p.x===q.x?(q.y>p.y?'down':'up'):(q.x>p.x?'right':'left')):axis,core:true});placedCore.push(q);
 }
 if(final)for(const sector of sectors.filter(s=>s!==core))edges.push({from:final.id,to:sector.root.node.id,axis:sector.axis,backbone:true});
 return {positions,anchors,allPoints,edges,sectors,width,height,origin:{x:core.x,y:core.y},cardW,cardH};
}
// Route all visible wires against the same physical rectangles used to
// paint cards. Ordinary family edges use their shared depth gutter. The
// seven long overview trunks use a free orthogonal street between cards;
// no wire may run through an unrelated achievement.
function routeForEdge(layout,e){
 const a=layout.allPoints.get(e.from),b=layout.allPoints.get(e.to);if(!a||!b)return [];
 const vertical=e.axis==='up'||e.axis==='down',dir=e.axis==='left'||e.axis==='up'?-1:1;
 const along=p=>vertical?p.y:p.x,cross=p=>vertical?p.x:p.y,half=p=>vertical?p.h/2:p.w/2;
 // A standard frame has four transparent pixels of padding on every edge.
 // Route into the visible artwork instead of stopping at the invisible
 // click box. Challenge frames occupy all 52px, expanded cards stay solid.
 const paintHalf=p=>p.w===52&&p.h===52&&!(p.node.kind==='achievement'&&(p.node.tier==='L'||p.node.domain==='convergence'))?22:half(p);
 const start=Math.round(along(a)+dir*paintHalf(a)),end=Math.round(along(b)-dir*paintHalf(b)),ac=Math.round(cross(a)),bc=Math.round(cross(b));
 const xy=(u,v)=>vertical?{x:v,y:u}:{x:u,y:v};
 const direct=mid=>[xy(start,ac),xy(mid,ac),xy(mid,bc),xy(end,bc)];
 const regular=Math.round(along(a)+dir*((a.levelHalf||half(a))+(a.levelGap??16)/2)),outer=Math.round(end-dir*(e.gutter??12));
 const usual=direct(e.trunk||e.backbone?outer:regular);
 if(!e.backbone&&!e.core)return usual;
 const obstacles=[...layout.allPoints.values()].filter(p=>p!==a&&p!==b);
 // The same x/y streets are queried many times by the detour search.
 // Cache their opaque intervals rather than re-scanning every card for
 // each candidate segment. The two-pixel outline clearance stays exact.
 const streetX=new Map(),streetY=new Map();
 function blocked(p,q){
  const vertical=p.x===q.x,cache=vertical?streetX:streetY,fixed=vertical?p.x:p.y;
  let intervals=cache.get(fixed);
  if(!intervals){intervals=[];for(const r of obstacles){const cross=vertical?r.x:r.y,across=vertical?r.w:r.h;if(Math.abs(fixed-cross)>=across/2+2)continue;
    const along=vertical?r.y:r.x,half=(vertical?r.h:r.w)/2+2;intervals.push([along-half,along+half]);}
   cache.set(fixed,intervals);
  }
  const lo=Math.min(vertical?p.y:p.x,vertical?q.y:q.x),hi=Math.max(vertical?p.y:p.x,vertical?q.y:q.x);
  return intervals.some(([a,b])=>lo<b&&hi>a);
 }
 const clear=pts=>pts.slice(1).every((p,i)=>!blocked(pts[i],p));
 const low=Math.min(start,end),high=Math.max(start,end),core=layout.sectors?.find(s=>s.id==='convergence');
 const preferred=e.backbone&&core?Math.round(along(core)+dir*((vertical?core.height:core.width)/2+8)):regular;
 const candidates=new Set([low+8,high-8,Math.round((start+end)/2),outer,regular,preferred]);
 for(const r of obstacles){candidates.add(Math.floor(along(r)-half(r)-5));candidates.add(Math.ceil(along(r)+half(r)+5))}
 const mids=[...candidates].filter(x=>x>=low&&x<=high).sort((a,b)=>Math.abs(a-preferred)-Math.abs(b-preferred));
 for(const mid of mids){const pts=direct(mid);if(clear(pts))return pts}
 // Rare obstacles need an additional street. Restrict bends to card gutters
 // and preserve the direction of travel so branches never backtrack.
 const crossMids=new Set([ac,bc,Math.round((ac+bc)/2)]);
 for(const r of obstacles){const h=vertical?r.w/2:r.h/2;crossMids.add(Math.floor(cross(r)-h-5));crossMids.add(Math.ceil(cross(r)+h+5))}
 const across=[...crossMids].sort((a,b)=>Math.abs(a-ac)+Math.abs(a-bc)-Math.abs(b-ac)-Math.abs(b-bc));
 let best=null,score=Infinity;
 const turns=mids.slice().sort((a,b)=>dir*(a-b));
 // Filter the fixed start/end street once, then try the shortest across
 // detours in increasing cost. This avoids re-testing the same rectangle
 // segments in a cubic turn×turn×street loop on a tightly packed atlas.
 const sourceTurns=turns.filter(m=>!blocked(xy(start,ac),xy(m,ac))).sort((a,b)=>Math.abs(a-preferred)-Math.abs(b-preferred));
 const exitTurns=turns.filter(m=>!blocked(xy(m,bc),xy(end,bc)));
 for(const v of across){
  const base=Math.abs(v-ac)+Math.abs(v-bc);if(base>=score)break;
  const exits=exitTurns.filter(m=>!blocked(xy(m,v),xy(m,bc)));if(!exits.length)continue;
  for(const m1 of sourceTurns){const cost=base+Math.abs(m1-preferred)*.05;if(cost>=score)break;
   if(blocked(xy(m1,ac),xy(m1,v)))continue;
   const m2=exits.find(m=>dir*(m-m1)>=0&&!blocked(xy(m1,v),xy(m,v)));if(m2===undefined)continue;
   score=cost;best=[xy(start,ac),xy(m1,ac),xy(m1,v),xy(m2,v),xy(m2,bc),xy(end,bc)];break;
  }
 }
 return best||usual;
}
let graph=layout(),view={x:0,y:0,scale:1},scheduled=0,needsFit=true;
// Compact geometry is independent of the completion state. Reuse the exact
// packed family and its routes until its source nodes are replaced by a
// catalogue refresh. Expanded cards still remeasure when text/fonts change.
const compactLayoutCache=new Map();
const compactLayoutKey=()=>selected+'|'+activeSkill;
function rememberCompact(l,items){if(mode!=='compact')return;const key=compactLayoutKey();compactLayoutCache.delete(key);compactLayoutCache.set(key,{layout:l,items});if(compactLayoutCache.size>16)compactLayoutCache.delete(compactLayoutCache.keys().next().value)}
rememberCompact(graph,data());
function currentLayout(){if(mode!=='compact')return layout();const items=data(),key=compactLayoutKey(),record=compactLayoutCache.get(key);
 if(record&&record.items.length===items.length&&record.items.every((n,i)=>n===items[i])){rememberCompact(record.layout,items);return record.layout}
 const next=layout();rememberCompact(next,items);return next;
}
const MIN=.48,MAX=1.75;
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
function bounds(){
 const w=viewport.clientWidth,h=viewport.clientHeight;
 view.x=graph.width*view.scale<=w?(w-graph.width*view.scale)/2:clamp(view.x,64-graph.width*view.scale,w-64);
 view.y=graph.height*view.scale<=h-54?(h-54-graph.height*view.scale)/2:clamp(view.y,64-graph.height*view.scale,h-64);
}
function apply(){
 scheduled=0;world.style.transform='translate3d('+Math.round(view.x)+'px,'+Math.round(view.y)+'px,0) scale('+view.scale+')';world.style.setProperty('--wire-white',String(Math.max(2,1.15/view.scale)));world.style.setProperty('--wire-outline',String(Math.max(4,2.4/view.scale)));world.classList.toggle('ucFitSmall',view.scale<.4);
 $('#zoom').textContent=Math.round(view.scale*100)+'%';positionTooltip();
 $('#minus').disabled=view.scale<=minimumZoom()+.001;$('#plus').disabled=view.scale>=MAX-.001;
}
function update(){bounds();if(!scheduled)scheduled=requestAnimationFrame(apply)}
function focusPoint(p){if(!p)return;const c=center();view.x=c.x-p.x*view.scale;view.y=c.y-p.y*view.scale;update()}
function entryPoint(){return graph.origin}
function fit(){
 const w=viewport.clientWidth,h=viewport.clientHeight-58;if(w<=0||h<=0){needsFit=true;return}
 const maxScale=(w-24)/Math.max(1,graph.width),heightScale=(h-24)/graph.height;
 view.scale=Math.min(1,maxScale,heightScale);focusPoint(entryPoint());needsFit=false;
}
function startView(){
 const w=viewport.clientWidth,h=viewport.clientHeight-58;if(w<=0||h<=0){needsFit=true;return}
 view.scale=1;
 if(selected==='overview'){view.scale=w>=1000?.54:1;focusPoint(entryPoint())}
 else if(mode==='expanded'){
  view.scale=Math.min(1,(w-20)/graph.cardW);focusPoint(graph.positions.values().next().value||entryPoint());
 }else{
  const fitted=Math.min(1,(w-20)/graph.width,(h-20)/graph.height),root=entryPoint(),first=graph.positions.values().next().value||root;
  if(w>=760&&fitted>=.60){view.scale=fitted>=.98?1:fitted;focusPoint({x:graph.width/2,y:graph.height/2})}
  else{view.scale=w>=760?.85:1;view.x=16-(root.x-root.w/2)*view.scale;view.y=h/2-(root.y+first.y)/2*view.scale;update()}
 }
 needsFit=false;
}
function minimumZoom(){return Math.min(MIN,Math.max(1,viewport.clientWidth-24)/graph.width,Math.max(1,viewport.clientHeight-82)/graph.height)}
function zoomTo(value,from,to=from){
 const next=clamp(value,minimumZoom(),MAX),ratio=next/view.scale;
 view.x=to.x-(from.x-view.x)*ratio;view.y=to.y-(from.y-view.y)*ratio;view.scale=next;update();
}
function center(){return{x:viewport.clientWidth/2,y:(viewport.clientHeight-48)/2}}
const ns='http://www.w3.org/2000/svg';
function wire(route,kind='normal'){
 const path=document.createElementNS(ns,'path');path.setAttribute('d',route);path.setAttribute('class','uc-edge '+kind);const outline=path.cloneNode();outline.setAttribute('class','uc-edge-outline');wires.querySelector('.uc-edge-outlines').append(outline);wires.querySelector('.uc-edge-interiors').append(path);
}
function edge(e){const routes=graph.routes??(graph.routes=new Map());let points=routes.get(e);if(!points){points=routeForEdge(graph,e);routes.set(e,points)}if(!points.length)return;wire(points.map((p,i)=>(i?'L':'M')+p.x+' '+p.y).join(' '))}
function panel(className,style,text=''){
 const e=document.createElement('div');e.className=className;Object.assign(e.style,style);e.textContent=text;nodesEl.append(e);return e;
}
function placed(el,p){el.style.left=p.x+'px';el.style.top=p.y+'px';nodesEl.append(el)}
// With the core packed closer to its domain roots, fixed inward-facing
// labels could cover a convergence item. Reserve actual measured label
// space alongside each root, choosing the nearest unoccupied side.
function placeRootLabels(labels){
 if(!labels.length)return;const small=world.classList.contains('ucFitSmall');world.classList.remove('ucFitSmall');
 const occupied=[...graph.allPoints.values()].map(p=>({x:p.x-p.w/2,y:p.y-p.h/2,w:p.w,h:p.h}));
 for(const {p,b,label} of labels){label.style.visibility='';const w=label.offsetWidth,h=label.offsetHeight,gap=4;
  const top={x:p.x-w/2,y:p.y-p.h/2-h-gap,w,h},bottom={x:p.x-w/2,y:p.y+p.h/2+gap,w,h};
  const left={x:p.x-p.w/2-w-gap,y:p.y-h/2,w,h},right={x:p.x+p.w/2+gap,y:p.y-h/2,w,h};
  const suggested={up:bottom,down:top,left:right,right:left}[b.dataset.axis],choices=[suggested,top,bottom,left,right].filter(Boolean);
  const clear=r=>r.x>=0&&r.y>=0&&r.x+r.w<=graph.width&&r.y+r.h<=graph.height&&!occupied.some(o=>r.x<o.x+o.w+2&&r.x+r.w+2>o.x&&r.y<o.y+o.h+2&&r.y+r.h+2>o.y);
  const spot=choices.find(clear);if(!spot){label.style.visibility='hidden';continue}
  Object.assign(label.style,{left:Math.round(spot.x-p.x+p.w/2)+'px',top:Math.round(spot.y-p.y+p.h/2)+'px',right:'auto',bottom:'auto',transform:'none'});occupied.push(spot);
 }
 world.classList.toggle('ucFitSmall',small);
}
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
function render(){
 hideTooltip();graph=currentLayout();world.style.width=graph.width+'px';world.style.height=graph.height+'px';wires.setAttribute('viewBox','0 0 '+graph.width+' '+graph.height);wires.innerHTML='<g class="uc-edge-outlines"></g><g class="uc-edge-interiors"></g>';nodesEl.replaceChildren();
 const total=totals(),domain=selected==='overview'?total:summary(selected);
 const scoped=activeSkill?data().filter(n=>n.skill===activeSkill&&n.kind!=='final'):null,shown=scoped?{n:scoped.filter(n=>progress(selected,n).complete).length,total:scoped.length}:domain;
 $('#count').textContent=total.n+' / '+total.total;$('#count').setAttribute('aria-label',total.n+' of '+total.total+' achievements');$('#sample').textContent='Player tier '+rank(total.n/total.total);
 $('#domainTitle').textContent=selected==='overview'?'Achievement Atlas':activeSkill||domInfo(selected).label;
 $('#domainCount').textContent=shown.n+' / '+shown.total+' earned';
 $('.domainProgress').setAttribute('aria-valuenow',Math.floor(shown.n/Math.max(1,shown.total)*100));$('.domainProgress i').style.width=(shown.n/Math.max(1,shown.total)*100)+'%';
 renderSkillNavigation();$('#fit small').textContent='Fit';
 for(const e of graph.edges)edge(e);
 // Render navigation roots with the original frame and original sprite
 // renderer. They never acquire achievement IDs or affect completion counts.
 const labels=[];for(const p of graph.anchors.values()){
  const n=p.node,b=document.createElement('button');b.type='button';b.className='node compact ucBranchRoot';b.dataset.branch=n.id;b.title=n.label;
  b.setAttribute('aria-label',(n.kind==='domain'?'Open domain: ':'Focus skill: ')+n.label);
  b.innerHTML='<span class="ucFrame task" aria-hidden="true">'+pixelIcon(n.icon,'#ddd')+'</span>';
  if(selected==='overview'&&n.kind==='domain'){b.dataset.axis=graph.sectors.find(s=>s.id===n.domain)?.axis||'right';const text=document.createElement('span');text.className='ucBranchLabel';text.textContent=n.label;b.append(text);labels.push({p,b,label:text})}
  b.onclick=()=>{hideTooltip();playClick();if(selected==='overview')select(n.domain);else if(n.kind==='skill')selectSkill(n.skill);else if(activeSkill)selectSkill('');else startView()};placed(b,p);
 }
 placeRootLabels(labels);if(labels.length&&document.fonts?.status==='loading')document.fonts.ready.then(()=>{if(labels.every(x=>x.b.isConnected))placeRootLabels(labels)});
 for(const n of data()){
   const p=graph.positions.get(n.id);if(!p)continue;
   const b=document.createElement('button');b.type='button';b.className='node '+status(n)+' '+mode+(n.kind==='convergence'?' convergent':'')+(n.kind==='final'?' ultimate':'');b.dataset.id=n.id;
   const done=progress(n.domain,n).complete,name=visibleName(n,done);
   b.dataset.frame=frameType(n);b.dataset.domain=n.domain;
   b.setAttribute('aria-label',name+', '+(n.tier==='L'?'Legendary':'Tier '+n.tier)+(done?', earned':''));
   if(mode==='compact'){b.innerHTML=frameFor(n,done)}else fillCard(b,n,done);
   if(mode==='expanded'){b.classList.add('ucCardFace');b.style.height=p.h+'px'}
   b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')showTooltip(b,n)});
   b.addEventListener('pointerleave',hideTooltip);
   b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))showTooltip(b,n)});
   b.addEventListener('blur',hideTooltip);
   b.onclick=()=>{hideTooltip();playClick();show(n.id)};placed(b,p);
  }
 renderList();if(needsFit)startView();else update();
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
 const all=(selected==='overview'?Object.values(trees).flat():data()).filter(n=>!query||[n.hidden&&!progress(n.domain,n).complete?'Hidden achievement':n.name,n.skill,n.discipline,n.domain].join(' ').toLowerCase().includes(query));
 for(const n of all){
  const done=progress(n.domain,n).complete,b=document.createElement('button');b.className='listItem ucCardFace '+(done?'done':'ready');b.type='button';b.dataset.frame=frameType(n);fillCard(b,n,done);b.setAttribute('aria-label',visibleName(n,done)+', '+(n.tier==='L'?'Legendary':'Tier '+n.tier)+(done?', earned':''));
  b.onclick=()=>{if(selected!=='overview'&&n.domain!==selected)select(n.domain);show(n.id)};list.append(b)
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
function notifySave(){const el=$('#save');el.textContent='Progress saved';el.classList.add('visible');clearTimeout(saveTimer);saveTimer=setTimeout(()=>{el.classList.remove('visible');el.textContent=''},2600)}
function saveState(n,value){
 if(!achievementProgress.canTrack())return;
 if(!achievementProgress.set(n.domain,n,value)){$('#trackingInfo').textContent='Storage unavailable. No changes saved.';return}
 render();show(n.id);notifySave();try{parent.updateProfile?.()}catch{}
}
function show(id){
 const n=byId(id);if(!n)return;current=id;const result=progress(n.domain,n),done=result.complete;
 $('#milestoneBody').hidden=false;$('#guideBody').hidden=true;
 $('#detailIcon').className=done?'done':'ready';$('#detailIcon').innerHTML=frameFor(n,done);
 $('#status').textContent=done?'Achievement earned':n.kind==='final'?'Ultimate title':n.kind==='convergence'?'Convergence achievement':'Achievement';$('#status').className=done?'done':'ready';
 $('#milestoneTitle').textContent=n.name;$('#milestoneTitle').style.color='';$('#detail').dataset.frame=frameType(n);$('#detail').classList.toggle('done',done);$('#difficulty').textContent=(n.tier==='L'?'Legendary':'Tier '+n.tier)+' · '+n.skill;
 $('#requirement').textContent=n.desc;$('#verification').textContent=n.verification;
 $('#prerequisite').textContent=n.description;$('#related').replaceChildren();
 // The map draws a single primary progression edge per achievement. All
 // other documented relationships remain explicit and directly navigable.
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
   if(selected!=='overview'&&target.domain!==selected)select(target.domain);
   else if(activeSkill&&target.skill!==activeSkill)selectSkill(target.skill);
   focusPoint(graph.positions.get(target.id));show(target.id)
  };
  $('#related').append(b)
 }
 $('#progressLabel').textContent=done?'1 / 1':'0 / 1';$('#milestoneProgress').setAttribute('aria-valuenow',done?100:0);$('#milestoneProgress i').style.width=done?'100%':'0%';$('#milestoneProgress').classList.toggle('earned',done);
 const canTrack=achievementProgress.canTrack();
 $('#trackingInfo').textContent=!canTrack?'Sign in to track your achievement progress.':n.kind==='final'?'Automatically earned when all '+totals().total+' counted achievements are completed.':'Self-tracked completion; submit evidence separately for verification.';$('#completionDate').textContent=result.date?'Earned '+result.date:'';
 $('#allTiers').hidden=true;$('#counterForm').hidden=true;
 const action=$('#action');action.hidden=n.kind==='final'||!canTrack;action.disabled=!canTrack;action.textContent=done?'Undo completion':'Mark complete';action.onclick=()=>saveState(n,Number(!done));
 const link=$('#guideBtn');link.hidden=!canTrack;link.href='index.html#handbook/'+n.domain+'/'+n.id;link.onclick=e=>{if(parent.openHandbook&&!e.ctrlKey&&!e.metaKey){e.preventDefault();parent.openHandbook(n.domain,n.id)}};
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
 else if(e.key==='0')startView();
 else if(e.key.toLowerCase()==='f')fit();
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
$('#fit').onclick=fit;$('#start').onclick=startView;
let previousSize='';
const observer=new ResizeObserver(()=>{
 const size=viewport.clientWidth+'x'+viewport.clientHeight;
 if(size!==previousSize){previousSize=size;if(needsFit)startView();else update()}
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
document.fonts?.ready.then(()=>{if(mode==='expanded'){needsFit=true;render()}});
window.addEventListener('achievementcatalog',()=>{loadProgress();render();if(dlg.open&&current!==null){if(byId(current))show(current);else dlg.close()}});
achievementCatalog.refresh();

