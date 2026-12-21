(()=>{
// Original, restrained pixel-art face; no blurred or interpolated noise.
const w=96,h=24;
let seed=4;
const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
const pixels=Array.from({length:w*h},()=>{const r=rand();return r<.18?-5:r>.82?5:0});
for(const [name,base] of [['normal',116],['locked',62]]){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const ctx=c.getContext('2d'),im=ctx.createImageData(w,h);
 for(let i=0;i<pixels.length;i++){const v=base+pixels[i];im.data.set([v,v,v,255],i*4)}
 ctx.putImageData(im,0,0);
 // Pre-scale with nearest-neighbour so CSS cannot blur the texture.
 const tile=document.createElement('canvas');tile.width=w*2;tile.height=h*2;
 const t=tile.getContext('2d');t.imageSmoothingEnabled=false;t.drawImage(c,0,0,tile.width,tile.height);
 document.documentElement.style.setProperty('--stone-'+name,'url('+tile.toDataURL()+')');
}
const css=document.createElement('style');
css.textContent=`
nav a,nav button,#quests button:not(.task):not(#qSync):not(#qMap button),#domains button,footer button,#controls button,dialog button{
 background-size:192px 48px;
 border:2px solid #080808;
 box-shadow:inset 2px 2px #bcbcbc,inset -2px -4px #363636!important;
}
nav button:disabled,#quests button[aria-pressed=false],#domains button[aria-selected=false]{
 box-shadow:inset 2px 2px #696969,inset -2px -4px #252525!important;
}
nav a:active,#quests button:not(.task):active{box-shadow:inset 2px 3px #292929,inset -2px -2px #aaa!important}
`;
const install=()=>document.head.append(css);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();