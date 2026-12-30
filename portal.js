/* Navigation keeps the gateway on one continuous canvas.
   The preloaded chart shares the site's origin and storage. */
(() => {
  const menu=document.getElementById('menuScene'), chart=document.getElementById('chart');
  const link=menu.querySelector('nav a[href^="achievements-v2.html"]'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const quests=document.getElementById("quests"), questLink=menu.querySelector('a[href="#dashboard"]');
  const study=document.getElementById('study'),studyLink=menu.querySelector('a[href="#study"]');
  const profile=document.getElementById("profile"),profileLink=menu.querySelector('a[href="#profile"]');
  let ready=false, shown='menu', desired='menu', running=false, domain=null, dashboardReturn=null;
  const restricted=next=>next==='book';
  const access=()=>window.ucAchievementRelease.achievements(window.UC);
  // Old embedded catalogue documents still call this compatibility name.
  window.ucFounderAccess=access;
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const route=()=>location.hash==='#library'?'library':location.hash==='#minigames'?'minigames':/^#handbook(\/|$)/.test(location.hash)?'book':location.hash==='#study'?'study':location.hash==='#profile'?'profile':location.hash==='#achievements'?'chart':['#quests','#dashboard'].includes(location.hash)?'quests':'menu';
  function updateAccess(){
    const allowed=access();
    document.documentElement.classList.toggle('uc-founder-access',allowed);
    for(const entry of document.querySelectorAll('[data-founder-lock]')){
      entry.setAttribute('aria-disabled',String(!allowed));
      entry.title=allowed?'':window.ucAchievementRelease.flags.memberAccess?'Sign in to access achievements':'Temporarily locked · Founder only';
      if(entry.tagName==='BUTTON')entry.disabled=!allowed;else entry.tabIndex=allowed?0:-1;
      const label=entry.querySelector('.featureLockTag');if(label)label.hidden=allowed;
    }
    if(!chart.hasAttribute('src'))chart.src=chart.dataset.src;
    else if(ready){try{chart.contentWindow.refreshProgress()}catch{}}
    change(route());
  }
  window.refreshFeatureLocks=updateAccess;
  function checkReady(){
    try{ready=typeof chart.contentWindow.returnToMenu==='function'}catch{ready=false}
    change(route())
  }
  chart.addEventListener('load',checkReady);
  const scene=name=>name==='library'||name==='minigames'?document.getElementById(name):name==='study'?study:name==='book'?document.querySelector('#handbook'):name==='profile'?profile:name==='chart'?chart:name==="quests"?quests:menu;
  function visible(element,yes){
    element.style.visibility=yes?'visible':'hidden';
    element.inert=!yes;element.setAttribute('aria-hidden',String(!yes));
  }
  function fade(element,from,to,duration){
    element.style.opacity=String(to);
    if(!duration||typeof element.animate!=='function')return Promise.resolve();
    return element.animate([{opacity:from},{opacity:to}],{duration,easing:'ease-in-out'}).finished.catch(()=>{});
  }
  async function change(next){
    if(restricted(next)&&!access())next='menu';
    if(next==='book')renderBook();
    desired=next;if(running||shown===next)return;
    running=true;
    try{
      // Public catalogue; wait for its iframe to finish loading.
      if(next==='chart'&&!ready){
        for(let i=0;i<100&&!ready&&desired==='chart';i++)await wait(50);
        if(desired!=='chart')return;
        if(!ready){desired='menu';history.replaceState({},'',location.pathname+location.search);return}
      }
      if(restricted(next)&&!access()){desired='menu';return}
      const outgoing=scene(shown),incoming=scene(next),ms=reduced.matches?0:320;
      // In-app child scenes should return to the exact Dashboard activity,
      // not restart it. Session/active-day guard lives in refreshQuests.
      let returnFocus=null;
      if(shown==='quests'&&next!=='quests'){
        const active=document.activeElement,wrap=active?.closest?.('.dash-task-wrap'),task=wrap?.querySelector('[data-task-key]');
        const focus=quests.contains(active)?(active.id?{id:active.id}:active.matches('.dash-task-link')&&task?{taskKey:task.dataset.taskKey}:active.dataset.route?{route:active.dataset.route}:null):null;
        dashboardReturn=next==='menu'?null:{child:next,key:window.questStore?.key,day:window.questStore?.today(),scrollTop:document.getElementById('dWorkspace').scrollTop,focus};
      }
      if(next==='menu')dashboardReturn=null;
      gateway.active(true);gateway.travel(!reduced.matches);
      outgoing.inert=true;outgoing.setAttribute('aria-hidden','true');
      await fade(outgoing,1,0,ms);
      visible(outgoing,false);
      if(ms)await wait(55);
      if(next==='profile')refreshProfile();
      else if(next==='book')renderBook();
      else if(next==='study')refreshStudy();
      else if(next==='menu')refreshSplash();
      else if(next==='library'||next==='minigames'){}
      else if(next==="quests"){const context=dashboardReturn;dashboardReturn=null;returnFocus=refreshQuests(context)}
      else try{if(domain){chart.contentWindow.select(domain);domain=null}chart.contentWindow.refreshProgress()}catch{}
      visible(incoming,true);incoming.inert=true;
      gateway.travel(false);
      await fade(incoming,0,1,ms);
      incoming.inert=false;
      shown=next;
      if(next==='chart'){gateway.active(true);chart.focus()}
      else if(next==='library'||next==='minigames')document.getElementById(next==='library'?'libraryBack':'gamesBack').focus({preventScroll:true});
      else if(next==="study")document.getElementById("sBack").focus({preventScroll:true});
      else if(next==="book")document.getElementById("bookBack").focus({preventScroll:true});
      else if(next==="quests"){
        gateway.active(false);
        const mobileBack=document.getElementById("dMobileBack"),menuOpen=document.getElementById("dMenuOpen");
        const fallback=mobileBack?.offsetParent?mobileBack:document.getElementById("qBack");
        // A returned mobile sidebar trigger is hidden because refresh closes the menu.
        // Restore its visible disclosure button, not Back to the main menu.
        const target=returnFocus?.getClientRects().length&&!returnFocus.disabled?returnFocus:
          returnFocus?.closest('.dash-sidebar')&&menuOpen?.getClientRects().length&&!menuOpen.disabled?menuOpen:fallback;
        target.focus({preventScroll:true});
      }
      else if(next==="profile")document.getElementById("pBack").focus({preventScroll:true});
      else (outgoing===study?studyLink:outgoing===profile?profileLink:outgoing===quests?questLink:link)?.focus({preventScroll:true});
    }finally{
      running=false;
      if(desired!==shown)change(desired);
    }
  }
  function navigate(next){
    if(restricted(next)&&!access())return;
    if(next===desired)return;
    history.pushState({scene:next,fromDashboard:shown==='quests'&&next!=='menu'&&next!=='quests'},'',next==='library'?'#library':next==='minigames'?'#minigames':next==='study'?'#study':next==='profile'?'#profile':next==='chart'?'#achievements':next==='quests'?'#dashboard':location.pathname+location.search);
    change(next);
  }
  // Keep the normal link available for modifier-clicks and standalone navigation.
  window.openLibrary=()=>navigate("library");
  window.openMinigames=()=>navigate("minigames");
  window.openStudy=()=>navigate("study");
  window.openProfile=()=>navigate("profile");
  window.openQuests=()=>navigate("quests");
  window.openChart=id=>{if(chart.contentWindow?.location?.pathname?.endsWith('/achievements.html')){ready=false;chart.src=chart.dataset.src;}if(typeof id==='string'){domain=id;if(ready&&shown==='chart'){chart.contentWindow.select(id);domain=null}}navigate('chart')};
  // Profile Back can normalize history.state; retain the direct child origin
  // separately without changing unrelated nested or fresh menu navigation.
  window.returnToMenu=()=>navigate((history.state?.fromDashboard||dashboardReturn?.child===shown)&&shown!=='quests'?'quests':'menu');
  addEventListener('popstate',()=>change(route()));
  addEventListener('hashchange',()=>change(route()));
  updateAccess();
})();

