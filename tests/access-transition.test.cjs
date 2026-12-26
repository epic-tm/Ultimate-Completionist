const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=f=>fs.readFileSync(require('node:path').join(__dirname,'..',f),'utf8');
const map=new Map(),storage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)};
const c={localStorage:storage,console,window:null,Intl,Date};c.window=c;c.parent=c;
vm.createContext(c);for(const f of ['achievement-release-policy.js','achievement-data.js','achievement-data-v2.js','achievement-progress.js'])vm.runInContext(src(f),c);
const p=c.ucAchievementRelease;
const account=role=>({uid:'test-'+role,self:{role,profile:{progress:{entries:{}}}}});
const on={memberAccess:true,memberEvidence:true,hideLegacyArchive:true};
const selfOnly={memberAccess:true,memberEvidence:false,hideLegacyArchive:true};
for(const x of [null,{}, {self:{role:'Founder'}},account('Other')])for(const mode of [undefined,on,selfOnly]){
  assert.equal(p.achievements(x,mode),false);assert.equal(p.evidence(x,mode),false);assert.equal(p.review(x,mode),false);assert.equal(p.archive(x,mode),false);
}
for(const role of ['Founder','Admin','Verifier','Member']){
 const a=account(role),founder=role==='Founder',reviewer=role!=='Member';
 assert.equal(p.achievements(a),founder);assert.equal(p.evidence(a),founder);assert.equal(p.review(a),founder);assert.equal(p.archive(a),founder);
 assert.equal(p.achievements(a,on),true);assert.equal(p.evidence(a,on),true);assert.equal(p.review(a,on),reviewer);assert.equal(p.archive(a,on),false);
 assert.equal(p.achievements(a,selfOnly),true);assert.equal(p.evidence(a,selfOnly),founder);assert.equal(p.review(a,selfOnly),founder);
}
assert.equal(p.canConnect({origin:'http://localhost:8765',pathname:'/Ultimate-Completionist/'}),false);
assert.equal(p.canConnect({origin:'https://preview.example',pathname:'/Ultimate-Completionist/'}),false);
assert.equal(p.canConnect({origin:'https://epic-tm.github.io',pathname:'/Ultimate-Completionist-review/'}),false);
assert.equal(p.canConnect({origin:'https://epic-tm.github.io',pathname:'/Ultimate-Completionist/'}),true);
assert.equal(p.canConnect({origin:'https://epic-tm.github.io',pathname:'/Ultimate-Completionist/000001'}),true);
assert.equal(p.canConnect({origin:'https://epic-tm.github.io',pathname:'/Ultimate-Completionist/000001/'}),true);
assert.equal(p.canConnect({origin:'https://epic-tm.github.io',pathname:'/Ultimate-Completionist/index.html'}),true);
assert.equal(p.flags.memberAccess,false);assert.equal(p.flags.memberEvidence,false);assert.equal(p.flags.hideLegacyArchive,false);assert.equal(p.flags.cataloguePublish,false);
assert.equal(p.publishable({domain:'physical',item:'p-run1'},new Set(['p-run1']),{}),true);
assert.equal(p.publishable({domain:'physical',item:'draft-unpublished'},new Set(['p-run1']),{}),false);
assert.equal(p.publishable({domain:'physical',item:'old-node'},new Set(),{physical:[{id:'old-node'}]}),true);
assert.equal(p.publishable({domain:'physical',item:'draft-unpublished'},new Set(),{},{cataloguePublish:true}),true);
const published=[{name:'Physical',domain:'physical',nodes:[{id:'p-run1'},{id:'p-retired'}]},{name:'Mental',domain:'mental',nodes:[{id:'m-known'}]}];
const legacy=[{name:'Dexterity',domain:'dexterity',nodes:[{id:'old-legacy'}]}];
const complete=(_d,n)=>['p-run1','p-retired','m-known','old-legacy'].includes(n.id);
assert.equal(p.historicalTitle('Physical Master',published,legacy,complete,3),true);
assert.equal(p.historicalTitle('Dexterity Master',published,legacy,complete,3),true);
assert.equal(p.historicalTitle('The One Who Remained Human',published,legacy,complete,3),true);
assert.equal(p.historicalTitle('The One Who Remained Human',published,legacy,complete,4),false);
assert.equal(p.historicalTitle('The One Who Remained Human',published,legacy,(_d,n)=>n.id!=='p-retired',3),false);
assert.equal(p.historicalTitle('New Draft Master',published,legacy,complete,3),false);
const run=s=>vm.runInContext(s,c);c.UC=account('Founder');
assert.equal(run("achievementProgress.key('physical')"),'uc-core-v1:physical');
map.set('uc-core-v1:physical',JSON.stringify({'push-forward':{value:25,date:'2026-12-01'}}));
assert.equal(run("achievementProgress.publicEntries().find(n=>n.item==='push-forward').value"),25);
c.UC=account('Member');assert.equal(run("achievementProgress.key('physical')"),'uc-core-v1:physical:test-Member');
assert.equal(run("achievementProgress.publicEntries().some(n=>n.item==='push-forward')"),false);
c.UC=account('Founder');assert.equal(run("achievementProgress.publicEntries().find(n=>n.item==='push-forward').date"),'2026-12-01');
assert.equal(JSON.parse(map.get('uc-core-v1:physical'))['push-forward'].value,25);
assert.match(src('review/member-achievement-access.sql'),/ROLLBACK;\s*$/);assert.match(src('review/member-achievement-access-rollback.sql'),/ROLLBACK;\s*$/);
console.log('PASS: locked defaults, staged member and reviewer matrix, isolated saves, legacy record preservation, non-applying SQL candidates');
