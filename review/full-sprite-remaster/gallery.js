'use strict';
const $=s=>document.querySelector(s),data=ucArtGallery,rows=data.rows;
const labels={physical:'Physical',mental:'Mental',intellectual:'Intellectual',creative:'Creative',technical:'Technical',practical:'Practical',communication:'Communication',convergence:'Convergence'};
const order=Object.keys(labels);rows.sort((a,b)=>order.indexOf(a.domain)-order.indexOf(b.domain)||a.skill.localeCompare(b.skill)||a.title.localeCompare(b.title));
if(rows.length!==541||data.counts.draft_items!==531||data.counts.approved_items!==10)throw Error('Art review snapshot coverage mismatch');
$('#snapshot').textContent='Draft snapshot: '+data.snapshot;
if(matchMedia('(max-width:600px)').matches)$('.notice').open=false;
let page=0,filtered=[];
function text(parent,tag,value,cls){const node=document.createElement(tag);node.textContent=String(value);if(cls)node.className=cls;parent.append(node);return node}
function url(n){if(!/^[a-f0-9]{64}$/.test(n.sha256)||!(/^(assets\/achievement-icons\/(items|roots)\/|review\/full-sprite-remaster\/draft-assets\/items\/)[a-z0-9-]+\.png$/.test(n.src)))throw Error('Unsafe sprite path');return '../../'+n.src+'?v='+n.sha256.slice(0,16)}
function image(parent,n,alt){const img=document.createElement('img');img.src=url(n);img.alt=alt;img.loading='lazy';img.decoding='async';img.addEventListener('error',()=>{img.hidden=true;const card=parent.closest('.spriteCard,.domainRoot');if(card&&!card.querySelector('.assetFail'))text(card,'p','Artwork unavailable · not approved by fallback','assetFail')});parent.append(img);return img}
for(const r of data.roots){const wrap=document.createElement('div');wrap.className='domainRoot';image(wrap,r,labels[r.domain]+' approved domain icon');text(wrap,'span',labels[r.domain]);$('#roots').append(wrap)}
for(const [id,title] of Object.entries(labels))$('#domain').add(new Option(title,id));
function skills(){const d=$('#domain').value,s=$('#skill').value;$('#skill').replaceChildren(new Option('All skills',''));for(const name of [...new Set(rows.filter(r=>!d||r.domain===d).map(r=>r.skill))].sort())$('#skill').add(new Option(name,name));if([...$('#skill').options].some(o=>o.value===s))$('#skill').value=s}
skills();
function card(n){
 const c=document.createElement('article');c.className='spriteCard';c.setAttribute('role','listitem');
 // Hidden rows carry no name, ID, criteria or artwork source in gallery data.
 text(c,'h3',n.title);text(c,'p',labels[n.domain]+' · '+n.skill+(n.hidden?'':' · '+(n.tier==='L'?'Legendary':'Tier '+n.tier)),'meta');
 if(n.hidden){text(c,'span','DRAFT · hidden artwork concealed','badge');const hidden=document.createElement('div');hidden.className='concealed';text(hidden,'div','?','frame');text(hidden,'p','Discovery remains concealed in public review.');c.append(hidden);return c}
 c.dataset.id=n.id;text(c,'span',n.status==='approved'?'APPROVED native item':n.kind==='final'?'DRAFT ultimate-title artwork · pending approval':'DRAFT native item · UNAPPROVED','badge '+n.status);
 const samples=document.createElement('div');samples.className='samples';const challenge=n.tier==='L'||n.kind==='convergence'||n.kind==='final';
 for(const [name,klass] of [['Gray','frame'+(challenge?' challenge':'')],['Gold','frame gold'+(challenge?' challenge':'')],['16px','pixels native'],['64px','pixels large']]){
  const sample=document.createElement('div');sample.className='sample';const box=document.createElement('div');box.className=klass;
  image(box,n,name==='Gray'?n.title+' sprite':'');sample.append(box);text(sample,'small',name);samples.append(sample)
 }
 c.append(samples);return c;
}
function render(){
 const size=+$('#pageSize').value,total=filtered.length,max=Math.max(0,Math.ceil(total/size)-1);page=Math.max(0,Math.min(page,max));const start=page*size,end=Math.min(total,start+size);
 $('#cards').replaceChildren(...filtered.slice(start,end).map(card));
 const msg=total?start+1+'–'+end+' of '+total+' definitions':'No matching definitions';$('#results').textContent=msg;$('#bottomResults').textContent=msg;
 $('#prev').disabled=$('#prevBottom').disabled=page===0;$('#next').disabled=$('#nextBottom').disabled=page>=max;
}
function filter(){const q=$('#query').value.trim().toLowerCase(),d=$('#domain').value,s=$('#skill').value,st=$('#status').value;filtered=rows.filter(n=>(!d||n.domain===d)&&(!s||n.skill===s)&&(!st||(st==='hidden'?n.hidden:n.status===st&&!n.hidden))&&(!q||[n.title,n.hidden?'':n.id,labels[n.domain],n.skill,n.hidden?'':n.discipline].join(' ').toLowerCase().includes(q)));page=0;render()}
$('#query').addEventListener('input',filter);$('#domain').addEventListener('change',()=>{skills();filter()});$('#skill').addEventListener('change',filter);$('#status').addEventListener('change',filter);$('#pageSize').addEventListener('change',filter);
for(const [id,delta] of [['prev',-1],['next',1],['prevBottom',-1],['nextBottom',1]])$('#'+id).onclick=()=>{page+=delta;render();$('#results').scrollIntoView({block:'nearest'})};
filter();
