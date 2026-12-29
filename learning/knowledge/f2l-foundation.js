// Original coordinate-based sticker model, two constructed F2L examples.
// No general solver or performance measurement; only fixed, legal face-turn examples.
export const F2L_KEY='uc.learning.public.f2l.foundation.v1';
export const center={R:[1,0,0],L:[-1,0,0],U:[0,1,0],D:[0,-1,0],F:[0,0,1],B:[0,0,-1]};
const corner=[1,-1,1],edge=[1,0,1],same=(a,b)=>a.every((v,i)=>v===b[i]);
export const solved=()=>Object.entries(center).flatMap(([color,n])=>Array.from({length:9},(_,i)=>{
 const a=i%3-1,b=Math.floor(i/3)-1;
 const p=n[0]?[n[0],a,b]:n[1]?[a,n[1],b]:[a,b,n[2]];
 return {color,n:[...n],p,home:[...p],homeN:[...n]};
}));
const positiveR=([x,y,z])=>[x,z,-y],positiveU=([x,y,z])=>[-z,y,x];
export function turn(state,token){
 if(!/^[RU](?:'|2)?$/.test(token))throw new Error('Unsupported face move');
 const axis=token[0]==='R'?0:1,rot=axis===0?positiveR:positiveU,count=token.endsWith('2')?2:token.endsWith("'")?3:1;
 return state.map(s=>{let p=[...s.p],n=[...s.n];if(p[axis]===1)for(let i=0;i<count;i++){p=rot(p);n=rot(n);}return {...s,p,n};});
}
export const apply=(state,tokens)=>tokens.reduce(turn,state);
export const home=(s)=>same(s.p,s.home)&&same(s.n,s.homeN);
export const target=(s)=>same(s.home,corner)?'C':same(s.home,edge)?'E':'';
export const crossOk=state=>state.filter(s=>s.home[1]===-1&&s.home.filter(Boolean).length===2).every(home);
export const othersOk=state=>state.filter(s=>s.home[1]<=0&&s.home[0]!==0&&s.home[2]!==0&&!target(s)).every(home);
export const targetOk=state=>state.filter(s=>target(s)).every(home);
export const piecePos=(state,which)=>state.find(s=>target(s)===which)?.p;
export function isPaired(state){
 const c=piecePos(state,'C'),e=piecePos(state,'E');if(!c||!e||c[1]!==1||e[1]!==1||c.reduce((sum,v,i)=>sum+Math.abs(v-e[i]),0)!==1)return false;
 return ['F','R'].every(color=>same(state.find(s=>target(s)==='C'&&s.color===color).n,state.find(s=>target(s)==='E'&&s.color===color).n));
}
export function locationName(p){return [p[1]===1?'U':p[1]===-1?'D':'',p[2]===1?'F':p[2]===-1?'B':'',p[0]===1?'R':p[0]===-1?'L':''].join('');}
const faces={
 U:(r,c)=>[c-1,1,r-1],F:(r,c)=>[c-1,1-r,1],R:(r,c)=>[1,1-r,1-c],
 D:(r,c)=>[c-1,-1,1-r],L:(r,c)=>[-1,1-r,c-1],B:(r,c)=>[1-c,1-r,-1]
};
export function facelets(state,face){return Array.from({length:9},(_,i)=>{const p=faces[face](Math.floor(i/3),i%3);return state.find(s=>same(s.p,p)&&same(s.n,center[face]));});}
export const cases={
 paired:{name:'A · pair already connected',setup:['R','U',"R'"],steps:['R',"U'","R'"],notes:['Locate the D/F/R corner and F/R edge in the upper layer. Their common F and R stickers already face in matching directions. The pair is away from its destination.','Open the right-hand slot without moving the target pair, which is on the other side. The cross and another slot may be temporarily disturbed.','Move the connected pair across the top into UFR / UR. This aligns it with the open front-right slot.','Close the right face. The pair lands in DFR / FR; the cross and other three slots are restored.']},
 separate:{name:'B · pieces separated',setup:['R',"U'","R'"],steps:['R','U',"R'"],notes:['The same target corner and edge are separated in U. Do not select an arbitrary adjacent edge: match the two non-D sticker labels F and R.','Move the right face. The corner moves around to UBR beside the edge; inspect the matching F and R sticker directions now. The two pieces are joined on top.','Move the joined pair around the upper layer into UFR / UR, in the alignment for the open slot.','Close the right face; the correct corner and edge return to the front-right slot and every other slot and cross piece is restored.']}
};
export function caseState(name,step=0){const c=cases[name];if(!c||!Number.isInteger(step)||step<0||step>c.steps.length)throw new Error('Invalid example');return apply(apply(solved(),c.setup),c.steps.slice(0,step));}
export const drillModes={'pair':'One unsolved pair · new cases','flow':'Full F2L · four pairs'};
const completed=['clean','search','pairing','handling'];
const labels={clean:'Clean, no long stall',search:'Finished · searching pause',pairing:'Finished · pairing pause',handling:'Finished · regrip / lockup',broken:'Cross / previous slot not restored',incomplete:'Wrong pair / unfinished'};
export function logSummary(attempts){const times=attempts.filter(a=>completed.includes(a.outcome)&&a.seconds!==null).map(a=>a.seconds).sort((a,b)=>a-b);const n=times.length;const counts={};for(const a of attempts)counts[a.outcome]=(counts[a.outcome]||0)+1;return {completed:attempts.filter(a=>completed.includes(a.outcome)).length,clean:counts.clean||0,median:n?(n%2?times[(n-1)/2]:(times[n/2-1]+times[n/2])/2):null,timed:n,counts};}
const validAttempt=a=>a&&typeof a.outcome==='string'&&Object.hasOwn(labels,a.outcome)&&(a.seconds===null||(typeof a.seconds==='number'&&Number.isFinite(a.seconds)&&a.seconds>0&&a.seconds<=3600&&completed.includes(a.outcome)));
export function normalizeLog(raw){let x;try{x=typeof raw==='string'?JSON.parse(raw):raw;}catch{return [];}if(!Array.isArray(x))return [];return x.filter(r=>r&&typeof r.mode==='string'&&Object.hasOwn(drillModes,r.mode)&&Number.isFinite(r.at)&&r.at>=0&&Array.isArray(r.attempts)&&r.attempts.length===5&&r.attempts.every(validAttempt)).map(r=>({mode:r.mode,at:r.at,attempts:r.attempts.map(a=>({outcome:a.outcome,seconds:a.seconds}))})).slice(-80);}
const corrections={search:'Locate both target pieces before turning. Practise naming the three corner colours, then its two-colour edge, without twisting the cube.',pairing:'Slow down: if two pieces are separated, use a free slot to bring them together and then align. Return to the model B, then use a different physical case.',handling:'Use controlled turns and avoid forcing the cube. Reorient only when needed; try slower turns without pauses.',broken:'Before starting identify each completed slot. Temporarily moving a piece is fine; check the bottom cross AND previous pairs after finishing. Undo the last uncertain sequence or solve again.',incomplete:'Verify the matching edge by its two non-bottom colours and use the correct destination slot before touching the puzzle.'};
export function buildLog(mode,attempts,at=Date.now()){if(!Object.hasOwn(drillModes,mode)||!Array.isArray(attempts)||attempts.length!==5||!attempts.every(validAttempt)||!Number.isFinite(at)||at<0)return null;return {mode,at,attempts:attempts.map(a=>({...a}))};}
export function renderF2L({el,paragraph,section,replace}){
 const options=pairs=>pairs.map(([value,text])=>el('option',{value,text}));const choose=el('select',{id:'f2l-case','aria-label':'Choose F2L example'},options(Object.entries(cases).map(([v,c])=>[v,c.name])));
 const model=el('div',{class:'f2l-model'}),setupText=el('p',{class:'drill-instruction'}),explanation=el('p',{class:'drill-note',role:'status'}),stateStatus=el('p',{class:'drill-note'}),mark=el('button',{type:'button',text:'Reveal target pieces','aria-pressed':'false'}),previous=el('button',{type:'button',text:'‹ Back one turn'}),next=el('button',{type:'button',text:'Show next turn ›'}),reset=el('button',{type:'button',text:'Reset example'});
 let step=0,revealed=false;
 const update=()=>{const c=cases[choose.value],state=caseState(choose.value,step);setupText.textContent='From a solved cube, hold one fixed orientation and turn '+c.setup.join(' ')+'. Then inspect the physical pieces before revealing the example.';
  const allFaces=['U','L','F','R','B','D'];replace(model,...allFaces.map(f=>el('div',{class:'f2l-face f2l-face-'+f},[el('span',{class:'f2l-face-title',text:f+' face'}),el('div',{class:'f2l-face-grid'},facelets(state,f).map((s,i)=>el('span',{class:'f2l-sticker sticker-'+s.color+(revealed&&target(s)?' f2l-target':''),text:s.color+(revealed&&target(s)?'·'+target(s):''),'aria-label':f+' face position '+(i+1)+', sticker '+s.color+(revealed&&target(s)?' target '+target(s):'')})))])));
  mark.setAttribute('aria-pressed',String(revealed));mark.textContent=revealed?'Hide target markers':'Reveal target pieces';
  explanation.textContent=revealed?('Step '+step+'/3'+(step?' · applied '+c.steps[step-1]:'')+'. '+c.notes[step]):'Locate the D/F/R corner and F/R edge on your own cube first. Are they joined in the right orientation, or separated? Reveal to compare.';
  stateStatus.textContent=revealed?('Corner: '+locationName(piecePos(state,'C'))+' · Edge: '+locationName(piecePos(state,'E'))+' · '+(targetOk(state)?'Target slot solved':isPaired(state)?'Joined on U':'Not joined on U')+' · Cross '+(crossOk(state)?'correct':'temporarily open')+' · Other slots '+(othersOk(state)?'correct':'temporarily open')+'.'):'';
  previous.disabled=step===0;next.disabled=step===3;next.textContent=step===3?'Example complete':'Show turn '+(revealed?c.steps[step]:'›');
 };
 choose.onchange=()=>{step=0;revealed=false;update();};mark.onclick=()=>{revealed=!revealed;update();};previous.onclick=()=>{if(step>0)step--;revealed=true;update();};next.onclick=()=>{if(step<3)step++;revealed=true;update();};reset.onclick=()=>{step=0;revealed=false;update();};update();

 const mode=el('select',{id:'f2l-drill','aria-label':'Choose physical F2L drill'},options(Object.entries(drillModes))),rows=el('div',{class:'f2l-log'}),instructions=el('p',{class:'drill-instruction'}),history=el('div',{class:'f2l-history'}),status=el('p',{id:'f2l-result',role:'status',class:'drill-note'}),save=el('button',{id:'f2l-save',type:'button',text:'Save physical practice set'});
 const data=()=>{try{return normalizeLog(localStorage.getItem(F2L_KEY));}catch{return [];}};const old=data().at(-1);if(old)mode.value=old.mode;let fields=[];
 const logUI=()=>{instructions.textContent=mode.value==='pair'?'From five fresh unsolved-pair situations after a correct bottom cross, locate both pieces and insert one pair. Re-check the cross and previous slots after each. Do not count the two displayed examples.':'From five fresh full solves, time only the interval from finished cross to all four pairs correct. Turn smoothly enough to spot the next pair; do not time the cross, OLL or PLL.';fields=[];
  replace(rows,...Array.from({length:5},(_,i)=>{const outcome=el('select',{id:'f2l-attempt-'+(i+1),'aria-label':'Attempt '+(i+1)+' outcome'},options([['','Not recorded'],...Object.entries(labels)])),seconds=el('input',{id:'f2l-seconds-'+(i+1),type:'number',min:'0.01',max:'3600',step:'0.01',inputmode:'decimal',placeholder:'Seconds (opt.)','aria-label':'Attempt '+(i+1)+' seconds optional'});outcome.onchange=()=>{const allow=completed.includes(outcome.value);seconds.disabled=!allow;if(!allow)seconds.value='';};seconds.disabled=true;fields.push({outcome,seconds});return el('div',{class:'f2l-attempt-row'},[el('span',{text:'Try '+(i+1)}),outcome,seconds]);}));
  const previous=data().filter(r=>r.mode===mode.value).slice(-3).reverse();replace(history,...(previous.length?previous.map(r=>{const a=logSummary(r.attempts);return paragraph(new Date(r.at).toLocaleString()+' · '+a.completed+'/5 completed; '+a.clean+' without a long stall'+(a.median!==null?' · median '+a.median.toFixed(2)+' s ('+a.timed+' manually timed completions)':'')+'. Self-recorded.','drill-note');}):[paragraph('No saved physical sets for this drill.','drill-note')]));
  status.textContent='';
 };mode.onchange=logUI;save.onclick=()=>{const attempts=fields.map(f=>({outcome:f.outcome.value,seconds:f.seconds.value===''?null:Number(f.seconds.value)})),record=buildLog(mode.value,attempts);if(!record){status.textContent='Mark every attempt, and enter a positive number of seconds only for completed attempts (optional).';return;}try{localStorage.setItem(F2L_KEY,JSON.stringify(normalizeLog([...data(),record])));}catch{status.textContent='Device storage unavailable; nothing saved.';return;}const a=logSummary(attempts),main=Object.entries(a.counts).filter(([k])=>k!=='clean').sort((x,y)=>y[1]-x[1])[0];logUI();status.textContent='Saved locally: '+a.completed+'/5 finished, '+a.clean+' without a long stall.'+(a.median!==null?' Median '+a.median.toFixed(2)+' s from '+a.timed+' completed timed attempts.':'')+' '+(main?corrections[main[0]]:'Next, try new cases tomorrow at a smooth pace.');};logUI();
 return section('Foundation practice · fix slow F2L',[
 paragraph('Already able to solve? Work on recognition and controlled pairing before rushing into a giant algorithm list. Use the same ordinary cube. These two examples deliberately isolate one front-right slot; real F2L has many more cases.','section-note'),
 paragraph('Hold your own cross colour down. The letters D, F and R mean the current bottom, front and right centre colours, not a prescribed colour scheme. The target corner has those three colours; the edge has just F and R. Both belong in the front-right lower-two-layer slot. U is your top centre. The letters on the model are sticker colours in their solved home faces; C and E mark the target cubies after reveal.','section-note'),
 el('div',{class:'f2l-refs'},[el('a',{href:'https://jperm.net/3x3/cfop/f2l',target:'_blank',rel:'noopener noreferrer',text:'J Perm · free intuitive F2L and refinement'},),el('a',{href:'https://www.worldcubeassociation.org/regulations/guidelines/',target:'_blank',rel:'noopener noreferrer',text:'WCA · standard move notation (Article 12)'})]),
 paragraph("R = clockwise looking directly at the right face; U = clockwise looking directly at the top. An apostrophe reverses the turn. Keep the whole cube orientation fixed throughout the model. The six face grids are each viewed straight on; on U, the bottom edge faces F.",'drill-note'),
 choose,setupText,model,el('div',{class:'f2l-controls'},[mark,previous,next,reset]),explanation,stateStatus,
 paragraph('Do not learn these as universal algorithms. They are small legal cases constructed from a solved cube to demonstrate isolation, temporary opening of a slot, pairing and restoration. For fresh cases, use the linked tutorial to reason about how your particular two pieces can meet without losing earlier solved pairs.','section-note'),
 el('h4',{text:'Real practice · with your cube'}),paragraph('Choose a short set. Keep recognition separate from faster turning. A long pause means roughly one second or more of stopped turning; use the same definition across your own comparisons. If an attempt finishes but stalls, mark its dominant bottleneck; if incomplete or the cross/earlier pair remains broken, mark failure regardless of time.','section-note'),
 mode,instructions,paragraph('Optional seconds: time the physical work with a real timer or video. For one-pair drill, start before searching and stop once the inserted slot and previously solved pieces are correct. New random-state scrambles or partner-generated starts should differ, not be repetitions of the model.','drill-note'),rows,save,status,history,
 paragraph('Review several fresh sets over days. Compare the same drill only, keep failed attempts, and change one thing. No browser clicks or self-timed input verify physical speed or grant achievements. Complete saved sets persist locally; unfinished entries do not. Stop if your hand or wrist hurts; never force turns.','section-note')
 ]);
}
