export const variants=Object.freeze([
 {id:'coordinates',name:'Coordinates',description:'Locate a named square with the board viewed from either side.'},
 {id:'square-colours',name:'Square colours',description:'Recall light or dark squares, and compare two squares mentally.'},
 {id:'attack-map',name:'Attack map',description:'Identify every square attacked or defended geometrically by one piece.'},
 {id:'mate-in-one',name:'Mate in one',description:'Find the unique immediate mating move in an original legal position.'},
 {id:'mate-in-two',name:'Mate in two',description:'Find the unique first move forcing mate against every legal reply.'}
]);
export const MODES=['practice','daily','unlimited'],LEVELS=['foundation','challenge'];
export const STORAGE_KEY='uc.master.strategy.v1',DATASET='strategy-v1',dayKey=(d=new Date())=>d.toISOString().slice(0,10);
export function readRecords(storage){try{const x=JSON.parse(storage.getItem(STORAGE_KEY)||'[]');if(!Array.isArray(x))return [];return x.filter(r=>r&&variants.some(v=>v.id===r.variant)&&MODES.includes(r.mode)&&LEVELS.includes(r.level)&&Number.isInteger(r.count)&&r.count>0&&r.count<=1000&&Number.isInteger(r.correct)&&r.correct>=0&&r.correct<=r.count&&/^\d{4}-\d{2}-\d{2}$/.test(r.date)&&r.dataset===DATASET).slice(0,100)}catch{return []}}
export function result(answers){const count=answers.length,correct=answers.filter(x=>x===true).length;return {count,correct,accuracy:count?Math.round(correct/count*100):0}}
export function record(storage,session,answers){const r=result(answers);if(!r.count)return {saved:false,result:r};const entry={dataset:DATASET,variant:session.variant,mode:session.mode,level:session.level,date:session.date,count:r.count,correct:r.correct};try{storage.setItem(STORAGE_KEY,JSON.stringify([entry,...readRecords(storage)].slice(0,100)));return {saved:true,result:r}}catch{return {saved:false,result:r}}}
export function personalBest(records,variant,level,mode,date=dayKey()){if(mode==='unlimited')return null;const matches=records.filter(r=>r.variant===variant&&r.level===level&&r.mode===mode&&r.count===10&&(mode!=='daily'||r.date===date));return matches.length?Math.max(...matches.map(r=>r.correct)):null}
