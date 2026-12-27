'use strict';
const labels={atlas:'Achievements',encyclopedia:'Encyclopedia',handbook:'Handbook',recall:'Recall',games:'Minigames',academics:'Academics',trails:'Learning Paths'};
function describe(route){
  const u=new URL(route,ucMasterRoute.base),p=u.searchParams;
  const type=u.pathname.endsWith('atlas.html')?'atlas':u.pathname.endsWith('trails.html')?'trails':u.pathname.includes('/knowledge/')?(p.get('mode')==='handbook'?'handbook':'encyclopedia'):u.pathname.includes('/recall/')?'recall':u.pathname.includes('/games/')?'games':'academics';
  const id=p.get('entry')||p.get('achievement')||p.get('article')||p.get('guide')||p.get('practice')||p.get('topic')||p.get('game')||p.get('variant')||p.get('path');
  return {label:labels[type],detail:id?id.split(/[./:]/).at(-1).replaceAll('-',' '):'Resume station'};
}
function renderRecent(){
  const list=document.getElementById('resume-list'),rows=ucMasterRoute.recent();list.replaceChildren();
  document.getElementById('resume-empty').hidden=rows.length>0;
  document.getElementById('clear-resume').hidden=!rows.length;
  const mobile=document.getElementById('mobile-continue'),mobileLink=document.getElementById('mobile-continue-link');
  mobile.hidden=!rows.length;if(rows.length){const d=describe(rows[0].route);mobileLink.href=new URL(rows[0].route,ucMasterRoute.base);mobileLink.textContent=d.label+' ›';}
  for(const row of rows.slice(0,3)){
    const li=document.createElement('li'),a=document.createElement('a'),caption=document.createElement('small'),d=describe(row.route);
    a.href=new URL(row.route,ucMasterRoute.base);a.textContent=d.label;caption.textContent=d.detail;a.append(caption);li.append(a);list.append(li);
  }
}
document.getElementById('clear-resume').addEventListener('click',()=>{ucMasterRoute.clear();renderRecent()});
renderRecent();
addEventListener('pageshow',renderRecent);

const sound=document.getElementById("sound-preference");
function soundLabel(){const on=ucMasterSound.enabled();sound.textContent="UI sounds: "+(on?"on":"off");sound.setAttribute("aria-pressed",String(on));}
sound.addEventListener("click",()=>{ucMasterSound.set(!ucMasterSound.enabled());soundLabel();ucMasterSound.play()});soundLabel();
