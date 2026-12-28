// The core catalogue has its own save namespace. Sample data is left intact.
const achievementProgress=(()=>{
 const key=domain=>{
  const account=window.parent.UC||window.UC;
  return 'uc-core-v1:'+domain+(account?.self?.role==='Founder'?'':':'+(account?.uid||'guest-v2'));
 };
 const canTrack=()=>{
  const host=window.parent||window,account=host.UC||window.UC;
  const policy=host.ucAchievementRelease||window.ucAchievementRelease;
  return policy?policy.achievements(account):Boolean(account?.uid&&['Founder','Admin','Verifier','Member'].includes(account?.self?.role));
 };
 const roman=['–','I','II','III','IV','V','VI','VII'];
 function rank(ratio){return roman[1+[.1,.25,.4,.6,.8,1].filter(t=>ratio>=t).length]}
 function records(){try{return (window.questStore||window.parent.questStore)?.snapshot()?.records||{}}catch{return {}}}
 function read(domain){try{return JSON.parse(localStorage.getItem(key(domain)))||{}}catch{return {}}}
 function progress(domain,node,data=records(),saved){
  if(node.kind==='final'){
   const complete=Object.entries(trees).every(([d,items])=>items.filter(n=>n.kind!=='final').every(n=>progress(d,n,data,saved).complete));
   return {value:Number(complete),n:Number(complete),max:1,complete,ratio:Number(complete),kind:'manual'};
  }
  const t=node.tracking,entry=(saved===undefined?(read(domain)[node.id]||(window.parent.UC||window.UC)?.self?.profile?.progress?.entries?.[domain+"/"+node.id]):saved[domain+"/"+node.id])||{};
  let value=Number(entry.value)||0;
  if(t.kind==='record'){
   for(const r of Object.values(data))if(r.metric===t.metric&&Number.isFinite(r.value)&&r.value>0)
    value=value?(t.lower?Math.min(value,r.value):Math.max(value,r.value)):r.value;
  }
  const max=t.levels?.length||1;
  const n=t.levels?t.levels.filter(goal=>value>0&&(t.lower?value<=goal:value>=goal)).length:Number(!!value);
  return {value,n,max,complete:n===max,ratio:n/max,date:entry.date,kind:t.kind};
 }
 function set(domain,node,value){
  if(!canTrack()||node.kind==='final')return false;
  const store=read(domain),t=node.tracking;
  const complete=t.levels?(value>0&&(t.lower?value<=t.goal:value>=t.goal)):!!value;
  store[node.id]={value,date:complete?store[node.id]?.date||(window.questStore||window.parent.questStore)?.today()||new Intl.DateTimeFormat('sv-SE').format(new Date()):null};
  try{localStorage.setItem(key(domain),JSON.stringify(store));return true}catch{return false}
 }
 function reconcile(data=records()){
  if(!canTrack())return;
  for(const [domain,items] of Object.entries(trees))for(const item of items)if(item.tracking.kind==='record'){
   const p=progress(domain,item,data);
   if(p.value&&p.value!==read(domain)[item.id]?.value)set(domain,item,p.value);
  }
 }
 function summary(domain,data=records(),saved){
  const items=(trees[domain]||[]).filter(n=>n.kind!=='final').map(n=>progress(domain,n,data,saved));
  const n=items.reduce((a,b)=>a+b.n,0),total=items.reduce((a,b)=>a+b.max,0);
  return {n,total,ratio:total?n/total:0,finished:items.filter(i=>i.complete).length};
 }
 function publicEntries(){return Object.entries(typeof ucLegacyTrees==='undefined'?trees:Object.fromEntries([...new Set([...Object.keys(trees),...Object.keys(ucLegacyTrees)])].map(d=>[d,[...(ucLegacyTrees[d]||[]),...(trees[d]||[])]]))).flatMap(([domain,nodes])=>{const store=read(domain);return nodes.filter(n=>n.kind!=='final'&&Object.hasOwn(store,n.id)).map(n=>({domain,item:n.id,value:Number(store[n.id].value)||0,date:store[n.id].date||null}))})}
 return {key,canTrack,publicEntries,progress,set,reconcile,records,summary,roman,rank};
})();

