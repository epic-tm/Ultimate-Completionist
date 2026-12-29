/* Sandbox-only native draft atlas art. Never load from public root/index/profile. */
(function(root){
 'use strict';
 const approved=root.ucAchievementSprites,pack=root.ucFullArtDraft;
 if(!approved||pack?.status!=='draft-review-only-unapproved')throw Error('Missing isolated draft manifest');
 // Source policy is deliberately stricter than mere path existence.
 try{root.parent.document;throw Error('Draft resolver requires opaque sandbox');}catch(e){if(e.name!=='SecurityError')throw e}
 const entries=Object.freeze(Object.fromEntries(Object.entries(pack.entries).map(([id,r])=>[id,Object.freeze({...r,semantic:Object.freeze({...r.semantic})})])));
 if(Object.keys(entries).length!==531)throw Error('Draft map must contain exactly 531 unapproved items');
 const failures=new Set(),fallbacks=new Map();
 function record(node){
  if(!node||typeof node.id!=='string'||!Object.hasOwn(entries,node.id))return null;
  const r=entries[node.id];
  if(r.status!=='draft-unapproved'||r.id!==node.id||r.domain!==node.domain||node.retired===true||
   !/^[a-z0-9][a-z0-9-]*$/.test(r.id)||!/^([a-f0-9]{64})$/.test(r.sha256)||
   r.src!=='review/full-sprite-remaster/draft-assets/items/'+r.id+'.png')return null;
  for(const key of ['requirement','verification','kind','hidden','counts'])if(r.semantic[key]!==node[key])return null;
  return r;
 }
 function status(node){
  const first=approved.status(node);if(first!=='unmapped')return first;
  if(!node||!Object.hasOwn(entries,node.id))return 'unmapped';
  const r=record(node);if(!r)return 'draft-semantic-mismatch';
  return failures.has(r.id)?'draft-load-error':'draft';
 }
 function achievement(node,fallback){
  // Owner-approved items always go through their frozen approved resolver.
  if(approved.status(node)!=='unmapped')return approved.achievement(node,fallback);
  const r=record(node);
  if(!r||node.hidden||failures.has(r.id))return fallback();
  fallbacks.set(r.id,fallback);
  return '<img class="ucItemSprite ucDraftSprite" alt="" data-uc-draft-key="'+r.id+'" src="'+r.src+'?v='+r.sha256.slice(0,16)+'" decoding="async">';
 }
 root.document.addEventListener('error',event=>{
  const image=event.target,id=image?.dataset?.ucDraftKey;if(!id||!fallbacks.has(id))return;
  failures.add(id);const replacement=root.document.createElement('template');replacement.innerHTML=fallbacks.get(id)();image.replaceWith(replacement.content);
 },true);
 root.ucAchievementSprites=Object.freeze({achievement,status,navigation:approved.navigation,version:approved.version+'+unapproved-draft'});
})(window);
