/* Reusable, local-first learning cycle; no server or achievement grants. */
(function(g){
 'use strict';
 const DAY=86400000, key='uc-master-academics-v1', kinds=['diagnose','guided','independent','transfer','retention'];
 const sources=[
 {id:'retrieval',name:'Retrieval practice',evidence:'Strong for retention',url:'https://pubmed.ncbi.nlm.nih.gov/16507066/',why:'Recall with the answer hidden, then compare and correct. Immediate fluency is not delayed retention.'},
 {id:'spacing',name:'Spaced practice',evidence:'Strong for verbal retention',url:'https://pubmed.ncbi.nlm.nih.gov/16719566/',why:'Revisit material over time. An appropriate delay depends on the retention goal; our 24-hour check is a simple minimum, not an optimal scheduler.'},
 {id:'examples',name:'Worked examples and fading guidance',evidence:'Supported instructional practice',url:'https://ies.ed.gov/ncee/wwc/practiceguide/1',why:'Alternate a solved example with a similar question, then reduce scaffolding as the learner becomes competent.'},
 {id:'interleave',name:'Interleaving',evidence:'Supported in school mathematics; context-sensitive',url:'https://pubmed.ncbi.nlm.nih.gov/24578089/',why:'After learning individual approaches, mix problem families so the learner must choose the method. Avoid random complexity when fundamentals are missing.'},
 {id:'transfer',name:'Varied retrieval and transfer',evidence:'Supported in controlled learning experiments',url:'https://pubmed.ncbi.nlm.nih.gov/20804289/',why:'Use a different question or context after learning; measure transfer directly instead of assuming it.'},
 {id:'focus',name:'External attentional focus',evidence:'Supported in studied motor tasks; task-dependent',url:'https://pubmed.ncbi.nlm.nih.gov/10999260/',why:'Focus on movement effects (e.g. send the ball toward a target), not an entire internal checklist. Use technical or safety corrections where needed.'},
 {id:'cue',name:'Verbal self-cueing',evidence:'Promising/context-dependent performance support',url:'https://pubmed.ncbi.nlm.nih.gov/26167788/',why:'Try a brief instructional cue such as “left, right” when sequencing a novel movement; compare later performance with and without cue. Not a cure-all.'},
 {id:'chaining',name:'Forward/backward chaining',evidence:'Task-specific; no universal best order',url:'https://journals.sagepub.com/doi/10.1177/001872089003200202',why:'Practise manageable segments; for backward chaining learn the final step first, then precede it with earlier steps. Compare whole-task retention and performance.'},
 {id:'chunking',name:'Meaningful chunking',evidence:'Supported as a domain-specific expertise mechanism; instruction effect varies',url:'https://www.sciencedirect.com/science/article/pii/0010028573900042',why:'Organise meaningful patterns (e.g. recurring chess positions), not isolated random items. Check recognition of unfamiliar examples.'},
 {id:'deliberate',name:'Deliberate practice',evidence:'Associated with expertise; not sufficient alone',url:'https://pubmed.ncbi.nlm.nih.gov/24986855/',why:'Work on a specific weakness with useful feedback and achievable difficulty. Quality and individual constraints matter; hours are not proof of mastery.'},
 {id:'feedback',name:'Specific formative feedback',evidence:'Supported, effective conditions vary',url:'https://journals.sagepub.com/doi/10.3102/0034654307313795',why:'Explain why an attempt succeeded or failed, choose one correction, and repeat without prompts. Avoid generic praise as the only feedback.'}
 ];
 const pathways=[
 {id:'facts',name:'Factual knowledge',methods:['retrieval','spacing','chunking','feedback'],diagnose:'Try a closed-book recall sample.',learn:'Read a concise explanation and organise meaningful facts.',practise:'Recall from cues; use spaced review.',correct:'Compare to reliable source; fix one error at a time.',verify:'Recall different prompts without notes.',retain:'Check again after delay; record proportion correct.',measure:'Recall accuracy across sets; delayed retention without notes.'},
 {id:'problem',name:'Mathematics & science',methods:['examples','interleave','transfer','retrieval','feedback'],diagnose:'Solve a representative problem unaided and identify the gap.',learn:'Study a worked example and explain why each step works.',practise:'Finish a guided problem then solve one independently.',correct:'Classify mistakes (concept, arithmetic, units, interpretation).',verify:'Choose the approach for a new context without hints.',retain:'Re-solve different mixed problems after a delay.',measure:'Method selection, accuracy, independence and novel transfer.'},
 {id:'motor',name:'Physical & motor skills',methods:['focus','cue','chaining','deliberate','feedback'],diagnose:'Film or count safe baseline attempts with consistent conditions.',learn:'Use a safe demonstration and one actionable cue.',practise:'Practise a short segment safely, then recombine.',correct:'Observe movement outcome and adjust one feature; rest when fatigued.',verify:'Repeat a safe whole-task attempt without prompts; test in another appropriate context.',retain:'Re-test under the same conditions after time away.',measure:'Successes per trial, movement quality, safety, and prompt-free retention.'},
 {id:'strategy',name:'Strategic skills',methods:['chunking','interleave','deliberate','feedback','transfer'],diagnose:'Review errors in several representative positions.',learn:'Derive patterns, trade-offs and decision rules.',practise:'Solve mixed positions and explain choices before seeing answers.',correct:'Compare alternatives and classify the missed cue.',verify:'Apply reasoning to unfamiliar positions under realistic constraints.',retain:'Return to similar but unseen positions later.',measure:'Decision accuracy, explanations, novel-position transfer and consistency.'},
 {id:'creative',name:'Creative skills',methods:['examples','chaining','deliberate','feedback','transfer'],diagnose:'Make a small original piece and compare it to a clear rubric.',learn:'Analyse a licensed reference or teacher demonstration.',practise:'Isolate technique then combine into an original work.',correct:'Seek concrete critique and iterate selectively.',verify:'Create an unfamiliar piece independently; assess against rubric.',retain:'Repeat the skill in a new project after time away.',measure:'Rubric outcomes, revision quality, independence and transfer.'},
 {id:'communication',name:'Communication skills',methods:['retrieval','spacing','deliberate','feedback','transfer'],diagnose:'Speak or write on a familiar prompt and identify gaps.',learn:'Understand useful phrases and structures in context.',practise:'Use varied conversation or writing prompts.',correct:'Apply targeted feedback on comprehension, clarity and form.',verify:'Communicate spontaneously to a real listener or on an unseen task.',retain:'Return later with unfamiliar prompts.',measure:'Comprehensibility, accuracy, responsiveness, independence and delayed performance.'}
 ];
 function empty(){return {version:1,selected:null,topics:{}};}
 function validRecord(x){
  return x&&typeof x.learnedAt==='number'&&Number.isFinite(x.learnedAt)&&Array.isArray(x.attempts)&&x.attempts.every(a=>a&&kinds.includes(a.kind)&&typeof a.at==='number'&&Number.isFinite(a.at)&&[0,1,.5].includes(a.score)&&typeof a.assisted==='boolean'&&typeof a.delayed==='boolean'&&['numeric','self'].includes(a.grading));
 }
 function read(storage,allowed){
  try{const x=JSON.parse(storage.getItem(key));if(!x||x.version!==1)return empty();const s=empty();s.selected=allowed.includes(x.selected)?x.selected:null;for(const id of allowed){if(Object.hasOwn(x.topics||{},id)&&validRecord(x.topics[id]))s.topics[id]=x.topics[id]}return s;}catch{return empty()}
 }
 function recordFor(state,id){if(typeof id!=='string'||!/^lc2028:[a-z]+:[a-z0-9-]+$/.test(id))throw Error('Invalid topic ID');if(!Object.hasOwn(state.topics,id))state.topics[id]={learnedAt:0,attempts:[]};return state.topics[id];}
 function numeric(value,expected){
  const v=String(value).trim();if(!v||v.length>80||!Number.isFinite(expected))return null;
  let n;if(/^[-+]?\d+(?:\.\d+)?\s*\/\s*[-+]?\d+(?:\.\d+)?$/.test(v)){let [a,b]=v.split('/').map(Number);if(!b)return null;n=a/b;}else if(/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+)?$/.test(v))n=Number(v);else return null;
  if(!Number.isFinite(n))return null;return Math.abs(n-expected)<=Math.max(.00005,Math.abs(expected)*.0001)?1:0;
 }
 function status(record,now=Date.now()){
  const a=record?.attempts||[],last=k=>a.filter(x=>x.kind===k).at(-1), independent=last('independent'),transfer=last('transfer'),retention=last('retention');
  const verified=independent?.score===1&&!independent.assisted&&transfer?.score===1&&!transfer.assisted;
  const anchor=verified?Math.max(independent.at,transfer.at):0,firstDue=anchor?anchor+DAY:0;
  const retained=verified&&retention?.score===1&&!retention.assisted&&retention.delayed&&retention.at>=firstDue;
  const retryDue=retention&&retention.at>=anchor&&!retained?retention.at+DAY:0;
  const due=firstDue?Math.max(firstDue,retryDue):0;
  const repeated=a.filter((x,i)=>a.slice(0,i).some(y=>y.kind===x.kind)).length;
  return {stage:retained?'Retained in practice':verified?'Practice checks passed':a.length||record?.learnedAt?'In progress':'Not started',verified,retained,due,ready:!!due&&now>=due&&!retained,repeated,accuracy:a.length?a.filter(x=>x.score===1).length/a.length:null,first:a[0]?.score??null,last:a.at(-1)?.score??null,independent:independent?.score??null,transfer:transfer?.score??null,retention:retention?.score??null,attempts:a.length};
 }
 function log(state,id,kind,score,options={},now=Date.now()){
  if(!kinds.includes(kind)||![0,.5,1].includes(score)||!Number.isFinite(now))throw new Error('Invalid learning attempt');
  const r=recordFor(state,id),before=status(r,now);
  const a={kind,score,at:now,assisted:kind==='guided'||!!options.assisted,delayed:kind==='retention'&&before.ready,grading:options.grading==='numeric'?'numeric':'self'};
  // Preserve chronological observations; no responses, notes or personal content saved.
  r.attempts.push(a);return a;
 }
 const api={DAY,key,kinds,sources,pathways,empty,read,recordFor,status,numeric,log};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else g.UCLearning=api;
})(globalThis);
