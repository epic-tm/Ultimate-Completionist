/*
 * Stage 1 visual component proof only. Canonical published requirement excerpts,
 * synthetic demonstration states and sample relationships; no catalogue writes.
 */
const PATH = 'review/design-foundation/project-assets/';
const FINAL = { id: 'x-final', title: 'The One Who Remained Human', tier: 'L',
  requirement: 'Complete every counted achievement in the approved frozen catalogue version across all seven domains and the Convergence Core, including hidden achievements, excluding this derived title node.',
  derived: true };
const CONVERGENCE = [
  { id: 'x-game', title: 'Game Developer', tier: 'IV', requirement: 'Develop and release a functioning original video game with a complete start-to-finish gameplay loop and meaningful original contribution to code and design.' },
  { id: 'x-service', title: 'Make a Difference', tier: 'V', requirement: 'Identify a genuine community need with consenting stakeholders, deliver a safe functional solution and demonstrate a measurable real-world improvement agreed in advance.' }
];
const D = (id, title, tier, requirement) => ({ id, title, tier, requirement });
const DOMAINS = [
  { key: 'physical', name: 'Physical', sample: [
    D('p-run1', 'First Steps', 'I', 'Run 1 km continuously without walking.'),
    D('p-run5', 'Finish Line', 'I', 'Complete a continuous measured 5 km run or finish an organised 5 km event.'),
    D('p-run10', 'Double Trouble', 'II', 'Complete a continuous 10 km run.'),
    D('p-marathon', 'The Marathoner', 'IV', 'Finish a marathon (42.195 km).'),
    D('p-marathon3', 'The Three-Hour Barrier', 'L', 'Finish a marathon in under three hours.'),
    D('p-sub30', 'Against the Clock', 'II', 'Run 5 km in under 30 minutes.'),
    D('p-sub20', 'Breakthrough', 'IV', 'Run 5 km in under 20 minutes.'),
    D('p-sub17', 'The Speed Demon', 'L', 'Run 5 km in under 17 minutes.'),
    D('p-push10', 'Push Comes to Shove', 'I', 'Perform 10 consecutive strict push-ups.'),
    D('p-push50', 'Push Through', 'III', 'Perform 50 consecutive strict push-ups.'),
    D('p-swim100', 'First Crossing', 'I', 'Swim 100 m continuously in a supervised pool without flotation aids.'),
    D('p-swim1', 'Waterborne', 'III', 'Swim 1 km continuously without standing, resting on the wall or using flotation aids.'),
    D('p-cycle50', 'Tour de Somewhere', 'II', 'Complete a self-powered 50 km bicycle ride in one outing.'),
    D('p-cycle100', 'Century Ride', 'III', 'Complete a 100 km bicycle ride in one outing without motor assistance.')
  ] },
  { key: 'mental', name: 'Mental', sample: [
    D('m-pi100', 'Irrational', 'II', 'Recite the first 100 digits after the decimal point of pi, in order without error or aids.'),
    D('m-pi500', 'Half a Thousand', 'IV', 'Recite the first 500 digits after the decimal point of pi in order without errors or aids.'),
    D('m-pi1000', 'Beyond the Decimal', 'V', 'Recite the first 1,000 digits after the decimal point of pi without error, in one uninterrupted attempt without aids.')
  ] },
  { key: 'intellectual', name: 'Intellectual', sample: [
    D('i-countries', 'Cartographer', 'III', 'Identify all 195 countries on an unlabelled world map in one unaided pass, using the catalogue’s fixed country list.'),
    D('i-flags', 'Flying Colours', 'III', 'Identify the national flags of all 195 countries in one unaided pass.'),
    D('i-geography', 'The Human Atlas', 'V', 'Correctly link all 195 entries on the catalogue country list to map location, flag and capital in one mixed, unaided session, within two hours.')
  ] },
  { key: 'creative', name: 'Creative', sample: [
    D('c-piano', 'First Note', 'I', 'Learn and perform one complete recognisable piece on piano from start to finish.'),
    D('c-perform', 'Concert Ready', 'III', 'Perform a prepared set of three contrasting complete pieces on one instrument without restarting, with repertoire at an intermediate level comparable in demand to ABRSM Grades 3–5.'),
    D('c-live', 'Centre Stage', 'III', 'Perform a complete musical piece or prepared set for a live audience independently of whether it is sung or instrumental.')
  ] },
  { key: 'technical', name: 'Technical', sample: [
    D('t-program', 'Hello World', 'II', 'Independently write a useful program that accepts input, transforms it and produces correct output; handle invalid input without crashing.'),
    D('t-web', 'Web Weaver', 'III', 'Build and publish a functioning responsive website with meaningful content and an original interactive feature; all core functions work from a keyboard and at mobile and desktop widths.'),
    D('t-app', 'Software Engineer', 'IV', 'Release an original functioning application with persistent data, meaningful user workflows, validation, accessible interface and automated tests.')
  ] },
  { key: 'practical', name: 'Practical', sample: [
    D('r-meal', 'Home Kitchen', 'I', 'Prepare a complete balanced meal from basic ingredients independently, demonstrating safe food preparation and cleanup.'),
    D('r-threecourse', 'Dinner Service', 'III', 'Prepare and serve a three-course meal from scratch.'),
    D('r-cuisine', 'Around the Table', 'IV', 'Prepare five substantial traditional dishes from five distinct culinary traditions, applying their characteristic techniques.')
  ] },
  { key: 'communication', name: 'Communication', sample: [
    D('k-a2', 'Open a Door', 'I', 'Demonstrate CEFR A2 proficiency in one additional language across reception, production and interaction.'),
    D('k-b1', 'Find Your Words', 'II', 'Demonstrate CEFR B1 proficiency in one additional language across reception, production and interaction.'),
    D('k-b2', 'New Tongue', 'III', 'Demonstrate B2 proficiency in one language additional to your primary language, across appropriate receptive and productive skills.')
  ] }
];
const ALL = new Map([...DOMAINS.flatMap(d => d.sample), FINAL, ...CONVERGENCE].map(a => [a.id, a]));
const EARNED = new Set(['p-run1', 'p-run5', 'p-push10']);
const svgNS = 'http://www.w3.org/2000/svg';
const project = (ctx, path) => ctx.project(PATH + path);
const domainNode = (d, x, y) => ({ id: '@' + d.key, domain: d.key, title: d.name, root: true, x, y });
const point = (entry, x, y) => ({ ...entry, x, y });
const get = id => ALL.get(id);

