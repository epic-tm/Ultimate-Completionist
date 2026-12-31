/* Biography-only, versioned AniList-compatible extension. Activity remains unchanged.
 * The existing bio RPC stores at most 2,000 Unicode code points; no new DB fields.
 * No server/account changes or music controls. New formats opt in only on save. */
(function(){
'use strict';
const LIMIT=2000, MARKERS={afm:'<!--uc-bio:v1:afm-->\n',legacy:'<!--uc-bio:v1:legacy-->\n'};
const escapeAttr=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function decode(stored){
  stored=String(stored||'');
  for(const [mode,marker] of Object.entries(MARKERS))if(stored.startsWith(marker))return {mode,source:stored.slice(marker.length),extended:true};
  return {...ucAFM.decode(stored),extended:false};
}
function encode(source,mode,extended){
  if(!extended)return ucAFM.encode(source,mode,LIMIT);
  if(!source)return '';
  const out=MARKERS[mode]+source;
  if(Array.from(out).length>LIMIT)throw RangeError('Biography exceeds the 2,000-character saved limit.');
  return out;
}
function render(parent,stored,options={}){
  const v=decode(stored);
  // Long/malformed stored values remain text; the old parser isn't fed a larger budget.
  if(Array.from(String(stored||'')).length>LIMIT){const el=parent.ownerDocument.createElement('div');el.className='ucText ucAFM';el.textContent=String(stored);parent.append(el);return el}
  if(!v.extended)return ucAFM.render(parent,stored,options);
  return ucAFM.render(parent,v.source,{...options,mode:v.mode,biography:true,limit:LIMIT});
}
function https(raw){try{const u=new URL(String(raw).trim());return u.protocol==='https:'&&u.hostname&&!u.username&&!u.password?u.href:''}catch{return ''}}
function editor(host,stored,opts={}){
  const doc=host.ownerDocument,original=String(stored||''),initial=decode(original);
  let mode=initial.mode,extended=initial.extended,selection=[0,0],activeOption=null;
  const add=(parent,tag,text='',cls='')=>{const el=doc.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;parent.append(el);return el};
  const box=add(host,'div','','ucBiographyEditor'),label=add(box,'label','Biography','ucBiographyLabel'),bar=add(box,'div','','ucBiographyTools');
  bar.setAttribute('role','group');bar.setAttribute('aria-label','Biography formatting tools');
  const controls=add(box,'div','','ucBiographyOptions');controls.hidden=true;
  const area=add(box,'textarea');area.value=initial.source;area.rows=5;area.setAttribute('aria-label','Public bio');area.spellcheck=true;
  const count=add(box,'small','','ucBiographyCount'),previewLabel=add(box,'p','Live preview','ucBiographyPreviewLabel'),preview=add(box,'div','','ucBiographyPreview');preview.setAttribute('role','region');preview.setAttribute('aria-label','Biography live preview');
  const format=add(box,'details','','ucBiographySyntax');add(format,'summary','Markdown options');const modeLabel=add(format,'label','Formatting '),modeSelect=add(modeLabel,'select');modeSelect.setAttribute('aria-label','Bio formatting');for(const [v,t] of [['legacy','UC legacy'],['afm','AniList Markdown']])modeSelect.append(new Option(t,v));modeSelect.value=mode;
  add(format,'small','Original syntax is retained unless you change the mode. New biography formatting is saved as a versioned extension.');
  const emojiHost=add(box,'div','','ucBiographyEmoji');emojiHost.hidden=true;opts.emojiPicker?.(emojiHost,area);const emojiDetails=emojiHost.querySelector('details');
  const note=add(box,'small','Select text before applying formatting. Images use direct HTTPS URLs; GIF and PNG quality is preserved.','ucBiographyNote');
  function keep(){selection=[area.selectionStart,area.selectionEnd]}
  for(const event of ['select','keyup','pointerup','blur','input'])area.addEventListener(event,keep);
  function range(){const [a,b]=selection;return {a,b,raw:area.value.slice(a,b)}}
  function replace(value,from,to,innerStart=null,innerEnd=null){
    if(Array.from(area.value.slice(0,from)+value+area.value.slice(to)).length>maximum()) {count.textContent='Biography is full. Shorten text before applying this format.';return false}
    area.setRangeText(value,from,to,'end');if(innerStart!==null)area.setSelectionRange(from+innerStart,from+innerEnd);area.focus();keep();refresh();return true
  }
  function wrap(before,after,extension=false){const {a,b,raw}=range();const old=extended;if(extension)extended=true;const selected=raw||'text';const ok=replace(before+selected+after,a,b,before.length,before.length+selected.length);if(!ok)extended=old;return ok}
  function maximum(){return extended?LIMIT-MARKERS[mode].length:ucAFM.maxSourceLength(mode,LIMIT)}
  function refresh(){
    area.maxLength=maximum();count.textContent=Array.from(area.value).length+' / '+maximum()+' characters';preview.replaceChildren();
    if(area.value)try{render(preview,encode(area.value,mode,extended),{emojiText:opts.emojiText})}catch{preview.textContent=area.value}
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
  function field(parent,n,type,v){const l=add(parent,'label',n),i=add(l,'input');i.type=type;i.value=v;i.setAttribute('aria-label',n);return i}
  function apply(parent,fn){const status=add(parent,'small','','ucBiographyError');status.setAttribute('role','status');const b=add(parent,'button','Apply');b.type='button';b.onclick=()=>{if(fn(status)!==false)closeOptions()};return b}
  tool('Bold','B',()=>wrap('**','**')).classList.add('ucBiographyBold');
  tool('Italic','I',()=>wrap('*','*')).classList.add('ucBiographyItalic');
  tool('Underline','U',()=>wrap('<span data-uc-bio-underline="1">','</span>',true)).classList.add('ucBiographyUnderline');
  tool('Strikethrough','S',()=>wrap('~~','~~')).classList.add('ucBiographyStrike');
  tool('Text size','Aa',b=>openOptions(b,p=>{const sel=choice(p,'Text size',[['small','Small'],['normal','Normal'],['large','Large'],['xlarge','Extra large']],'normal');apply(p,()=>wrap('<span data-uc-bio-size="'+sel.value+'">','</span>',true))}),true);
  tool('Text alignment','≡',b=>openOptions(b,p=>{const sel=choice(p,'Text alignment',[['left','Left'],['center','Center'],['right','Right'],['justify','Justified']],'left');apply(p,()=>{const {a,b,raw}=range();const value='\n\n<div align="'+sel.value+'">\n'+(raw||'text')+'\n</div>\n\n';return replace(value,a,b)})}),true);
  tool('Text colour','●',b=>openOptions(b,p=>{const c=field(p,'Custom text colour','color','#ffffff');apply(p,()=>wrap('<span data-uc-bio-color="'+c.value+'">','</span>',true))}),true);
  tool('Profile Accent','A✦',()=>wrap('<span data-uc-bio-color="accent">','</span>',true)).classList.add('ucBioAccentTool');
  const linkTool=tool('Hyperlink','',b=>openOptions(b,p=>{const link=field(p,'Link URL','url','https://');apply(p,error=>{const u=https(link.value);if(!u){error.textContent='Use an HTTPS URL.';return false}const {a,b,raw}=range();return replace('['+(raw||'Link')+'](<'+u+'>)',a,b)})}),true);
  const linkSvg=doc.createElementNS('http://www.w3.org/2000/svg','svg');linkSvg.setAttribute('viewBox','0 0 24 24');linkSvg.setAttribute('aria-hidden','true');linkSvg.setAttribute('width','18');linkSvg.setAttribute('height','18');linkSvg.setAttribute('fill','none');linkSvg.setAttribute('stroke','currentColor');linkSvg.setAttribute('stroke-width','2');linkSvg.setAttribute('stroke-linecap','round');const linkPath=doc.createElementNS('http://www.w3.org/2000/svg','path');linkPath.setAttribute('d','M10 15l4-6m-5-1 3-3a5 5 0 0 1 7 7l-3 3m-8-6-3 3a5 5 0 0 0 7 7l3-3');linkSvg.append(linkPath);linkTool.append(linkSvg);
  tool('Image','▧',b=>openOptions(b,p=>{
    let raw=range().raw;
    // Editing an existing inserted image only requires placing the caret inside
    // its source; no need to select the entire generated tag.
    const {a,b}=range();
    for(const match of area.value.matchAll(/<img src="[^"]*" width="[^"]*" data-uc-bio-height="[^"]*" data-uc-bio-align="[^"]*" alt="[^"]*">/g)){
      const end=match.index+match[0].length;if(a>=match.index&&b<=end){selection=[match.index,end];raw=match[0];break}
    }
    const existing=raw.match(/^<img src="([^"]*)" width="([^"]*)" data-uc-bio-height="([^"]*)" data-uc-bio-align="([^"]*)" alt="([^"]*)">$/);
    const unescape=v=>String(v||'').replace(/&(amp|quot|lt|gt|#39);/g,(_,k)=>({amp:'&',quot:'"',lt:'<',gt:'>','#39':"'"})[k]);
    const url=field(p,'Image URL','url',existing?unescape(existing[1]):'https://'),width=field(p,'Image width (px or %)','text',existing?existing[2]:'100%'),height=field(p,'Image height (px, optional)','number',existing?existing[3]:'');height.min=16;height.max=4096;
    const alignment=choice(p,'Image alignment',[['inline','Inline'],['left','Left'],['center','Center'],['right','Right']],existing?existing[4]:'center'),alt=field(p,'Image description','text',existing?unescape(existing[5]):'');alt.maxLength=120;
    apply(p,error=>{const u=https(url.value),w=width.value.trim().match(/^(\d{1,4})(%|px)?$/),h=height.value.trim();if(!u||!w||+w[1]<1||+w[1]>(w[2]==='%'?100:4096)||h&&(!/^\d{1,4}$/.test(h)||+h<16||+h>4096)){error.textContent='Use an HTTPS URL and valid dimensions (1–4096px or 1–100%).';return false}
      const {a,b}=range(),old=extended;extended=true;const image='<img src="'+escapeAttr(u)+'" width="'+w[1]+(w[2]||'px')+'" data-uc-bio-height="'+h+'" data-uc-bio-align="'+alignment.value+'" alt="'+escapeAttr(alt.value)+'">';
      const ok=replace(image,a,b,0,image.length);if(!ok)extended=old;return ok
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
  return {input:area,preview,changed,value:()=>changed()?encode(area.value,mode,extended):original,setAccent};
}
window.ucBiography=Object.freeze({decode,encode,render,editor});
})();
