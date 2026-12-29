/* Presentation only: routine windows never change the underlying quest dates, IDs or check-ins. */
(function(root){
  const defaults=Object.freeze({morning:'06:00',daytime:'08:00',night:'21:00'});
  const phases=['morning','daytime','night'];
  const parse=value=>typeof value==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(value)?Number(value.slice(0,2))*60+Number(value.slice(3)):NaN;
  function valid(value){
    if(!value||typeof value!=='object')return false;
    const [a,b,c]=phases.map(p=>parse(value[p]));
    return Number.isFinite(a)&&Number.isFinite(b)&&Number.isFinite(c)&&a<b&&b<c;
  }
  function timeFor(date,zone){
    const pieces=new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(date);
    return Number(pieces.find(p=>p.type==='hour').value)*60+Number(pieces.find(p=>p.type==='minute').value);
  }
  function current(date,zone,value){
    const windows=valid(value)?value:defaults;
    const t=timeFor(date,zone);
    if(t<parse(windows.morning)||t>=parse(windows.night))return 'night';
    return t<parse(windows.daytime)?'morning':'daytime';
  }
  function taskPhase(name,configured){
    if(phases.includes(configured))return configured;
    const normalized=String(name).toLowerCase();
    if(['wake up and hygiene','stretching','wake up','hygiene','make the bed','breakfast'].includes(normalized))return 'morning';
    if(['prepare for tomorrow','night routine','sleep','bedtime','tidy room'].includes(normalized))return 'night';
    return 'daytime';
  }
  const api=Object.freeze({defaults,phases:Object.freeze(phases),valid,current,taskPhase});
  root.dashboardRoutines=api;
  if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='object'?window:globalThis);
