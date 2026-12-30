/* Pre-decode raster resource gate for Recall attachments. The input is already
 * bounded to 450 KB by core.mjs. No Image, createImageBitmap, canvas, decoder,
 * decompression, network, or metadata-generated size is used here. Inspect the
 * declared canvas/frame geometry and container structure before rendering. */
export const MAX_IMAGE_SIDE=4096;
export const MAX_IMAGE_PIXELS=4_000_000;
export const MAX_IMAGE_FRAMES=1;
const MAX_BLOCKS=8192,MAX_JPEG_SCANS=32,MAX_JPEG_SEGMENTS=2048,MAX_WEBP_CHUNKS=128;
const check=(condition,format,detail)=>{if(!condition)throw Error(`Invalid ${format} image structure: ${detail}`)};
function geometry(width,height,format){
  check(Number.isInteger(width)&&Number.isInteger(height)&&width>0&&height>0,format,'invalid image dimensions');
  if(width>MAX_IMAGE_SIDE||height>MAX_IMAGE_SIDE||width*height>MAX_IMAGE_PIXELS)throw Error('Image exceeds 4 megapixels or 4096 pixels per side. Resize it before importing.');
  return {width,height,frames:MAX_IMAGE_FRAMES};
}
const rejectAnimation=()=>{throw Error('Animated images are not supported. Export a single static frame before importing.');};
const bytesText=(b,start,n)=>String.fromCharCode(...b.subarray(start,start+n));
const view=b=>new DataView(b.buffer,b.byteOffset,b.byteLength);
const u16be=(v,o)=>v.getUint16(o,false),u16le=(v,o)=>v.getUint16(o,true),u32be=(v,o)=>v.getUint32(o,false),u32le=(v,o)=>v.getUint32(o,true);
const u24le=(b,o)=>b[o]|(b[o+1]<<8)|(b[o+2]<<16);
const crcTable=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
function crc32(b,start,end){let c=0xffffffff;for(let i=start;i<end;i++)c=crcTable[(c^b[i])&255]^(c>>>8);return (c^0xffffffff)>>>0;}

// PNG chunk structure + static-only geometry. CRCs verify chunk boundaries,
// not the compressed raster itself. Compressed ancillary metadata is excluded
// because it can expand independently of the declared raster pixel budget.
function png(b){const f='PNG',v=view(b);check(b.length>=33&&[137,80,78,71,13,10,26,10].every((x,i)=>b[i]===x),f,'missing signature or header');
  check(u32be(v,8)===13&&bytesText(b,12,4)==='IHDR',f,'IHDR must be first and exactly 13 bytes');
  const size=geometry(u32be(v,16),u32be(v,20),f),depth=b[24],color=b[25],depths={0:[1,2,4,8,16],2:[8,16],3:[1,2,4,8],4:[8,16],6:[8,16]};
  check(Object.hasOwn(depths,color)&&depths[color].includes(depth)&&b[26]===0&&b[27]===0&&(b[28]===0||b[28]===1),f,'unsupported IHDR fields');
  let offset=8,blocks=0,seenHeader=false,seenPalette=false,seenData=false,dataEnded=false,dataBytes=0;
  while(offset<b.length){check(++blocks<=MAX_BLOCKS&&offset+12<=b.length,f,'truncated or excessive chunks');const length=u32be(v,offset),type=bytesText(b,offset+4,4),start=offset+8,end=start+length;check(/^[A-Za-z]{4}$/.test(type)&&end+4<=b.length,f,'invalid chunk type or length');
    if(['acTL','fcTL','fdAT'].includes(type))rejectAnimation();
    check(type[2]===type[2].toUpperCase(),f,'unsupported reserved chunk bit');
    check(crc32(b,offset+4,end)===u32be(v,end),f,'chunk CRC mismatch');
    if(type==='IHDR'){check(!seenHeader&&offset===8&&length===13,f,'duplicate or misplaced header');seenHeader=true;}
    else if(type==='PLTE'){check(seenHeader&&!seenPalette&&!seenData&&![0,4].includes(color)&&length>=3&&length<=768&&length%3===0&&(color!==3||length/3<=2**depth),f,'invalid palette');seenPalette=true;}
    else if(type==='IDAT'){check(seenHeader&&!dataEnded&&(color!==3||seenPalette),f,'misplaced image data or missing palette');seenData=true;dataBytes+=length;}
    else if(type==='IEND'){check(seenHeader&&seenData&&dataBytes>0&&length===0&&end+4===b.length,f,'missing data, malformed end or trailing bytes');return size;}
    else{
      check(type[0]===type[0].toLowerCase(),f,'unknown critical chunk');
      if(type==='iCCP'||type==='zTXt')throw Error('PNG contains compressed metadata. Re-export a static PNG without compressed metadata before importing.');
      if(type==='iTXt'){
        let keyword=start;while(keyword<end&&b[keyword]!==0)keyword++;
        check(keyword>start&&keyword-start<=79&&keyword+3<=end,f,'malformed international text header');
        const flag=b[keyword+1],method=b[keyword+2];check((flag===0||flag===1)&&method===0,f,'invalid international text compression fields');if(flag===1)throw Error('PNG contains compressed metadata. Re-export a static PNG without compressed metadata before importing.');
        let lang=keyword+3;while(lang<end&&b[lang]!==0)lang++;check(lang<end,f,'missing text language terminator');let translated=lang+1;while(translated<end&&b[translated]!==0)translated++;check(translated<end,f,'missing translated keyword terminator');
      }
      if(seenData)dataEnded=true;
    }
    offset=end+4;
  }
  throw Error('Invalid PNG image structure: missing complete IEND chunk');
}

