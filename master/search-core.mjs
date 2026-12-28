export const TYPES=Object.freeze({achievement:'Achievement',benchmark:'Benchmark',article:'Encyclopedia',guide:'Handbook',lesson:'Academics',practice:'Exam practice',game:'Minigame',path:'Learning path'});
const normalize=v=>String(v||'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export const prepare=rows=>rows.filter(r=>Object.hasOwn(TYPES,r.type)).map(r=>({...r,nt:normalize(r.title),ns:normalize(r.summary),nk:normalize(r.topic+' '+r.keywords+' '+TYPES[r.type])}));
export function search(rows,query,category='all'){
 const q=normalize(query),parts=q.split(' ').filter(Boolean).slice(0,12),scores=[];
 for(const row of rows){if(category!=='all'&&row.type!==category)continue;let score=0,all=true;for(const term of parts){let s=row.nt.split(' ').includes(term)?12:row.nt.includes(term)?7:row.ns.includes(term)?4:row.nk.includes(term)?2:0;if(!s){all=false;break}score+=s}if(!all)continue;if(q&&row.nt===q)score+=80;else if(q&&row.nt.startsWith(q))score+=35;else if(q&&row.nt.includes(q))score+=15;scores.push({row,score})}
 return scores.sort((a,b)=>b.score-a.score||a.row.title.localeCompare(b.row.title)||Number(b.row.type==='achievement')-Number(a.row.type==='achievement')||a.row.id.localeCompare(b.row.id)).map(x=>x.row)
}
