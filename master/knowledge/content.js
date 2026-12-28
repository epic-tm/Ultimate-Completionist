// Public reusable learning content contract for Recall, Academy, Minigames and the Knowledge UI.
import {articles as baselineArticles,subjects,references as baselineReferences} from './articles.js';
import {guides as baselineGuides} from './guides.js';
import {advancedArticles,extensionReferences} from './advanced-articles.js';
import {depthArticles,depthReferences} from './depth-articles.js';
import {specialistGuides as priorSpecialistGuides,specialistGuideMap as priorSpecialistGuideMap,specialistReferences} from './specialist-guides.js';
import {candidateGuides} from './candidate-guides.js';
import {gapArticles,gapGuides,gapReferences} from './gap-learning.js';
import {foundationArticles,foundationGuides,foundationGuideMap,foundationReferences} from './foundation-learning.js';
const specialistGuides=[...priorSpecialistGuides,...foundationGuides],specialistGuideMap=new Map([...priorSpecialistGuideMap,...foundationGuideMap]);
export const articles=[...baselineArticles,...advancedArticles,...depthArticles,...gapArticles,...foundationArticles],guides=[...baselineGuides,...candidateGuides,...priorSpecialistGuides,...gapGuides,...foundationGuides],references={...baselineReferences,...extensionReferences,...depthReferences,...Object.fromEntries(Object.entries(foundationReferences).map(([key,value])=>['foundation.'+key,value])),...Object.fromEntries(Object.entries(gapReferences).map(([key,value])=>[`gap.${key}`,value])),...Object.fromEntries(Object.entries(specialistReferences).map(([key,value])=>[`specialist.${key}`,value]))};
export {subjects,baselineArticles,baselineGuides,advancedArticles,candidateGuides,depthArticles,specialistGuides,specialistGuideMap,gapArticles,gapGuides,foundationArticles,foundationGuides,foundationGuideMap};
export const contentVersion='2026-12-28.6';
export const allEntries=[...articles,...guides];
const entries=new Map(allEntries.map(e=>[e.id,e]));
export const getEntry=id=>entries.get(id)||null;
// Original public map is retained for existing consumers. Specialized routes are an explicit opt-in preference; old guide IDs remain addressable.
export const findGuideForAchievement=id=>baselineGuides.find(g=>g.achievementIds.includes(String(id||'').split('/').pop()))||null;
export const findSpecialistGuideForAchievement=id=>getEntry(specialistGuideMap.get(String(id||'').split('/').pop()))||null;
export const findPreferredGuideForAchievement=id=>findSpecialistGuideForAchievement(id)||findGuideForAchievement(id);
export const findCandidateGuideForAchievement=id=>candidateGuides.find(g=>g.candidateAchievementIds.includes(String(id||'').split('/').pop()))||null;
export function getRecallCards(id){
  const entry=getEntry(id);if(!entry)return [];
  return entry.recall.map(({question,answer},i)=>({id:`${entry.id}.recall.${i+1}`,front:question,back:answer,[entry.kind==='article'?'articleId':'guideId']:id,subject:entry.subject||entry.domain}));
}
export function getLinkedEntries(id){
  const entry=getEntry(id);if(!entry)return [];
  const forward=(entry.related||[]).map(getEntry).filter(Boolean);
  const reverse=allEntries.filter(e=>e.id!==id&&e.related.includes(id));
  return [...new Map([...forward,...reverse].map(e=>[e.id,e])).values()];
}
export function searchEntries(q,mode='encyclopedia',category='',difficulty='',prerequisite=''){
  const query=String(q||'').trim().toLowerCase().split(/\s+/).filter(Boolean),pool=mode==='handbook'?guides:articles;
  return pool.filter(entry=>{
    const hay=[entry.title,entry.intro,entry.subject,entry.domain,entry.level,entry.id,entry.deeper,entry.example,...(entry.extraExamples||[]).flat(),entry.application,entry.misconception,entry.technique,entry.entry,entry.practice,entry.advanced,...(entry.concepts||[]),...(entry.exercises||[]),...(entry.corrections||[]),...(entry.equipment||[]),...(entry.milestones||[]),...entry.recall.flatMap(x=>[x.question,x.answer]),...entry.achievementIds,...(entry.candidateAchievementIds||[])].filter(Boolean).join(' ').toLowerCase();
    return (!category||(entry.subject||entry.domain)===category)&&(!difficulty||entry.level===difficulty)&&(!prerequisite||entry.prerequisites.includes(prerequisite))&&query.every(word=>hay.includes(word));
  });
}
