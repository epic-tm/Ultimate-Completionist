/* Ordered account-linked Favourites. Public rendering and draft-only editor.
   No storage or network write fallback. The account facade owns CAS persistence. */
(function(root,factory){const api=factory(root);if(typeof module==='object'&&module.exports)module.exports=api;else{root.UCFavourites=api;(root.UCDefinitiveEditors??={}).favourites=api.editor}})(typeof globalThis==='undefined'?this:globalThis,function(root){
'use strict';
const MAX=Object.freeze({categories:20,entriesPerCategory:100,entries:400,jsonBytes:512*1024});
const idPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const clone=x=>JSON.parse(JSON.stringify(x));
const validText=(s,max)=>typeof s==='string'&&s===s.trim()&&Array.from(s).length>0&&Array.from(s).length<=max&&!/[\x00-\x1f\x7f]/.test(s);
function safeLink(s){if(typeof s!=='string'||s.length>2000||/[\s\\]/.test(s))return '';try{let u=new URL(s);return u.protocol==='https:'&&u.hostname&&!u.username&&!u.password?u.href:''}catch{return ''}}
function safeImageURL(s){const url=safeLink(s);if(!url)return '';try{const u=new URL(url),h=u.hostname.toLowerCase();if(u.port||h.endsWith('.')||!h.includes('.')||!/[a-z]/.test(h.split('.').at(-1))||/^[\d.]+$/.test(h)||h.includes(':')||/(?:^|\.)(?:localhost|local|internal|lan|home|invalid|test|example|onion|arpa)$/.test(h))return '';if(root.UCProfileImage?.validateURL)return root.UCProfileImage.validateURL(url);return url}catch{return ''}}
function displayURL(cover){return cover&&['url','asset'].includes(cover.type)?safeImageURL(cover.url):''}
function validCrop(crop){return crop&&typeof crop==='object'&&!Array.isArray(crop)&&Object.keys(crop).sort().join(',')==='x,y,zoom'&&Number.isFinite(crop.zoom)&&crop.zoom>=1&&crop.zoom<=4&&Number.isFinite(crop.x)&&crop.x>=0&&crop.x<=100&&Number.isFinite(crop.y)&&crop.y>=0&&crop.y<=100}
function applyCrop(art,crop){if(!validCrop(crop))return;const img=art.querySelector('img');if(img){img.style.objectPosition=crop.x+'% '+crop.y+'%';img.style.transformOrigin=crop.x+'% '+crop.y+'%';img.style.transform='scale('+crop.zoom+')'}}
function normalise(categories,{pending={}}={}){
 if(!Array.isArray(categories)||categories.length>MAX.categories)throw Error('Use up to '+MAX.categories+' categories.');
 const ids=new Set();let total=0;const identifier=id=>{if(typeof id!=='string'||!idPattern.test(id)||ids.has(id.toLowerCase()))throw Error('Invalid or duplicate gallery ID.');ids.add(id.toLowerCase())};
 const result=categories.map(c=>{
  if(!c||typeof c!=='object'||!Array.isArray(c.entries)||c.entries.length>MAX.entriesPerCategory)throw Error('Use up to '+MAX.entriesPerCategory+' entries per category.');identifier(c.id);
  const name=typeof c.name==='string'?c.name.trim():'';if(!validText(name,48))throw Error('Category names must contain 1–48 characters.');
  return {id:c.id,name,entries:c.entries.map(e=>{if(!e||typeof e!=='object')throw Error('Invalid gallery entry.');identifier(e.id);total++;
   const name=typeof e.name==='string'?e.name.trim():'';if(!validText(name,100))throw Error('Entry names must contain 1–100 characters.');
   let cover;
   if(e.cover?.type==='asset'&&idPattern.test(e.cover.assetId||'')){cover={type:'asset',assetId:e.cover.assetId}}
   else if(e.cover?.type==='url'&&safeImageURL(e.cover.url)){cover={type:'url',url:safeImageURL(e.cover.url)}}
   else if(e.cover?.type==='upload'&&pending[e.id]){cover={type:'upload'}}
   else throw Error('Choose valid artwork for '+name+'.');
   const link=typeof e.link==='string'?e.link.trim():'';if(link&&!safeLink(link))throw Error('Use valid HTTPS links without credentials.');
   if(e.crop!==undefined&&!validCrop(e.crop))throw Error('Invalid artwork crop for '+name+'.');
   return {id:e.id,name,cover,link:link?safeLink(link):'',...(e.crop?{crop:{zoom:e.crop.zoom,x:e.crop.x,y:e.crop.y}}:{})}
  })}
 });
 if(total>MAX.entries||new TextEncoder().encode(JSON.stringify(result)).length>MAX.jsonBytes)throw Error('Gallery limit: '+MAX.entries+' entries and 512 KiB metadata.');return result;
}
function validate(categories,opts){normalise(categories,opts);return categories}
function readable(categories){try{normalise(categories);return categories}catch{return null}}
const element=(p,tag,cls='',text='')=>{let e=document.createElement(tag);e.className=cls;e.textContent=text;p.append(e);return e};
function control(p,text,handler,label=text){const b=element(p,'button','ucFavButton',text);b.type='button';b.setAttribute('aria-label',label);b.onclick=handler;return b;}
function picture(p,src,name){const frame=element(p,'span','ucFavArt');const url=displayURL(src);if(url){let img=element(frame,'img');img.alt='';img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';img.src=url;img.onerror=()=>{img.remove();frame.classList.add('ucFavArtMissing')}}else frame.classList.add('ucFavArtMissing');return frame}
function showGallery(host,categories,{preview=false,onViewAll}={}){host.replaceChildren();host.classList.toggle('ucFavPreview',preview);
 const found=preview?categories.filter(c=>c.entries.length):categories;
 if(preview){const head=element(host,'div','ucFavPreviewHead');element(head,'h2','ucFavHeading','Favourites');if(typeof onViewAll==='function')control(head,'View All',onViewAll,'View all favourites').classList.add('ucFavViewAll')}
 if(!found.length){element(host,'p','ucFavEmpty','No favourites yet.');return;}
 let active=null;
 function hide(){if(active){active.classList.remove('ucFavRevealed');active=null}}
 host.onpointerdown=e=>{if(!e.target.closest('.ucFavTile'))hide()};
 host.onkeydown=e=>{if(e.key==='Escape'&&active){hide();e.stopPropagation()}};
 for(const c of found){
  const sec=element(host,'section','ucFavCategory');element(sec,'h3','ucFavHeading',c.name);
  if(!c.entries.length){element(sec,'p','ucFavEmpty','No entries yet.');continue}
  const wall=element(sec,'div','ucFavWall');
  for(const e of (preview?c.entries.slice(0,10):c.entries)){
   const link=safeLink(e.link),tile=element(wall,'div','ucFavTile'),card=element(tile,link?'a':'button','ucFavCard');
   card.setAttribute('aria-label',e.name+(link?' — open external link':''));if(!link)card.type='button';
   tile.dataset.entryId=e.id;
   if(link){card.href=link;card.target='_blank';card.rel='noopener noreferrer nofollow';card.referrerPolicy='no-referrer'}
   const art=picture(card,e.cover,e.name);applyCrop(art,e.crop);
   // An entry without an uploaded image is honestly text-only, never a fake cover.
   const fallback=element(art,'span','ucFavArtFallback',e.name);
   const tip=element(tile,'span','ucFavTooltip',e.name);tip.setAttribute('aria-hidden','true');
   if(link){const open=element(tile,'a','ucFavOpen','Open link ↗︎');open.href=link;open.target='_blank';open.rel='noopener noreferrer nofollow';open.referrerPolicy='no-referrer';open.setAttribute('aria-label','Open external link for '+e.name)}
   let touch=false;
   function position(){tip.style.setProperty('--tip-shift','0px');const r=tip.getBoundingClientRect(),scroll=host.closest('#pScroll'),bounds=scroll?.getBoundingClientRect()||{left:0,right:innerWidth};const low=Math.max(4,bounds.left+4),high=Math.min(innerWidth-4,bounds.right-4);tip.style.setProperty('--tip-shift',Math.round(r.left<low?low-r.left:r.right>high?high-r.right:0)+'px')}
   function reveal(){const prior=active;hide();if(prior===tile&&!link)return;active=tile;tile.classList.add('ucFavRevealed');position()}
   card.addEventListener('pointerdown',ev=>{touch=ev.pointerType==='touch'||ev.pointerType==='pen'});
   card.addEventListener('pointerenter',ev=>{if(ev.pointerType==='mouse')position()});card.addEventListener('focus',position);
   card.addEventListener('click',ev=>{if(touch||matchMedia('(hover:none)').matches&&ev.detail){touch=false;if(link&&active===tile)return;ev.preventDefault();reveal()}else if(!link){ev.preventDefault();reveal()}});
  }
 }
}

/* Dedicated settings panel. Every edit is a draft; parent owns Apply/Cancel.
   Unavailable account capability deliberately has no editable local fallback. */
function editor(ctx){
 const host=ctx?.container; if(!host)return;host.replaceChildren();
 const shell=element(host,'div','ucFavEditor'),notice=element(shell,'p','ucFavNotice','Arrange what you love. Changes stay private until you apply.'),stage=element(shell,'div','ucFavEditorStage');notice.setAttribute('role','status');
 if(!Array.isArray(ctx.draft?.favourites)){element(stage,'p','ucFavEmpty','Favourites are not available for this account yet. Nothing has changed.');return {destroy(){host.replaceChildren()}}}
 let categories=clone(ctx.draft.favourites),files={...(ctx.draft.favouriteLocalFiles||{})},selected=categories[0]?.id,entryId=null,reorder=false,media=null,disposed=false,uploading=false;const localURLs=new Map();let sequence=0;
 function say(s){notice.textContent=s}
 function canMedia(){return ctx.mediaAvailable===true||ctx.capabilities?.media===true}
 function destroyMedia(){if(media){media.destroy?.();ctx.onValidity?.(true)}media=null;sequence++}
 function emit(){if(disposed)return;ctx.onChange?.({favourites:clone(categories),favouriteLocalFiles:{...files}});ctx.onDirty?.();ctx.onPreview?.();}
 function removeDraftFile(id){delete files[id];const url=localURLs.get(id);if(url)URL.revokeObjectURL(url);localURLs.delete(id)}
 function current(){return categories.find(c=>c.id===selected)}
 function count(){return categories.reduce((n,c)=>n+c.entries.length,0)}
 function dragHandle(parent,list,i,kind){const item=list[i],h=control(parent,'↕',()=>{},'Drag '+kind+' '+(item.name||i+1)+'; or use Up and Down');h.classList.add('ucFavDrag');h.dataset.dragId=item.id;h.dataset.dragKind=kind;
  h.addEventListener('keydown',e=>{if(['ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].includes(e.key)){e.preventDefault();e.stopPropagation();move(list,i,['ArrowUp','ArrowLeft'].includes(e.key)?-1:1,item.id)}});
  let pointer=null,target=null;const clear=()=>{target?.classList.remove('ucFavDropTarget');target=null};h.addEventListener('pointerdown',e=>{if(e.button!==0||uploading)return;pointer=e.pointerId;h.setPointerCapture(pointer);h.classList.add('ucFavDragging');e.preventDefault()});
  h.addEventListener('pointermove',e=>{if(pointer!==e.pointerId)return;clear();const t=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-reorder-kind]');if(t?.dataset.reorderKind===kind){target=t;t.classList.add('ucFavDropTarget')}});
  const end=(e,cancel)=>{if(pointer!==e.pointerId)return;pointer=null;clear();h.classList.remove('ucFavDragging');if(h.hasPointerCapture(e.pointerId))h.releasePointerCapture(e.pointerId);if(cancel)return;const t=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-reorder-kind]');if(t?.dataset.reorderKind!==kind)return;const j=list.findIndex(x=>x.id===t.dataset.reorderId);if(j>=0)move(list,i,j-i,item.id)};
  h.addEventListener('pointerup',e=>end(e,false));h.addEventListener('pointercancel',e=>end(e,true));return h;
 }
 function move(list,i,d,id){const j=i+d;if(uploading||j<0||j>=list.length||j===i)return;const [v]=list.splice(i,1);list.splice(j,0,v);emit();draw();say('Order changed. Apply to save.');stage.querySelector(`[data-drag-id="${id}"]`)?.focus()}
 function field(p,label,value,max,change){const l=element(p,'label','ucFavField',label),i=element(l,'input');i.type='text';i.value=value||'';i.maxLength=max;i.autocomplete='off';i.oninput=()=>{change(i.value);emit()};return i}
 function localURL(id){if(!files[id])return '';let u=localURLs.get(id);if(!u){u=URL.createObjectURL(files[id]);localURLs.set(id,u)}return u}
 function draftPicture(p,e){let art=picture(p,e.cover,e.name);if(e.cover?.type==='upload'&&files[e.id]){const u=localURL(e.id);art.classList.remove('ucFavArtMissing');const img=element(art,'img');img.alt='';img.src=u}applyCrop(art,e.crop);return art}
 function artEditor(parent,e){const detail=element(parent,'div','ucFavArtworkEditor');const filesAvailable=canMedia();const module=root.UCProfileImage||root.UCImageEditor;
  if(typeof module?.mount==='function'&&filesAvailable){const generation=++sequence;media=module.mount(detail,{kind:'artwork',aspect:85/115,initial:{source:e.cover||null,originalFile:files[e.id]||null,previewUrl:localURL(e.id)||displayURL(e.cover),crop:e.crop||{zoom:1,x:50,y:50}},buildPreview(v){const frame=document.createElement('div');frame.className='ucFavInlineArt';const im=document.createElement('img');im.alt='Artwork preview';im.dataset.ucImagePreview='artwork';im.referrerPolicy='no-referrer';if(v.url)im.src=v.url;frame.append(im);return frame},onValidity(ok){ctx.onValidity?.(ok)},onChange(v){if(disposed||sequence!==generation||!v?.valid)return;const src=v.source;if(!src){removeDraftFile(e.id);e.cover=null;delete e.crop;emit();say('Choose artwork before applying.');return}if(src.type==='upload'&&v.originalFile){if(files[e.id]!==v.originalFile){removeDraftFile(e.id);files[e.id]=v.originalFile}e.cover={type:'upload'}}else if(src.type==='url'&&safeImageURL(src.url)){removeDraftFile(e.id);e.cover={type:'url',url:safeImageURL(src.url)}}else if(src.type==='asset'&&idPattern.test(src.assetId||'')){removeDraftFile(e.id);e.cover={type:'asset',assetId:src.assetId,...(displayURL(src)?{url:displayURL(src)}:{})}}else return;if(validCrop(v.crop))e.crop=v.crop;emit();say('Artwork ready. Apply to save.')}});return}
  // URL-only when verified media storage is unavailable; no pretend uploads.
  const l=element(detail,'label','ucFavField','Artwork HTTPS URL'),input=element(l,'input');input.type='url';input.value=e.cover?.type==='url'?e.cover.url||'':'';input.maxLength=2000;input.autocomplete='off';
  const applyURL=control(detail,'Use image URL',async()=>{if(uploading)return;const url=safeImageURL(input.value.trim());if(!url){say('Enter a valid public HTTPS image URL.');return}const stamp=++sequence;uploading=true;ctx.onValidity?.(false);applyURL.disabled=true;const image=new Image();image.referrerPolicy='no-referrer';try{if(module?.loadURL)await module.loadURL(url);else await new Promise((ok,fail)=>{const timeout=setTimeout(()=>fail(Error('Image did not load.')),10000);image.onload=()=>{clearTimeout(timeout);ok()};image.onerror=()=>{clearTimeout(timeout);fail(Error('Image could not be loaded.'))};image.src=url});if(disposed||stamp!==sequence)return;removeDraftFile(e.id);e.cover={type:'url',url};emit();draw();say('Artwork ready. Apply to save.')}catch(err){if(!disposed&&stamp===sequence)say(err.message||'Image could not be loaded.')}finally{uploading=false;ctx.onValidity?.(true);if(applyURL.isConnected)applyURL.disabled=false}});
  element(detail,'small','ucFavCount',filesAvailable?'Shared upload editor unavailable. Use an image URL.':'Image upload requires verified account storage. HTTPS image URLs are available.');
 }
 function draw(){destroyMedia();stage.replaceChildren();const tools=element(stage,'div','ucFavActions');control(tools,'+ Category',()=>{if(uploading)return;const c={id:crypto.randomUUID(),name:'',entries:[]};categories.push(c);selected=c.id;entryId=null;emit();draw();stage.querySelector('.ucFavCategoryName input')?.focus()}).disabled=categories.length>=MAX.categories;
  const rb=control(tools,reorder?'Done reordering':'Reorder',()=>{if(uploading)return;reorder=!reorder;entryId=null;draw();stage.querySelector('.ucFavToggleOrder')?.focus()});rb.classList.add('ucFavToggleOrder');rb.setAttribute('aria-pressed',String(reorder));rb.disabled=!categories.length;element(tools,'small','ucFavCount',categories.length+' '+(categories.length===1?'category':'categories')+' · '+count()+' '+(count()===1?'entry':'entries'));
  if(reorder)element(stage,'p','ucFavNotice','Drag handles or use their arrow keys to reorder.');if(!categories.length){element(stage,'p','ucFavEmpty','Create a category to start your gallery.');return}
  const bar=element(stage,'div','ucFavCategoryList');for(const [i,c] of categories.entries()){const group=element(bar,'div','ucFavCategoryChoice');group.dataset.reorderKind='category';group.dataset.reorderId=c.id;const b=control(group,c.name||'New category',()=>{if(uploading)return;selected=c.id;entryId=null;draw()},'Select category '+(i+1));b.setAttribute('aria-pressed',String(c.id===selected));if(reorder)dragHandle(group,categories,i,'category')}
  let c=current();if(!c){c=categories[0];selected=c.id}const i=categories.indexOf(c),config=element(stage,'div','ucFavCategoryEdit');const nm=field(config,'Category name',c.name,48,v=>{c.name=v;bar.children[i].querySelector('button').textContent=v||'New category'});nm.parentElement.classList.add('ucFavCategoryName');const actions=element(config,'div','ucFavActions');if(reorder){control(actions,'↑ Category',()=>move(categories,i,-1,c.id),'Move category up').disabled=i===0;control(actions,'↓ Category',()=>move(categories,i,1,c.id),'Move category down').disabled=i===categories.length-1}
  control(actions,'Remove category',()=>{if(uploading||!confirm('Remove this category and its entries? Cancel before applying to keep it.'))return;c.entries.forEach(e=>removeDraftFile(e.id));categories.splice(i,1);selected=categories[Math.max(0,i-1)]?.id;entryId=null;emit();draw()});
  const list=element(config,'div','ucFavEditEntries');for(const [j,e] of c.entries.entries()){const row=element(list,'div','ucFavEntryEdit');row.dataset.reorderKind='entry';row.dataset.reorderId=e.id;
   const artwork=element(row,'div','ucFavUpload');draftPicture(artwork,e);const fields=element(row,'div','ucFavEntryFields');
   if(entryId===e.id&&!reorder){field(fields,'Entry name',e.name,100,v=>e.name=v);field(fields,'External link (optional)',e.link,2000,v=>e.link=v);const buttons=element(fields,'div','ucFavActions');control(buttons,'Done',()=>{if(uploading)return;entryId=null;draw()});control(buttons,'Remove',()=>{if(uploading||!confirm('Remove this entry? Cancel before applying to keep it.'))return;removeDraftFile(e.id);c.entries.splice(j,1);entryId=null;emit();draw()},'Remove entry '+(j+1));artEditor(fields,e)}
   else{element(fields,'span','ucFavEntryName',e.name||'New entry');if(e.link)element(fields,'small','ucFavCount','External link');const buttons=element(fields,'div','ucFavActions');if(reorder){dragHandle(buttons,c.entries,j,'entry');control(buttons,'↑',()=>move(c.entries,j,-1,e.id),'Move entry '+(j+1)+' up').disabled=j===0;control(buttons,'↓',()=>move(c.entries,j,1,e.id),'Move entry '+(j+1)+' down').disabled=j===c.entries.length-1}else control(buttons,'Edit',()=>{if(uploading)return;entryId=e.id;draw();stage.querySelector('[data-reorder-id="'+e.id+'"] input')?.focus()},'Edit entry '+(j+1))}
  }
  control(config,'+ Entry',()=>{if(uploading)return;const e={id:crypto.randomUUID(),name:'',cover:null,link:''};c.entries.push(e);entryId=e.id;reorder=false;emit();draw();stage.querySelector('[data-reorder-id="'+e.id+'"] input')?.focus()}).disabled=c.entries.length>=MAX.entriesPerCategory||count()>=MAX.entries;
 }
 function verify(){if(uploading)throw Error('Wait for artwork to finish loading.');media?.validate?.();return normalise(categories,{pending:files})}
 draw();ctx.setValidator?.(verify);return {destroy(){disposed=true;destroyMedia();for(const u of localURLs.values())URL.revokeObjectURL(u);localURLs.clear();host.replaceChildren()},validate:verify};
}
return Object.freeze({MAX,safeLink,safeImageURL,displayURL,validCrop,normalise,validate,readable,showGallery,editor});
});
