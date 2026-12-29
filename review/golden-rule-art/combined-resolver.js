/* Exact retained V2 draft art is available solely inside the opaque review sandbox. */
(function(root){
 'use strict';const approved=root.ucAchievementSprites,pack=root.ucGoldenRetainedArt;
 if(!approved||pack?.status!=='isolated-golden-rule-art-review')throw Error('Missing retained-art proposal manifest');
 try{root.parent.document;throw Error('Opaque review sandbox required');}catch(e){if(e.name!=='SecurityError')throw e}
 const frozen=source=>Object.freeze(Object.fromEntries(Object.entries(source).map(([id,r])=>[id,Object.freeze({...r,semantic:Object.freeze({...r.semantic})})])));
 const entries=frozen(pack.entries),pending=frozen(pack.pending),marker=Object.freeze({...pack.pendingMarker});
 if(Object.keys(entries).length!==354||Object.keys(pending).length!==107||pack.approvedItems.length!==10||Object.keys(entries).some(id=>Object.hasOwn(pending,id)))throw Error('Unexpected artwork scope');
 const failures=new Set();const fallbackMarkup=f=>typeof f==='function'?f():'';const sha=/^[a-f0-9]{64}$/;const safe=/^[a-z0-9][a-z0-9-]*$/;if(marker.src!=='review/golden-rule-art/draft-assets/art-pending.png'||!sha.test(marker.sha256))throw Error('Invalid pending marker');
 function matching(n,r){return n&&r&&safe.test(n.id)&&n.id===r.id&&n.domain===r.domain&&!n.retired&&['requirement','verification','kind','hidden','counts'].every(k=>n[k]===r.semantic[k])}
 function draft(n){const r=n&&entries[n.id];return matching(n,r)&&r.status==='draft-unapproved'&&sha.test(r.sha256)&&r.src==='review/golden-rule-art/draft-assets/items/'+n.id+'.png'?r:null}
 function waiting(n){const r=n&&pending[n.id];return matching(n,r)&&['new-art-pending','derived-final-pending'].includes(r.status)?r:null}
 function status(n){const a=approved.status(n);if(a!=='unmapped')return a;if(n&&Object.hasOwn(entries,n.id)){const r=draft(n);return !r?'draft-semantic-mismatch':failures.has(n.id)?'draft-load-error':r.reviewStatus}if(n&&Object.hasOwn(pending,n.id))return waiting(n)?'art-pending':'pending-semantic-mismatch';return 'unmapped'}
 function pendingMarkup(){return '<img class="ucItemSprite ucArtPending" alt="" title="Artwork pending — not an achievement sprite" src="'+marker.src+'?v='+marker.sha256.slice(0,16)+'" decoding="async">'}
 function achievement(n,fallback){if(n?.hidden)return fallbackMarkup(fallback);const a=approved.status(n);if(a!=='unmapped')return approved.achievement(n,fallback);const r=draft(n);if(r&&!failures.has(r.id))return '<img class="ucItemSprite ucRetainedDraft" alt="" data-uc-retained-id="'+r.id+'" src="'+r.src+'?v='+r.sha256.slice(0,16)+'" decoding="async">';if(waiting(n)||r)return pendingMarkup();return fallbackMarkup(fallback)}
 root.document.addEventListener('error',event=>{const target=event.target,id=target?.dataset?.ucRetainedId;if(!id||!Object.hasOwn(entries,id))return;failures.add(id);const t=root.document.createElement('template');t.innerHTML=pendingMarkup();target.replaceWith(t.content)},true);
 root.ucAchievementSprites=Object.freeze({achievement,status,navigation:approved.navigation,version:approved.version+'+golden-retained-v2-review'});
})(window);
