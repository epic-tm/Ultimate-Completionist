/*
 * Optional local-only integration fixture. All data is generated from public
 * curriculum/providers and synthetic exercise records, never browser storage
 * or member data. UC_INTEGRATED_ROOT points to a separately checked-out review.
 * The default full Recall seed intentionally includes media and must fail sync.
 */
import assert from 'node:assert/strict';
import path from 'node:path';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

export async function makeIntegratedFixture(root){
 const absolute=path.resolve(root),load=rel=>import(pathToFileURL(path.join(absolute,rel)).href);
 const K=await load('master/knowledge/content.js'),P=await load('master/trails-data.mjs'),
  A=(await load('master/academics/content.js')).default,L=(await load('master/academics/learning.js')).default,
  G=await load('master/games/game-data.js'),game=await load('master/games/engine.js'),
  ear=await load('master/games/ear-lab/engine.mjs'),strategy=await load('master/games/strategy/catalog.mjs'),
  recall=await load('master/recall/core.mjs'),starter=await load('master/recall/starter.mjs'),
  vendor=(await load('master/recall/vendor/ts-fsrs-6.0.1.js')).default,records=await load('master/records/core.mjs');
 const scheduler=await recall.makeScheduler(vendor),manifest=JSON.parse(await readFile(path.join(absolute,'master/academics/manifest.json'),'utf8'));
 const registry=records.createRegistry({academicIds:A.lessons.map(l=>l.id),scheduler});
 const now=new Date('2026-12-27T12:00:00.000Z');
 const snapshots={
  knowledge:{bookmarks:K.allEntries.map(e=>e.id),milestones:Object.fromEntries(K.guides.map(g=>[g.id,g.milestones.map((_,i)=>i)])),last:K.guides.at(-1).id},
  paths:Object.fromEntries(P.paths.map(p=>[p.id,p.steps.map((_,i)=>i)])),
  academics:L.empty()
 };
 for(const lesson of A.lessons){
  L.recordFor(snapshots.academics,lesson.id).learnedAt=+now;
  L.log(snapshots.academics,lesson.id,'diagnose',.5,{grading:'numeric'},+now);
  L.log(snapshots.academics,lesson.id,'guided',1,{},+now+1000);
  L.log(snapshots.academics,lesson.id,'independent',1,{grading:'self'},+now+2000);
 }
 snapshots.academics.selected=A.lessons.at(-1).id;
 const storeData=new Map(),storage={getItem:k=>storeData.get(k)??null,setItem:(k,v)=>storeData.set(k,v)};
 const base={schema:game.SCORE_SCHEMA,id:'world',variant:'Capitals',mode:'daily',level:'normal',metric:'accuracy',value:100,eligible:true,date:now.toISOString()};
 let results=[];
 for(const historical of [base,{...base,contentVersion:game.LEGACY_WORLD_DATASET_VERSION}]){
  const saved=game.saveRecord(storage,results,historical);assert.ok(saved.persisted);results=saved.records;
 }
 for(const g of G.GAMES.filter(g=>!['ear','strategy'].includes(g.id))){
  const variants=g.variants.map(v=>v[0]);if(g.id==='knowledge')variants.push('Article recall');
  for(const variant of variants){
   const rec={...base,id:g.id,variant,value:83.3};
   if(g.id==='world')rec.contentVersion=game.worldEdition(variant);
   if(g.id==='typing'){rec.metric='wpm';rec.value=72.1}
   if(g.id==='memory'){rec.metric='score';rec.value=8}
   if(g.id==='reflex'&&variant==='Reaction time'){rec.metric='ms';rec.value=220}
   const saved=game.saveRecord(storage,results,rec);assert.ok(saved.persisted);results=saved.records;
  }
 }
 for(const v of ear.variants)assert.ok(ear.record(storage,{variant:v.id,level:'foundation',mode:'daily'},[{correct:true},{correct:false}],now).saved);
 for(const v of strategy.variants)assert.ok(strategy.record(storage,{variant:v.id,level:'challenge',mode:'daily',date:strategy.dayKey(now)},[true,false]).saved);
 snapshots.minigames={records:game.loadRecords(storage),earHistory:ear.readRecords(storage),strategyHistory:strategy.readRecords(storage)};
 // Construct two independent synthetic states from public seed definitions.
 // Making the text-only fixture does not filter, edit or upload a real library.
 function seed(includeDefaultMedia){
  const state=recall.blank(),definitions=includeDefaultMedia?starter.starterCards:starter.starterCards.filter(c=>!c.mediaFront&&!c.mediaBack&&!c.mask&&!c.occlusionGroup);
  recall.seedDeck(state,scheduler,starter.starterDeck,definitions,now);
  for(const [kind,entries] of [['article',K.articles],['guide',K.guides]]){
   const linked=[];
   for(const e of entries)for(const c of K.getRecallCards(e.id))linked.push({id:c.id,front:c.front,back:c.back,links:{[kind]:e.id},tags:[e.title,e.subject,e.category].filter(x=>typeof x==='string'&&x.length<=60)});
   recall.seedDeck(state,scheduler,{id:kind==='article'?'universal:encyclopedia':'universal:handbook',title:kind==='article'?'Encyclopedia':'Handbook',description:kind==='article'?'Recall questions linked to knowledge articles.':'Skill concepts linked to practical guides.'},linked,now);
  }
  recall.seedDeck(state,scheduler,{id:'universal:academics',title:'LC 2028',description:'Original recall prompts matched to verified curriculum topics.'},manifest.recallCards.map(c=>({id:c.id,front:c.front,back:c.back,links:{topic:c.topicId},tags:c.tags||[]})),now);
  for(const [i,d] of state.decks.entries()){
   const c=state.cards.find(c=>c.deckId===d.id&&!c.mediaFront&&!c.mask);
   recall.rate(state,scheduler,c.id,3,new Date(+now+1000+i));
  }
  return state;
 }
 snapshots.recall=seed(false);const defaultRecall=seed(true);
 assert.ok(defaultRecall.cards.some(c=>c.mediaFront||c.mediaBack||c.mask));assert.ok(snapshots.recall.cards.every(c=>c.mediaFront===null&&c.mediaBack===null&&c.mask===null&&c.occlusionGroup===null));
 const validators={
  knowledge:v=>{registry.validate('knowledge',v);return true},
  paths:v=>{registry.validate('paths',v);return true},
  academics:v=>{registry.validate('academics',v);return true},
  recall:v=>{registry.validate('recall',v);return true},
  minigames:v=>{if(Array.isArray(v)){registry.validate('games',v);return true}registry.validate('games',v.records);if(Object.hasOwn(v,'earHistory'))registry.validate('ear',v.earHistory);if(Object.hasOwn(v,'strategyHistory'))registry.validate('strategy',v.strategyHistory);return true}
 };
 for(const [ns,v] of Object.entries(snapshots))assert.equal(validators[ns](v),true);
 assert.equal(validators.recall(defaultRecall),true);
 const stats={knowledgeEntries:K.allEntries.length,guideMilestoneMaps:K.guides.length,paths:P.paths.length,academicTopics:A.lessons.length,gameRows:snapshots.minigames.records.length,earRows:snapshots.minigames.earHistory.length,strategyRows:snapshots.minigames.strategyHistory.length,textCards:snapshots.recall.cards.length,defaultCards:defaultRecall.cards.length};
 return {snapshots,defaultRecall,validators,stats};
}
