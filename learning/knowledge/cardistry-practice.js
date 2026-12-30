// Foundation Year cardistry practice: device-local observation, not verified skill.
// New storage namespace, no account, progress, Recall or achievement writes.
export const CARDISTRY_KEY='uc.learning.public.cardistry.foundation.v1';
export const WAIT_MS=24*60*60*1000;
export const moves={
 charlier:{name:'Charlier cut',hand:'Working hand',video:'https://www.youtube.com/watch?v=YdBdW0OlLpQ',title:'School of Cardistry · Charlier cut',
  stages:['Start with a squared face-down packet above a soft surface. Let the thumb and opposing fingers hold the long sides; keep a little space beneath the cards. The index and little finger initially support the short edges.','Release only the lower packet into the palm. Keep the top packet supported between thumb and fingers. Slide the index finger below the lower packet rather than reaching around the top.','Gently raise the free long edge of the lower packet with the index finger. When it clears the supported packet, allow the upper packet to settle into the palm.','Relax and lower the raised packet on top, then square in the same hand. All cards must remain in this hand throughout.'],
  feedback:{drop:'Use fewer cards and pause just before the release. Don’t clamp the whole deck or speed through the catch.',stuck:'Check that the lower packet really separates before the index finger lifts its free edge; smaller packets give clearance.',assist:'Freeze at the crossing. Rehearse how the working hand supports both packets without the other hand.',mess:'Pause before the close; let the lower packet settle fully before squaring with the same hand.'}},
 swing:{name:'Swing cut',hand:'Receiving hand',video:'https://www.youtube.com/watch?v=Rn5lmEQej_k',title:'School of Cardistry · Swing & swivel cuts',
  stages:['Hold a squared face-down packet from above, thumb at the inner short edge and middle fingers at the outer edge. Keep the other hand open to receive.', 'Use the holding hand’s index finger to separate and pivot the top packet out toward the waiting palm. Maintain support of the lower packet.', 'Receive the swung packet in the open hand. Release it only once that hand supports its long edges and its underside.', 'Place the remaining original lower packet on top of the received packet and square the deck. Both hands are allowed; no table rest or extra recovery grip.'],
  feedback:{drop:'Use a small packet and move the receiving palm directly underneath before releasing.',stuck:'Separate a thinner top packet. Use a gentle index-finger pivot; don’t force the packets past each other.',assist:'Slow down the transfer and identify which hand supports each packet before releasing. Avoid any extra recovery or table rest.',mess:'Bring the two packets into alignment before settling the final packet onto the received one.'}}
};
export const outcomeLabels={clean:'Clean cut',drop:'Dropped card(s)',stuck:'Packet jam / stall',assist:'Extra recovery / assist',mess:'Untidy finish / incorrect order'};
const hands=['left','right'], sizes=[12,24,52], phases=['guided','retention'];
export function validConfig(config){if(!config||typeof config!=='object')return false;const {move,hand,size}=config;return typeof move==='string'&&Object.hasOwn(moves,move)&&hands.includes(hand)&&sizes.includes(size);}
export function countOutcomes(outcomes){let clean=0,longest=0,streak=0;const issues={};for(const o of outcomes){if(o==='clean'){clean++;longest=Math.max(longest,++streak);}else{streak=0;issues[o]=(issues[o]||0)+1;}}return {clean,longest,issues};}
export function normalize(raw){let list;try{list=typeof raw==='string'?JSON.parse(raw):raw;}catch{return [];}if(!Array.isArray(list))return [];return list.filter(r=>r&&validConfig(r)&&phases.includes(r.phase)&&Number.isFinite(r.at)&&r.at>=0&&Array.isArray(r.outcomes)&&r.outcomes.length===(r.phase==='guided'?5:3)&&r.outcomes.every(o=>typeof o==='string'&&Object.hasOwn(outcomeLabels,o))).map(r=>({move:r.move,hand:r.hand,size:r.size,phase:r.phase,at:r.at,outcomes:[...r.outcomes]})).slice(-120);}
const same=(r,c)=>r.move===c.move&&r.hand===c.hand&&r.size===c.size;
export function lastFor(records,config,phase){return records.filter(r=>same(r,config)&&(!phase||r.phase===phase)).sort((a,b)=>a.at-b.at).at(-1)||null;}
export function retentionState(records,config,now=Date.now()){const guided=lastFor(records,config,'guided'),retention=lastFor(records,config,'retention');if(!guided)return {ready:false,reason:'First log a guided set of five attempts using this exact move, hand and card count.'};if(retention&&retention.at>=guided.at)return {ready:false,reason:'A delayed check was already logged for this guided set. Log another guided set before testing again.'};if(now<guided.at+WAIT_MS)return {ready:false,due:guided.at+WAIT_MS,reason:'Wait at least 24 hours after your last guided set; avoid practising or viewing the demonstration before this check.'};return {ready:true,reason:'Ready for three unaided attempts, before reviewing instructions. Self-observed only.'};}
export function buildRecord(records,config,phase,outcomes,now=Date.now()){
 if(!validConfig(config)||!phases.includes(phase)||!Number.isFinite(now)||now<0)return {error:'Choose a valid practice setting.'};
 if(!Array.isArray(outcomes)||outcomes.length!==(phase==='guided'?5:3)||!outcomes.every(o=>typeof o==='string'&&Object.hasOwn(outcomeLabels,o)))return {error:'Mark every attempted repetition; if you need to stop, leave the set unsaved.'};
 if(phase==='retention'&&!retentionState(records,config,now).ready)return {error:'The delayed check is not yet available for this setting.'};
 return {record:{move:config.move,hand:config.hand,size:config.size,phase,at:now,outcomes:[...outcomes]},summary:countOutcomes(outcomes)};
}

