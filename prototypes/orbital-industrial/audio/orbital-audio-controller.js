/* Orbital Industrial Stage 2 — private, isolated audio-controller proof.
 * All sounds supplied by the owner; source provider must return those exact bytes.
 * No production integration, artwork, generated cue, external request or autoplay.
 */
(function(root){'use strict';
const MUSIC=Object.freeze({title:'1-01. Overture.mp3',menu:'2-01. File Select.mp3'});
const CUES=Object.freeze({
 hover:{file:'SE_SY_CURSOR_1.wav',priority:0,cooldown:450},
 selection:{file:'SE_SY_CURSOR_1.wav',priority:1,cooldown:300},
 confirm:{file:'SE_SY_DECIDE_1.wav',priority:3,cooldown:280},
 cancel:{file:'SE_SY_CANCEL_1.wav',priority:3,cooldown:280},
 start:{file:'SE_SY_START_PUSH_AB.wav',priority:4,cooldown:500},
 launch:{file:'SE_SY_DECIDE_1.wav',sourceAlias:'SE_SY_GAME_START.wav',priority:4,cooldown:500},
 mechanical:{file:'SE_SY_CAMERA_MOVE.wav',priority:1,cooldown:180},
 hologram_open:{file:'SE_SY_PAUSE_ON.wav',priority:2,cooldown:350},
 hologram_close:{file:'SE_SY_PAUSE_OFF.wav',priority:2,cooldown:350},
 reward:{file:'SE_SY_STAR_PIECE_GET.wav',priority:2,cooldown:400}
});
// Complementary music slot gains <= 1, one SFX bus at a time; even conservative
// input TP bound +0.1dBTP on both music, max -6.6dBTP on SFX: <=0.641 linear.
const BUSES=Object.freeze({music:0.40,sfx:0.50,crossfadeSeconds:0.55});
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,Number.isFinite(+v)?+v:lo));
function later(fn){try{fn()}catch(_){}}
class OrbitalAudioController {
 constructor({getBytes,expectedDurations={},contextFactory=null,onState=()=>{},now=()=>performance.now()}={}){
  if(typeof getBytes!=='function')throw new Error('Exact byte provider required');this.getBytes=getBytes;this.expectedDurations=expectedDurations;this.contextFactory=contextFactory||(()=>{const AC=root.AudioContext||root.webkitAudioContext;if(!AC)throw new Error('Web Audio unavailable');return new AC()});this.onState=onState;this.now=now;
  this.context=null;this.master=null;this.musicBus=null;this.sfxBus=null;this.analyser=null;this.volume=.70;this.muted=false;this.unlocked=false;this.closed=false;
  this.scene=null;this.destination=null;this.music=null;this.musicSlots=new Set();this.pendingScene=null;this.musicToken=0;this.nextMusicId=0;this.musicStarts=0;this.musicEnds=0;this.transitionCount=0;this.maxMusicSlots=0;this.bufferCache=new Map();
  this.cue=null;this.pendingCue=null;this.cueToken=0;this.cueStarts=0;this.cueDrops=0;this.cuePreemptions=0;this.maxSfxSlots=0;this.lastCueAt=-Infinity;this.roleTimes=new Map();this.lastDropReason=null;this.error=null;
 }
 _emit(){later(()=>this.onState(this.snapshot()))}
 async unlock(){if(this.closed)return false;try{if(!this.context){const c=this.contextFactory();this.context=c;this.master=c.createGain();this.musicBus=c.createGain();this.sfxBus=c.createGain();this.analyser=c.createAnalyser();this.analyser.fftSize=2048;this.master.gain.value=this.muted?0:this.volume;this.musicBus.gain.value=BUSES.music;this.sfxBus.gain.value=BUSES.sfx;this.musicBus.connect(this.master);this.sfxBus.connect(this.master);this.master.connect(this.analyser);this.analyser.connect(c.destination);c.onstatechange=()=>this._emit()}await this.context.resume();this.unlocked=this.context.state==='running';this._emit();return this.unlocked}catch(e){this.error=String(e?.message||e);this._emit();return false}}
 _running(){return this.unlocked&&!this.closed&&this.context?.state==='running'}
 _paramSet(param,value,t){param.cancelScheduledValues(t);param.setValueAtTime(value,t)}
 _hold(param,t){if(typeof param.cancelAndHoldAtTime==='function'){param.cancelAndHoldAtTime(t)}else{const v=param.value;param.cancelScheduledValues(t);param.setValueAtTime(v,t)}}
 setVolume(value){this.volume=clamp(value,0,1);this._applyMaster();if(this.volume===0){this.pendingCue=null;this.cueToken++;this._stopCue()}this._emit()}
 setMuted(value){this.muted=Boolean(value);this._applyMaster();if(this.muted){this.pendingCue=null;this.cueToken++;this._stopCue()}this._emit()}
 _applyMaster(){if(this.master&&this.context){const t=this.context.currentTime;this._hold(this.master.gain,t);this.master.gain.setTargetAtTime(this.muted?0:this.volume,t,.01)}}
 async suspend(){if(!this.context||this.closed)return false;try{this.pendingCue=null;this.cueToken++;this._stopCue();const pending=this.pendingScene;this.pendingScene=null;this.musicToken++;if(pending)this._forgetMusic(MUSIC[pending]);await this.context.suspend();this._emit();return this.context.state==='suspended'}catch(e){this.error=String(e?.message||e);this._emit();return false}}
 async resume(){return this.unlock()}
 async _buffer(name){if(this.bufferCache.has(name))return this.bufferCache.get(name);const promise=(async()=>{const bytes=await this.getBytes(name);if(!(bytes instanceof ArrayBuffer))throw Error('Source provider must return ArrayBuffer');const b=await this.context.decodeAudioData(bytes);const expected=this.expectedDurations[name];if(!Number.isFinite(b.duration)||b.duration<=0||(Number.isFinite(expected)&&Math.abs(b.duration-expected)>.12))throw Error('Unexpected decoded duration: '+name);return b})();this.bufferCache.set(name,promise);try{return await promise}catch(e){if(this.bufferCache.get(name)===promise)this.bufferCache.delete(name);throw e}}
 _forgetMusic(name){if(!Object.values(MUSIC).includes(name))return;if(this.pendingScene&&MUSIC[this.pendingScene]===name)return;if([...this.musicSlots].some(x=>x.file===name))return;this.bufferCache.delete(name)}
 _disposeMusic(slot){if(!this.musicSlots.has(slot))return;this.musicSlots.delete(slot);slot.node.onended=null;later(()=>slot.node.stop());later(()=>slot.node.disconnect());later(()=>slot.gain.disconnect());if(this.music===slot)this.music=null;this._forgetMusic(slot.file)}
 _musicEnded(slot){if(!this.musicSlots.has(slot))return;this.musicSlots.delete(slot);later(()=>slot.node.disconnect());later(()=>slot.gain.disconnect());if(this.music===slot){this.music=null;this.musicEnds++}this._forgetMusic(slot.file);this._emit()}
 async activateScene(scene){if(!Object.hasOwn(MUSIC,scene))return {played:false,reason:'unknown-scene'};if(!this._running())return{played:false,reason:'gesture-or-resume-required'};if(this.scene===scene||this.pendingScene===scene){if(this.pendingScene&&this.pendingScene!==scene){const abandoned=this.pendingScene;this.pendingScene=null;this.musicToken++;this._forgetMusic(MUSIC[abandoned])}return{played:false,reason:'scene-already-selected',musicId:this.music?.id??null}}
  const token=++this.musicToken;this.pendingScene=scene;this._emit();let buffer;const file=MUSIC[scene];try{buffer=await this._buffer(file)}catch(e){if(token===this.musicToken){this.error=String(e?.message||e);this.pendingScene=null;this._emit()}return{played:false,reason:'decode-failed'}}if(token!==this.musicToken||this.closed||!this._running()){if(token===this.musicToken){this.pendingScene=null;this._emit()}this._forgetMusic(file);return{played:false,reason:'superseded-or-suspended'}}
  const c=this.context,t=c.currentTime,old=this.music;for(const slot of [...this.musicSlots])if(slot!==old)this._disposeMusic(slot);const node=c.createBufferSource(),gain=c.createGain();node.buffer=buffer;node.loop=false;node.connect(gain);gain.connect(this.musicBus);const slot={id:++this.nextMusicId,scene,file,node,gain,started:t,duration:buffer.duration};this.music=slot;this.musicSlots.add(slot);this.maxMusicSlots=Math.max(this.maxMusicSlots,this.musicSlots.size);this.scene=scene;this.pendingScene=null;this.musicStarts++;this.error=null;
  node.onended=()=>this._musicEnded(slot);if(old&&this.musicSlots.has(old)){this.transitionCount++;this._paramSet(gain.gain,0,t);gain.gain.linearRampToValueAtTime(1,t+BUSES.crossfadeSeconds);this._hold(old.gain.gain,t);old.gain.gain.linearRampToValueAtTime(0,t+BUSES.crossfadeSeconds);later(()=>old.node.stop(t+BUSES.crossfadeSeconds+.015))}else this._paramSet(gain.gain,1,t);
  try{node.start(t)}catch(e){this._disposeMusic(slot);this.error=String(e?.message||e);this._emit();return{played:false,reason:'start-failed'}}this._emit();return{played:true,musicId:slot.id,scene};
 }
 async navigate(destination){this.destination=String(destination).slice(0,80);if(this.scene==='menu'||this.pendingScene==='menu'){this._emit();return{played:false,reason:'menu-continuity',musicId:this.music?.id??null}}return this.activateScene('menu')}
 async replay(){const scene=this.scene;if(!scene||!this._running())return{played:false,reason:'no-selected-scene-or-gesture'};this.stopMusic();return this.activateScene(scene)}
 stopMusic(){this.musicToken++;const pending=this.pendingScene;this.pendingScene=null;for(const slot of [...this.musicSlots])this._disposeMusic(slot);this.music=null;this.scene=null;if(pending)this._forgetMusic(MUSIC[pending]);this._emit()}
 _drop(reason){this.cueDrops++;this.lastDropReason=reason;this._emit();return{played:false,reason}}
 _stopCue(){const old=this.cue;this.cue=null;if(old){old.node.onended=null;later(()=>old.node.stop());later(()=>old.node.disconnect())}}
 async playCue(role){if(role==='hyperspace')return this._drop('not-supplied');if(!Object.hasOwn(CUES,role))return this._drop('unknown-cue');const cfg=CUES[role];if(!this._running())return this._drop('gesture-or-resume-required');if(this.muted||this.volume===0)return this._drop('muted');const now=this.now();const previous=this.roleTimes.get(role)??-Infinity;if(now-previous<cfg.cooldown)return this._drop('debounced');const blockingPriority=Math.max(this.cue?.priority??-1,this.pendingCue?.priority??-1);if(blockingPriority>=cfg.priority)return this._drop('busy-higher-or-equal');if(blockingPriority<0&&now-this.lastCueAt<100)return this._drop('global-debounce');
  const token=++this.cueToken;this.pendingCue={role,priority:cfg.priority,token};this.roleTimes.set(role,now);let buffer;try{buffer=await this._buffer(cfg.file)}catch(e){if(token===this.cueToken){this.pendingCue=null;this.error=String(e?.message||e);this._emit()}return this._drop('decode-failed')}if(token!==this.cueToken||this.closed||this.muted||this.volume===0||!this._running()){if(token===this.cueToken)this.pendingCue=null;return this._drop('superseded-or-suspended')}
  this.pendingCue=null;if(this.cue&&this.cue.priority>=cfg.priority)return this._drop('busy-higher-or-equal');if(this.cue){this.cuePreemptions++;this._stopCue()}
  const node=this.context.createBufferSource();node.buffer=buffer;node.loop=false;node.connect(this.sfxBus);const record={role,file:cfg.file,priority:cfg.priority,node,token};this.cue=record;this.cueStarts++;this.lastCueAt=this.now();this.maxSfxSlots=Math.max(this.maxSfxSlots,1);node.onended=()=>{if(this.cue===record){this.cue=null;later(()=>node.disconnect());this._emit()}};try{node.start()}catch(e){this._stopCue();this.error=String(e?.message||e);return this._drop('start-failed')}this._emit();return{played:true,role,file:cfg.file};
 }
 readDigitalPeak(){if(!this.analyser)return null;const arr=new Float32Array(this.analyser.fftSize);this.analyser.getFloatTimeDomainData(arr);let peak=0;for(let i=0;i<arr.length;i++)peak=Math.max(peak,Math.abs(arr[i]));return peak}
 snapshot(){const c=this.context,m=this.music;return{unlocked:this.unlocked,contextState:c?.state??'not-created',scene:this.scene,pendingScene:this.pendingScene,destination:this.destination,musicId:m?.id??null,musicFile:m?.file??(this.scene?MUSIC[this.scene]:null),musicPosition:m?Math.max(0,Math.min(m.duration,c.currentTime-m.started)):null,musicDuration:m?.duration??null,musicStarts:this.musicStarts,musicEnds:this.musicEnds,musicActiveSlots:this.musicSlots.size,maxMusicSlots:this.maxMusicSlots,transitionCount:this.transitionCount,sfxRole:this.cue?.role??null,sfxFile:this.cue?.file??null,sfxActive:this.cue?1:0,sfxStarts:this.cueStarts,sfxDrops:this.cueDrops,sfxPreemptions:this.cuePreemptions,maxSfxSlots:this.maxSfxSlots,lastDropReason:this.lastDropReason,volume:this.volume,muted:this.muted,masterCurrentGain:this.master?.gain.value??null,musicBusGain:BUSES.music,sfxBusGain:BUSES.sfx,crossfadeSeconds:BUSES.crossfadeSeconds,sampleRate:c?.sampleRate??null,error:this.error}}
 async close(){if(this.closed)return;this.closed=true;this.cueToken++;this.pendingCue=null;this._stopCue();this.stopMusic();this.bufferCache.clear();if(this.context)await this.context.close();this._emit()}
}
OrbitalAudioController.MUSIC=MUSIC;OrbitalAudioController.CUES=CUES;OrbitalAudioController.BUSES=BUSES;if(typeof module==='object'&&module.exports)module.exports=OrbitalAudioController;else root.OrbitalAudioController=OrbitalAudioController;
})(typeof window!=='undefined'?window:globalThis);
