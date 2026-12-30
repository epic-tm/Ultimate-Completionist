import {WORLD} from '../games/world-data.js';
import {capitalAnswer,capitalAlternatives} from '../games/capital-recall.js';
export const atlasRows=WORLD;
export const atlasRegions=['Africa','Asia','Europe','North America','South America','Oceania'];
// Avoid copying the tested capital into the question for seven homonymous
// and near-homonymous names. Descriptions use stable geographic relationships
// visible on the frozen Natural Earth country map / UN statistical geography.
const nonLeakingPrompts={
 TN:'Name the capital of the North African country bordering Algeria and Libya.',
 DJ:'Name the capital of the small Horn of Africa country bordering Eritrea, Ethiopia and Somalia.',
 GW:'Name the capital of the Atlantic coastal country between Senegal and Guinea.',
 MC:'Name the conventional capital of the Mediterranean city-state bordered by France.',
 SG:'Name the capital of the island city-state immediately south of the Malay Peninsula.',
 SM:'Name the capital of the small independent republic entirely surrounded by Italy (not the Holy See).',
 ST:'Name the capital of the two-main-island country in the Gulf of Guinea, west of Gabon.'
};
export const atlasQuestion=r=>nonLeakingPrompts[r.code]||r.capitalQuestion||('What is the capital of '+r.name+'?');
export const atlasAnswer=r=>r.capital+(r.note?' — '+r.note:'');
export const atlasCorrect=(r,value)=>capitalAnswer(value,r.capital,capitalAlternatives(r));
export const atlasCards=WORLD.map(r=>({id:'atlas.capital.v1.'+r.code.toLowerCase(),front:atlasQuestion(r),back:atlasAnswer(r),links:{guide:'skill.geography'},tags:['World Atlas',r.region,r.code]}));
export function atlasPool(region){return WORLD.filter(r=>region==='All regions'||r.region===region)}
export function shuffled(rows,random=Math.random){const a=[...rows];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const key='uc.learning.public.atlas.v1';
export function readAtlasState(storage){try{const v=JSON.parse(storage.getItem(key));const mode=v?.mode,region=v?.region,order=v?.order,answers=v?.answers;const pool=atlasPool(region);if(!['practice','challenge'].includes(mode)||!pool.length||!Array.isArray(order)||order.length!==pool.length||new Set(order).size!==order.length||!order.every(c=>pool.some(r=>r.code===c))||!Array.isArray(answers)||answers.length>order.length||!answers.every((a,i)=>a.code===order[i]&&(mode==='practice'?typeof a.correct==='boolean':typeof a.value==='string'&&a.value.length<=120)))return null;return {mode,region,order,answers};}catch{return null;}}
export function atlasScore(session){return session.answers.reduce((n,a)=>n+(session.mode==='practice'?a.correct:atlasCorrect(WORLD.find(r=>r.code===a.code),a.value)),0);}
const node=(tag,text,attrs={})=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e;};
const btn=(text,on)=>{const e=node('button',text,{type:'button'});e.onclick=on;return e};
const link=(text,href,external=false)=>node('a',text,{href,...(external?{target:'_blank',rel:'noopener noreferrer'}:{})});
export function atlasPathway(){
 const root=node('section',null,{class:'pathway-panel','aria-label':'World capital pathway'}),title=node('h3','World atlas · capitals'),body=node('div',null,{class:'pathway-body'});root.append(title,body);
 let session=readAtlasState(localStorage),revealed=false,storageOK=true;
 function save(){try{localStorage.setItem(key,JSON.stringify(session))}catch{storageOK=false}}
 function show(){body.replaceChildren();if(!session){landing();return}const index=session.answers.length,n=session.order.length;
 if(index===n){const score=atlasScore(session),heading=node('h4',session.mode==='challenge'?'Independent typed result':'Self-marked practice result');body.append(heading,node('p',score+'/'+n+' first-attempt correct. '+(session.mode==='challenge'?'Local and unproctored, not verified mastery. Re-test after at least a day.':'Self-report, not assessment. Use scheduled Recall next.'),{role:'status'}));const mistakes=session.answers.filter(a=>session.mode==='practice'?!a.correct:!atlasCorrect(WORLD.find(x=>x.code===a.code),a.value));if(mistakes.length){const d=node('details'),s=node('summary','Review '+mistakes.length+' missed items');d.append(s);for(const a of mistakes){const r=WORLD.find(x=>x.code===a.code);d.append(node('p',r.name+' → '+atlasAnswer(r)+(session.mode==='challenge'?' (Your answer: '+(a.value||'Skipped')+')':'')));}body.append(d)}body.append(link('Schedule capital reviews in Recall','?view=recall&deck=universal%3Aatlas-capitals-v1'),btn('Return to atlas',()=>{session=null;save();show()}));return;}
 const r=WORLD.find(x=>x.code===session.order[index]),progress=node('p',(session.mode==='challenge'?'Independent test':'Recall practice')+' · '+session.region+' · '+(index+1)+' / '+n,{class:'pathway-progress','aria-live':'polite'});body.append(progress,node('h4',atlasQuestion(r),{class:'pathway-question'}));
 function advance(a){session.answers.push({code:r.code,...a});revealed=false;save();show();}
 if(session.mode==='practice'){
   if(!revealed){body.append(node('p','Say the answer before showing it.'),btn('Show answer',()=>{revealed=true;show()}));}
   else{const answer=node('div',null,{class:'pathway-answer','aria-live':'polite'});answer.append(node('strong',r.capital),node('p',r.name));if(r.note)answer.append(node('p',r.note));body.append(answer,node('div','Compare your first answer. If wrong, say the correct answer once.',{class:'pathway-hint'}));const row=node('div',null,{class:'pathway-actions'});row.append(btn('Forgot',()=>advance({correct:false})),btn('Remembered',()=>advance({correct:true})));body.append(row);}
 }else{
   const form=node('form'),label=node('label','Type your answer',{for:'atlas-answer'}),input=node('input',null,{id:'atlas-answer',required:'',maxlength:'120',type:'text',autocomplete:'off',autocapitalize:'off',spellcheck:'false'}),submit=node('button','Submit',{type:'submit'}),skip=btn('Pass',()=>advance({value:''}));form.append(label,input,submit,skip);form.addEventListener('submit',e=>{e.preventDefault();const v=input.value.trim();if(v)advance({value:v})});body.append(node('p','No hints or scoring until the complete set is submitted.'),form);
 }
 if(!storageOK)body.append(node('p','Local save failed; this session will not survive reload.',{role:'alert'}));
 body.append(btn('Pause / leave session',()=>{save();body.replaceChildren(node('p','Session saved locally.'),btn('Resume session',show),btn('Discard session',()=>{session=null;save();show()}))}));
 }
 function start(mode,region){session={mode,region,order:shuffled(atlasPool(region)).map(r=>r.code),answers:[]};revealed=false;save();show();}
 function landing(){body.append(node('p','195 entries · 193 UN members + two observers. Roles, aliases and disputed claims are documented in the frozen 2025/26 review roster.'));const select=node('select',null,{id:'atlas-region'});for(const r of [...atlasRegions,'All regions'])select.append(node('option',r+' ('+atlasPool(r).length+')',{value:r}));select.value='Europe';body.append(node('label','Choose a set',{for:'atlas-region'}),select);
 const actions=node('div',null,{class:'pathway-actions'});actions.append(btn('Recall practice',()=>start('practice',select.value)),btn('Independent typed test',()=>start('challenge',select.value)));body.append(actions,node('p','Start with one region. Learn unfamiliar pairs, recall aloud, then revisit in Recall. Mix regions and take a fresh whole-set typed test after a delay.'));
 const ref=node('details'),summary=node('summary','Open regional reference');ref.append(summary);function renderRef(){ref.querySelector('.atlas-reference')?.remove();const list=node('div',null,{class:'atlas-reference'});for(const r of [...atlasPool(select.value)].sort((a,b)=>a.name.localeCompare(b.name))){const item=node('div',null,{class:'atlas-row'});item.append(node('span',r.name),node('strong',r.capital));if(r.note){const details=node('details');details.append(node('summary','Capital role / source'),node('p',r.note),...(r.source?[link('Source',r.source,true)]:[]));item.append(details)}list.append(item)}ref.append(list)}
 select.addEventListener('change',()=>{if(ref.open)renderRef()});ref.addEventListener('toggle',()=>{if(ref.open)renderRef()});body.append(ref,link('Scheduled capital review','?view=recall&deck=universal%3Aatlas-capitals-v1'),node('p','This text-only capital practice does not certify map or flag mastery. For other geography practice, return to the main Minigames hub.'),link('Main menu','../index.html'));
 const sources=node('details');sources.append(node('summary','Data and source scope'),link('UN Member States','https://www.un.org/en/about-us/member-states',true),link('UN observer states','https://www.un.org/en/about-us/non-member-states',true),link('UN World Urbanization Prospects 2025 · File 20','https://population.un.org/wup/downloads?tab=Cities',true),link('Detailed source audit and attribution','games/WORLD-EXPLORER-DATA.md'));body.append(sources)}
 show();return root;
}
