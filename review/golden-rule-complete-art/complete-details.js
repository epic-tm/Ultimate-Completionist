'use strict';
const ucGoldenCompleteShow=show;
function ucCompleteArtMark(){
 const n=byId(current),mark=$('.reviewArtwork');if(!n||!mark)return;
 mark.removeAttribute('title');
 if(n.hidden){mark.textContent='Hidden artwork concealed';return;}
 const status=window.ucAchievementSprites.status(n),r=window.ucGoldenCompleteArt.entries[n.id];
 if(status==='mapped')mark.textContent='Owner-approved calibrated artwork';
 else if(status==='identity-refinement-still-needed')mark.textContent='Unapproved draft · identity refinement required';
 else if(status==='specificity-or-material-caution')mark.textContent='Unapproved draft · specificity/material caution';
 else if(status==='recognizable-garment-rank-detail-caution')mark.textContent='Unapproved refinement · garment/rank detail caution';
 else if(status==='recognizable-tiles-material-depth-caution')mark.textContent='Unapproved refinement · tile/material depth caution';
 else if(status==='recognized-object-acceptable-pending-owner-review'||status==='recognized-or-acceptable-pending-owner-review'){
  mark.textContent=n.kind==='final'?'Provisional derived-title artwork · owner review pending':r?.source==='retained-17-private-refinement'?'Refined retained artwork · owner review pending':r?.source==='new-106-private-draft'?'New native draft · owner review pending':'Retained V2 draft · owner review pending';
 }else if(status==='draft-load-error'||status.includes('mismatch')||status==='load-error')mark.textContent='Artwork unavailable or incompatible · review required';
 if(r?.note)mark.title=r.note;
}
show=function(id){ucGoldenCompleteShow(id);ucCompleteArtMark()};
document.addEventListener('error',event=>{if(event.target?.dataset?.ucCompleteId===current)ucCompleteArtMark()},true);