export function renderCardistryPractice({el,paragraph,section,replace}){
 const initial=()=>{try{return normalize(localStorage.getItem(CARDISTRY_KEY));}catch{return []}};
 let records=initial();const last=records.at(-1),options=(pairs)=>pairs.map(([value,text])=>el('option',{value,text}));
 const move=el('select',{id:'cardistry-move'},options(Object.entries(moves).map(([v,m])=>[v,m.name])));
 const hand=el('select',{id:'cardistry-hand'},options(hands.map(v=>[v,v[0].toUpperCase()+v.slice(1)])));
 const size=el('select',{id:'cardistry-size'},options([[12,'12 cards · beginner'],[24,'24 cards · progression'],[52,'52 cards · full deck']]));
 if(last){move.value=last.move;hand.value=last.hand;size.value=String(last.size);}
 const handLabel=el('span',{id:'cardistry-hand-label',text:'Working hand'}),label=(id,title,control)=>el('label',{class:'cardistry-field',for:id},[title,control]);
 const phase=el('select',{id:'cardistry-phase'},options([['guided','Guided practice · 5 attempts'],['retention','Delayed check · 3 attempts']]));
 const guidance=el('div',{class:'cardistry-guidance'}),attempts=el('div',{class:'cardistry-attempts'}),due=el('p',{class:'drill-note',role:'status'}),history=el('div',{class:'cardistry-history'}),summary=el('p',{class:'drill-note',role:'status',id:'cardistry-result'}),save=el('button',{type:'button',text:'Save this practice set',id:'cardistry-save'});
 const config=()=>({move:move.value,hand:hand.value,size:Number(size.value)});
 let checks=[];
 const explain=()=>{const c=config(),m=moves[c.move],r=retentionState(records,c);handLabel.textContent=m.hand;due.textContent=r.reason+(r.due?' Earliest check: '+new Date(r.due).toLocaleString()+'.':'');phase.querySelector('[value=retention]').disabled=!r.ready;if(!r.ready)phase.value='guided';
  if(phase.value==='guided'){
   const packet=(className,text)=>el('span',{class:'cardistry-packet '+className,text});
   const diagram=el('div',{class:'cardistry-order','aria-label':'Packet order: original top A over B becomes B over A after a complete cut.'},[el('div',{},[packet('packet-a','A · top'),packet('packet-b','B · bottom')]),el('span',{class:'cardistry-arrow',text:'→'}),el('div',{},[packet('packet-b','B · now top'),packet('packet-a','A · now bottom')])]);
   replace(guidance,paragraph('Watch the practitioner demonstration once if unfamiliar, then try these steps slowly. The diagram checks packet order, not finger positions. Reverse the hand positions if you use the other hand.','section-note'),
     el('div',{class:'cardistry-refs'},[el('a',{href:'https://www.youtube.com/watch?v=e8PAMLgLcfY',target:'_blank',rel:'noopener noreferrer',text:'Basic grips · School of Cardistry'}),el('a',{href:m.video,target:'_blank',rel:'noopener noreferrer',text:m.title})]),
     el('ol',{class:'recipe-steps'},m.stages.map(t=>el('li',{text:t}))),diagram,
     paragraph('Before the first run, deliberately identify the original top card of each half (A and B) or use a known order. A correct complete cut changes the packet order; it does not weave or reverse the cards.','drill-instruction'));
  }else replace(guidance,paragraph('Put the instructions away. Try three continuous cuts of the selected type before checking the tutorial again. Do not warm up or change card count/hand. If you did practise beforehand, use guided practice instead.','drill-instruction'));
  const n=phase.value==='guided'?5:3;checks=[];let rows=[];for(let i=0;i<n;i++){const sel=el('select',{id:'cardistry-attempt-'+(i+1)},options([['','Not recorded'],...Object.entries(outcomeLabels)]));checks.push(sel);rows.push(label(sel.id,'Attempt '+(i+1),sel));}replace(attempts,...rows);summary.textContent='';
  const prior=records.filter(x=>same(x,c)).slice(-3).reverse();
  if(!prior.length)replace(history,paragraph('No saved sets for this exact move, hand and card count.','drill-note'));
  else replace(history,el('h4',{text:'Recent sets for this setting'}),...prior.map(p=>{const x=countOutcomes(p.outcomes);return paragraph(new Date(p.at).toLocaleString()+' · '+(p.phase==='guided'?'Guided':'Delayed')+' · '+x.clean+'/'+p.outcomes.length+' clean, '+x.longest+' longest consecutive. Self-recorded.','drill-note')}));
 };
 for(const selector of [move,hand,size])selector.addEventListener('change',()=>{phase.value='guided';explain()});
 phase.addEventListener('change',explain);
 save.addEventListener('click',()=>{records=initial();const c=config(),result=buildRecord(records,c,phase.value,checks.map(x=>x.value));
  if(result.error){summary.textContent=result.error;return;}
  const next=normalize([...records,result.record]);try{localStorage.setItem(CARDISTRY_KEY,JSON.stringify(next));}catch{summary.textContent='Device storage is unavailable; this set was not saved.';return;}
  records=next;const {clean,longest,issues}=result.summary;let message='Saved locally: '+clean+'/'+result.record.outcomes.length+' clean; longest run '+longest+'. ';
  const common=Object.entries(issues).sort((a,b)=>b[1]-a[1])[0];if(common)message+='Next correction: '+moves[c.move].feedback[common[0]];else if(result.record.phase==='guided')message+='After a full day away from practice, try the same setting without guidance.';else message+='A clean delayed set is encouraging; on another day try a larger packet if comfortable (or the other hand), not a claim of mastery.';
  phase.value='guided';explain();summary.textContent=message;
 });
 explain();
 return section('Foundation practice · first two cuts',[paragraph('Use the ordinary deck you already own; a new deck is unnecessary. Practise for roughly five minutes while fresh, then stop or switch tasks. This is a practical lesson and a local self-check, not an achievement.','section-note'),
  paragraph('Set down unused cards. Start with 12 if reach is awkward, then 24 and only then 52 if comfortable. Use clean hands and a soft surface. Stop with pain, numbness or fatigue.','section-note'),
  el('div',{class:'cardistry-settings'},[label('cardistry-move','Move',move),label('cardistry-hand',handLabel,hand),label('cardistry-size','Cards in use',size),label('cardistry-phase','Mode',phase)]),due,guidance,
  paragraph('Mark a clean cut only when all chosen cards stay supported, the two packet groups swap order, there is no unintended recovery, and the deck finishes squared. Charlier must stay one-handed; Swing uses both hands. Check the original packet markers; count cards after any drop.','drill-note'),
  attempts,save,summary,history,
  paragraph('Aim for four clean out of five during guided practice, then three clean delayed repetitions. These are suggested learning checkpoints, not official catalogue requirements. A delayed result cannot prove it was unaided, and device clock changes can alter the wait.','section-note'),
  paragraph('Move, hand and card-count results are kept separate. Only complete logged sets are saved, not an unfinished draft; reading position still follows your usual Library resume.','drill-note')]);
}
