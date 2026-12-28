import test from 'node:test';import assert from 'node:assert/strict';
import FSRS from '../../recall/vendor/ts-fsrs-6.0.1.js';
import Academic from '../../academics/content.js';
import {blank,newDeck,newCard,newOcclusionCards,rate,makeScheduler,seedDeck} from '../../recall/core.mjs';
import {record as recordStrategy,readRecords as readStrategy,STORAGE_KEY as STRATEGY_KEY} from '../../games/strategy/catalog.mjs';
import {starterDeck,starterCards,graphImage} from '../../recall/starter.mjs';
import {FORMAT,MODULES,MAX_FILE_BYTES,createRegistry,readLocal,scanLocal,buildBackup,parseBackup,inspectImport,prepareRestore,applyRestore} from '../core.mjs';
const date=new Date('2026-12-27T10:00:00.000Z'),scheduler=await makeScheduler(FSRS);
const registry=createRegistry({academicIds:Academic.lessons.map(l=>l.id),scheduler});
const key=id=>MODULES.find(m=>m.id===id).key;
const copy=v=>JSON.parse(JSON.stringify(v));
const unrelated=['uc-auth','uc-profile-v1:test','uc-quests-v1:guest','uc-core-v1:physical','uc.master.resume.v1','unknown-key'];
function mem(initial={}){
 const data=new Map(Object.entries(initial)),reads=[],writes=[];let hook=null;
 const storage={getItem(k){reads.push(k);return data.get(k)??null},setItem(k,v){writes.push(['set',k]);if(hook)hook(k,v,data);data.set(k,v)},removeItem(k){writes.push(['remove',k]);if(hook)hook(k,null,data);data.delete(k)}};
 return {storage,data,reads,writes,hook(fn){hook=fn}};
}
const values={
 knowledge:{bookmarks:['knowledge.physics.motion'],milestones:{'skill.running':[0]},last:'knowledge.physics.motion'},
 paths:{geography:[0,1]},academics:{version:1,selected:'lc2028:physics:motion',topics:{}},
 games:[{schema:1,id:'world',variant:'Flags',mode:'practice',level:'normal',metric:'accuracy',value:90,eligible:true,date:date.toISOString()}],
 ear:[{variant:'intervals',level:'foundation',mode:'practice',date:'2026-12-27',count:10,correct:8}],
 strategy:[{dataset:'strategy-v1',variant:'coordinates',mode:'daily',level:'foundation',date:'2026-12-27',count:10,correct:8}],
 recall:blank()
};
seedDeck(values.recall,scheduler,starterDeck,starterCards,date);
const lessonId=Academic.lessons.find(l=>l.id.startsWith('lc2028:physics:')).id;
values.academics={version:1,selected:lessonId,topics:{[lessonId]:{learnedAt:+date,attempts:[{kind:'diagnose',at:+date,score:.5,assisted:false,delayed:false,grading:'numeric'}]}}};
function raw(v){return JSON.stringify(v)}
function fixture(all=values){const initial=Object.fromEntries(Object.entries(all).map(([id,v])=>[key(id),raw(v)]));for(const k of unrelated)initial[k]='SYNTHETIC private sentinel';return mem(initial)}
const manifest=(entries,kind='backup')=>({format:FORMAT,version:1,kind,createdAt:date.toISOString(),modules:entries.map(([id,data])=>({id,schema:MODULES.find(x=>x.id===id).schema,present:data!==null,data}))});
const restore=(store,backup,actions)=>{const plan=prepareRestore(registry,store.storage,backup,actions,{now:date});return [plan,applyRestore(store.storage,plan,{confirmation:'RESTORE',rollbackSaved:true})]};

