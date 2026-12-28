const assert=require('node:assert/strict');
const E=require('../learning.js'),C=require('../content.js'),M=require('../manifest.json');
const fs=require('node:fs'),path=require('node:path');
assert.equal(Object.keys(C.subjects).length,7);
assert.equal(M.lessonCount,C.lessons.length);
const baseline=require('./baseline-content-ids.json'),previous=require('./baseline-84-ids.json'),last=require('./baseline-135-ids.json');
for(const id of last.lessonIds)assert.ok(C.lessons.some(l=>l.id===id),'Preserve 135-slice lesson '+id);
for(const id of last.cardIds)assert.ok(M.recallCards.some(c=>c.id===id),'Preserve 135-slice card '+id);
for(const id of previous.lessonIds)assert.ok(C.lessons.some(l=>l.id===id),'Preserve 84-slice lesson '+id);
for(const id of previous.cardIds)assert.ok(M.recallCards.some(c=>c.id===id),'Preserve 84-slice card '+id);
assert.ok(C.lessons.length>baseline.lessonIds.length);
assert.equal(M.recallCards.length,C.lessons.reduce((n,l)=>n+l.recall.length,0));
for(const id of baseline.lessonIds)assert.ok(C.lessons.some(l=>l.id===id),'Preserve existing lesson '+id);
for(const id of baseline.cardIds)assert.ok(M.recallCards.some(c=>c.id===id),'Preserve existing recall card '+id);
assert.equal(new Set(C.lessons.map(l=>l.id)).size,C.lessons.length);
assert.equal(new Set(M.recallCards.map(l=>l.id)).size,M.recallCards.length);
const ids=C.lessons.map(l=>l.id);
for(const l of C.lessons){
 assert.ok(C.subjects[l.subject]);assert.ok(Object.hasOwn(C.subjects[l.subject].map,l.strand));
 assert.ok(l.notes.length>=2&&l.worked.length>=3&&l.recall.length>=2);
 const a=l.curriculumAlignment;assert.ok(a.section&&[C.subjects[l.subject].spec,C.subjects[l.subject].prescribed].filter(Boolean).some(u=>a.url.startsWith(u))&&typeof a.scope==='string');
 if(a.pdfPage!==null)assert.ok(Number.isInteger(a.pdfPage)&&a.pdfPage>0&&a.url.endsWith('#page='+a.pdfPage));
 const m=M.lessons.find(x=>x.id===l.id);assert.deepEqual(m.curriculumAlignment,a);
 assert.equal(new Set(['guided','independent','transfer','retention'].map(k=>l[k].prompt)).size,4);
 if(!baseline.lessonIds.includes(l.id))assert.ok(l.pitfall&&a.pdfPage!==null);
 
 for(const id of l.prerequisites)assert.ok(ids.includes(id)&&id!==l.id);
 for(const stage of ['guided','independent','transfer','retention']){
   const q=l[stage];assert.ok(q.prompt&&q.solution&&q.hint);
   assert.ok(q.grading==='numeric'?Number.isFinite(q.answer):q.rubric.length>=1);
   if(q.grading==='numeric')assert.equal(E.numeric(q.answer,q.answer),1);
 }
}
for(const [sub,s] of Object.entries(C.subjects)) {
 assert.ok(s.source.startsWith('https://')&&s.spec.startsWith('https://'));
 assert.ok(Object.keys(s.map).every(strand=>C.lessons.some(l=>l.subject===sub&&l.strand===strand)));
 // Each icon is a PNG and native 16×16.
 const b=fs.readFileSync(path.join(__dirname,'../assets/'+sub+'.png'));assert.equal(b.readUInt32BE(16),16);assert.equal(b.readUInt32BE(20),16);
}
// Reject cycles in the learning prerequisite graph and preserve every mapped link.
const byId=new Map(C.lessons.map(l=>[l.id,l])),visited=new Set(),pending=new Set();
function checkPath(id){assert.ok(!pending.has(id),'Prerequisite cycle '+id);if(visited.has(id))return;pending.add(id);for(const pre of byId.get(id).prerequisites)checkPath(pre);pending.delete(id);visited.add(id)}
for(const id of ids)checkPath(id);
for(const c of M.recallCards) {assert.ok(ids.includes(c.topicId)&&c.front&&c.back&&c.sourceUrl.startsWith('https://'))}
assert.equal(E.numeric('1/4',0.25),1);assert.equal(E.numeric('+3.0',3),1);assert.equal(E.numeric('0.69444',25/36),1);
for(const bad of ['','1/0','Infinity','NaN','0x10','4bad','<img>', '2+2'])assert.equal(E.numeric(bad,4),null);
assert.equal(E.numeric('2',3),0);
const s=E.empty(),id=ids[0],t=1000000000;
E.log(s,id,'guided',1,{grading:'numeric'},t);assert.equal(E.status(s.topics[id],t).verified,false);
E.log(s,id,'independent',1,{grading:'numeric',assisted:true},t+100);E.log(s,id,'transfer',1,{},t+200);assert.equal(E.status(s.topics[id],t+300).verified,false);
E.log(s,id,'independent',1,{},t+400);let st=E.status(s.topics[id],t+500);assert.equal(st.verified,true);assert.equal(st.due,t+400+E.DAY);assert.equal(st.ready,false);
E.log(s,id,'retention',1,{},t+500);st=E.status(s.topics[id],t+600);assert.equal(st.retained,false);assert.equal(st.due,t+500+E.DAY);
E.log(s,id,'retention',0,{},st.due);st=E.status(s.topics[id],st.due);assert.equal(st.retained,false);let due=st.due;
assert.equal(E.status(s.topics[id],due-1).ready,false);assert.equal(E.status(s.topics[id],due).ready,true);
E.log(s,id,'retention',1,{},due);assert.equal(E.status(s.topics[id],due).retained,true);
assert.equal(E.status(s.topics[id],due).ready,false);
assert.ok(E.status(s.topics[id],due).repeated>=2);
assert.throws(()=>E.recordFor(s,'__proto__'),/Invalid topic/);
const storage={getItem:()=>JSON.stringify({...s,selected:id})};assert.equal(E.read(storage,ids).topics[id].attempts.length,s.topics[id].attempts.length);
assert.deepEqual(E.read({getItem:()=>'{broken'},ids),E.empty());
assert.equal(E.pathways.length,6);assert.ok(E.pathways.every(p=>p.methods.every(m=>E.sources.some(s=>s.id===m))));
assert.equal(E.sources.length,11);
const X=require('../exam-references.js');
assert.ok(X.records.length>=24);
assert.equal(new Set(X.records.map(r=>r.id)).size,X.records.length);
for(const r of X.records){assert.ok(Object.hasOwn(X.documents,r.subject));assert.ok(r.page>0&&r.page<=X.documents[r.subject].pages);
 assert.equal(r.url,X.documents[r.subject].url+'#page='+r.page);assert.ok(r.lessonIds.every(id=>ids.includes(id)&&id.startsWith('lc2028:'+r.subject+':')));
 assert.equal(r.officialMarkingScheme,false);assert.equal(r.sourceKind,'Oide-hosted SEC question excerpt');
 assert.match(r.version,/2025 specification/);}
