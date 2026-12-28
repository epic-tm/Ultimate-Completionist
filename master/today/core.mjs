/* Read-only local learning queue. No browser APIs, no writes, no external requests.
   No account/profile/Dailies/auth keys. Only these four reviewed module records. */
import {createRegistry,readLocal} from '../records/core.mjs';
import {dailyQueue} from '../recall/core.mjs';
import {paths} from '../trails-data.mjs';
import {getEntry,guides} from '../knowledge/content.js';
const guideIds=new Set(guides.map(g=>g.id));
export const SOURCES=Object.freeze(['recall','academics','paths','knowledge']);
const pathLink=id=>'../trails.html?'+new URLSearchParams({path:id});
const topicLink=id=>'../academics/index.html?'+new URLSearchParams({topic:id});
const knowledgeLink=e=>'../knowledge/index.html?'+new URLSearchParams({mode:guideIds.has(e.id)?'handbook':'encyclopedia',entry:e.id});
const plural=(n,one,many=one+'s')=>n+' '+(n===1?one:many);
const row=(section,id,source,title,description,action,href,detail='')=>({section,id,source,title,description,action,href,detail});
const MAX_ACADEMIC_ATTEMPTS=5000;
export function getQueue({storage,scheduler,academicContent,academicStatus,now=new Date()}){
 const academicAvailable=Array.isArray(academicContent?.lessons)&&typeof academicStatus==='function';
 const at=+new Date(now);if(!Number.isFinite(at))throw Error('Invalid clock');
 const lessons=academicAvailable?academicContent.lessons:[],lessonMap=new Map(lessons.map(l=>[l.id,l]));
 const registry=createRegistry({academicIds:lessons.map(l=>l.id),scheduler});
 const records=Object.fromEntries(SOURCES.map(id=>[id,readLocal(registry,storage,id)]));
 const states=Object.fromEntries(SOURCES.map(id=>[id,{status:records[id].status,code:records[id].code||null}]));
 const due=[],next=[],saved=[],upcoming=[],notes=[];
 const recall=records.recall;
 if(recall.status==='ready'){
  const q=dailyQueue(recall.data,{},new Date(at));
  if(q.due.length)due.push(row('due','recall-due','recall','Review due cards',plural(q.due.length,'card')+' due now. Recall reviews due cards before introducing new ones.','Open Recall','../recall/index.html','FSRS · due now'));
  if(q.allowedNew.length)next.push(row('next','recall-new','recall','Introduce new cards',plural(q.allowedNew.length,'new card')+' available within today’s shared new-card limit.'+(q.due.length?' Due reviews come first.':''),'Open Recall','../recall/index.html','FSRS · optional'));
  else if(q.newCards.length)notes.push('Recall: new-card allowance used for today; no extra target is imposed.');
  if(!q.due.length&&!q.allowedNew.length)notes.push('Recall: no cards ready under the current review queue and new-card limit.');
 }else if(recall.status==='missing'){
  next.push(row('next','recall-start','recall','Explore Recall','No saved Recall library on this browser yet. Open the library to load its available decks.','Browse Recall','../recall/index.html','Not started'));
 }
 const academic=records.academics;
 if(academic.status==='ready'){
  const studied=[],ready=[],future=[];
  let skipped=0;
  for(const [id,r] of Object.entries(academic.data.topics)){
   const lesson=lessonMap.get(id);if(!lesson)continue;
   // The existing status function computes repeated observations via prior slices.
   // Protect this small read-only page from enormous/corrupt attempt histories.
   if(r.attempts.length>MAX_ACADEMIC_ATTEMPTS){skipped++;continue}
   const status=academicStatus(r,at);
   const name=academicContent.subjects?.[lesson.subject]?.name||lesson.subject;
   const label='Academics · '+name;
   const independent=r.attempts.filter(a=>a.kind==='independent').at(-1);
   if(status.ready&&!status.retained){
    ready.push({...row('due','academic:'+id,'academics',lesson.title,'A delayed unaided practice check is ready. Open the topic, then select Retain.','Open topic',topicLink(id),label+' · due now'),sort:status.due});
   }else if(status.due&&!status.retained&&status.due>at){
    future.push({...row('upcoming','academic-future:'+id,'academics',lesson.title,'The delayed checkpoint is not ready yet. No early completion is inferred.','View topic',topicLink(id),label),dueAt:status.due});
   }else if(!status.retained&&(r.learnedAt||status.attempts)&&!status.verified){
    studied.push({...row('next','academic-next:'+id,'academics',lesson.title,'Practice is in progress. '+(independent?.score===1&&!independent.assisted?'Continue with a transfer check or review your method.':'Continue with an independent problem after reviewing the explanation.'),'Continue topic',topicLink(id),label+' · in progress'),selected:academic.data.selected===id});
   }
  }
  ready.sort((a,b)=>a.sort-b.sort||a.id.localeCompare(b.id));due.push(...ready);
  studied.sort((a,b)=>Number(b.selected)-Number(a.selected)||a.id.localeCompare(b.id));next.push(...studied);
  future.sort((a,b)=>a.dueAt-b.dueAt||a.id.localeCompare(b.id));upcoming.push(...future);
  if(skipped)notes.push('Academics: '+plural(skipped,'topic')+(skipped===1?' has a very large attempt history and was':' have very large attempt histories and were')+' omitted from this lightweight queue; open Academics to inspect it.');
  if(!ready.length&&!future.length&&!studied.length)notes.push('Academics: no active or scheduled delayed checks in the available local history.');
 }else if(academic.status==='missing')notes.push('Academics: no saved practice history on this browser.');
 const history=records.paths;
 if(history.status==='ready'){
  for(const p of paths){
   const done=new Set(history.data[p.id]||[]);if(!done.size||done.size===p.steps.length)continue;
   const i=p.steps.findIndex((_,index)=>!done.has(index));if(i<0)continue;
   const [stage,description]=p.steps[i];next.push(row('next','path:'+p.id,'paths',p.name+' · '+stage,description,'Open path',pathLink(p.id),plural(done.size,'step')+' logged / '+p.steps.length+' · next unchecked'));
  }
  if(!next.some(r=>r.source==='paths'))notes.push('Learning Paths: no partially logged paths. Pick a recipe if you want to begin.');
 }else if(history.status==='missing')notes.push('Learning Paths: no saved steps on this browser.');
 const knowledge=records.knowledge;
 if(knowledge.status==='ready'){
  const started=[];
  for(const [id,marks] of Object.entries(knowledge.data.milestones)){
   const e=getEntry(id);if(!e||!guideIds.has(id))continue;
   const checked=new Set(marks);if(!checked.size||checked.size===e.milestones.length)continue;
   const i=e.milestones.findIndex((_,index)=>!checked.has(index));if(i<0)continue;
   started.push({...row('next','guide:'+id,'knowledge',e.title+' · Next checkpoint',
    e.milestones[i],'Continue guide',knowledgeLink(e)+'#step-'+i,
    'Handbook · '+checked.size+' / '+e.milestones.length+' personally checked'),recent:knowledge.data.last===id});
  }
  started.sort((a,b)=>Number(b.recent)-Number(a.recent)||a.id.localeCompare(b.id));next.push(...started);
  if(!started.length)notes.push('Handbook: no partially checked practice milestones in the available local history.');
  for(const id of knowledge.data.bookmarks){
   const e=getEntry(id);if(!e)continue;
   saved.push(row('saved','bookmark:'+id,'knowledge',e.title,'Saved bookmark. Open the entry whenever it is useful; no review deadline is assumed.','Open bookmark',knowledgeLink(e),guideIds.has(id)?'Handbook · saved':'Encyclopedia · saved'));
  }
  if(!saved.length)notes.push('Knowledge: no saved bookmarks.');
 }else if(knowledge.status==='missing')notes.push('Knowledge: no saved bookmarks on this browser.');
 // Different timing meanings stay as separate sections; no unified score.
 // Academic practice and paths are optional; prioritize existing path continuation before general learning.
 next.sort((a,b)=>({paths:0,knowledge:1,academics:2,recall:3}[a.source]??9)-({paths:0,knowledge:1,academics:2,recall:3}[b.source]??9));
 return {due,next,saved,upcoming,notes,states,checkedAt:at};
}