test('seven exact allowlisted keys, current real schemas, Recall media/occlusion backup roundtrip untouched',()=>{
 const f=fixture(),scan=scanLocal(registry,f.storage);assert.equal(scan.filter(s=>s.status==='ready').length,7);
 assert.deepEqual(new Set(f.reads),new Set(MODULES.map(m=>m.key)));assert.deepEqual(f.writes,[]);
 const text=buildBackup(registry,scan,MODULES.map(m=>m.id),{now:date}),m=parseBackup(registry,text);
 assert.equal(m.kind,'backup');assert.equal(m.modules.length,7);assert.deepEqual(m.modules.find(x=>x.id==='recall').data,values.recall);
 assert.ok(m.modules.find(x=>x.id==='recall').data.cards.some(c=>c.mask&&c.mediaFront));
 assert.ok(!text.includes('SYNTHETIC private sentinel'));for(const k of unrelated)assert.ok(!text.includes(k));assert.equal(f.writes.length,0);
});
test('unknown module/key, duplicate, malformed, incompatible versions/content and prototype/size rejected atomically',()=>{
 const m=manifest([['knowledge',values.knowledge]]),bad=[
  x=>x.version=2,x=>x.unknown='no',x=>x.modules[0].id='uc-auth',x=>x.modules.push(x.modules[0]),
  x=>x.modules[0].schema='new',x=>x.modules[0].foo='extra',x=>x.modules[0].data.owner='foreign',
  x=>x.modules[0].data.bookmarks=['knowledge.unknown'],x=>x.modules[0].data.milestones=JSON.parse('{"__proto__":[1]}'),
  x=>{x.modules[0].present=false;x.modules[0].data=null},x=>x.modules[0].data.bookmarks.push(values.knowledge.bookmarks[0])
 ];
 for(const mutate of bad){const v=copy(m);mutate(v);assert.throws(()=>parseBackup(registry,raw(v)))}
 assert.throws(()=>parseBackup(registry,'not JSON'));assert.throws(()=>parseBackup(registry,'a'.repeat(MAX_FILE_BYTES+1)));
 assert.throws(()=>parseBackup(registry,raw(manifest([['paths',{geography:[0,6]}]]))));
 const a=copy(values.academics);a.topics[lessonId].attempts[0].secret='unknown';assert.throws(()=>parseBackup(registry,raw(manifest([['academics',a]]))));
 const g=copy(values.games);g[0].mode='ranked';assert.throws(()=>parseBackup(registry,raw(manifest([['games',g]]))));
 const ear=copy(values.ear);ear[0].correct=99;assert.throws(()=>parseBackup(registry,raw(manifest([['ear',ear]]))));
 const rec=copy(values.recall);rec.cards[0].mediaFront='https://invalid.example/card.png';assert.throws(()=>parseBackup(registry,raw(manifest([['recall',rec]]))));
 const rec2=copy(values.recall);rec2.cards[0].extra='unknown';assert.throws(()=>parseBackup(registry,raw(manifest([['recall',rec2]]))));
 assert.equal(Object.prototype.polluted,undefined);
});
test('Recall unavailable validator means no unsafe export/restore; corrupt local is never overwritten',()=>{
 const f=fixture(),limited=createRegistry({academicIds:Academic.lessons.map(l=>l.id)});
 assert.equal(readLocal(limited,f.storage,'recall').code,'validator_unavailable');
 assert.throws(()=>buildBackup(limited,scanLocal(limited,f.storage),['recall']));
 f.data.set(key('knowledge'),'bad JSON');const m=manifest([['knowledge',values.knowledge]]);
 const p=inspectImport(registry,f.storage,m)[0];assert.deepEqual(p.options,['keep']);assert.throws(()=>prepareRestore(registry,f.storage,m,{knowledge:'replace'}));assert.equal(f.data.get(key('knowledge')),'bad JSON');
});
test('inspect defaults keep, explicit restore missing, backup and confirmation, exact rollback absent restoration',()=>{
 const f=fixture({paths:values.paths}),m=parseBackup(registry,raw(manifest([['knowledge',values.knowledge],['paths',{geography:[2]}]])));
 const view=inspectImport(registry,f.storage,m);assert.deepEqual(view[0].options,['keep','restore']);assert.ok(view[1].options.includes('replace'));assert.deepEqual(f.writes,[]);
 assert.throws(()=>prepareRestore(registry,f.storage,m,{})); // no changes without explicit decisions
 const plan=prepareRestore(registry,f.storage,m,{knowledge:'restore'},{now:date});
 const rollback=parseBackup(registry,plan.rollback);assert.equal(rollback.kind,'rollback');assert.equal(rollback.modules[0].present,false);assert.equal(rollback.modules[0].data,null);
 assert.throws(()=>applyRestore(f.storage,plan,{confirmation:'RESTORE',rollbackSaved:false}));assert.deepEqual(f.writes,[]);
 assert.equal(applyRestore(f.storage,plan,{confirmation:'RESTORE',rollbackSaved:true}).status,'restored');assert.deepEqual(JSON.parse(f.data.get(key('knowledge'))),values.knowledge);
 assert.throws(()=>applyRestore(f.storage,plan,{confirmation:'RESTORE',rollbackSaved:true}));
 assert.deepEqual(inspectImport(registry,f.storage,rollback)[0].options,['keep','clear']);
 restore(f,rollback,{knowledge:'clear'});assert.equal(f.data.has(key('knowledge')),false);assert.equal(f.data.get(key('paths')),raw(values.paths));
 for(const k of unrelated)assert.equal(f.data.get(k),'SYNTHETIC private sentinel');
});
test('safe knowledge/path merge keeps local position and union only on explicit choice',()=>{
 const f=fixture({knowledge:values.knowledge,paths:values.paths}),incoming={bookmarks:['knowledge.geography.coordinates'],milestones:{'skill.running':[1]},last:'knowledge.geography.coordinates'};
 const m=manifest([['knowledge',incoming],['paths',{geography:[2,5],memory:[1]}]]);
 assert.ok(inspectImport(registry,f.storage,m).every(x=>x.options.includes('merge')));
 const [plan,r]=restore(f,m,{knowledge:'merge',paths:'merge'});assert.equal(r.status,'restored');assert.equal(plan.changes.length,2);
 const k=JSON.parse(f.data.get(key('knowledge')));assert.deepEqual(k.bookmarks,['knowledge.physics.motion','knowledge.geography.coordinates']);assert.deepEqual(k.milestones['skill.running'],[0,1]);assert.equal(k.last,values.knowledge.last);
 assert.deepEqual(JSON.parse(f.data.get(key('paths'))),{geography:[0,1,2,5],memory:[1]});
});
test('academic exact extensions merge, divergent topic histories remain local, no timestamp guessing',()=>{
 const local=copy(values.academics),other=Academic.lessons.find(l=>l.id!==lessonId).id;
 local.topics[other]={learnedAt:+date,attempts:[{kind:'diagnose',at:+date,score:1,assisted:false,delayed:false,grading:'numeric'}]};
 const incoming=copy(local);incoming.topics[lessonId].attempts.push({kind:'guided',at:+date+1000,score:1,assisted:true,delayed:false,grading:'numeric'});incoming.topics[other].attempts[0].score=0;
 const f=fixture({academics:local}),m=manifest([['academics',incoming]]),p=inspectImport(registry,f.storage,m)[0];
 assert.match(p.mergeNote,/1 divergent/);restore(f,m,{academics:'merge'});
 const updated=JSON.parse(f.data.get(key('academics')));assert.equal(updated.topics[lessonId].attempts.length,2);assert.equal(updated.topics[other].attempts[0].score,1);
});
test('games and Ear Lab only exact ordered extensions, never infer duplicate identity',()=>{
 const g2={...values.games[0],value:95,date:'2026-12-28T10:00:00.000Z'},e2={...values.ear[0],date:'2026-12-28',correct:10};
 const f=fixture({games:values.games,ear:values.ear});
 restore(f,manifest([['games',[...values.games,g2]],['ear',[e2,...values.ear]]]),{games:'merge',ear:'merge'});
 assert.equal(JSON.parse(f.data.get(key('games'))).length,2);assert.equal(JSON.parse(f.data.get(key('ear'))).length,2);
 const divergent=inspectImport(registry,f.storage,manifest([['games',[{...g2,value:99}]],['ear',[{...e2,correct:7}]]]));
 assert.ok(divergent.every(x=>!x.options.includes('merge')&&x.options.includes('replace')));assert.match(divergent[0].mergeNote,/preserve local/);
});
test('Recall delegates FSRS validated merge and preserves divergent existing review history, new cards/media remain',()=>{
 const local=copy(values.recall),incoming=copy(values.recall),c=local.cards[0];rate(local,scheduler,c.id,1,date);
 rate(incoming,scheduler,incoming.cards[0].id,4,date);const deck=newDeck(incoming,'New personal deck');
 const newC=newCard(incoming,scheduler,{deckId:deck.id,front:'Image prompt',back:'Answer',mediaFront:graphImage,mask:{x:1,y:2,w:3,h:4}},date);
 const f=fixture({recall:local}),m=manifest([['recall',incoming]]);
 const view=inspectImport(registry,f.storage,m)[0];assert.ok(view.options.includes('merge'));assert.match(view.mergeNote,/1 divergent reviewed card kept local/);
 restore(f,m,{recall:'merge'});const updated=JSON.parse(f.data.get(key('recall')));
 assert.deepEqual(updated.cards[0].schedule,local.cards[0].schedule);assert.ok(updated.cards.some(x=>x.id===newC.id&&x.mediaFront&&x.mask));assert.equal(updated.logs.length,local.logs.length);
});
test('restore rejects stale local edits after preview and requires new plan; no writes to any key',()=>{
 const f=fixture({knowledge:values.knowledge,paths:values.paths}),m=manifest([['paths',{geography:[3]}]]);
 const plan=prepareRestore(registry,f.storage,m,{paths:'replace'},{now:date});
 f.data.set(key('paths'),raw({geography:[5]}));
 const r=applyRestore(f.storage,plan,{confirmation:'RESTORE',rollbackSaved:true});assert.equal(r.status,'aborted');assert.equal(r.code,'stale_local');assert.deepEqual(f.writes,[]);assert.deepEqual(JSON.parse(f.data.get(key('paths'))),{geography:[5]});
});
test('quota/write failure rolls back only already-changed keys, restores exact pre-import raw strings',()=>{
 const f=fixture({knowledge:values.knowledge,paths:values.paths});
 const original=' { "geography": [0,1] } ';f.data.set(key('paths'),original);
 const m=manifest([['paths',{geography:[5]}],['knowledge',{bookmarks:[],milestones:{},last:null}]]);
 const plan=prepareRestore(registry,f.storage,m,{paths:'replace',knowledge:'replace'},{now:date});
 f.hook((k)=>{if(k===key('knowledge'))throw Error('quota')});
 const r=applyRestore(f.storage,plan,{confirmation:'RESTORE',rollbackSaved:true});assert.equal(r.status,'rolled_back');assert.deepEqual(r.rolledBack,['paths']);assert.equal(f.data.get(key('paths')),original);assert.equal(f.data.get(key('knowledge')),raw(values.knowledge));assert.deepEqual(r.unresolved,[]);
});
test('concurrent overwrite during failure is not clobbered and partial rollback is reported',()=>{
 const f=fixture({knowledge:values.knowledge,paths:values.paths}),m=manifest([['paths',{geography:[5]}],['knowledge',{bookmarks:[],milestones:{},last:null}]]);
 const plan=prepareRestore(registry,f.storage,m,{paths:'replace',knowledge:'replace'},{now:date});
 f.hook((k,v,data)=>{if(k===key('knowledge')){data.set(key('paths'),raw({geography:[4]}));throw Error('quota')}});
 const r=applyRestore(f.storage,plan,{confirmation:'RESTORE',rollbackSaved:true});assert.equal(r.status,'partial');assert.deepEqual(r.unresolved,['paths']);assert.deepEqual(JSON.parse(f.data.get(key('paths'))),{geography:[4]});assert.ok(plan.rollback);
});
test('failed write after actual mutation and rollback quota failure never claim all data preserved',()=>{
 const f=fixture({paths:values.paths,knowledge:values.knowledge}),m=manifest([['paths',{geography:[5]}],['knowledge',{bookmarks:[],milestones:{},last:null}]]);
 const plan=prepareRestore(registry,f.storage,m,{paths:'replace',knowledge:'replace'},{now:date});
 f.hook((k,v,data)=>{if(k===key('knowledge')){data.set(k,v);throw Error('write after mutate')}if(k===key('paths')&&v===raw(values.paths))throw Error('rollback quota')});
 const r=applyRestore(f.storage,plan,{confirmation:'RESTORE',rollbackSaved:true});assert.equal(r.status,'partial');assert.ok(r.unresolved.includes('paths'));assert.ok(r.unresolved.includes('knowledge'));assert.ok(plan.rollback);
});

