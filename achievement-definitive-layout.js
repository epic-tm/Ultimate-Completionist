/* Clean-room ordered advancement tree layout. Primary relationships are display
   relationships only. All paths contain perpendicular segments; frames upright. */
(function(root){
'use strict';
const domains=['physical','mental','intellectual','creative','technical','practical','communication'];
const rid=d=>'@'+d, round=n=>Math.round(n);
function hierarchy(items,d,parents){
 const lookup=new Map(items.map(n=>[n.id,n]));
 const root={id:rid(d),domain:d,virtual:true,children:[]};
 const index=new Map([[root.id,root],...items.map(n=>[n.id,{...n,children:[]}])]);
 const selected=new Map();
 for(const n of items){
  let p=parents?.[n.id];if(p===undefined)p=(n.links||[]).find(id=>lookup.has(id)&&id!==n.id);
  if(!lookup.has(p)||p===n.id)p=root.id;
  let k=p,seen=new Set([n.id]);while(k!==root.id&&selected.has(k)){if(seen.has(k)){p=root.id;break}seen.add(k);k=selected.get(k)}
  selected.set(n.id,p);
 }
 // Verify even forward edges; break corrupt input gracefully at root rather than loop.
 for(const n of items){let k=n.id,seen=new Set();while(k!==root.id){if(seen.has(k)){selected.set(n.id,root.id);break}seen.add(k);k=selected.get(k)||root.id}}
 for(const n of items)index.get(selected.get(n.id)).children.push(index.get(n.id));
 // Stable family order is first occurrence in approved catalogue, then explicit
 // new proposals; independent root families ordered by discipline, not tier.
 const familyOrder=new Map([...new Set(items.map(n=>n.skill))].map((s,i)=>[s,i]));
 root.children.sort((a,b)=>(familyOrder.get(a.skill)||0)-(familyOrder.get(b.skill)||0));
 const groups=new Map();for(const n of root.children){const k=n.skill||'General';if(!groups.has(k))groups.set(k,[]);groups.get(k).push(n)}
 root.children=[];
 for(const [skill,list] of groups){if(list.length<2){root.children.push(...list);continue}
  const hub={id:rid(d)+':'+skill,domain:d,skill,virtual:true,junction:true,children:list};index.set(hub.id,hub);selected.set(hub.id,root.id);
  for(const n of list)selected.set(n.id,hub.id);root.children.push(hub);
 }
 return {root,index,selected};
}
function nodeHeight(n,compact,measured){if(compact||n.virtual)return 52;return Math.max(80,measured?.get(n.id)||80)}
function geometry(items,d,compact,measured,parents){
 const {root,index,selected}=hierarchy(items,d,parents);
 const w=compact?52:336, gap=compact?14:22, step=w+(compact?24:48);
 // Contour packing merges each ordered subtree as close to its predecessor as
 // their actual node rectangles permit. This saves empty leaf-only lanes.
 function pack(node){
  const h=nodeHeight(node,compact,measured);
  const children=node.children.map(pack);let placed=[],low=[],high=[];
  for(const child of children){
   let delta=0;if(placed.length){delta=-Infinity;for(let i=0;i<Math.min(high.length,child.low.length);i++)delta=Math.max(delta,high[i]+gap-child.low[i]);if(!Number.isFinite(delta))delta=0}
   const moved=child.positions.map(p=>({...p,y:p.y+delta,depth:p.depth+1}));placed.push({y:delta,positions:moved});
   child.low.forEach((v,i)=>{low[i]=Math.min(low[i]??Infinity,v+delta);high[i]=Math.max(high[i]??-Infinity,child.high[i]+delta)});
  }
  const center=placed.length?(placed[0].y+placed.at(-1).y)/2:0;
  let positions=[{id:node.id,node,y:0,depth:0,h}];
  for(const child of placed)positions.push(...child.positions.map(p=>({...p,y:p.y-center})));
  return {positions,low:[-h/2,...low.map(v=>v-center)],high:[h/2,...high.map(v=>v-center)]}
 }
 const flat=pack(root).positions, pad=32;
 const minY=Math.min(...flat.map(p=>p.y-p.h/2)),maxY=Math.max(...flat.map(p=>p.y+p.h/2));
 const positions=new Map(flat.map(p=>[p.id,{...p,x:round(p.depth*step+w/2+pad),y:round(p.y-minY+pad),sector:d,primary:selected.get(p.id),lane:{skill:p.node.skill,discipline:p.node.discipline},c:p.depth,row:p.y,rowH:p.h}]));
 const edges=[];
 for(const n of index.values()){
  if(!n.children.length)continue;
  const p=positions.get(n.id),kids=n.children.map(c=>positions.get(c.id)); const mid=round(p.x+step/2);
  // Shared trunk, no duplicate parallel segments and no coloured special routes.
  edges.push({from:n.id,children:kids.map(k=>k.id),d:`M${p.x} ${p.y} H${mid} M${mid} ${Math.min(p.y,...kids.map(k=>k.y))} V${Math.max(p.y,...kids.map(k=>k.y))} `+kids.map(k=>`M${mid} ${k.y} H${k.x}`).join(' ')});
 }
 return {positions,edges,width:Math.max(...flat.map(p=>p.depth))*step+w+pad*2,height:round(maxY-minY+pad*2),origin:positions.get(root.id),cardW:w,cardH:compact?52:80,roots:[root.id],index,selected};
}
function radial(items,compact,measured,parents){
 const w=compact?52:336, maxH=Math.max(52,...items.map(n=>nodeHeight(n,compact,measured)));
 const diag=Math.hypot(w,maxH),gap=compact?12:26;
 const sectorAngle=2*Math.PI/7, all=[], edges=[], roots=[], byId=new Map();
 const core=items.find(n=>n.kind==='final'),rest=items.filter(n=>n.domain==='convergence'&&n.kind!=='final');
 if(!core)throw Error('Missing final title');
 const add=(node,angle,depth,r,sector)=>{const p={id:node.id,node,angle,depth,r,sector,h:nodeHeight(node,compact,measured),c:depth,row:angle,primary:null};all.push(p);byId.set(p.id,p);return p};
 const final=add(core,0,0,0,'convergence');
 const leafCount=n=>n.children?.length?n.children.reduce((sum,c)=>sum+leafCount(c),0):1;
 const ringRadius=compact?220:diag*2.35;
 const trees=domains.map(d=>hierarchy(items.filter(n=>n.domain===d),d,parents));
 // Give dense trees correspondingly more angular breathing room without losing
 // the seven-branch rhythm. Weight by sqrt(leaves), reserve a real sector gap.
 const weights=trees.map(t=>Math.sqrt(leafCount(t.root))),sum=weights.reduce((a,b)=>a+b,0);
 const sectorGap=.12;let start=-Math.PI/2-sectorAngle/2;
 const depths=new Map(),sectorBounds=new Map();
 function traverse(n,lo,hi,depth,d){
  const mid=(lo+hi)/2,p=add(n,mid,depth,0,d);
  if(!depths.has(depth))depths.set(depth,[]);depths.get(depth).push(p);
  const count=leafCount(n);let cursor=lo;
  for(const child of n.children){const next=cursor+(hi-lo)*leafCount(child)/count;traverse(child,cursor,next,depth+1,d);cursor=next}
 }
 for(let i=0;i<trees.length;i++){
  const arc=(2*Math.PI-7*sectorGap)*(weights[i]/sum),end=start+arc;
  sectorBounds.set(domains[i],[start,end]);traverse(trees[i].root,start,end,1,domains[i]);roots.push(rid(domains[i]));start=end+sectorGap;
 }
 // Make every ring fit actual angular separation, not a nominal difficulty
 // column. Chord clearance uses the diagonal of upright rectangles.
 // Independent sector radii prevent a single densely branched discipline
 // from pushing every other branch far away. Two radial lanes alternate
 // siblings within the same level. Keep adjacent sectors angularly separated.
 for(const domain of domains){
  const [lo,hi]=sectorBounds.get(domain);
  let radius=ringRadius+diag+gap;
  for(const [depth,allDepth] of [...depths].sort((a,b)=>a[0]-b[0])){
   const arr=allDepth.filter(p=>p.sector===domain).sort((a,b)=>a.angle-b.angle);if(!arr.length)continue;
   arr.forEach((p,i)=>{const even=lo+(hi-lo)*(i+.5)/arr.length;p.angle=depth===1?p.angle:.22*p.angle+.78*even});
   // Pick the smallest actual occupied radial span, rather than a fixed lane
   // count. A sparse branch can stay one lane; a wide branch staggers only as
   // much as necessary. This reduces the inner dead space found in comparison.
   let best=null,clearance=diag+gap;
   for(let layers=1;layers<=Math.min(depth===1?1:5,arr.length);layers++){
    let needed=0;
    for(let lane=0;lane<layers;lane++){
     const angles=arr.filter((_,i)=>i%layers===lane).map(p=>p.angle).sort((a,b)=>a-b);
     if(angles.length>1){let min=Infinity;for(let i=1;i<angles.length;i++)min=Math.min(min,angles[i]-angles[i-1]);needed=Math.max(needed,clearance/(2*Math.sin(min/2))-lane*clearance)}
    }
    const start=Math.max(radius,needed),end=start+(layers-1)*clearance;
    if(!best||end<best.end-1)best={layers,start,end};
   }
   for(let i=0;i<arr.length;i++){arr[i].radialLane=i%best.layers;arr[i].r=best.start+arr[i].radialLane*clearance}
   radius=best.end+clearance;

  }
 }
 // Distribute cross-domain feats into the central approaches to the domains
 // they genuinely integrate; balance by currently assigned count. They join
 // that domain's central spoke, never become a disconnected eighth sector.
 const buckets=new Map(domains.map(d=>[d,[]]));
 for(const n of rest){
  const related=domains.filter(d=>n.links?.some(id=>items.some(x=>x.id===id&&x.domain===d)));
  const d=(related.length?related:domains).sort((a,b)=>buckets.get(a).length-buckets.get(b).length)[0];
  buckets.get(d).push(n);
 }
 for(const domain of domains){const group=buckets.get(domain),root=byId.get(rid(domain)),[lo,hi]=sectorBounds.get(domain),arc=hi-lo;
  group.forEach((n,i)=>{const offset=(i-(group.length-1)/2)*(arc/(Math.max(3,group.length+1)));add(n,root.angle+offset,0,ringRadius*(i%2?.94:.66),'convergence').primary=root.id})
 }
 // A rare near-boundary collision is resolved by shifting only neighboring
 // subtree rings outward; maintain upright card spacing. Avoid unbounded loops.
 const actual=p=>({x:p.r*Math.cos(p.angle),y:p.r*Math.sin(p.angle)});
 for(let pass=0;pass<16;pass++){
  let changed=false;
  for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){
   const a=all[i],b=all[j];if(a===final||b===final||a.sector===b.sector&&a.depth>0&&b.depth>0)continue;
   const ap=actual(a),bp=actual(b);if(Math.abs(ap.x-bp.x)>=w+gap||Math.abs(ap.y-bp.y)>=(a.h+b.h)/2+gap)continue;
   const moved=a.depth===0&&b.depth===0?(b.r>=a.r?b:a):a.depth===0?b:b.depth===0?a:(b.r>=a.r?b:a);
   if(moved.depth===0){moved.r+=diag*.8}
   else for(const q of all)if(q.sector===moved.sector&&q.depth>=moved.depth)q.r+=diag*.62;
   changed=true;
  }
  if(!changed)break;
 }
 for(const p of all){p.x=round(p.r*Math.cos(p.angle));p.y=round(p.r*Math.sin(p.angle));p.rowH=p.h;}
 // A local orthogonal coordinate system for each parent creates shared
 // junctions with right-angle corners in its outward direction; nodes are not
 // rotated. The central paths are radial stems meeting the actual final node.
 // Test rotated orthogonal route candidates against other upright cards.
 // The selected bend is deterministic; prefer fewer obstructed unrelated cards,
 // then shorter wire length. No additional achievement/connector is invented.
 const boxes=all.map(q=>({id:q.id,x:q.x,y:q.y,hw:(q.node.virtual?22:w/2)+4,hh:(q.node.virtual?22:q.h/2)+4}));
 function hits(seg,box){
  const [a,b]=seg,x0=box.x-box.hw,x1=box.x+box.hw,y0=box.y-box.hh,y1=box.y+box.hh;
  if(Math.max(a.x,b.x)<x0||Math.min(a.x,b.x)>x1||Math.max(a.y,b.y)<y0||Math.min(a.y,b.y)>y1)return false;
  let t0=0,t1=1;const dx=b.x-a.x,dy=b.y-a.y;
  for(const [d,n] of [[-dx,a.x-x0],[dx,x1-a.x],[-dy,a.y-y0],[dy,y1-a.y]]){
   if(Math.abs(d)<1e-8){if(n<0)return false;continue}
   const r=n/d;if(d<0)t0=Math.max(t0,r);else t1=Math.min(t1,r);if(t0>t1)return false;
  }return true
 }
 let routeObstructions=0;
 function routed(p,kids){
  if(!kids.length)return;
  const ignored=new Set([p.id,...kids.map(k=>k.id)]),others=boxes.filter(b=>!ignored.has(b.id));
  let best=null,alternatives=[];
  function geometry(angle,bend,v){
   const cos=Math.cos(angle),sin=Math.sin(angle),xy=(x,y)=>({x:round(p.x+x*cos-y*sin),y:round(p.y+x*sin+y*cos)});
   const levels=[...new Set([0,...v.map(q=>q.y)])].sort((a,b)=>a-b);
   // Split trunk at real branch junctions so any local avoidance preserves
   // exactly the same connection points as the undetoured shared trunk.
   const local=[[[0,0],[bend,0]],...levels.slice(1).map((y,i)=>[[bend,levels[i]],[bend,y]]),...v.map(q=>[[bend,q.y],[q.x,q.y]])];
   return {local,xy,segments:local.map(([a,b])=>[xy(...a),xy(...b)])}
  }
  function evaluate(segments,others){
   const hit=new Set();let length=0;
   for(const seg of segments){length+=Math.hypot(seg[1].x-seg[0].x,seg[1].y-seg[0].y);for(const box of others)if(hits(seg,box))hit.add(box.id)}
   return {hit,length}
  }
  for(const angle of [p.angle,p.angle+.12,p.angle-.12,byId.get(rid(p.sector))?.angle??p.angle]){
   const cos=Math.cos(angle),sin=Math.sin(angle),local=k=>({x:(k.x-p.x)*cos+(k.y-p.y)*sin,y:-(k.x-p.x)*sin+(k.y-p.y)*cos});
   const v=kids.map(local),nx=Math.min(...v.map(q=>q.x));
   for(const f of [.18,.28,.44,.60,.78,.9]){
    const bend=nx*f,g=geometry(angle,bend,v),e=evaluate(g.segments,others);
    let anch=0;for(const seg of g.segments)for(const pt of seg)for(const b of others)if(Math.abs(pt.x-b.x)<b.hw&&Math.abs(pt.y-b.y)<b.hh)anch++;
    const score=e.hit.size*20000+anch*40000+e.length+Math.abs(angle-p.angle)*120;
    const candidate={...g,score,hit:e.hit.size};alternatives.push(candidate);if(!best||score<best.score)best=candidate;
   }
  }
  // An orthogonal local rectangular bypass can avoid unrelated upright cards
  // with no topology changes. Only blocked segments get an extra turn; the
  // endpoints stay the exact shared junctions.
  function detour(choice){
   let segments=[];
   for(const pair of choice.local){
    const [a,b]=pair,xy=choice.xy,plain=[[xy(...a),xy(...b)]],original=evaluate(plain,others);
    if(!original.hit.size){segments.push(...plain);continue}
    let chosen=plain,score=original.hit.size*20000+original.length,remaining=original.hit.size;
    const horizontal=Math.abs(a[1]-b[1])<1e-6;
    function tryPoints(points){const pts=points.map(q=>xy(...q)),candidate=pts.slice(1).map((q,i)=>[pts[i],q]),result=evaluate(candidate,others),v=result.hit.size*20000+result.length+10;
     if(v<score){score=v;chosen=candidate;remaining=result.hit.size}}
    for(const offset of [14,-14,24,-24,36,-36,48,-48,66,-66,88,-88,112,-112,148,-148]){
     const c=horizontal?[a[0],a[1]+offset]:[a[0]+offset,a[1]],d=horizontal?[b[0],b[1]+offset]:[b[0]+offset,b[1]];tryPoints([a,c,d,b]);
    }
    // A lead-in/lead-out detour can go around a block near a junction without
    // changing the junction itself. Only try if the simpler bypass failed.
    if(compact&&remaining){
     for(const lead of [.12,.26,.4])for(const offset of [32,-32,60,-60,94,-94,142,-142]){
      const aa=[a[0]+(b[0]-a[0])*lead,a[1]+(b[1]-a[1])*lead],bb=[b[0]-(b[0]-a[0])*lead,b[1]-(b[1]-a[1])*lead];
      const c=horizontal?[aa[0],aa[1]+offset]:[aa[0]+offset,aa[1]],d=horizontal?[bb[0],bb[1]+offset]:[bb[0]+offset,bb[1]];
      tryPoints([a,aa,c,d,bb,b]);
     }
    }
    segments.push(...chosen);
   }
   const e=evaluate(segments,others);return {segments,hit:e.hit.size,score:e.hit.size*20000+e.length};
  }
  let routed=detour(best);
  if(compact&&routed.hit){alternatives.sort((a,b)=>a.score-b.score);for(const candidate of alternatives.slice(1,4)){const next=detour(candidate);if(next.score<routed.score)routed=next;if(!routed.hit)break}}
  routeObstructions+=routed.hit;
  const d=routed.segments.map(([a,b])=>`M${a.x} ${a.y} L${b.x} ${b.y}`).join(' '),obstruction=routed.hit;
  edges.push({from:p.id,children:kids.map(k=>k.id),d,obstructions:obstruction});
 }
 // Root and convergence paths meet the same central origin, not bounding boxes.
 // Start with single spoke, no fake intermediary achievement or coloured route.
 for(const id of roots){
  const p=byId.get(id),domain=p.sector,group=buckets.get(domain).map(n=>byId.get(n.id)),cos=Math.cos(p.angle),sin=Math.sin(p.angle);
  const mid=Math.min(p.r*.48,ringRadius*.56);
  const xy=(x,y)=>`${round(x*cos-y*sin)} ${round(x*sin+y*cos)}`;
  let route=`M0 0 L${p.x} ${p.y}`,verticals=[];
  for(const k of group){const x=k.x*cos+k.y*sin,y=-k.x*sin+k.y*cos;verticals.push(y);route+=` M${xy(mid,y)} L${xy(x,y)}`;}
  if(verticals.length)route+=` M${xy(mid,Math.min(0,...verticals))} L${xy(mid,Math.max(0,...verticals))}`;
  edges.push({from:core.id,children:[id,...group.map(k=>k.id)],d:route});p.primary=core.id;
 }
 for(const tree of trees)for(const n of tree.index.values()){
  const p=byId.get(n.id),kids=n.children.map(c=>byId.get(c.id));for(const c of kids)c.primary=p.id;routed(p,kids);
 }
 const minX=Math.min(...all.map(p=>p.x-w/2))-45,maxX=Math.max(...all.map(p=>p.x+w/2))+45,minY=Math.min(...all.map(p=>p.y-p.h/2))-45,maxY=Math.max(...all.map(p=>p.y+p.h/2))+45;
 // Keep centre of the composition central, independent of unequal sector sizes.
 const halfW=Math.ceil(Math.max(-minX,maxX)),halfH=Math.ceil(Math.max(-minY,maxY));
 for(const p of all){p.x+=halfW;p.y+=halfH}
 return {positions:byId,edges,width:halfW*2,height:halfH*2,origin:final,cardW:w,cardH:compact?52:80,roots,translate:[halfW,halfH],index:null,routeObstructions};
}
root.ucDefinitiveLayout={domains,rid,geometry,radial};
if(typeof module!=='undefined')module.exports=root.ucDefinitiveLayout;
})(typeof globalThis==='undefined'?window:globalThis);
