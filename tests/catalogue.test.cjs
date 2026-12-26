const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const d=require('../catalogue-v2.json'),base=require('../docs/review/catalogue-v2-baseline.json'),review=require('../docs/review/catalogue-audit.json'),nodes=d.achievements,ids=new Set(nodes.map(n=>n.id)),counted=nodes.filter(n=>n.counts);
assert.equal(base.achievements.filter(n=>n.counts).length,166);assert.equal(ids.size,nodes.length);assert.equal(d.domains.length,8);assert(counted.length>166);assert.equal(review.stats.reviewedCount,166);assert.equal(review.stats.newCount,counted.length);
const sourceIds=new Set(d.publishedV2Ids);assert.deepEqual([...sourceIds].sort(),base.achievements.filter(n=>n.counts).map(n=>n.id).sort());
const retired=d.retiredAchievements||[];const historical=new Map([...nodes,...retired].map(n=>[n.id,n]));for(const n of base.achievements){assert(historical.has(n.id),'Missing historical definition '+n.id);assert.equal(historical.get(n.id).domain,n.domain);if(n.origin.some(x=>/^R\d+\.\d+$/.test(x)))assert(ids.has(n.id),'Calibration ID removed: '+n.id)}
for(const domain of d.domains){assert.equal(domain.count,counted.filter(n=>n.domain===domain.id).length);for(const skill of domain.skills)assert.equal(skill.count,counted.filter(n=>n.domain===domain.id&&n.skill===skill.name).length)}
for(const n of nodes){assert(n.title&&n.description&&n.requirement&&n.verification,n.id);assert(d.tiers[n.tier],n.id);assert(new Set(n.links).size===n.links.length,n.id);for(const id of n.links){assert(ids.has(id),n.id+' references '+id);assert.notEqual(id,n.id)};for(const mode of ['compact','expanded'])assert(n.position[mode].length===2&&n.position[mode].every(Number.isFinite),n.id)}
assert.equal(nodes.filter(n=>n.kind==='final').length,1);assert.equal(nodes.find(n=>n.kind==='final').counts,false);assert.equal(counted.reduce((n,x)=>n+(x.hidden?1:0),0),review.stats.hidden.length);
const bundle=fs.readFileSync(require.resolve('../achievement-data-v2.js'),'utf8');const first=bundle.indexOf('\nconst sprites=');assert.deepEqual(JSON.parse(bundle.slice('const ucCatalogue='.length,first-1)),d);
const store=new Map(),localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)};
const c={localStorage,console,window:null,Intl,Date};c.window=c;c.parent=c;c.UC={self:{role:'Founder',profile:{progress:{entries:{}}}},uid:'founder'};c.questStore={snapshot:()=>({records:{}}),today:()=> '2026-12-27'};
vm.createContext(c);for(const f of ['achievement-data.js','achievement-data-v2.js','achievement-progress.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
const run=s=>vm.runInContext(s,c);
assert.equal(run('categories.length'),7);assert.equal(run('ucAllCategories.length'),8);assert.equal(run('ucLegacyCategories.length'),7);
store.set('uc-core-v1:physical',JSON.stringify({'push-forward':{value:25,date:'2026-12-01'}}));
assert.equal(run("achievementProgress.set('physical',trees.physical.find(n=>n.id==='p-run1'),1)"),true);
assert.equal(JSON.parse(store.get('uc-core-v1:physical'))['push-forward'].value,25);
assert.equal(run("achievementProgress.publicEntries().some(n=>n.item==='push-forward')"),true);assert.equal(run("achievementProgress.summary('physical').n"),1);
for(const n of retired.filter(n=>n.counts)){run(`achievementProgress.set(${JSON.stringify(n.domain)},ucFindAchievement(${JSON.stringify(n.domain)},${JSON.stringify(n.id)}),1)`);assert(run(`achievementProgress.publicEntries().some(n=>n.item===${JSON.stringify(n.id)})`));assert(!run(`trees[${JSON.stringify(n.domain)}].some(n=>n.id===${JSON.stringify(n.id)})`))}
assert.equal(run("achievementProgress.summary('convergence').total"),d.domains.find(x=>x.id==='convergence').count);
assert.equal(run("achievementProgress.progress('convergence',trees.convergence.find(n=>n.kind==='final')).complete"),false);
assert.equal(run("achievementProgress.set('convergence',trees.convergence.find(n=>n.kind==='final'),1)"),false);
run("for(const [domain,items] of Object.entries(trees))for(const n of items)if(n.kind!=='final')achievementProgress.set(domain,n,1)");
assert.equal(run("achievementProgress.progress('convergence',trees.convergence.find(n=>n.kind==='final')).complete"),true);
assert.equal(run("achievementProgress.publicEntries().filter(n=>n.item==='x-final').length"),0);
console.log(`PASS: ${counted.length} counted, 166 audited, seven domains plus Core, synchronized bundle, historical IDs and derived final title.`);
