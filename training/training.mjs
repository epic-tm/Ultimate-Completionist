/* Private training data only. No account sync, achievement awards or certification. */
import {WORLD,GEOGRAPHY,SUBDIVISIONS} from './game-data.js';
import {worldPool,countriesByCode,worldQuestion,choose,UTCday,worldEdition} from './engine.js';
export const WEAK_KEY='uc.master.games.world-practice.v1';
export const regions=['All regions',...new Set(WORLD.map(r=>r.region))];
export function worldItems(variant,region='All regions'){
 if(variant==='Geographic knowledge')return GEOGRAPHY.map(r=>({id:r[0],name:r[0]}));
 if(variant==='Subdivisions')return SUBDIVISIONS.filter(r=>region==='All regions'||countriesByCode.get(r.code).region===region).map(r=>({id:r.id,name:r.name}));
 return worldPool(variant).filter(r=>region==='All regions'||r.region===region).map(r=>({id:r.code,name:r.name}));
}
export const itemKey=(variant,id)=>worldEdition(variant)+'|'+variant+'|'+id;
export function readWeak(storage){
 try{const x=JSON.parse(storage.getItem(WEAK_KEY)||'{}');return x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.entries(x).filter(([k,v])=>k.length<400&&v&&Number.isInteger(v.attempts)&&v.attempts>0&&Number.isInteger(v.misses)&&v.misses>=0&&v.misses<=v.attempts&&typeof v.lastDay==='string'&&typeof v.lastCorrect==='boolean'&&Number.isInteger(v.separateDays)&&v.separateDays>=0)):{};}catch{return {}}
}
export function updateWeak(storage,state,variant,id,correct,day=UTCday()){
 const k=itemKey(variant,id),old=state[k],lastCorrectDay=old?.lastCorrectDay||(old?.lastCorrect?old.lastDay:null),entry={attempts:(old?.attempts||0)+1,misses:(old?.misses||0)+(correct?0:1),lastDay:day,lastCorrect:correct,lastCorrectDay:correct?day:lastCorrectDay,separateDays:(old?.separateDays||0)+(correct&&lastCorrectDay!==day?1:0)};
 const next={...state,[k]:entry};
 try{storage.setItem(WEAK_KEY,JSON.stringify(next));return {state:next,saved:true}}catch{return {state:next,saved:false}}
}
export function worldCoverage(state,variant,region){
 const items=worldItems(variant,region),seen=items.filter(x=>state[itemKey(variant,x.id)]),weak=seen.filter(x=>!state[itemKey(variant,x.id)].lastCorrect);
 return {total:items.length,seen:seen.length,weak:weak.length,weakNames:weak.map(x=>x.name).slice(0,8),crossDay:seen.filter(x=>state[itemKey(variant,x.id)].separateDays>=2).length};
}
export function practiceWorldQuestion(variant,region,rng,level,seen,state,day,forcedId=null){
 const all=worldItems(variant,'All regions'),pool=worldItems(variant,region);
 if(!pool.length)throw Error('Empty region');
 const remain=pool.filter(x=>!seen.has(x.id)), candidates=remain.length?remain:pool;
 const preferNew=seen.size%3===2;
 const rank=x=>{const r=state[itemKey(variant,x.id)];return !r?(preferNew?0:2):!r.lastCorrect?(preferNew?1:0):r.lastDay!==day?(preferNew?2:1):3};
 const min=Math.min(...candidates.map(rank)),selected=forcedId&&pool.some(x=>x.id===forcedId)?forcedId:choose(rng,candidates.filter(x=>rank(x)===min)).id;
 return worldQuestion(variant,rng,level,new Set(all.filter(x=>x.id!==selected).map(x=>x.id)));
}
export const MATH_WEAK_KEY='uc.master.games.math-practice.v1';
export function mathsSkill(q){
 if(q.model?.family)return 'Proportions: '+q.model.family;
 if(q.topic)return q.topic;
 if(q.prompt.includes('closest power'))return 'Estimation';
 if(q.prompt.includes('Find x'))return 'Algebra';
 if(q.prompt.includes(' × '))return 'Arithmetic: multiplication';
 if(q.prompt.includes(' ÷ '))return 'Arithmetic: division';
 if(q.prompt.includes(' − '))return 'Arithmetic: subtraction';
 return 'Arithmetic: addition';
}
export function readMathWeak(storage){
 try{const x=JSON.parse(storage.getItem(MATH_WEAK_KEY)||'{}');return x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.entries(x).filter(([k,v])=>k.length<100&&v&&Number.isInteger(v.attempts)&&v.attempts>0&&Number.isInteger(v.misses)&&v.misses>=0&&v.misses<=v.attempts&&typeof v.lastCorrect==='boolean')):{};}catch{return {}}
}
export function updateMathWeak(storage,state,skill,correct){
 const old=state[skill],next={...state,[skill]:{attempts:(old?.attempts||0)+1,misses:(old?.misses||0)+(correct?0:1),lastCorrect:correct}};
 try{storage.setItem(MATH_WEAK_KEY,JSON.stringify(next));return {state:next,saved:true}}catch{return {state:next,saved:false}}
}
export function mathsReviewVariant(skill){
 if(skill.startsWith('Proportions: '))return 'Proportions';
 if(skill.startsWith('Arithmetic: '))return 'Arithmetic';
 return ['Multiplication','Estimation','Algebra','Calendar calculation'].includes(skill)?skill:null;
}
