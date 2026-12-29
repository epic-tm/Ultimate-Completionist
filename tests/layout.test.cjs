'use strict';
// Real deterministic family-tree geometry, independent of browser and saves.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const repo=path.resolve(__dirname,'..'),catalogue=require('../catalogue-v2.json');
const js=fs.readFileSync(path.join(repo,'achievement-tree-v2.js'),'utf8');
const start=js.indexOf('const tierOrder='),end=js.indexOf('let graph=layout()',start);
assert(start>=0&&end>start,'Family-tree layout implementation available');
function calc(selected,mode,width,items,activeSkill=''){
 const context={selected,activeSkill,mode,viewport:{clientWidth:width},domInfo:id=>catalogue.domains.find(d=>d.id===id),data:()=>items??catalogue.achievements.filter(n=>selected==='overview'||n.domain===selected),ucAllCategories:catalogue.domains.map(d=>({...d,name:d.label}))};
 vm.createContext(context);const l=vm.runInContext(js.slice(start,end)+'\nlayout()',context);l.route=e=>vm.runInContext('routeForEdge',context)(l,e);return l;
}
function geometry(nodes,layout,overview=false){
 assert.equal(layout.positions.size,nodes.length,'Every achievement appears once');
 const pts=[...layout.allPoints.values()];
 for(let i=0;i<pts.length;i++){
  const p=pts[i];assert(p.x-p.w/2>=0&&p.x+p.w/2<=layout.width&&p.y-p.h/2>=0&&p.y+p.h/2<=layout.height,'Every node is inside canvas');
  for(let j=i+1;j<pts.length;j++){const q=pts[j];assert(Math.abs(p.x-q.x)>=(p.w+q.w)/2||Math.abs(p.y-q.y)>=(p.h+q.h)/2,`No node overlap: ${p.node.id}, ${q.node.id}`)}
 }
 const parent=new Map(),adj=new Map();
 for(const e of layout.edges){const a=layout.allPoints.get(e.from),b=layout.allPoints.get(e.to);assert(a&&b&&a!==b,'No dangling edges');
  assert(!parent.has(e.to),'Exactly one structural parent');parent.set(e.to,e.from);
  (adj.get(e.from)??(adj.set(e.from,[]),adj.get(e.from))).push(e.to);
  const route=layout.route(e);assert(route.length>=2,'Every edge has a visible route');for(let i=1;i<route.length;i++){const p=route[i-1],q=route[i];assert(p.x===q.x||p.y===q.y,'All connectors are orthogonal');for(const r of pts){if(r===a||r===b)continue;const hit=p.x===q.x?Math.abs(p.x-r.x)<r.w/2&&Math.min(p.y,q.y)<r.y+r.h/2&&Math.max(p.y,q.y)>r.y-r.h/2:Math.abs(p.y-r.y)<r.h/2&&Math.min(p.x,q.x)<r.x+r.w/2&&Math.max(p.x,q.x)>r.x-r.w/2;assert(!hit,`No connector runs through an unrelated card: ${e.from} -> ${e.to} via ${r.node.id}`)}}
  if(!e.core&&!e.backbone){
   const v=e.axis==='up'||e.axis==='down',dir=e.axis==='left'||e.axis==='up'?-1:1;
   assert(dir*(v?b.y-a.y:b.x-a.x)>=(v?(a.h+b.h)/2:(a.w+b.w)/2)+(layout.cardW===52&&v?2:8),'Short orthogonal progression gutter');
   if(a.node.kind==='achievement')assert(b.node.links.includes(a.node.id),'Primary achievement parent is an actual documented link');
  }
 }
 const root=overview?'x-final':layout.origin.node.id;
 const seen=new Set(),walk=id=>{assert(!seen.has(id),'Acyclic tree');seen.add(id);for(const n of adj.get(id)||[])walk(n)};walk(root);
 assert.equal(seen.size,layout.allPoints.size,'One connected tree includes all achievements and navigation roots');
 assert.equal(layout.edges.length,layout.allPoints.size-1);
 for(const n of nodes){const p=layout.positions.get(n.id);assert.equal(p.lane.skill,n.skill);if(overview)assert.equal(p.sector,n.domain)}
}
// Pin the actual reference geometry, not an arbitrary smaller zoom.
const physical=calc('physical','compact',1440),first=physical.positions.get('p-run1'),second=physical.positions.get('p-run5');
assert.equal(second.x-first.x,60,'Reference horizontal center pitch');
const standardGap=[...physical.positions.values()].some(a=>[...physical.positions.values()].some(b=>a.x===b.x&&Math.abs(a.y-b.y)===54));
assert(standardGap,'Reference vertical center pitch');
const runEdge=physical.edges.find(e=>e.from==='p-run1'&&e.to==='p-run5'),runWire=physical.route(runEdge);
assert.equal(runWire[0].x-first.x,22,'Line reaches standard frame visible alpha edge');
assert.equal(second.x-runWire.at(-1).x,22,'Line meets the target standard visible frame');
let tested=0;
for(const d of catalogue.domains.filter(d=>d.id!=='convergence'))for(const mode of ['compact','expanded'])for(const width of [390,1440]){
 const nodes=catalogue.achievements.filter(n=>n.domain===d.id),l=calc(d.id,mode,width,nodes);
 geometry(nodes,l);tested++;
 const sample=nodes.filter(n=>n.skill===nodes[0].skill);geometry(sample,calc(d.id,mode,width,nodes,nodes[0].skill));
 const larger=nodes.concat(Array.from({length:24},(_,i)=>({...nodes[0],id:'test-extra-'+i,links:[]})));
 const grown=calc(d.id,mode,width,larger);geometry(larger,grown);assert(grown.height>=l.height,'New nodes reserve space');
 assert.equal(l.cardW,mode==='compact'?52:336);assert.equal(l.cardH,mode==='compact'?52:80);
}
for(const width of [390,1440])for(const mode of ['compact','expanded']){
 const l=calc('overview',mode,width),nodes=catalogue.achievements;geometry(nodes,l,true);assert.equal(l.sectors.length,8);
 const centre=l.positions.get('x-final');assert(centre.x===l.origin.x&&centre.y===l.origin.y,'Derived title at shared origin');
 for(const a of l.sectors)for(const b of l.sectors)if(a!==b)assert(Math.abs(a.x-b.x)>=(a.width+b.width)/2||Math.abs(a.y-b.y)>=(a.height+b.height)/2,'Domain sector bounds separate');
 console.log('Overview',mode,width,l.width,l.height);
}
const stress=catalogue.achievements.concat(catalogue.achievements.filter(n=>n.domain!=='convergence').flatMap(n=>[1,2,3,4].map(i=>({...n,id:n.id+'-test-extra-'+i,links:n.links.map(id=>id+'-test-extra-'+i)}))));
geometry(stress,calc('overview','compact',390,stress),true);
const convergenceGrowth=catalogue.achievements.concat(Array.from({length:31},(_,i)=>({...catalogue.achievements.find(n=>n.kind==='convergence'),id:'convergence-extra-'+i})));
for(const mode of ['compact','expanded'])geometry(convergenceGrowth,calc('overview',mode,390,convergenceGrowth),true);
console.log('PASS:',tested,'domain/mode/viewport layouts + skill focus + expanded catalogue + four connected full atlases and',stress.length,'node stress; no node overlap or dangling branch.');