console.log('PASS: '+X.records.length+' source-pinned Oide question references, valid lesson crosslinks and source metadata');
console.log('PASS: '+C.lessons.length+' topics, '+Object.values(C.subjects).reduce((n,s)=>n+Object.keys(s.map).length,0)+' populated scope groups, '+M.recallCards.length+' recall cards, '+(C.lessons.length*4)+' exercise definitions, '+C.lessons.filter(l=>l.curriculumAlignment.pdfPage).length+' verified PDF page anchors, prerequisite DAG, baseline IDs, icons, parser, retention/retry gate, corruption/unsafe key, 6 pathways');

const P=require('../practice-sets.js');
assert.equal(new Set(P.sets.map(p=>p.id)).size,P.sets.length);
for(const p of P.sets){assert.ok(C.subjects[p.subject]&&p.topicIds.length>=3&&p.items.length>=3&&p.minutes>0);
 assert.ok(p.sourceUrl.endsWith('#page='+p.page)&&p.sourceUrl.startsWith('https://'));
 assert.ok(p.topicIds.every(id=>ids.includes(id)&&id.startsWith('lc2028:'+p.subject+':')));
 for(const i of p.items)assert.ok(i.prompt&&i.model&&i.criteria.length>=1);
}
for(const r of P.official){assert.ok(C.subjects[r.subject]&&r.level===C.subjects[r.subject].level&&r.url.endsWith('#page='+r.page)&&r.scope);
 assert.ok(r.url.startsWith('https://'))}
assert.equal(P.sets.reduce((n,p)=>n+p.items.length,0),96);
assert.deepEqual([...new Set(P.sets.map(p=>p.subject))].sort(),Object.keys(C.subjects).sort());
const originalPackIds=['maths:algebra-model','maths:calculus-area','maths:data-uncertainty','maths:geometry-navigation','english:reading-pair','english:poetry-unseen','english:comparative-argument','music:harmony-practice','music:aural-perform','irish:reading-place','irish:diary-letter','irish:literature-evidence'];
assert.deepEqual(P.sets.slice(0,12).map(p=>p.id),originalPackIds);
for(const subject of ['physics','chemistry','business']){
 const packs=P.sets.filter(p=>p.subject===subject);assert.equal(packs.length,4);
 for(const pack of packs){assert.ok(pack.topicIds.some(id=>byId.get(id).curriculumAlignment.url===pack.sourceUrl)||C.lessons.some(l=>l.subject===subject&&l.curriculumAlignment.url===pack.sourceUrl));
 assert.ok(pack.items.every(item=>item.criteria.length>=3));}
 for(const r of P.official.filter(r=>r.subject===subject))assert.ok(C.lessons.some(l=>l.subject===subject&&l.curriculumAlignment.url===r.url),r.url);
}
const prompts=[...C.lessons.flatMap(l=>['guided','independent','transfer','retention'].map(k=>l[k].prompt)),...P.sets.flatMap(p=>p.items.map(i=>i.prompt))];
assert.equal(new Set(prompts).size,prompts.length,'No duplicate prompts between lessons and packs');
console.log('PASS: '+P.sets.length+' original practice sets, '+P.sets.reduce((n,p)=>n+p.items.length,0)+' multi-part tasks, '+P.official.length+' official guidance page links; distinct scope and existing topic references');