function family(key) {
  const d = DOMAINS.find(d => d.key === key);
  if (!d) throw new Error('Unknown preview domain');
  if (key === 'physical') {
    // All coordinates are independent of tier. Branches communicate discovery, not locked ordering.
    const positions = [
      ['p-run1', 170, 112], ['p-run5', 278, 112], ['p-run10', 394, 62],
      ['p-marathon', 510, 62], ['p-marathon3', 626, 62],
      ['p-sub30', 394, 168], ['p-sub20', 510, 168], ['p-sub17', 626, 168],
      ['p-push10', 170, 258], ['p-push50', 278, 258],
      ['p-swim100', 170, 348], ['p-swim1', 278, 348],
      ['p-cycle50', 170, 438], ['p-cycle100', 278, 438]
    ];
    const nodes = [domainNode(d, 56, 254), ...positions.map(([id,x,y]) => point(get(id),x,y))];
    const wires = [
      'M56 254 H112 V112 H170 M112 254 V438 H170 M112 258 H170 M112 348 H170',
      'M170 112 H278 H336 V62 H394 M336 112 V168 H394',
      'M394 62 H510 H626 M394 168 H510 H626',
      'M170 258 H278 M170 348 H278 M170 438 H278'
    ];
    return { width: 720, height: 505, nodes, wires, focus: [56, 254] };
  }
  const [a,b,c] = d.sample;
  const branch = ['intellectual','creative','technical','practical'].includes(key);
  const nodes = [domainNode(d, 64, 174), point(a, 188, branch ? 105 : 174),
    point(b, 310, branch ? 245 : 174), point(c, 442, 174)];
  const wires = branch ?
    ['M64 174 H124 V105 H188 M124 174 V245 H310 M188 105 H374 V174 H442 M310 245 H374 V174'] :
    ['M64 174 H188 H310 H442'];
  return { width: 520, height: 348, nodes, wires, focus: [64, 174] };
}