test('legacy Recall v1 omission defaults only occlusionGroup to null, without mutating local storage',()=>{
 const legacy=copy(values.recall);for(const c of legacy.cards)delete c.occlusionGroup;
 const rawLegacy=raw(legacy),f=fixture({recall:legacy});
 const normalized=parseBackup(registry,raw(manifest([['recall',legacy]]))).modules[0].data;
 assert.deepEqual(normalized,values.recall);
 assert.equal(f.data.get(key('recall')),rawLegacy);
 assert.equal(readLocal(registry,f.storage,'recall').status,'ready');
 const out=parseBackup(registry,buildBackup(registry,scanLocal(registry,f.storage),['recall'],{now:date}));
 assert.deepEqual(out.modules[0].data,values.recall);assert.equal(f.data.get(key('recall')),rawLegacy);assert.equal(f.writes.length,0);
 const unsupported=copy(legacy);unsupported.cards[0].altFront=42;
 assert.throws(()=>parseBackup(registry,raw(manifest([['recall',unsupported]]))));
});
test('grouped Recall preserves two independent FSRS siblings, both masks/context, reviews and schedule history',()=>{
 const grouped=copy(values.recall),deck=newDeck(grouped,'Grouped regions');
 const siblings=newOcclusionCards(grouped,scheduler,{deckId:deck.id,front:'Image prompt',mediaFront:graphImage},[{rect:{x:1,y:2,w:3,h:4},answer:'First'},{rect:{x:10,y:15,w:10,h:12},answer:'Second'}],'all',date);
 rate(grouped,scheduler,siblings[0].id,4,date);rate(grouped,scheduler,siblings[1].id,1,date);
 const m=parseBackup(registry,raw(manifest([['recall',grouped]])));
 assert.deepEqual(m.modules[0].data,grouped);
 const f=fixture({recall:values.recall});
 restore(f,m,{recall:'merge'});
 const updated=JSON.parse(f.data.get(key('recall')));
 for(const sibling of siblings)assert.deepEqual(updated.cards.find(c=>c.id===sibling.id),grouped.cards.find(c=>c.id===sibling.id));
 assert.deepEqual(updated.logs,grouped.logs);
 const exported=parseBackup(registry,buildBackup(registry,scanLocal(registry,f.storage),['recall'],{now:date})).modules[0].data;
 assert.deepEqual(exported,grouped);
 const wrong=[
  x=>x.occlusionGroup.extra='secret',
  x=>x.occlusionGroup.context[0].extra='secret',
  x=>x.occlusionGroup.count=9,
  x=>x.occlusionGroup.context[0]={...x.mask},
  x=>x.occlusionGroup.context=[],
  x=>x.occlusionGroup.mode='unknown'
 ];
 for(const mutate of wrong){const bad=copy(grouped);mutate(bad.cards.find(c=>c.id===siblings[0].id));assert.throws(()=>parseBackup(registry,raw(manifest([['recall',bad]]))))}
 const dup=copy(grouped);dup.cards.find(c=>c.id===siblings[1].id).occlusionGroup.index=1;
 assert.throws(()=>parseBackup(registry,raw(manifest([['recall',dup]]))));
});

