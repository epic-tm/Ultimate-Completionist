/* Private, device-local practice tracking. Never included in public progress,
   claims, mastery, rankings or the existing synchronized completion records. */
const achievementMastery=(()=>{
 const scope=()=>{try{return (window.parent.UC||window.UC)?.uid||'guest'}catch{return 'guest'}};
 const key=()=> 'uc-learning-notes-v1:'+scope();
 function read(){try{const x=JSON.parse(localStorage.getItem(key()));return x&&typeof x==='object'&&!Array.isArray(x)?x:{}}catch{return {}}}
 function get(domain,id){const n=read()[domain+'/'+id];return n&&typeof n==='object'?{pin:n.pin===true,partial:Number.isInteger(n.partial)&&n.partial>=0&&n.partial<100?n.partial:0,history:Array.isArray(n.history)?n.history.filter(e=>e&&['practice','earned','undone'].includes(e.type)).slice(-60):[]}:{pin:false,partial:0,history:[]}}
 function write(domain,id,change,event){
  if(!achievementProgress.canTrack())return false;
  const all=read(),idKey=domain+'/'+id,before=get(domain,id);
  const next={...before,...change};
  if(!Number.isInteger(next.partial)||next.partial<0||next.partial>99)return false;
  if(event){next.history=[...before.history,{type:event,value:next.partial,at:new Date().toISOString(),day:(window.questStore||window.parent.questStore)?.today?.()||new Intl.DateTimeFormat('sv-SE').format(new Date())}].slice(-60)}
  all[idKey]=next;
  try{localStorage.setItem(key(),JSON.stringify(all));return true}catch{return false}
 }
 function togglePin(domain,id){return write(domain,id,{pin:!get(domain,id).pin})}
 function partial(domain,id,value){if(get(domain,id).partial===value)return true;return write(domain,id,{partial:value},'practice')}
 return {key,get,partial,togglePin,completion:(d,i,done)=>write(d,i,{},done?'earned':'undone')};
})();
