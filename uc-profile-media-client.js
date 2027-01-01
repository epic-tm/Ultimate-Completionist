/* Review-only client for trusted original media service. No secrets; session
 * callback returns current UID and user bearer token, never service-role key. */
(function(root){'use strict';
 const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
 const KINDS=new Set(['avatar','banner','background','favourite','biography']);
 function create({baseURL,session,fetcher=globalThis.fetch,allowLocalTest=false}={}){
  const base=new URL(baseURL);const safeOrigin=u=>u.protocol==='https:'||(allowLocalTest&&u.protocol==='http:'&&['127.0.0.1','localhost','[::1]'].includes(u.hostname));
  if(!safeOrigin(base)||base.username||base.password||base.search||base.hash||base.pathname!=='/'||typeof session!=='function')throw Error('Media service unavailable.');
  const pending=new Map();let queue=Promise.resolve();
  async function current(required=false,expected){const s=await session();if(!s||!UUID.test(s.uid||'')||typeof s.accessToken!=='string'||!s.accessToken){if(required)throw Error('Sign in to manage artwork.');return null;}if(expected&&expected!==s.uid)throw Error('Account changed. Reopen the profile editor.');return s;}
  async function request(path,{method='GET',s=null,headers={},body,signal}={}){
   const h={...headers};if(s){h.Authorization='Bearer '+s.accessToken;if(method!=='GET')h['X-UC-Expected-Actor']=s.uid;}
   const r=await fetcher(new URL(path,base),{method,headers:h,body,signal,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'});
   let v;try{v=await r.json()}catch{throw Error('Artwork service unavailable.');}if(!r.ok)throw Error(typeof v?.error==='string'?v.error:'Artwork service unavailable.');return v;
  }
  async function resolveAsset(assetId){if(!UUID.test(assetId||''))return '';const s=await current();const v=await request('/v1/media/'+assetId+'/resolve',{s});if(s)await current(true,s.uid);const u=new URL(v.url);if(!safeOrigin(u)||u.username||u.password||typeof v.expiresIn!=='number'||v.expiresIn<=0||v.expiresIn>300)throw Error('Invalid artwork URL.');return u.href;}
  async function discardWithSession(assetId,s){if(!UUID.test(assetId||'')||!s)throw Error('Invalid artwork.');const v=await request('/v1/media/'+assetId,{method:'DELETE',s});if(v.discarded!==true)throw Error('Artwork removal not confirmed.');return true;}
  async function discardOriginal(assetId,{uid}={}){const s=await current(true,uid);return discardWithSession(assetId,s);}
  async function uploadOriginal(file,{kind,uid}={}){
   const s=await current(true,uid);if(!KINDS.has(kind)||!(file instanceof Blob)||file.size<1||file.size>20*1024*1024)throw Error('Choose an original image up to 20 MiB.');
   // One upload at a time per editor, using immutable request ID before sending.
   const task=async()=>{
    await current(true,s.uid);const aid=crypto.randomUUID(),controller=new AbortController();pending.set(aid,{controller,s});
    try{const v=await request('/v1/media',{method:'POST',s,headers:{'Content-Type':'application/octet-stream','X-UC-Media-Kind':kind,'X-UC-Asset-Id':aid},body:file,signal:controller.signal});await current(true,s.uid);if(v.type!=='asset'||v.assetId!==aid)throw Error('Original upload could not be verified.');return {type:'asset',assetId:aid};}
    catch(e){try{await discardWithSession(aid,s)}catch{/* Server retains inaccessible pending upload for retry cleanup. */}throw e;}
    finally{pending.delete(aid);}
   };const result=queue.then(task,task);queue=result.catch(()=>{});return result;
  }
  async function cancelPending(){const active=[...pending];for(const[,v]of active)v.controller.abort();const result=await Promise.allSettled(active.map(([aid,v])=>discardWithSession(aid,v.s)));return result.every(x=>x.status==='fulfilled');}
  return Object.freeze({uploadOriginal,resolveAsset,discardOriginal,cancelPending});
 }
 const api=Object.freeze({create});if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.UCProfileMediaClient=api;
})(typeof window==='undefined'?globalThis:window);
