/* Account-only review API client. No device/localStorage fallback. */
(function(root){
 'use strict';
 const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
 const REV=/^(0|[1-9][0-9]{0,18})$/;
 const own=(v,k)=>Object.prototype.hasOwnProperty.call(v,k);
 function create({rpc,sessionGuard,resolveAsset,uploadOriginal,discardOriginal,cancelPending}={}){
  if(typeof rpc!=='function')throw new Error('Account connection unavailable');
  let capability=null;
  async function invoke(op,p){
   const result=await rpc('uc_profile_editor_api',{op,p});
   if(result&&own(result,'error')){if(result.error){const e=new Error(result.error.message||'Profile request failed');e.code=result.error.code;throw e;}return result.data;}
   return result;
  }
  async function guard(uid){if(!UUID.test(uid||'')||typeof sessionGuard!=='function'||await sessionGuard(uid)!==true)throw new Error('Account changed. Please reopen.');}
  async function capabilities(){
   const v=await invoke('capabilities',{});
   if(!v||v.version!==2||typeof v.account!=='boolean'||typeof v.media!=='boolean')throw new Error('Account profile editor unavailable');
   // Media requires BOTH trusted service adapters; don't advertise unsupported controls.
   const media=v.media&&typeof resolveAsset==='function'&&typeof uploadOriginal==='function';capability={version:2,account:v.account,media,mediaCleanup:media&&typeof discardOriginal==='function'};
   return {...capability};
  }
  async function decorateSource(v){
   if(v?.type!=='asset')return v;
   if(!capability?.media||!UUID.test(v.assetId||''))return v;
   // Optional short-lived HTTPS URL resolved by trusted service. Never persist it.
   try{const u=await resolveAsset(v.assetId);if(typeof u==='string'&&new URL(u).protocol==='https:'&&!new URL(u).username&&!new URL(u).password)return {...v,url:u};}catch{/* Missing media remains visibly unavailable. */}
   return v;
  }
  async function hydrate(v){
   if(v===null)return null;
   if(!v||!UUID.test(v.id||'')||!REV.test(v.revision||'')||typeof v.revision!=='string')throw new Error('Invalid profile response');
   const state=structuredClone(v);
   const jobs=[],memo=new Map();
   for(const k of ['avatarSource','bannerSource','backgroundSource'])if(state.appearanceV2?.[k])jobs.push([state.appearanceV2,k]);
   for(const category of state.favourites||[])for(const entry of category.entries||[])jobs.push([entry,'cover']);
   // Bound resolver fanout and deduplicate repeated canonical originals. Keep
   // collection order and never persist temporary resolver URLs.
   let next=0;async function worker(){for(;;){const i=next++;if(i>=jobs.length)return;const [obj,k]=jobs[i],source=obj[k];if(source?.type!=='asset')continue;if(!memo.has(source.assetId))memo.set(source.assetId,decorateSource(source));obj[k]=await memo.get(source.assetId);}}
   await Promise.all(Array.from({length:Math.min(6,jobs.length)},()=>worker()));
   return state;
  }
  async function load(id,expectedUid){
   if(!UUID.test(id||''))throw new Error('Invalid member');
   if(expectedUid)await guard(expectedUid);
   const state=await hydrate(await invoke('get',{id}));
   if(expectedUid)await guard(expectedUid);
   if(state&&state.id!==id)throw new Error('Profile changed');
   return state;
  }
  function stripSources(changes){
   const v=structuredClone(changes);
   const clean=s=>s?.type==='asset'?{type:'asset',assetId:s.assetId}:s;
   for(const k of ['avatarSource','bannerSource','backgroundSource'])if(v.appearanceV2&&own(v.appearanceV2,k))v.appearanceV2[k]=clean(v.appearanceV2[k]);
   if(Array.isArray(v.favourites))for(const c of v.favourites)for(const e of c.entries||[])if(e.cover)e.cover=clean(e.cover);
   return v;
  }
  let saving=false;
  async function save(uid,changes,revision){
   if(saving)throw new Error('Profile update in progress');saving=true;
   try{
    await guard(uid);
    if(!capability?.account||typeof revision!=='string'||!REV.test(revision))throw new Error('Account saving unavailable. Reload your profile.');
    if(!changes||typeof changes!=='object'||Array.isArray(changes))throw new Error('Invalid profile change');
    const result=await invoke('save',{id:uid,expectedActor:uid,expectedRevision:revision,changes:stripSources(changes)});
    await guard(uid);
    const saved=await hydrate(result);
    await guard(uid);
    if(!saved||saved.id!==uid||!own(saved,'decorationSaved'))throw new Error('Account save could not be verified');
    return saved;
   }finally{saving=false;}
  }
  async function upload(file,{kind,uid}={}){
   await guard(uid);
   if(!capability?.media||!['avatar','banner','background','favourite','biography'].includes(kind))throw new Error('Account media upload unavailable');
   // Exact original File forwarded; no canvas encoding or inferred client trust.
   const v=await uploadOriginal(file,{kind,uid});await guard(uid);
   if(v?.type!=='asset'||!UUID.test(v.assetId||''))throw new Error('Upload could not be verified');
   return decorateSource({type:'asset',assetId:v.assetId});
  }
  async function resolve(id){if(!capability?.media||!UUID.test(id||''))throw Error('Artwork unavailable.');const v=await decorateSource({type:'asset',assetId:id});if(!v.url)throw Error('Artwork unavailable.');return v.url;}
  async function discard(id,{uid}={}){await guard(uid);if(!capability?.media||typeof discardOriginal!=='function'||!UUID.test(id||''))throw Error('Artwork cleanup unavailable.');const result=await discardOriginal(id,{uid});await guard(uid);if(result!==true)throw Error('Artwork removal not confirmed.');return true;}
  return Object.freeze({capabilities,load,save,uploadOriginal:upload,resolveAsset:resolve,discardOriginal:discard,cancelPending:async()=>typeof cancelPending==='function'?cancelPending():true});
 }
 const api=Object.freeze({create});if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.UCProfilePersistence=api;
})(typeof window==='undefined'?globalThis:window);