function overview() {
  // A connected circular silhouette, all upright, with rectilinear local routing.
  const layout = [
    { key:'physical', root:[786,450], points:[[899,450],[1009,383],[1009,517]],
      rootWire:'M550 450 H786', paths:['M786 450 H899 H950 V383 H1009 M950 450 V517 H1009'] },
    { key:'mental', root:[770,236], points:[[848,136],[978,136],[978,59]],
      rootWire:'M550 450 H661 V236 H770', paths:['M770 236 H808 V136 H848 H978 V59'] },
    { key:'intellectual', root:[535,226], points:[[535,119],[443,48],[621,48]],
      rootWire:'M550 450 V226 H535', paths:['M535 226 V119 V82 H443 V48 M535 82 H621 V48'] },
    { key:'creative', root:[315,223], points:[[204,137],[87,65],[87,195]],
      rootWire:'M550 450 H438 V223 H315', paths:['M315 223 H258 V137 H204 H146 V65 H87 M146 137 V195 H87'] },
    { key:'technical', root:[293,443], points:[[173,443],[64,378],[64,509]],
      rootWire:'M550 450 H293 V443', paths:['M293 443 H173 H118 V378 H64 M118 443 V509 H64'] },
    { key:'practical', root:[309,661], points:[[204,740],[86,680],[86,825]],
      rootWire:'M550 450 H438 V661 H309', paths:['M309 661 H257 V740 H204 H145 V680 H86 M145 740 V825 H86'] },
    { key:'communication', root:[773,663], points:[[884,746],[1011,684],[1011,825]],
      rootWire:'M550 450 H661 V663 H773', paths:['M773 663 H829 V746 H884 H949 V684 H1011 M949 746 V825 H1011'] }
  ];
  const nodes = [point(FINAL,550,450), point(CONVERGENCE[0],485,536), point(CONVERGENCE[1],615,536)];
  const wires = ['M550 450 V500 H485 V536 M550 500 H615 V536'];
  for (const l of layout) {
    const d = DOMAINS.find(d => d.key === l.key);
    nodes.push(domainNode(d,...l.root));
    // For the seven-domain view use three representative sample accomplishments.
    const selected = l.key === 'physical' ? [get('p-run5'),get('p-sub20'),get('p-marathon')] : d.sample;
    selected.forEach((s,i) => nodes.push(point(s,...l.points[i])));
    wires.push(l.rootWire,...l.paths);
  }
  return { width:1100,height:886,nodes,wires,focus:[550,450] };
}

const elt = (tag, cls, text) => {
  const node=document.createElement(tag); if (cls) node.className=cls;
  if (text != null) node.textContent=text; return node;
};
const button = (text, cls='df-button') => {
  const b=elt('button',cls,text); b.type='button'; return b;
};
const img = (url,cls='') => {
  const el=elt('img',cls); el.src=url; el.alt=''; el.draggable=false; return el;
};

function frameAsset(ctx,n) {
  const earned=EARNED.has(n.id);
  return project(ctx,'frames/'+(n.tier==='L'?'challenge':'standard')+(earned?'-earned':'')+'.png');
}
function spriteAsset(ctx,n) {
  return project(ctx,n.root ? 'domain-icons/'+n.domain+'.png' : 'sprites/'+n.id+'.png');
}

