import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createDeflate} from 'node:zlib';import {once} from 'node:events';import {createHash} from 'node:crypto';
import FSRS from '../vendor/ts-fsrs-6.0.1.js';
import {validateImageBudget,MAX_IMAGE_PIXELS,MAX_IMAGE_SIDE,MAX_IMAGE_FRAMES} from '../image-budget.mjs';
import {mediaFromData,blank,newDeck,newCard,newOcclusionCards,rate,makeScheduler,parseBackup,MAX_MEDIA} from '../core.mjs';
import {writeStoredZip,importMediaZip,exportMediaZip} from '../exchange.mjs';
import {graphImage} from '../starter.mjs';
const fixtures=JSON.parse(readFileSync(new URL('./image-fixtures.json',import.meta.url)));const fixture=name=>Buffer.from(fixtures[name].base64,'base64');const uri=(mime,bytes)=>`data:${mime};base64,${Buffer.from(bytes).toString('base64')}`;
const crc=(bytes)=>{let c=0xffffffff;for(const byte of bytes){c^=byte;for(let i=0;i<8;i++)c=c&1?0xedb88320^(c>>>1):c>>>1;}return(c^0xffffffff)>>>0};
function chunk(type,data){const header=Buffer.alloc(8);header.writeUInt32BE(data.length);header.write(type,4,'ascii');const tail=Buffer.alloc(4);tail.writeUInt32BE(crc(Buffer.concat([header.subarray(4),data])));return Buffer.concat([header,data,tail]);}
function ihdr(w,h){const data=Buffer.alloc(13);data.writeUInt32BE(w);data.writeUInt32BE(h,4);data[8]=8;data[9]=0;return chunk('IHDR',data);}
// Generates a genuinely valid grayscale PNG with streaming zlib input. Only a
// single source row is allocated; the 144 MB raster is never materialized or
// decompressed. A reproducible compressed dimension-bomb fixture, not shipped
// as an image asset and never passed to a decoder.
async function grayscalePNG(w,h){const def=createDeflate({level:9}),chunks=[];def.on('data',x=>chunks.push(x));const finished=once(def,'end'),row=Buffer.alloc(w+1);for(let y=0;y<h;y++)if(!def.write(row))await once(def,'drain');def.end();await finished;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ihdr(w,h),chunk('IDAT',Buffer.concat(chunks)),chunk('IEND',Buffer.alloc(0))]);}
const oversized=await grayscalePNG(12000,12000);const scheduler=await makeScheduler(FSRS),now=new Date('2026-12-27T09:00:00.000Z');
function staticCard(){let s=blank(),d=newDeck(s,'Image safety fixture'),c=newCard(s,scheduler,{deckId:d.id,front:'Image question',back:'Answer',mediaFront:graphImage,mask:{x:1,y:1,w:5,h:5}},now);rate(s,scheduler,c.id,4,now);return {s,d,c};}
const valid=(mime,b)=>validateImageBudget(mime,b);
const bad=(mime,b,pattern)=>assert.throws(()=>mediaFromData(uri(mime,b)),pattern);

