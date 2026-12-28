/* Narrow arithmetic helpers for independently adjudicated records. They do
 * not observe performances, judge creative quality, validate qualifications,
 * certify timing, authorize evidence or write any state. */
// Transcript normalization (case, spaces and punctuation) must be declared
// externally before assessment. This helper measures exact supplied strings.
export function morseEditDistance(source,transcript){
 if(typeof source!=='string'||typeof transcript!=='string'||source.length!==100||transcript.length>400||!/^[-A-Za-z0-9 .,?']{100}$/.test(source)||!/^[-A-Za-z0-9 .,?']*$/.test(transcript))throw new Error('Provide a 100-character frozen plain-text source and bounded transcript');
 let prev=Array.from({length:transcript.length+1},(_,i)=>i);
 for(let i=1;i<=source.length;i++){
  const row=[i];
  for(let j=1;j<=transcript.length;j++)row[j]=Math.min(prev[j]+1,row[j-1]+1,prev[j-1]+(source[i-1]===transcript[j-1]?0:1));
  prev=row;
 }
 const errors=prev[transcript.length];
 return {errors,sourceLength:100,submittedLength:transcript.length,accuracy:Math.max(0,100-errors),numericDiagnostic:errors<=2,requiresIndependentTiming:true,verified:false};
}
const rubricRules=Object.freeze({'c-art':{count:4,min:5},'c-photo':{count:4,min:5},'c-design':{count:4,min:5},'k-write':{count:5,min:6}});
export function summarizeObserverRubric(id,judgedScores){
 const r=rubricRules[id];
 if(!r||!Array.isArray(judgedScores)||judgedScores.length!==r.count||!judgedScores.every(n=>Number.isInteger(n)&&n>=0&&n<=2))throw new Error('Supply only independent observer 0–2 rubric judgments for this known criterion');
 const total=judgedScores.reduce((a,b)=>a+b,0),noZero=judgedScores.every(n=>n>0);
 return {total,max:r.count*2,noZero,numericDiagnostic:noZero&&total>=r.min,requiresIndependentJudgment:true,verified:false};
}
