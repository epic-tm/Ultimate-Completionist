'use strict';
// Adapt only the review document after the real renderer initializes. No account
// feature or source URL navigation is introduced.
const ucReviewOriginalShow=show,ucReviewOriginalRender=render;
const ucReviewDetails=$('#detail'),ucReviewGuide=$('#guideBody');
function ucReviewLabel(){
 const count=$('#domainCount').textContent.match(/\/\s*(\d+)/)?.[1];
 if(count)$('#domainCount').textContent=count+' definitions';
 $('#count').textContent='470 definitions';
}
render=function(){ucReviewOriginalRender();ucReviewLabel()};
function ucReviewText(parent,tag,text){const el=document.createElement(tag);el.textContent=String(text);parent.append(el);return el}
function ucReviewField(parent,label,value){
 if(value==null||value===''||(Array.isArray(value)&&value.length===0))return;
 ucReviewText(parent,'h4',label);
 if(Array.isArray(value)){const list=document.createElement('ul');for(const v of value)ucReviewText(list,'li',typeof v==='string'?v:[v.title,v.description||v.text||v.instruction].filter(Boolean).join(': ')||JSON.stringify(v));parent.append(list)}
 else ucReviewText(parent,'p',typeof value==='string'?value:JSON.stringify(value));
}
function ucReviewOpenGuide(n){
 if(!n||n.hidden)return;
 $('#milestoneBody').hidden=true;ucReviewGuide.hidden=false;
 ucReviewGuide.replaceChildren();
 const back=ucReviewText(ucReviewGuide,'button','Back to achievement');back.type='button';back.className='reviewGuideBack';back.onclick=()=>show(n.id);
 ucReviewText(ucReviewGuide,'h3','Handbook • review only');
 const assessment=document.createElement('details');assessment.className='reviewAssessment';ucReviewText(assessment,'summary','Assessment requirement and verification');ucReviewText(assessment,'p',n.requirement).className='reviewGate';ucReviewField(assessment,'Verification (candidate or released definition)',n.verification);ucReviewGuide.append(assessment);
 const inline=n.guide&& !Array.isArray(n.guide)?n.guide:ucById[n.id]?.guide;
 const g=inline||ucReviewHandbook[n.id];
 if(g){
  ucReviewText(ucReviewGuide,'h4',g.title||'Learning pathway');
  ucReviewText(ucReviewGuide,'p',inline?'Candidate practice guide. The requirement and verification above control the proposed assessment.':'Specific previously reviewed learning pathway '+(g.id||'')+'. Practice, milestones and its original test are not release approval or replacement eligibility criteria.').className='reviewGate';
  for(const [k,label] of [['intro','Introduction'],['equipment','Equipment'],['entry','Beginner entry'],['technique','Technique'],['exercises','Progressive exercises'],['mistakes','Mistakes and corrections'],['corrections','Mistakes and corrections'],['practice','Practice recommendations'],['milestones','Milestones'],['advanced','Advanced practice'],['test','Guide practice test'],['safety','Safety']])ucReviewField(ucReviewGuide,label,g[k]);
 }else ucReviewText(ucReviewGuide,'p','The complete learning pathway is not yet available for this definition.');
 const rationale=ucReviewRationale[n.id];if(rationale){const note=document.createElement('details');note.className='reviewAssessment reviewRationale';ucReviewText(note,'summary','Why this definition is proposed');ucReviewText(note,'p',rationale.reason);ucReviewGuide.append(note)}
 const references=[...(n.sources||[]),...(g?.references||[]).filter(Boolean).map(r=>typeof r==='string'?r:r.url)].filter(x=>typeof x==='string'&&/^https:\/\//.test(x));
 ucReviewField(ucReviewGuide,'Reference URLs (copy to open separately; no external connections)',[...new Set(references)]);
 ucReviewGuide.querySelectorAll('li').forEach(li=>{if(li.textContent.startsWith('https://'))li.classList.add('reviewSources')});
 ucReviewDetails.scrollTop=0;back.focus({preventScroll:true});
}
show=function(id){
 const n=byId(id);if(!n)return;
 ucReviewOriginalShow(id);
 const hidden=n.hidden===true;
 if(hidden){
   $('#milestoneTitle').textContent='Hidden achievement';$('#requirement').textContent='This discovery remains concealed.';$('#verification').textContent='Not displayed in the public review.';$('#prerequisite').textContent='';$('#related').replaceChildren();$('#difficulty').textContent='Hidden';$('#status').textContent='Hidden achievement';
 }else $('#status').textContent=n.kind==='final'?'Derived title · 470 counted in proposal':ucReviewCandidateIds.has(id)?'Proposed • not claimable':'Released definition • read-only';
 $('#trackingInfo').textContent='Review only. No account, claims or saved progress.';
 $('#milestoneProgress').closest('.detailSection').hidden=true;
 const link=$('#guideBtn');link.hidden=hidden;link.removeAttribute('target');
 link.onclick=e=>{e.preventDefault();ucReviewOpenGuide(ucById[id]||n)};
 let mark=ucReviewDetails.querySelector('.reviewArtwork');if(!mark){mark=document.createElement('small');mark.className='reviewArtwork';$('#status').after(mark)}
 const artStatus=window.ucAchievementSprites?.status(n);mark.textContent=artStatus==='mapped'?'Calibrated native artwork':artStatus==='load-error'?'Approved art unavailable · provisional fallback':'Provisional legacy artwork';
};
// Keep Done inside the isolated preview, never navigate to account surface.
returnToMenu=function(){select('overview')};
$('#legacyArchive').hidden=true;
ucReviewLabel();
// A failed approved image must not be presented as newly calibrated art.
// The shared resolver restores the provisional original; review text follows.
document.addEventListener('error',event=>{
 const id=event.target?.dataset?.ucSpriteKey;
 if(id&&id===current){
  const mark=ucReviewDetails.querySelector('.reviewArtwork');
  if(mark)mark.textContent='Approved art unavailable · provisional fallback';
 }
},true);
