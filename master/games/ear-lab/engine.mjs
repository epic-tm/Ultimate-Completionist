/* Original educational isolated-tone exercises. No song or recorded music. */
export const variants=Object.freeze([
 {id:'pitch-direction',name:'Pitch direction',description:'Identify whether the second isolated tone is higher, lower or the same.'},
 {id:'intervals',name:'Intervals',description:'Name the distance between two notes by ear.'},
 {id:'triads',name:'Triad quality',description:'Recognise major, minor, diminished and augmented root-position triads.'},
 {id:'pulse-groups',name:'Pulse grouping',description:'Hear a repeating accented pulse and identify the group size.'}
]);
export const modes=Object.freeze(['practice','daily','unlimited']);
export const levels=Object.freeze(['foundation','challenge']);
export const intervalNames=Object.freeze(['Perfect unison','Minor second','Major second','Minor third','Major third','Perfect fourth','Tritone','Perfect fifth','Minor sixth','Major sixth','Minor seventh','Major seventh','Perfect octave']);
export const triads=Object.freeze({Major:[0,4,7],Minor:[0,3,7],Diminished:[0,3,6],Augmented:[0,4,8]});
export const midiToHz=midi=>440*Math.pow(2,(midi-69)/12);
export function dayKey(date=new Date()){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')}
export function seeded(text){
 let state=2166136261;
 for(const c of String(text)){state^=c.charCodeAt(0);state=Math.imul(state,16777619)>>>0}
 return ()=>{state=(state+0x6D2B79F5)>>>0;let t=state;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296};
}
const pick=(arr,rng)=>arr[Math.floor(rng()*arr.length)];
function shuffled(arr,rng){const result=[...arr];for(let i=result.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[result[i],result[j]]=[result[j],result[i]]}return result}
function choices(answer,pool,rng){const rest=shuffled(pool.filter(v=>v!==answer),rng).slice(0,3);return shuffled([answer,...rest],rng)}
const tone=(midi,start=0,duration=.35,weight=1)=>({midi,start,duration,weight});
export function createQuestion(variant,level,rng){
 if(!variants.some(v=>v.id===variant)||!levels.includes(level))throw Error('Unknown Ear Lab challenge');
 const root=55+Math.floor(rng()*12);
 if(variant==='pitch-direction'){
  const direction=pick([-1,0,1],rng),distance=level==='foundation'?pick([3,5,7,12],rng):pick([1,2,3,4,5,6,7,8,9,10,11,12],rng);
  const step=direction*distance,answer=step>0?'Higher':step<0?'Lower':'Same';
  return {variant,question:'Compared with the first note, where is the second?',answer,choices:shuffled(['Higher','Lower','Same'],rng),tones:[tone(root),tone(root+step,.49)],explain:step===0?'Both notes have the same frequency.':`The second tone is ${Math.abs(step)} semitone${Math.abs(step)===1?'':'s'} ${step>0?'above':'below'} the first.`};
 }
 if(variant==='intervals'){
  const pool=level==='foundation'?[0,2,3,4,5,7,8,9,12]:Array.from({length:13},(_,i)=>i);
  const steps=pick(pool,rng),sign=level==='challenge'?pick([-1,1],rng):1,answer=intervalNames[steps];
  return {variant,question:'What is the interval between these two notes?',answer,choices:choices(answer,pool.map(i=>intervalNames[i]),rng),tones:[tone(root),tone(root+steps*sign,.49)],explain:`${answer} spans ${steps} semitone${steps===1?'':'s'}. ${steps===0?'The pitches are equal.':sign===1?'The interval was ascending.':'The interval was descending.'}`};
 }
 if(variant==='triads'){
  const pool=level==='foundation'?['Major','Minor']:Object.keys(triads),answer=pick(pool,rng),notes=triads[answer];
  return {variant,question:'What is the quality of this root-position triad?',answer,choices:shuffled(pool,rng),tones:notes.map(step=>tone(root+step,0,.8,1)),explain:`${answer} root position has pitches at 0, ${notes[1]} and ${notes[2]} semitones above the root (the root, third and fifth).`};
 }
 const grouping=pick([2,3,4],rng),tempo=level==='foundation'?0.48:pick([0.38,0.42,0.52,0.56],rng);
 const answer=grouping+' beats',tones=Array.from({length:grouping*3},(_,i)=>tone(69,i*tempo,.065,i%grouping===0?1:.32));
 return {variant,question:'How many pulses form each accented group?',answer,choices:shuffled(['2 beats','3 beats','4 beats'],rng),tones,explain:`The first pulse of every ${grouping}-pulse group was accented. Grouping by accent is a foundation for recognising metre; this is not rhythmic dictation.`};
}
export function questionFor(variant,level,seed,index){return createQuestion(variant,level,seeded(seed+'|'+index))}
export function scoreResponse(q,response){if(!q.choices.includes(response))throw Error('Invalid answer choice');return response===q.answer}
export function summarize(answers){const count=answers.length,correct=answers.filter(x=>x.correct===true).length;return {count,correct,accuracy:count?Math.round(correct/count*100):0}}
export const STORAGE_KEY='uc.master.ear.v1';
export function readRecords(storage){
 try{const parsed=JSON.parse(storage.getItem(STORAGE_KEY)||'[]');if(!Array.isArray(parsed))return [];
 return parsed.filter(r=>r&&variants.some(v=>v.id===r.variant)&&modes.includes(r.mode)&&levels.includes(r.level)&&Number.isInteger(r.count)&&r.count>0&&r.count<=1000&&Number.isInteger(r.correct)&&r.correct>=0&&r.correct<=r.count&&typeof r.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(r.date)).slice(0,100)}catch{return []}
}
export function record(storage,session,answers,date=new Date()){
 const result=summarize(answers);if(!result.count)return {saved:false,result};
 const entry={variant:session.variant,level:session.level,mode:session.mode,date:dayKey(date),count:result.count,correct:result.correct};
 try{storage.setItem(STORAGE_KEY,JSON.stringify([entry,...readRecords(storage)].slice(0,100)));return {saved:true,result}}catch{return {saved:false,result}}
}
export function personalBest(records,variant,level,mode,date=new Date()){
 if(mode==='unlimited')return null;
 const matches=records.filter(r=>r.variant===variant&&r.level===level&&r.mode===mode&&r.count===10&&(mode!=='daily'||r.date===dayKey(date)));
 return matches.length?Math.max(...matches.map(r=>r.correct)):null;
}
