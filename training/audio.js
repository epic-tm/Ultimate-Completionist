/* Original short interface tick built from filtered noise, not game audio.
   Off by default. Created only by a user gesture and never loads audio assets. */
(() => {
 'use strict';
 const key='uc.master.ui-sound.v1';let ctx;
 const enabled=()=>{try{return localStorage.getItem(key)==='on'}catch{return false}};
 function set(value){try{localStorage.setItem(key,value?'on':'off')}catch{};return enabled()}
 function play(){
   if(!enabled())return;
   const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
   try{
     ctx??=new Audio();const now=ctx.currentTime;
     if(ctx.state==='suspended')ctx.resume().catch(()=>{});
     const n=Math.ceil(ctx.sampleRate*.032),buffer=ctx.createBuffer(1,n,ctx.sampleRate),data=buffer.getChannelData(0);
     for(let i=0;i<n;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);
     const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
     source.buffer=buffer;filter.type='bandpass';filter.frequency.value=1650;filter.Q.value=1.6;gain.gain.setValueAtTime(.17,now);gain.gain.exponentialRampToValueAtTime(.001,now+.03);
     source.connect(filter).connect(gain).connect(ctx.destination);source.start();source.stop(now+.035);
   }catch{}
 }
 window.ucMasterSound=Object.freeze({enabled,set,play});
 document.addEventListener('click',event=>{const target=event.target.closest('button:not(:disabled),a[href],summary');if(!target||target.id==='sound-preference'||target.getAttribute('aria-disabled')==='true')return;play()},{capture:true});
})();
