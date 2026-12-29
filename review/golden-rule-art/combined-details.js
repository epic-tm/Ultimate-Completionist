'use strict';
const ucGoldenRetainedShow=show;
function ucGoldenArtMark(){
 const n=byId(current),mark=$('.reviewArtwork');if(!n||!mark)return;
 if(n.hidden){mark.textContent='Hidden artwork concealed';return;}
 const status=window.ucAchievementSprites.status(n);
 if(status==='mapped')mark.textContent='Owner-approved calibrated artwork';
 else if(status==='pending-owner-review')mark.textContent='Retained V2 draft · owner approval pending';
 else if(status==='unresolved-identity')mark.textContent='Retained V2 draft · identity refinement required';
 else if(status==='unresolved-depth')mark.textContent='Retained V2 draft · depth refinement required';
 else if(status==='art-pending')mark.textContent=n.kind==='final'?'Derived title artwork pending':'New or reworked accomplishment · artwork pending';
 else if(status==='draft-load-error'||status.includes('mismatch'))mark.textContent='Artwork unavailable or incompatible · pending review';
}
show=function(id){ucGoldenRetainedShow(id);ucGoldenArtMark()};
document.addEventListener('error',event=>{if(event.target?.dataset?.ucRetainedId===current)ucGoldenArtMark()},true);
