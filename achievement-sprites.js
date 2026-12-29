/* Native artwork selection is independent of achievement counts, tiers and saves.
 * Generated, reviewed asset allowlist only; unknown/changed IDs retain legacy art.
 * Domain/skill branch roots are navigation icons, never achievements.
 */
(function (root) {
 'use strict';
 const pack=root.ucAchievementSpritePack||{};
 // Clone/freeze the generated trusted static records so later code cannot
 // silently retarget an achievement after this resolver initializes.
 const freezeRecords=source=>Object.freeze(Object.fromEntries(Object.entries(source||{}).map(([k,r])=>[k,Object.freeze({...r,semantic:r.semantic?Object.freeze({...r.semantic}):undefined})])));
 const entries=freezeRecords(pack.entries),roots=freezeRecords(pack.roots);
 const own=(object,key)=>Object.hasOwn(object,key);
 const safePath=/^assets\/achievement-icons\/(items|roots)\/[a-z0-9][a-z0-9-]*\.png$/;
 const safeKey=/^[a-z0-9][a-z0-9-]*$/;
 const safeHash=/^[a-f0-9]{64}$/;
 const failures=new Set(),fallbacks=new Map();
 function valid(record,kind){
  return !!record&&safeKey.test(record.spriteKey)&&safePath.test(record.src)&&record.src.includes('/'+kind+'/')&&safeHash.test(record.sha256);
 }
 function lookupAchievement(node){
  if(!node||typeof node.id!=='string'||!own(entries,node.id))return null;
  const r=entries[node.id];
  if(!valid(r,'items')||r.id!==node.id||r.spriteKey!==node.id||r.src!=='assets/achievement-icons/items/'+node.id+'.png'||r.domain!==node.domain||node.retired===true)return null;
  // Only render for the exact accomplishment reviewed against this art.
  // Title/skill may be reworded, but a requirement, verification or kind
  // change must be checked before keeping this mapping. Old archive rows
  // deliberately lack the active semantic fields and fall back.
  const semantic=r.semantic;
  if(!semantic||semantic.requirement!==(node.requirement??node.desc)||semantic.verification!==node.verification||
     semantic.kind!==node.kind||semantic.hidden!==node.hidden||semantic.counts!==node.counts)return null;
  return r;
 }
 function status(node){
  if(!node||typeof node.id!=='string'||!own(entries,node.id))return 'unmapped';
  const record=lookupAchievement(node);
  return !record?'semantic-mismatch':failures.has(record.spriteKey)?'load-error':'mapped';
 }
 function fallbackMarkup(fallback){
  return typeof fallback==='function'?fallback():'';
 }
 function render(record,kind,fallback){
  if(!valid(record,kind)||failures.has(record.spriteKey))return fallbackMarkup(fallback);
  // Static validated paths only. Do not expose catalogue text as HTML.
  // Remember a visual fallback, not an account/progress value.
  fallbacks.set(record.spriteKey,fallback);
  const css=kind==='items'?'ucAchievementSprite':'ucAchievementRootSprite';
  return '<img class="ucItemSprite '+css+'" alt="" data-uc-sprite-key="'+record.spriteKey+
    '" src="'+record.src+'?v='+record.sha256.slice(0,16)+'" decoding="async">';
 }
 function achievement(node,fallback){return render(lookupAchievement(node),'items',fallback);}
 function navigation(domain,skill,fallback){
  const key=JSON.stringify([domain,skill??null]);
  const record=own(roots,key)?roots[key]:null;
  if(!record||record.domain!==domain||(record.skill??null)!==(skill??null)||record.src!=='assets/achievement-icons/roots/'+record.spriteKey+'.png')return fallbackMarkup(fallback);
  return render(record,'roots',fallback);
 }
 // Network or decode failure falls back to the existing renderer for this
 // document, without retry loops or a new source address. The generator and
 // tests reject absent/corrupt assets before a complete pack is released.
 if(root.document)root.document.addEventListener('error',event=>{
  const image=event.target;
  if(!image||image.tagName!=='IMG'||!image.dataset?.ucSpriteKey)return;
  const key=image.dataset.ucSpriteKey;
  if(!fallbacks.has(key))return;
  failures.add(key);
  const replacement=root.document.createElement('template');
  replacement.innerHTML=fallbackMarkup(fallbacks.get(key));
  image.replaceWith(replacement.content);
 },true);
 root.ucAchievementSprites=Object.freeze({achievement,navigation,status,version:pack.version||'none'});
})(typeof window==='undefined'?globalThis:window);
