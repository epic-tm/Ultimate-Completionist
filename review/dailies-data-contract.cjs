/* Isolated review contract; no production dependencies or external requests. */
(function(root){
 'use strict';
 const ID=/^[a-z0-9][a-z0-9_-]{0,79}$/;
 const dayPattern=/^\d{4}-\d{2}-\d{2}$/;
 function dayAt(date,zone){
  if(!(date instanceof Date)||!Number.isFinite(date.getTime()))throw new TypeError('Invalid instant');
  const p=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);
  return ['year','month','day'].map(k=>p.find(x=>x.type===k).value).join('-');
 }
 function isDay(day){return typeof day==='string'&&dayPattern.test(day)&&!Number.isNaN(Date.parse(day+'T00:00:00Z'))&&new Date(day+'T00:00:00Z').toISOString().slice(0,10)===day}
 function offsetDay(day,offset){if(!isDay(day)||!Number.isInteger(offset))throw new TypeError('Invalid day');const t=new Date(day+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+offset);return t.toISOString().slice(0,10)}
 function nextReference(value){
  if(value==='study')return {kind:'study'};
  if(!value||typeof value!=='object'||value.kind!=='library'||typeof value.bookId!=='string'||!ID.test(value.bookId))return null;
  if(value.activityId!==undefined&&(typeof value.activityId!=='string'||!ID.test(value.activityId)))return null;
  return {kind:'library',bookId:value.bookId,...(value.activityId===undefined?{}:{activityId:value.activityId})}
 }
 function resolveNext(reference,resolver){
  const target=nextReference(reference);
  if(!target||target.kind==='study')return target;
  if(typeof resolver!=='function')return null;
  const r=resolver({bookId:target.bookId,activityId:target.activityId});
  if(!r||r.kind!=='library'||r.bookId!==target.bookId||typeof r.activityId!=='string'||!ID.test(r.activityId)||r.available!==true)return null;
  if(target.activityId!==undefined&&target.activityId!==r.activityId)return null;
  return {kind:'library',bookId:r.bookId,activityId:r.activityId};
 }
 function activateNext(reference,services){
  const r=resolveNext(reference,services?.resolveLibrary);
  if(r?.kind==='study'&&typeof services?.openStudy==='function'){services.openStudy();return true}
  if(r?.kind==='library'&&typeof services?.openLibrary==='function')return services.openLibrary(r)===true;
  return false
 }
 // No invented historical plan: absent days stay absent. Dailies and Schedule IDs
 // are separate in the proposed model, avoiding same-name cross-group completion.
 function dayView(state,date,today,makePlan){
  if(!isDay(date)||!isDay(today))throw new TypeError('Invalid civil day');
  if(date<today)return {mode:'history',known:Object.hasOwn(state.plans||{},date),plan:state.plans?.[date]||null,writable:false};
  const plan=makePlan(date);
  return {mode:date===today?'today':'preview',known:date===today,plan,writable:date===today}
 }
 function best(records,metric,lower=false){
  const values=Object.values(records||{}).filter(r=>r?.metric===metric&&Number.isFinite(r.value)&&r.value>0).map(r=>r.value);
  return values.length?(lower?Math.min(...values):Math.max(...values)):null
 }
 // Proposed public projection: deny by default; only selected, non-sensitive
 // accomplishment records leave the owner. Never include a raw date/date key,
 // internal records, task labels, routines, objectives, proof, or private notes.
 function publicSummary(owner,viewer,approvedMetricIds=[]){
  if(!owner||typeof owner.id!=='string')throw new TypeError('Invalid account');
  if(viewer?.id===owner.id&&viewer?.authenticated===true)return {scope:'self',records:structuredClone(owner.records||{})};
  const allowed=new Set(approvedMetricIds.filter(Number.isInteger));
  const sensitive=new Set([1,14,30,31,34]);
  const selected=new Set((owner.shareMetricIds||[]).filter(Number.isInteger));
  const records=Object.values(owner.records||{}).filter(r=>r&&allowed.has(r.metric)&&selected.has(r.metric)&&!sensitive.has(r.metric)&&Number.isFinite(r.value)&&r.value>0).map(({metric,value})=>({metric,value}));
  return {scope:'public',records}
 }
 // Review-only authorization model: identities come from a TRUSTED server session,
// never from the browser body. A real DB transaction must lock/consume tokens.
 function consumeInvite(model,digest,email,now){
  const inv=model.invites[digest],normalized=String(email||'').trim().toLowerCase();
  if(!inv||inv.revoked||inv.usedAt!==null||!Number.isFinite(now)||!Number.isFinite(inv.expiresAt)||now>=inv.expiresAt)return null;
  if(inv.email&&inv.email!==normalized)return null;
  inv.usedAt=now;return {invitationId:inv.id,email:normalized}
 }
 function accessDecision(identity,operation,targetId){
  if(operation==='public-content')return true;
  if(!identity?.verifiedSession||!identity?.member||identity.member.status!=='active')return false;
  const member=identity.member;
  if(['read-private','write-private','private-assets'].includes(operation))return member.id===targetId;
  if(['issue-invite','revoke-invite','manage-members'].includes(operation))return member.role==='Founder';
  if(operation==='review-evidence')return ['Founder','Admin','Verifier'].includes(member.role)&&member.id!==targetId;
  return false
 }
 const api=Object.freeze({consumeInvite,accessDecision,dayAt,isDay,offsetDay,nextReference,resolveNext,activateNext,dayView,best,publicSummary});
 if(typeof module==='object'&&module.exports)module.exports=api;else root.ucDailiesContract=api;
})(typeof window==='object'?window:globalThis);
