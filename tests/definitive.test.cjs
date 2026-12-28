'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),cp=require('node:child_process'),path=require('node:path');
const base=require('../catalogue-v2.json'),master=require('../docs/definitive/master-candidate-baseline.json'),counts=require('../docs/definitive/counts.json'),L=require('../achievement-definitive-layout.js');
const s=fs.readFileSync('achievement-definitive-data.js','utf8'),payload=vm.runInNewContext(s+'\nucDefinitive');
const all=base.achievements.concat(payload.additions);
assert.equal(base.achievements.filter(n=>n.counts).length,263);assert.equal(all.filter(n=>n.counts).length,536);
assert.equal(counts.domainTotal,521);assert.equal(counts.counted,536);assert.equal(all.filter(n=>n.kind==='final'&&n.counts===false).length,1);assert.equal(all.filter(n=>n.hidden).length,9);
assert.equal(new Set(all.map(n=>n.id)).size,all.length);assert.equal(new Set(all.map(n=>n.title.toLowerCase())).size,all.length);
const prior=new Map(master.additions.map(n=>[n.id,JSON.stringify(n)]));
for(let n of payload.additions){if(prior.has(n.id))assert.equal(JSON.stringify(n),prior.get(n.id));else{assert(n.guide&&n.guide.test&&n.guide.exercises.length>=3&&n.sources.every(u=>u.startsWith('https://')))}}
for(let n of base.achievements){const patch=payload.refinements[n.id];if(patch?.verification)assert(patch.verification.startsWith(n.verification))}
for(let domain of L.domains){let members=all.filter(n=>n.domain===domain);assert(members.length>=70);assert.equal(members.length,counts.domainCounts[domain]);for(let n of members){let id=n.id,seen=new Set();while(id!==null){assert(!seen.has(id),'No cycles '+id);seen.add(id);const target=all.find(x=>x.id===id);assert(target&&target.domain===domain);assert(Object.hasOwn(payload.parents,id));id=payload.parents[id]}}}
const cards=[true,false];let tested=0;
function check(graph,expected,overview=false){
 const positions=graph.positions;assert.equal([...positions.values()].filter(p=>!p.node.virtual).length,expected.length);
 for(let n of expected)assert(positions.has(n.id));
 for(let p of positions.values()){
  assert(Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=graph.width&&p.y>=0&&p.y<=graph.height,p.id);
  if(p.primary)assert(positions.has(p.primary),p.id+' parent missing');
 }
 // Each node except root must be reachable through the drawn shared paths.
 const root=overview?'x-final':graph.roots[0],edges=new Map();
 for(let e of graph.edges){assert(positions.has(e.from));for(let child of e.children){assert(positions.has(child));if(!edges.has(e.from))edges.set(e.from,[]);edges.get(e.from).push(child)}assert(!/NaN|Infinity/.test(e.d))}
 let reached=new Set(),dfs=id=>{if(reached.has(id))return;reached.add(id);for(let n of edges.get(id)||[])dfs(n)};dfs(root);assert.equal(reached.size,positions.size);
 const p=[...positions.values()];let collisions=[];
 for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++){
  const a=p[i],b=p[j],aw=a.node.virtual?(a.node.junction?44:52):graph.cardW,bw=b.node.virtual?(b.node.junction?44:52):graph.cardW;
  if(Math.abs(a.x-b.x)<(aw+bw)/2-1&&Math.abs(a.y-b.y)<(a.h+b.h)/2-1)collisions.push([a.id,b.id]);
 }
 assert.deepEqual(collisions,[],'No overlapping upright cards');
 if(!overview)for(let [id,parent] of graph.selected)assert(positions.get(id).x>positions.get(parent).x);
}
for(let compact of cards){for(let d of L.domains){let rows=all.filter(n=>n.domain===d),heights=new Map(rows.map((n,i)=>[n.id,80+i%5*20]));check(L.geometry(rows,d,compact,heights,payload.parents),rows);tested++}
 let heights=new Map(all.map((n,i)=>[n.id,80+i%5*20]));check(L.radial(all,compact,heights,payload.parents),all,true);tested++}
// Test a catalogue larger than the current version, with unique children.
const extra=Array.from({length:1000},(_,i)=>({...all[0],id:'stress-'+i,links:['p-run1'],name:'Synthetic '+i})),p=Object.assign({},payload.parents,Object.fromEntries(extra.map(n=>[n.id,'p-run1'])));
const st=performance.now();let big=all.concat(extra),gr=L.radial(big,true,null,p);assert.equal([...gr.positions.values()].filter(p=>!p.node.virtual).length,big.length);let ms=performance.now()-st;assert(ms<30000,'Stress layout under 30 seconds in CI; actual UI compact overview uses precomputed geometry');console.log('PASS',tested,'connected compact/expanded layouts;',big.length,'counted+title stress nodes in',Math.round(ms),'ms');
(async()=>{let {findPreferredGuideForAchievement,findCandidateGuideForAchievement,getEntry}=await import('../master/knowledge/content.js');let {candidateGuideCoverage}=await import('../master/knowledge/candidate-guide-map.js');
 for(let n of all){if(n.kind==='final')continue;assert(n.guide||getEntry(candidateGuideCoverage[n.id]?.guideId)||findPreferredGuideForAchievement(n.id)||findCandidateGuideForAchievement(n.id),'Missing guide '+n.id)}
 console.log('PASS 536 guide mappings, frozen criteria and ID retention')})().catch(err=>{console.error(err);process.exit(1)});
