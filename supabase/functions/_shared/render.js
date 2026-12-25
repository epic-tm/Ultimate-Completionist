import {titles} from './titles.js';
import {deflateSync,inflateSync} from 'node:zlib';
import {pixel,body} from './fonts.js';
const day=86400000;
const months='JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ');
const quotes=[
'Every beginning is unfinished.','Time passes either way.','Become through doing.','Quiet progress is still progress.',
'Make a mark you can return to.','Start with the smallest honest step.','A week is built one day at a time.',
'Leave a little room for wonder.','The first try gives you a map.','Let the work be ordinary.',
'An imperfect day still counts.','Notice what got easier.','One careful attempt is enough to start.',
'Two weeks ago, this was a plan.','Give the difficult part five minutes.','Rest belongs in the rhythm.',
'Learn one thing well today.','A missed day leaves tomorrow open.','Keep a promise small enough to keep.',
'Every orbit starts with motion.','Remember why you were curious.','Look how far the first step led.',
'Slow down until you can see the pattern.','Make tomorrow easier to begin.','The next square is still yours.',
'You can change your pace.','Take the long way with purpose.','Count the days you came back.',
'Take a moment to look up.','Finish one thing with care.','Look back at the ground you covered.'
];
export function stats(data,date){
 const year=+date.slice(0,4),month=+date.slice(5,7)-1,dt=Date.parse(date),first=Date.UTC(year,0,1);
 const days=(Date.UTC(year+1,0,1)-first)/day,ordinal=(dt-first)/day+1;
 const rates=new Map();let run=0,best=0,previous,perfect=0;
 for(const d of Object.keys(data.plans||{}).sort()){
  if(d>date)break;
  const list=data.plans[d]?.Dailies;
  if(!Array.isArray(list)||!list.length)continue;
  const history=data.history?.[d]||[];
  const rate=list.filter(n=>history.includes(n.toLowerCase())).length/list.length;
  rates.set(d,rate);
  if(d===date&&rate<1)continue;
  run=rate===1?(Date.parse(d)-previous===day?run+1:1):0;
  if(rate===1&&+d.slice(0,4)===year)perfect++;
  best=Math.max(best,run);previous=Date.parse(d);
 }
 if(dt-previous>day)run=0;
 const quote=quotes[(+date.slice(8)-1+month*7)%quotes.length];
 return {start:rates.keys().next().value||date,date,year,month,days,ordinal,first,run,best,perfect,rates,quote};
}
const u32=n=>[n>>>24,n>>>16&255,n>>>8&255,n&255];
const table=Uint32Array.from({length:256},(_,c)=>{for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0);return c});
function png(w,h,raw){
 const scan=new Uint8Array((w+1)*h);
 for(let i=0;i<h;i++)scan.set(raw.subarray(i*w,i*w+w),i*(w+1)+1);
 const packed=deflateSync(scan,{level:3}),out=new Uint8Array(packed.length+57);
 let p=0;function add(bytes){out.set(bytes,p);p+=bytes.length}
 function chunk(name,bytes){add(u32(bytes.length));let start=p;add(new TextEncoder().encode(name));add(bytes);let crc=-1;
 for(let i=start;i<p;i++)crc=table[(crc^out[i])&255]^(crc>>>8);add(u32(~crc))}
 add([137,80,78,71,13,10,26,10]);chunk('IHDR',[...u32(w),...u32(h),8,0,0,0,0]);chunk('IDAT',packed);chunk('IEND',[]);return out
}
function canvas(w,h,raw=new Uint8Array(w*h).fill(17)){
 function rect(x,y,a,b,v){x=Math.round(x);y=Math.round(y);for(let i=0;i<b;i++)raw.fill(v,(y+i)*w+x,(y+i)*w+x+a)}
 function type(str,x,y,scale=1,color=245,align='left',font=pixel,track=0){
  const glyphs=[...str].map(k=>font[k]||font[' ']);
  const width=glyphs.reduce((sum,[a])=>sum+a*scale+track,0)-track;
  if(align==='right')x-=width;if(align==='center')x-=Math.round(width/2);
  if(x<0||x+width>w+3)throw Error('Label overflow '+str);
  for(const [a,rows] of glyphs){
   rows.split('/').forEach((row,j)=>{for(let i=0;i<row.length;i++){
    const alpha=parseInt(row[i],16);if(!alpha)continue;
    const left=x+(i-2)*scale,top=y+j*scale;
    if(font===pixel){if(alpha>=7)rect(left,top,scale,scale,color)}
    else raw[top*w+left]=Math.round((raw[top*w+left]*(15-alpha)+color*alpha)/15)
   }});
   x+=a*scale+track
  }
 }
 return {rect,type,finish:()=>png(w,h,raw)}
}
const iso=ms=>new Date(ms).toISOString().slice(0,10);
const pad=(n,l=2)=>String(n).padStart(l,'0');
function tint(rate,future){return future?47:rate===1?245:rate>0?Math.round(86+rate*105):25}
export function discord(s){
 const {year,month,ordinal,days,date,rates,first,perfect,run,quote}=s;
 const {rect:r,type:t,finish}=canvas(1160,658);
 const offset=(new Date(first).getUTCDay()+6)%7,step=Math.floor(1060/Math.ceil((days+offset)/7));
 r(0,0,1160,6,74);r(0,6,1160,3,33);
 t('ULTIMATE COMPLETIONIST',51,30,2,172,'left',pixel,2);
 t(date.slice(-2)+' '+months[month]+' '+year,1106,30,2,205,'right');
 const headline=year===2027?'FOUNDATION':'DAILIES';
 t(headline,56,69,7,66);t(headline,50,63,7);
 t('DAY '+pad(ordinal,3),1106,84,4,245,'right');
 r(52,205,1056,11,45);r(52,205,Math.round(1056*ordinal/days),11,232);
 for(let m=0;m<12;m++){
 const week=Math.floor(((Date.UTC(year,m,1)-first)/day+offset)/7);
 t(months[m],52+week*step,238,2,month===m?255:154);
 }
 for(let i=0;i<days;i++){
  const d=iso(first+i*day),x=52+Math.floor((i+offset)/7)*step,y=286+((i+offset)%7)*20;
  const v=rates.get(d);r(x,y,16,16,tint(v,d>date));
  if(d<date&&!v&&d>=s.start){r(x,y,16,16,76);r(x+2,y+2,12,12,23)}
  if(d===date){r(x-1,y-1,18,18,255);r(x+2,y+2,12,12,28);r(x+4,y+4,8,8,255)}
 }
 const cells=[['STREAK',run+(run===1?' day':' days')],['PERFECT DAYS',String(perfect)],['YEAR ELAPSED',(100*ordinal/days).toFixed(1)+'%']];
 cells.forEach(([label,value],i)=>{const x=52+i*359;t(label,x,449,2,157);t(value,x,476,4,248);if(i)r(x-26,464,2,72,61)});
 r(52,566,1056,2,66);t(quote,52,582,2,209);
 for(let j=0;j<3;j++)r(1048+j*22,600,14,14,80+j*80);
 return finish()
}
export function wallpaper(s,template){
 const {year,month,ordinal,days,date,rates,quote,run}=s;
 const raw=inflateSync(template,{maxOutputLength:1290*2796});
 if(raw.length!==1290*2796)throw Error('Bad background');
 const index=year===2026&&month===11?12:month;
 const runs=JSON.parse(new TextDecoder().decode(inflateSync(Uint8Array.from(atob(titles),c=>c.charCodeAt(0)))))[index];
 for(let k=0;k<runs.length;k+=2)raw.fill(255,1290*1638+runs[k],1290*1638+runs[k]+runs[k+1]);
 const {rect:r,type:t,finish}=canvas(1290,2796,raw);
 const label=(str,x,y,v=245,align='left',track=0)=>t(str,x,y,1,v,align,body,track);
 label(months[month]+' '+year,86,2092,245,'left',3);
 label('DAY '+pad(ordinal,3)+' / '+days,1204,2092,210,'right',2);
 const n=new Date(Date.UTC(year,month+1,0)).getUTCDate();
 for(let i=0;i<n;i++){
 const d=iso(Date.UTC(year,month,i+1)),x=87+Math.round(i*1116/n),width=Math.floor(1116/n)-6;
 const value=rates.get(d);r(x,2177,width,60,tint(value,d>date));
 if(d===date){r(x,2162,width,6,255);r(x,2246,width,6,255)}
 if(!value&&d<date&&d>=s.start){r(x,2177,width,60,78);r(x+3,2180,width-6,54,15)}
 }
 label(quote,86,2295);label(run+'D',1204,2295,180,'right');
 return finish()
}
