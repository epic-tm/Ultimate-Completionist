import {stats,discord} from '../_shared/render.js';
function questStats(data,name,date){
  const key=name.toLowerCase(), seed=data.imports?.['q:'+key];
  const anchor=seed?.date<=date?seed.date:'';
  const hits=Object.keys(data.history).filter(d=>d<=date&&data.history[d].includes(key)).sort();
  let streak=anchor?seed.days:0,best=streak,last=Date.parse(anchor);
  for(const d of hits){
    if(d<=anchor)continue;
    const time=Date.parse(d);
    streak=time-last===86400000?streak+1:1;
    best=Math.max(best,streak);last=time;
  }
  if(Date.parse(date)-last>86400000)streak=0;
  return {streak,best,count:hits.length};
}

export function payload(data,date){
 const state=stats(data,date);
 if(state.rates.get(date)!==1)return;
 const tasks=data.plans[date].Dailies;
 const lines=tasks.map(n=>{
   const result=data.results?.[date+':'+n.toLowerCase()];
   const streak=questStats(data,n,date).streak;
   return '✓ '+n+' · '+streak+(streak===1?' day':' days')+(result?' · '+result:'');
 });
 const embed={title:'Daily completion · '+tasks.length+'/'+tasks.length,color:0xeeeeee,
 description:date+'\n\n'+lines.join('\n').slice(0,3800),
 image:{url:'attachment://activity.png'},
 footer:{text:'Best streak · '+state.best+(state.best===1?' day':' days')+'   /   Mon–Sun · White = complete, grey = partial, outline = missed'}};
 const form=new FormData();
 form.append('payload_json',JSON.stringify({embeds:[embed],allowed_mentions:{parse:[]}}));
 form.append('files[0]',new Blob([discord(state)],{type:'image/png'}),'activity.png');
 return form;
}
const headers={'Access-Control-Allow-Origin':'https://epic-tm.github.io','Access-Control-Allow-Headers':'authorization, apikey, x-client-info, content-type','Access-Control-Allow-Methods':'POST, OPTIONS'};
const reply=(ok,status=200)=>Response.json({ok},{headers,status});
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers});
 if(req.method!=='POST')return reply(false,405);
 const env=k=>Deno.env.get(k);
 const hook=env('DISCORD_WEBHOOK_URL'),owner=env('DISCORD_OWNER_EMAIL')?.trim().toLowerCase();
 if(!owner||!hook?.startsWith('https://discord.com/api/webhooks/'))return reply(false);
 const url=env('SUPABASE_URL'),service=env('SUPABASE_SERVICE_ROLE_KEY');
 const authorization=req.headers.get('authorization');
 if(!authorization?.startsWith('Bearer '))return reply(false,401);
 try{
   const auth=await fetch(url+'/auth/v1/user',{headers:{authorization,apikey:env('SUPABASE_ANON_KEY')}});
   if(!auth.ok)return reply(false,401);
   const user=await auth.json();
   if(!user.email_confirmed_at||user.email?.toLowerCase()!==owner)return reply(false,403);
   const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Dublin'}).format(new Date());
   const save=await fetch(url+'/rest/v1/quest_saves?select=progress&user_id=eq.'+user.id,{headers:{authorization,apikey:env('SUPABASE_ANON_KEY')}});
   if(!save.ok)return reply(false,503);
   const [row]=await save.json();
   const form=row&&payload(row.progress,date);
   if(!form)return reply(false);
   const claims=url+'/rest/v1/daily_report_delivery';
   const admin={apikey:service,Authorization:'Bearer '+service,'Content-Type':'application/json'};
   const claim=await fetch(claims,{method:'POST',headers:admin,body:JSON.stringify({owner_id:user.id,day:date})});
   if(claim.status===409)return reply(true);
   if(!claim.ok)return reply(false,503);
   const target=new URL(hook);target.searchParams.set('wait','true');
   const sent=await fetch(target,{method:'POST',body:form,redirect:'error'});
   if(!sent.ok){
     await fetch(claims+'?owner_id=eq.'+user.id+'&day=eq.'+date,{method:'DELETE',headers:admin});
   }
   return reply(sent.ok);
 }catch{return reply(false,503)}
});

