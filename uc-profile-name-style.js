/* Ultimate Completionist, profile Display Name Style only.
   Typed, bounded data; no profile writes, no arbitrary CSS, no storage side effects. */
(() => {
 'use strict';
 const types=Object.freeze(['Modern','Classic','Terminal','Elegant','Industrial','Rounded']);
 const effects=Object.freeze(['Solid','Gradient','Metallic']);
 const motions=Object.freeze(['None','Shimmer','Flow']);
 const defaults=Object.freeze({nameTypeface:'Modern',nameWeight:700,nameItalic:false,nameColor:'#FFFFFF',nameColor2:'#B99DE9',nameEffect:'Solid',nameMotion:'None'});
 const presets=Object.freeze([['White','#FFFFFF'],['Silver','#C2C2C2'],['Lavender','#B99DE9'],['Azure','#82ACDE'],['Rose','#DB7D8D'],['Jade','#84BBA1'],['Amber','#DAB46A'],['Orange','#ED9A76']]);
 const enumValue=(v,list,fallback)=>list.includes(v)?v:fallback;
 const hex=(v,fallback='#FFFFFF')=>typeof v==='string'&&/^#[a-f\d]{6}$/i.test(v)?v.toUpperCase():fallback;
 const hasNew=raw=>raw&&types.includes(raw.nameTypeface);
 function normalize(raw={}){
   if(!raw||typeof raw!=='object')raw={};
   const old=enumValue(raw.nameStyle,['Default','Condensed','Editorial','Soft gradient'],'Default');
   const legacy=old==='Condensed'?{nameTypeface:'Industrial',nameItalic:true}:old==='Editorial'?{nameTypeface:'Classic'}:old==='Soft gradient'?{nameEffect:'Gradient',nameColor:'#FFFFFF',nameColor2:hex(raw.nameColor,'#C2C2C2')}:{};
   const base={...defaults,...(!hasNew(raw)?legacy:{})};
   const n={nameTypeface:enumValue(raw.nameTypeface,types,base.nameTypeface),nameWeight:[400,700].includes(raw.nameWeight)?raw.nameWeight:base.nameWeight,nameItalic:typeof raw.nameItalic==='boolean'?raw.nameItalic:base.nameItalic,nameColor:hex(raw.nameColor,base.nameColor),nameColor2:hex(raw.nameColor2,base.nameColor2),nameEffect:enumValue(raw.nameEffect,effects,base.nameEffect),nameMotion:enumValue(raw.nameMotion,motions,base.nameMotion)};
   if(!hasNew(raw)&&old==='Soft gradient'){n.nameColor='#FFFFFF';n.nameColor2=hex(raw.nameColor,'#C2C2C2');}
   return n;
 }
 const toRGB=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 const lum=rgb=>rgb.reduce((v,c,i)=>v+[.2126,.7152,.0722][i]*(c/255<=.04045?(c/255)/12.92:((c/255+.055)/1.055)**2.4),0);
 const toHex=rgb=>'#'+rgb.map(c=>Math.round(c).toString(16).padStart(2,'0')).join('').toUpperCase();
 function readable(h){
   let rgb=toRGB(hex(h)),l=lum([37,37,37]);
   // Preserve the saved HEX exactly; text paint only is raised to readable contrast.
   for(let i=0;i<60&&(lum(rgb)+.05)/(l+.05)<4.5;i++)rgb=rgb.map(c=>Math.min(255,Math.ceil(c+(255-c)*.06)));
   return toHex(rgb);
 }
 function describe(raw={}){
   if(!hasNew(raw)&&!raw.nameColor&&!raw.nameStyle)return 'Default';
   const n=normalize(raw);
   if(Object.keys(defaults).every(k=>n[k]===defaults[k]))return 'Default';
   return [n.nameTypeface,n.nameEffect!=='Solid'?n.nameEffect:null,n.nameMotion!=='None'?n.nameMotion:null].filter(Boolean).join(' · ');
 }
 function preserveEmoji(label){
   // CSS gradient text clipping would otherwise turn native emoji into a flat
   // monochrome silhouette. Keep complete emoji graphemes as native text.
   if(typeof Intl.Segmenter!=='function')return;
   const walker=document.createTreeWalker(label,NodeFilter.SHOW_TEXT),nodes=[];
   for(let node=walker.nextNode();node;node=walker.nextNode()){
     if(!node.parentElement?.closest('.ucnsNativeEmoji,.ucCheck,.ucnsVerified')&&/[\p{Extended_Pictographic}\p{Regional_Indicator}\u20E3]/u.test(node.data))nodes.push(node);
   }
   for(const node of nodes){
     const segments=new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(node.data),fragment=document.createDocumentFragment();
     for(const {segment} of segments){
       if(/[\p{Extended_Pictographic}\p{Regional_Indicator}\u20E3]/u.test(segment)){const span=document.createElement('span');span.className='ucnsNativeEmoji';span.textContent=segment;fragment.append(span);}
       else fragment.append(document.createTextNode(segment));
     }
     node.replaceWith(fragment);
   }
 }
 function apply(label,raw={},options={}){
   if(!label||label.nodeType!==1)return;
   if(!hasNew(raw)&&!options.force){
     label.classList.remove('ucNameStyleStyled');
     for(const p of ['family','weight','italic','primary','secondary','effect-paint'])label.style.removeProperty('--ucns-'+p);
     delete label.dataset.ucnsEffect;delete label.dataset.ucnsMotion;
     return;
   }
   const n=normalize(raw),primary=readable(n.nameColor),secondary=readable(n.nameColor2);preserveEmoji(label);
   label.classList.add('ucNameStyleStyled');
   label.style.setProperty('--ucns-family','"UC Name '+n.nameTypeface.toLowerCase()+'"');
   label.style.setProperty('--ucns-weight',String(n.nameWeight));
   label.style.setProperty('--ucns-italic',n.nameItalic?'italic':'normal');
   label.style.setProperty('--ucns-primary',primary);
   label.style.setProperty('--ucns-secondary',secondary);
   label.dataset.ucnsEffect=n.nameEffect;
   label.dataset.ucnsMotion=n.nameMotion;
 }
 function create(tag,cls='',str=''){
   const el=document.createElement(tag);if(cls)el.className=cls;if(str)el.textContent=str;return el;
 }
 const safeImage=src=>{
   if(typeof src!=='string'||!src||src.length>16*1024*1024)return '';
   if(/^blob:/i.test(src)||/^data:image\/(?:png|jpeg|gif|webp);base64,/i.test(src))return src;
   try{const u=new URL(src,document.baseURI);return !u.username&&!u.password&&(u.protocol==='https:'||u.origin===location.origin&&/^https?:$/.test(u.protocol))?u.href:''}catch{return ''}
 };
 function render(ctx){
   if(!ctx?.container||typeof ctx.onChange!=='function')return;
   const source=()=>ctx.draft?.profilePresentation||ctx.profile?.appearance?.profilePresentation||{};
   let value=normalize(source());
   const root=create('section','ucnsEditor');root.setAttribute('aria-label','Display Name Style');
   const heading=create('div','ucnsHeader'),title=create('h3','','Display Name Style'),reset=create('button','ucnsReset','Reset');
   reset.type='button';heading.append(title,reset);root.append(heading);
   const preview=create('div','ucnsPreview'),previewBody=create('div','ucnsPreviewBody'),face=create('div','ucnsPortrait'),identity=create('div','ucnsIdentity'),name=create('span','ucnsPreviewName'),status=create('p','ucnsStatus'),titlePlate=create('span','ucnsTitle');
   const profile=ctx.profile||{},person=String(ctx.draft?.name??profile.name??'Guest');
   if(typeof ctx.renderAvatar==='function'){
     ctx.renderAvatar(face);
   }else{
     const ava=safeImage(ctx.draft?.avatar??profile.appearance?.avatar??profile.avatar??'');
     const init=create('span','ucnsInitial',person.trim().charAt(0).toUpperCase()||'?');face.append(init);
     if(ava){const im=create('img','ucnsImage');im.alt='';im.referrerPolicy='no-referrer';im.addEventListener('error',()=>im.remove(),{once:true});im.src=ava;face.append(im);}
   }
   if(window.UC?.identity||window.UC?.name){(UC.identity||UC.name)(name,{...profile,name:person});}
   else{
     name.classList.add('ucNameInline');name.append(create('span','ucNameText',person));
     if(profile.reason){const badge=create('img','ucnsVerified');badge.alt='Verified';badge.src='assets/profile-identity/verified.png';name.append(badge);}
   }
   // Preserve one final grapheme+badge pair when long names wrap, without changing text.
   const label=name.querySelector('.ucNameText')||name, badge=name.querySelector('.ucCheck,.ucnsVerified');
   if(badge&&label.textContent&&!label.contains(badge)){
     const chars=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(label.textContent),x=>x.segment):Array.from(label.textContent);
     const last=chars.pop();label.textContent=chars.join('');const end=create('span','ucnsNameEnd'),tail=create('span','ucnsNameTail',last);end.append(tail,badge);label.append(end);
   }
   const statusText=String(ctx.draft?.status??profile.status??'');status.textContent=statusText;status.hidden=!statusText;
   if(statusText&&window.UC?.statusBubble){const temp=create('span');UC.statusBubble(temp,statusText);const rendered=temp.querySelector('.ucStatusPreview');if(rendered){status.replaceChildren(...rendered.childNodes);}}
   const actualTitle=typeof ctx.getCurrentTitle==='function'?ctx.getCurrentTitle():profile.title;
   if(actualTitle&&window.UC?.titleBadge){UC.titleBadge(titlePlate,actualTitle);}
   else if(actualTitle?.name){titlePlate.textContent=actualTitle.name;if(/^#[0-9a-f]{6}$/i.test(actualTitle.color||''))titlePlate.style.setProperty('--ucns-title',actualTitle.color);}
   else titlePlate.hidden=true;
   identity.append(name,status,titlePlate);previewBody.append(face,identity);preview.append(previewBody,create('p','ucnsCaption','Live preview'));root.append(preview);
   const field=(legend,cls)=>{const f=create('fieldset','ucnsField '+cls),l=create('legend','',legend);f.append(l);root.append(f);return f};
   const unique='ucns'+Math.random().toString(36).slice(2);
   function radioCard(group,labelText,key,option,makeSample,css=''){
     const card=create('label','ucnsRadioCard '+css),input=create('input','ucnsRadio');
     input.type='radio';input.name=unique+'-'+key;input.value=String(option);
     card.append(input);
     if(makeSample)card.append(makeSample());
     card.append(create('span','ucnsCardLabel',labelText));
     input.addEventListener('change',()=>{if(input.checked)change({[key]:typeof option==='number'?Number(option):option})});
     group.append(card);return {input,card,option};
   }
   const typeGroup=field('Typeface','ucnsTypeField'),typeGrid=create('div','ucnsTypefaceGrid');typeGroup.append(typeGrid);
   const typeRadios=types.map(t=>radioCard(typeGrid,t,'nameTypeface',t,()=>{const span=create('span','ucnsTypefaceSample','Aa');span.style.fontFamily='"UC Name '+t.toLowerCase()+'"';return span;}));
   const weights=field('Weight','ucnsWeightField'),weightRow=create('div','ucnsWeightRow');weights.append(weightRow);
   const weightChoices=create('div','ucnsWeightChoices');weightRow.append(weightChoices);
   const weightRadios=[radioCard(weightChoices,'Regular','nameWeight',400,null,'ucnsPill'),radioCard(weightChoices,'Bold','nameWeight',700,null,'ucnsPill')];
   const italicWrap=create('label','ucnsItalic'),italic=create('input');italic.type='checkbox';italicWrap.append(italic,create('span','','Italic'));italic.addEventListener('change',()=>change({nameItalic:italic.checked}));weightRow.append(italicWrap);
   const colour=field('Colour effect','ucnsColourField'),effectGrid=create('div','ucnsEffectGrid');colour.append(effectGrid);
   const effectCards=effects.map(effect=>{let sample;const entry=radioCard(effectGrid,effect,'nameEffect',effect,()=>{sample=create('span','ucnsEffectSample',person);sample.setAttribute('aria-hidden','true');return sample;});return {...entry,sample};});
   function colorEditor(key,caption){
     const block=create('div','ucnsColourBlock'),label=create('p','ucnsColorLabel',caption),swatches=create('div','ucnsSwatches');swatches.setAttribute('role','group');swatches.setAttribute('aria-label',caption+' presets');block.append(label,swatches);
     const choices=presets.map(([nm,col])=>{const b=create('button','ucnsSwatch');b.type='button';b.style.setProperty('--swatch',col);b.setAttribute('aria-label',caption+': '+nm);b.title=nm;b.addEventListener('click',()=>change({[key]:col}));swatches.append(b);return {b,col};});
     const row=create('div','ucnsHexRow'),picker=create('input','ucnsPicker'),txt=create('input','ucnsHex'),desc=create('span','ucnsHexLabel','Custom HEX');
     picker.type='color';picker.setAttribute('aria-label',caption+' colour picker');txt.type='text';txt.maxLength=7;txt.spellcheck=false;txt.autocomplete='off';txt.pattern='#[0-9A-Fa-f]{6}';txt.setAttribute('aria-label',caption+' HEX');txt.placeholder='#C2C2C2';
     const message=create('p','ucnsColorHint');message.setAttribute('aria-live','polite');message.hidden=true;row.append(picker,txt,desc);block.append(row,message);
     picker.addEventListener('input',()=>change({[key]:picker.value.toUpperCase()}));
     txt.addEventListener('input',()=>{if(/^#[0-9a-f]{6}$/i.test(txt.value)){txt.removeAttribute('aria-invalid');change({[key]:txt.value.toUpperCase()},{typing:txt});}else{txt.setAttribute('aria-invalid','true');message.hidden=false;message.textContent='Enter a six-digit HEX colour.';}});
     txt.addEventListener('blur',()=>{if(!/^#[0-9a-f]{6}$/i.test(txt.value)){txt.value=value[key];txt.removeAttribute('aria-invalid');update();}});
     colour.append(block);return {block,label,choices,picker,txt,message,key};
   }
   const first=colorEditor('nameColor','Primary colour'),second=colorEditor('nameColor2','Second colour');
   const motion=field('Animation','ucnsMotionField'),motionGrid=create('div','ucnsMotionGrid');motion.append(motionGrid);
   const motionRadios=motions.map(m=>radioCard(motionGrid,m,'nameMotion',m,null,'ucnsPill'));
   const motionHint=create('p','ucnsMotionHint','Animation is paused when reduced motion is enabled.');motion.append(motionHint);
   reset.addEventListener('click',()=>change({...defaults}));
   function update(options={}){
     for(const e of typeRadios)e.input.checked=value.nameTypeface===e.option;
     for(const e of weightRadios)e.input.checked=value.nameWeight===e.option;
     for(const e of effectCards){e.input.checked=value.nameEffect===e.option;apply(e.sample,{...value,nameEffect:e.option,nameMotion:'None'},{force:true});}
     for(const e of motionRadios)e.input.checked=value.nameMotion===e.option;
     italic.checked=value.nameItalic;
     for(const s of typeGrid.querySelectorAll('.ucnsTypefaceSample')){s.style.fontWeight=String(value.nameWeight);s.style.fontStyle=value.nameItalic?'italic':'normal';}
     second.block.hidden=value.nameEffect==='Solid'&&value.nameMotion!=='Flow';
     for(const {block,label,choices,picker,txt,message,key} of [first,second]){
       for(const {b,col} of choices)b.setAttribute('aria-pressed',String(value[key]===col));
       picker.value=value[key];
       if(options.typing!==txt){txt.value=value[key];txt.removeAttribute('aria-invalid');}
       const raised=readable(value[key])!==value[key];
       message.hidden=!raised;message.textContent=raised?'Text preview is lightened for readability; your chosen HEX is preserved.':'';
     }
     first.label.hidden=second.block.hidden;
     apply(label,value,{force:true});
   }
   function change(patch,options={}){
     value=normalize({...value,...patch});
     ctx.onChange({profilePresentation:{...source(),...value}});
     if(typeof ctx.onDirty==='function')ctx.onDirty();
     update(options);
     if(typeof ctx.onPreview==='function')ctx.onPreview();
   }
   ctx.container.replaceChildren(root);update();
   return {element:root,value:()=>({...value})};
 }
 window.UCProfileNameStyle=Object.freeze({normalize,apply,defaults,describe,readable,types,effects,motions});
 (window.UCDefinitiveEditors ||= {}).nameStyle=render;
})();