test('all 24 real static/animated/metadata image fixtures are classified; accepted byte strings remain unchanged',()=>{
 let accepted=0,rejected=0;for(const [name,f] of Object.entries(fixtures)){const b=fixture(name),data=uri(f.mime,b);if(f.accepted){assert.deepEqual(valid(f.mime,b),{width:f.width,height:f.height,frames:1},name);assert.equal(mediaFromData(data),data,name);accepted++;}else{assert.throws(()=>mediaFromData(data),/Animated images|compressed metadata/,name);rejected++;}}
 assert.equal(accepted,17);assert.equal(rejected,7);assert.equal(MAX_IMAGE_FRAMES,1);assert.equal(MAX_IMAGE_SIDE,4096);assert.equal(MAX_IMAGE_PIXELS,4_000_000);
});
test('valid 12000×12000 PNG compressed below encoded-size cap is rejected before decode; side and pixel caps are independent',async()=>{
 assert.ok(oversized.length>100000&&oversized.length<MAX_MEDIA,oversized.length);bad('image/png',oversized,/4 megapixels|4096/);
 const pixelOnly=Buffer.concat([fixture('png').subarray(0,8),ihdr(3000,2000),fixture('png').subarray(33)]);bad('image/png',pixelOnly,/4 megapixels/);
 const sideOnly=Buffer.concat([fixture('png').subarray(0,8),ihdr(4097,1),fixture('png').subarray(33)]);bad('image/png',sideOnly,/4096/);
 const safe=await grayscalePNG(4096,976);assert.deepEqual(valid('image/png',safe),{width:4096,height:976,frames:1});
});
test('PNG rejects malformed CRC, duplicate/ambiguous header, animation markers and trailing bytes',()=>{
 const p=fixture('png'),corrupt=Buffer.from(p);corrupt[45]^=1;bad('image/png',corrupt,/CRC/);bad('image/png',Buffer.concat([p.subarray(0,33),p.subarray(8,33),p.subarray(33)]),/duplicate/);
 const ctrl=Buffer.alloc(8);ctrl.writeUInt32BE(1);bad('image/png',Buffer.concat([p.subarray(0,33),chunk('acTL',ctrl),p.subarray(33)]),/Animated/);bad('image/png',Buffer.concat([p,Buffer.from([0])]),/trailing/);
});
test('JPEG rejects excessive dimensions, duplicate frame, dynamic DNL, truncation and concatenated images',()=>{
 const b=fixture('jpeg'),sof=b.indexOf(Buffer.from([255,0xc0]));assert.ok(sof>=0);let large=Buffer.from(b);large.writeUInt16BE(12000,sof+5);large.writeUInt16BE(12000,sof+7);bad('image/jpeg',large,/4 megapixels|4096/);
 const sofEnd=sof+2+b.readUInt16BE(sof+2);bad('image/jpeg',Buffer.concat([b.subarray(0,sofEnd),b.subarray(sof,sofEnd),b.subarray(sofEnd)]),/multiple/);
 const sos=b.indexOf(Buffer.from([255,0xda]));bad('image/jpeg',Buffer.concat([b.subarray(0,sos),Buffer.from([255,0xdc,0,4,0,20]),b.subarray(sos)]),/DNL|alternate/);
 bad('image/jpeg',b.subarray(0,b.length-1),/truncated|missing|unterminated/);bad('image/jpeg',Buffer.concat([b,b]),/trailing/);
});
test('WebP checks both VP8/VP8L dimensions, extended canvas agreement, animation and RIFF length',()=>{
 const v=fixture('webp'),vp=v.indexOf(Buffer.from('VP8 '));assert.ok(vp>=0);let large=Buffer.from(v);large.writeUInt16LE(4000,vp+8+6);large.writeUInt16LE(4000,vp+8+8);bad('image/webp',large,/4 megapixels/);
 const l=fixture('webp-lossless'),lp=l.indexOf(Buffer.from('VP8L'));let huge=Buffer.from(l);huge.writeUInt32LE((3999|(3999<<14))>>>0,lp+8+1);bad('image/webp',huge,/4 megapixels/);
 const x=fixture('webp-alpha-lossy'),xp=x.indexOf(Buffer.from('VP8X'));assert.ok(xp>=0);let conflict=Buffer.from(x);conflict[xp+8+4]=0;bad('image/webp',conflict,/dimensions disagree/);let canvas=Buffer.from(x);canvas[xp+8+4]=0xff;canvas[xp+8+5]=0xff;canvas[xp+8+6]=0;bad('image/webp',canvas,/4096/);let animation=Buffer.from(x);animation[xp+8]|=2;bad('image/webp',animation,/Animated/);
 let riff=Buffer.from(v);riff.writeUInt32LE(1,4);bad('image/webp',riff,/RIFF/);bad('image/webp',Buffer.concat([v,Buffer.from([0])]),/RIFF/);
});
test('GIF bounds both logical canvas and individual frame, rejects extra frames/loop/unknown/truncated blocks',()=>{
 const b=fixture('gif');let large=Buffer.from(b);large.writeUInt16LE(12000,6);large.writeUInt16LE(12000,8);bad('image/gif',large,/4096/);
 let o=13;if(b[10]&0x80)o+=3*2**((b[10]&7)+1);assert.equal(b[o],0x2c);let frame=Buffer.from(b);frame.writeUInt16LE(30,o+1+4);bad('image/gif',frame,/frame exceeds/);let over=Buffer.from(b);over.writeUInt16LE(12000,o+1+4);bad('image/gif',over,/4096/);
 bad('image/gif',fixture('gif-animated'),/Animated/);bad('image/gif',fixture('gif-loop-declared'),/Animated/);bad('image/gif',b.subarray(0,b.length-1),/trailer|truncated/);bad('image/gif',Buffer.concat([b,Buffer.from([0])]),/trailing/);
});
test('every supported static format fails closed on truncated containers and wrong MIME',()=>{
 for(const name of ['png','jpeg','webp','gif']){const f=fixtures[name],b=fixture(name);assert.throws(()=>mediaFromData(uri(f.mime,b.subarray(0,b.length-1))),name);const wrong=f.mime==='image/png'?'image/jpeg':'image/png';assert.throws(()=>mediaFromData(uri(wrong,b)),/format/,name);}
});
test('new cards, old valid snapshots and JSON/ZIP import use same validator; invalid image is never installed',async()=>{
 const {s,d,c}=staticCard(),data=uri('image/png',oversized),before=JSON.stringify(s);assert.throws(()=>newCard(s,scheduler,{deckId:d.id,front:'oversized',back:'answer',mediaFront:data},now),/4 megapixels/);assert.equal(JSON.stringify(s),before);
 const regions=[{rect:{x:1,y:1,w:5,h:5}},{rect:{x:20,y:20,w:5,h:5}}];assert.throws(()=>newOcclusionCards(s,scheduler,{deckId:d.id,front:'oversized',back:'answer',mediaFront:data},regions,'all',now),/4 megapixels/);assert.equal(JSON.stringify(s),before);
 const old=JSON.parse(before);delete old.cards[0].occlusionGroup;const restored=parseBackup(JSON.stringify(old),scheduler);assert.equal(restored.cards[0].id,c.id);assert.deepEqual(restored.cards[0].schedule,c.schedule);assert.deepEqual(restored.logs,s.logs);assert.deepEqual(restored,s);
 const corrupt=JSON.parse(before);corrupt.cards[0].mediaFront=data;assert.throws(()=>parseBackup(JSON.stringify(corrupt),scheduler),/4 megapixels/);await assert.rejects(()=>exportMediaZip(corrupt,scheduler),/4 megapixels/);
 const path=`media/${createHash('sha256').update(oversized).digest('hex')}.png`,collection=JSON.parse(before);collection.cards[0].mediaFront={path,mime:'image/png'};const zip=writeStoredZip(new Map([[path,oversized],['manifest.json',Buffer.from(JSON.stringify({format:'uc-recall-media-zip-v1',collection}))]]));await assert.rejects(()=>importMediaZip(zip,scheduler),/4 megapixels/);assert.equal(JSON.stringify(s),before);
});
