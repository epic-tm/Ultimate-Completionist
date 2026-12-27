'use strict';
// Exercise the real atlas layout, isolated from the browser and persistence.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const repo=path.resolve(__dirname,'..'),catalogue=require('../catalogue-v2.json');
const js=fs.readFileSync(path.join(repo,'achievement-tree-v2.js'),'utf8');
const start=js.indexOf('const tierOrder='),end=js.indexOf('let graph=layout()',start);
assert(start>=0&&end>start,'Atlas layout implementation available');
const layoutCode=js.slice(start,end);
function calc(selected,mode,width,items){
 const context={selected,mode,viewport:{clientWidth:width},domInfo:id=>catalogue.domains.find(d=>d.id===id),data:()=>items??catalogue.achievements.filter(n=>selected==='overview'||n.domain===selected),ucAllCategories:catalogue.domains.map(d=>({...d,name:d.label}))};
 vm.createContext(context);
 return vm.runInContext(layoutCode+'\nlayout()',context);
}
function assertGeometry(nodes,layout){
 assert.equal(layout.positions.size,nodes.length,'One position per node');
 assert.equal(layout.bands.length,new Set(nodes.map(x=>x.skill)).size,'One band per populated skill');
 const pts=[...layout.positions.values()];
 for(let i=0;i<pts.length;i++){
  const p=pts[i];
  assert(p.x-layout.cardW/2>=0&&p.x+layout.cardW/2<=layout.width&&p.y-p.h/2>=0&&p.y+p.h/2<=layout.height,'Card inside canvas');
  for(let j=i+1;j<pts.length;j++){
   const q=pts[j];assert(Math.abs(p.x-q.x)>=layout.cardW||Math.abs(p.y-q.y)>=(p.h+q.h)/2,'No card overlap');
  }
 }
 for(const n of nodes){const p=layout.positions.get(n.id);assert.equal(p.lane.skill,n.skill);assert.equal(p.lane.discipline,n.discipline||'General');if(p.primary){const parent=layout.positions.get(p.primary);assert(parent&&parent.c<p.c,'Primary progression advances left to right');assert(n.links.includes(p.primary));}}
}
let tested=0;
for(const d of catalogue.domains)for(const mode of ['compact','expanded'])for(const width of [390,1440]){
 const nodes=catalogue.achievements.filter(n=>n.domain===d.id),l=calc(d.id,mode,width,nodes);
 assertGeometry(nodes,l);tested++;
 if(nodes.length){
  const larger=nodes.concat(Array.from({length:24},(_,i)=>({...nodes[0],id:'test-extra-'+i})));
  const grown=calc(d.id,mode,width,larger);assertGeometry(larger,grown);assert(grown.height>l.height,'New nodes reserve more space');
 }
 const expectedW=mode==='compact'?52:336;assert.equal(l.cardW,expectedW);assert.equal(l.cardH,mode==='compact'?52:80);
}
for(const width of [390,1440])for(const mode of ['compact','expanded']){
 const r=calc('overview',mode,width),nodes=catalogue.achievements;
 assert.equal(r.positions.size,nodes.length);assert.equal(r.sectors.length,8);
 const core=r.sectors.find(s=>s.id==='convergence');
 assert.equal(core.x,r.origin.x);assert.equal(core.y,r.origin.y);
 const pts=[...r.positions.values()];
 for(let i=0;i<pts.length;i++){
  const p=pts[i];assert(p.x-r.cardW/2>=0&&p.x+r.cardW/2<=r.width&&p.y-p.h/2>=0&&p.y+p.h/2<=r.height);
  for(let j=i+1;j<pts.length;j++){const q=pts[j];assert(Math.abs(p.x-q.x)>=r.cardW||Math.abs(p.y-q.y)>=(p.h+q.h)/2,'Overview cards do not overlap')}
 }
 for(const n of nodes)assert.equal(r.positions.get(n.id).sector,n.domain);
 for(const a of r.sectors)for(const b of r.sectors)if(a!==b)assert(Math.abs(a.x-b.x)>=(a.width+b.width)/2||Math.abs(a.y-b.y)>=(a.height+b.height)/2,'Separate sectors');
 console.log('Overview',mode,width,r.width,r.height);
}
console.log('PASS:',tested,'domain/mode/viewport layouts + four full atlas layouts, no overlaps, expandable catalogue');
