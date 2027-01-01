/* Shared, draft-only image editor. Original upload bytes are never rendered into
   another file. An account-storage adapter must validate and commit originals. */
(function(global){
'use strict';
const MAX_BYTES=20*1024*1024,MAX_SIDE=4096,MAX_PIXELS=16*1024*1024,MAX_FRAMES=1000,MAX_ANIMATED_PIXELS=256*1024*1024;
const KINDS={avatar:{label:'Avatar',aspect:1,max:2.2,defaultY:50},banner:{label:'Banner',aspect:5,max:2,defaultY:25},background:{label:'Profile Background',aspect:16/9,max:4,defaultY:50},artwork:{label:'Artwork',aspect:85/115,max:4,defaultY:50}};
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
function normalCrop(kind,crop={}){const k=KINDS[kind]||KINDS.artwork;return{zoom:clamp(Number.isFinite(crop.zoom)?crop.zoom:1,1,k.max),x:clamp(Number.isFinite(crop.x)?crop.x:50,0,100),y:clamp(Number.isFinite(crop.y)?crop.y:k.defaultY,0,100)}}
function sameCrop(a,b){return a.zoom===b.zoom&&a.x===b.x&&a.y===b.y}
function validateURL(value){
 const raw=String(value??'').trim();if(!raw||raw.length>2048||/[\u0000-\u0020\u007f]/.test(raw))throw Error('Use a direct HTTPS image URL.');
 let url;try{url=new URL(raw)}catch{throw Error('Use a direct HTTPS image URL.')}
 const host=url.hostname.toLowerCase();
 // The browser loads remote artwork directly; this is not a server-side URL proxy.
 // Reject address literals, non-public local names, credentials and unusual ports.
 if(url.protocol!=='https:'||url.username||url.password||url.port||host.endsWith('.')||!host.includes('.')||!/[a-z]/.test(host.split('.').at(-1))||/^[\d.]+$/.test(host)||host.includes(':')||/(?:^|\.)(?:localhost|local|internal|lan|home|invalid|test|example|onion|arpa)$/.test(host))throw Error('Use an HTTPS image on a public host, without credentials or custom ports.');
 return url.href;
}
function validDimensions(width,height){if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width>MAX_SIDE||height>MAX_SIDE||width*height>MAX_PIXELS)throw Error('Image dimensions must be at most 4096 × 4096 (16 megapixels).')}
function detect(buffer){
 const bytes=new Uint8Array(buffer),d=new DataView(buffer);const ascii=(i,n)=>String.fromCharCode(...bytes.slice(i,i+n));const u24=i=>bytes[i]|bytes[i+1]<<8|bytes[i+2]<<16;
 let width,height,format,animated=false;
 if(bytes.length>=33&&ascii(0,8)==='\x89PNG\r\n\x1a\n'&&d.getUint32(8)===13&&ascii(12,4)==='IHDR'){
  format='PNG';width=d.getUint32(16);height=d.getUint32(20);let i=8,foundEnd=false,expectedFrames=0,frames=0,foundData=false;
  while(i+12<=bytes.length){const size=d.getUint32(i),type=ascii(i+4,4);if(size>bytes.length-i-12)throw Error('Invalid PNG structure.');if(type==='acTL'){if(size!==8||d.getUint32(i+8)<1)throw Error('Invalid APNG control data.');format='APNG';expectedFrames=d.getUint32(i+8);animated=expectedFrames>1;if(expectedFrames>MAX_FRAMES||expectedFrames*width*height>MAX_ANIMATED_PIXELS)throw Error('Animation exceeds the preview frame budget.')}if(type==='fcTL'){if(size!==26)throw Error('Invalid APNG frame data.');const fw=d.getUint32(i+12),fh=d.getUint32(i+16),fx=d.getUint32(i+20),fy=d.getUint32(i+24);validDimensions(fw,fh);if(fx+fw>width||fy+fh>height)throw Error('APNG frame outside canvas.');frames++;}if(type==='IDAT')foundData=true;i+=size+12;if(type==='IEND'){foundEnd=true;break}}
  if(!foundEnd||!foundData||i!==bytes.length||expectedFrames!==frames)throw Error('Invalid or incomplete PNG.');
 }else if(bytes.length>=14&&['GIF87a','GIF89a'].includes(ascii(0,6))){
  format='GIF';width=d.getUint16(6,true);height=d.getUint16(8,true);let i=13+(bytes[10]&128?3*(1<<((bytes[10]&7)+1)):0),frames=0,ended=false;
  const blocks=()=>{while(i<bytes.length){let n=bytes[i++];if(!n)return;if(i+n>bytes.length)break;i+=n}throw Error('Invalid GIF data blocks.')};
  while(i<bytes.length){const code=bytes[i++];if(code===0x3b){ended=true;break}if(code===0x21){if(i>=bytes.length)throw Error('Invalid GIF extension.');i++;blocks();continue}if(code!==0x2c||i+9>bytes.length)throw Error('Invalid GIF frame.');const fw=d.getUint16(i+4,true),fh=d.getUint16(i+6,true);validDimensions(fw,fh);if(d.getUint16(i,true)+fw>width||d.getUint16(i+2,true)+fh>height)throw Error('GIF frame outside canvas.');const local=bytes[i+8];i+=9;if(local&128)i+=3*(1<<((local&7)+1));if(i>=bytes.length)throw Error('Invalid GIF frame data.');i++;blocks();frames++;if(frames>MAX_FRAMES||frames*width*height>MAX_ANIMATED_PIXELS)throw Error('Animation exceeds the preview frame budget.');}
  if(!frames||!ended||i!==bytes.length)throw Error('Invalid or incomplete GIF.');animated=frames>1;
 }else if(bytes.length>=14&&bytes[0]===0xff&&bytes[1]===0xd8){
  format='JPEG';let i=2;while(i+3<bytes.length){if(bytes[i++]!==0xff)throw Error('Invalid JPEG header.');while(bytes[i]===0xff)i++;const m=bytes[i++];if(m===0xd9||m===0xda)break;if(m===0xd8||m===0x01||m>=0xd0&&m<=0xd7)continue;const n=d.getUint16(i);if(n<2||i+n>bytes.length)throw Error('Invalid JPEG segment.');if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(m)){if(n<8)throw Error('Invalid JPEG dimensions.');height=d.getUint16(i+3);width=d.getUint16(i+5);break}i+=n}
  if(bytes.at(-2)!==0xff||bytes.at(-1)!==0xd9)throw Error('Incomplete JPEG.');
 }else if(bytes.length>=20&&ascii(0,4)==='RIFF'&&ascii(8,4)==='WEBP'){
  format='WebP';let i=12,frames=0;if(d.getUint32(4,true)!==bytes.length-8)throw Error('Invalid WebP container.');
  while(i+8<=bytes.length){const type=ascii(i,4),n=d.getUint32(i+4,true),p=i+8;if(n>bytes.length-p)throw Error('Invalid WebP chunk.');if(type==='VP8X'&&n>=10){width=1+u24(p+4);height=1+u24(p+7);animated=Boolean(bytes[p]&2)}else if(type==='VP8 '&&!width&&n>=10&&ascii(p+3,3)==='\x9d\x01\x2a'){width=d.getUint16(p+6,true)&0x3fff;height=d.getUint16(p+8,true)&0x3fff}else if(type==='VP8L'&&!width&&n>=5&&bytes[p]===0x2f){const b=d.getUint32(p+1,true);width=1+(b&0x3fff);height=1+((b>>>14)&0x3fff)}else if(type==='ANMF'){frames++;if(frames>MAX_FRAMES||frames*width*height>MAX_ANIMATED_PIXELS)throw Error('Animation exceeds the preview frame budget.');if(n<16)throw Error('Invalid WebP frame.');const fw=1+u24(p+6),fh=1+u24(p+9);validDimensions(fw,fh);if(2*u24(p)+fw>width||2*u24(p+3)+fh>height)throw Error('WebP frame outside canvas.');} i=p+n+(n%2)}
  if(i!==bytes.length||animated&&!frames)throw Error('Incomplete WebP container.');
 }else throw Error('Choose a PNG, JPEG, WebP, GIF or APNG image.');
 validDimensions(width,height);return{format,width,height,animated,bytes:bytes.length};
}
function decodeURL(url,{timeout=12000}={}){return new Promise((resolve,reject)=>{
 const img=new Image();let done=false;img.referrerPolicy='no-referrer';img.decoding='async';
 const settle=(fn,arg)=>{if(done)return;done=true;clearTimeout(timer);img.onload=img.onerror=null;fn(arg)};
 const timer=setTimeout(()=>{settle(reject,Error('Image check timed out. Try again or choose another image.'));img.removeAttribute('src')},timeout);
 img.onerror=()=>settle(reject,Error('Image unavailable. Check the link or choose another image.'));
 img.onload=()=>{try{validDimensions(img.naturalWidth,img.naturalHeight);settle(resolve,{width:img.naturalWidth,height:img.naturalHeight})}catch(e){settle(reject,e)}};img.src=url;
})}
async function validateFile(file){
 if(!(file instanceof Blob)||file.size<1||file.size>MAX_BYTES)throw Error('Choose an image up to 20 MB.');
 const meta=detect(await file.arrayBuffer());const allowed={PNG:['image/png'],APNG:['image/apng','image/png'],JPEG:['image/jpeg','image/jpg'],WebP:['image/webp'],GIF:['image/gif']}[meta.format];
 if(file.type&&file.type!=='application/octet-stream'&&!allowed.includes(file.type.toLowerCase()))throw Error('The image contents do not match its file type.');
 let url=URL.createObjectURL(file);try{const decoded=await decodeURL(url);if(decoded.width!==meta.width||decoded.height!==meta.height){ // JPEG EXIF orientations can swap display axes.
  if(meta.format!=='JPEG'||decoded.width!==meta.height||decoded.height!==meta.width)throw Error('Decoded image dimensions do not match its header.');
  meta.width=decoded.width;meta.height=decoded.height;
 }}finally{URL.revokeObjectURL(url)}return meta;
}
async function loadURL(raw){const url=validateURL(raw);return{url,...await decodeURL(url)}}
function applyCrop(img,crop){if(!img)return;const {zoom,x,y}=crop;Object.assign(img.style,{objectFit:'cover',objectPosition:x+'% '+y+'%',transformOrigin:x+'% '+y+'%',transform:'scale('+zoom+')'})}
function cropBox(iw,ih,aspect,crop){const w=Math.min(iw,ih*aspect)/crop.zoom,h=w/aspect;return{x:(iw-w)*crop.x/100,y:(ih-h)*crop.y/100,width:w,height:h}}
const el=(tag,cls,parent,txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt!==undefined)a.textContent=txt;parent?.append(a);return a};
function img(parent,cls,src,crop){const a=el('img',cls,parent);a.alt='';a.referrerPolicy='no-referrer';a.decoding='async';if(src)a.src=src;else a.hidden=true;if(crop)applyCrop(a,crop);return a}
function control(parent,txt,fn,cls=''){const b=el('button',cls,parent,txt);b.type='button';b.addEventListener('click',fn);return b}
function mount(container,opts={}){
 const kind=opts.kind||'artwork',cfg=KINDS[kind];if(!cfg)throw Error('Unknown image editor.');
 const root=el('div','ucImageEditor',container);root.dataset.kind=kind;root.setAttribute('role','group');root.setAttribute('aria-label',cfg.label+' image editor');
 const initial=opts.initial||{},defaultCrop=normalCrop(kind),aspect=Number(opts.aspect)>0?Number(opts.aspect):cfg.aspect;
 let src=initial.source||null,crop=normalCrop(kind,initial.crop),dimensions=null,originalFile=initial.originalFile||null,ownURL='',previewUrl=initial.previewUrl||src?.url||opts.defaultUrl||'',dirty=false,busy=false,error='',generation=0,closed=false;
 let loadedImageUrl='';
 const state=()=>({source:src,crop:{...crop},originalFile,previewUrl,valid:!busy&&!error,dirty});
 const allowUpload=opts.allowUpload!==false;const buttonRow=el('div','ucImageSourceActions',root);const file=el('input','ucImageFile',root);file.type='file';file.accept='image/png,image/jpeg,image/webp,image/gif,image/apng,.png,.jpeg,.jpg,.webp,.gif,.apng';file.setAttribute('aria-label','Upload '+cfg.label.toLowerCase()+' image');
 file.disabled=!allowUpload;file.hidden=!allowUpload;if(allowUpload)control(buttonRow,'Upload image',()=>file.click(),'ucImageSourceButton');const urlToggle=control(buttonRow,'Image URL',()=>{urlRow.hidden=!urlRow.hidden;urlToggle.setAttribute('aria-expanded',String(!urlRow.hidden));if(!urlRow.hidden)urlInput.focus()},'ucImageSourceButton');urlToggle.setAttribute('aria-expanded','false');
 control(buttonRow,'Restore default',restore,'ucImageTextButton');
 const urlRow=el('div','ucImageURLRow',root);urlRow.hidden=true;const urlInput=el('input','',urlRow);urlInput.type='url';urlInput.placeholder='https://…';urlInput.value=src?.type==='url'?src.url:'';urlInput.setAttribute('aria-label','Direct HTTPS image URL');urlInput.autocomplete='off';urlInput.maxLength=2048;urlInput.addEventListener('input',()=>{if(urlInput.value!==src?.url){generation++;setBusy(false,'Check the URL before applying.');}else setBusy(false);});const urlCheck=el('button','ucImageSourceButton',urlRow,'Check image');urlCheck.type='button';urlCheck.addEventListener('click',()=>chooseURL(urlInput.value));urlInput.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();chooseURL(urlInput.value)}});
 const hint=el('p','ucImageHint',root,allowUpload?'Choose, drop or paste an image. PNG, JPEG, WebP, GIF or APNG · up to 20 MB.':'Use a direct HTTPS image URL. Original file upload is unavailable.');const message=el('div','ucImageMessage',root);message.setAttribute('role','status');message.setAttribute('aria-live','polite');
 const stage=el('div','ucImageCropStage',root);stage.tabIndex=0;stage.setAttribute('role','group');stage.setAttribute('aria-label',cfg.label+' crop preview');stage.setAttribute('aria-describedby',hint.id='uc-image-hint-'+Math.random().toString(36).slice(2));
 const stageImage=img(stage,'ucImageStagePicture','');const cropFrame=el('div','ucImageCropFrame',stage);cropFrame.setAttribute('aria-hidden','true');if(kind==='avatar')cropFrame.classList.add('circle');const empty=el('div','ucImageEmpty',stage,src?'Saved image unavailable. Choose a replacement or restore default.':'Default appearance');
 const rangeRows=el('div','ucImageCropControls',root);const zoomRow=el('div','ucImageZoomRow',rangeRows);
 function slider(parent,label,key,min,max,step){const row=el('label','ucImageSlider',parent);el('span','',row,label);const input=el('input','',row);input.type='range';input.min=min;input.max=max;input.step=step;input.setAttribute('aria-label',label);const out=el('output','',row);input.addEventListener('input',()=>{crop[key]=key==='zoom'?+input.value/100:+input.value;changed();renderCrop()});return{input,out,key}}
 const controls=[slider(zoomRow,'Zoom','zoom',100,Math.round(cfg.max*100),1)];const xy=el('div','ucImageXYRow',rangeRows);controls.push(slider(xy,'Horizontal position','x',0,100,1),slider(xy,'Vertical position','y',0,100,1));
 const previewHeading=el('div','ucImagePreviewHeading',root);el('span','',previewHeading,'Live preview');control(previewHeading,'Reset crop',()=>{crop={...defaultCrop};changed();renderCrop()},'ucImageTextButton');
 const live=el('div','ucImageLive',root);
 function setBusy(b,e=''){busy=b;error=e;message.textContent=b?'Checking image…':e||(!dirty?'':originalFile?'Original file retained; account saving required.':src?'Image ready.':'Default appearance.');root.dataset.error=String(Boolean(e));opts.onValidity?.(!busy&&!error)}
 function changed(){dirty=true;opts.onChange?.(state());opts.onDirty?.();}
 function useNew(next,newFile,meta,url){if(ownURL&&previewUrl===ownURL)URL.revokeObjectURL(ownURL);ownURL=newFile?url:'';src=next;originalFile=newFile;dimensions=meta;previewUrl=url;crop={...defaultCrop};dirty=true;setBusy(false);changed();render()}
 async function chooseFile(candidate){if(!allowUpload||!candidate)return false;const id=++generation;setBusy(true);try{const meta=await validateFile(candidate);if(id!==generation||closed)return false;const url=URL.createObjectURL(candidate);urlInput.value='';useNew({type:'upload'},candidate,meta,url);message.textContent=meta.format+(meta.animated?' · animated':'')+' · '+meta.width+' × '+meta.height+' · Original file retained';return true}catch(e){if(id===generation&&!closed)setBusy(false,e.message);return false}}
 async function chooseURL(value){const id=++generation;setBusy(true);try{const data=await loadURL(value);if(id!==generation||closed)return false;useNew({type:'url',url:data.url},null,data,data.url);urlInput.value=data.url;return true}catch(e){if(id===generation&&!closed)setBusy(false,e.message);return false}}
 function restore(){generation++;if(ownURL)URL.revokeObjectURL(ownURL);ownURL='';src=null;originalFile=null;previewUrl=opts.defaultUrl||'';dimensions=null;crop={...defaultCrop};urlInput.value='';dirty=true;setBusy(false);changed();render()}
 let previewBuilderResult=null,previewBuilderURL=null;const profile=opts.profile||{};
 function profilePreview(){
  if(opts.buildPreview){if(previewBuilderURL!==previewUrl){previewBuilderResult=opts.buildPreview({...state(),kind,url:previewUrl,aspect});previewBuilderURL=previewUrl;if(previewBuilderResult instanceof HTMLElement){live.replaceChildren(previewBuilderResult);const cover=live.querySelector('[data-uc-image-preview="banner"]');if(cover?.parentElement){cover.parentElement.style.aspectRatio=String(kind==='banner'?aspect:opts.bannerAspect||5);cover.parentElement.style.height='auto';cover.parentElement.style.boxSizing='content-box';Object.assign(cover.style,{position:'absolute',inset:'0',width:'100%',height:'100%'})}}}const target=live.querySelector('[data-uc-image-preview="'+kind+'"]');if(target)applyCrop(target,crop);return}
  if(!previewBuilderResult){const isBackground=kind==='background',wall=el('div','ucImageMiniWall',live);if(isBackground){wall.classList.add('hasWallpaper');wall.style.aspectRatio=String(aspect);}const backdrop=img(wall,'ucImageMiniBackdrop',isBackground?previewUrl:'');backdrop.dataset.kind='background';
   const chassis=el('div','ucImageMiniChassis',wall);const rail=el('div','ucImageMiniRail',chassis);el('strong','',rail,'UC');el('small','',rail,'ULTIMATE COMPLETIONIST');
   const banner=el('div','ucImageMiniBanner',chassis);banner.style.aspectRatio=String(kind==='banner'?aspect:opts.bannerAspect||5);const b=img(banner,'',kind==='banner'?previewUrl:profile.banner,kind==='banner'?crop:profile.bannerCrop);b.dataset.kind='banner';if(!b.getAttribute('src'))banner.hidden=true;
   const person=el('div','ucImageMiniPerson',chassis),portrait=el('div','ucImageMiniPortrait',person);const a=img(portrait,'',kind==='avatar'?previewUrl:profile.avatar,kind==='avatar'?crop:profile.avatarCrop);a.dataset.kind='avatar';const decoration=profile.decorationUrl;if(decoration)img(portrait,'ucImageMiniDecoration',decoration);el('div','ucImageMiniName',person,profile.name||'Profile');if(profile.title)el('span','ucImageMiniTitle',person,profile.title);if(profile.status)el('span','ucImageMiniStatus',person,profile.status);if(profile.verified){const vimg=img(person,'ucImageMiniVerified','assets/profile-identity/verified.png');vimg.alt='Verified';}
   if(kind==='artwork'){const art=el('div','ucImageMiniArtwork',chassis);const cover=img(art,'',previewUrl,crop);cover.dataset.kind='artwork'}
   previewBuilderResult=wall;
  }
  const a=live.querySelector('[data-kind="'+kind+'"]');if(a){if(a.getAttribute('src')!==previewUrl){if(previewUrl)a.src=previewUrl;else a.removeAttribute('src');a.hidden=!previewUrl;}applyCrop(a,crop);if(kind==='banner')a.parentElement.hidden=!previewUrl;}
 }
 function renderCrop(){for(const {input,out,key} of controls){input.value=String(Math.round(crop[key]*(key==='zoom'?100:1)));out.value=input.value+'%';input.disabled=!dimensions;}
  if(!dimensions){cropFrame.hidden=true;return profilePreview()}
  const stageW=stage.clientWidth,stageH=stage.clientHeight,scale=Math.min(stageW/dimensions.width,stageH/dimensions.height),iw=dimensions.width*scale,ih=dimensions.height*scale,left=(stageW-iw)/2,top=(stageH-ih)/2,b=cropBox(iw,ih,aspect,crop);cropFrame.hidden=false;Object.assign(cropFrame.style,{width:b.width+'px',height:b.height+'px',left:left+b.x+'px',top:top+b.y+'px'});profilePreview();
 }
 async function render(){if(!previewUrl){loadedImageUrl='';stageImage.hidden=true;stageImage.removeAttribute('src');empty.hidden=false;empty.textContent=src?'Saved image unavailable. Choose a replacement or restore default.':'Default appearance';dimensions=null;renderCrop();return}if(loadedImageUrl!==previewUrl){loadedImageUrl=previewUrl;stageImage.src=previewUrl;stageImage.hidden=false;empty.hidden=true;if(!dimensions){const current=previewUrl;try{const d=await decodeURL(current);if(closed||previewUrl!==current)return;dimensions=d;}catch{if(closed||previewUrl!==current)return;stageImage.hidden=true;empty.hidden=false;empty.textContent='Image unavailable. Choose a replacement or restore default.';if(dirty)setBusy(false,'Image unavailable.');}}}renderCrop()}
 let resizeFrame=0,lastWidth=-1,lastHeight=-1;const resize=new ResizeObserver(()=>{if(closed||resizeFrame)return;resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;if(closed)return;const w=stage.clientWidth,h=stage.clientHeight;if(w===lastWidth&&h===lastHeight)return;lastWidth=w;lastHeight=h;renderCrop()})});resize.observe(stage);
 const pointers=new Map();let start=null;const begin=()=>{const p=[...pointers.values()];start={crop:{...crop},center:{x:p.reduce((s,v)=>s+v.x,0)/p.length,y:p.reduce((s,v)=>s+v.y,0)/p.length},distance:p.length===2?Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y):0}};
 stage.addEventListener('pointerdown',e=>{if(!dimensions||e.button!==0&&e.pointerType==='mouse')return;if(pointers.size>=2)return;stage.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});begin();stage.classList.add('dragging')});
 stage.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId)||!start||!dimensions)return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});const p=[...pointers.values()],x=p.reduce((s,v)=>s+v.x,0)/p.length,y=p.reduce((s,v)=>s+v.y,0)/p.length;
  if(p.length===2&&start.distance>1)crop.zoom=clamp(start.crop.zoom*Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)/start.distance,1,cfg.max);
  else{const scale=Math.min(stage.clientWidth/dimensions.width,stage.clientHeight/dimensions.height),iw=dimensions.width*scale,ih=dimensions.height*scale,b=cropBox(iw,ih,aspect,start.crop);if(iw-b.width>1)crop.x=clamp(start.crop.x-(x-start.center.x)*100/(iw-b.width),0,100);if(ih-b.height>1)crop.y=clamp(start.crop.y-(y-start.center.y)*100/(ih-b.height),0,100)}changed();renderCrop()});
 const finish=e=>{pointers.delete(e.pointerId);if(pointers.size)begin();else{start=null;stage.classList.remove('dragging')}};for(const event of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(event,finish);
 stage.addEventListener('keydown',e=>{if(!dimensions)return;let next={...crop},step=e.shiftKey?10:2;switch(e.key){case 'ArrowLeft':next.x+=step;break;case 'ArrowRight':next.x-=step;break;case 'ArrowUp':next.y+=step;break;case 'ArrowDown':next.y-=step;break;case '+':case '=':next.zoom+=.05;break;case '-':next.zoom-=.05;break;default:return}e.preventDefault();crop=normalCrop(kind,next);changed();renderCrop()});
 file.onchange=()=>{chooseFile(file.files[0]);file.value=''};
 root.addEventListener('dragover',e=>{if(allowUpload&&e.dataTransfer?.types.includes('Files')){e.preventDefault();root.classList.add('dragover')}});root.addEventListener('dragleave',()=>root.classList.remove('dragover'));root.addEventListener('drop',e=>{root.classList.remove('dragover');if(allowUpload&&e.dataTransfer?.files.length){e.preventDefault();chooseFile(e.dataTransfer.files[0])}});
 root.addEventListener('paste',e=>{const f=[...(e.clipboardData?.files||[])].find(x=>x.type.startsWith('image/'));if(allowUpload&&f){e.preventDefault();chooseFile(f)}});
 render();return{get state(){return state()},validate(){if(busy)throw Error('Wait for the image check to finish.');if(error)throw Error(error);return state()},chooseFile,chooseURL,restore,resetCrop(){crop={...defaultCrop};changed();renderCrop()},destroy(){closed=true;generation++;resize.disconnect();if(resizeFrame)cancelAnimationFrame(resizeFrame);if(ownURL&&!opts.retainDraftURL?.(ownURL))URL.revokeObjectURL(ownURL);root.remove()}};
}
function integrate(kind,ctx){
 const {draft,profile}=ctx,p=draft.profilePresentation||{},existing=draft.imageDrafts?.[kind],file=draft.imageLocalFiles?.[kind]||null;
 const storedSource=Object.hasOwn(p,kind+'Source')?p[kind+'Source']:(draft[kind]?{type:'url',url:draft[kind]}:null);
 const initial={source:existing?existing.source:storedSource,crop:existing?.crop||p[kind+'Crop']||{zoom:(p[kind+'Zoom']||100)/100,x:p[kind+'X']??50,y:p[kind+'Y']??KINDS[kind].defaultY},previewUrl:existing?.previewUrl,originalFile:file};
 const appearance=profile?.appearance||{},previewProfile={name:draft.name||profile?.name,avatar:draft.imageDrafts?.avatar?.previewUrl||draft.avatar||appearance.avatar,banner:draft.imageDrafts?.banner?.previewUrl||draft.banner||appearance.banner,title:profile?.title?.name,status:draft.status||profile?.status,verified:profile?.verified||profile?.founder,avatarCrop:normalCrop('avatar',{zoom:(p.avatarZoom||100)/100,x:p.avatarX??50,y:p.avatarY??50}),bannerCrop:normalCrop('banner',{zoom:(p.bannerZoom||100)/100,x:p.bannerX??50,y:p.bannerY??25})};
 const banner=document.querySelector('#profile #identity .sky');const bounds=banner?.getBoundingClientRect();const ratio=bounds?.width>8&&bounds?.height>8?(bounds.width-8)/(bounds.height-7):KINDS.banner.aspect;
 const api=mount(ctx.container,{kind,initial,allowUpload:ctx.mediaAvailable===true,aspect:kind==='banner'?ratio:kind==='background'?(matchMedia('(max-width:759px)').matches?16/9:Math.max(1,innerWidth/innerHeight)):1,profile:previewProfile,bannerAspect:ratio,defaultUrl:kind==='avatar'?(ctx.defaultAvatar||''):kind==='background'?(ctx.defaultBackground||''):'',buildPreview:kind==='background'?ctx.buildBackgroundPreview:ctx.buildPreview,onDirty:ctx.onDirty,onValidity:ctx.onValidity,onChange(s){const patch={profilePresentation:{...(draft.profilePresentation||{}),[kind+'Zoom']:Math.round(s.crop.zoom*100),[kind+'X']:s.crop.x,[kind+'Y']:s.crop.y},imageDrafts:{...(draft.imageDrafts||{}),[kind]:{source:s.source,crop:s.crop,previewUrl:s.previewUrl}},imageLocalFiles:{...(draft.imageLocalFiles||{}),[kind]:s.originalFile}};if(s.source?.type!=='upload')patch[kind]=s.source?.url||'';ctx.onChange(patch);ctx.onPreview?.()}});
 ctx.setValidator?.(()=>api.validate());return api;
}
global.UCImageEditor=global.UCProfileImage={mount,validateURL,validateFile,loadURL,applyCrop,cropBox,normalCrop,limits:{bytes:MAX_BYTES,side:MAX_SIDE,pixels:MAX_PIXELS,frames:MAX_FRAMES,animatedPixels:MAX_ANIMATED_PIXELS}};
global.UCDefinitiveEditors=global.UCDefinitiveEditors||{};for(const kind of ['avatar','banner','background'])global.UCDefinitiveEditors[kind]=ctx=>integrate(kind,ctx);
})(window);
