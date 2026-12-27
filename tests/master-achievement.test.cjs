'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const base=require('../catalogue-v2.json'),review=require('../docs/master/achievement-candidate-audit.json');
const counted=base.achievements.filter(n=>n.counts),ids=new Set(counted.map(n=>n.id));
assert.equal(counted.length,263);assert.equal(ids.size,263);
assert.deepEqual(new Set(review.audit.map(n=>n.id)),ids);assert.equal(review.auditCount,263);
assert.equal(review.candidateCount,review.additions.length);
for(const n of review.additions){assert(!ids.has(n.id),n.id);ids.add(n.id);assert(n.requirement&&n.verification&&n.description&&n.tier&&n.links,n.id);assert(n.status==='candidate');for(const url of n.sources)assert.equal(new URL(url).protocol,'https:')}
ids.add('x-final');for(const n of review.additions)for(const link of n.links)assert(ids.has(link),n.id+'→'+link);
const memory=new Map(),storage={getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v)};
const src=f=>fs.readFileSync(require('node:path').join(__dirname,'..',f),'utf8');
function context(host='127.0.0.1',path='/master/atlas.html',flag=true){
 const parent={UC_MASTER_REVIEW:flag,location:{pathname:path},UC:{uid:'review-fixture-A',self:{role:'Member',profile:{progress:{entries:{}}}}}};
 const c={localStorage:storage,console,window:null,Intl,Date,location:{hostname:host,protocol:'http:'},parent};
 c.window=c;c.window.parent=parent;vm.createContext(c);
 for(const f of ['achievement-data.js','achievement-candidates.js','achievement-data-v2.js','achievement-progress.js','achievement-mastery.js'])vm.runInContext(src(f),c);
 return {c,run:s=>vm.runInContext(s,c)};
}
const safe=context();assert.equal(safe.run('ucMasterCataloguePreview'),true);assert.equal(safe.run('ucCatalogue.achievements.filter(n=>n.counts).length'),292);
assert.equal(safe.run("ucById['p-row2k'].title"),'Find Your Stroke');
for(const [host,path,flag] of [['epic-tm.github.io','/master/atlas.html',true],['127.0.0.1','/index.html',true],['127.0.0.1','/master/atlas.html',false]]){
 const no=context(host,path,flag);assert.equal(no.run('ucMasterCataloguePreview'),false);assert.equal(no.run('ucCatalogue.achievements.filter(n=>n.counts).length'),263);assert.equal(no.run("ucById['p-row2k']"),undefined)
}
const run=safe.run;
assert.equal(run("achievementMastery.partial('physical','p-row2k',35)"),true);
assert.equal(run("achievementMastery.partial('physical','p-row2k',100)"),false);
assert.equal(run("achievementMastery.togglePin('physical','p-row2k')"),true);
assert.equal(run("achievementMastery.get('physical','p-row2k').pin"),true);
assert.equal(run("achievementMastery.get('physical','p-row2k').partial"),35);
assert.equal(run("achievementProgress.progress('physical',trees.physical.find(n=>n.id==='p-row2k')).complete"),false);
assert.equal(run("achievementProgress.publicEntries().length"),0,'Private practice notes never appear in progress exports');
assert.equal(run("achievementMastery.get('physical','p-row2k').history.length"),1);
safe.c.parent.UC.uid='review-fixture-B';assert.equal(run("achievementMastery.get('physical','p-row2k').pin"),false);assert.equal(run("achievementMastery.get('physical','p-row2k').partial"),0);
safe.c.parent.UC.uid='review-fixture-A';assert.equal(run("achievementMastery.get('physical','p-row2k').partial"),35);
const js=src('achievement-tree-v2.js'),layoutJS=js.slice(js.indexOf('const tierOrder='),js.indexOf('let graph=layout()'));
const fixture=JSON.parse(run('JSON.stringify(ucCatalogue)'));
for(const mode of ['compact','expanded'])for(const width of [390,1440]){
 for(const selected of ['overview',...fixture.domains.filter(d=>d.id!=='convergence').map(d=>d.id)]){
  const nodes=fixture.achievements.filter(n=>selected==='overview'||n.domain===selected);
  const c={selected,mode,viewport:{clientWidth:width},domInfo:id=>fixture.domains.find(d=>d.id===id),data:()=>nodes,ucAllCategories:fixture.domains.map(d=>({...d,name:d.label}))};vm.createContext(c);
  const geometry=vm.runInContext(layoutJS+'\nlayout()',c),p=[...geometry.positions.values()];
  assert.equal(p.length,nodes.length);for(let i=0;i<p.length;i++){
   const a=p[i];assert(a.x-geometry.cardW/2>=0&&a.x+geometry.cardW/2<=geometry.width&&a.y-a.h/2>=0&&a.y+a.h/2<=geometry.height);
   for(let j=i+1;j<p.length;j++){const b=p[j];assert(Math.abs(a.x-b.x)>=geometry.cardW||Math.abs(a.y-b.y)>=(a.h+b.h)/2,'No overlap')}
  }
  const orphaned=nodes.filter(n=>!geometry.positions.get(n.id).primary&&n.kind!=='final'&&n.domain!=='convergence'&&!geometry.families.some(f=>f.roots.includes(n.id)));
  assert.equal(orphaned.length,0,'Each family root has a structural hub');if(selected==='overview'){const core=geometry.sectors.find(s=>s.id==='convergence');assert.equal(core.x,geometry.origin.x);assert.equal(core.y,geometry.origin.y)}
 }
}
// Future-scale geometry smoke check: a 1,293-node DAG, not a claim that
// one device can smoothly render arbitrary millions of DOM nodes.
const future=fixture.achievements.concat(Array.from({length:1000},(_,i)=>{
 const source=fixture.achievements[i%fixture.achievements.length];return {...source,id:'future-'+i,kind:'skill',counts:true,domain:source.domain==='convergence'?'physical':source.domain,skill:source.domain==='convergence'?'Endurance':source.skill,links:[]}
}));
const futureContext={selected:'overview',mode:'compact',viewport:{clientWidth:1440},domInfo:id=>fixture.domains.find(d=>d.id===id),data:()=>future,ucAllCategories:fixture.domains.map(d=>({...d,name:d.label}))};vm.createContext(futureContext);
const futureLayout=vm.runInContext(layoutJS+'\nlayout()',futureContext);assert.equal(futureLayout.positions.size,1293);assert(futureLayout.width>0&&futureLayout.height>0);
console.log('PASS: 263 audited + 29 review candidates; 18 refinements; isolated fixture and private practice; 32 candidate geometry combinations, connected family roots, 1,293-node stress layout.');
