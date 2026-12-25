import {stats,wallpaper} from '../_shared/render.js';
const headers={'Access-Control-Allow-Origin':'https://epic-tm.github.io','Access-Control-Allow-Headers':'authorization, apikey, x-client-info, content-type, x-wallpaper-key','Access-Control-Allow-Methods':'POST, GET, OPTIONS','Cache-Control':'private, no-store'};
const reply=(status,data={ok:false})=>Response.json(data,{headers,status});
const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
const digest=async token=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token)));
let art;
async function background(){
 if(art)return art;
 const response=await fetch('https://epic-tm.github.io/Ultimate-Completionist/assets/lunar-v1.bin',{signal:AbortSignal.timeout(12000)});
 if(!response.ok)throw Error('Art unavailable');
 const bytes=new Uint8Array(await response.arrayBuffer());
 if(hex(await crypto.subtle.digest('SHA-256',bytes))!=='f19715ec312f28f48a43d98a64b2e4032f9d7924ad460e17823d3415ed1e761f')throw Error('Invalid template');
 art=bytes;return art;
}
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers});
 if(!['POST','GET'].includes(req.method))return reply(405);
 const env=k=>Deno.env.get(k),url=env('SUPABASE_URL'),service=env('SUPABASE_SERVICE_ROLE_KEY');
 const owner=env('DISCORD_OWNER_EMAIL')?.trim().toLowerCase();
 if(!owner||!service)return reply(503);
 const admin={apikey:service,Authorization:'Bearer '+service,'Content-Type':'application/json'};
 const devices=url+'/rest/v1/wallpaper_devices';
 try{
  let id;
  if(req.method==='POST'){
   const authorization=req.headers.get('authorization');
   if(!authorization?.startsWith('Bearer '))return reply(401);
   const auth=await fetch(url+'/auth/v1/user',{headers:{authorization,apikey:env('SUPABASE_ANON_KEY')}});
   if(!auth.ok)return reply(401);
   const user=await auth.json();
   if(!user.email_confirmed_at||user.email?.toLowerCase()!==owner)return reply(403);
   id=user.id;
   const {action}=await req.json();
   if(action==='revoke'){
    const removed=await fetch(devices+'?owner_id=eq.'+encodeURIComponent(id),{method:'DELETE',headers:admin});
    return removed.ok?reply(200,{ok:true}):reply(503);
   }
   if(action==='pair'){
    const key=hex(crypto.getRandomValues(new Uint8Array(32)));
    const expires_at=new Date(Date.now()+366*86400000).toISOString();
    const res=await fetch(devices+'?on_conflict=owner_id',{method:'POST',headers:{...admin,Prefer:'resolution=merge-duplicates'},body:JSON.stringify({owner_id:id,token_hash:await digest(key),expires_at})});
    return res.ok?reply(200,{ok:true,key,expires_at}):reply(503);
   }
   if(action!=='preview')return reply(400);
  }else{
   const key=req.headers.get('x-wallpaper-key')||'';
   if(!/^[a-f0-9]{64}$/.test(key))return reply(401);
   const found=await fetch(devices+'?select=owner_id&token_hash=eq.'+await digest(key)+'&expires_at=gt.'+encodeURIComponent(new Date().toISOString()),{headers:admin});
   if(!found.ok)return reply(503);
   const [device]=await found.json();
   if(!device)return reply(401);
   id=device.owner_id;
  }
  const save=await fetch(url+'/rest/v1/quest_saves?select=progress&user_id=eq.'+encodeURIComponent(id),{headers:admin});
  if(!save.ok)return reply(503);
  const [row]=await save.json();
  if(!row)return reply(404);
  const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Dublin'}).format(new Date());
  const png=wallpaper(stats(row.progress,date),await background());
  return new Response(png,{headers:{...headers,'Content-Type':'image/png','Content-Disposition':'inline; filename="UC-'+date+'.png"'}});
 }catch{return reply(503)}
});
