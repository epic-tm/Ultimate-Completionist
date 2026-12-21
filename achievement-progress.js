// Device progress retains the original storage IDs. Dates and counts are additive.
const achievementProgress=(()=>{
 const metaKey='uc-achievement-meta-v1';
 const key=domain=>domain==='intellectual'?'uc-intellectual-v1':'uc-sample-tree-v1:'+domain;
 const token=(domain,id)=>domain+':'+String(id);
 const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Dublin'}).format(new Date());
 function read(k,fallback){try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}}
 function saved(domain){const raw=read(key(domain),[]);return new Set(Array.isArray(raw)?raw:[])}
 function metadata(){const raw=read(metaKey,{});return raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{}}
 function records(){
  try{return (window.questStore||window.parent.questStore)?.snapshot()?.records||{}}catch{return {}}
 }
 function progress(domain,node,recordData=records()){
  const complete=saved(domain).has(node.id),entry=metadata()[token(domain,node.id)]||{},track=node.tracking||{kind:'manual'};
  const values=track.kind==='record'?Object.values(recordData||{}).filter(r=>r?.metric===track.metric&&Number.isFinite(r.value)&&r.value>0).map(r=>r.value):[];
  let value=track.kind==='record'?(values.length?(track.lower?Math.min(...values):Math.max(...values)):0):track.kind==='counter'?Math.max(0,Number(entry.value)||0):Number(complete);
  const target=track.kind==='manual'?1:track.goal;
  let ratio=track.lower?(value>0?Math.min(1,target/value):0):Math.min(1,value/target);
  return {complete,date:entry.date||null,value,target,ratio:complete?1:ratio,met:ratio>=1,kind:track.kind,unit:track.unit||'',lower:!!track.lower};
 }
 function set(domain,node,complete,value){
  const done=saved(domain),meta=metadata(),k=token(domain,node.id),entry={...(meta[k]||{})};
  if(value!==undefined)entry.value=value;
  if(complete){done.add(node.id);entry.date??=today()}
  else{done.delete(node.id);delete entry.date}
  meta[k]=entry;
  try{localStorage.setItem(metaKey,JSON.stringify(meta));localStorage.setItem(key(domain),JSON.stringify([...done]));return true}catch{return false}
 }
 function reconcile(recordData=records()){
  for(const [domain,nodes] of Object.entries(trees)){
   // Iterate until earlier prerequisites earned during this pass unlock later milestones.
   for(let pass=0;pass<nodes.length;pass++){
    let changed=false;
    for(const node of nodes){
     const result=progress(domain,node,recordData);
     if(!result.complete&&result.kind==='record'&&result.met&&(node.parent===null||saved(domain).has(node.parent))){
      if(set(domain,node,true))changed=true;
     }
    }
    if(!changed)break;
   }
  }
 }
 return {key,metaKey,saved,progress,set,reconcile,records};
})();
