'use strict';
const q=new URLSearchParams(location.search),local=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
if(local){
 window.UC_DEFINITIVE_REVIEW=true;const member=q.get('member')==='1';
 if(member)window.UC={uid:'definitive-review-local-only',self:{role:'Member',profile:{progress:{entries:{}}}}};
 window.ucAchievementAccess=()=>true;
 window.ucAchievementRelease={achievements:account=>account?.uid==='definitive-review-local-only'&&account?.self?.role==='Member'};
 window.ucLegacyArchiveVisible=()=>false;
 window.questStore={snapshot:()=>({records:{}}),today:()=>new Intl.DateTimeFormat('sv-SE').format(new Date())};
 window.returnToMenu=()=>location.assign('../index.html');
 const mode=document.querySelector('#mode');mode.textContent=member?'Synthetic member · local records':'Guest · no progress writes';
 const s=document.querySelector('#switch'),p=new URL(location.href);if(member)p.searchParams.delete('member');else p.searchParams.set('member','1');s.href=p.href;s.textContent=member?'Guest mode':'Test member mode';
 const url=new URL('../achievements-definitive.html',location.href);for(const k of ['domain','id','fit'])if(q.has(k))url.searchParams.set(k,q.get(k));
 const f=document.querySelector('#achievement-atlas');f.hidden=false;f.src=url.href;
}else document.querySelector('#blocked').hidden=false;
