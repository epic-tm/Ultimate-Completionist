import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {articles,guides,subjects,allEntries,getEntry,getLinkedEntries,getRecallCards,findGuideForAchievement,findCandidateGuideForAchievement,searchEntries,baselineArticles,baselineGuides,candidateGuides,advancedArticles,depthArticles,gapArticles,gapGuides,specialistGuides,specialistGuideMap,findSpecialistGuideForAchievement,findPreferredGuideForAchievement} from './content.js';
import {depthDiagrams} from './depth-diagrams.js';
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
assert.equal(cards.length,555);assert.equal(articles.length,108);assert.equal(guides.length,114);assert.equal(specialistGuides.length,23);assert.equal(specialistGuideMap.size,34);assert.equal(specialistGuides.flatMap(g=>getRecallCards(g.id)).length,74);assert.equal(specialistGuides.flatMap(g=>g.achievementIds).length,specialistGuideMap.size);for(const g of specialistGuides){assert.ok(g.specialist);for(const id of g.achievementIds){assert.ok(findGuideForAchievement(id));assert.notEqual(findGuideForAchievement(id),g);assert.ok(g.related.includes(findGuideForAchievement(id).id));assert.equal(findPreferredGuideForAchievement(id),g);assert.equal(findSpecialistGuideForAchievement(id),g);assert.equal(findCandidateGuideForAchievement(id),null);}}assert.equal(findPreferredGuideForAchievement("physical/p-run5").id,"skill.running");assert.equal(depthArticles.length,39);assert.equal(depthArticles.flatMap(a=>getRecallCards(a.id)).length,118);assert.equal(depthArticles.filter(a=>a.level==='Advanced').length,22);assert.equal(Object.keys(depthDiagrams).length,23);for(const a of depthArticles){assert.ok(a.references.length>=1);if(a.diagram)assert.ok(depthDiagrams[a.diagram]);}const active=new Set(),done=new Set();function visit(id){assert.ok(!active.has(id),`Prerequisite cycle at ${id}`);if(done.has(id))return;active.add(id);for(const p of getEntry(id).prerequisites)visit(p);active.delete(id);done.add(id);}for(const id of ids)visit(id);assert.ok(getEntry('skill.chess').gameIds.includes('strategy-arena'));assert.ok(getEntry('knowledge.music.intervals').gameIds.includes('ear-lab'));assert.ok(getEntry('skill.voice').gameIds.includes('ear-lab'));console.log(`Validated 29 proposed candidate mappings separately; no candidate added to baseline achievementIds.`);
console.log(`Validated ${articles.length} articles / ${subjects.length} subjects, ${guides.length} guides, ${cards.length} unique Recall cards and ${cat.achievements.length-missing.length}/${cat.achievements.length} catalogue links.`);if(missing.length)console.log('Additional unmapped catalogue records:',missing.map(a=>a.id).join(', '));

// The six gap-audit recommendations remain learning-only; no active or candidate ID mapping.
assert.equal(gapArticles.length,6);assert.equal(gapGuides.length,6);assert.equal([...gapArticles,...gapGuides].flatMap(e=>getRecallCards(e.id)).length,48);
for(const g of gapGuides){assert.ok(g.intro.startsWith('Learning pathway only.'));assert.equal(g.achievementIds.length,0);assert.equal(g.candidateAchievementIds,undefined);assert.equal(g.prerequisites.length,1);const a=getEntry(g.prerequisites[0]);assert.ok(gapArticles.includes(a));assert.ok(a.related.includes(g.id));assert.equal(a.achievementIds.length,0);assert.ok(searchEntries(g.title,'handbook').includes(g));}

import {gapDiagrams} from './gap-diagrams.js';
assert.equal(Object.keys(gapDiagrams).length,4);for(const a of gapArticles)if(a.diagram){assert.ok(gapDiagrams[a.diagram].markup.includes('role="img"'));assert.ok(gapDiagrams[a.diagram].caption)}

