import {deflateSync} from "node:zlib";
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
const u32=n=>[n>>>24,n>>>16&255,n>>>8&255,n&255];
function chunk(name,bytes){
 const body=[...new TextEncoder().encode(name),...bytes];
 let crc=-1;
 for(const byte of body){
   crc^=byte;
   for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
 }
 return [...u32(bytes.length),...body,...u32(~crc)];
}
function picture(rates,date){
 const pad=(7-new Date(date).getUTCDay())%7;
 const rows=[];
 for(let y=0;y<140;y++){
   rows.push(0);
   for(let x=0;x<240;x++){
     const n=83-pad-(Math.floor(x/20)*7+Math.floor(y/20));
     const d=new Date(Date.parse(date)-n*86400000).toISOString().slice(0,10);
     const value=rates.get(d);
     rows.push(x%20<2||y%20<2||n<0?16:value===undefined?31:Math.round(52+203*value));
   }
 }
 return new Uint8Array([137,80,78,71,13,10,26,10,...chunk('IHDR',[...u32(240),...u32(140),8,0,0,0,0]),...chunk('IDAT',deflateSync(new Uint8Array(rows))),...chunk('IEND',[])]);
}
function payload(data,date){
 const rates=new Map();
 let total=0,hits=0,run=0,best=0,last;
 for(const d of Object.keys(data.plans||{}).sort()){
   if(d>date)continue;
   const tasks=data.plans[d].Dailies;
   if(!tasks.length)continue;
   const count=tasks.filter(n=>data.history[d]?.includes(n.toLowerCase())).length;
   total+=tasks.length;hits+=count;rates.set(d,count/tasks.length);
   run=count===tasks.length?(Date.parse(d)-last===86400000?run+1:1):0;
   best=Math.max(best,run);last=Date.parse(d);
 }
 if(rates.get(date)!==1)return;
 const tasks=data.plans[date].Dailies;
 const lines=tasks.map(n=>{
   const result=data.results?.[date+':'+n.toLowerCase()];
   return '✓ '+n+' · '+questStats(data,n,date).streak+' days'+(result?' · '+result:'');
 });
 const embed={title:'Daily completion · '+tasks.length+'/'+tasks.length,color:0xeeeeee,
 description:date+'\n\n'+lines.join('\n').slice(0,3800),
 fields:[{name:'Perfect days',value:run+' in a row · Best '+best+' · '+Math.round(100*hits/total)+'% of tasks completed'},{name:'Activity · 12 weeks',value:'Monday to Sunday, top to bottom'}],
 image:{url:'attachment://activity.png'}};
 const form=new FormData();
 form.append('payload_json',JSON.stringify({embeds:[embed],allowed_mentions:{parse:[]}}));
 form.append('files[0]',new Blob([picture(rates,date)],{type:'image/png'}),'activity.png');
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
