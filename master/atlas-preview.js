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
  window.returnToMenu=()=>location.assign('index.html');
  window.openHandbook=(domain,id)=>location.assign('knowledge/index.html?mode=handbook&achievement='+encodeURIComponent(domain+'/'+id));
  const frame=document.getElementById('achievement-atlas');frame.hidden=false;frame.src='../achievements-v2.html?master-review=1';
}else document.getElementById('blocked').hidden=false;
