/* Read-only Most Recent projection of existing canonical progression.
   No preference capability, no award writes, no network/local storage. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.UCRecordedDisplay=api})(typeof globalThis==='undefined'?this:globalThis,function(){
'use strict';
function dateOnly(v){if(typeof v!=='string'||!/^20\d\d-\d\d-\d\d$/.test(v))return null;const t=Date.parse(v+'T00:00:00Z');return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===v?v:null}
function read(source,catalogue,today){
 const unavailable={available:false,entries:[]},now=dateOnly(today);
 if(!source?.available||source.partial||!now||!Array.isArray(source.states)||!Array.isArray(source.events)||!Array.isArray(catalogue))return unavailable;
 const order=new Map(),canonical=new Map();
 for(const a of catalogue){if(!a||a.counts!==true||a.retired||a.kind==='final'||typeof a.domain!=='string'||typeof a.id!=='string')continue;const key=a.domain+'/'+a.id;if(!canonical.has(key)){order.set(key,order.size);canonical.set(key,a)}}
 if(!canonical.size)return unavailable;
 const states=new Map();
 for(const s of source.states){if(!s||!canonical.has(s.id)||states.has(s.id)||typeof s.complete!=='boolean')continue;states.set(s.id,s)}
 if(states.size!==canonical.size)return unavailable;
 const known=new Map();
 for(const e of source.events){
  const s=states.get(e?.id),a=canonical.get(e?.id);
  if(!s||!a||known.has(e.id)||!s.complete||e.source!=='recorded'||!dateOnly(e.date)||e.date!==s.date||e.date>now||!s.node||s.node.id!==a.id||s.node.kind==='final'||s.node.retired)continue;
  const verifiedAt=e.verified===true&&dateOnly(e.verifiedAt)&&e.verifiedAt<=now?e.verifiedAt:null;
  known.set(e.id,{id:e.id,date:e.date,source:'recorded',verified:!!verifiedAt,verifiedAt,node:s.node,name:s.node.name,description:s.node.desc,domain:s.domain,challenge:a.tier==='L'||a.kind==='convergence'});
 }
 const entries=[...known.values()].sort((a,b)=>b.date.localeCompare(a.date)||order.get(a.id)-order.get(b.id));
 return {available:true,entries};
}
function recent(source,catalogue,today){const all=read(source,catalogue,today);return {available:all.available,entries:all.entries.slice(0,10)}}
return Object.freeze({dateOnly,read,recent})
});
