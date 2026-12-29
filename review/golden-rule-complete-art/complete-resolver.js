/* All 471 exact stable-ID native art records, isolated owner-only review. */
(function(root){
 'use strict';const approved=root.ucAchievementSprites,pack=root.ucGoldenCompleteArt;
 if(!approved||pack?.status!=='isolated-complete-art-owner-review'||pack.counted!==470||pack.derived!==1)throw Error('Missing complete artwork review manifest');
 try{root.parent.document;throw Error('Opaque review sandbox required');}catch(e){if(e.name!=='SecurityError')throw e}
 const entries=Object.freeze(Object.fromEntries(Object.entries(pack.entries).map(([id,r])=>[id,Object.freeze({...r,semantic:Object.freeze({...r.semantic})})])));
 if(Object.keys(entries).length!==461||pack.approvedItems.length!==10||pack.approvedItems.some(id=>Object.hasOwn(entries,id)))throw Error('Unexpected artwork review scope');
 const failures=new Set(),sha=/^[a-f0-9]{64}$/,safe=/^[a-z0-9][a-z0-9-]*$/;
 const keys=['requirement','verification','kind','hidden','counts'];
 const fallback=f=>typeof f==='function'?f():'';const unavailable=()=>'<span class="ucItemSprite" title="Artwork unavailable">!</span>';
 function record(n){const r=n&&entries[n.id];if(!r||!safe.test(n.id)||r.id!==n.id||r.domain!==n.domain||n.retired||r.approval!=='not-approved'||!sha.test(r.sha256)||!keys.every(k=>n[k]===r.semantic[k]))return null;
  const oldSource=r.source==='existing-V2-private-art'&&n.id!=='x-final';if(!['existing-V2-private-art','retained-17-private-refinement','new-106-private-draft'].includes(r.source))return null;
  const path=(oldSource?'review/golden-rule-art':'review/golden-rule-complete-art')+'/draft-assets/items/'+n.id+'.png';return r.src===path?r:null;
 }
 function status(n){const a=approved.status(n);if(a!=='unmapped')return a;if(!n||!Object.hasOwn(entries,n.id))return 'unmapped';const r=record(n);return !r?'draft-semantic-mismatch':failures.has(n.id)?'draft-load-error':r.status;}
 function achievement(n,f){if(n?.hidden)return '<i class="secretIcon">?</i>';const a=approved.status(n);if(a!=='unmapped')return approved.achievement(n,f);const r=record(n);if(r&&!failures.has(r.id))return '<img class="ucItemSprite ucCompleteDraft" alt="" data-uc-complete-id="'+r.id+'" src="'+r.src+'?v='+r.sha256.slice(0,16)+'" decoding="async">';return n&&Object.hasOwn(entries,n.id)?unavailable():fallback(f);}
 root.document.addEventListener('error',event=>{const target=event.target,id=target?.dataset?.ucCompleteId;if(!id||!Object.hasOwn(entries,id))return;failures.add(id);const t=root.document.createElement('template');t.innerHTML=unavailable();target.replaceWith(t.content)},true);
 root.ucAchievementSprites=Object.freeze({achievement,status,navigation:approved.navigation,version:approved.version+'+complete-art-owner-review'});
})(window);
