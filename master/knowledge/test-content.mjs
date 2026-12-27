import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {articles,guides,subjects,allEntries,getEntry,getLinkedEntries,getRecallCards,findGuideForAchievement,findCandidateGuideForAchievement,searchEntries,baselineArticles,baselineGuides,candidateGuides,advancedArticles} from './content.js';
import {candidateGuideUpgrades,candidateDefinitions,getCandidateUpgrade} from './candidate-guide-upgrades.js';
const cat=JSON.parse(readFileSync(new URL('../../catalogue-v2.json',import.meta.url)));
const ids=new Set(allEntries.map(e=>e.id));assert.equal(ids.size,allEntries.length);
assert.equal(new Set(articles.map(a=>a.subject)).size,subjects.length);
for(const a of articles){for(const k of ['intro','deeper','example','application','misconception'])assert.ok(typeof a[k]==='string'&&a[k].length>35,`${a.id}: ${k}`);assert.ok(a.concepts.length>=3);assert.ok(a.recall.length>=2);}
for(const g of guides){for(const k of ['intro','entry','technique','practice','advanced','test','safety'])assert.ok(typeof g[k]==='string'&&g[k].length>=30,`${g.id}: ${k}`);for(const k of ['equipment','exercises','corrections','milestones'])assert.ok(g[k].length>=2,`${g.id}: ${k}`);}
for(const e of allEntries){assert.ok(e.references.length);for(const r of e.references)assert.ok(r.title&&new URL(r.url).protocol==='https:');for(const id of [...e.prerequisites,...e.related])assert.ok(getEntry(id),`${e.id} → ${id}`);for(const id of e.achievementIds)assert.ok(cat.achievements.some(a=>a.id===id),`${e.id} → ${id}`);for(const id of e.candidateAchievementIds||[])assert.ok(candidateDefinitions[id]&&getCandidateUpgrade(id),`${e.id} → candidate ${id}`);assert.ok(getRecallCards(e.id).length>=2);assert.ok(getLinkedEntries(e.id).every(x=>getEntry(x.id)));}
const missing=cat.achievements.filter(a=>!findGuideForAchievement(a.id));const baselineMissing=missing.filter(a=>!a.origin?.includes('2026-12-28-candidate'));assert.ok(cat.achievements.filter(a=>cat.publishedV2Ids.includes(a.id)).every(a=>findGuideForAchievement(a.id)),`Missing previously published guides: ${JSON.stringify(baselineMissing.map(a=>a.id))}`);
assert.equal(findGuideForAchievement('physical/p-run5').id,'skill.running');
assert.ok(searchEntries('linear','encyclopedia','mathematics').some(a=>a.id==='knowledge.mathematics.linear-equations'));
assert.ok(searchEntries('','encyclopedia','physics','Foundation','knowledge.mathematics.linear-equations').some(a=>a.id==='knowledge.physics.motion'));
assert.ok(searchEntries('juggling','handbook').some(a=>a.id==='skill.juggling'));
assert.equal(baselineArticles.length,46);assert.equal(baselineGuides.length,59);assert.equal(candidateGuides.length,26);assert.equal(advancedArticles.length,15);
assert.equal(baselineArticles.flatMap(e=>getRecallCards(e.id)).length+baselineGuides.flatMap(e=>getRecallCards(e.id)).length,210);
assert.equal(Object.keys(candidateGuideUpgrades).length,29);assert.equal(candidateGuides.flatMap(g=>g.candidateAchievementIds).length,29);assert.equal(new Set(candidateGuides.flatMap(g=>g.candidateAchievementIds)).size,29);
for(const [id,mapping] of Object.entries(candidateGuideUpgrades)){assert.equal(mapping.coverage,'direct-core');assert.equal(mapping.guideId,findCandidateGuideForAchievement(id).id);assert.ok(candidateDefinitions[id].requirement&&candidateDefinitions[id].verification);assert.ok(mapping.gap&&mapping.next&&mapping.evidence);assert.equal(findGuideForAchievement(id),null);assert.equal(getCandidateUpgrade(`${mapping.domain}/${id}`),mapping);for(const target of [...mapping.relatedGuideIds,...mapping.articleIds])assert.ok(getEntry(target));}
assert.ok(searchEntries('','encyclopedia','','Advanced').length>=5);assert.ok(searchEntries('row2k','handbook').some(g=>g.id==='skill.indoor-rowing'));
const cards=allEntries.flatMap(e=>getRecallCards(e.id));assert.equal(new Set(cards.map(c=>c.id)).size,cards.length);assert.ok(cards.every(c=>/^[A-Za-z0-9._:-]{1,140}$/.test(c.id)&&c.front.length<=4000&&c.back.length<=4000));
assert.equal(cards.length,307);console.log(`Validated 29 proposed candidate mappings separately; no candidate added to baseline achievementIds.`);
console.log(`Validated ${articles.length} articles / ${subjects.length} subjects, ${guides.length} guides, ${cards.length} unique Recall cards and ${cat.achievements.length-missing.length}/${cat.achievements.length} catalogue links.`);if(missing.length)console.log('Additional unmapped catalogue records:',missing.map(a=>a.id).join(', '));
