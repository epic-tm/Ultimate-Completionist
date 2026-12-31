/* Existing licensed country illustrations and 54 exact pinned territory assets.
   International is a generated monochrome globe, not a fictional flag. */
(() => {
 const existing=new Set('ad ae af ag al am ao ar at au az ba bb bd be bf bg bh bi bj bn bo br bs bt bw by bz ca cd cf cg ch ci cl cm cn co cr cu cv cy cz de dj dk dm do dz ec ee eg er es et fi fj fm fr ga gb gd ge gh gm gn gq gr gt gw gy hn hr ht hu id ie il in iq ir is it jm jo jp ke kg kh ki km kn kp kr kw kz la lb lc li lk lr ls lt lu lv ly ma mc md me mg mh mk ml mm mn mr mt mu mv mw mx my mz na ne ng ni nl no np nr nz om pa pe pg ph pk pl ps pt pw py qa ro rs ru rw sa sb sc sd se sg si sk sl sm sn so sr ss st sv sy sz td tg th tj tl tm tn to tr tt tv tz ua ug us uy uz va vc ve vn vu ws ye za zm zw'.split(' '));
 const additional=new Set('ai aq as aw ax bl bm bq bv cc ck cw cx eh fk fo gf gg gi gl gp gs gu hk hm im io je ky mf mo mp mq ms nc nf nu pf pm pn pr re sh sj sx tc tf tk tw um vg vi wf yt'.split(' '));
 const ns='http://www.w3.org/2000/svg';
 function globe(){
  const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.65');svg.classList.add('ucRegionIcon','ucRegionGlobe');
  for(const [tag,attrs] of [['circle',{cx:12,cy:12,r:9}],['ellipse',{cx:12,cy:12,rx:4,ry:9}],['path',{d:'M3 12h18M5.35 6.5h13.3M5.35 17.5h13.3'}]]){
   const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);svg.append(el);
  }
  return svg;
 }
 window.UCProfileRegion=(target,rawCode,rawName)=>{
  const code=typeof rawCode==='string'?rawCode.toLowerCase():'',known=existing.has(code)||additional.has(code);
  const label=document.createElement('span');label.className='ucRegionLabel';
  if(known){
   const img=document.createElement('img');img.className='ucRegionIcon ucRegionFlag';img.alt='';img.setAttribute('aria-hidden','true');img.width=20;img.height=15;
   img.src=(existing.has(code)?'training/assets/flags/':'assets/profile-typography/flags/')+code+'.svg';
   // If a packaged asset is unavailable, keep the correct country label;
   // never substitute a different country's artwork.
   img.addEventListener('error',()=>img.remove(),{once:true});label.append(img);
  }else label.append(globe());
  const name=document.createElement('span');name.className='ucRegionName';name.textContent=known&&typeof rawName==='string'&&rawName?rawName:'International';label.append(name);target.replaceChildren(label);
 };
})();