// JPEG marker stream: one 8-bit Huffman-coded static frame, baseline/extended
// sequential/progressive. Scan through entropy byte stuffing/restart markers
// without decoding coefficients. Reject alternate frame/DNL/hierarchical modes,
// concatenated codestreams and excessive progressive work.
function jpeg(b){const f='JPEG',v=view(b);check(b.length>=4&&b[0]===255&&b[1]===216,f,'missing start of image');let offset=2,segments=0,scans=0,frame=null,components=null,frameMarker=0,inScan=false,scanData=false;
  while(offset<b.length){
    if(inScan){while(offset<b.length&&b[offset]!==255){scanData=true;offset++;}check(offset<b.length,f,'unterminated scan');let markerAt=offset+1;while(markerAt<b.length&&b[markerAt]===255)markerAt++;check(markerAt<b.length,f,'truncated scan marker');const marker=b[markerAt];
      if(marker===0){scanData=true;offset=markerAt+1;continue;}if(marker>=0xd0&&marker<=0xd7){offset=markerAt+1;continue;}
      check(scanData,f,'empty entropy scan');inScan=false;
    }
    check(++segments<=MAX_JPEG_SEGMENTS&&b[offset]===255,f,'missing marker or excessive segments');while(offset<b.length&&b[offset]===255)offset++;check(offset<b.length,f,'truncated marker');const marker=b[offset++];
    if(marker===0xd9){check(frame&&scans>0&&offset===b.length,f,'missing frame/scan or trailing bytes');return frame;}
    check(marker!==0xd8&&!(marker>=0xd0&&marker<=0xd7)&&marker!==0&&marker!==1,f,'unexpected standalone marker');
    check(offset+2<=b.length,f,'truncated segment length');const length=u16be(v,offset),start=offset+2,end=offset+length;check(length>=2&&end<=b.length,f,'invalid segment length');
    if([0xc0,0xc1,0xc2].includes(marker)){
      check(!frame&&scans===0&&length>=11&&b[start]===8,f,'multiple or unsupported frame headers');const n=b[start+5];check(n>=1&&n<=4&&length===8+3*n,f,'invalid frame component table');frame=geometry(u16be(v,start+3),u16be(v,start+1),f);frameMarker=marker;components=new Set();let sampling=0;
      for(let i=0;i<n;i++){const p=start+6+3*i,id=b[p],hv=b[p+1],h=hv>>4,vert=hv&15;check(!components.has(id)&&h>=1&&h<=4&&vert>=1&&vert<=4&&b[p+2]<=3,f,'invalid frame component');components.add(id);sampling+=h*vert;}
      check(sampling<=10,f,'excessive sampling factors');
    }else if(marker===0xda){
      check(frame&&++scans<=MAX_JPEG_SCANS&&length>=8,f,'scan before frame or excessive scans');const n=b[start];check(n>=1&&n<=components.size&&length===6+2*n,f,'invalid scan component table');const ids=new Set();for(let i=0;i<n;i++){const id=b[start+1+2*i],tables=b[start+2+2*i];check(components.has(id)&&!ids.has(id)&&(tables>>4)<=3&&(tables&15)<=3,f,'invalid scan component');ids.add(id);}
      const ss=b[end-3],se=b[end-2],ahal=b[end-1];check(ss<=se&&se<=63&&(ahal>>4)<=13&&(ahal&15)<=13,f,'invalid spectral selection');
      if(frameMarker!==0xc2)check(ss===0&&se===63&&ahal===0,f,'unsupported sequential scan fields');else check((ss===0&&se===0)||(ss>0&&n===1),f,'invalid progressive scan fields');
      inScan=true;scanData=false;
    }else if(marker===0xdb){ // Quantization tables: bounded precision/table identifiers.
      let p=start;check(p<end,f,'empty quantization table segment');while(p<end){const descriptor=b[p++],precision=descriptor>>4;check(precision<=1&&(descriptor&15)<=3,f,'invalid quantization table');p+=precision?128:64;check(p<=end,f,'truncated quantization table');}
    }else if(marker===0xc4){ // Huffman table headers and code-count envelope only.
      let p=start;check(p<end,f,'empty Huffman table segment');while(p<end){check(p+17<=end,f,'truncated Huffman table');const descriptor=b[p++];check((descriptor>>4)<=1&&(descriptor&15)<=3,f,'invalid Huffman table');let count=0,available=1;for(let i=0;i<16;i++){const n=b[p++];available=available*2-n;check(available>=0,f,'oversubscribed Huffman table');count+=n;}check(count>=1&&count<=256&&p+count<=end,f,'invalid Huffman table symbols');p+=count;}
    }else if(marker===0xdd){check(length===4,f,'invalid restart interval');}
    else check((marker>=0xe0&&marker<=0xef)||marker===0xfe,f,'unsupported frame/marker (including DNL or alternate frames)');
    offset=end;
  }
  throw Error('Invalid JPEG image structure: missing complete end of image');
}

