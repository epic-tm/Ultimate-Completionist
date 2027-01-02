(()=>{
'use strict';
const script=document.currentScript,base=script?.src?new URL('.',script.src):new URL('.',location.href),CHANNEL='uc-orbital-world-v1';
window.UCOrbitalWorld={mount(container,{mode='world',reducedMotion=false,bridgeURL}={}){
 if(!container||!(container instanceof HTMLElement))throw Error('Orbital world requires mount container');
 const token=globalThis.crypto?.randomUUID?.()||`orbital-${Date.now()}-${Math.random().toString(36).slice(2)}`;
 const frame=document.createElement('iframe');frame.setAttribute('aria-hidden','true');frame.title='Decorative orbital environment';frame.tabIndex=-1;frame.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;display:block;pointer-events:none;background:#000';
 const url=new URL(bridgeURL||'Bridge.html',base);url.searchParams.set('bridge','1');url.searchParams.set('scene','1');url.searchParams.set('lighting',mode==='framed'?'framed':'world');url.searchParams.set('session',token);url.searchParams.set('reduced',reducedMotion?'1':'0');
 let current={ready:false,phase:'loading',openingCount:0,instanceId:token,worldClock:0},disposed=false,openingPromise=null,openingResolve=null,readyResolve,readyReject;
 const ready=new Promise((res,rej)=>{readyResolve=res;readyReject=rej;});function post(type,extra={}){if(!disposed&&frame.contentWindow)frame.contentWindow.postMessage({channel:CHANNEL,token,type,...extra},'*');}
 const listener=e=>{const d=e.data;if(e.source!==frame.contentWindow||d?.channel!==CHANNEL||d.token!==token||disposed)return;if(d.state)current={...current,...d.state};if(d.type==='ready'){readyResolve({...current});}else if(d.type==='openingComplete'){openingResolve?.({...current,reason:d.reason});} }
 window.addEventListener('message',listener);frame.addEventListener('load',()=>post('configure',{mode,reducedMotion}));frame.src=url.href;container.append(frame);
 return {ready,playOpening(){if(disposed)return Promise.reject(Error('Disposed orbital world'));if(openingPromise)return openingPromise;openingPromise=new Promise((res,rej)=>{openingResolve=res;ready.then(()=>post('opening',{requestId:1}),rej);});return openingPromise;},getState(){return {...current};},setView(name,options={}){if(disposed)return;ready.then(()=>post('view',{name,options}));},setReducedMotion(value){reducedMotion=!!value;post('reduced',{value:reducedMotion});},dispose(){if(disposed)return;post('dispose');disposed=true;window.removeEventListener('message',listener);frame.remove();if(!current.ready)readyReject(Error('Disposed orbital world'));openingResolve?.({...current,reason:'disposed'});}};
}};
})();
