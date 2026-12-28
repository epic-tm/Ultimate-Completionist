import {findPreferredGuideForAchievement,findCandidateGuideForAchievement} from '../master/knowledge/content.js';
import {candidateGuideCoverage} from '../master/knowledge/candidate-guide-map.js';
import {getEntry} from '../master/knowledge/content.js';
const p=new URLSearchParams(location.search),id=p.get('id'),out=document.querySelector('#content');
const add=(tag,text,root=out)=>{const a=document.createElement(tag);a.textContent=text;root.append(a);return a};
const section=(label,val)=>{if(!val?.length)return;add('h2',label);if(Array.isArray(val)){const ul=add('ol','');for(const v of val)add('li',typeof v==='string'?v:[v.question,v.answer].filter(Boolean).join(' — '),ul)}else add('p',val)};
try{
 const base=await (await fetch('../catalogue-v2.json',{cache:'no-store'})).json();
 const row=base.achievements.find(n=>n.id===id)||ucDefinitive.additions.find(n=>n.id===id);
 out.replaceChildren();
 const discovered=row?.hidden&&p.get('member')==='1'&&['localhost','127.0.0.1','[::1]'].includes(location.hostname)&&(()=>{try{return !!JSON.parse(localStorage.getItem('uc-core-v1:'+row.domain+':definitive-review-local-only'))?.[row.id]?.value}catch{return false}})();
 if(!row||(row.hidden&&!discovered)){add('h1',row?'Hidden achievement':'Guide not found');add('p',row?'Hidden criteria are not displayed in public guides until earned.':'Choose an achievement from the atlas.');}
 else {
  const preferred=row.guide||getEntry(candidateGuideCoverage[id]?.guideId)||findCandidateGuideForAchievement(id)||findPreferredGuideForAchievement(id);
  const a=add('div','');a.className='idCard';const image=add('img','',a);image.src='../assets/definitive/sprites/'+row.id+'.png';image.alt='';const b=add('div','',a);add('h1',row.title,b);add('p',row.domain+' · '+row.skill+' · '+row.tier,b).className='tag';
  add('p',row.requirement);section('Verification',row.verification);
  if(preferred){
   section('Learning route',preferred.title);section('Equipment',preferred.equipment);section('Starting point',preferred.entry);section('Technique',preferred.technique);section('Progressive exercises',preferred.exercises);section('Common mistakes & corrections',preferred.mistakes||preferred.corrections);section('Practice',preferred.practice);section('Milestones',preferred.milestones);section('Advanced techniques',preferred.advanced);section('Performance test',preferred.test);section('Safety',preferred.safety);
   const refs=(row.sources||[]).concat((preferred.references||[]).map(r=>typeof r==='string'?r:r.url).filter(x=>typeof x==='string'&&x.startsWith('https://')));
   if(refs.length){add('h2','References');for(const x of new Set(refs)){if(!x.startsWith('https://'))continue;const line=add('p','');const link=add('a',new URL(x).hostname,line);link.href=x;link.rel='noopener noreferrer';link.target='_blank'}}
  } else if(row.kind==='final'){add('h2','Completion title');add('p','This is derived after every counted achievement in the current catalogue is completed; it cannot be claimed independently.')}
  else{add('h2','Existing guide pending mapping');add('p','The published Handbook route remains available in the main interface. This review does not yet include a detailed guide for this particular record.')}
  const back=new URL('index.html',location.href);back.searchParams.set('domain',row.domain==='convergence'?'overview':row.domain);back.searchParams.set('id',row.id);if(p.get('member')==='1')back.searchParams.set('member','1');document.querySelector('#back').href=back.href;
 }
}catch(e){out.replaceChildren();add('h1','Guide could not load');add('p','Open the atlas from the local review server.');console.error(e)}
