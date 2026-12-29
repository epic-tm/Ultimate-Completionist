'use strict';
// Static design review: approved local Training entries only; public/private access is not simulated.
const training=[
 ['world','World Explorer','Flags · Capitals · Maps','assets/world.png'],
 ['memory','Memory Arena','Digits · Cards · Patterns','assets/memory.png'],
 ['maths','Maths Rush','Mental maths · Algebra','assets/maths.png'],
 ['ear','Ear Lab','Pitch · Intervals · Triads','ear-lab/ear.png']
];

const $=id=>document.getElementById(id);
let selected=null;
function entries(){return training}
function setSelected(id,focus=false){selected=id;$('join').disabled=!training.some(g=>g[0]===id);for(const row of $('list').children){const on=row.dataset.id===id;row.setAttribute('aria-selected',on?'true':'false');row.tabIndex=on?0:-1;if(on&&focus)row.focus()}$('status').textContent=id?entries().find(g=>g[0]===id)[1]+' selected':'Choose a game';}
function render(){const box=$('list');box.replaceChildren();box.setAttribute('aria-label','Training games');$('join').textContent='Join Game';$('records').setAttribute('aria-label','Personal records');
for(const [id,title,desc,icon] of entries()){
 const row=document.createElement('div');row.className='server-row';row.dataset.id=id;row.setAttribute('role','option');row.setAttribute('aria-selected','false');row.tabIndex=-1;
 const art=document.createElement('span');art.className='server-icon';const img=document.createElement('img');img.src=icon;img.alt='';img.width=64;img.height=64;art.append(img);
 const copy=document.createElement('span');copy.className='server-copy';const name=document.createElement('span');name.className='server-title';name.textContent=title;const sub=document.createElement('span');sub.className='server-desc';sub.textContent=desc;copy.append(name,sub);
 const meta=document.createElement('span');meta.className='server-meta';meta.textContent='Local';
 row.append(art,copy,meta);row.addEventListener('click',()=>setSelected(id,true));if(matchMedia('(pointer:fine)').matches)row.addEventListener('dblclick',()=>{setSelected(id);join()});box.append(row)
}
setSelected(selected&&entries().some(g=>g[0]===selected)?selected:entries()[0][0]);
}
function join(){if(training.some(g=>g[0]===selected))location.href='play.html?game='+encodeURIComponent(selected)}
$('join').addEventListener('click',join);
$('refresh').addEventListener('click',()=>{render();$('status').textContent='Local list refreshed. No network request made.'});
$('list').addEventListener('keydown',e=>{const list=entries(),i=list.findIndex(g=>g[0]===selected);if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();const n=e.key==='Home'?0:e.key==='End'?list.length-1:e.key==='ArrowDown'?Math.min(list.length-1,i+1):Math.max(0,i-1);setSelected(list[n][0],true)}else if(e.key==='Enter'||e.key===' '){e.preventDefault();if(e.key==='Enter')join();else setSelected(selected,true)}});
render();
