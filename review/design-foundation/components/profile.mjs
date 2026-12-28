/*
 * Stage 1 visual/interaction fixture only.
 * Deliberately isolated from profile.js, social.js, Supabase and persisted member data.
 * Synthetic identity, counts, record examples and original CSS cosmetics only.
 */
const BASE = 'review/design-foundation/project-assets/';
const DOMAINS = [
  {name:'Physical', key:'physical', earned:3, total:12},
  {name:'Mental', key:'mental', earned:2, total:14},
  {name:'Intellectual', key:'intellectual', earned:4, total:16},
  {name:'Creative', key:'creative', earned:1, total:10},
  {name:'Technical', key:'technical', earned:1, total:12},
  {name:'Practical', key:'practical', earned:1, total:10},
  {name:'Communication', key:'communication', earned:2, total:10}
];
const TROPHIES = [
  {id:'p-run5', name:'Finish Line', domain:'Physical', note:'Measured run example'},
  {id:'i-flags', name:'Flying Colours', domain:'Intellectual', note:'Flag recall example'},
  {id:'c-piano', name:'First Note', domain:'Creative', note:'Performance example'}
];
const RECORDS = [
  {icon:'p-run5', name:'Running', value:'No record set'},
  {icon:'i-flags', name:'Geography', value:'No record set'},
  {icon:'m-pi100', name:'Memory', value:'No record set'}
];
const DECORATIONS = [
  {key:'none', name:'None', group:'Plain'},
  {key:'silver', name:'Silver bevel', group:'Minerals'},
  {key:'north', name:'North Star', group:'Adventure'},
  {key:'laurel', name:'Pixel laurels', group:'Adventure'}
];
const REGIONS = [
  {key:'international', label:'🌐 International'},
  {key:'IE', label:'🇮🇪 Ireland'},
  {key:'PH', label:'🇵🇭 Philippines'},
  {key:'US', label:'🇺🇸 United States'},
  {key:'GB', label:'🇬🇧 United Kingdom'}
];
const DEFAULTS = {
  name:'wanderer', region:'international', title:'Curious Adventurer',
  status:'Learning something new.', decoration:'north',
  bio:'# The pursuit of everything.\nCuriosity, discipline and the adventure of learning.\n**Explore**  ![Compass](item:compass)   **Learn**  ![Book](item:book)   **Retain**  ![Clock](item:clock)'
};
const SVG = 'http://www.w3.org/2000/svg';
function el(tag, cls, txt) {
  const node=document.createElement(tag); if(cls) node.className=cls;
  if(txt!==undefined) node.textContent=txt;
  return node;
}
function svg(tag, attrs={}) {
  const node=document.createElementNS(SVG,tag);
  Object.entries(attrs).forEach(([k,v])=>node.setAttribute(k,String(v)));
  return node;
}
function add(parent,...nodes) { parent.append(...nodes); return parent; }
function heading(label, action) {
  const row=el('div','dfp-section-head'), h=el('h3','',label);
  row.append(h); if(action)row.append(action); return row;
}
function image(src, alt='', cls='dfp-icon') {
  const i=el('img',cls); i.src=src; i.alt=alt;
  i.decoding='async'; i.loading='lazy'; i.draggable=false;
  return i;
}
function pct(d) { return d.earned/d.total*100; }
function percent(d) {return pct(d).toFixed(1)+'%';}
function regionLabel(value) {return REGIONS.find(r=>r.key===value)?.label||REGIONS[0].label;}

