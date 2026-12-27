import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {articles,guides,subjects,allEntries,getEntry,getLinkedEntries,getRecallCards,findGuideForAchievement,searchEntries} from './content.js';
const cat=JSON.parse(readFileSync(new URL('../../catalogue-v2.json',import.meta.url)));
const ids=new Set(allEntries.map(e=>e.id));assert.equal(ids.size,allEntries.length);
assert.equal(new Set(articles.map(a=>a.subject)).size,subjects.length);
for(const a of articles){for(const k of ['intro','deeper','example','application','misconception'])assert.ok(typeof a[k]==='string'&&a[k].length>35,`${a.id}: ${k}`);assert.ok(a.concepts.length>=3);assert.ok(a.recall.length>=2);}
for(const g of guides){for(const k of ['intro','entry','technique','practice','advanced','test','safety'])assert.ok(typeof g[k]==='string'&&g[k].length>=30,`${g.id}: ${k}`);for(const k of ['equipment','exercises','corrections','milestones'])assert.ok(g[k].length>=2,`${g.id}: ${k}`);}
for(const e of allEntries){assert.ok(e.references.length);for(const r of e.references)assert.ok(r.title&&new URL(r.url).protocol==='https:');for(const id of [...e.prerequisites,...e.related])assert.ok(getEntry(id),`${e.id} → ${id}`);for(const id of e.achievementIds)assert.ok(cat.achievements.some(a=>a.id===id),`${e.id} → ${id}`);assert.ok(getRecallCards(e.id).length>=2);assert.ok(getLinkedEntries(e.id).every(x=>getEntry(x.id)));}
const missing=cat.achievements.filter(a=>!findGuideForAchievement(a.id));const baselineMissing=missing.filter(a=>!a.origin?.includes('2026-12-28-candidate'));assert.ok(cat.achievements.filter(a=>cat.publishedV2Ids.includes(a.id)).every(a=>findGuideForAchievement(a.id)),`Missing previously published guides: ${JSON.stringify(baselineMissing.map(a=>a.id))}`);
assert.equal(findGuideForAchievement('physical/p-run5').id,'skill.running');
assert.ok(searchEntries('linear','encyclopedia','mathematics').some(a=>a.id==='knowledge.mathematics.linear-equations'));
assert.ok(searchEntries('','encyclopedia','physics','Foundation','knowledge.mathematics.linear-equations').some(a=>a.id==='knowledge.physics.motion'));
assert.ok(searchEntries('juggling','handbook').some(a=>a.id==='skill.juggling'));
const cards=allEntries.flatMap(e=>getRecallCards(e.id));assert.equal(new Set(cards.map(c=>c.id)).size,cards.length);assert.ok(cards.every(c=>/^[A-Za-z0-9._:-]{1,140}$/.test(c.id)&&c.front.length<=4000&&c.back.length<=4000));
console.log(`Validated ${articles.length} articles / ${subjects.length} subjects, ${guides.length} guides, ${cards.length} unique Recall cards and ${cat.achievements.length-missing.length}/${cat.achievements.length} catalogue links.`);if(missing.length)console.log('Additional unmapped catalogue records:',missing.map(a=>a.id).join(', '));