function drawNativeWindow(canvas, texture, width, height) {
  // Original Java 1.20.4 window.png's 252 x 140 visible region.
  // Keep the 8px edges and 18px title slice; only stretch the middle.
  if (!texture.complete || !texture.naturalWidth || width<35 || height<40) return;
  const ratio = Math.min(2,window.devicePixelRatio || 1);
  canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
  const g=canvas.getContext('2d');
  if (!g) return;
  g.setTransform(ratio,0,0,ratio,0,0);g.imageSmoothingEnabled=false;
  g.clearRect(0,0,width,height);
  const sx=[0,8,244,252], sy=[0,18,132,140];
  const dx=[0,12,width-12,width],dy=[0,27,height-12,height];
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const dw=dx[i+1]-dx[i],dh=dy[j+1]-dy[j];if(dw<=0||dh<=0)continue;
    g.drawImage(texture,sx[i],sy[j],sx[i+1]-sx[i],sy[j+1]-sy[j],dx[i],dy[j],dw,dh);
  }
}

export function mountAdvancements(container, ctx) {
  const cleanup = new AbortController();
  const on=(el,type,fn,opts={})=>el.addEventListener(type,fn,{...opts,signal:cleanup.signal});
  const announce=msg=>{ live.textContent=msg; if(ctx.announce) ctx.announce(msg); };
  const play=()=>ctx.play?.();
  const section=elt('section','df-adv'); section.setAttribute('aria-label','Advancements design preview');
  container.replaceChildren(section);

  const head=elt('header','df-adv-heading');
  head.append(elt('p','df-adv-caption','Design proof · sample nodes and states · nothing saved'), elt('p','df-adv-instruction','Drag to pan · Scroll or pinch to zoom'));
  const tabs=elt('div','df-adv-tabs');
  tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Achievement domains');
  const tabEntries=[{key:'overview',name:'Overview',icon:'convergence'},...DOMAINS];
  let mode='physical', expanded=false, selected=null;
  const tabButtons = [];
  tabEntries.forEach((d,i)=>{
    const b=button('','df-adv-tab');b.dataset.domain=d.key;
    b.setAttribute('role','tab');b.setAttribute('aria-controls','df-adv-panel');b.setAttribute('aria-selected',String(d.key===mode));
    b.setAttribute('aria-label',d.name); b.title=d.name;
    b.id='df-adv-tab-'+d.key;
    b.append(img(project(ctx,'domain-icons/'+(d.icon||d.key)+'.png'),'df-adv-tab-icon'));
    tabs.append(b);tabButtons.push(b);
    on(b,'click',()=>selectMode(d.key));
    on(b,'keydown',e=>{
      const k=e.key;if(!['ArrowLeft','ArrowRight','Home','End'].includes(k))return;
      e.preventDefault();let next=k==='Home'?0:k==='End'?tabButtons.length-1:(i+(k==='ArrowRight'?1:-1)+tabButtons.length)%tabButtons.length;
      tabButtons[next].focus();selectMode(tabEntries[next].key);
    });
  });
  const frame=elt('div','df-adv-frame'); frame.setAttribute('role','tabpanel');frame.id='df-adv-panel';
  const nativeFrame=elt('canvas','df-adv-native-frame');nativeFrame.setAttribute('aria-hidden','true');
  const title=elt('h3','df-adv-window-title','Advancements – Physical');
  const vp=elt('div','df-adv-viewport');vp.tabIndex=0;
  vp.setAttribute('aria-label','Achievement tree. Drag or use arrow keys to pan; use plus and minus to zoom.');
  vp.style.backgroundImage='url("'+project(ctx,'epic-stone.jpg')+'")';
  const world=elt('div','df-adv-world'); vp.append(world);
  const tooltip=elt('div','df-adv-tooltip');tooltip.hidden=true;tooltip.setAttribute('role','tooltip');
  vp.append(tooltip);
  frame.append(nativeFrame,title,vp);
  const toolbar=elt('div','df-adv-toolbar');
  const zoomGroup=elt('div','df-adv-zoom-controls');
  const fit=button('Fit');fit.dataset.action='fit';
  const minus=button('−');minus.setAttribute('aria-label','Zoom out');minus.dataset.action='zoom-out';
  const zoom=elt('output','df-adv-zoom','100%');zoom.setAttribute('aria-label','Zoom level');
  const plus=button('+');plus.setAttribute('aria-label','Zoom in');plus.dataset.action='zoom-in';
  zoomGroup.append(fit,minus,zoom,plus);
  const expand=button('Compact');expand.dataset.action='expand';expand.setAttribute('aria-pressed','false');
  const search=elt('input','df-adv-search');search.type='search';search.placeholder='Find in this view';search.setAttribute('aria-label','Find achievement in this view');
  const searchGo=button('Find');searchGo.dataset.action='find';
  const lookup=elt('div','df-adv-lookup');lookup.append(search,searchGo);
  toolbar.append(zoomGroup,expand,lookup);

  const detail=elt('aside','df-adv-detail');detail.hidden=true;detail.setAttribute('aria-label','Selected achievement');
  const live=elt('span','df-adv-live');
  if(ctx.announce) live.setAttribute('aria-hidden','true');
  else {live.setAttribute('role','status');live.setAttribute('aria-live','polite');}
  section.append(head,tabs,frame,toolbar,detail,live);

  let graph=family(mode), scale=1, tx=0, ty=0, initialized=false;
  const nodeButtons=new Map();
  const pointers=new Map();let moved=false, suppressClickUntil=0, pinch=null;
  let native=new Image();native.src=ctx.asset('gui/advancements/window.png');
  function renderFrame(){drawNativeWindow(nativeFrame,native,frame.clientWidth,frame.clientHeight);}
  on(native,'load',renderFrame);
  const observer=new ResizeObserver(()=>{
    renderFrame();
    if(vp.clientWidth && vp.clientHeight && !initialized) { defaultView();initialized=true; }
    else if(initialized) apply();
  });
  observer.observe(frame); observer.observe(vp);
  function paintTab(d,i){
    const loc=i===0?'left':i===tabEntries.length-1?'right':'middle';
    tabButtons[i].style.backgroundImage='url("'+ctx.asset('gui/sprites/advancements/tab_above_'+loc+(d.key===mode?'_selected':'')+'.png')+'")';
    tabButtons[i].setAttribute('aria-selected',String(d.key===mode));tabButtons[i].tabIndex=d.key===mode?0:-1;
  }
  function apply(){
    // Keep at least a 36px section of tree within the viewport, allow unrestricted exploration of the rest.
    const W=vp.clientWidth,H=vp.clientHeight;
    if(W&&H) {
      tx=Math.max(36-graph.width*scale,Math.min(W-36,tx));
      ty=Math.max(36-graph.height*scale,Math.min(H-36,ty));
    }
    world.style.transform='translate('+Math.round(tx)+'px,'+Math.round(ty)+'px) scale('+scale+')';
    zoom.textContent=Math.round(scale*100)+'%';
    minus.disabled=scale<=0.32;
    plus.disabled=scale>=2.4;
    tooltip.hidden=true;
  }
  function setZoom(z,x=vp.clientWidth/2,y=vp.clientHeight/2){
    const next=Math.max(.31, Math.min(2.4,z));if(!Number.isFinite(next))return;
    tx=x-(x-tx)*next/scale;ty=y-(y-ty)*next/scale;scale=next;apply();
  }
  function defaultView(){
    const W=vp.clientWidth,H=vp.clientHeight;
    scale=1;
    if(mode==='overview'){
      tx=W/2-graph.focus[0];ty=H/2-graph.focus[1];
    }else{
      tx=graph.width<=W?(W-graph.width)/2:14;
      ty=graph.height<=H?(H-graph.height)/2:Math.min(12,H/2-graph.focus[1]);
    }
    apply();
  }
  function fitView(){
    const W=vp.clientWidth,H=vp.clientHeight;
    scale=Math.max(.31,Math.min(1.7,(W-24)/graph.width,(H-24)/graph.height));
    tx=(W-graph.width*scale)/2;ty=(H-graph.height*scale)/2;apply();announce('Fit to view, '+Math.round(scale*100)+' percent');
  }
  function rootCard(n){
    detail.replaceChildren();
    const hd=elt('div','df-adv-detail-head');
    hd.append(img(spriteAsset(ctx,n),'df-adv-detail-sprite'),elt('h4','',n.title));
    const close=button('Close');close.setAttribute('aria-label','Close achievement details');on(close,'click',closeCard);hd.append(close);
    detail.append(hd,elt('p','df-adv-body','Sample domain root. Open its unified branch to explore the representative achievements.'));
    const open=button('Open '+n.title);on(open,'click',()=>selectMode(n.domain));detail.append(open);detail.hidden=false;
  }
  function closeCard(){
    detail.hidden=true;detail.replaceChildren();selected=null;
    for(const b of nodeButtons.values())b.removeAttribute('aria-pressed');
  }
  function openCard(n){
    play();selected=n;tooltip.hidden=true;
    for(const [id,b] of nodeButtons)b.setAttribute('aria-pressed',String(id===n.id));
    if(n.root){rootCard(n);announce(n.title+' domain selected');return;}
    detail.replaceChildren();
    const hd=elt('div','df-adv-detail-head');
    const icon=elt('span','df-adv-detail-frame');
    icon.append(img(frameAsset(ctx,n),'df-adv-frame-img'),img(spriteAsset(ctx,n),'df-adv-item-img'));
    const titles=elt('div','df-adv-detail-titles');
    titles.append(elt('h4',EARNED.has(n.id)?'df-adv-earned-title':'',n.title),
      elt('p','df-adv-detail-state',n.derived?'Derived final title · not claimable':EARNED.has(n.id)?'Sample earned':'Sample unfinished'));
    const close=button('Close');close.setAttribute('aria-label','Close achievement details');on(close,'click',closeCard);
    hd.append(icon,titles,close);
    detail.append(hd,elt('p','df-adv-body',n.requirement));
    detail.append(elt('p','df-adv-detail-note','Difficulty: '+(n.tier==='L'?'Legendary':n.tier)+' · Canonical requirement · Preview only'));
    if(!n.derived){
      const guide=button('View guide layout');guide.dataset.action='guide';
      const box=elt('div','df-adv-guide'); box.hidden=true;
      box.append(elt('h5','','Handbook · Guide layout'),elt('p','df-adv-body','Target: '+n.requirement),
        elt('p','df-adv-detail-note','This is the visual guide connection only. Learning pathways, evidence and completion verification are implemented in later approved stages.'));
      guide.setAttribute('aria-expanded','false');
      on(guide,'click',()=>{play();box.hidden=!box.hidden;guide.setAttribute('aria-expanded',String(!box.hidden));guide.textContent=box.hidden?'View guide layout':'Hide guide layout';});
      detail.append(guide,box);
    }
    detail.hidden=false;announce(n.title+' details opened');
  }

  function showTooltip(n,b){
    if(expanded||moved||selected===n) return;
    tooltip.replaceChildren();
    tooltip.append(img(spriteAsset(ctx,n),'df-adv-tip-icon'));
    const text=elt('div','df-adv-tip-text');
    text.append(elt('strong',EARNED.has(n.id)?'df-adv-earned-title':'',n.title));
    if (!n.root && !n.derived) text.append(elt('span','df-adv-tip-requirement',n.requirement));
    text.append(elt('span','df-adv-tip-sub',n.root?'Open domain':n.derived?'Derived title · visual sample':EARNED.has(n.id)?'Sample earned':'Sample unfinished'));
    tooltip.append(text);tooltip.hidden=false;
    const rect=b.getBoundingClientRect(),area=vp.getBoundingClientRect();
    const w=tooltip.offsetWidth,h=tooltip.offsetHeight;
    tooltip.style.left=Math.max(4,Math.min(vp.clientWidth-w-4,rect.right-area.left+6))+'px';
    tooltip.style.top=Math.max(4,Math.min(vp.clientHeight-h-4,rect.top-area.top-6))+'px';
  }
  function ensureVisible(n){
    const x=tx+n.x*scale,y=ty+n.y*scale,W=vp.clientWidth,H=vp.clientHeight;
    if(x<34||x>W-34||y<34||y>H-34){tx=W/2-n.x*scale;ty=H/2-n.y*scale;apply();}
  }
  function focusNode(query){
    const q=query.trim().toLowerCase();if(!q){announce('Enter an achievement name or ID');return;}
    const n=graph.nodes.find(n=>n.title.toLowerCase().includes(q)||n.id.toLowerCase().includes(q));
    if(!n){announce('No matching sample achievement in this view');return;}
    const b=nodeButtons.get(n.id);ensureVisible(n);b.focus({preventScroll:true});openCard(n);
  }
  function renderGraph(){
    nodeButtons.clear();world.replaceChildren();world.style.width=graph.width+'px';world.style.height=graph.height+'px';
    world.classList.toggle('df-adv-expanded',expanded);
    const wires=document.createElementNS(svgNS,'svg');wires.setAttribute('class','df-adv-wires');wires.setAttribute('viewBox','0 0 '+graph.width+' '+graph.height);wires.setAttribute('aria-hidden','true');
    // Draw the complete black outline layer first; then white interiors. Crossing/shared
    // junctions remain continuous rather than having dark caps over earlier white lines.
    for(const cls of ['outline','interior'])for(const d of graph.wires){
      const p=document.createElementNS(svgNS,'path');p.setAttribute('d',d);p.setAttribute('class','df-adv-wire '+cls);wires.append(p);
    }
    world.append(wires);
    for(const n of graph.nodes){
      const b=button('','df-adv-node');b.dataset.node=n.id;
      b.classList.toggle('df-adv-root',!!n.root);b.classList.toggle('df-adv-final',!!n.derived);
      b.style.left=n.x+'px';b.style.top=n.y+'px';
      b.setAttribute('aria-label',n.title+(n.root?', domain':n.derived?', derived final title':EARNED.has(n.id)?', sample earned':', sample unfinished'));
      b.setAttribute('aria-pressed','false');
      const wrap=elt('span','df-adv-node-frame');wrap.append(img(frameAsset(ctx,n),'df-adv-frame-img'),img(spriteAsset(ctx,n),'df-adv-item-img'));b.append(wrap);
      const label=elt('span','df-adv-node-label',n.title);b.append(label);
      world.append(b);nodeButtons.set(n.id,b);
      on(b,'click',e=>{if(performance.now()<suppressClickUntil){e.preventDefault();return;} if(n.root&&mode==='overview'){selectMode(n.domain);return;} openCard(n);});
      on(b,'mouseenter',()=>showTooltip(n,b));on(b,'mouseleave',()=>{tooltip.hidden=true;});
      on(b,'focus',()=>{if(b.matches(':focus-visible')){ensureVisible(n);showTooltip(n,b);}});
      on(b,'blur',()=>{tooltip.hidden=true;});
    }
  }
  function selectMode(next,withSound=true){
    if(!tabEntries.some(d=>d.key===next))return;
    if(withSound)play();mode=next;closeCard();search.value='';
    graph=mode==='overview'?overview():family(mode);
    const name=tabEntries.find(d=>d.key===mode).name;
    title.textContent='Advancements – '+name+(mode==='overview'?' (sample)':'');
    tabEntries.forEach(paintTab);
    frame.setAttribute('aria-labelledby','df-adv-tab-'+mode);
    renderGraph();defaultView();announce(name+' sample tree opened');
  }

  on(fit,'click',()=>{play();fitView();});
  on(minus,'click',()=>{play();setZoom(scale/1.2);});
  on(plus,'click',()=>{play();setZoom(scale*1.2);});
  on(expand,'click',()=>{
    play();expanded=!expanded;expand.textContent=expanded?'Expanded':'Compact';expand.setAttribute('aria-pressed',String(expanded));
    world.classList.toggle('df-adv-expanded',expanded);tooltip.hidden=true;announce(expanded?'Expanded node labels':'Compact node labels');
  });
  on(searchGo,'click',()=>focusNode(search.value));on(search,'keydown',e=>{if(e.key==='Enter'){e.preventDefault();focusNode(search.value);}});
  on(vp,'wheel',e=>{
    e.preventDefault();const r=vp.getBoundingClientRect();setZoom(scale*Math.exp(-e.deltaY*.0017),e.clientX-r.left,e.clientY-r.top);
  },{passive:false});
  on(vp,'keydown',e=>{
    if(e.target!==vp) return;
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home'].includes(e.key))e.preventDefault();
    switch(e.key){case'ArrowLeft':tx+=52;break;case'ArrowRight':tx-=52;break;case'ArrowUp':ty+=52;break;case'ArrowDown':ty-=52;break;
      case'+':case'=':setZoom(scale*1.2);return;case'-':setZoom(scale/1.2);return;case'Home':fitView();return;default:return;}
    apply();
  });
  function local(e){const r=vp.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};}
  function pinchStart(){
    if(pointers.size!==2)return;const [a,b]=[...pointers.values()];
    const mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
    pinch={dist:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),base:scale,wx:(mid.x-tx)/scale,wy:(mid.y-ty)/scale};
    moved=true;vp.classList.add('df-adv-dragging');
    for(const id of pointers.keys())try{vp.setPointerCapture(id);}catch{}
  }
  on(vp,'pointerdown',e=>{
    if(e.button!==0&&e.pointerType!=='touch')return;
    if(!pointers.size){moved=false;pinch=null;}
    const p=local(e);pointers.set(e.pointerId,{...p,startX:p.x,startY:p.y});
    if(pointers.size===2)pinchStart();
  });
  on(vp,'pointermove',e=>{
    const old=pointers.get(e.pointerId);if(!old)return;
    const p=local(e);const dx=p.x-old.x,dy=p.y-old.y;
    pointers.set(e.pointerId,{...old,...p});
    if(pointers.size===2&&pinch){
      const [a,b]=[...pointers.values()];const mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
      scale=Math.max(.31,Math.min(2.4,pinch.base*Math.hypot(a.x-b.x,a.y-b.y)/pinch.dist));
      tx=mid.x-pinch.wx*scale;ty=mid.y-pinch.wy*scale;apply();e.preventDefault();return;
    }
    if(!moved&&Math.hypot(p.x-old.startX,p.y-old.startY)>5){
      moved=true;vp.classList.add('df-adv-dragging');try{vp.setPointerCapture(e.pointerId);}catch{}
    }
    if(moved&&pointers.size===1){tx+=dx;ty+=dy;apply();e.preventDefault();}
  });
  function finish(e){
    if(!pointers.has(e.pointerId))return;
    pointers.delete(e.pointerId);
    if(pointers.size<2)pinch=null;
    if(pointers.size===0){
      if(moved)suppressClickUntil=performance.now()+220;
      moved=false;vp.classList.remove('df-adv-dragging');
    }
  }
  on(vp,'pointerup',finish);on(vp,'pointercancel',finish);on(vp,'lostpointercapture',finish);
  // Release tracking for a mouse lifted outside the viewport before drag/capture starts.
  on(window,'pointerup',finish);
  selectMode('physical',false);renderFrame();
  return ()=>{cleanup.abort();observer.disconnect();native.src='';};
}
