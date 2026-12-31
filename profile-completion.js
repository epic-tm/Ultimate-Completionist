/* Completion V5: data-driven diagnostic instrument, private review-only.
 * Existing catalogue summary is supplied by the profile; this module never
 * reads account records, counts milestones, writes progress or calls a backend.
 */
(function(global){
'use strict';
const AXES=Object.freeze([
 ['PHY','Physical'],['MEN','Mental'],['INT','Intellectual'],['CRE','Creative'],
 ['TEC','Technical'],['PRA','Practical'],['COM','Communication']
].map(([abbr,name])=>Object.freeze({abbr,name,key:name.toLowerCase()})));
const P=Object.freeze({x:110,y:91,r:64,labelR:76});
const pct=(n,total)=>Number.isInteger(n)&&Number.isInteger(total)&&total>0&&n>=0&&n<=total?100*n/total:null;
function validateEntry(e){
 if(!e||!Number.isInteger(e.n)||!Number.isInteger(e.total)||pct(e.n,e.total)===null)return null;
 return Object.freeze({n:e.n,total:e.total,percent:pct(e.n,e.total)});
}
function snapshot(input){
 const list=Array.isArray(input?.domains)?input.domains:[];
 const domains=AXES.map(axis=>{
  const matches=list.filter(e=>String(e?.name||'').trim().toLowerCase()===axis.key);
  return Object.freeze({...axis,...(matches.length===1?validateEntry(matches[0])||{}:{}),available:matches.length===1&&!!validateEntry(matches[0])});
 });
 const total=validateEntry(input?.overall);
 return Object.freeze({domains:Object.freeze(domains),overall:total});
}
function point(i,ratio,r=P.r){
 const f=Math.max(0,Math.min(1,ratio)),a=i*Math.PI*2/7-Math.PI/2;
 return [P.x+Math.cos(a)*r*f,P.y+Math.sin(a)*r*f];
}
function geometry(model,progress=1){
 if(!model||model.domains.some(d=>!d.available))return null;
 return model.domains.map((d,i)=>point(i,d.percent/100*progress));
}
function pointsText(points){return (points||[]).map(([x,y])=>x.toFixed(3)+','+y.toFixed(3)).join(' ')}
const ease=t=>1-Math.pow(1-Math.max(0,Math.min(1,t)),3);
const textPct=v=>v==null?'—':v.toFixed(2)+'%';
const svgNS='http://www.w3.org/2000/svg';
function el(tag,cls,parent,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;if(parent)parent.append(n);return n}
function svg(tag,attrs,parent){const n=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs||{}))n.setAttribute(k,String(v));if(parent)parent.append(n);return n}
function anglePoint(i,r){const a=i*Math.PI*2/7-Math.PI/2;return [P.x+r*Math.cos(a),P.y+r*Math.sin(a)]}
const lerp=(a,b,t)=>a+(b-a)*t;
function formatCount(n,total){return n==null||total==null?'PROGRESSION UNAVAILABLE':n+' / '+total+' ACHIEVEMENTS'}
let current=null;
function controller(key){
 const root=el('div','ucCompletionV5');root.setAttribute('role','region');root.setAttribute('aria-label','Completion diagnostic');
 const bezel=el('div','ucCompletionBezel',root),head=el('div','ucCompletionHead',bezel);
 el('h3','ucCompletionTitle',head,'Completion');el('span','ucCompletionDomainNumber',head,'07 Domains');
 const display=el('div','ucCompletionDisplay',bezel),scope=el('div','ucCompletionScope',display);
 const chart=svg('svg',{viewBox:'0 0 220 182',class:'ucCompletionRadar',role:'group','aria-label':'Completion by seven domains'},scope);
 const grid=svg('g',{class:'ucCompletionGrid','aria-hidden':'true'},chart);
 for(const level of [.25,.5,.75,1])svg('polygon',{points:pointsText(AXES.map((_,i)=>point(i,level))),class:level===1?'ucCompletionGridOuter':''},grid);
 const radials=svg('g',{'aria-hidden':'true',class:'ucCompletionRadials'},chart);
 const radialLines=AXES.map((a,i)=>{const [x,y]=point(i,1);return svg('line',{x1:P.x,y1:P.y,x2:x,y2:y},radials)});
 const dataLayer=svg('g',{class:'ucCompletionData','aria-hidden':'true'},chart);
 const polygon=svg('polygon',{points:'',class:'ucCompletionPolygon'},dataLayer);
 const dots=AXES.map(()=>svg('circle',{cx:P.x,cy:P.y,r:2.6,class:'ucCompletionDot'},dataLayer));
 const interaction=svg('g',{class:'ucCompletionAxes'},chart);
 const tooltip=el('div','ucCompletionTooltip',scope);tooltip.hidden=true;tooltip.setAttribute('role','tooltip');
 const buttons=AXES.map((axis,i)=>{
  const g=svg('g',{class:'ucCompletionAxis',tabindex:'0',role:'button','aria-pressed':'false','aria-label':axis.name},interaction);
  const title=svg('title',{},g);
  // A full angular sector (plus a label plate) is the same hit target as the
  // axis and abbreviation. No additional visible selector controls.
  const a=anglePoint(i-.5,87),b=anglePoint(i+.5,87),mid=anglePoint(i,87),innerA=anglePoint(i-.5,12),innerB=anglePoint(i+.5,12);
  svg('path',{d:'M'+innerA.join(' ')+' L'+a.join(' ')+' Q'+mid.join(' ')+' '+b.join(' ')+' L'+innerB.join(' ')+' Z',class:'ucCompletionSector'},g);
  const [x,y]=anglePoint(i,P.labelR);
  svg('rect',{x:x-22,y:y-15,width:44,height:30,rx:3,class:'ucCompletionLabelFocus'},g);
  const tx=svg('text',{x,y:y+3.4,'text-anchor':'middle',class:'ucCompletionAxisLabel'},g);tx.textContent=axis.abbr;
  g.addEventListener('mouseenter',()=>showTooltip(i));g.addEventListener('mouseleave',hideTooltip);
  g.addEventListener('focus',()=>showTooltip(i));g.addEventListener('blur',hideTooltip);
  g.addEventListener('click',()=>select(i));
  g.addEventListener('keydown',e=>{
   if(e.key==='Enter'||e.key===' '){e.preventDefault();select(i)}
   else if(e.key==='Escape'){e.preventDefault();select(null)}
   else if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp','Home','End'].includes(e.key)){
    e.preventDefault();let next=e.key==='Home'?0:e.key==='End'?6:(i+(e.key==='ArrowRight'||e.key==='ArrowDown'?1:6))%7;buttons[next].g.focus()
   }
  });
  return {g,title,tx}
 });
 const readout=el('div','ucCompletionReadout',display);
 const label=el('div','ucCompletionReadoutLabel',readout,'Total Completion');
 const number=el('div','ucCompletionPercent',readout);number.setAttribute('aria-hidden','true');const digits=el('span','ucCompletionDigits',number,'—'),unit=el('span','ucCompletionPercentUnit',number,'%');
 const track=el('div','ucCompletionTrack',readout);track.setAttribute('role','progressbar');track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax','100');track.setAttribute('aria-label','Overall completion');
 const fill=el('span','ucCompletionFill',track);
 const count=el('div','ucCompletionCount',readout);count.setAttribute('aria-hidden','true');const countValue=el('span','ucCompletionCountValue',count,'—');const countWords=el('span','ucCompletionCountWords',count);el('strong','',countWords,'Achievements');el('span','ucCompletionCountSuffix',countWords,'Completed');
 const live=el('div','ucCompletionLive',readout);live.setAttribute('role','status');live.setAttribute('aria-live','polite');live.setAttribute('aria-atomic','true');
 const view=el('button','ucCompletionView',readout,'View Statistics');view.type='button';view.onclick=()=>typeof route==='function'&&route(selected===null?null:AXES[selected].key);
 const scan=el('div','ucCompletionScan',display);scan.setAttribute('aria-hidden','true');scan.hidden=true;
 const footer=el('div','ucCompletionFooter',bezel);el('span','ucCompletionSystem',footer,'Human Potential System');el('span','ucCompletionFooterStripes',footer).setAttribute('aria-hidden','true');
 const mq=global.matchMedia('(prefers-reduced-motion: reduce)');
 let model=snapshot(null),route=null,selected=null,activated=false,visible=false,raf=0,mode=null,observer=null,host=null,last=null,signature='',disposed=false;
 function target(){return selected===null?model.overall:model.domains[selected]?.available?model.domains[selected]:null}
 function updateAxis(){
  buttons.forEach(({g,title},i)=>{
   const d=model.domains[i],desc=d.available?d.name+' — '+textPct(d.percent)+' · '+d.n+' of '+d.total+' achievements':d.name+' — completion unavailable';
   g.setAttribute('aria-label',desc);g.setAttribute('aria-pressed',String(selected===i));g.classList.toggle('is-selected',selected===i);
   radialLines[i].classList.toggle('is-selected',selected===i);title.textContent=desc
  })
 }
 function showTooltip(i){
  if(matchMedia('(hover:none)').matches&&!buttons[i].g.matches(':focus-visible'))return;
  const d=model.domains[i];tooltip.textContent=d.available?d.name+' · '+textPct(d.percent)+' · '+d.n+'/'+d.total:d.name+' · unavailable';tooltip.hidden=false
 }
 function hideTooltip(){tooltip.hidden=true}
 function renderRadar(t=1){
  const pts=geometry(model,t);dataLayer.style.visibility=pts?'visible':'hidden';
  if(!pts){polygon.setAttribute('points','');return}
  polygon.setAttribute('points',pointsText(pts));pts.forEach(([x,y],i)=>{dots[i].setAttribute('cx',x.toFixed(3));dots[i].setAttribute('cy',y.toFixed(3))})
 }
 function displayValue(value,completed,total,final=false){
  digits.textContent=value==null?'—':value.toFixed(2);unit.hidden=value==null;fill.style.width=(value==null?0:Math.max(0,Math.min(100,value)))+'%';countValue.textContent=completed==null||total==null?'—':completed+' / '+total;countWords.querySelector('.ucCompletionCountSuffix').textContent=completed==null?'Unavailable':'Completed';
  last={value,completed,total};
  if(final){
   track.setAttribute('aria-label',(selected===null?'Overall':AXES[selected].name)+' completion');
   if(value==null)track.removeAttribute('aria-valuenow');else track.setAttribute('aria-valuenow',value.toFixed(2));
   live.textContent=label.textContent+': '+(value==null?'Progression unavailable':textPct(value)+', '+completed+' of '+total+' achievements')
  }
 }
 function finalValue(){
  const t=target();label.textContent=selected===null?'Total Completion':AXES[selected].name;
  displayValue(t?.percent??null,t?.n??null,t?.total??null,true)
 }
 function stop(settle){
  if(raf)cancelAnimationFrame(raf);raf=0;mode=null;scan.hidden=true;
  if(settle){renderRadar(1);finalValue()}
 }
 function isInView(){
  if(document.hidden||!root.isConnected||disposed||root.closest('[inert], [aria-hidden=true]')||getComputedStyle(root).visibility==='hidden')return false;
  const r=root.getBoundingClientRect(),scroll=root.closest('#pScroll')?.getBoundingClientRect();
  const x1=Math.max(0,r.left,scroll?.left??0),x2=Math.min(innerWidth,r.right,scroll?.right??innerWidth);
  const y1=Math.max(0,r.top,scroll?.top??0),y2=Math.min(innerHeight,r.bottom,scroll?.bottom??innerHeight);
  return r.width>0&&r.height>0&&Math.max(0,x2-x1)*Math.max(0,y2-y1)>=r.width*r.height*.18
 }
 function activate(){
  if(activated||!isInView())return;activated=true;
  if(mq.matches){renderRadar(1);finalValue();return}
  const t=target(),start=performance.now(),duration=1000;mode='activate';
  scan.hidden=false;scan.style.transform='translateY(0px)';renderRadar(0);
  displayValue(t?0:null,t?0:null,t?.total??null,false);
  function frame(now){
   if(!isInView()||mq.matches||disposed){stop(true);return}
   const elapsed=Math.max(0,now-start),progress=ease(elapsed/duration);
   renderRadar(progress);
   displayValue(t?t.percent*progress:null,t?Math.min(t.n,Math.floor(t.n*progress)):null,t?.total??null,false);
   if(elapsed<650){scan.style.transform='translateY('+Math.max(0,display.clientHeight-2)*Math.min(1,elapsed/650)+'px)'}else scan.hidden=true;
   if(elapsed>=duration){stop(true);return}raf=requestAnimationFrame(frame)
  }
  raf=requestAnimationFrame(frame)
 }
 function select(i){
  if(i!==null&&(!Number.isInteger(i)||i<0||i>6))return;
  const desired=i===selected?null:i;
  if(i===null&&selected===null)return;
  stop(false);activated=true;selected=desired;updateAxis();renderRadar(1);label.textContent=selected===null?'Total Completion':AXES[selected].name;
  const t=target(),from=last;if(mq.matches||!isInView()||!t||!from||from.value==null){finalValue();return}
  const start=performance.now(),duration=250;mode='switch';
  const fromCount=Math.max(0,Math.min(t.total,from.completed||0));
  function frame(now){
   if(!isInView()||mq.matches||disposed){stop(true);return}
   const progress=ease((now-start)/duration);
   displayValue(lerp(from.value,t.percent,progress),Math.min(t.total,Math.max(0,Math.round(lerp(fromCount,t.n,progress)))),t.total,false);
   if(now-start>=duration){stop(true);return}raf=requestAnimationFrame(frame)
  }raf=requestAnimationFrame(frame)
 }
 function update(data){
  const next=snapshot(data),nextSignature=JSON.stringify(next);route=data?.onViewStatistics;
  if(nextSignature===signature)return;signature=nextSignature;model=next;updateAxis();
  if(activated){stop(true);return}
  renderRadar(mq.matches?1:0);
  const t=target();
  if(mq.matches)finalValue();else displayValue(t?0:null,t?0:null,t?.total??null,false);
  if(isInView())activate()
 }
 function attach(nextHost,data){
  if(host!==nextHost){host=nextHost;host.replaceChildren(root);observer?.disconnect();visible=false;
   if(typeof IntersectionObserver==='function'){observer=new IntersectionObserver(entries=>{
    const item=entries.find(x=>x.target===root);if(!item)return;
    visible=item.isIntersecting&&item.intersectionRatio>=.18;
    probeVisibility()
   },{threshold:[0,.18]});observer.observe(root)}
   else{visible=true;activate()}
  }update(data);probeVisibility();if(!activated)requestAnimationFrame(probeVisibility)
 }
 // The outer profile may become visible after IntersectionObserver
 // reports unchanged geometry. React to actual scene visibility, native scroll
 // and resize events; no persistent polling or idle animation.
 const profileRoot=document.querySelector('#profile'),scrollRoot=profileRoot?.querySelector('#pScroll');
 function probeVisibility(){if(disposed||activated&&!raf)return;if(isInView())activate();else if(raf)stop(true)}
 const sceneObserver=profileRoot&&typeof MutationObserver==='function'?new MutationObserver(()=>{probeVisibility();if(!activated)requestAnimationFrame(probeVisibility)}):null;
 sceneObserver?.observe(profileRoot,{attributes:true,attributeFilter:['aria-hidden','inert','style','class']});
 profileRoot?.addEventListener('transitionend',probeVisibility);scrollRoot?.addEventListener('scroll',probeVisibility,{passive:true});global.addEventListener('resize',probeVisibility,{passive:true});
 const hiddenHandler=()=>{if(document.hidden&&raf)stop(true);else if(!document.hidden)probeVisibility()};
 const motionHandler=()=>{if(mq.matches){stop(true);if(isInView())activated=true}else if(isInView())activate()};
 document.addEventListener('visibilitychange',hiddenHandler);mq.addEventListener?.('change',motionHandler);
 function dispose(){disposed=true;observer?.disconnect();sceneObserver?.disconnect();profileRoot?.removeEventListener('transitionend',probeVisibility);scrollRoot?.removeEventListener('scroll',probeVisibility);global.removeEventListener('resize',probeVisibility);stop(false);document.removeEventListener('visibilitychange',hiddenHandler);mq.removeEventListener?.('change',motionHandler);root.remove()}
 return {key,attach,dispose,root};
}
function mount(host,input){
 if(!host||typeof host.replaceChildren!=='function')return null;
 const key=input?.memberKey??'guest';
 if(!current||current.key!==key){current?.dispose();current=controller(key)}
 current.attach(host,input);return current.root
}
const api=Object.freeze({axes:AXES,pct,snapshot,point,geometry,pointsText,mount,dispose:()=>{current?.dispose();current=null}});
if(typeof module==='object'&&module.exports)module.exports=api;
else global.UCCompletionV5=api
})(typeof window==='object'?window:globalThis);

