// Original beginner Filipino mini-unit. Linked authentic speech only; no recordings copied.
export const filipinoRecall=[
 ['Ask one friend how they are.','Kumusta ka? (You may also encounter the informal spelling Kamusta.)'],
 ['Greet a teacher respectfully and ask how they are.','Kumusta po kayo?'],
 ['Tell a new classmate your name is Lira.','Ako si Lira. (Literally: I [personal name marker] Lira.)'],
 ['Ask a friend what their name is.','Ano ang pangalan mo?'],
 ['Ask an unfamiliar adult their name respectfully.','Ano po ang pangalan ninyo? (Ano po ang pangalan n’yo? is a common shortened form.)'],
 ['Reply that you are fine, then thank your friend.','Mabuti naman, salamat. (Okay lang is another natural reply if you are just okay.)'],
 ['Thank a teacher respectfully.','Salamat po.'],
 ['Tell a teacher that you did not understand.','Hindi ko po naintindihan.'],
 ['Ask a speaker politely to repeat what they said.','Puwede po bang ulitin? (Pakiulit po is another short request.)'],
 ['Why might you say kayo to one person instead of ka?','Kayo is plural “you” and can also respectfully address one person; po is a separate politeness marker.']
];
export const filipinoCards=filipinoRecall.map(([front,back],i)=>({id:'lang.fil.intro.v1.'+(i+1),front,back,links:{guide:'planned.language.filipino'},tags:['Filipino','First meeting and repair']}));
export const filipinoScenarios=[
 {cue:'At school, a new classmate approaches you. Your role name is Maya. They ask how you are first. You are fine but miss their name. Greet, respond, introduce yourself, ask their name and request repetition.',model:'Kumusta ka? Mabuti naman, salamat. Ako si Maya. Ano ang pangalan mo? Puwede bang ulitin? (Or Pakiulit.)',rubric:'Peer register; condition response, name introduction, name question and repair. Keep the reply informal unless the context calls for more respect.'},
 {cue:'You meet an unfamiliar adult at a family gathering. Your role name is Dani. They greet you warmly but speak too quickly. Greet and ask how they are respectfully, introduce yourself, ask their name politely, explain you did not understand and request repetition.',model:'Kumusta po kayo? Ako po si Dani. Ano po ang pangalan ninyo? Hindi ko po naintindihan. Puwede po bang ulitin?',rubric:'Respectful po + kayo/ninyo; name introduction and request for clarification. Natural pauses and fewer repetitions of po may be appropriate.'},
 {cue:'A friend introduces a new peer. Your role name is Sam. Ask the peer their name, say your name, ask how they are, then say that you are just okay and thank them when they ask back.',model:'Ano ang pangalan mo? Ako si Sam. Kumusta ka? Okay lang, salamat.',rubric:'Informal mo/ka, correct use of si before your name, appropriate turn-taking, condition response and thanks.'},
 {cue:'You meet a teacher on your first day at a new school. Your role name is Tala. You understand their greeting but not their name. Ask their name respectfully, request repetition, introduce yourself and thank them.',model:'Kumusta po kayo? Ano po ang pangalan ninyo? Puwede po bang ulitin? Ako po si Tala. Salamat po.',rubric:'Respectful address throughout, real repair rather than pretending to understand, introduction and thanks.'}
];
export const FIL_SCENARIO_KEY='uc.learning.public.fil.scenario.v1';
export function getScenarioIndex(storage){try{const raw=storage.getItem(FIL_SCENARIO_KEY);if(raw===null)return null;const n=JSON.parse(raw);return Number.isInteger(n)&&n>=0&&n<filipinoScenarios.length?n:null;}catch{return null;}}
export function nextScenarioIndex(current,random=Math.random){const options=filipinoScenarios.map((_,i)=>i).filter(i=>i!==current);return options[Math.min(options.length-1,Math.max(0,Math.floor(random()*options.length)))];}
export function filipinoTransfer(node){
 const box=node('div',null,{class:'fil-transfer'});
 const draw=node('button','Draw a different scenario',{type:'button'});
 const cue=node('p','',{class:'fil-cue','aria-live':'polite'});
 const d=node('details',null,{class:'pathway-check'}),summary=node('summary','Compare only after producing your own answer'),model=node('p',''),rubric=node('p','');d.append(summary,model,rubric);
 const save=node('p','',{class:'fil-scenario-state','aria-live':'polite'});
 let current=null;try{current=getScenarioIndex(localStorage)}catch{}
 const update=(i,existing=false)=>{current=i;d.open=false;const s=filipinoScenarios[i];cue.textContent=s.cue;model.textContent='Possible response: '+s.model;rubric.textContent='Check your own response: '+s.rubric;try{localStorage.setItem(FIL_SCENARIO_KEY,JSON.stringify(current));save.textContent=existing?'Resumed your previous scenario.':'Scenario saved on this device. No response or score stored.'}catch{save.textContent='This scenario cannot be saved on this device.'}};
 draw.onclick=()=>update(nextScenarioIndex(current));
 if(current===null)update(nextScenarioIndex(null));else update(current,true);
 box.append(cue,draw,d,save);return box;
}
