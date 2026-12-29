'use strict';
// This script executes ONLY inside sandboxed srcdoc, with no origin, account,
// progress store or production client. The actual released datasets are not
// modified on disk; this document receives a local candidate projection.
const ucReviewCandidateIds=new Set(ucReviewAdditions.map(n=>n.id));
if(ucReviewAdditions.length!==277||ucCatalogue.achievements.length!==264||
   ucReviewAdditions.some(n=>Object.hasOwn(ucById,n.id)))throw Error('Catalogue projection mismatch');
for(const n of ucReviewAdditions){ucCatalogue.achievements.push(n);ucById[n.id]=n}
for(const domain of ucCatalogue.domains){
  const nodes=ucCatalogue.achievements.filter(n=>n.domain===domain.id);
  const counts=new Map();
  for(const n of nodes.filter(n=>n.counts))counts.set(n.skill,(counts.get(n.skill)||0)+1);
  domain.count=[...counts.values()].reduce((a,b)=>a+b,0);
  domain.skills=[...counts].map(([name,count])=>({name,count}));
  if(domain.id==='convergence')domain.skills.push({name:'Ultimate Core',count:0});
  trees[domain.id]=nodes.map(n=>({...n,name:n.title,desc:n.requirement,symbol:n.icon,color:ucCatalogue.tiers[n.tier].color,tracking:{kind:'manual'},guide:[n.verification],parent:null}));
}
const ucReviewZero=Object.freeze({value:0,n:0,max:1,complete:false,ratio:0,kind:'manual'});
// Zero-progress read model, not fake user progress and not a tracking system.
const achievementProgress=Object.freeze({
 key:()=>null,rank:()=> '–',canTrack:()=>false,progress:()=>ucReviewZero,
 summary:domain=>({n:0,total:(trees[domain]||[]).filter(n=>n.counts).length,ratio:0,finished:0}),
 set:()=>false,reconcile:()=>{},records:()=>({}),publicEntries:()=>[]
});