// WebP RIFF: exactly one VP8 keyframe or VP8L image; the extended VP8X canvas
// and the embedded bitstream dimensions must agree, never pick the smaller
// declaration. Animated flags/chunks are rejected even with a single frame.
function webp(b){const f='WebP',v=view(b);check(b.length>=20&&bytesText(b,0,4)==='RIFF'&&bytesText(b,8,4)==='WEBP'&&u32le(v,4)+8===b.length,f,'invalid RIFF header or length');let offset=12,chunks=0,canvas=null,image=null,kind='',flags=0,alpha=false,losslessAlpha=false;const encountered=new Set();
  while(offset<b.length){check(++chunks<=MAX_WEBP_CHUNKS&&offset+8<=b.length,f,'truncated or excessive chunks');const type=bytesText(b,offset,4),len=u32le(v,offset+4),start=offset+8,end=start+len,next=end+(len&1);check(next<=b.length&&(!(len&1)||b[end]===0),f,'invalid chunk size or padding');if(type==='ANIM'||type==='ANMF')rejectAnimation();check(!encountered.has(type),f,'duplicate chunk');encountered.add(type);
    if(type==='VP8X'){check(chunks===1&&len===10,f,'misplaced extended canvas');flags=b[start];if(flags&2)rejectAnimation();check(!(flags&0xc1)&&b[start+1]===0&&b[start+2]===0&&b[start+3]===0,f,'reserved canvas fields');canvas=geometry(u24le(b,start+4)+1,u24le(b,start+7)+1,f);}
    else if(type==='VP8 '||type==='VP8L'){
      check(!image&&(canvas||chunks===1),f,'multiple or misplaced image bitstreams');kind=type;
      if(type==='VP8 '){check(len>10&&(b[start]&1)===0&&b[start+3]===0x9d&&b[start+4]===1&&b[start+5]===0x2a,f,'invalid VP8 keyframe dimensions header');const w=u16le(v,start+6),h=u16le(v,start+8);check((w&0xc000)===0&&(h&0xc000)===0,f,'unsupported VP8 scaling');image=geometry(w,h,f);}
      else{check(len>5&&b[start]===0x2f,f,'invalid VP8L header');const bits=u32le(v,start+1);check((bits>>>29)===0,f,'unsupported lossless version');losslessAlpha=!!(bits&0x10000000);image=geometry((bits&0x3fff)+1,((bits>>>14)&0x3fff)+1,f);}
      if(canvas)check(image.width===canvas.width&&image.height===canvas.height,f,'canvas and bitstream dimensions disagree');else check(next===b.length,f,'unexpected extra data in simple WebP');
    }else if(type==='ALPH'){check(canvas&&!image&&len>=1&&(b[start]&0xc0)===0&&(b[start]&3)<=1&&((b[start]>>4)&3)<=1,f,'invalid alpha chunk');alpha=true;}
    else if(type==='ICCP')check(canvas&&!image&&!alpha&&len>0,f,'misplaced color profile');
    else if(type==='EXIF'||type==='XMP ')check(canvas&&len>0,f,'invalid metadata chunk');
    else throw Error('Invalid WebP image structure: unsupported chunk');
    offset=next;
  }
  check(offset===b.length&&image&&!(alpha&&kind!=='VP8 '),f,'missing static image or incompatible alpha');if(canvas){check(!!(flags&0x20)===encountered.has('ICCP')&&!!(flags&8)===encountered.has('EXIF')&&!!(flags&4)===encountered.has('XMP '),f,'inconsistent metadata flags');check(kind==='VP8 '?!!(flags&0x10)===alpha:!losslessAlpha||!!(flags&0x10),f,'inconsistent alpha flags');}return image;
}