// The manual-dexterity extension is additive: all 215 prior entry objects, 527
// prior Knowledge Recall objects and frozen catalogue bytes remain unchanged.
import {createHash} from 'node:crypto';
import {foundationArticles,foundationGuides,foundationGuideMap} from './content.js';
import {foundationDiagrams} from './foundation-diagrams.js';
const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const addedEntries=[...foundationArticles,...foundationGuides],addedIds=new Set(addedEntries.map(e=>e.id));
const priorEntries=allEntries.filter(e=>!addedIds.has(e.id));
assert.equal(priorEntries.length,215);assert.equal(digest(priorEntries),'0fedeb368991dfda807c89c6d02c18dfe304f512156027268044b745dd2d8328');
assert.equal(digest(priorEntries.flatMap(e=>getRecallCards(e.id))),'79f512a8fa2178d9cfdb64486fdc1ae53012a578a8ad59172ae53a2e4c4acd6d');
assert.equal(createHash('sha256').update(readFileSync(new URL('../../catalogue-v2.json',import.meta.url))).digest('hex'),'13cb7a890cefbf4e70e6734d77130a4bd6d893e84340871c5da0892bb7220766');
assert.equal(foundationArticles.length,2);assert.equal(foundationGuides.length,5);assert.equal(foundationGuideMap.size,13);
assert.equal(addedEntries.flatMap(e=>getRecallCards(e.id)).length,28);
const targets=['p-cube','p-cube30','p-cube20','p-cube10','p-cube-oh','p-cubebld','p-juggle3','p-juggle5','p-card','p-faro','p-card-combo','p-pen','p-pen-combo'];
assert.deepEqual([...foundationGuideMap.keys()].sort(),targets.sort());
for(const [id,gid] of foundationGuideMap){const g=getEntry(gid);assert.ok(g.specialist&&g.related.includes(findGuideForAchievement(id).id));assert.equal(findPreferredGuideForAchievement('physical/'+id),g);assert.ok(!g.candidateAchievementIds);assert.ok(g.test.includes(id)&&/catalogue|verification|qualifying/i.test(g.test));}
for(const a of foundationArticles){assert.ok(a.gameIds.includes('knowledge-arena'));assert.ok(a.related.some(id=>foundationGuides.includes(getEntry(id))));}
assert.equal(Object.keys(foundationDiagrams).length,4);
for(const e of addedEntries.filter(e=>e.diagram)){const d=foundationDiagrams[e.diagram];assert.ok(d?.markup.includes('role="img"')&&d.caption);}
console.log('Foundation manual-dexterity: 13 existing achievement routes, 28 new Recall prompts, frozen prior data intact.');
// Confirm the new constructed F2L example mathematically, using cubie-position
// rotations independent of its written instruction (x right, y up, z front).
const cubies=[];for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)if([x,y,z].filter(Boolean).length>=2)cubies.push([x,y,z]);
let placed=cubies.map(p=>[...p]);
function turn(axis,inverse=false){placed=placed.map(([x,y,z])=>(axis==='R'?x:y)!==1?[x,y,z]:axis==='R'?(inverse?[x,-z,y]:[x,z,-y]):(inverse?[z,y,-x]:[-z,y,x]));}
const where=(home)=>placed[cubies.findIndex(p=>p.every((v,i)=>v===home[i]))];
turn('R');turn('U');turn('R',true);
assert.equal(where([1,-1,1])[1],1);assert.equal(where([1,0,1])[1],1);
for(const p of cubies.filter(p=>p[1]===-1&&p.filter(Boolean).length===2))assert.deepEqual(where(p),p);
turn('R');turn('U',true);turn('R',true);assert.deepEqual(placed,cubies);
console.log('Constructed F2L example moves the target corner/edge to U, preserves bottom-cross positions, and restores every cubie position.');
