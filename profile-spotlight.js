/* Achievement Spotlight V6 — owner-approved motion and source selection.
 * Pure scheduler/model + DOM mount. No network, persistence, or awards here. */
(function(root){
 'use strict';
 const LOOP_MS=6000, MANUAL_MS=10000, SLIDE_MS=450, FLOAT_MS=4000;
 function resolveEntries({mode='recent',slots=[],earned=[]}={}){
   const byId=new Map();
   for(const e of earned){if(e&&typeof e.id==='string'&&e.id.includes('/')&&!byId.has(e.id))byId.set(e.id,e)}
   if(mode==='showcase'){
     const result=[], used=new Set();
     for(const id of Array.isArray(slots)?slots:[]){if(byId.has(id)&&!used.has(id)){used.add(id);result.push(byId.get(id));if(result.length===10)break}}
     return result;
   }
   // Unknown historical completion dates remain eligible, but cannot displace
   // a dated completion. Equal dates use the existing canonical ID as a tie-break.
   const when=e=>{const t=Date.parse(e.date||'');return Number.isFinite(t)?t:-Infinity};
   return [...byId.values()].sort((a,b)=>{const aTime=when(a),bTime=when(b);return aTime===bTime?a.id.localeCompare(b.id):bTime-aTime}).slice(0,10);
 }
 function createScheduler({count,advance,now=()=>performance.now(),set=(fn,ms)=>setTimeout(fn,ms),clear=id=>clearTimeout(id)}){
   const blockers=new Set();let timer=null,paused=false,dead=false,manualUntil=0,due=0;
   function cancel(){if(timer!==null)clear(timer);timer=null;due=0}
   function schedule(){
     cancel();if(dead||paused||count<2||blockers.size)return;
     const n=now();due=manualUntil>n?manualUntil:n+LOOP_MS;
     timer=set(()=>{timer=null;due=0;if(dead||paused||blockers.size||count<2)return;if(manualUntil>now()){schedule();return}manualUntil=0;advance();schedule()},Math.max(0,due-now()));
   }
   return {start:schedule,manual(){manualUntil=now()+MANUAL_MS;schedule()},block(name,value){const had=blockers.has(name);if(had===!!value)return;value?blockers.add(name):blockers.delete(name);schedule()},pause(value){if(paused===!!value)return;paused=!!value;schedule()},destroy(){dead=true;cancel()},state:()=>({paused,blocked:[...blockers],manualUntil,due,dead})};
 }
 function mount(host,{entries=[],mode='recent',iconFor,accent,available=true,partial=false,trust='verified',clock={}}={}){
   if(!host||!host.ownerDocument)throw TypeError('Spotlight host is required');
   const doc=host.ownerDocument,win=doc.defaultView;
   const el=(tag,cls,text,parent)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;if(parent)parent.append(n);return n};
   const button=(cls,text,label,parent,fn)=>{const b=el('button',cls,text,parent);b.type='button';b.setAttribute('aria-label',label);b.onclick=fn;return b};
   const n=entries.length; if(n>10)throw RangeError('Spotlight is limited to ten achievements');
   host.replaceChildren();host.classList.remove('profileCorrectionSlot','ucSpotlightSingle','ucSpotlightUserPaused','ucSpotlightSuspended');host.removeAttribute('data-review-only');host.classList.add('ucSpotlight');host.setAttribute('role','region');host.setAttribute('aria-roledescription','carousel');host.setAttribute('aria-label','Achievement Spotlight');if(/^#[0-9a-f]{6}$/i.test(accent||''))host.style.setProperty('--spotlight-accent',accent);
   const heading=el('div','ucSpotlightHeading',null,host);el('h3',null,'Achievement Spotlight',heading);
   if(partial)heading.title='Recorded history unavailable; available verified claims only.';
   const counter=el('span','ucSpotlightCounter',n?'01 / '+String(n).padStart(2,'0'):'00 / 00',heading);
   const viewport=el('div','ucSpotlightViewport',null,host);viewport.setAttribute('aria-label','Earned achievement slides');
   const track=el('div','ucSpotlightTrack',null,viewport);
   if(!n){const empty=el('div','ucSpotlightEmpty',null,track);el('span','ucSpotlightEmptyMark','◇',empty);el('span',null,available?(trust==='recorded'?'No dated recorded achievements to display.':'No earned achievements to display.'):(trust==='recorded'?'Recorded achievement source unavailable.':'Earned achievement source unavailable.'),empty);return {destroy(){host.replaceChildren()},state:()=>({index:0,count:0,paused:true})}}
   let current=0,pos=n>1?1:0,transitioning=false,drag=null,settleTimer=null,dead=false,announce=false;
   const slideEntries=n>1?[entries[n-1],...entries,entries[0]]:entries;
   const slides=slideEntries.map((item,i)=>{
     const slide=el('div','ucSpotlightSlide',null,track);slide.setAttribute('role','group');slide.setAttribute('aria-roledescription','slide');const logical=n>1?(i-1+n)%n:i;slide.setAttribute('aria-label',`${logical+1} of ${n}: ${item.name}`);slide.dataset.logical=String(logical);
     const exhibit=el('div','ucSpotlightExhibit',null,slide);exhibit.setAttribute('aria-hidden','true');
     const stand=el('span','ucSpotlightPedestal',null,exhibit);el('span','ucSpotlightPedestalTop',null,stand);el('span','ucSpotlightRing',null,stand);el('span','ucSpotlightShadow',null,stand);
     const collectible=el('span','ucSpotlightCollectible'+(item.challenge?' ucSpotlightChallenge':''),null,exhibit);const face=el('span','ucSpotlightFrame'+(item.challenge?' ucSpotlightChallenge':''),null,collectible);
     // Markup may only come from the trusted catalogue resolver passed by the profile.
     if(typeof iconFor==='function'){const icon=iconFor(item);if(typeof icon==='string')face.insertAdjacentHTML('beforeend',icon);else if(icon?.nodeType)face.append(icon)}
     const copy=el('div','ucSpotlightCopy',null,slide),reading=el('div','ucSpotlightReading',null,copy);reading.setAttribute('aria-label','Achievement name and description');el('span','ucSpotlightMode',mode==='showcase'?'Personal showcase':trust==='verified'||item.source==='verified'?'Most Recent · verified':'Most Recent · recorded',reading);
     el('h4','ucSpotlightName',String(item.name||''),reading);if(item.description)el('p','ucSpotlightDescription',String(item.description),reading);const meta=el('div','ucSpotlightMeta',String(item.domain||''),copy);if(trust==='recorded'&&item.verified&&item.source==='recorded'){const claim=el('span','ucSpotlightTrust','Verified',meta);claim.title='Independently reviewed; completion date self-recorded'+(item.verifiedAt?' (verified '+item.verifiedAt+')':'');}if(item.date){const date=String(item.date).slice(0,10),d=el('time',null,(trust==='verified'||item.source==='verified'?'Verified ':'Recorded ')+date,meta);if(/^\d{4}-\d{2}-\d{2}$/.test(date))d.dateTime=date;if(trust==='recorded')d.title=item.source==='verified'?'Independently verified on review date':item.verified?'Self-recorded completion date; independently reviewed separately':'Self-recorded completion, not independently verified';}return slide;
   });
   const footer=el('div','ucSpotlightFooter',null,host),live=el('span','ucSpotlightSrOnly',null,host);live.setAttribute('aria-live','polite');
   const previous=button('ucSpotlightStep','‹','Previous achievement',footer,()=>go(-1,true));
   const pagination=el('div','ucSpotlightPagination',null,footer);pagination.setAttribute('role','group');pagination.setAttribute('aria-label','Select achievement');
   const marks=entries.map((item,i)=>{const b=button('ucSpotlightMarker','',`Achievement ${i+1}: ${item.name}`,pagination,()=>select(i,true));const bar=el('span','ucSpotlightMarkerBar',null,b);bar.setAttribute('aria-hidden','true');return b});
   const next=button('ucSpotlightStep','›','Next achievement',footer,()=>go(1,true));
   const pause=button('ucSpotlightPause','Ⅱ','Pause automatic rotation',footer,()=>{const p=!scheduler.state().paused;scheduler.pause(p);updatePause()});
   previous.disabled=next.disabled=n<2; if(n===1){previous.hidden=next.hidden=true;host.classList.add('ucSpotlightSingle')}
   function updatePause(){const p=scheduler.state().paused;pause.textContent=p?'▶':'Ⅱ';pause.disabled=reduced.matches;host.classList.toggle('ucSpotlightUserPaused',p);const activity=n===1?'idle animation':'automatic rotation and animation';pause.setAttribute('aria-label',reduced.matches?'Animation disabled by reduced motion':(p?'Resume ':'Pause ')+activity);pause.setAttribute('aria-pressed',String(p||reduced.matches))}
   const reduced=win.matchMedia('(prefers-reduced-motion: reduce)');let onscreen=false;
   const scheduler=createScheduler({count:n,advance:()=>go(1,false),...clock});
   function activeState(){counter.textContent=String(current+1).padStart(2,'0')+' / '+String(n).padStart(2,'0');marks.forEach((b,i)=>{if(i===current)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});slides.forEach((s,i)=>{const active=i===(n>1?current+1:current);s.setAttribute('aria-hidden',String(!active));s.inert=!active;const reading=s.querySelector('.ucSpotlightReading');reading.tabIndex=active&&reading.scrollHeight>reading.clientHeight+1?0:-1});if(announce)live.textContent=`Achievement ${current+1} of ${n}: ${entries[current].name}`;announce=false}
   function paint(p,animate=false){track.classList.toggle('ucSpotlightMoving',animate);track.style.transitionDuration=animate&&!reduced.matches?SLIDE_MS+'ms':'0ms';track.style.transform=`translate3d(${-p*100}%,0,0)`}
   function paintDrag(x){track.classList.remove('ucSpotlightMoving');track.style.transitionDuration='0ms';track.style.transform=`translate3d(${x}px,0,0)`}
   function clearSettle(){if(settleTimer!==null)win.clearTimeout(settleTimer);settleTimer=null}
   function finish(){if(!transitioning)return;clearSettle();transitioning=false;if(n>1&&pos===0){pos=n;paint(pos)}else if(n>1&&pos===n+1){pos=1;paint(pos)}else track.classList.remove('ucSpotlightMoving');activeState()}
   function settle(p,manual){clearSettle();pos=Math.min(n+1,Math.max(0,p));current=n>1?(pos-1+n)%n:0;announce=manual;transitioning=!reduced.matches;paint(pos,transitioning);activeState();if(!transitioning){transitioning=true;finish()}else settleTimer=win.setTimeout(finish,SLIDE_MS+40)}
   function go(delta,manual){if(dead||n<2)return;if(manual)scheduler.manual();if(drag)return;if(transitioning)finish();settle(pos+delta,manual)}
   function select(i,manual){if(dead||n<2)return;if(manual)scheduler.manual();if(drag)return;if(transitioning)finish();if(i===current)return;let p=i+1;if(current===n-1&&i===0)p=n+1;else if(current===0&&i===n-1)p=0;settle(p,manual)}
   function onTransition(e){if(e.target===track&&e.propertyName==='transform'&&transitioning)finish()}
   track.addEventListener('transitionend',onTransition);
   function syncAnimation(){host.classList.toggle('ucSpotlightSuspended',!onscreen||doc.hidden||reduced.matches);scheduler.block('offscreen',!onscreen);scheduler.block('hidden',doc.hidden);scheduler.block('reduced-motion',reduced.matches);updatePause()}
   function updateHover(e){if(e.pointerType==='mouse')scheduler.block('hover',e.type==='pointerenter')}
   host.addEventListener('pointerenter',updateHover);host.addEventListener('pointerleave',updateHover);
   const focusIn=e=>scheduler.block('focus',e.target.matches(':focus-visible')),pointerFocus=()=>scheduler.block('focus',false),focusOut=e=>{if(!host.contains(e.relatedTarget))scheduler.block('focus',false)};
   host.addEventListener('focusin',focusIn);host.addEventListener('focusout',focusOut);host.addEventListener('pointerdown',pointerFocus,true);
   function key(e){scheduler.block('focus',true);if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;if(e.target.closest('.ucSpotlightReading'))return;if(e.key==='ArrowRight'){e.preventDefault();go(1,true)}else if(e.key==='ArrowLeft'){e.preventDefault();go(-1,true)}else if(e.key==='Home'){e.preventDefault();select(0,true)}else if(e.key==='End'){e.preventDefault();select(n-1,true)}}
   host.addEventListener('keydown',key);viewport.tabIndex=n>1?0:-1;
   function pointerDown(e){if(n<2||dead||!e.isPrimary||e.button!==0||e.target.closest('button,a'))return;scheduler.manual();scheduler.block('gesture',true);let x=new win.DOMMatrixReadOnly(win.getComputedStyle(track).transform).m41;if(!Number.isFinite(x))x=-pos*viewport.clientWidth;clearSettle();transitioning=false;paintDrag(x);drag={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,base:x,width:viewport.clientWidth,moved:false,vertical:false};}
   function pointerMove(e){if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.lastX=e.clientX;if(!drag.moved&&!drag.vertical&&Math.abs(dy)>7&&Math.abs(dy)>Math.abs(dx)){drag.vertical=true;return}if(drag.vertical)return;if(!drag.moved&&Math.abs(dx)>6){drag.moved=true;try{viewport.setPointerCapture(e.pointerId)}catch{}}if(drag.moved){if(e.cancelable)e.preventDefault();paintDrag(Math.max(-(n+1)*drag.width,Math.min(0,drag.base+dx)))}}
   function pointerEnd(e){if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;try{if(viewport.hasPointerCapture(e.pointerId))viewport.releasePointerCapture(e.pointerId)}catch{}let p=Math.round(-d.base/d.width);if(d.moved&&!d.vertical&&e.type!=='pointercancel'){const dx=d.lastX-d.x;const threshold=Math.min(48,d.width*.15);if(Math.abs(dx)>=threshold)p+=dx<0?1:-1;else p=Math.round(-(d.base+dx)/d.width)}settle(p,true);scheduler.manual();scheduler.block('gesture',false)}
   viewport.addEventListener('pointerdown',pointerDown);win.addEventListener('pointermove',pointerMove,{passive:false});win.addEventListener('pointerup',pointerEnd);win.addEventListener('pointercancel',pointerEnd);
   const visibility=()=>{if(!doc.hidden){scheduler.block('hover',win.matchMedia('(hover:hover) and (pointer:fine)').matches&&host.matches(':hover'));scheduler.block('focus',host.contains(doc.activeElement)&&doc.activeElement?.matches(':focus-visible'))}syncAnimation()};doc.addEventListener('visibilitychange',visibility);reduced.addEventListener('change',visibility);
   const observer=new win.IntersectionObserver(es=>{onscreen=es[0].isIntersecting;syncAnimation()},{threshold:0});observer.observe(host);
   const resize=new win.ResizeObserver(()=>{if(!drag&&!transitioning)paint(pos);activeState()});resize.observe(viewport);doc.fonts?.ready.then(()=>{if(!dead)activeState()});
   // Match all slides, clones, and remounts to the same monotonic time phase.
   host.style.setProperty('--spotlight-phase',`-${(win.performance.now()%FLOAT_MS)/1000}s`);paint(pos);activeState();syncAnimation();scheduler.start();
   return {destroy(){if(dead)return;dead=true;clearSettle();scheduler.destroy();observer.disconnect();resize.disconnect();doc.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',visibility);host.removeEventListener('pointerenter',updateHover);host.removeEventListener('pointerleave',updateHover);host.removeEventListener('focusin',focusIn);host.removeEventListener('focusout',focusOut);host.removeEventListener('pointerdown',pointerFocus,true);host.removeEventListener('keydown',key);viewport.removeEventListener('pointerdown',pointerDown);win.removeEventListener('pointermove',pointerMove);win.removeEventListener('pointerup',pointerEnd);win.removeEventListener('pointercancel',pointerEnd);track.removeEventListener('transitionend',onTransition);host.replaceChildren()},state:()=>({index:current,pos,count:n,transitioning,dragging:!!drag,...scheduler.state()})};
 }
 const api=Object.freeze({resolveEntries,createScheduler,mount,LOOP_MS,MANUAL_MS,SLIDE_MS,FLOAT_MS});
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ucSpotlight=api;
})(typeof window==='undefined'?globalThis:window);
