import {PROTOCOL_VERSION,GENERATOR_VERSION,getProtocol} from './protocols.js';
import {getExtendedQuestions,MORSE_KEY_VERSION} from './extended-questions.js';
const DAY=86400000, WEEKDAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
// Deterministic PUBLIC practice stream, not a cryptographic challenge service.
// Rejection sampling avoids modulo bias for small integer ranges.
export function makeRng(seed){
 let state=2166136261;
 for(const c of String(seed)){state^=c.codePointAt(0);state=Math.imul(state,16777619)>>>0}
 function u32(){state=(state+0x6D2B79F5)>>>0;let t=state;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return (t^(t>>>14))>>>0}
 function int(min,max){if(!Number.isSafeInteger(min)||!Number.isSafeInteger(max)||max<min)throw new RangeError('Invalid integer bounds');const span=max-min+1;if(span>4294967296)throw new RangeError('Range too large');const ceiling=Math.floor(4294967296/span)*span;let n;do{n=u32()}while(n>=ceiling);return min+n%span}
 return Object.freeze({u32,int,pick:xs=>xs[int(0,xs.length-1)]});
}
export function shuffled(xs,rng){const out=xs.slice();for(let i=out.length-1;i>0;i--){const j=rng.int(0,i);[out[i],out[j]]=[out[j],out[i]]}return out}
function sampleInts(n,max,rng){if(n<0||n>max)throw new RangeError('Invalid sample');const set=new Set();while(set.size<n)set.add(rng.int(0,max-1));return [...set]}
export function isLeap(year){return year%4===0&&(year%100!==0||year%400===0)}
export function weekdayFor(year,month,day){if(![year,month,day].every(Number.isInteger)||year<1900||year>2099||month<1||month>12||day<1||day>31)throw new RangeError('Invalid Gregorian date');const d=new Date(Date.UTC(year,month-1,day));if(d.getUTCFullYear()!==year||d.getUTCMonth()!==month-1||d.getUTCDate()!==day)throw new RangeError('Invalid Gregorian date');return WEEKDAYS[d.getUTCDay()]}
const pad=n=>String(n).padStart(2,'0');
function calendarQuestions(p,rng,year){
 if(p.range==='year'&&(!Number.isInteger(year)||year<1900||year>2099))throw new RangeError('Choose a declared year from 1900 to 2099 for practice');
 const a=p.range==='year'?year:1900,b=p.range==='year'?year+1:2100,start=Date.UTC(a,0,1),days=(Date.UTC(b,0,1)-start)/DAY;
 let dates=null;
 for(let attempt=0;attempt<500;attempt++){
  const d=sampleInts(p.count,days,rng).map(i=>new Date(start+i*DAY));
  if(p.range==='year'?new Set(d.map(x=>x.getUTCMonth())).size>=6:d.filter(x=>isLeap(x.getUTCFullYear())).length>=5){dates=d;break}
 }
 if(!dates)throw new Error('Unable to generate a sample satisfying spread rule; use another practice seed');
 return dates.map((d,i)=>{const y=d.getUTCFullYear(),m=d.getUTCMonth()+1,day=d.getUTCDate(),answer=WEEKDAYS[d.getUTCDay()];return {id:'date-'+i,prompt:`What weekday was ${y}-${pad(m)}-${pad(day)}?`,type:'weekday',answer,date:{year:y,month:m,day},solution:`${y}-${pad(m)}-${pad(day)} is ${answer} in the Gregorian calendar.`}});
}
const intQ=(id,prompt,answer,solution,category='')=>({id,prompt,answer,solution,type:'integer',category});
const numQ=(id,prompt,answer,solution,{unit='',precision=4,category='',tolerance=0.5*10**(-precision)+1e-10}={})=>({id,prompt,answer,solution,type:'number',unit,precision,tolerance,category});
const textQ=(id,prompt,answer,solution,category='')=>({id,prompt,answer,solution,type:'text',category});
const manualQ=(id,prompt,rubric,extra={})=>({id,prompt,type:'manual',rubric,solution:rubric.join(' '),...extra});
export function combination(n,k){if(!Number.isInteger(n)||!Number.isInteger(k)||n<0||n>30||k<0||k>n)throw new RangeError('Safe combinations require integer 0≤k≤n≤30');k=Math.min(k,n-k);let r=1;for(let i=1;i<=k;i++)r=r*(n-i+1)/i;return Math.round(r)}
function probabilityQuestions(rng){
 const red=rng.int(4,9),blue=rng.int(5,12),good=rng.int(12,21),bad=rng.int(3,8),p=rng.int(2,7)/10,q=rng.int(2,7)/10,n=rng.int(8,15),k=rng.int(2,4),total=rng.int(12,18),marked=rng.int(4,7),delay=rng.int(8,16),prob=rng.int(2,7)/10,units=rng.int(8,18),risk=rng.int(1,4)/10,defects=rng.int(6,12),flagDefective=defects-2,flagSound=rng.int(4,10);
 const percent=x=>Math.round(x*100)+'%';
 return shuffled([
  numQ('conditional-subset',`A drawer holds ${good} labelled blue objects and ${bad} unlabelled blue objects. A randomly chosen object is known to be blue. Among these blue objects, what is the probability that it is labelled?`,good/(good+bad),`The condition restricts the sample to the ${good+bad} blue objects; ${good} are labelled. Divide ${good} by ${good+bad}.`,{category:'Conditional'}),
  numQ('conditional-without-replacement',`A bag contains ${red} red and ${blue} blue counters. Two counters are sampled without replacement. Probability that both are red?`,red/(red+blue)*(red-1)/(red+blue-1),`First red: ${red}/${red+blue}. After it is removed: ${red-1}/${red+blue-1}. Multiply.`,{category:'Conditional'}),
  numQ('independent-product',`Two independent quality checks have pass probabilities ${percent(p)} and ${percent(q)}. Probability both pass?`,p*q,`For defined independent events, multiply ${p} × ${q}.`,{category:'Independence'}),
  numQ('independent-condition',`A random event A has probability ${percent(p)}. Event B has nonzero probability and is independent of A. What is P(A given B)?`,p,`Independence means learning B occurred does not change A’s probability: ${p}.`,{category:'Independence'}),
  intQ('combination-count',`How many different unordered groups of ${k} items can be selected from ${n} distinct items?`,combination(n,k),`Use combinations ${n} choose ${k}, n!/[k!(n−k)!]. Order does not matter.`,'Combinations'),
  numQ('combination-hypergeometric',`A set has ${total} distinct tiles, ${marked} marked. Two different tiles are chosen uniformly. Probability both chosen tiles are marked?`,combination(marked,2)/combination(total,2),`Favourable unordered pairs: C(${marked},2). All unordered pairs: C(${total},2). Divide.`,{category:'Combinations'}),
  numQ('expected-delay',`A bus is delayed by exactly ${delay} minutes with probability ${percent(prob)}, otherwise zero. Expected delay in minutes?`,delay*prob,`Expected value = ${delay} × ${prob} + 0 × ${1-prob}.`,{unit:'min',precision:2,category:'Expected value'}),
  numQ('expected-number',`A process produces ${units} independent units, each with a probability ${percent(risk)} of needing rework. What is the expected number needing rework?`,units*risk,`Expected count = n × p = ${units} × ${risk}. This is a long-run average, not a guaranteed integer.`,{unit:'units',precision:2,category:'Expected value'}),
  numQ('misleading-intuition',`An independent fair binary generator has produced the same output five times consecutively. Probability that the next output differs?`,.5,'Previous independent outputs do not change the next fair probability. It remains 1/2.',{category:'Misleading intuition'}),
  numQ('conditional-base-rate',`A batch of 100 parts includes ${defects} faulty parts. A check flags ${flagDefective} faulty and ${flagSound} sound parts. Among flagged parts, what proportion are actually faulty?`,flagDefective/(flagDefective+flagSound),`The denominator is flagged parts only: ${flagDefective} faulty flags plus ${flagSound} sound flags. Divide ${flagDefective} by ${flagDefective+flagSound}.`,{category:'Conditional base rate'})
 ],rng);
}
function opticsQuestions(rng){
 const angle=rng.int(20,65),mirror=rng.int(15,80),f=rng.int(8,20),u=f*rng.pick([2,3,4]),fd=-rng.int(8,18),ud=rng.int(20,45),v=f*u/(u-f),vd=fd*ud/(ud-fd),theta=rng.int(25,55),index=rng.pick([1.33,1.5]),lambda=rng.int(450,650),distance=rng.int(1,3),slits=rng.pick([.2,.3,.4,.5,.6]),order=rng.int(1,4);
 return [
   numQ('reflection',`Light strikes a flat mirror at ${angle}° measured from its normal. What is the reflected angle measured from the normal?`,angle,'For specular reflection, incidence and reflection angles measured from the normal are equal.',{unit:'°',precision:1,category:'Ray optics'}),
   numQ('plane-mirror',`An object is ${mirror} cm in front of a plane mirror. How far apart are the object and its virtual image?`,2*mirror,`The image is equally far behind the mirror. Separation = 2 × ${mirror} cm.`,{unit:'cm',precision:2,category:'Image formation'}),
   numQ('converging-lens',`A thin converging lens has f = +${f} cm and real object distance u = ${u} cm. With 1/f = 1/u + 1/v and v positive for real images, find v.`,v,`1/v = 1/${f} − 1/${u}. Therefore v = ${v.toFixed(2)} cm, positive real image.`,{unit:'cm',precision:2,category:'Image formation'}),
   numQ('diverging-lens',`A thin diverging lens has f = ${fd} cm and real object distance u = ${ud} cm. With 1/f = 1/u + 1/v, find signed v (negative means virtual).`,vd,`v = f×u/(u−f) = ${vd.toFixed(2)} cm. Negative indicates virtual image on object side.`,{unit:'cm',precision:2,category:'Image formation'}),
   numQ('magnification',`For a thin converging lens, real object distance is ${u} cm and real image distance is ${v.toFixed(2)} cm. Calculate signed transverse magnification using m = −v/u.`,-Number(v.toFixed(2))/u,`Negative magnification means inverted; magnitude is image height divided by object height.`,{precision:3,category:'Image formation'}),
   numQ('refraction',`A ray travels from air (n = 1.00) into a medium of index ${index}, incident at ${theta}° to the normal. Use Snell’s law to find its refracted angle.`,Math.asin(Math.sin(theta*Math.PI/180)/index)*180/Math.PI,'n₁ sin θ₁ = n₂ sin θ₂; divide sin of incidence by the second index and take inverse sine in degrees.',{unit:'°',precision:1,category:'Ray optics'}),
   numQ('double-slit',`For a double-slit interference model in the small-angle regime, wavelength ${lambda} nm, screen distance ${distance} m and slit spacing ${slits} mm. Estimate fringe spacing using Δy ≈ λL/d; give mm.`,lambda*distance/slits*1e-3,`Convert nm and mm to metres, apply λL/d, then convert the result to mm.`,{unit:'mm',precision:3,category:'Wave interference'}),
   textQ('path-difference',`Two coherent waves start in phase and have equal amplitudes. Path difference is ${order}.5 wavelengths. Is the interference constructive or destructive?`,'destructive','A half-integer wavelength difference creates opposite phase, yielding destructive interference for equal amplitudes.','Wave interference'),
   manualQ('ray-diagram',`On paper, draw two principal rays for a converging thin lens when the object is farther than twice the focal length. Label both focal points and image location, then state orientation, size and real/virtual character.`,['One parallel ray refracts through the far focal point.','A central ray proceeds approximately straight in the thin-lens model.','The rays meet on the other side between F and 2F. Image is real, inverted and diminished.'],{category:'Ray diagram',diagram:'converging-object'}),
   manualQ('applications','Explain two real applications: how a camera lens places a focused image on its sensor, and how an anti-reflection coating can reduce some unwanted reflection by interference. Distinguish ray and wave models.', ['Camera lens focuses rays to a real image near the sensor; focus changes effective geometry.','A suitable optical coating causes some reflected waves to interfere destructively; wavelength/angle matter.','Do not claim all reflection disappears or every wavelength is cancelled.'],{category:'Practical applications'})
 ];
}
function titrationQuestions(rng){
 // Hypothetical classroom data only, no chemical handling instructions.
 const cStd=rng.pick([.08,.1,.12,.15]),sample=rng.pick([20,25,30]),base=rng.int(1700,2200)/100;
 const a=base,b=base+.05,c=base+.05,rough=base+1.15,mean=(a+b+c)/3,moles=cStd*mean/1000,concentration=moles/(sample/1000);
 const dataset=`Hypothetical supervised analysis data: an abstract monoprotic analyte reacts 1:1 with a standard solution of ${cStd.toFixed(3)} mol/L. Sample aliquot ${sample.toFixed(2)} mL. Labelled rough reading ${rough.toFixed(2)} mL; measured readings ${a.toFixed(2)}, ${b.toFixed(2)}, ${c.toFixed(2)} mL. The three non-rough readings agree pairwise within 0.10 mL. Keep unrounded values in calculations.`;
 const withFacts=(s)=>dataset+' '+s;
 const uncertainty=concentration*(.01+.05/mean+.03/sample);
 return [
  numQ('titre-mean',withFacts('Exclude the rough reading. Find the mean of the three concordant readings (mL).'),mean,'Average only the three labelled concordant non-rough readings.',{unit:'mL',precision:2,category:'Concordance'}),
  numQ('titre-conversion',withFacts('Express that mean in litres.'),mean/1000,'Divide millilitres by 1000 to obtain litres.',{unit:'L',precision:6,category:'Units'}),
  numQ('amount',withFacts('Calculate the amount of reacting standard substance in mol.'),moles,'Amount n = concentration × volume in litres.',{unit:'mol',precision:6,category:'Stoichiometry'}),
  numQ('concentration',withFacts('Calculate analyte concentration, assuming the stated 1:1 relationship.'),concentration,'In a 1:1 reaction, analyte amount equals reacting standard amount. Divide by the aliquot in litres.',{unit:'mol/L',precision:5,category:'Concentration'}),
  numQ('uncertainty',withFacts('For this paper exercise use a deliberately conservative linear sum: relative standard concentration uncertainty 1.0%, mean-volume absolute uncertainty 0.05 mL, aliquot-volume absolute uncertainty 0.03 mL. Find the absolute concentration uncertainty in mol/L.'),uncertainty,'Multiply concentration by (0.01 + 0.05/mean mL + 0.03/aliquot mL). This is the stated conservative model, not a universal uncertainty rule.',{unit:'mol/L',precision:6,category:'Uncertainty'})
 ];
}
// Fixed starter proposal, not a claim of approved catalogue scope.
// 17 Europe, 17 Asia, 15 Africa, 10 North America, 10 South America, 6 Oceania.
export const STARTER_75=Object.freeze(('IE GB FR ES PT DE IT NO SE FI DK PL CZ AT CH GR NL '+ 
 'JP KR CN MN IN PK BD NP TH VN PH KH LA MM BT KZ AE '+ 
 'EG MA DZ TN NG GH KE ET TZ UG RW SN NA BW ZM '+
 'CA US MX GT CU JM PA CR DO HT '+
 'BR AR CL PE CO EC UY PY BO VE '+
 'AU NZ PG FJ WS TO').trim().split(/\s+/));
