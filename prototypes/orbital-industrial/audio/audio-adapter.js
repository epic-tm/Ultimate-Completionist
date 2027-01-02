/* Private integration adapter; exact reviewed Stage2 controller remains unchanged.
 * The original-only data object must be provided separately, never in public source.
 * Call unlockTitle/startMenu/resume only from an explicit trusted UI gesture.
 */
(function(root){'use strict';
function mount({onState=()=>{},data=root.UCOrbitalOriginalAudio}={}){
 if(!root.OrbitalAudioController||!data?.sources||!data?.durations||Object.keys(data.sources).length!==11)throw Error('Private original-only audio data/controller required');
 function getBytes(name){const raw=data.sources[name];if(typeof raw!=='string')throw Error('Supplied original not found');const decoded=atob(raw),out=new Uint8Array(decoded.length);for(let i=0;i<decoded.length;i++)out[i]=decoded.charCodeAt(i);return out.buffer}
 let desired='title',intent=0,closed=false,menuPromise=null,captureRequested=false,capture=null;
 function desire(next){if(desired!==next){desired=next;intent++;menuPromise=null}return intent}
 const c=new root.OrbitalAudioController({getBytes,expectedDurations:data.durations,onState});
 const running=()=>c.snapshot().contextState==='running';
 // An opt-in local *recording* branch, not enabled by routine interaction; samples
 // are actual master bus output including original music, cue and gain automation.
 // No generated sound or offline simulation. Silent return prevents duplicate output.
 function attachCapture(){if(capture||!captureRequested||!running())return false;
  const ctx=c.context;if(typeof ctx.createScriptProcessor!=='function')return false;
  const node=ctx.createScriptProcessor(2048,2,2),sink=ctx.createGain(),chunks=[];
  sink.gain.value=0;let frames=0,peak=0,firstOutputTime=null,lastOutputTime=null;const sampleRate=ctx.sampleRate;
  node.onaudioprocess=e=>{const left=e.inputBuffer.getChannelData(0),right=e.inputBuffer.getChannelData(1);const pcm=new Float32Array(left.length*2);
   if(firstOutputTime===null)firstOutputTime=e.playbackTime;
   lastOutputTime=e.playbackTime;
   for(let i=0;i<left.length;i++){pcm[2*i]=left[i];pcm[2*i+1]=right[i];peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]))}
   chunks.push(pcm);frames+=left.length;if(frames>=sampleRate*180){captureRequested=false;stopCapture()}};
  c.master.connect(node);node.connect(sink);sink.connect(ctx.destination);
  capture={node,sink,chunks,sampleRate,startedContextTime:ctx.currentTime,startedPerfMs:performance.now(),
   meta:()=>({sampleRate,frames,peak,firstOutputTime,lastOutputTime,startedContextTime:capture?.startedContextTime,startedPerfMs:capture?.startedPerfMs})};return true}
 function requestCapture(){if(closed)return false;captureRequested=true;if(running())return attachCapture();return true}
 function stopCapture(){captureRequested=false;if(!capture)return null;const item=capture,meta=item.meta();capture=null;
  item.node.onaudioprocess=null;try{c.master.disconnect(item.node)}catch(_){}try{item.node.disconnect();item.sink.disconnect()}catch(_){}
  const b=new ArrayBuffer(44+meta.frames*2*2),v=new DataView(b);const s=(offset,t)=>{for(let i=0;i<t.length;i++)v.setUint8(offset+i,t.charCodeAt(i))};
  s(0,'RIFF');v.setUint32(4,b.byteLength-8,true);s(8,'WAVE');s(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,meta.sampleRate,true);v.setUint32(28,meta.sampleRate*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);s(36,'data');v.setUint32(40,b.byteLength-44,true);
  let o=44;for(const chunk of item.chunks){for(const x of chunk){v.setInt16(o,Math.round(Math.min(1,Math.max(-1,x))* (x<0?32768:32767)),true);o+=2}}
  return {wav:new Blob([b],{type:'audio/wav'}),...meta,source:'actual WebAudio master bus stereo PCM recording',stoppedPerfMs:performance.now()}}
 async function ensureRunning(){if(closed)return false;const ready=running()||await c.unlock();if(ready)attachCapture();return ready}
 async function unlockTitle(){if(closed)return {played:false,reason:'disposed'};if(desired!=='title')return {played:false,reason:'menu-intent'};const epoch=intent;if(!await ensureRunning())return {played:false,reason:'gesture-or-resume-required'};if(desired!=='title'||epoch!==intent)return {played:false,reason:'superseded-intent'};return c.activateScene('title')}
 function startMenu(){if(closed)return Promise.resolve({played:false,reason:'disposed'});const epoch=desire('menu');if(menuPromise)return menuPromise;
  if(running()&&c.snapshot().scene==='menu')return c.activateScene('menu');
  const request=(async()=>{if(!await ensureRunning())return {played:false,reason:'gesture-or-resume-required'};if(desired!=='menu'||epoch!==intent)return {played:false,reason:'superseded-intent'};const [cue,music]=await Promise.all([c.playCue('start'),c.activateScene('menu')]);return {cue,music}})().finally(()=>{if(menuPromise===request)menuPromise=null});menuPromise=request;return request}
 async function returnTitle(){if(closed)return {played:false,reason:'disposed'};desire('title');if(!running())return {played:false,reason:'gesture-or-resume-required'};const [cue,music]=await Promise.all([c.playCue('cancel'),c.activateScene('title')]);return {cue,music}}
 async function resume(){const epoch=intent;if(!await ensureRunning())return false;if(epoch!==intent)return true;if(c.snapshot().scene!==desired)await c.activateScene(desired);return true}
 const getState=()=>c.snapshot();
 async function navigate(destination){if(closed||desired!=='menu')return {played:false,reason:'menu-not-selected'};return c.navigate(destination)}
 async function dispose(){if(closed)return;closed=true;stopCapture();await c.close()}
 const onVisibility=()=>{if(document.hidden&&c.snapshot().unlocked)c.suspend()};document.addEventListener('visibilitychange',onVisibility);
 return Object.freeze({unlockTitle,startMenu,returnTitle,select:()=>c.playCue('selection'),hover:()=>c.playCue('hover'),confirm:()=>c.playCue('confirm'),back:()=>c.playCue('cancel'),mechanical:()=>c.playCue('mechanical'),hologramOpen:()=>c.playCue('hologram_open'),hologramClose:()=>c.playCue('hologram_close'),navigate,setMuted:v=>c.setMuted(v),setVolume:v=>c.setVolume(v),getState,readDigitalPeak:()=>c.readDigitalPeak(),resume,suspend:()=>c.suspend(),requestCapture,stopCapture,captureState:()=>capture?.meta()??null,dispose:async()=>{document.removeEventListener('visibilitychange',onVisibility);await dispose()}})
}
root.UCOrbitalAudio=Object.freeze({mount});
})(window);
