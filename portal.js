/* Navigation keeps the gateway on one continuous canvas.
   The preloaded chart shares the site's origin and storage. */
(() => {
  const menu=document.getElementById('menuScene'), chart=document.getElementById('chart');
  const link=menu.querySelector('nav a[href^="achievements.html"]'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const quests=document.getElementById("quests"), questLink=menu.querySelector('a[href="#dashboard"]');
  const study=document.getElementById('study'),studyLink=menu.querySelector('a[href="#study"]');
  const profile=document.getElementById("profile"),profileLink=menu.querySelector('a[href="#profile"]');
  let ready=false, shown='menu', desired='menu', running=false, leaving=false;
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const route=()=>/^#handbook(\/|$)/.test(location.hash)?'book':location.hash==='#study'?'study':location.hash==='#profile'?'profile':location.hash==='#achievements'?'chart':['#quests','#dashboard'].includes(location.hash)?'quests':'menu';
  function checkReady(){
    try{ready=typeof chart.contentWindow.returnToMenu==='function'}catch{ready=false}
    change(route())
  }
  chart.addEventListener('load',checkReady);
  const scene=name=>name==='study'?study:name==='book'?document.querySelector('#handbook'):name==='profile'?profile:name==='chart'?chart:name==="quests"?quests:menu;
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
    if(next==='book')renderBook();
    desired=next;if(running||shown===next)return;
    running=true;
    try{
      // The well-tested standalone chart remains a fallback on slow loads.
      if(next==='chart'&&!ready){
        for(let i=0;i<20&&!ready;i++)await wait(50);
        if(!ready){leaving=true;location.assign(link.href);return}
      }
      const outgoing=scene(shown),incoming=scene(next),ms=reduced.matches?0:320;
      gateway.active(true);gateway.travel(!reduced.matches);
      outgoing.inert=true;outgoing.setAttribute('aria-hidden','true');
      await fade(outgoing,1,0,ms);
      visible(outgoing,false);
      if(ms)await wait(55);
      if(next==='profile')refreshProfile();
      else if(next==='book')renderBook();
      else if(next==='study')refreshStudy();
      else if(next==='menu')refreshSplash();
      else if(next==="quests")refreshQuests();
      else try{chart.contentWindow.refreshProgress()}catch{}
      visible(incoming,true);incoming.inert=true;
      gateway.travel(false);
      await fade(incoming,0,1,ms);
      incoming.inert=false;
      shown=next;
      if(next==='chart'){gateway.active(false);chart.focus()}
      else if(next==="study")document.getElementById("sBack").focus({preventScroll:true});
      else if(next==="book")document.getElementById("bookBack").focus({preventScroll:true});
      else if(next==="quests"){gateway.active(false);document.getElementById("qBack").focus({preventScroll:true})}
      else if(next==="profile")document.getElementById("pBack").focus({preventScroll:true});
      else (outgoing===study?studyLink:outgoing===profile?profileLink:outgoing===quests?questLink:link).focus({preventScroll:true});
    }finally{
      running=false;
      if(!leaving&&desired!==shown)change(desired);
    }
  }
  function navigate(next){
    if(next===desired)return;
    history.pushState({scene:next,fromDashboard:shown==='quests'&&next!=='menu'&&next!=='quests'},'',next==='study'?'#study':next==='profile'?'#profile':next==='chart'?'#achievements':next==='quests'?'#dashboard':location.pathname+location.search);
    change(next);
  }
  // Keep the normal link available for modifier-clicks and standalone navigation.
  window.openStudy=()=>navigate("study");
  window.openProfile=()=>navigate("profile");
  window.openQuests=()=>navigate("quests");
  window.openChart=()=>navigate('chart');
  window.returnToMenu=()=>navigate(history.state?.fromDashboard&&shown!=='quests'?'quests':'menu');
  addEventListener('popstate',()=>change(route()));
  addEventListener('hashchange',()=>change(route()));
  checkReady();
})();
