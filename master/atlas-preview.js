'use strict';
/* Neither account sign-in nor UC production synchronization is loaded here. */
const localReview = ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
if(localReview){
  window.UC_MASTER_REVIEW=true;
  window.UC={uid:'master-review-local-only',self:{role:'Member',profile:{progress:{entries:{}}}}};
  window.ucAchievementAccess=()=>true;
  window.ucFounderAccess=()=>true; // compatibility only in review fixture
  window.ucLegacyArchiveVisible=()=>false;
  window.questStore={snapshot:()=>({records:{}}),today:()=>new Intl.DateTimeFormat('sv-SE').format(new Date())};
  // Resolve against the parent's route at initialization, not the iframe's
  // incumbent document when it invokes a parent callback.
  const reviewBase=new URL('./',window.location.href);
  window.returnToMenu=()=>window.location.assign(new URL('index.html',reviewBase).href);
  window.openHandbook=(domain,id)=>{const target=new URL('knowledge/index.html',reviewBase);target.searchParams.set('mode','handbook');target.searchParams.set('achievement',domain+'/'+id);window.location.assign(target.href)};

  const frame=document.getElementById('achievement-atlas');frame.hidden=false;const target=new URLSearchParams(location.search).get('achievement');
  const url=new URL('../achievements-v2.html?master-review=1',location.href);
  if(new URLSearchParams(location.search).get('assets')==='licensed'){url.searchParams.set('assets','licensed');document.querySelector('header span').textContent='Licensed type preview · local only'}
  if(/^(physical|mental|intellectual|creative|technical|practical|communication|convergence)\/[a-z0-9-]{1,80}$/.test(target||''))url.searchParams.set('achievement',target);
  frame.src=url.href;
}else document.getElementById('blocked').hidden=false;