test('Strategy Arena exact actual records, prepend history extension only, bounded validation and old six-module compatibility',()=>{
 const store=fixture({strategy:values.strategy}),local=copy(values.strategy);
 const result=recordStrategy(store.storage,{variant:'attack-map',mode:'daily',level:'challenge',date:'2026-12-28'},Array(10).fill(true));
 assert.ok(result.saved);
 const extension=readStrategy(store.storage);
 assert.equal(STRATEGY_KEY,key('strategy'));assert.equal(extension[0].correct,10);assert.equal(extension.length,2);
 const destination=fixture({strategy:local}),m=manifest([['strategy',extension]]);
 assert.ok(inspectImport(registry,destination.storage,m)[0].options.includes('merge'));
 restore(destination,m,{strategy:'merge'});assert.deepEqual(JSON.parse(destination.data.get(key('strategy'))),extension);
 const divergent=copy(extension);divergent[0].correct=1;
 const preview=inspectImport(registry,destination.storage,manifest([['strategy',divergent]]))[0];
 assert.ok(!preview.options.includes('merge'));assert.match(preview.mergeNote,/preserve local/);
 const mutations=[x=>x.dataset='other',x=>x.variant='alien',x=>x.mode='ranked',x=>x.level='elite',x=>x.date='2026-02-31',x=>x.correct=11,x=>x.count=1001,x=>x.rank=55,x=>x.extra='secret'];
 for(const mutate of mutations){const bad=copy(local);mutate(bad[0]);assert.throws(()=>parseBackup(registry,raw(manifest([['strategy',bad]]))))}
 assert.throws(()=>parseBackup(registry,raw(manifest([['strategy',Array(101).fill(local[0])]]))));
 const oldEntries=Object.entries(values).filter(([id])=>id!=='strategy');
 const old=parseBackup(registry,raw(manifest(oldEntries)));
 assert.equal(old.modules.length,6);
 const state=destination.data.get(key('strategy'));
 restore(destination,old,{paths:'restore'});
 assert.equal(destination.data.get(key('strategy')),state);
 assert.equal(destination.writes.some(([op,key])=>key===STRATEGY_KEY&&op==='remove'),false);
});

test('World Explorer versioned historical and typed capital results round-trip exactly; raw responses rejected',()=>{
 const old=values.games[0],current={...old,variant:'Capitals',contentVersion:'world-195-v2',date:'2026-12-28T01:00:00.000Z'},typed={...current,variant:'Capital recall',contentVersion:'world-195-capital-recall-v1',value:83.3};
 const f=fixture({games:[old,current,typed]});
 const local=readLocal(registry,f.storage,'games');assert.equal(local.status,'ready');assert.deepEqual(local.data,[old,current,typed]);
 const m=manifest([['games',[old,current,typed]]]);const dest=fixture({games:[old]});
 restore(dest,m,{games:'merge'});assert.deepEqual(JSON.parse(dest.data.get(key('games'))),[old,current,typed]);
 const forged={...typed,answer:'private typed answer'};assert.throws(()=>parseBackup(registry,raw(manifest([['games',[forged]]]))));
 assert.throws(()=>parseBackup(registry,raw(manifest([['games',[{...typed,contentVersion:'<script>'}]]]))));
 assert.throws(()=>parseBackup(registry,raw(manifest([['games',[{...typed,id:'maths',variant:'Arithmetic'}]]]))));
});
