/* Shared versioned AniList-compatible biography and public-post editor.
 * Separate 2,000/4,000 Unicode codepoint limits and semantic format markers.
 * No server/account changes or music controls. New formats opt in only on save. */
(function(){
'use strict';
const LIMIT=2000, MARKERS={afm:'<!--uc-bio:v1:afm-->\n',legacy:'<!--uc-bio:v1:legacy-->\n'};
const POST_MARKERS={afm:'<!--uc-post:v1:afm-->\n',legacy:'<!--uc-post:v1:legacy-->\n'};
const markerOf=kind=>kind==='post'?POST_MARKERS:MARKERS, limitOf=kind=>kind==='post'?4000:LIMIT;
const escapeAttr=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function decode(stored,kind='bio'){
  stored=String(stored||'');
  for(const [mode,marker] of Object.entries(markerOf(kind)))if(stored.startsWith(marker))return {mode,source:stored.slice(marker.length),extended:true};
  return {...ucAFM.decode(stored),extended:false};
}
function encode(source,mode,extended,kind='bio'){
  const limit=limitOf(kind);if(!extended)return ucAFM.encode(source,mode,limit);
  if(!source)return '';
  const out=markerOf(kind)[mode]+source;
  if(Array.from(out).length>limit)throw RangeError((kind==='post'?'Post':'Biography')+' exceeds the '+limit.toLocaleString('en-IE')+'-character saved limit.');
  return out;
}
function render(parent,stored,options={}){
  const kind=options.kind==='post'?'post':'bio',limit=limitOf(kind),v=decode(stored,kind);
  // Long/malformed stored values remain text; the old parser isn't fed a larger budget.
  if(Array.from(String(stored||'')).length>limit){const el=parent.ownerDocument.createElement('div');el.className='ucText ucAFM';el.textContent=String(stored);parent.append(el);return el}
  if(!v.extended)return ucAFM.render(parent,stored,{...options,limit});
  const canonicalAssets=kind==='bio'?new Set([...v.source.matchAll(/<img data-uc-bio-asset="([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})" width="[0-9]{1,4}(?:%|px)" data-uc-bio-height="[0-9]{0,4}" data-uc-bio-align="(?:inline|left|center|right)" alt="[^"<>]*">/g)].map(m=>m[1])):new Set();
  return ucAFM.render(parent,v.source,{...options,canonicalAssets,assetResolver:kind==='bio'?options.assetResolver:undefined,mode:v.mode,biography:true,limit});
}
function https(raw){try{const u=new URL(String(raw).trim());return u.protocol==='https:'&&u.hostname&&!u.username&&!u.password?u.href:''}catch{return ''}}
function editor(host,stored,opts={}){
  const doc=host.ownerDocument,kind=opts.kind==='post'?'post':'bio',limit=limitOf(kind),isPost=kind==='post',original=String(stored||''),initial=decode(original,kind);
  let mode=initial.mode,extended=initial.extended,selection=[0,0],activeOption=null,disposed=false,pendingUploads=0;const stagedAssets=new Set(),assetPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;const mediaEnabled=!isPost&&typeof opts.uploadOriginal==='function'&&typeof opts.assetResolver==='function'&&typeof opts.discardOriginal==='function';
  const add=(parent,tag,text='',cls='')=>{const el=doc.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;parent.append(el);return el};
  const box=add(host,'div','','ucBiographyEditor'+(isPost?' ucPostEditor':'')),label=add(box,'label',isPost?(opts.label||'Public post'):'Biography','ucBiographyLabel'),bar=add(box,'div','','ucBiographyTools');
  bar.setAttribute('role','group');bar.setAttribute('aria-label',isPost?'Post formatting tools':'Biography formatting tools');
  const controls=add(box,'div','','ucBiographyOptions');controls.hidden=true;
  const area=add(box,'textarea');area.value=initial.source;area.rows=isPost?2:5;area.setAttribute('aria-label',isPost?(opts.label||'Public post'):'Public bio');area.placeholder=isPost?(opts.placeholder||'Write something…'):'';area.spellcheck=true;
  const count=add(box,'small','','ucBiographyCount'),previewLabel=add(box,isPost?'button':'p',isPost?'Preview':'Live preview','ucBiographyPreviewLabel'),preview=add(box,'div','','ucBiographyPreview');preview.setAttribute('role','region');preview.setAttribute('aria-label',isPost?'Post live preview':'Biography live preview');
  let previewOpen=!isPost;
  if(isPost){previewLabel.type='button';previewLabel.setAttribute('aria-expanded','false');previewLabel.onclick=()=>{previewOpen=!previewOpen;previewLabel.setAttribute('aria-expanded',String(previewOpen));refresh()};preview.hidden=true}
  const format=add(box,'details','','ucBiographySyntax');add(format,'summary','Markdown options');const modeLabel=add(format,'label','Formatting '),modeSelect=add(modeLabel,'select');modeSelect.setAttribute('aria-label','Bio formatting');for(const [v,t] of [['legacy','UC legacy'],['afm','AniList Markdown']])modeSelect.append(new Option(t,v));modeSelect.value=mode;
  add(format,'small','Original syntax is retained unless you change the mode. New biography formatting is saved as a versioned extension.');
  const emojiHost=add(box,'div','','ucBiographyEmoji');emojiHost.hidden=true;opts.emojiPicker?.(emojiHost,area);const emojiDetails=emojiHost.querySelector('details');
  const note=add(box,'small',mediaEnabled?'Select text before formatting. Upload an original image or use a direct HTTPS URL.':'Select text before applying formatting. Images use direct HTTPS URLs; GIF and PNG quality is preserved.','ucBiographyNote');if(isPost){note.hidden=true;format.hidden=true}
  function keep(){selection=[area.selectionStart,area.selectionEnd]}
  for(const event of ['select','keyup','pointerup','blur','input'])area.addEventListener(event,keep);
  function range(){const [a,b]=selection;return {a,b,raw:area.value.slice(a,b)}}
  function replace(value,from,to,innerStart=null,innerEnd=null){
    if(Array.from(area.value.slice(0,from)+value+area.value.slice(to)).length>maximum()) {count.textContent=(isPost?'Post':'Biography')+' is full. Shorten text before applying this format.';return false}
    area.setRangeText(value,from,to,'end');if(innerStart!==null)area.setSelectionRange(from+innerStart,from+innerEnd);area.focus();keep();if(isPost)area.dispatchEvent(new Event('input',{bubbles:true}));else refresh();return true
  }
  function wrap(before,after,extension=false){const {a,b,raw}=range();const old=extended;if(extension)extended=true;const selected=raw||'text';const ok=replace(before+selected+after,a,b,before.length,before.length+selected.length);if(!ok)extended=old;return ok}
  function maximum(){return extended?limit-markerOf(kind)[mode].length:ucAFM.maxSourceLength(mode,limit)}
  function refresh(){
    area.maxLength=maximum();count.textContent=Array.from(area.value).length+' / '+maximum()+' characters';preview.replaceChildren();
    if(isPost){area.style.height='auto';area.style.height=Math.min(260,Math.max(64,area.scrollHeight))+'px';previewLabel.hidden=!area.value;count.hidden=!area.value;preview.hidden=!previewOpen||!area.value}
    if(preview.hidden)return;
    if(area.value)try{const v=encode(area.value,mode,extended,kind);if(isPost&&typeof opts.renderLegacy==='function'&&!extended)opts.renderLegacy(preview,v);else render(preview,v,{emojiText:opts.emojiText,kind,assetResolver:opts.assetResolver})}catch{preview.textContent=area.value}
    else add(preview,'small','Your biography appears here.','ucBiographyEmpty');
  }
  function closeOptions(){controls.hidden=true;controls.replaceChildren();if(activeOption)activeOption.setAttribute('aria-expanded','false');activeOption=null}
  function tool(name,icon,action,options=false){
    const b=add(bar,'button',icon,'ucBiographyTool');b.type='button';b.title=name;b.setAttribute('aria-label',name);
    if(options)b.setAttribute('aria-expanded','false');
    b.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')e.preventDefault()});
    b.onclick=()=>{if(!options)closeOptions();action(b)};return b
  }
  function openOptions(b,fn){if(activeOption===b&&!controls.hidden){closeOptions();return}closeOptions();activeOption=b;b.setAttribute('aria-expanded','true');controls.hidden=false;fn(controls)}
  function choice(parent,n,values,selected){const l=add(parent,'label',n);const sel=add(l,'select');sel.setAttribute('aria-label',n);for(const [v,t] of values)sel.append(new Option(t,v));sel.value=selected;return sel}
  function field(parent,n,type,v){const l=add(parent,'label',n),i=add(l,'input');i.type=type;if(type!=='file')i.value=v;i.setAttribute('aria-label',n);return i}
  function apply(parent,fn){const status=add(parent,'small','','ucBiographyError');status.setAttribute('role','status');const b=add(parent,'button','Apply');b.type='button';b.onclick=()=>{let result;try{result=fn(status)}catch(e){status.textContent=e.message;return}if(result&&typeof result.then==='function'){b.disabled=true;result.then(ok=>{if(ok!==false&&!disposed)closeOptions()}).catch(e=>{status.textContent=e.message||'Artwork unavailable.'}).finally(()=>{b.disabled=false});}else if(result!==false)closeOptions()};return b}
  tool('Bold','B',()=>wrap('**','**')).classList.add('ucBiographyBold');
  tool('Italic','I',()=>wrap('*','*')).classList.add('ucBiographyItalic');
  tool('Underline','U',()=>wrap('<span data-uc-bio-underline="1">','</span>',true)).classList.add('ucBiographyUnderline');
  tool('Strikethrough','S',()=>wrap('~~','~~')).classList.add('ucBiographyStrike');
  tool('Text size','Aa',b=>openOptions(b,p=>{const sel=choice(p,'Text size',[['small','Small'],['normal','Normal'],['large','Large'],['xlarge','Extra large']],'normal');apply(p,()=>wrap('<span data-uc-bio-size="'+sel.value+'">','</span>',true))}),true);
  tool('Text alignment','≡',b=>openOptions(b,p=>{const sel=choice(p,'Text alignment',[['left','Left'],['center','Center'],['right','Right'],['justify','Justified']],'left');apply(p,()=>{const {a,b,raw}=range();const value='\n\n<div align="'+sel.value+'">\n'+(raw||'text')+'\n</div>\n\n';return replace(value,a,b)})}),true);
  tool('Text colour','●',b=>openOptions(b,p=>{const c=field(p,'Custom text colour','color','#ffffff');apply(p,()=>wrap('<span data-uc-bio-color="'+c.value+'">','</span>',true))}),true);
  tool('Profile Accent',isPost?'● Accent':'A✦',()=>wrap('<span data-uc-bio-color="accent">','</span>',true)).classList.add('ucBioAccentTool');
  const linkTool=tool('Hyperlink','',b=>openOptions(b,p=>{const link=field(p,'Link URL','url','https://');apply(p,error=>{const u=https(link.value);if(!u){error.textContent='Use an HTTPS URL.';return false}const {a,b,raw}=range();return replace('['+(raw||'Link')+'](<'+u+'>)',a,b)})}),true);
  const linkSvg=doc.createElementNS('http://www.w3.org/2000/svg','svg');linkSvg.setAttribute('viewBox','0 0 24 24');linkSvg.setAttribute('aria-hidden','true');linkSvg.setAttribute('width','18');linkSvg.setAttribute('height','18');linkSvg.setAttribute('fill','none');linkSvg.setAttribute('stroke','currentColor');linkSvg.setAttribute('stroke-width','2');linkSvg.setAttribute('stroke-linecap','round');const linkPath=doc.createElementNS('http://www.w3.org/2000/svg','path');linkPath.setAttribute('d','M10 15l4-6m-5-1 3-3a5 5 0 0 1 7 7l-3 3m-8-6-3 3a5 5 0 0 0 7 7l3-3');linkSvg.append(linkPath);linkTool.append(linkSvg);
  tool('Image','▧',b=>openOptions(b,p=>{
    let raw=range().raw;
    const {a,b}=range();
    for(const match of area.value.matchAll(/<img (?:src|data-uc-bio-asset)="[^"]*" width="[^"]*" data-uc-bio-height="[^"]*" data-uc-bio-align="[^"]*" alt="[^"]*">/g)){
      const end=match.index+match[0].length;if(a>=match.index&&b<=end){selection=[match.index,end];raw=match[0];break}
    }
    const existing=raw.match(/^<img (src|data-uc-bio-asset)="([^"]*)" width="([^"]*)" data-uc-bio-height="([^"]*)" data-uc-bio-align="([^"]*)" alt="([^"]*)">$/);
    const isAsset=existing?.[1]==='data-uc-bio-asset'&&assetPattern.test(existing[2]);
    const unescape=v=>String(v||'').replace(/&(amp|quot|lt|gt|#39);/g,(_,k)=>({amp:'&',quot:'"',lt:'<',gt:'>', '#39':"'"})[k]);
    const url=field(p,'Image URL','url',existing&&!isAsset?unescape(existing[2]):isAsset?'':'https://'),width=field(p,'Image width (px or %)','text',existing?existing[3]:'100%'),height=field(p,'Image height (px, optional)','number',existing?existing[4]:'');height.min=16;height.max=4096;
    if(isAsset)url.placeholder='Current uploaded artwork';
    let file=null;if(mediaEnabled){file=field(p,'Or upload original image','file','');file.accept='image/png,image/jpeg,image/webp,image/gif';add(p,'small','Original PNG, APNG, JPEG, GIF, or WebP up to 20 MiB.');}
    const alignment=choice(p,'Image alignment',[['inline','Inline'],['left','Left'],['center','Center'],['right','Right']],existing?existing[5]:'center'),alt=field(p,'Image description','text',existing?unescape(existing[6]):'');alt.maxLength=120;
    async function discardAsset(id){if(!stagedAssets.has(id))return true;try{if(await opts.discardOriginal(id)!==false){stagedAssets.delete(id);return true}}catch{}return false}
    function insertImage(source,w,h,cursor){const old=extended;extended=true;const image='<img '+source+' width="'+w[1]+(w[2]||'px')+'" data-uc-bio-height="'+h+'" data-uc-bio-align="'+alignment.value+'" alt="'+escapeAttr(alt.value)+'">';const ok=replace(image,cursor.a,cursor.b,0,image.length);if(!ok)extended=old;return ok}
    apply(p,error=>{const w=width.value.trim().match(/^(\d{1,4})(%|px)?$/),h=height.value.trim(),cursor=range(),originalSource=area.value,selected=file?.files?.[0],u=https(url.value);
      if(!w||+w[1]<1||+w[1]>(w[2]==='%'?100:4096)||h&&(!/^\d{1,4}$/.test(h)||+h<16||+h>4096)){error.textContent='Use valid dimensions (1–4096px or 1–100%).';return false;}
      if(selected){return (async()=>{error.textContent='Uploading original…';let result;pendingUploads++;try{result=await opts.uploadOriginal(selected)}catch(e){error.textContent=e.message||'Artwork upload failed.';return false}finally{pendingUploads--}if(result?.type!=='asset'||!assetPattern.test(result.assetId||'')){error.textContent='Artwork upload not confirmed.';return false}stagedAssets.add(result.assetId);if(disposed||!box.isConnected||area.value!==originalSource){await discardAsset(result.assetId);error.textContent='Biography changed. Choose the image again.';return false}const ok=insertImage('data-uc-bio-asset="'+result.assetId+'"',w,h,cursor);if(!ok)await discardAsset(result.assetId);return ok;})();}
      if(u)return insertImage('src="'+escapeAttr(u)+'"',w,h,cursor);
      if(isAsset&&!url.value.trim())return insertImage('data-uc-bio-asset="'+existing[2]+'"',w,h,cursor);
      error.textContent='Use a direct HTTPS image URL'+(mediaEnabled?' or select an original file.':'.');return false;
    })
  }),true);
  tool('Divider','―',()=>{const {a,b}=range();replace('\n\n---\n\n',a,b)});
  tool('Spacing','↕',b=>openOptions(b,p=>{const sel=choice(p,'Spacing',[['small','Small'],['medium','Medium'],['large','Large']],'medium');apply(p,()=>{const{a,b}=range(),old=extended;extended=true;const ok=replace('\n<span data-uc-bio-space="'+sel.value+'">&nbsp;</span>\n',a,b);if(!ok)extended=old;return ok})}),true);
  tool('Custom emojis','☺',b=>{emojiHost.hidden=!emojiHost.hidden;b.setAttribute('aria-expanded',String(!emojiHost.hidden));if(emojiDetails)emojiDetails.open=!emojiHost.hidden;if(!emojiHost.hidden)emojiHost.querySelector('input')?.focus()},true);
  area.addEventListener('input',refresh);
  area.addEventListener('keydown',e=>{if(!(e.metaKey||e.ctrlKey)||e.altKey)return;const label={b:'Bold',i:'Italic',u:'Underline'}[e.key.toLowerCase()];if(label){e.preventDefault();keep();bar.querySelector('[aria-label="'+label+'"]').click()}});
  modeSelect.onchange=()=>{mode=modeSelect.value;refresh()};
  function setAccent(accent){if(/^#[0-9a-f]{6}$/i.test(accent))box.style.setProperty('--uc-biography-accent',accent)}
  setAccent(opts.accent||'#ffffff');refresh();
  const changed=()=>area.value!==initial.source||mode!==initial.mode||extended!==initial.extended;
  async function releaseAssets(committed){disposed=!committed;const keep=committed?new Set([...area.value.matchAll(/<img data-uc-bio-asset="([0-9a-f-]{36})"(?:\s|>)/g)].map(m=>m[1])):new Set();const results=await Promise.allSettled([...stagedAssets].filter(id=>!keep.has(id)).map(async id=>{if(await opts.discardOriginal(id)===false)throw Error('Artwork cleanup queued');stagedAssets.delete(id)}));if(committed)for(const id of keep)stagedAssets.delete(id);return results.every(x=>x.status==='fulfilled');}
  return {input:area,preview,changed,value:()=>{if(pendingUploads)throw Error('Artwork upload is still in progress.');return changed()?encode(area.value,mode,extended,kind):original},get uploadPending(){return pendingUploads>0},setAccent,discardUploads:()=>releaseAssets(false),commitUploads:()=>releaseAssets(true)};
}
window.ucBiography=Object.freeze({decode,encode,render,editor,isPost:value=>Object.values(POST_MARKERS).some(m=>String(value||'').startsWith(m))});
})();
