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
function png(w,h,raw,rgb=false){
 const channels=rgb?3:1,stride=w*channels+1;
 const scan=new Uint8Array(stride*h);
 for(let y=0;y<h;y++){
  if(!rgb){scan.set(raw.subarray(y*w,y*w+w),y*stride+1);continue}
  // Truecolor PNG with a Sub filter. All three channels are identical.
  let previous=0;scan[y*stride]=1;
  for(let x=0;x<w;x++){
   const value=raw[y*w+x],p=y*stride+1+x*3,d=(value-previous)&255;
   scan[p]=scan[p+1]=scan[p+2]=d;previous=value;
  }
 }
 const packed=deflateSync(scan,{level:rgb?6:3}),out=new Uint8Array(packed.length+57);
 let p=0;function add(bytes){out.set(bytes,p);p+=bytes.length}
 function chunk(name,bytes){add(u32(bytes.length));let start=p;add(new TextEncoder().encode(name));add(bytes);let crc=-1;
 for(let i=start;i<p;i++)crc=table[(crc^out[i])&255]^(crc>>>8);add(u32(~crc))}
 add([137,80,78,71,13,10,26,10]);chunk('IHDR',[...u32(w),...u32(h),8,rgb?2:0,0,0,0]);chunk('IDAT',packed);chunk('IEND',[]);return out
}
function canvas(w,h,raw=new Uint8Array(w*h).fill(17),rgb=false){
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
 return {rect,type,finish:()=>png(w,h,raw,rgb)}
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
// Resize the composed grayscale image before RGB export to match Epic's iPhone.
function resizeGray(source,sw,sh,dw,dh){
 const result=new Uint8Array(dw*dh);
 for(let y=0;y<dh;y++){
  const sy=Math.max(0,Math.min(sh-1,(y+.5)*sh/dh-.5)),y0=Math.floor(sy),y1=Math.min(sh-1,y0+1),fy=sy-y0;
  for(let x=0;x<dw;x++){
   const sx=Math.max(0,Math.min(sw-1,(x+.5)*sw/dw-.5)),x0=Math.floor(sx),x1=Math.min(sw-1,x0+1),fx=sx-x0;
   const a=source[y0*sw+x0]*(1-fx)+source[y0*sw+x1]*fx;
   const b=source[y1*sw+x0]*(1-fx)+source[y1*sw+x1]*fx;
   result[y*dw+x]=Math.round(a*(1-fy)+b*fy);
  }
 }
 return result;
}
export function wallpaper(s,template){
 const {year,month,ordinal,days,date,rates,quote,run}=s;
 const w=1290,h=2796,source=inflateSync(template,{maxOutputLength:w*h});
 if(source.length!==w*h)throw Error('Bad background');
 const raw=new Uint8Array(w*h).fill(12);
 // Smaller artwork, framed by untouched space for the system clock and media controls.
 const left=220,top=990,artW=850,artH=850,srcY=610,srcH=1290;
 for(let y=0;y<artH;y++){
  const sy=srcY+(y+.5)*srcH/artH-.5,iy=Math.floor(sy),fy=sy-iy;
  for(let x=0;x<artW;x++){
   const sx=(x+.5)*w/artW-.5,ix=Math.floor(sx),fx=sx-ix;
   const a=source[iy*w+ix]*(1-fx)+source[iy*w+ix+1]*fx;
   const b=source[(iy+1)*w+ix]*(1-fx)+source[(iy+1)*w+ix+1]*fx;
   raw[(top+y)*w+left+x]=Math.round(a*(1-fy)+b*fy);
  }
 }
 // Fine fixed monochrome grain: restrained on near-black, a little stronger in the photograph.
 let seed=0x5eeda123;
 for(let i=0;i<raw.length;i++){
  seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;
  const level=raw[i]>22?5:3;
  raw[i]=Math.max(0,Math.min(255,raw[i]+((seed>>>0)%(2*level+1))-level));
 }
 const index=year===2026&&month===11?12:month;
 const runs=JSON.parse(new TextDecoder().decode(inflateSync(Uint8Array.from(atob(titles),c=>c.charCodeAt(0)))))[index];
 for(let k=0;k<runs.length;k+=2)raw.fill(245,w*815+runs[k],w*815+runs[k]+runs[k+1]);
 const {rect:r,type:t}=canvas(w,h,raw,true);
 const label=(str,x,y,v=245,align='left',track=0)=>t(str,x,y,1,v,align,body,track);
 label(months[month]+' '+year,175,765,173,'left',3);
 label('DAY '+pad(ordinal,3)+' / '+days,1115,765,173,'right',2);
 r(175,1864,940,2,64);
 const n=new Date(Date.UTC(year,month+1,0)).getUTCDate();
 for(let i=0;i<n;i++){
  const d=iso(Date.UTC(year,month,i+1)),x=175+Math.round(i*940/n),width=Math.floor(940/n)-5;
  const value=rates.get(d);r(x,1898,width,36,tint(value,d>date));
  if(!value&&d<date&&d>=s.start){r(x,1898,width,36,78);r(x+3,1901,width-6,30,15)}
  if(d===date){r(x,1886,width,4,255);r(x,1942,width,4,255)}
 }
 label(quote,175,1970,218);label(run+'D',1115,2026,165,'right');
 return png(1206,2622,resizeGray(raw,w,h,1206,2622),true)
}
