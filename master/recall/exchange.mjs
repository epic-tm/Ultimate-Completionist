// Local interchange formats. No network, HTML rendering, APKG parser, archive
// extraction into a filesystem, or decompression of attacker-controlled data.
import {MAX_BACKUP,MAX_MEDIA,mediaFromData,validateState,newCard,matching} from './core.mjs';
const fail=(b,message)=>{if(!b)throw Error(message)};
const clone=x=>JSON.parse(JSON.stringify(x));
const utf8=new TextEncoder(),decoder=new TextDecoder('utf-8',{fatal:true});
export const ZIP_LIMIT=5_000_000;
const ZIP_FORMAT='uc-recall-media-zip-v1',MANIFEST='manifest.json',MAX_FILES=4096;
const mimeExt={ 'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif','audio/mpeg':'mp3','audio/ogg':'ogg','audio/wav':'wav','audio/x-wav':'wav','audio/mp4':'m4a','audio/webm':'webm','audio/aac':'aac' };
const archivePath=name=>name===MANIFEST||/^media\/[a-f0-9]{64}\.(?:png|jpg|webp|gif|mp3|ogg|wav|m4a|webm|aac)$/.test(name);
const crcTable=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
const crc32=bytes=>{let c=0xffffffff;for(const b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0};
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const binary=value=>Uint8Array.from(atob(value),c=>c.charCodeAt(0));
const base64=bytes=>{let s='';for(let i=0;i<bytes.length;i+=32768)s+=String.fromCharCode(...bytes.subarray(i,i+32768));return btoa(s)};
const view=b=>new DataView(b.buffer,b.byteOffset,b.byteLength);
const u16=(v,n)=>v.getUint16(n,true),u32=(v,n)=>v.getUint32(n,true),put16=(v,n,x)=>v.setUint16(n,x,true),put32=(v,n,x)=>v.setUint32(n,x,true);

// A conventional *stored* ZIP: local headers, central directory, EOCD. No compression
// because media is already encoded and bounded, and refusing compressed imports
// avoids zip-bomb decompression. No arbitrary archive paths or extra entries.
export function writeStoredZip(entries){
  fail(entries instanceof Map&&entries.size>0&&entries.size<=MAX_FILES,'Too many archive files');let dataSize=0,centralSize=0;const items=[];
  for(const [name,bytes] of entries){fail(archivePath(name)&&bytes instanceof Uint8Array,'Unsupported archive path or data');const path=utf8.encode(name);items.push({name,path,bytes,offset:dataSize,crc:crc32(bytes)});dataSize+=30+path.length+bytes.length;centralSize+=46+path.length;}
  fail(dataSize+centralSize+22<=ZIP_LIMIT,'Media ZIP exceeds 5 MB');const out=new Uint8Array(dataSize+centralSize+22),v=view(out);let c=dataSize;
  for(const item of items){const {path,bytes,offset:o,crc}=item;put32(v,o,0x04034b50);put16(v,o+4,20);put16(v,o+12,0x21);put32(v,o+14,crc);put32(v,o+18,bytes.length);put32(v,o+22,bytes.length);put16(v,o+26,path.length);out.set(path,o+30);out.set(bytes,o+30+path.length);
    put32(v,c,0x02014b50);put16(v,c+4,20);put16(v,c+6,20);put16(v,c+14,0x21);put32(v,c+16,crc);put32(v,c+20,bytes.length);put32(v,c+24,bytes.length);put16(v,c+28,path.length);put32(v,c+42,o);out.set(path,c+46);c+=46+path.length;}
  put32(v,c,0x06054b50);put16(v,c+8,items.length);put16(v,c+10,items.length);put32(v,c+12,centralSize);put32(v,c+16,dataSize);return out;
}
export function readStoredZip(bytes){
  fail(bytes instanceof Uint8Array&&bytes.length>=22&&bytes.length<=ZIP_LIMIT,'Invalid ZIP size or file');const v=view(bytes),end=bytes.length-22;
  fail(u32(v,end)===0x06054b50&&u16(v,end+4)===0&&u16(v,end+6)===0&&u16(v,end+20)===0,'Unsupported or truncated ZIP end record');const n=u16(v,end+10),csize=u32(v,end+12),coff=u32(v,end+16);fail(n===u16(v,end+8)&&n>0&&n<=MAX_FILES&&coff+csize===end,'Invalid ZIP central directory');
  const files=new Map(),ranges=[];let c=coff;for(let i=0;i<n;i++){
    fail(c+46<=end&&u32(v,c)===0x02014b50,'Invalid ZIP central entry');const flags=u16(v,c+8),method=u16(v,c+10),crc=u32(v,c+16),size=u32(v,c+24),packed=u32(v,c+20),nl=u16(v,c+28),extra=u16(v,c+30),comment=u16(v,c+32),disk=u16(v,c+34),o=u32(v,c+42);fail((flags===0||flags===0x800)&&method===0&&packed===size&&extra===0&&comment===0&&disk===0&&nl>0&&nl<=100&&c+46+nl<=end,'Only the uncompressed Recall media ZIP format is accepted');const name=decoder.decode(bytes.subarray(c+46,c+46+nl));fail(archivePath(name)&&!files.has(name),'Unsafe or duplicate ZIP path');c+=46+nl;
    fail(o+30<=coff&&u32(v,o)===0x04034b50,'Invalid ZIP local header');const endData=o+30+nl+size;fail(u16(v,o+6)===flags&&u16(v,o+8)===method&&u32(v,o+14)===crc&&u32(v,o+18)===size&&u32(v,o+22)===size&&u16(v,o+26)===nl&&u16(v,o+28)===0&&endData<=coff,'ZIP local and central records disagree');fail(decoder.decode(bytes.subarray(o+30,o+30+nl))===name,'ZIP filename mismatch');
    const data=bytes.subarray(o+30+nl,endData);fail(crc32(data)===crc,'ZIP file checksum failed');fail(name===MANIFEST?data.length<=MAX_BACKUP*4:data.length>0&&data.length<=MAX_MEDIA,'Archive file exceeds allowed size');files.set(name,data);ranges.push([o,endData]);
  }
  fail(c===end,'Unexpected ZIP directory bytes');ranges.sort((a,b)=>a[0]-b[0]);let offset=0;for(const [start,finish] of ranges){fail(start===offset,'Overlapping or hidden ZIP entries');offset=finish;}fail(offset===coff&&files.has(MANIFEST),'Missing archive manifest or unreferenced bytes');return files;
}
export async function exportMediaZip(state,scheduler){
  const data=validateState(state,scheduler),files=new Map(),refs=new Map();fail(JSON.stringify(data).length<=MAX_BACKUP,'Library exceeds allowed size');for(const card of data.cards)for(const side of ['mediaFront','mediaBack']){const source=card[side];if(!source)continue;let ref=refs.get(source);if(!ref){const match=/^data:([^;]+);base64,(.+)$/.exec(mediaFromData(source)),mime=match[1],bytes=binary(match[2]),digest=await hash(bytes),path=`media/${digest}.${mimeExt[mime]}`;ref={path,mime};files.set(path,bytes);refs.set(source,ref);}card[side]=ref;}
  files.set(MANIFEST,utf8.encode(JSON.stringify({format:ZIP_FORMAT,collection:data})));return {bytes:writeStoredZip(files),mediaCount:files.size-1,cards:data.cards.length};
}
export async function importMediaZip(bytes,scheduler){
  const files=readStoredZip(bytes),manifest=JSON.parse(decoder.decode(files.get(MANIFEST)));fail(manifest&&manifest.format===ZIP_FORMAT&&manifest.collection&&Array.isArray(manifest.collection.cards),'Not a Recall media backup');const data=manifest.collection;fail(data.cards.length<=15000,'Too many cards');const used=new Set([MANIFEST]),memo=new Map(),digests=new Map();let expandedMediaChars=0;
  for(const card of data.cards){fail(card&&typeof card==='object'&&!Array.isArray(card),'Invalid card');for(const side of ['mediaFront','mediaBack']){const ref=card[side];if(ref===null||ref===undefined){card[side]=null;continue;}fail(typeof ref==='object'&&!Array.isArray(ref)&&typeof ref.mime==='string'&&Object.hasOwn(mimeExt,ref.mime)&&typeof ref.path==='string'&&archivePath(ref.path)&&ref.path!==MANIFEST&&ref.path.endsWith('.'+mimeExt[ref.mime])&&files.has(ref.path),'Missing or invalid media reference');const content=files.get(ref.path);let digest=digests.get(ref.path);if(!digest){digest=await hash(content);digests.set(ref.path,digest);}fail(ref.path.startsWith('media/'+digest+'.'),'Media SHA-256 checksum failed');used.add(ref.path);const key=ref.path+'|'+ref.mime;if(!memo.has(key))memo.set(key,mediaFromData(`data:${ref.mime};base64,${base64(content)}`));const restoredMedia=memo.get(key);expandedMediaChars+=restoredMedia.length;fail(expandedMediaChars<=MAX_BACKUP,'Expanded media exceeds local storage');card[side]=restoredMedia;}}
  fail(used.size===files.size,'Archive contains unreferenced files');const restored=validateState(data,scheduler);fail(JSON.stringify(restored).length<=MAX_BACKUP,'Restored library exceeds local storage');return {state:restored,mediaCount:files.size-1};
}

// Anki-compatible UTF-8 TAB-separated Basic text interchange. Quoted cells
// preserve tabs, newlines and doubled quotes. HTML/cards with external media
// are intentionally not interpreted. User chooses a single destination deck.
const tagsFrom=s=>[...new Set(s.trim().split(/\s+/).filter(Boolean))];
const validTags=tags=>{fail(tags.length<=20&&tags.every(t=>t.length<=60),'Maximum 20 tags of 60 characters per card');return tags};
function parseRows(raw){const rows=[];let row=[],cell='',quoted=false,closed=false;
  function push(){row.push(cell);cell='';closed=false;}function finish(){push();if(row.some(x=>x.trim()))rows.push(row);row=[];}
  for(let i=0;i<raw.length;i++){const ch=raw[i];if(quoted){if(ch==='"'){if(raw[i+1]==='"'){cell+='"';i++;}else{quoted=false;closed=true;}}else cell+=ch;continue;}
    if(ch==='\t'){push();continue;}if(ch==='\n'){finish();continue;}fail(!closed,'Unexpected character after quoted TSV field');if(ch==='"'&&cell===''){quoted=true;continue;}cell+=ch;}
  fail(!quoted,'Unclosed quoted TSV field');if(row.length||cell||closed)finish();return rows;}
export function parseAnkiText(raw){
  fail(typeof raw==='string'&&raw.length<=250000,'TSV too large');let data=raw.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n'),lines=data.split('\n'),headers={},comments=0,start=0;
  // Index the header prefix once; shifting a near-limit array for every blank
  // line is quadratic and can freeze the device's import preview.
  while(start<lines.length&&(!lines[start].trim()||lines[start].startsWith('#'))){const line=lines[start++];if(line.startsWith('#')){const m=/^#([^:]+):(.*)$/.exec(line);if(!m){comments++;continue;}const key=m[1].trim().toLowerCase();fail(['separator','html','tags','columns','tags column','deck','notetype'].includes(key),`Unsupported Anki header: ${key}. Export Basic text without GUID, deck or note-type columns.`);fail(!Object.hasOwn(headers,key),'Duplicate Anki header: '+key);headers[key]=m[2];}}
  if(headers.separator!==undefined)fail(headers.separator==='\t'||headers.separator.trim().toLowerCase()==='tab','This importer requires a tab-separated file');if(headers.html!==undefined)fail(headers.html.trim().toLowerCase()==='false','HTML text import is not supported. Export plain text, or set HTML to false only if fields are literal text.');if(headers.notetype!==undefined)fail(headers.notetype.trim().toLowerCase()==='basic','Export Basic text; other note types are not supported.');
  const globalTags=headers.tags?tagsFrom(headers.tags):[],rows=parseRows(lines.slice(start).join('\n'));fail(rows.length>0&&rows.length<=1000,'TSV needs 1–1,000 nonempty rows');const width=headers.columns?headers.columns.split('\t').length:rows[0].length;fail(width===2||width===3,'Each row needs Front, Back, and optionally Tags');let tagIndex=headers['tags column']!==undefined?Number(headers['tags column'].trim())-1:width===3?2:-1;fail((width===2&&tagIndex===-1)||(width===3&&Number.isInteger(tagIndex)&&tagIndex>=0&&tagIndex<3),'Invalid tags column');const regular=Array.from({length:width},(_,i)=>i).filter(i=>i!==tagIndex);const records=rows.map((row,i)=>{fail(row.length===width,`Row ${i+1}: expected ${width} columns`);const front=row[regular[0]].trim(),back=row[regular[1]].trim();fail(front&&back&&front.length<=4000&&back.length<=4000,`Row ${i+1}: Front and Back must have 1–4,000 characters`);const tags=validTags([...new Set([...globalTags,...(tagIndex>=0?tagsFrom(row[tagIndex]):[])])]);return {front,back,tags}});return {records,deckHint:headers.deck?.trim()||'',comments};
}
export function planAnkiText(state,scheduler,deckId,raw,now=new Date()){
  const {records,deckHint}=parseAnkiText(raw);fail(state.decks.some(d=>d.id===deckId&&d.kind==='personal'&&!d.archived),'Choose an active personal deck');const next=clone(state),existing=new Map();for(const card of next.cards.filter(c=>c.deckId===deckId)){const key=card.front.normalize('NFC');if(!existing.has(key))existing.set(key,[]);existing.get(key).push(card)}let duplicates=0;const conflicts=[],added=[];for(const row of records){const key=row.front.normalize('NFC'),found=existing.get(key);if(found){if(found.some(c=>c.back.normalize('NFC')===row.back.normalize('NFC')&&!c.mediaFront&&!c.mediaBack))duplicates++;else conflicts.push({type:'text',label:row.front,reason:'Same prompt already exists with a different answer or media'});continue;}const card=newCard(next,scheduler,{...row,deckId},now);existing.set(key,[card]);added.push(card);}
  fail(JSON.stringify(next).length<=MAX_BACKUP,'Merged library exceeds local storage');return {state:validateState(next,scheduler),added:added.length,identical:duplicates,restored:0,newDecks:0,skipped:0,conflicts,deckHint,preview:added.slice(0,5).map(c=>({front:c.front,back:c.back}))};
}
const quote=s=>/[\t\n\r"]/.test(s)||s.startsWith('#')?'"'+s.replace(/"/g,'""')+'"':s;
export function exportAnkiText(state,deckId){const cards=matching(state,{deckId}),plain=cards.filter(c=>!c.mediaFront&&!c.mediaBack&&!c.mask),lines=['#separator:Tab','#html:false','#tags column:3','#columns:Front\tBack\tTags'];for(const c of plain)lines.push([c.front,c.back,c.tags.map(t=>t.replace(/\s+/g,'_')).join(' ')].map(quote).join('\t'));return {text:lines.join('\n')+'\n',count:plain.length,skipped:cards.length-plain.length};}
