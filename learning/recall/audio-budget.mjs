// Bounded *uncompressed* WAV structural/resource validation, not a codec.
// RIFF integers are little-endian. No samples are decoded, expanded or allocated.
export const MAX_WAV_RATE=48000, MIN_WAV_RATE=8000, MAX_WAV_CHANNELS=2, MAX_AUDIO_SECONDS=60;
const ok=(v,m)=>{if(!v)throw Error(m)};
const four=(b,i)=>String.fromCharCode(...b.subarray(i,i+4));
export function validateWavBudget(bytes){
 ok(bytes instanceof Uint8Array&&bytes.length>=44&&bytes.length<=450000,'Invalid WAV size');
 const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),u16=i=>d.getUint16(i,true),u32=i=>d.getUint32(i,true);
 ok(four(bytes,0)==='RIFF'&&four(bytes,8)==='WAVE'&&u32(4)===bytes.length-8,'Invalid WAV RIFF length');
 let format=null, dataSize=null, fact=null, count=0;
 function chunks(start,end,callback){for(let p=start;p<end;){ok(++count<=256&&end-p>=8,'Invalid or excessive WAV chunks');const name=four(bytes,p),n=u32(p+4),q=p+8,stop=q+n,next=stop+(n&1);ok(stop<=end&&next<=end,'Truncated WAV chunk');if(n&1)ok(bytes[stop]===0,'Invalid WAV padding');callback(name,q,n);p=next;}}
 chunks(12,bytes.length,(name,p,n)=>{
  if(name==='fmt '){ok(!format&&dataSize===null&&[16,18,40].includes(n),'Unsupported or duplicate WAV format header');let tag=u16(p);const channels=u16(p+2),rate=u32(p+4),average=u32(p+8),align=u16(p+12),bits=u16(p+14);let validBits=bits;
   if(tag===0xfffe){ok(n===40&&u16(p+16)===22,'Invalid WAV extensible format');validBits=u16(p+18);const channelMask=u32(p+20);const guid=bytes.subarray(p+24,p+40);ok(guid.slice(2).join(',')==='0,0,0,0,16,0,128,0,0,170,0,56,155,113','Unsupported WAV extensible subtype');tag=guid[0]+guid[1]*256;ok(channelMask===0||(channels===1&&channelMask===4)||(channels===2&&channelMask===3),'Unsupported WAV channel layout');}
   else ok(n===16||(n===18&&u16(p+16)===0),'Unsupported WAV format extension');
   ok(tag===1||tag===3,'WAV must contain uncompressed PCM or IEEE float audio');ok(channels>=1&&channels<=MAX_WAV_CHANNELS,'WAV must be mono or stereo');ok(rate>=MIN_WAV_RATE&&rate<=MAX_WAV_RATE,'WAV sample rate must be 8–48 kHz');ok(tag===1?[8,16,24,32].includes(bits)&&validBits>=1&&validBits<=bits:bits===32&&validBits===32,'Unsupported WAV sample size');ok(align===channels*bits/8&&average===rate*align,'Invalid WAV block alignment or byte rate');format={channels,rate,align,bits,tag};
  }else if(name==='data'){ok(format&&dataSize===null&&n>0&&n%format.align===0,'Missing, duplicate or unaligned WAV sample data');dataSize=n;}
  else if(name==='fact'){ok(fact===null&&n===4,'Invalid or duplicate WAV fact chunk');fact=u32(p);}
  else if(name==='LIST'){ok(n>=4&&four(bytes,p)==='INFO','Unsupported WAV list type');chunks(p+4,p+n,(sub,offset,size)=>{ok(/^I[A-Z0-9 ]{3}$/.test(sub)&&size<=65536,'Unsupported WAV INFO field');});}
  else ok(name==='JUNK'||name==='PAD ','Unsupported WAV chunk');
 });
 ok(format&&dataSize!==null,'WAV is missing format or sample data');const frames=dataSize/format.align,seconds=frames/format.rate;ok(fact===null||fact===frames,'WAV sample count conflicts with data');ok(seconds<=MAX_AUDIO_SECONDS,'WAV must be 60 seconds or less');return {channels:format.channels,sampleRate:format.rate,frames,seconds};
}