export function mountProfile(container, ctx={}) {
  const root=el('section','df-profile'); root.setAttribute('aria-label','Profile design proof');
  const sound=()=>ctx.play?.();
  const announce=msg=>{ctx.announce?.(msg);live.textContent=msg;};
  const project=p=>ctx.project?ctx.project(p):'../../../'+p;
  const asset=p=>ctx.asset?ctx.asset(p):'./generated-assets/minecraft/'+p;
  const domainIcon=key=>image(project(BASE+'domain-icons/'+key+'.png'));
  const sprite=id=>image(project(BASE+'sprites/'+id+'.png'));
  const live=el('p','dfp-sr'); live.setAttribute('role','status');
  const state={...DEFAULTS, tab:'Overview', publicView:false, bioExpanded:false, domain:'physical', featured:['p-run5','i-flags','c-piano'], trophy:'p-run5'};
  let view, focusAfterModal;
  const interactive=(txt,fn,cls='df-button')=>{
    const b=el('button',cls,txt); b.type='button';
    b.addEventListener('click',()=>{sound();fn(b);}); return b;
  };
  const makePanel=(label,action)=> {
    const panel=el('section','dfp-panel'); panel.append(heading(label,action)); return panel;
  };

  function avatar(key,size='normal') {
    const a=el('div','dfp-avatar dfp-avatar-'+size+' dfp-deco-'+key);
    a.setAttribute('aria-label','Original pixel avatar; '+(DECORATIONS.find(d=>d.key===key)?.name||'No')+' decoration');
    a.setAttribute('role','img');
    // Original intentionally neutral pixel face; no supplied personal art.
    const art=svg('svg',{viewBox:'0 0 32 32','aria-hidden':'true','shape-rendering':'crispEdges'});
    const rect=(x,y,w,h,fill)=>svg('rect',{x,y,width:w,height:h,fill});
    add(art,rect(0,0,32,32,'#393c42'),rect(0,23,32,9,'#292d31'),
      rect(6,5,20,20,'#25272a'),rect(9,8,14,14,'#85858a'),
      rect(10,9,12,4,'#a8a8aa'),rect(10,14,12,9,'#c7c7c3'),
      rect(11,14,3,3,'#222428'),rect(18,14,3,3,'#222428'),
      rect(14,19,4,1,'#85858a'),rect(5,25,22,4,'#676b72'));
    a.append(art);
    const deco=el('span','dfp-avatar-decoration');deco.setAttribute('aria-hidden','true');
    if(key==='north')deco.textContent='✦';
    if(key==='laurel')deco.textContent='❮ ❯';
    a.append(deco);
    return a;
  }

  const allowedItems={
    compass:()=>asset('item/compass_16.png'),
    book:()=>asset('item/enchanted_book.png'),
    clock:()=>asset('item/clock_16.png')
  };
  function appendInline(parent,text,interactiveLinks=true) {
    // All strings become text nodes. No HTML parser, external links, URLs, image data or network requests.
    const pattern=/!?\[[^\]\n]{0,80}\]\([^\n)]{1,160}\)|\*\*[^*\n]{1,240}\*\*|__[^_\n]{1,240}__|~~[^~\n]{1,240}~~|\|\|[^|\n]{1,240}\|\||\*[^*\n]{1,240}\*/g;
    let pos=0;
    for(const m of text.matchAll(pattern)) {
      parent.append(document.createTextNode(text.slice(pos,m.index)));const token=m[0];pos=m.index+token.length;
      const link=/^(!?)\[([^\]]*)\]\(([^)]+)\)$/.exec(token);
      if(link) {
        const [,isImage,label,dest]=link;
        if(isImage&&/^item:(compass|book|clock)$/.test(dest)) {
          parent.append(image(allowedItems[dest.slice(5)](),label,'dfp-bio-item'));
        } else if(!isImage&&/^#(library|achievements)$/.test(dest)) {
          if(interactiveLinks&&ctx.navigate)parent.append(interactive(label||'Open gallery',()=>ctx.navigate(dest==='#achievements'?'advancements':'library'),'dfp-inline-link'));
          else parent.append(el('span','dfp-muted',label));
        } else parent.append(document.createTextNode(token)); // reject untrusted external destinations
        continue;
      }
      const delim=token.startsWith('**')?'**':token.startsWith('__')?'__':token.startsWith('~~')?'~~':token.startsWith('||')?'||':'*';
      const inner=token.slice(delim.length,-delim.length);
      if(delim==='||'&&!interactiveLinks){parent.append(el('span','dfp-muted','[Spoiler]'));}
      else if(delim==='||') {
        const b=interactive('Reveal spoiler',()=>{
          const revealing=b.getAttribute('aria-expanded')!=='true';
          b.setAttribute('aria-expanded',String(revealing)); b.textContent=revealing?inner:'Reveal spoiler';
        },'dfp-spoiler');
        b.setAttribute('aria-expanded','false'); parent.append(b);
      } else parent.append(el({'**':'strong','__':'u','~~':'s','*':'em'}[delim],'',inner));
    }
    parent.append(document.createTextNode(text.slice(pos)));
  }
  function formatted(markdown,interactiveLinks=true) {
    const body=el('div','dfp-formatted');
    for(const line of String(markdown).slice(0,4000).split(/\r?\n/)){
      if(line==='---'){body.append(el('hr'));continue;}
      const tag=line.startsWith('# ')?'h4':line.startsWith('> ')?'blockquote':'p';
      const n=el(tag,line.startsWith(':: ')?'dfp-center':'');
      const text=line.replace(/^(# |> |:: )/,'');
      appendInline(n,text||'\u00a0',interactiveLinks);body.append(n);
    }
    return body;
  }
  function header() {
    const head=el('div','dfp-head');
    const card=el('div','dfp-namecard');
    card.append(image(project('profile-night.svg'),'Original pixel night-landscape namecard','dfp-banner'));
    const controls=el('div','dfp-head-actions');
    const publicB=interactive(state.publicView?'Owner preview':'Preview public',()=>{
      state.publicView=!state.publicView;render();root.querySelector('.dfp-head-actions button')?.focus();announce(state.publicView?'Public preview. Private details are hidden.':'Owner preview. Private activity fixture visible.');
    });
    controls.append(publicB);
    if(!state.publicView)controls.append(interactive('Edit Profile',()=>editProfile()));
    card.append(controls); head.append(card);
    const ident=el('div','dfp-identity');
    const identityLeft=el('div','dfp-identity-left');
    const portrait=avatar(state.decoration);
    const status=el('p','dfp-status',state.status||'No status set');
    status.setAttribute('aria-label','Personal status: '+(state.status||'No status set'));status.title=state.status||'No status set';
    identityLeft.append(portrait,status);
    const user=el('div','dfp-user');
    add(user,el('h2','',state.name),el('p','dfp-region',regionLabel(state.region)),
      el('p','dfp-id','Player ID · DEMO-000000'),el('span','dfp-title',state.title||'No title equipped'));
    identityLeft.append(user);ident.append(identityLeft);
    const stats=el('div','dfp-header-stats');
    for(const [label,value,extra] of [['Global Ranking','Unavailable','dfp-rank'],['Current streak','6 days','dfp-streak']]) {
      const stat=el('div','dfp-head-stat');stat.append(el('strong',extra,value),el('span','',label));stats.append(stat);
    }
    ident.append(stats);head.append(ident);return head;
  }
  function overall() {
    const earned=DOMAINS.reduce((sum,d)=>sum+d.earned,0),total=DOMAINS.reduce((sum,d)=>sum+d.total,0), p=earned/total*100;
    const block=el('section','dfp-overall');
    const row=el('div','dfp-overall-title');add(row,el('h3','','Ultimate Completion'),el('strong','dfp-overall-percent',p.toFixed(2)+'%'));
    block.append(row,el('p','dfp-muted',earned+' / '+total+' illustrative achievements'));
    const bar=el('div','dfp-segments');bar.setAttribute('role','progressbar');bar.setAttribute('aria-label','Illustrative overall completion');bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax',String(total));bar.setAttribute('aria-valuenow',String(earned));
    for(let i=0;i<36;i++){const slice=el('span');const fraction=Math.max(0,Math.min(1,p/100*36-i));if(fraction>0){const fill=el('i');fill.style.width=(fraction*100)+'%';slice.append(fill);}bar.append(slice);}
    block.append(bar);return block;
  }
  function tabs() {
    const bar=el('div','dfp-tabs');bar.setAttribute('role','tablist');bar.setAttribute('aria-label','Profile sections');
    const list=['Overview','Hall of Fame','Statistics','History','Posts'];
    list.forEach((name,index)=>{
      const b=interactive('',()=>setTab(name));
      if(name==='Statistics'){b.append(el('span','dfp-tab-long',name),el('span','dfp-tab-short','Stats'));b.setAttribute('aria-label',name);}
      else b.textContent=name;
      b.dataset.profileTab=name;b.id='dfp-tab-'+index;b.setAttribute('role','tab');
      b.setAttribute('aria-controls','dfp-tab-content');b.setAttribute('aria-selected',String(name===state.tab));b.tabIndex=name===state.tab?0:-1;
      b.addEventListener('keydown',e=>{
        let next;
        if(e.key==='ArrowRight')next=(index+1)%list.length;
        else if(e.key==='ArrowLeft')next=(index+list.length-1)%list.length;
        else if(e.key==='Home')next=0;
        else if(e.key==='End')next=list.length-1;
        if(next!==undefined){e.preventDefault();setTab(list[next],true);}
      });
      bar.append(b);
    });return bar;
  }
  function setTab(name,focus=false) {
    state.tab=name;
    root.querySelectorAll('[data-profile-tab]').forEach(b=>{const sel=b.dataset.profileTab===name;b.setAttribute('aria-selected',String(sel));b.tabIndex=sel?0:-1;if(sel&&focus)b.focus();});
    renderBody();announce(name+' selected');
  }
  function bioPanel() {
    const tools=el('div','dfp-inline-actions');
    const b=interactive(state.bioExpanded?'Collapse':'Expand bio',()=>{
      state.bioExpanded=!state.bioExpanded;paintBio();
      b.setAttribute('aria-expanded',String(state.bioExpanded));b.textContent=state.bioExpanded?'Collapse':'Expand bio';
    });b.setAttribute('aria-controls','dfp-bio-content');b.setAttribute('aria-expanded',String(state.bioExpanded));
    tools.append(b); if(!state.publicView)tools.append(interactive('Edit',editProfile));
    const panel=makePanel('About me',tools);
    const content=el('div','dfp-bio-content'+(state.bioExpanded?' dfp-bio-expanded':''));
    content.id='dfp-bio-content';
    function paintBio(){
      const text=state.bio||'No biography added.';
      let summary=text;
      if(!state.bioExpanded){summary=text.split(/\r?\n/).slice(0,3).join('\n').slice(0,260);if(summary!==text)summary+='…';}
      content.classList.toggle('dfp-bio-expanded',state.bioExpanded);
      content.replaceChildren(formatted(summary,state.bioExpanded));
      content.tabIndex=state.bioExpanded?0:-1;
      content.setAttribute('aria-label',state.bioExpanded?'Full biography (scrollable if long)':'Biography preview');
    }
    paintBio();
    panel.append(content);
    return panel;
  }
  function trophyFrame(t, cls='') {
    const frame=el('span','dfp-trophy-frame '+cls);
    frame.append(image(project(BASE+'frames/standard-earned.png'),'','dfp-frame-bg'),sprite(t.id));return frame;
  }
  function trophyShowcase() {
    const actions=el('div','dfp-inline-actions');
    if(!state.publicView) actions.append(interactive('Choose',()=>setTab('Hall of Fame')));
    actions.append(interactive('Hall of Fame',()=>setTab('Hall of Fame')));
    const panel=makePanel('Trophy showcase',actions);
    const row=el('div','dfp-showcase');
    for(let k=0;k<3;k++){
      const t=TROPHIES.find(t=>t.id===state.featured[k]);
      if(!t){row.append(el('div','dfp-trophy-slot dfp-trophy-empty','Empty slot'));continue;}
      const b=interactive('',()=>{state.trophy=t.id;setTab('Hall of Fame');},'dfp-trophy-slot');
      b.setAttribute('aria-label','Open illustrative trophy '+t.name);
      add(b,trophyFrame(t),el('span','dfp-trophy-label',t.name));row.append(b);
    }
    panel.append(row,el('p','dfp-caption','Illustrative trophies; only real earned accomplishments belong here in production.'));
    return panel;
  }
  function domainRows() {
    const rowList=el('div','dfp-domain-list');
    for(const d of DOMAINS){
      const b=interactive('',()=>chooseDomain(d.key),'dfp-domain-row');b.dataset.domain=d.key;b.setAttribute('aria-pressed',String(state.domain===d.key));
      b.setAttribute('aria-label',d.name+', '+d.earned+' of '+d.total+', '+percent(d));
      const bar=el('span','dfp-domain-track');const fill=el('i');fill.style.width=pct(d)+'%';bar.append(fill);
      add(b,domainIcon(d.key),el('span','dfp-domain-name',d.name),el('span','dfp-domain-count',d.earned+' / '+d.total),bar,el('span','dfp-arrow','›'));rowList.append(b);
    }return rowList;
  }
  function domainListPanel(mobile) {
    const panel=mobile?el('details','dfp-panel dfp-mobile-breakdown'):makePanel('Achievements by domain',el('small','dfp-muted','Select to explore'));
    if(mobile){panel.append(el('summary','','Domain breakdown'));}
    panel.append(domainRows());return panel;
  }
  function radar() {
    const chart=svg('svg',{viewBox:'0 0 380 280',role:'group','aria-label':'Seven-domain mastery radar. Select a domain sector or label.'});
    chart.classList.add('dfp-radar');const cx=190,cy=138,r=82,angles=DOMAINS.map((_,i)=>-Math.PI/2+i*Math.PI*2/7);
    const coord=(a,r)=>[cx+r*Math.cos(a),cy+r*Math.sin(a)];
    const polygon=(ps)=>ps.map(p=>p.join(',')).join(' ');
    for(let n=1;n<=5;n++)chart.append(svg('polygon',{points:polygon(angles.map(a=>coord(a,r*n/5))),class:'dfp-radar-ring'}));
    for(const a of angles){const [x,y]=coord(a,r);chart.append(svg('line',{x1:cx,y1:cy,x2:x,y2:y,class:'dfp-radar-axis'}));}
    chart.append(svg('polygon',{points:polygon(angles.map((a,i)=>coord(a,r*pct(DOMAINS[i])/100))),class:'dfp-radar-progress'}));
    DOMAINS.forEach((d,i)=>{
      const a=angles[i]; const g=svg('g',{class:'dfp-radar-target',tabindex:'0',role:'button','aria-label':d.name+' '+percent(d),'aria-pressed':String(d.key===state.domain),'data-domain':d.key});
      // Whole wedge + label serves as touch target; actual polygon is visible only when selected.
      const wedge=svg('polygon',{points:polygon([[cx,cy],coord(a-Math.PI/7,r+22),coord(a,r+42),coord(a+Math.PI/7,r+22)]),class:'dfp-radar-sector'});
      g.append(wedge);
      const [x,y]=coord(a,r+35),inside=coord(a,r*.60);
      const highlight=svg('rect',{x:x-35,y:y-18,width:70,height:32,rx:0,class:'dfp-radar-hit'});g.append(highlight);
      const label=svg('text',{x,y,'text-anchor':'middle',class:'dfp-radar-label'});label.textContent=d.name;g.append(label);
      const value=svg('text',{x:inside[0],y:inside[1]+4,'text-anchor':'middle',class:'dfp-radar-value'});value.textContent=percent(d);g.append(value);
      const point=coord(a,r*pct(d)/100);g.append(svg('rect',{x:point[0]-2,y:point[1]-2,width:4,height:4,class:'dfp-radar-dot'}));
      g.addEventListener('click',()=>{sound();chooseDomain(d.key);});
      g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();sound();chooseDomain(d.key);}});
      chart.append(g);
    });return chart;
  }
  function domainSummary() {
    const panel=makePanel('Domain mastery',el('small','dfp-muted','Tap a domain'));
    const wrap=el('div','dfp-radar-wrap');wrap.append(radar());
    const detail=el('div','dfp-domain-detail');
    detail.append(el('p','dfp-domain-selected'),interactive('Explore achievement gallery',()=>{
      if(ctx.navigate)ctx.navigate('advancements');else announce('Achievement gallery is not available in this fixture.');
    }));
    wrap.append(detail);panel.append(wrap);return panel;
  }
  function chooseDomain(key) {
    if(!DOMAINS.some(d=>d.key===key))return;
    state.domain=key;
    // Do not rerender on selection; focus and scroll are retained.
    root.querySelectorAll('[data-domain]').forEach(n=>n.setAttribute('aria-pressed',String(n.getAttribute('data-domain')===key)));
    const d=DOMAINS.find(d=>d.key===key),details=root.querySelectorAll('.dfp-domain-selected');
    details.forEach(n=>{n.replaceChildren(domainIcon(d.key),el('strong','',d.name),el('span','',d.earned+' / '+d.total+' · '+percent(d)));});
    announce(d.name+' selected. '+d.earned+' of '+d.total+' illustrative achievements.');
  }
  function heatmap() {
    const panel=makePanel('Dailies / Past year',el('small','dfp-private-label','Private · owner preview'));panel.classList.add('dfp-heat-panel');
    const scroll=el('div','dfp-heat-scroll');scroll.tabIndex=0;
    scroll.setAttribute('aria-label','Scroll horizontally to view all 52 illustrative weeks');
    const grid=el('div','dfp-heat-grid');grid.setAttribute('role','img');
    grid.setAttribute('aria-label','Illustrative past-year activity heatmap. No actual dates or activity stored.');
    grid.setAttribute('aria-hidden','false');
    for(let w=0;w<52;w++)for(let d=0;d<7;d++){
      const level=(w===51&&d<6)?4:((w*17+d*13)%43===0?2:((w*7+d)%19===0?1:0));
      const cell=el('span','dfp-heat-cell dfp-heat-level-'+level);cell.setAttribute('aria-hidden','true');grid.append(cell);
    }
    scroll.append(grid);panel.append(scroll,el('p','dfp-caption','Illustrative activity only · no private dates or routines loaded. Current streak appears in the header.'));
    requestAnimationFrame(()=>{if(scroll.isConnected)scroll.scrollLeft=scroll.scrollWidth-scroll.clientWidth;});
    return panel;
  }
  function records() {
    const panel=makePanel('Personal records',el('small','dfp-muted','Showcase'));panel.classList.add('dfp-record-panel');
    const row=el('div','dfp-records');
    for(const r of RECORDS){
      const cell=el('div','dfp-record');const text=el('div');add(text,el('h4','',r.name),el('p','dfp-muted',r.value));
      add(cell,sprite(r.icon),text);row.append(cell);
    }
    panel.append(row,el('p','dfp-caption','No actual scores are loaded; unset records remain blank.'));
    return panel;
  }
  function overview(parent) {
    const pair=el('div','dfp-pair dfp-intro-pair');pair.append(bioPanel(),trophyShowcase());parent.append(pair);
    const domains=el('div','dfp-pair dfp-domain-pair');domains.append(domainListPanel(false),domainSummary(),domainListPanel(true));parent.append(domains);
    if(!state.publicView)parent.append(heatmap());
    if(state.publicView)parent.append(el('p','dfp-privacy-note','Public preview hides the private daily-activity heatmap.'));
    parent.append(records());
    chooseDomain(state.domain);
  }

  function hall(parent) {
    const panel=makePanel('Hall of Fame',interactive('Back to overview',()=>setTab('Overview')));
    const note=el('p','dfp-caption','Sample shelf, not actual earned progress. No claims, verification, export or award occurs in this gallery.');
    panel.append(note);
    const shelf=el('div','dfp-hall-shelf');
    for(const t of TROPHIES){
      const b=interactive('',()=>{state.trophy=t.id;renderBody();root.querySelector('[data-trophy="'+t.id+'"]')?.focus();},'dfp-hall-item');
      b.setAttribute('aria-pressed',String(state.trophy===t.id));b.setAttribute('aria-label','View illustrative '+t.name);b.dataset.trophy=t.id;
      add(b,trophyFrame(t),el('strong','',t.name),el('span','dfp-muted',t.domain+' · sample'));shelf.append(b);
    }
    panel.append(shelf);
    const t=TROPHIES.find(t=>t.id===state.trophy)||TROPHIES[0];
    const detail=el('div','dfp-hall-detail');
    add(detail,trophyFrame(t),el('h4','',t.name),el('p','dfp-muted',t.note+' · illustrative fixture, not verified or awarded.'));
    if(!state.publicView){
      const featured=state.featured.includes(t.id);
      const toggle=interactive(featured?'Remove from showcase':'Add to showcase',()=>{
        if(state.featured.includes(t.id))state.featured=state.featured.filter(id=>id!==t.id);
        else if(state.featured.length<3)state.featured.push(t.id);
        else {announce('Three showcase slots are occupied. Remove a trophy first.');return;}
        renderBody();announce('Illustrative showcase updated for this visit only.');
        const button=root.querySelector('[data-profile-feature]');button?.focus();
      });toggle.dataset.profileFeature='true';toggle.disabled=!featured&&state.featured.length>=3;detail.append(toggle);
    }
    panel.append(detail);parent.append(panel);
  }
  function statistics(parent) {
    const panel=makePanel('Statistics',el('small','dfp-muted','Illustrative'));
    panel.append(domainRows(),el('p','dfp-caption','Only synthetic domain counts are presented; no global standing or verified records is inferred.'));
    const d=DOMAINS.find(d=>d.key===state.domain);
    const detail=el('p','dfp-caption dfp-domain-selected');detail.append(domainIcon(d.key),el('strong','',d.name),el('span','',d.earned+' / '+d.total+' · '+percent(d)));panel.append(detail);parent.append(panel,records());
  }
  function history(parent) {
    const panel=makePanel('History',el('small','dfp-muted','Preview'));
    panel.append(el('p','dfp-caption','No achievement events loaded. A production history must show actual completion dates and evidence states; this proof makes no claims.'));
    if(!state.publicView)panel.append(el('p','dfp-caption','Private learning history remains separate from the public profile.'));
    parent.append(panel);
  }
  function posts(parent) {
    const panel=makePanel('Posts',el('small','dfp-muted','Existing tab only'));
    panel.append(el('p','dfp-caption','No posts loaded. Stage 1 preserves the familiar navigation for comparison; no social feed or posting feature is implemented.'));
    parent.append(panel);
  }
  function renderBody() {
    view.replaceChildren();view.dataset.profileSection=state.tab;
    view.setAttribute('aria-labelledby',root.querySelector('[aria-selected="true"]')?.id||'dfp-tab-0');
    ({Overview:overview,'Hall of Fame':hall,Statistics:statistics,History:history,Posts:posts}[state.tab]||overview)(view);
  }
  function render() {
    root.replaceChildren(live);
    const top=el('div','dfp-page-top');
    top.append(el('span','dfp-caption','Identity & showcase preview'),el('span','dfp-demo-badge','SYNTHETIC DESIGN FIXTURE'));
    root.append(top,header(),overall(),tabs());
    view=el('div','dfp-tab-content');view.id='dfp-tab-content';view.setAttribute('role','tabpanel');view.tabIndex=0;root.append(view);
    renderBody();
  }
  function editProfile() {
    if(state.publicView)return;
    const draft={...state};
    focusAfterModal=document.activeElement;
    const modal=el('dialog','dfp-editor');modal.setAttribute('aria-label','Edit illustrative profile');
    const title=el('h2','','Edit Profile');modal.append(title,el('p','dfp-caption','Private design fixture only. Changes stay in this page until you leave; nothing is stored or submitted.'));
    const form=el('form','dfp-form');form.method='dialog';
    const preview=el('div','dfp-editor-preview');
    preview.append(avatar(draft.decoration,'small'),el('strong','',draft.name),el('span','dfp-muted',draft.status||'No status'));form.append(preview);
    function makeField(label,value,limit,type='text') {
      const l=el('label','dfp-field',label),input=el('input');input.type=type;input.maxLength=limit;input.value=value;input.autocomplete='off';l.append(input);form.append(l);return input;
    }
    const name=makeField('Username',draft.name,32);
    const regionWrap=el('label','dfp-field','Country or region'),region=el('select');
    for(const r of REGIONS){const o=el('option','',r.label);o.value=r.key;o.selected=r.key===draft.region;region.append(o);}
    regionWrap.append(region);form.append(regionWrap);
    const titleField=makeField('Equipped title (preview)',draft.title,48);
    const status=makeField('Status',draft.status,120);
    const updatePreview=()=>preview.replaceChildren(avatar(draft.decoration,'small'),el('strong','',name.value.trim()||'wanderer'),el('span','dfp-muted',status.value||'No status'));
    name.addEventListener('input',updatePreview);status.addEventListener('input',updatePreview);
    const chooser=el('section','dfp-deco-chooser');chooser.append(el('h3','','Avatar decoration'));
    chooser.append(el('p','dfp-caption','Original fixture choices only. No Discord assets loaded.'));
    const filters=el('div','dfp-deco-filters');const search=el('input');search.type='search';search.placeholder='Search decorations';search.setAttribute('aria-label','Search original decorations');
    const category=el('select');category.setAttribute('aria-label','Decoration category');
    ['All','Plain','Minerals','Adventure'].forEach(c=>{const o=el('option','',c);o.value=c;category.append(o);});
    filters.append(search,category);chooser.append(filters);
    const choices=el('div','dfp-deco-choices');chooser.append(choices);
    function drawChoices() {
      const matches=DECORATIONS.filter(d=>(category.value==='All'||d.group===category.value)&&d.name.toLowerCase().includes(search.value.trim().toLowerCase()));
      choices.replaceChildren();
      for(const d of matches){
        const b=interactive('',()=>{
          draft.decoration=d.key;updatePreview();
          choices.querySelectorAll('[data-decoration]').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.decoration===d.key)));
        },'dfp-deco-choice');b.dataset.decoration=d.key;b.setAttribute('aria-label',d.name);b.setAttribute('aria-pressed',String(draft.decoration===d.key));
        add(b,avatar(d.key,'tiny'),el('span','',d.name));choices.append(b);
      }if(!matches.length)choices.append(el('p','dfp-muted','No original choices match.'));
    }
    search.addEventListener('input',drawChoices);category.addEventListener('input',drawChoices);drawChoices();form.append(chooser);
    const label=el('label','dfp-field','About me');
    const textarea=el('textarea');textarea.value=draft.bio;textarea.maxLength=4000;textarea.rows=6;textarea.setAttribute('aria-label','About me biography');
    const toolbar=el('div','dfp-format-toolbar');
    const counter=el('p','dfp-caption',textarea.value.length+' / 4000 characters');
    const bioPreview=el('div','dfp-editor-bio-preview');bioPreview.setAttribute('aria-label','Biography preview');
    function updateBio(){counter.textContent=textarea.value.length+' / 4000 characters';bioPreview.replaceChildren(formatted(textarea.value));}
    function insert(before,after=''){
      let a=textarea.selectionStart,b=textarea.selectionEnd;
      const insertText=before+textarea.value.slice(a,b)+after;
      if(textarea.value.length-(b-a)+insertText.length>4000){announce('Biography limit reached.');return;}
      textarea.setRangeText(insertText,a,b,'end');textarea.focus();updateBio();
    }
    [
      ['Bold','**','**'],['Italic','*','*'],['Heading','# ',''],['Quote','> ',''],['Spoiler','||','||'],
      ['Local image','![Book](item:book)',''],['Gallery link','[Library](#library)','']
    ].forEach(([name,b,a])=>toolbar.append(interactive(name,()=>insert(b,a))));
    label.append(textarea);form.append(toolbar,label,counter,el('h3','','Live preview'),bioPreview);textarea.addEventListener('input',updateBio);updateBio();
    const actions=el('div','dfp-editor-actions');
    actions.append(interactive('Cancel',()=>modal.close('cancel')));
    const save=el('button','df-button','Apply preview');save.type='submit';actions.append(save);form.append(actions);
    form.addEventListener('submit',e=>{
      e.preventDefault();state.name=name.value.trim()||DEFAULTS.name;state.region=region.value;
      state.title=titleField.value.trim();state.status=status.value.trim();state.decoration=draft.decoration;state.bio=textarea.value;
      state.bioExpanded=false;modal.close('applied');
    });
    modal.append(form);root.append(modal);
    modal.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation();});
    modal.addEventListener('close',()=>{const applied=modal.returnValue==='applied';modal.remove();
      if(applied){render();root.querySelector('.dfp-head-actions button:last-child')?.focus();announce('Profile preview updated. Nothing saved.');}
      else focusAfterModal?.focus();
    },{once:true});
    modal.showModal();name.focus();
  }

  container.replaceChildren(root);render();
}
