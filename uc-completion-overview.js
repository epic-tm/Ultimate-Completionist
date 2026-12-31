/* Completionist Overview. Read-only projection of the current canonical catalogue. */
(function(global,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else global.UCCompletionOverview=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const DAY=86400000,axes=[['physical','Physical','PHY'],['mental','Mental','MEN'],['intellectual','Intellectual','INT'],['creative','Creative','CRE'],['technical','Technical','TEC'],['practical','Practical','PRA'],['communication','Communication','COM']];
const dateKey=v=>typeof v==='string'&&/^20\d\d-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v+'T00:00:00Z'))&&new Date(Date.parse(v+'T00:00:00Z')).toISOString().slice(0,10)===v?v:null;
const iso=t=>new Date(t).toISOString().slice(0,10);
const stamp=d=>Date.parse(d+'T00:00:00Z');
const pct=(n,total)=>Number.isInteger(n)&&total>0?100*n/total:null;
const fmtPct=n=>n==null?'—':n.toFixed(2)+'%';
const fmt=n=>n==null?'—':String(n);
function model(input={}){
 const catalogue=new Map();
 for(const a of Array.isArray(input.catalogue)?input.catalogue:[]){if(a?.counts!==true||a.retired||a.kind==='final'||!a.id||!axes.some(d=>d[0]===a.domain)&&a.domain!=='convergence')continue;const id=a.domain+'/'+a.id;if(!catalogue.has(id))catalogue.set(id,a)}
 const states=new Map();
 for(const s of Array.isArray(input.states)?input.states:[])if(s&&catalogue.has(s.id)&&!states.has(s.id)&&typeof s.complete==='boolean')states.set(s.id,s.complete);
 const available=!!input.progression?.available&&!input.progression?.partial&&catalogue.size>0&&states.size===catalogue.size;
 const earned=new Set(available?[...states].filter(([id,done])=>done).map(([id])=>id):[]);
 const today=dateKey(input.today),byId=new Map();
 // Only genuine dated recorded completions that remain completed in the
 // current catalogue. Reviewed-at dates cannot stand in for dates earned.
 if(available&&today)for(const e of Array.isArray(input.progression.events)?input.progression.events:[]){if(e?.source!=='recorded'||!earned.has(e.id)||!dateKey(e.date)||e.date>today)continue;const prev=byId.get(e.id);if(!prev||e.date<prev)byId.set(e.id,e.date)}
 const days=new Map();for(const d of byId.values())days.set(d,(days.get(d)||0)+1);
 const totals=axes.map(([id,name,abbr])=>{const entries=[...catalogue].filter(([,a])=>a.domain===id),total=entries.length,n=available?entries.filter(([key])=>earned.has(key)).length:null;return {id,name,abbr,total,n,percent:pct(n,total)}});
 const convergence=[...catalogue].filter(([,a])=>a.domain==='convergence');
 return {available,today,total:catalogue.size||null,earned:available?earned.size:null,remaining:available?catalogue.size-earned.size:null,legendary:available?[...earned].filter(id=>catalogue.get(id).tier==='L').length:null,percent:pct(available?earned.size:null,catalogue.size),domains:totals,convergenceTotal:convergence.length,convergenceEarned:available?convergence.filter(([id])=>earned.has(id)).length:null,dated:byId.size,undated:available?earned.size-byId.size:null,days:[...days].sort((a,b)=>a[0].localeCompare(b[0])),daily:dailies(input.dailies,input.dailiesAvailable,today,input.observedCurrentStreak)};
}
function dailies(raw,available,today,observedCurrentStreak){const unavailable={available:false,...(Number.isInteger(observedCurrentStreak)&&observedCurrentStreak>=0?{run:observedCurrentStreak}:{} )};if(!available||!today||!raw)return unavailable;const entries=raw instanceof Map?[...raw]:Object.entries(raw);const rows=entries.filter(([d,r])=>dateKey(d)&&d<=today&&Array.isArray(r)&&r.length===2&&Number.isInteger(r[0])&&Number.isInteger(r[1])&&r[0]>=0&&r[0]<=r[1]&&r[1]>0).sort((a,b)=>a[0].localeCompare(b[0]));if(!rows.length)return unavailable;let run=0,best=0,perfect=0,hits=0,total=0,last=null;for(const [date,[done,size]] of rows){hits+=done;total+=size;if(date===today&&done<size)continue;run=done===size?(last!==null&&stamp(date)-stamp(last)===DAY?run+1:1):0;if(done===size)perfect++;best=Math.max(best,run);last=date}if(last===null||stamp(today)-stamp(last)>DAY)run=0;return {available:true,run,best,perfect,rate:100*hits/total,hits,total}}
function rangeStart(today,months){if(!dateKey(today)||![3,6,12].includes(months))return null;const p=new Date(stamp(today)),n=p.getUTCDate();p.setUTCDate(1);p.setUTCMonth(p.getUTCMonth()-months);const next=new Date(Date.UTC(p.getUTCFullYear(),p.getUTCMonth()+1,0)).getUTCDate();p.setUTCDate(Math.min(n,next));return iso(p.getTime())}
function history(m,months){const start=rangeStart(m.today,months);if(!m.available||!start)return {available:false,start,end:m.today,points:[]};let n=0;const points=[];for(const [d,added] of m.days){if(d<=start)n+=added;else {n+=added;points.push({date:d,n})}}const prior=m.days.filter(([d])=>d<=start).reduce((sum,[,count])=>sum+count,0);if(prior>0)points.unshift({date:start,n:prior,baseline:true});if(points.length&&points.at(-1).date!==m.today)points.push({date:m.today,n:points.at(-1).n,baseline:true});return {available:true,start,end:m.today,points,dated:m.dated}}
function at(h,date){if(!h.available||!dateKey(date)||date<h.start||date>h.end)return null;const point=h.points.filter(p=>p.date<=date).at(-1);return point?point.n:null}
const el=(tag,cls,parent,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(parent)parent.append(e);return e};
const sv=(tag,attrs,parent)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs||{}))e.setAttribute(k,String(v));if(parent)parent.append(e);return e};
const shorter=(v)=>new Intl.DateTimeFormat('en',{month:'short',day:'numeric',timeZone:'UTC'}).format(stamp(v));
const radarPoint=(i,ratio)=>[110+Math.sin(i*2*Math.PI/7)*65*ratio,87-Math.cos(i*2*Math.PI/7)*65*ratio];
function radarGeometry(m){return m.available&&m.domains.every(d=>d.percent!=null)?m.domains.map((d,i)=>radarPoint(i,d.percent/100)):[]}
const pts=p=>p.map(x=>x.map(n=>n.toFixed(2)).join(',')).join(' ');
function mount(host,input){const m=model(input);host.replaceChildren();const root=el('div','ucOverview',host);root.style.setProperty('--overview-accent',/^#[0-9a-f]{6}$/i.test(input.accent||'')?input.accent:'#c2c2c2');root.setAttribute('aria-label','Completionist overview');
 const top=el('div','ucOverviewTop',root),domain=el('section','ucOverviewPanel ucOverviewDomain',top),total=el('section','ucOverviewPanel ucOverviewTotal',top);
 el('h3','ucOverviewHeading',domain,'Domain progression');const spread=el('div','ucOverviewDomainBody',domain),radar=el('div','ucOverviewRadarWrap',spread),rows=el('div','ucOverviewRows',spread);
 const chart=sv('svg',{viewBox:'0 0 220 174',class:'ucOverviewRadar',role:'img','aria-label':'Seven domain progression radar, full scale zero to one hundred percent'},radar);
 for(const l of [.25,.5,.75,1])sv('polygon',{points:pts(axes.map((_,i)=>radarPoint(i,l))),class:'ucOvGrid'},chart);
 for(let i=0;i<7;i++){const [x,y]=radarPoint(i,1);sv('line',{x1:110,y1:87,x2:x,y2:y,class:'ucOvGrid'},chart)}
 const geometry=radarGeometry(m);if(geometry.length){sv('polygon',{points:pts(geometry),class:'ucOvPolygon'},chart);geometry.forEach(([cx,cy])=>sv('circle',{cx,cy,r:2.1,class:'ucOvDot'},chart))}
 for(let i=0;i<7;i++){const [x,y]=radarPoint(i,1.23);const t=sv('text',{x,y:y+4,'text-anchor':'middle',class:'ucOvAxis'},chart);t.textContent=axes[i][2]}
 chart.setAttribute('aria-label',m.available?'Seven domain progression, 0 to 100 percent: '+m.domains.map(d=>d.name+' '+fmtPct(d.percent)).join(', '):'Domain progression unavailable'); 
 for(const d of m.domains){const row=el('div','ucOverviewRow',rows);el('span','ucOvName',row,d.name);const progress=el('span','ucOvTrack',row),f=el('span','ucOvFill',progress);if(d.percent!=null)f.style.width=d.percent+'%';else progress.dataset.unavailable='true';el('span','ucOvCount',row,fmt(d.n)+'/'+fmt(d.total||null));el('strong','ucOvPercent',row,fmtPct(d.percent))}
 el('h3','ucOverviewHeading',total,'Total completion');const totalScreen=el('div','ucOvTotalDisplay',total);el('div','ucOverviewBig',totalScreen,fmtPct(m.percent));el('div','ucOvTotalCount',totalScreen,fmt(m.earned)+' / '+fmt(m.total)+' achievements');const progress=el('div','ucOvTrack ucOvTotalTrack',totalScreen);const f=el('span','ucOvFill',progress);if(m.percent!=null)f.style.width=m.percent+'%';else progress.dataset.unavailable='true';
 const list=el('dl','ucOvTotals',totalScreen);for(const [k,v] of [['Earned',m.earned],['Remaining',m.remaining],['Legendary earned',m.legendary]]){const row=el('div','ucOvTotalRow',list);el('dt','',row,k);el('dd','',row,fmt(v))}
 if(m.convergenceTotal)el('small','ucOvNote',totalScreen,'Total includes '+(m.available?m.convergenceEarned+' of ':'')+m.convergenceTotal+' Convergence achievements.');
 const historyPanel=el('section','ucOverviewPanel ucOverviewHistory',root),head=el('div','ucOvHistoryHead',historyPanel);el('h3','ucOverviewHeading',head,'Completion history');
 const controls=el('div','ucOvHistoryControls',head),mode=el('select','',controls),period=el('select','',controls);mode.setAttribute('aria-label','History measurement');period.setAttribute('aria-label','History time range');for(const [v,t] of [['count','Achievements'],['percentage','Percentage']]){const o=el('option','',mode,t);o.value=v}for(const [v,t] of [['3','3M'],['6','6M'],['12','1Y']]){const o=el('option','',period,t);o.value=v}period.value='12';
 const graph=el('div','ucOvGraph',historyPanel),readout=el('div','ucOvReadout',historyPanel);readout.setAttribute('aria-live','polite');const explanation=el('small','ucOvNote',historyPanel,m.available?'Dated recorded completions, current catalogue denominator.'+(m.undated?' '+m.undated+' earned without a recorded completion date; omitted here.':''):'Progression data unavailable. No history inferred.');
 function paint(){graph.replaceChildren();const h=history(m,Number(period.value)),percentage=mode.value==='percentage';const width=Math.max(235,Math.min(900,Math.round(graph.getBoundingClientRect().width)||600));const s=sv('svg',{viewBox:'0 0 '+width+' 132',class:'ucOvHistorySvg',role:'img','aria-label':'Dated recorded completion history'},graph);
 const x0=37,x1=width-15,y0=11,y1=105,max=percentage?100:Math.max(4,Math.ceil(Math.max(0,...h.points.map(p=>p.n))/4)*4);
 const x=d=>x0+(stamp(d)-stamp(h.start))/(Math.max(DAY,stamp(h.end)-stamp(h.start)))*(x1-x0),y=n=>y1-(percentage?100*n/m.total:n)/max*(y1-y0);
 for(let i=0;i<=4;i++){const yy=y1-i*(y1-y0)/4;sv('line',{x1:x0,y1:yy,x2:x1,y2:yy,class:'ucOvGrid'},s);const t=sv('text',{x:x0-6,y:yy+3,'text-anchor':'end',class:'ucOvTick'},s);t.textContent=percentage?(i*25)+'%':String(Math.round(i*max/4))}
 if(h.start&&h.end)for(let i=0;i<=3;i++){const d=iso(stamp(h.start)+Math.round((stamp(h.end)-stamp(h.start))*i/3/DAY)*DAY);const t=sv('text',{x:x(d),y:122,'text-anchor':i===0?'start':i===3?'end':'middle',class:'ucOvTick'},s);t.textContent=shorter(d)+(i===0||i===3?h.start.slice(0,4)!==h.end.slice(0,4)?' ’'+d.slice(2,4):'':'')}
 if(!h.points.length){const t=sv('text',{x:width/2,y:58,'text-anchor':'middle',class:'ucOvNoData'},s);t.textContent=h.available?'No dated completions in this range':'History unavailable';readout.textContent=h.available?'No recorded dates to plot.':'No progression data.';return}
 const first=h.points[0],last=h.points.at(-1);let line='M'+x(first.date)+' '+y(first.n);for(const p of h.points.slice(1))line+=' H'+x(p.date)+' V'+y(p.n);
 sv('path',{d:line+' V'+y1+' H'+x(first.date)+' Z',class:'ucOvHistoryArea'},s);sv('path',{d:line,class:'ucOvHistoryLine'},s);for(const p of h.points)if(!p.baseline)sv('circle',{cx:x(p.date),cy:y(p.n),r:2.4,class:'ucOvDot'},s);
 const cursor=sv('line',{x1:x(last.date),x2:x(last.date),y1:y0,y2:y1,class:'ucOvCursor'},s);const point=sv('circle',{cx:x(last.date),cy:y(last.n),r:3,class:'ucOvCursorDot'},s);
 const target=sv('rect',{x:x0,y:y0,width:x1-x0,height:y1-y0,fill:'transparent'},s);let selected=h.end;
 function select(date){selected=date;const n=at(h,date);cursor.setAttribute('x1',x(date));cursor.setAttribute('x2',x(date));point.style.display=n===null?'none':'';point.setAttribute('cx',x(date));if(n!==null)point.setAttribute('cy',y(n));range.value=String(Math.round((stamp(date)-stamp(h.start))/DAY));readout.textContent=date+' · '+(n===null?'No dated record yet':(percentage?fmtPct(100*n/m.total):n+' achievements')+' as of date')}
 function pointer(e){const matrix=s.getScreenCTM();if(!matrix)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse()),ratio=Math.max(0,Math.min(1,(p.x-x0)/(x1-x0)));select(iso(stamp(h.start)+Math.round(ratio*(stamp(h.end)-stamp(h.start))/DAY)*DAY))}
 target.addEventListener('pointermove',pointer);target.addEventListener('pointerdown',pointer);
 const range=el('input','ucOvChartRange',graph);range.type='range';range.min='0';range.max=String(Math.round((stamp(h.end)-stamp(h.start))/DAY));range.step='1';range.setAttribute('aria-label','Explore recorded completion by date');range.oninput=()=>select(iso(stamp(h.start)+Number(range.value)*DAY));select(selected);
 }
 mode.onchange=period.onchange=paint;paint();if(typeof ResizeObserver==='function'){let prior=Math.round(graph.getBoundingClientRect().width);const observer=new ResizeObserver(()=>{if(!root.isConnected){observer.disconnect();return}const next=Math.round(graph.getBoundingClientRect().width);if(next>0&&next!==prior){prior=next;paint()}});observer.observe(graph)}
 const daily=el('section','ucOverviewPanel ucOverviewDaily',root);el('h3','ucOverviewHeading',daily,'Dailies');const dailyGrid=el('div','ucOvDailyGrid',daily);for(const [label,value] of [['Current streak',m.daily.run],['Longest streak',m.daily.best],['Completion rate',m.daily.available?Math.round(m.daily.rate)+'%':null],['Perfect days',m.daily.perfect]]){const cell=el('div','ucOvDailyCell',dailyGrid);el('strong','',cell,fmt(value));el('span','',cell,label)}if(!m.daily.available)el('small','ucOvNote',daily,m.daily.run!=null?'Current streak observed; other daily records unavailable.':'No available daily completion records.');return {model:m,root}
}
return Object.freeze({model,dailies,rangeStart,history,at,radarGeometry,mount})
});
