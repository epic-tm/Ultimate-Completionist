import {articles,subjects,getEntry,getLinkedEntries} from './content.js';
const $=id=>document.getElementById(id);
const byId=new Map(articles.map(e=>[e.id,e])), subjectMap=new Map(subjects.map(s=>[s.id,s]));
const element=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e};
const params=new URLSearchParams(location.search);
let selected=byId.get(params.get('entry'))||byId.get('knowledge.physics.forces')||articles[0], past=[];
for(const s of subjects){const o=element('option',s.title);o.value=s.id;$('subject').append(o)}
$('subject').value=subjectMap.has(params.get('subject'))?params.get('subject'):'';
$('query').value=(params.get('q')||'').slice(0,120);
const iconFor=e=>e.kind==='guide'?e.domain:subjectMap.get(e.subject)?.icon||'intellectual';
function node(e,focus=false,asLink=false){
 const n=element(asLink?'a':'button',null,'graph-node'+(focus?' focus':''));n.dataset.id=e.id;
 if(asLink)n.href='index.html?mode='+(e.kind==='guide'?'handbook':'encyclopedia')+'&entry='+encodeURIComponent(e.id);
 else{n.type='button';n.onclick=()=>choose(e.id,true)}
 const img=element('img');img.src='icons/'+iconFor(e)+'.png';img.alt='';img.width=32;img.height=32;
 const text=element('span');text.append(element('strong',e.title),element('small',e.kind==='guide'?'Handbook':(subjectMap.get(e.subject)?.title||e.subject)+' · '+e.level));n.append(img,text);return n;
}
function choose(id,record){
 if(!byId.has(id)||id===selected.id)return;
 if(record)past.push(selected.id);selected=byId.get(id);
 const url=new URL(location.href);url.searchParams.set('entry',id);url.searchParams.delete('q');url.searchParams.delete('subject');history.replaceState(null,'',url.href);
 $('query').value='';$('subject').value='';
 render();
 // Provide a stable, meaningful keyboard target when the selected node is rebuilt.
 $('open-article').focus({preventScroll:true});
}
$('previous-topic').onclick=()=>{const id=past.pop();if(id)choose(id,false)};
$('subject').onchange=renderIndex;$('query').oninput=renderIndex;$('mobile-topic').onchange=e=>{if(e.target.value)choose(e.target.value,true)};
function renderIndex(){
 const q=$('query').value.trim().toLowerCase(),subject=$('subject').value;
 const matches=articles.filter(e=>(!subject||e.subject===subject)&&(!q||[e.title,e.intro,...e.concepts].join(' ').toLowerCase().includes(q)));
 $('topic-count').textContent=matches.length+' / '+articles.length;const mobile=$('mobile-topic');mobile.replaceChildren();if(!matches.some(a=>a.id===selected.id)){const o=element('option',matches.length?'Choose a matching topic':'No matching topics');o.value='';mobile.append(o)}for(const a of matches){const o=element('option',a.title);o.value=a.id;mobile.append(o)}mobile.value=matches.some(a=>a.id===selected.id)?selected.id:'';mobile.disabled=!matches.length;
 const index=$('topic-results');index.replaceChildren();
 for(const a of matches){const button=element('button',null,'index-topic');button.type='button';button.setAttribute('aria-current',String(a.id===selected.id));button.append(element('strong',a.title),element('small',subjectMap.get(a.subject)?.title||a.subject));button.onclick=()=>choose(a.id,true);index.append(button)}
 if(!matches.length)index.append(element('p','No matching articles.','uc-muted'));
}
function fill(id,items,empty){const root=$(id);root.replaceChildren();if(!items.length)root.append(element('p',empty,'none'));else items.forEach(e=>root.append(node(e)));}
function render(){
 renderIndex();$('graph-title').textContent=selected.title;$('graph-intro').textContent=selected.intro;
 $('open-article').href='index.html?mode=encyclopedia&entry='+encodeURIComponent(selected.id);$('previous-topic').disabled=!past.length;
 const incoming=selected.prerequisites.map(id=>byId.get(id)).filter(Boolean);
 const outgoing=articles.filter(e=>e.prerequisites.includes(selected.id));
 $('graph-count').textContent=incoming.length+' prerequisite · '+outgoing.length+' onward';
 fill('pre-nodes',incoming,'No prerequisite article required in this edition.');
 $('focus-node').replaceChildren(node(selected,true,true));
 fill('next-nodes',outgoing,'No authored article directly requires this yet.');
 const related=getLinkedEntries(selected.id).filter(e=>e.id!==selected.id&&!incoming.some(a=>a.id===e.id)&&!outgoing.some(a=>a.id===e.id));
 $('related-nodes').replaceChildren();if(!related.length)$('related-nodes').append(element('p','No related books listed yet.','none'));
 for(const e of related)$('related-nodes').append(node(e,false,true));
 requestAnimationFrame(draw);
}
const ns='http://www.w3.org/2000/svg';
function draw(){
 const stage=$('map-stage'),svg=$('map-lines'),r=stage.getBoundingClientRect(),focus=$('focus-node').querySelector('.graph-node');if(!focus||r.width<=0)return;svg.replaceChildren();
 svg.setAttribute('viewBox','0 0 '+r.width+' '+r.height);
 const vertical=matchMedia('(max-width:650px)').matches;
 const box=e=>{const b=e.getBoundingClientRect();return {left:b.left-r.left,right:b.right-r.left,top:b.top-r.top,bottom:b.bottom-r.top,x:(b.left+b.right)/2-r.left,y:(b.top+b.bottom)/2-r.top}};
 function edge(a,b){const x=box(a),y=box(b),p=document.createElementNS(ns,'path');let d;if(vertical){const rail=8;d='M '+x.left+' '+x.y+' H '+rail+' V '+y.y+' H '+y.left;}else{const middle=(x.right+y.left)/2;d='M '+x.right+' '+x.y+' H '+middle+' V '+y.y+' H '+y.left;}p.setAttribute('d',d);p.setAttribute('fill','none');p.setAttribute('stroke','#999');p.setAttribute('stroke-width','2');p.setAttribute('shape-rendering','crispEdges');svg.append(p)}
 for(const e of $('pre-nodes').querySelectorAll('.graph-node'))edge(e,focus);
 for(const e of $('next-nodes').querySelectorAll('.graph-node'))edge(focus,e);
}
if('ResizeObserver'in window)new ResizeObserver(()=>requestAnimationFrame(draw)).observe($('map-stage'));addEventListener('resize',()=>requestAnimationFrame(draw));document.fonts.ready.then(()=>requestAnimationFrame(draw));render();