const aliases={
 GB:['United Kingdom','UK','United Kingdom of Great Britain and Northern Ireland'],
 US:['United States','United States of America','USA','U.S.A.'],
 CZ:['Czech Republic'],TR:['Turkey','Türkiye'],CI:['Ivory Coast','Cote d Ivoire'],
 CD:['Democratic Republic of the Congo','Democratic Republic of Congo','DR Congo','DRC','Congo Kinshasa'],
 CG:['Republic of the Congo','Republic of Congo','Congo Brazzaville'],
 KR:['South Korea','Republic of Korea','ROK'],
 KP:['North Korea','Democratic People’s Republic of Korea','DPRK'],
 NR:['Nauru','Naoero'],PS:['Palestine','State of Palestine'],VA:['Holy See','Vatican City','Vatican City State'],
 CV:['Cape Verde','Cabo Verde'],MM:['Myanmar','Burma'],SZ:['Eswatini','Swaziland'],
 GM:['The Gambia','Gambia'],BS:['The Bahamas','Bahamas'],FM:['Federated States of Micronesia','Micronesia'],
 TL:['East Timor','Timor Leste'],RU:['Russia','Russian Federation'],VN:['Vietnam','Viet Nam'],
 LA:['Laos','Lao People’s Democratic Republic'],IR:['Iran','Islamic Republic of Iran'],
 SY:['Syria','Syrian Arab Republic'],TZ:['Tanzania','United Republic of Tanzania'],MD:['Moldova','Republic of Moldova'],
 BN:['Brunei','Brunei Darussalam'],BO:['Bolivia','Plurinational State of Bolivia'],VE:['Venezuela','Bolivarian Republic of Venezuela'],
 MK:['North Macedonia'],GW:['Guinea Bissau'],CF:['Central African Republic']
};
const ambiguities={ID:'MC',MC:'ID',RO:'TD',TD:'RO'};
export function normalizeName(value){return String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\./g,'').replace(/['’‘-]/g,' ').replace(/[^a-z0-9 ]/g,' ').trim().replace(/\s+/g,' ')}
export function flagAliases(row){
 const names=[row.name,row.officialName,...(aliases[row.code]||[])].filter(Boolean);
 if(/^Saint\b/i.test(row.name))names.push(row.name.replace(/^Saint\b/i,'St'));
 if(/^Saint\b/i.test(row.name))names.push(row.name.replace(/^Saint\b/i,'St.'));
 const set=new Set(names.map(normalizeName).filter(Boolean));
 // A bare Congo or Korea is intentionally ambiguous, even if a source's
 // short roster label uses it; no country's bare name gets automatic credit.
 for(const x of ['congo','korea'])set.delete(x);
 return [...set]
}
export function validateWorld(world){
 if(!Array.isArray(world)||world.length!==195)return false;
 const codes=new Set(world.map(r=>r.code));
 return codes.size===195&&world.filter(r=>r.membership==='member').length===193&&world.filter(r=>r.membership==='observer').length===2&&
 world.every(r=>typeof r.name==='string'&&r.name&&/^[A-Z]{2}$/.test(r.code)&&typeof r.region==='string'&&r.region)&&STARTER_75.length===75&&new Set(STARTER_75).size===75&&STARTER_75.every(c=>codes.has(c));
}
// A stable public practice fingerprint is useful for reproducing a key;
// it is deliberately not a security signature. The documentation manifest
// additionally hashes the exact reviewed dataset and flag SVG bytes with SHA256.
function fingerprint(value){let hash=2166136261;for(const c of JSON.stringify(value)){hash^=c.codePointAt(0);hash=Math.imul(hash,16777619)>>>0}return hash.toString(16).padStart(8,'0')}
export function buildFlagKey(world){
 if(!validateWorld(world))throw new Error('Complete reviewed 195-country game roster is required; incomplete datasets never run a full flag benchmark.');
 const by=new Map(world.map(r=>[r.code,r])),aliasOwners=new Map();
 for(const row of world)for(const a of flagAliases(row)){if(!aliasOwners.has(a))aliasOwners.set(a,new Set());aliasOwners.get(a).add(row.code)}
 const accepted=r=>flagAliases(r).filter(a=>aliasOwners.get(a)?.size===1).sort();
 const rows=world.slice().sort((a,b)=>a.code.localeCompare(b.code)).map(r=>({code:r.code,name:r.name,officialName:r.officialName||'',region:r.region,membership:r.membership,accepted:accepted(r),ambiguousWith:ambiguities[r.code]||null}));
 if(rows.some(r=>!r.accepted.length))throw new Error('Every flag needs at least one unambiguous accepted name.');
 const starterRegions=new Set(STARTER_75.map(c=>by.get(c).region));if(starterRegions.size!==6)throw new Error('Starter roster must span six documented regions');
 const version='flag-key-'+fingerprint({rows,starter:STARTER_75,aliasPolicy:'v1'});
 return {version,rows,starter:[...STARTER_75]}
}
function flagQuestions(p,world,rng){
 const key=buildFlagKey(world),by=new Map(key.rows.map(r=>[r.code,r])),pool=p.starter?key.starter.map(c=>by.get(c)):key.rows;
 return shuffled(pool,rng).slice(0,p.count).map(r=>({id:r.code,type:'flag',prompt:'Name the country associated with this flag.',flag:r.code,answer:r.name,accepted:r.accepted,ambiguousWith:r.ambiguousWith?by.get(r.ambiguousWith).accepted:[],solution:`Expected roster entry: ${r.name}.`+(r.ambiguousWith?' This practice artwork is visually close to another national flag; use an approved exact artwork key and assessor review for formal testing.':'')}));
}
export function validateElements(elements){
 return Array.isArray(elements)&&elements.length===118&&elements.every((e,i)=>e.number===i+1&&typeof e.symbol==='string'&&/^[A-Z][a-z]?$/.test(e.symbol)&&typeof e.name==='string'&&e.name)&&new Set(elements.map(e=>e.symbol)).size===118
}
export function elementKeyVersion(elements){if(!validateElements(elements))throw new Error('Complete element key is required.');return 'element-key-'+fingerprint(elements.map(e=>[e.number,e.symbol,e.name]))}
function elementQuestions(elements,rng){
 if(!validateElements(elements))throw new Error('A complete 118-element factual key is required.');
 return shuffled(elements,rng).map(e=>{const accepted=new Set([normalizeName(e.name)]);if(e.number===13){accepted.add('aluminium');accepted.add('aluminum')}if(e.number===55){accepted.add('caesium');accepted.add('cesium')}
 return {id:'element-'+e.number,type:'element',prompt:`Atomic number ${e.number}: enter element name AND chemical symbol.`,answer:e.name+' / '+e.symbol,accepted:[...accepted],symbol:e.symbol,solution:`Atomic number ${e.number} = ${e.name}, ${e.symbol}. Symbol capitalisation is significant.`}})
}
const ranks=['A','2','3','4','5','6','7','8','9','10','J','Q','K'],suits=['C','D','H','S'];
export const DECK=Object.freeze(suits.flatMap(s=>ranks.map(r=>r+s)));
function sequenceItems(p,rng){if(p.alphabet==='cards')return shuffled(DECK,rng);const max=p.alphabet==='binary'?1:9;return Array.from({length:p.length},()=>String(rng.int(0,max)))}
function signedGroups(p,rng){
 return Array.from({length:p.count},()=>{let values=null;for(let a=0;a<500;a++){const xs=Array.from({length:p.itemsPerRound},()=>rng.int(10,99)*(rng.int(0,1)?1:-1));if(xs.filter(x=>x<0).length>=2){values=xs;break}}
 if(!values)throw new Error('Use a different seed');return {values,answer:values.reduce((sum,n)=>sum+n,0)}})
}
function patterns(p,rng){const seen=new Set(),out=[];while(out.length<p.count){const hits=new Set(sampleInts(rng.int(12,13),p.gridSize**2,rng)),cells=Array.from({length:p.gridSize**2},(_,i)=>Number(hits.has(i))),key=cells.join('');if(!seen.has(key)){seen.add(key);out.push(cells)}}return out}
// Original neutral practice paragraphs. Entire passage is long enough that a
// fast one-minute typist will not run out of text; no copyrighted excerpts.
export const TYPING_PARAGRAPHS=Object.freeze([
 'The first page of a notebook can hold a surprising amount of useful information. Start with a clear heading, leave enough room for examples, and return to the page after a short break.',
 'A quiet workshop is not silent: a drawer opens, a pencil rolls, and a small clock marks the passing minutes. Each sound makes the space feel lived in without distracting from the work.',
 'Our route followed the river until a wooden sign pointed toward a narrow trail. We checked the weather, read the map, and agreed to turn back if the path became difficult.',
 'When a programme produces an unexpected answer, begin with a small example. Write down what should happen, observe what really happens, and change only one thing before testing again.',
 'The table was set for six people, but two more arrived before dinner. A little planning made it easy to add places, share the food fairly, and keep the kitchen tidy.',
 'The library has three long shelves beside a tall window. On a cloudy afternoon, the room remains bright enough to read, and the soft chairs make it hard to notice the time.',
 'A new skill rarely improves at the same speed every day. One session may feel smooth, while the next reveals a weak point. Careful feedback can make that uneven progress useful.',
 'A small model bridge rested on two blocks. We measured its length, inspected the joints, and compared the revised design with the original before making a final decision.',
 'The train left the platform at nine minutes past the hour. We had brought a packed lunch, a spare pencil, and a list of places to visit; the journey felt wonderfully simple.',
 'The sky changed from pale grey to blue as the clouds moved east. A few birds crossed the field, and a distant bell rang just as the first sunlight reached the wall.',
 'Good explanations often begin with a specific example. After the example is clear, describe the general principle and ask the learner to solve a problem they have not seen before.',
 'The organiser wrote a short list of tasks for the group. Everyone chose a role, agreed on a realistic deadline, and checked that necessary equipment would be ready before starting.',
 'A tiny plant appeared at the edge of a pot after several days. Instead of guessing what it needed, we checked the soil, looked at the leaves, and noted how the conditions changed.',
 'The art teacher asked for two drawings of the same object from different angles. Seeing the differences helped us understand the shape, rather than memorising one particular outline.',
 'A useful record includes the date, the result, and the circumstances of the attempt. It can show an improvement that a single final score would hide, especially when practice varies.',
 'There were no instructions on the outside of the box, so we looked inside for a printed guide. The parts were neatly organised, and each drawing showed exactly where a piece fitted.'
]);
export function typingPassage(rng){return shuffled(TYPING_PARAGRAPHS,rng).join(' ')}
export function createChallenge(id,seed,{world=[],elements=[],year=2026}={}){
 const p=getProtocol(id);if(!p)throw new Error('Unknown protocol');const seedText=String(seed??'').trim();if(!seedText||seedText.length>120)throw new Error('Provide a 1–120 character public practice seed');
 const rng=makeRng(p.generatorVersion+'|'+p.id+'|'+seedText);
 const common={protocolId:p.id,version:p.version,generatorVersion:p.generatorVersion,seed:seedText,kind:p.kind};
 if(p.kind==='sequence'||(p.kind==='protocol-only'&&p.alphabet))return {...common,sequence:sequenceItems(p,rng)};
 if(p.kind==='typing')return {...common,text:typingPassage(rng)};
 if(p.kind==='paced-sum')return {...common,groups:signedGroups(p,rng)};
 if(p.kind==='patterns')return {...common,patterns:patterns(p,rng)};
 if(p.kind==='questions'){
  let questions;
  if(p.min!==undefined)questions=Array.from({length:p.count},(_,i)=>{const a=rng.int(p.min,p.max),b=rng.int(p.min,p.max);return intQ('product-'+i,`${a} × ${b}`,a*b,`${a} × ${b} = ${a*b}.`,'Mental multiplication')});
  else if(p.range)questions=calendarQuestions(p,rng,year);
  else if(p.starter!==undefined)questions=flagQuestions(p,world,rng);
  else if(p.id==='i-periodic')questions=elementQuestions(elements,rng);
  else if(p.id==='i-probability')questions=probabilityQuestions(rng);
  else if(p.id==='i-optics')questions=opticsQuestions(rng);
  else if(p.id==='i-titration')questions=titrationQuestions(rng);
  else questions=getExtendedQuestions(p.id,rng);
  if(!questions||questions.length!==p.count)throw new Error('Missing or incomplete question generator');
  return {...common,questions,...(p.range==='year'?{year}:{}),...(p.starter!==undefined?{dataKey:buildFlagKey(world).version}:{}) ,...(p.id==='i-periodic'?{dataKey:elementKeyVersion(elements)}:{}) ,...(p.id==='k-morse'?{dataKey:MORSE_KEY_VERSION}:{})}
 }
 throw new Error('This protocol requires independent apparatus/observer and has no browser challenge.');
}
export function parseNumber(value){
 const s=String(value??'').trim();if(s.length>64||!s)return null;
 const decimal='[+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:[eE][+-]?\\d{1,2})?';
 const fraction=new RegExp('^('+decimal+')\\s*/\\s*('+decimal+')$'),one=new RegExp('^'+decimal+'$'),percent=new RegExp('^('+decimal+')\\s*%$');
 let n,m;if((m=s.match(fraction))){if(Number(m[2])===0)return null;n=Number(m[1])/Number(m[2])}
 else if((m=s.match(percent)))n=Number(m[1])/100;
 else if(one.test(s))n=Number(s);
 else return null;
 return Number.isFinite(n)?n:null;
}
export function scoreQuestion(q,input){
 const value=typeof input==='object'&&input!==null?String(input.answer??''):String(input??'');
 let correct=false,review=false;
 if(q.type==='manual')return {status:'review',correct:false,submitted:value.trim()!==''};
 if(q.type==='integer')correct=/^[+-]?\d+$/.test(value.trim())&&Number(value)===q.answer;
 else if(q.type==='number'){const n=q.unit&&value.includes('%')?null:parseNumber(value);correct=n!==null&&Math.abs(n-q.answer)<=q.tolerance}
 else if(q.type==='weekday'){const v=normalizeName(value);correct=v===normalizeName(q.answer)||v===normalizeName(q.answer.slice(0,3))}
 else if(q.type==='flag'){const v=normalizeName(value);correct=q.accepted.includes(v);review=!correct&&q.ambiguousWith.includes(v)}
 else if(q.type==='element'){const name=normalizeName(input?.name??''),symbol=String(input?.symbol??'').trim();correct=q.accepted.includes(name)&&symbol===q.symbol}
 else if(q.type==='text')correct=normalizeName(value)===normalizeName(q.answer);
 else if(q.type==='token')correct=value.trim()===q.answer;
 else if(q.type==='morse')correct=/^[.-]+$/.test(value.trim())&&value.trim()===q.answer;
 else if(q.type==='letter')correct=/^[A-Za-z0-9]$/.test(value.trim())&&value.trim().toUpperCase()===q.answer;
 else throw new Error('Unknown question type');
 return {status:correct?'correct':review?'review':'incorrect',correct}
}
export function scoreQuestions(challenge,responses,{elapsedMs=0,invalid=false}={}){
 const p=getProtocol(challenge.protocolId);if(!p||challenge.version!==p.version||challenge.generatorVersion!==p.generatorVersion||!Array.isArray(challenge.questions)||!Array.isArray(responses)||responses.length>challenge.questions.length)throw new Error('Mismatched practice challenge');
 const results=challenge.questions.map((q,i)=>scoreQuestion(q,responses[i]));
 const correct=results.filter(x=>x.correct).length,review=results.filter(x=>x.status==='review').length,total=results.length;
 const inTime=!p.seconds||(Number.isFinite(elapsedMs)&&elapsedMs>=0&&elapsedMs<=p.seconds*1000);
 const threshold=p.practiceScope&&!p.numericOnly?null:p.id==='i-probability'?8:p.id==='i-optics'?null:p.id==='i-titration'?null:total;
 const numericDiagnostic=threshold===null?null:!invalid&&inTime&&correct>=threshold&&review===0;
 return {correct,review,total,inTime,invalid,numericDiagnostic,verified:false,results}
}
function normalizeCard(token){
 const upper=String(token).trim().toUpperCase().replace(/♣/g,'C').replace(/♦/g,'D').replace(/♥/g,'H').replace(/♠/g,'S');
 return upper.startsWith('T')&&/^[T][CDHS]$/.test(upper)?'10'+upper.slice(1):upper
}
export function scoreSequence(challenge,response,{studyMs,recallMs,invalid=false}={}){
 const p=getProtocol(challenge.protocolId);if(!p||challenge.version!==PROTOCOL_VERSION||!challenge.sequence||p.kind!=='sequence')throw new Error('Mismatched sequence challenge');
 const text=String(response??'');const tokens=p.alphabet==='cards'?text.trim().split(/[\s,]+/).filter(Boolean).map(normalizeCard):text.replace(/\s/g,'').split('');
 const expected=challenge.sequence,correct=expected.filter((x,i)=>x===tokens[i]).length,exact=tokens.length===expected.length&&correct===expected.length;
 const studyOk=Number.isFinite(studyMs)&&studyMs>=0&&(p.strictStudy?studyMs<p.studySeconds*1000:studyMs<=p.studySeconds*1000),recallOk=Number.isFinite(recallMs)&&recallMs>=0&&recallMs<=p.recallSeconds*1000;
 return {correct,total:expected.length,submittedLength:tokens.length,firstError:expected.findIndex((x,i)=>x!==tokens[i]),exact,studyOk,recallOk,invalid,numericDiagnostic:!invalid&&studyOk&&recallOk&&exact,requiredAttempts:p.requiredAttempts,verified:false}
}
export function scorePatterns(challenge,responses,invalid=false){
 const p=getProtocol(challenge.protocolId);if(!p||challenge.version!==PROTOCOL_VERSION||p.kind!=='patterns'||!Array.isArray(challenge.patterns)||!Array.isArray(responses)||responses.length>challenge.patterns.length)throw new Error('Mismatched pattern challenge');
 const rows=challenge.patterns.map((pattern,i)=>Array.isArray(responses[i])&&responses[i].length===pattern.length&&pattern.every((b,k)=>b===responses[i][k]));
 const correct=rows.filter(Boolean).length;return {correct,total:rows.length,rows,invalid,numericDiagnostic:!invalid&&correct>=11,verified:false}
}
export function scoreSignedGroups(challenge,responses,invalid=false){
 if(challenge.version!==PROTOCOL_VERSION||!Array.isArray(challenge.groups)||challenge.protocolId!=='m-signedsum'||!Array.isArray(responses)||responses.length>challenge.groups.length)throw new Error('Mismatched sum challenge');
 const rows=challenge.groups.map((g,i)=>/^[+-]?\d+$/.test(String(responses[i]??'').trim())&&Number(responses[i])===g.answer);
 const correct=rows.filter(Boolean).length;return {correct,total:rows.length,rows,invalid,numericDiagnostic:!invalid&&correct>=8,verified:false}
}
export function scoreTyping(target,typed,{elapsedMs=60000,rawAttempts=null,rawCorrect=null,invalid=false}={}){
 const a=String(target),b=String(typed);let correct=0;for(let i=0;i<b.length;i++)if(i<a.length&&b[i]===a[i])correct++;
 const accuracy=b.length?correct/b.length*100:0,wpm=Number.isFinite(elapsedMs)&&elapsedMs>0?correct/5/(elapsedMs/60000):0;
 const rawAccuracy=Number.isInteger(rawAttempts)&&rawAttempts>0&&Number.isInteger(rawCorrect)&&rawCorrect>=0&&rawCorrect<=rawAttempts?rawCorrect/rawAttempts*100:null;
 const full=elapsedMs===60000;
 return {correct,entered:b.length,accuracy,wpm,rawAccuracy,full,invalid,numericDiagnostic:full&&!invalid&&wpm>=100&&accuracy>=98,verified:false}
}
function quantile(sorted,q){const position=(sorted.length-1)*q,lo=Math.floor(position),hi=Math.ceil(position);return sorted[lo]+(sorted[hi]-sorted[lo])*(position-lo)}
// Only aggregates already classified, observed raw records. It cannot certify
// apparatus timing or decide whether a participant anticipated the signal.
export function scoreReactionSessions(sessions){
 if(!Array.isArray(sessions)||sessions.length!==2)throw new Error('Exactly two independently observed sessions required');
 const out=sessions.map(rows=>{
  if(!Array.isArray(rows)||!rows.every(r=>r&&typeof r.valid==='boolean'&&(r.valid?Number.isFinite(r.ms)&&r.ms>0:typeof r.exclusionReason==='string'&&r.exclusionReason.trim())))throw new Error('Malformed preclassified trial record');
  const valid=rows.filter(r=>r.valid).map(r=>r.ms).sort((a,b)=>a-b);
  return {valid:valid.length,excluded:rows.length-valid.length,median:valid.length?quantile(valid,.5):null,iqr:valid.length?quantile(valid,.75)-quantile(valid,.25):null,numericMeets:valid.length>=30&&quantile(valid,.5)<180}
 });
 return {sessions:out,numericDiagnostic:out.every(x=>x.numericMeets),verified:false}
}
// Centiseconds FROM confirmed judged results, penalties already applied.
export function scoreCubeAverage(results,thresholdSeconds){
 if(!Array.isArray(results)||results.length!==5||!Number.isFinite(thresholdSeconds)||thresholdSeconds<=0||thresholdSeconds>=600)throw new Error('Expected five WCA-confirmed results and an under-ten-minute benchmark');
 const n=results.map(x=>{if(x==='DNF'||x==='DNS')return Infinity;if(!Number.isInteger(x)||x<=0||x>=60000)throw new Error('Use adjudicated positive centiseconds below ten minutes, or DNF/DNS');return x}).sort((a,b)=>a-b);
 if(n.filter(x=>x===Infinity).length>1)return {result:'DNF',averageCs:null,numericDiagnostic:false,verified:false};
 const averageCs=Math.round((n[1]+n[2]+n[3])/3);
 return {result:'time',averageCs,averageSeconds:averageCs/100,numericDiagnostic:averageCs<thresholdSeconds*100,verified:false}
}
