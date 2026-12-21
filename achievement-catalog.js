// Published definitions only. The client cannot change catalog rows.
const achievementCatalog=(()=>{
 const endpoint='https://dxelvzanfkecqmwywlis.supabase.co'+'/rest/v1/achievement_core?select=domain,entries';
 const key='sb_publishable_sYQwqszgirLj8nBoy8lsuA_Pnzd68Kc';
 let loaded=false;
 const cacheKey="uc-achievement-catalog-v070";
 const valid=(domain,items)=>{
  if(!Array.isArray(items)||items.length!==14||items.filter(n=>n.tracking?.kind==="manual").length!==7)return false;
  const ids=new Map();
  for(const n of items){
   if(!n||!['string','number'].includes(typeof n.id)||ids.has(n.id)||typeof n.name!=='string'||typeof n.desc!=='string'||!['manual','counter','record'].includes(n.tracking?.kind)||!Array.isArray(n.guide)||!n.guide.every(g=>typeof g==='string'))return false;
   if(n.tracking.kind!=='manual'&&(!Number.isFinite(n.tracking.goal)||n.tracking.goal<=0))return false;
   if(n.tracking.kind==='record'&&(!Number.isInteger(n.tracking.metric)||n.tracking.metric<0||n.tracking.metric>5))return false;
   if(n.legacy||n.parent!==null||typeof n.id!=='string'||!/^[a-z0-9-]+$/.test(n.id))return false;
   const t=n.tracking;
   if(t.kind==='manual'&&t.levels)return false;
   if(t.kind!=='manual'&&(!Array.isArray(t.levels)||t.levels.length!==7||t.goal!==t.levels[6]||!t.levels.every((v,i)=>Number.isFinite(v)&&v>0&&(!i||(t.lower?v<t.levels[i-1]:v>t.levels[i-1])))))return false;
   if(!n.legacy&&(!Object.hasOwn(shapes,n.symbol)||!/^#[0-9a-f]{6}$/i.test(n.color)))return false;
   ids.set(n.id,n);
  }
  for(const n of items){
   const seen=new Set([n.id]);let parent=n.parent;
   while(parent!==null){
    if(!ids.has(parent)||seen.has(parent))return false;
    seen.add(parent);parent=ids.get(parent).parent;
   }
  }
  return true;
 };
 const normalize=v=>Array.isArray(v)?v.map(normalize):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,normalize(v[k])])):v;
 function install(rows){
  if(!Array.isArray(rows)||!rows.length)return null;
  const incoming=new Map(rows.map(r=>[r.domain,r.entries]));
  if(!categories.every(c=>valid(c.id,incoming.get(c.id))))return null;
  const changed=categories.some(c=>JSON.stringify(normalize(trees[c.id]))!==JSON.stringify(normalize(incoming.get(c.id))));
  if(changed)for(const c of categories)trees[c.id]=incoming.get(c.id);
  return changed;
 }
 try{install(JSON.parse(localStorage.getItem(cacheKey)||'null'))}catch{}
 async function refresh(){
  try{
   const response=await fetch(endpoint,{headers:{apikey:key},signal:AbortSignal.timeout(6000),cache:'no-store'});
   if(!response.ok)throw Error('catalog unavailable');
   const rows=await response.json(),changed=install(rows);
   if(changed===null)return false;
   try{localStorage.setItem(cacheKey,JSON.stringify(rows))}catch{}
   const update=changed||!loaded;loaded=true;
   if(update)window.dispatchEvent(new Event('achievementcatalog'));
   return true;
  }catch{return false}
 }
 return {refresh,get loaded(){return loaded}};
})();
