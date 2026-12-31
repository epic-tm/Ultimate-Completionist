/* Current catalogue achievement collection. A completed node counts once;
   verification not reflected in the record is shown separately, never counted. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.UCCompletionCollection=api})(typeof globalThis==='undefined'?this:globalThis,function(){
'use strict';
const domains=[['physical','Physical'],['mental','Mental'],['intellectual','Intellectual'],['creative','Creative'],['technical','Technical'],['practical','Practical'],['communication','Communication'],['convergence','Convergence']];
const dateKey=v=>typeof v==='string'&&/^20\d\d-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v+'T00:00:00Z'))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v?v:null;
const dateLabel=d=>new Intl.DateTimeFormat('en-GB',{dateStyle:'long',timeZone:'UTC'}).format(new Date(d+'T00:00:00Z'));
function build(catalogue,states,progression,today){
 const known=new Map(),progress=new Map(),events=new Map(),now=dateKey(today);
 for(const a of Array.isArray(catalogue)?catalogue:[]){const id=a?.domain+'/'+a?.id;if(a?.counts!==true||a.retired||a.kind==='final'||!domains.some(d=>d[0]===a.domain)||typeof a.id!=='string'||known.has(id))continue;known.set(id,a)}
 for(const s of Array.isArray(states)?states:[])if(known.has(s?.id)&&!progress.has(s.id))progress.set(s.id,s);
 for(const x of Array.isArray(progression?.events)?progression.events:[])if(known.has(x?.id)&&!events.has(x.id))events.set(x.id,x);
 const full=known.size>0&&!!progression?.available&&!progression.partial&&[...known.keys()].every(id=>typeof progress.get(id)?.complete==='boolean');
 const groups=domains.map(([id,name])=>({id,name,total:0,earned:[],verifiedOnly:[]}));
 for(const [id,a] of known){const group=groups.find(g=>g.id===a.domain),s=progress.get(id),v=events.get(id);group.total++;
  const date=dateKey(s?.date),earnedDate=date&&(!now||date<=now)?date:null;
  const row={id,node:s?.node||v?.node||{...a,name:a.title,desc:a.requirement,symbol:a.icon},name:a.title,description:a.requirement,tier:a.tier,challenge:a.tier==='L'||a.kind==='convergence',date:earnedDate,recorded:full&&s?.complete===true,verifiedAt:v?.verified?dateKey(v.verifiedAt||(v.source==='verified'?v.date:null)):null};
  if(row.verifiedAt&&now&&row.verifiedAt>now)row.verifiedAt=null;
  if(full&&s?.complete===true)group.earned.push(row);
  else if(v?.verified===true&&row.verifiedAt&&(!now||row.verifiedAt<=now))group.verifiedOnly.push({...row,date:null});
 }
 return {known:full,available:!!progression?.available,partial:!!progression?.partial,groups,total:groups.reduce((n,g)=>n+g.total,0),earned:groups.reduce((n,g)=>n+g.earned.length,0),verifiedOnly:groups.flatMap(g=>g.verifiedOnly),domainTotal:groups.slice(0,7).reduce((n,g)=>n+g.total,0)};
}
const el=(p,tag,cls='',str='')=>{let e=document.createElement(tag);e.className=cls;e.textContent=str;p.append(e);return e};
function mount(host,opts){
 const model=build(opts.catalogue,opts.states,opts.progression,opts.today);host.replaceChildren();const root=el(host,'div','ucCollection');
 const head=el(root,'div','ucCollectionHead');el(head,'h2','','Achievement Collection');el(head,'span','ucCollectionTotal',model.known?`${model.earned} / ${model.total} earned`:`— / ${model.total} earned`);
 el(root,'p','ucCollectionNote',model.known?`${model.domainTotal} across seven domains · ${model.groups[7].total} Convergence achievements`:'Recorded achievement data unavailable.');
 if(model.known&&!model.earned)el(root,'p','ucCollectionNotice','No achievements earned yet.');
 const surface=model.known&&model.earned?el(root,'div','ucCollectionSurface'):null;
 const tooltip=el(host,'div','ucCollectionTooltip');tooltip.hidden=true;tooltip.id='ucCollectionTip';tooltip.setAttribute('role','tooltip');
 let anchor=null,pinned=false;
 const hide=()=>{if(anchor){anchor.removeAttribute('aria-describedby');anchor.setAttribute('aria-expanded','false')}anchor=null;pinned=false;tooltip.hidden=true};
 const position=()=>{if(!anchor||!anchor.isConnected||tooltip.hidden)return hide();const a=anchor.getBoundingClientRect();if(a.bottom<0||a.top>innerHeight)return hide();const w=tooltip.offsetWidth,h=tooltip.offsetHeight;tooltip.style.left=Math.max(8,Math.min(innerWidth-w-8,a.left))+'px';tooltip.style.top=Math.max(8,Math.min(innerHeight-h-8,a.bottom+8+h<innerHeight?a.bottom+8:a.top-h-8))+'px'};
 function show(b,row,sticky=false){if(anchor!==b)hide();anchor=b;pinned=sticky||pinned;tooltip.replaceChildren();tooltip.dataset.frame=row.challenge?'challenge':'standard';const icon=el(tooltip,'span','ucCollectionTooltipIcon');opts.iconFor(icon,row.node);
  const copy=el(tooltip,'div','ucCollectionTipCopy');el(copy,'strong','ucCollectionTipName',row.name);el(copy,'p','',row.description||'');
  const meta=[row.tier==='L'?'Legendary':row.tier?'Tier '+row.tier:'',row.date?'Recorded completion '+dateLabel(row.date):row.recorded?'Completion date unavailable':'',row.verifiedAt?'Verified '+dateLabel(row.verifiedAt):''].filter(Boolean);
  if(meta.length)el(copy,'small','ucCollectionTipMeta',meta.join(' · '));
  tooltip.hidden=false;b.setAttribute('aria-describedby',tooltip.id);b.setAttribute('aria-expanded','true');position();
 }
 function tile(list,row){const b=el(list,'button','ucCollectionFrame');b.type='button';b.dataset.achievement=row.id;b.dataset.frame=row.tier==='L'?'legendary':row.challenge?'challenge':'standard';b.dataset.legendary=String(row.tier==='L');b.setAttribute('aria-label',row.name+(row.tier==='L'?', Legendary':'')+(row.date?', recorded completion '+dateLabel(row.date):'')+(row.verifiedAt?', verified '+dateLabel(row.verifiedAt):''));b.setAttribute('aria-expanded','false');const frame=el(b,'span','ucCollectionNativeFrame');opts.iconFor(frame,row.node);
  b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!pinned)show(b,row)};b.onpointerleave=()=>{if(!pinned&&document.activeElement!==b&&anchor===b)hide()};
  b.onfocus=()=>show(b,row);b.onblur=()=>{if(anchor===b)hide()};b.onclick=e=>{if(anchor===b&&pinned)hide();else show(b,row,true)};b.onkeydown=e=>{if(e.key==='Escape'&&anchor===b){e.preventDefault();e.stopPropagation();hide()}};return b;
 }
 for(const g of surface?model.groups:[]){if(g.id==='convergence'&&!g.earned.length)continue;const section=el(surface,'div','ucCollectionGroup');section.dataset.domain=g.id;const title=el(section,'div','ucCollectionGroupHead');el(title,'h3','',g.name);if(g.id==='convergence')el(title,'span','ucCollectionCross','Cross-domain');el(title,'span','ucCollectionCount',`${model.known?g.earned.length:'—'} / ${g.total}`);if(g.earned.length){const list=el(section,'div','ucCollectionIcons');for(const row of g.earned)tile(list,row)}}
 if(model.verifiedOnly.length){const verified=el(root,'div','ucCollectionVerified');el(verified,'h3','','Verified approvals');el(verified,'p','ucCollectionNote','Approved separately; not included in recorded completion.');const list=el(verified,'div','ucCollectionIcons');for(const row of model.verifiedOnly)tile(list,row)}
 function outside(e){if(anchor&&!anchor.contains(e.target))hide()}
 document.addEventListener('pointerdown',outside,true);window.addEventListener('resize',position);document.addEventListener('scroll',position,true);
 return {model,destroy(){hide();document.removeEventListener('pointerdown',outside,true);window.removeEventListener('resize',position);document.removeEventListener('scroll',position,true);tooltip.remove()}};
}
 return {build,mount};
});