// GIF's logical screen and every raster descriptor are separately bounded.
// A second graphic, loop declaration or text-rendering extension is refused;
// walk bounded color tables and subblocks without LZW expansion.
function gif(b){const f='GIF',v=view(b);check(b.length>=14&&['GIF87a','GIF89a'].includes(bytesText(b,0,6)),f,'missing logical screen');const canvas=geometry(u16le(v,6),u16le(v,8),f);let offset=13,blocks=0,frames=0,graphicControl=false;const gct=!!(b[10]&0x80);if(gct){const colors=2**((b[10]&7)+1);check(b[11]<colors&&offset+colors*3<=b.length,f,'invalid global palette');offset+=colors*3;}
  function subblocks(requireData=false){let hasData=false;while(true){check(++blocks<=MAX_BLOCKS&&offset<b.length,f,'truncated or excessive subblocks');const n=b[offset++];if(n===0){check(!requireData||hasData,f,'empty image data');return;}check(offset+n<=b.length,f,'truncated subblock');offset+=n;hasData=true;}}
  while(offset<b.length){check(++blocks<=MAX_BLOCKS,f,'excessive blocks');const marker=b[offset++];if(marker===0x3b){check(frames===1&&!graphicControl&&offset===b.length,f,'missing frame, dangling control or trailing bytes');return canvas;}
    if(marker===0x2c){if(++frames>MAX_IMAGE_FRAMES)rejectAnimation();check(offset+9<=b.length,f,'truncated image descriptor');const left=u16le(v,offset),top=u16le(v,offset+2),w=u16le(v,offset+4),h=u16le(v,offset+6),packed=b[offset+8];geometry(w,h,f);check(left+w<=canvas.width&&top+h<=canvas.height&&(packed&0x18)===0,f,'frame exceeds logical screen or reserved fields set');offset+=9;const local=!!(packed&0x80);if(local){const n=3*2**((packed&7)+1);check(offset+n<=b.length,f,'truncated local palette');offset+=n;}check(gct||local,f,'missing color table');check(offset<b.length&&b[offset]>=2&&b[offset]<=8,f,'invalid LZW code size');offset++;subblocks(true);graphicControl=false;}
    else if(marker===0x21){check(offset<b.length,f,'truncated extension');const label=b[offset++];if(label===0xf9){check(!graphicControl&&offset+6<=b.length&&b[offset]===4&&b[offset+5]===0&&(b[offset+1]&0xe0)===0&&((b[offset+1]>>2)&7)<=3,f,'invalid graphic control');graphicControl=true;offset+=6;}
      else if(label===0xff){check(offset+12<=b.length&&b[offset]===11,f,'invalid application extension');const app=bytesText(b,offset+1,11);if(app==='NETSCAPE2.0'||app==='ANIMEXTS1.0')rejectAnimation();offset+=12;subblocks();}
      else if(label===0xfe)subblocks();else throw Error('Invalid GIF image structure: unsupported graphic or extension');}
    else throw Error('Invalid GIF image structure: unknown block');
  }
  throw Error('Invalid GIF image structure: missing trailer');
}

export function validateImageBudget(mime,bytes){
  check(bytes instanceof Uint8Array&&bytes.length>0&&bytes.length<=450_000,'raster','invalid or oversized encoded data');
  switch(mime){case 'image/png':return png(bytes);case 'image/jpeg':return jpeg(bytes);case 'image/webp':return webp(bytes);case 'image/gif':return gif(bytes);default:throw Error('Unsupported static image type');}
}
