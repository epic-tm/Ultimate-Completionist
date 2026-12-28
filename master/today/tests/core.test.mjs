import test from 'node:test';import assert from 'node:assert/strict';
import {getQueue,SOURCES} from '../core.mjs';
import {Academic,Learning,scheduler,buildFixture,keyFor,keys,unrelated} from './fixture.mjs';
const date=new Date('2026-12-27T12:00:00.000Z');
function storage(values={}){const calls=[];return {calls,storage:{getItem(k){calls.push(k);return values[k]??null},setItem(){throw Error('queue attempted write')},removeItem(){throw Error('queue attempted removal')},clear(){throw Error('queue attempted clear')}}}}
const run=(s,now=date,override={})=>getQueue({storage:s.storage,scheduler,academicContent:Academic,academicStatus:Learning.status,now,...override});
test('real FSRS ready due and allowed new counts, archived cards and global daily allowance excluded',()=>{
 const f=buildFixture(date),s=storage(f.values),q=run(s);
 assert.equal(f.recallExpected.due.length,1);assert.equal(f.recallExpected.newCards.length,2);assert.equal(f.recallExpected.allowedNew.length,1);
 assert.match(q.due[0].description,/1 card due now/);assert.match(q.next.find(r=>r.id==='recall-new').description,/1 new card available/);
 assert.equal(q.due[0].href,'../recall/index.html');assert.equal(q.states.recall.status,'ready');
 assert.deepEqual(new Set(s.calls),new Set(keys));assert.equal(s.calls.length,4);assert.ok(s.calls.every(k=>!unrelated.includes(k)));
 assert.ok(!JSON.stringify(q).includes('Private fixture title'));assert.ok(!JSON.stringify(q).includes('Fixture answer'));
});
test('actual academic retention ready vs future vs retained and unfinished, no fake grades',()=>{
 const f=buildFixture(date),q=run(storage(f.values));
 assert.ok(q.due.some(r=>r.id==='academic:'+f.ids[0]));assert.ok(q.upcoming.some(r=>r.id==='academic-future:'+f.ids[1]));
 assert.ok(![...q.due,...q.upcoming,...q.next].some(r=>r.id.includes(f.ids[2])));
 const next=q.next.filter(r=>r.source==='academics');assert.equal(next[0].id,'academic-next:'+f.ids[3]);assert.equal(next.length,2);
 const r=q.due.find(r=>r.source==='academics');assert.match(r.description,/select Retain/);assert.equal(r.href,'../academics/index.html?topic='+encodeURIComponent(f.ids[0]));
});
test('next path is first unchecked despite out-of-order marks; completed paths omitted; real bookmark routes',()=>{
 const f=buildFixture(date),q=run(storage(f.values)),p=q.next.find(r=>r.source==='paths');
 assert.equal(p.title,f.path.name+' · '+f.path.steps[1][0]);assert.equal(p.description,f.path.steps[1][1]);assert.equal(p.href,'../trails.html?path='+f.path.id);
 assert.equal(q.next.filter(r=>r.source==='paths').length,1);assert.equal(q.saved.length,2);
 assert.ok(q.saved.some(r=>r.href.includes('mode=handbook&entry=skill.running')));
 assert.ok(q.saved.some(r=>r.href.includes('mode=encyclopedia&entry=knowledge.physics.motion')));
});
test('absent state does not invent due cards, progress, or bookmarks and offers real library entry',()=>{
 const s=storage(),q=run(s);assert.deepEqual(q.due,[]);assert.deepEqual(q.saved,[]);assert.deepEqual(q.upcoming,[]);
 assert.equal(q.next.length,1);assert.equal(q.next[0].id,'recall-start');assert.ok(SOURCES.every(id=>q.states[id].status==='missing'));assert.equal(s.calls.length,4);
});
test('corrupt or unavailable module fails closed without hiding other valid module results',()=>{
 const f=buildFixture(date);f.values[keyFor('recall')]='not JSON';f.values[keyFor('knowledge')]='{"bookmarks":["unknown"],"milestones":{},"last":null}';
 const s=storage(f.values),q=run(s);assert.equal(q.states.recall.status,'invalid');assert.equal(q.states.knowledge.status,'invalid');assert.ok(q.due.some(r=>r.source==='academics'));assert.ok(!q.next.some(r=>r.source==='recall'));assert.equal(q.saved.length,0);
 const errors={storage:{getItem(){throw Error('denied')}}};const unavailable=run(errors);assert.ok(SOURCES.every(id=>unavailable.states[id].status==='unavailable'));assert.equal(unavailable.due.length,0);
});
test('missing Recall scheduler cannot generate fake due values; other modules still use real status',()=>{
 const f=buildFixture(date),q=run(storage(f.values),date,{scheduler:null});assert.equal(q.states.recall.status,'invalid');assert.equal(q.states.recall.code,'validator_unavailable');assert.ok(q.due.some(r=>r.source==='academics'));
});
test('refresh at later time recomputes real academic eligibility without mutating snapshot',()=>{
 const f=buildFixture(date),s=storage(f.values),before=JSON.stringify(f.values),q=run(s,new Date(+date+86400000));assert.ok(q.due.some(r=>r.id==='academic:'+f.ids[1]));assert.ok(!q.upcoming.some(r=>r.id==='academic-future:'+f.ids[1]));assert.equal(JSON.stringify(f.values),before);
});

test('missing academic provider does not block Recall or path choices',()=>{
 const f=buildFixture(date),q=run(storage(f.values),date,{academicContent:null,academicStatus:null});
 assert.equal(q.states.academics.status,'invalid');assert.equal(q.states.academics.code,'validator_unavailable');assert.ok(q.due.some(r=>r.source==='recall'));assert.ok(q.next.some(r=>r.source==='paths'));
});

test('partially checked actual Handbook guides resume first unchecked exact milestone; no false progress',async()=>{
 const {getEntry}=await import('../../knowledge/content.js');
 const f=buildFixture(date),g=getEntry('skill.running'),g2=getEntry('skill.geography'),done=getEntry('skill.chess');
 const k=f.data.knowledge;k.milestones={[g.id]:[2,0],[g2.id]:[0],[done.id]:done.milestones.map((_,i)=>i)};k.last=g2.id;
 f.values[keyFor('knowledge')]=JSON.stringify(k);const s=storage(f.values),q=run(s),rows=q.next.filter(r=>r.source==='knowledge');
 assert.equal(rows.length,2);assert.equal(rows[0].id,'guide:'+g2.id);
 const row=rows.find(r=>r.id==='guide:'+g.id);assert.equal(row.description,g.milestones[1]);
 assert.equal(row.href,'../knowledge/index.html?mode=handbook&entry=skill.running#step-1');
 assert.match(row.detail,/2 \/ [0-9]+ personally checked/);
 assert.equal(s.calls.length,4);assert.equal(q.saved.length,2);
 assert.equal(q.due.filter(r=>r.source==='knowledge').length,0);
});
