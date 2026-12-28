import FSRS from '../../recall/vendor/ts-fsrs-6.0.1.js';
import Academic from '../../academics/content.js';
import Learning from '../../academics/learning.js';
import {blank,newDeck,newCard,rate,makeScheduler,dailyQueue} from '../../recall/core.mjs';
import {paths} from '../../trails-data.mjs';
import {MODULES} from '../../records/core.mjs';
export const scheduler=await makeScheduler(FSRS);
export {Academic,Learning};
export const keyFor=id=>MODULES.find(m=>m.id===id).key;
export const keys=['recall','academics','paths','knowledge'].map(keyFor);
export const unrelated=['uc-auth','uc-profile-v1:test','uc-quests-v1:guest','uc-core-v1:physical','uc.master.resume.v1','uc.master.games.v1','uc.master.strategy.v1','uc.master.ear.v1'];
export function buildFixture(now=new Date()){
 const clock=+now,ago=days=>new Date(clock-days*86400000);
 const recall=blank(),deck=newDeck(recall,'Private fixture title'),archivedDeck=newDeck(recall,'Archived fixture');
 recall.settings.newLimit=2;
 function card(title,deckId=deck.id){return newCard(recall,scheduler,{deckId,front:title,back:'Fixture answer'},ago(10))}
 const due=card('Fixture due'),introduced=card('Fixture introduced'),fresh=card('Fixture fresh'),fresh2=card('Fixture fresh 2'),archived=card('Fixture archived'),hidden=card('Hidden deck card',archivedDeck.id);
 rate(recall,scheduler,due.id,1,ago(4));rate(recall,scheduler,introduced.id,4,now);archived.archived=true;archivedDeck.archived=true;
 const acad=Learning.empty(),ids=Academic.lessons.slice(0,5).map(l=>l.id);
 for(const id of ids){const r=Learning.recordFor(acad,id);r.learnedAt=+ago(3)}
 for(const id of [ids[0],ids[1],ids[2]]){Learning.log(acad,id,'independent',1,{grading:'numeric'},+ago(3));Learning.log(acad,id,'transfer',1,{grading:'numeric'},+ago(id===ids[1] ? .2 : 2))}
 Learning.log(acad,ids[2],'retention',1,{grading:'numeric'},+ago(.5));
 Learning.log(acad,ids[3],'guided',1,{assisted:true,grading:'numeric'},+ago(1));
 Learning.log(acad,ids[4],'diagnose',0,{grading:'numeric'},+ago(1));
 acad.selected=ids[3];
 const p=paths[0],complete=paths[1];
 const data={recall,academics:acad,paths:{[p.id]:[0,2],[complete.id]:complete.steps.map((_,i)=>i)},knowledge:{bookmarks:['knowledge.physics.motion','skill.running'],milestones:{},last:'knowledge.physics.motion'}};
 const values=Object.fromEntries(Object.entries(data).map(([id,v])=>[keyFor(id),JSON.stringify(v)]));
 for(const k of unrelated)values[k]='PRIVATE SYNTHETIC SENTINEL';
 return {data,values,ids,path:p,recallExpected:dailyQueue(recall,{},now)};
}
