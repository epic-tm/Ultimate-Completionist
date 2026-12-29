'use strict';
// Additional labeling applies only inside the isolated full-art draft atlas.
const ucFullArtShow=show;
function ucFullArtMark(){
 const n=byId(current),mark=$('.reviewArtwork');
 if(!n||!mark)return;
 if(n.hidden){mark.textContent='Hidden artwork concealed';return}
 const s=window.ucAchievementSprites.status(n);
 if(s==='draft')mark.textContent=n.kind==='final'?'DRAFT ultimate-title artwork · pending approval':'DRAFT native artwork · unapproved';
 else if(s==='draft-load-error'||s==='draft-semantic-mismatch')mark.textContent='Draft artwork unavailable · provisional fallback';
}
show=function(id){ucFullArtShow(id);ucFullArtMark()};
document.addEventListener('error',e=>{if(e.target?.dataset?.ucDraftKey===current)ucFullArtMark()},true);
