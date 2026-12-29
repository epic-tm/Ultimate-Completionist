/* V3 additive, deterministic original educational practice. No server, official questions or score certification. */
(function(g){
 'use strict';
 const ids={physics:'lc2028:physics:resistor-networks',chemistry:'lc2028:chemistry:limiting-yield',maths:'lc2028:maths:quadratic-graphs'};
 const phaseNames=['guided','independent','assessA','assessB','retention'],N=40,key='uc-master-academics-validated-variants-v1';
 const units=['Ω','kΩ','A','mA','V','mV','W','mW','g','kg','mol','mmol','%'],unitsFor=id=>id===ids.physics?units.slice(0,8):id===ids.chemistry?units.slice(8):[];
 const fmt=n=>String(Number(n.toPrecision(7))), display=n=>Number.isInteger(n)?String(n):n.toPrecision(4);
 // Relative tolerance permits 4 sig figs; exact integer/half coefficients still need correct magnitude.
 const near=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=Math.max(1e-10,Math.abs(b)*0.00055);
 const hash=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
 const field=(label,value,unit=null,mistakes=[])=>({label,value,unit,mistakes:mistakes.filter(m=>Number.isFinite(m.value)&&!near(m.value,value))});
 const wrong=(value,text)=>({value,text});
 const choice=(prompt,correct,distractors,why,seed)=>{
  const all=[correct,...distractors];const shift=hash(seed)%all.length;
  return {prompt,choices:all.map((_,i)=>({id:String((i+shift)%all.length),label:all[(i+shift)%all.length]})),correct:'0',why};
 };
 const question=(topic,phase,family,p,desc,fields,c,steps,hint)=>{
  if(fields.some(f=>!Number.isFinite(f.value)))throw Error('Nonfinite result');
  return {id:topic+':'+phase+':'+family+':'+p.i,topic,phase,family,p,desc,fields,concept:c,steps,hint};
 };
 const mk=(topic,phase,family,p,desc,fields,prompt,correct,bad,why,steps,hint)=>question(topic,phase,family,p,desc,fields,choice(prompt,correct,bad,why,topic+':'+phase+':'+p.i),steps,hint);
 const seq=(i,offset,len)=>((i*offset)%len+len)%len;
 function physics(phase,family,i){
  // Ideal ohmic, low-voltage mathematical models only. Distinct tuple via i-dependent resistor values.
  const a=20+i*2,b=35+seq(i,7,67),r=12+seq(i,11,43),v=(3+seq(i,3,14))/2;
  const p={i,a,b,r,v};
  const u=(x,unit)=>fmt(x)+' '+unit;
  if(family==='series'){
   const t=a+b,I=v/t;
   return mk(ids.physics,phase,family,p,'An ideal '+u(v,'V')+' source supplies two ohmic resistors, '+u(a,'Ω')+' and '+u(b,'Ω')+', connected in series. Find total resistance and current in amperes.',
    [field('Total resistance',t,'Ω',[wrong(a*b/(a+b),'That is the parallel formula; these resistors share one current path.')]),field('Supply current',I,'A',[wrong(v/a,'Use total resistance, not a single resistor.'),wrong(I*1000,'This is the value in milliamperes. The requested unit is amperes.')])],
    'Why does total resistance add?','The same current flows through both; potential differences add.',['Each resistor has the full source voltage.','Currents divide at the series connection.','The smaller resistor determines all resistance.'],
    'For series, V=I R₁+I R₂=I(R₁+R₂).',[ 'Rtotal='+a+'+'+b+'='+fmt(t)+' Ω.','I=V/R='+fmt(v)+'/'+fmt(t)+'='+fmt(I)+' A.','Check: both voltage drops sum to '+fmt(v)+' V.'],'One path means add resistance before using I=V/R.');
  }
  if(family==='parallel'){
   const t=1/(1/a+1/b),I=v/a+v/b;const convert=i%2===0;
   return mk(ids.physics,phase,family,p,'Two resistors '+u(a,'Ω')+' and '+u(b,'Ω')+' are connected in parallel across an ideal '+(convert?u(v*1000,'mV'):u(v,'V'))+' source. Find equivalent resistance and total current in amperes.',
    [field('Equivalent resistance',t,'Ω',[wrong(a+b,'That is the series sum. In parallel both branches share voltage.')]),field('Total current',I,'A',[wrong(v/a,'Include the current in both branches.'),wrong(I*1000,'Convert mV to V before using Ohm’s law, and report A.')])],
    'Which relationship holds at the junction?','Source current equals the sum of branch currents.',['Source current equals each branch current.','Branch voltages must add to source voltage.','Resistance is larger than both branch resistances.'],
    'Charge conservation at a junction gives Itotal=I₁+I₂; branches share source voltage.',[convert?'Convert '+fmt(v*1000)+' mV ÷1000='+fmt(v)+' V.':'Voltage is already in volts.','Rparallel=1/(1/'+a+'+1/'+b+')='+fmt(t)+' Ω.','I='+fmt(v)+'/'+a+'+'+fmt(v)+'/'+b+'='+fmt(I)+' A.','Rparallel must be less than either positive branch resistance.'],'Find branch currents separately, then add; both branches have the same voltage.');
  }
  if(family==='mixed'){
   const t=a+b*r/(b+r),I=v/t,Vp=I*(b*r/(b+r));
   return mk(ids.physics,phase,family,p,'A '+u(a,'Ω')+' resistor is in series with a parallel pair of '+u(b,'Ω')+' and '+u(r,'Ω')+'. The ideal supply is '+u(v*1000,'mV')+'. Find total resistance and the potential difference across the parallel pair in volts.',
    [field('Total resistance',t,'Ω',[wrong(a+b+r,'Only the first resistor is in series; simplify the parallel pair first.'),wrong(1/(1/a+1/b+1/r),'The three resistors are not all parallel.')]),field('Voltage across pair',Vp,'V',[wrong(v,'The series resistor also has a voltage drop.'),wrong(I*a,'That is the voltage across the series resistor, not the pair.')])],
    'How do you simplify this circuit?','Replace the parallel pair by its equivalent, then add the series resistor.',['Add all three directly.','Use the reciprocal sum of all three.','Divide the supply voltage equally across all resistors.'],
    'The parallel branches share their own voltage, not necessarily the supply voltage.', ['Convert '+fmt(v*1000)+' mV='+fmt(v)+' V.','Rp='+b+'×'+r+'/('+b+'+'+r+')='+fmt(b*r/(b+r))+' Ω.','Rtotal='+a+'+Rp='+fmt(t)+' Ω.','I='+fmt(v)+'/'+fmt(t)+'='+fmt(I)+' A.','Vp=I Rp='+fmt(Vp)+' V; Vp+I×Rseries='+fmt(v)+' V.'],'Find the parallel equivalent first, then use the total current and voltage split.');
  }
  if(family==='inverse'){
   // Rounded displayed current values are exact finite decimals generated from chosen branch currents.
   const i1=(20+i)/1000,i2=(15+seq(i,17,101))/1000,V=v,It=i1+i2,R2=V/i2;
   p.i1=i1;p.i2=i2;p.It=It;p.V=V;
   return mk(ids.physics,phase,family,p,'Two parallel branches share '+u(V,'V')+'. The supply current is '+u(It*1000,'mA')+' and branch 1 carries '+u(i1*1000,'mA')+'. Determine the current in branch 2 (A) and its resistance (Ω).',
    [field('Branch 2 current',i2,'A',[wrong(It,'That is the total, not the remaining branch.'),wrong(i2*1000,'Convert mA into A.')]),field('Branch 2 resistance',R2,'Ω',[wrong(V/It,'This is the equivalent resistance of both branches.'),wrong(V/i1,'This is the resistance of branch 1.')])],
    'Which conservation principle supplies the missing branch current?','Current into the junction equals current out.',['Voltage is split equally between parallel branches.','Resistance is conserved at a junction.','Current must increase through each resistor.'],
    'Current conservation follows from charge conservation at the junction.', ['I₂=Itotal−I₁='+fmt(It*1000)+'−'+fmt(i1*1000)+'='+fmt(i2*1000)+' mA.','Convert I₂='+fmt(i2)+' A.','Both branches share '+fmt(V)+' V.','R₂=V/I₂='+fmt(V)+'/'+fmt(i2)+'='+fmt(R2)+' Ω.'],'Subtract branch 1 current from the total; then apply Ohm’s law to branch 2.');
  }
  const I=v/(a+b),Vb=I*b,P=I*I*b;
  return mk(ids.physics,phase,'power',p,'An ideal '+u(v,'V')+' source supplies '+u(a,'Ω')+' and '+u(b,'Ω')+' in series. Calculate the potential difference across the '+u(b,'Ω')+' resistor and its power in watts.',
   [field('Voltage across second resistor',Vb,'V',[wrong(v,'That is the total supply voltage.'),wrong(I*a,'You calculated the first resistor voltage.')]),field('Power in second resistor',P,'W',[wrong(v*I,'This is total source power.'),wrong(I*b,'Voltage is not power.'),wrong(P*1000,'This is the value in mW, not W.')])],
   'Which current is used to calculate power in either series resistor?','The same supply current through both.',['Half the supply current.','The current from the parallel resistance formula.','A resistor current independent of the source.'],
   'Series has one current path; the power of each resistor is I²R.', ['Rtotal='+fmt(a+b)+' Ω; I='+fmt(v)+'/'+fmt(a+b)+'='+fmt(I)+' A.','V₂=I×'+b+'='+fmt(Vb)+' V.','P₂=I²×'+b+'='+fmt(P)+' W (or V₂I).','Power is energy transferred per second; total supply power is the sum of component powers.'],'Use the total current, then V=IR and P=VI for the specified resistor.');
 }
 const reactions=[
  {eq:'CaCO₃ + 2HCl → CaCl₂ + CO₂ + H₂O',A:'CaCO₃',B:'HCl',product:'CO₂',a:1,b:2,c:1,MA:100,MB:36.5,MP:44},
  {eq:'2Mg + O₂ → 2MgO',A:'Mg',B:'O₂',product:'MgO',a:2,b:1,c:2,MA:24.3,MB:32,MP:40.3},
  {eq:'2NaHCO₃ + CaCl₂ → CaCO₃ + 2NaCl + CO₂ + H₂O',A:'NaHCO₃',B:'CaCl₂',product:'CaCO₃',a:2,b:1,c:1,MA:84,MB:111,MP:100}
 ];
 function chemistry(phase,family,i){
  const rx=reactions[i%reactions.length],extent=(15+i)/1000,ratio=1.2+seq(i,7,17)/20,limitA=i%2===0,nA=rx.a*extent*(limitA?1:ratio),nB=rx.b*extent*(limitA?ratio:1);
  // Treat displayed quantities as exact mathematical inputs to avoid hidden rounding.
  const mA=nA*rx.MA,mB=nB*rx.MB,product=extent*rx.c,mp=product*rx.MP,excess=limitA?nB-rx.b*extent:nA-rx.a*extent,limit=limitA?rx.A:rx.B,other=limitA?rx.B:rx.A;
  const p={i,rx,nA,nB,mA,mB,extent,limitA,product,mp,excess};
  const method=()=>['Which reactant limits the theoretical yield?',limit+' (smaller n/coefficient)',[other+' (larger n/coefficient)','Neither, because both are consumed equally.','The limiting reagent is determined by mass alone.'],limit+' has the smaller available amount per balanced coefficient.'];
  const work=['Compare n('+rx.A+')/'+rx.a+'='+fmt(nA/rx.a)+' and n('+rx.B+')/'+rx.b+'='+fmt(nB/rx.b)+' mol.','The smaller extent is '+fmt(extent)+' mol; '+limit+' limits.','Product amount = '+rx.c+'×'+fmt(extent)+'='+fmt(product)+' mol.'];
  if(family==='moles'){
   return mk(ids.chemistry,phase,family,p,rx.eq+'. In a hypothetical calculation, '+fmt(nA*1000)+' mmol '+rx.A+' and '+fmt(nB*1000)+' mmol '+rx.B+' are available. Find maximum '+rx.product+' amount in mol and amount of excess reactant remaining (mol).',
    [field('Theoretical product amount',product,'mol',[wrong(product*1000,'You may have retained mmol instead of mol.'),wrong(nA,'Product follows the balanced coefficients, not always the initial amount of A.')]),field('Excess reagent remaining',excess,'mol',[wrong(limitA?nB:nA,'Subtract the amount of the excess reagent consumed.'),wrong(excess*1000,'Convert mmol to mol.')])],
    ...method(),['Convert initial mmol to mol: '+fmt(nA)+' mol and '+fmt(nB)+' mol.',...work,'Excess '+other+': initial amount − coefficient×extent = '+fmt(excess)+' mol.'],'Divide each available mole amount by its coefficient, then use the smaller extent.');
  }
  if(family==='mass'){
   return mk(ids.chemistry,phase,family,p,rx.eq+'. Given '+fmt(mA)+' g '+rx.A+' and '+fmt(mB)+' g '+rx.B+', find the reaction extent in mol and theoretical product mass in grams. Use molar masses '+rx.A+'='+rx.MA+', '+rx.B+'='+rx.MB+', '+rx.product+'='+rx.MP+' g/mol. This is a calculation, not a laboratory procedure.',
    [field('Reaction extent',extent,'mol',[wrong(Math.min(nA,nB),'Compare mole amount per coefficient, not smallest mole count.'),wrong(extent*1000,'Reaction extent is requested in mol.')]),field('Theoretical product mass',mp,'g',[wrong(product,'This is product amount in mol; multiply by molar mass.'),wrong(mp/1000,'Result requested in grams.')])],
    ...method(),['n=m/M: '+fmt(mA)+'/'+rx.MA+'='+fmt(nA)+' mol; '+fmt(mB)+'/'+rx.MB+'='+fmt(nB)+' mol.',...work,'m(product)='+fmt(product)+'×'+rx.MP+'='+fmt(mp)+' g.'],'Convert grams to moles before applying coefficients, then multiply product moles by product molar mass.');
  }
  const pct=58+seq(i,9,38),actual=mp*pct/100;p.pct=pct;p.actual=actual;
  if(family==='yield'){
   return mk(ids.chemistry,phase,family,p,rx.eq+'. Start from '+fmt(nA)+' mol '+rx.A+' and '+fmt(nB)+' mol '+rx.B+'. Product molar mass is '+rx.MP+' g/mol. A hypothetical measured product mass is '+fmt(actual)+' g. Find theoretical product mass and percentage yield.',
    [field('Theoretical product mass',mp,'g',[wrong(actual,'The measured mass is actual yield, not theoretical.'),wrong(product,'Multiply product amount by molar mass.')]),field('Percentage yield',pct,'%',[wrong(10000/pct,'You may have inverted actual/theoretical.'),wrong(pct/100,'Multiply the fraction by 100 for percentage.')])],
    ...method(),[...work,'Theoretical mass='+fmt(product)+'×'+rx.MP+'='+fmt(mp)+' g.','Percentage yield=actual/theoretical×100='+fmt(actual)+'/'+fmt(mp)+'×100='+pct+'%.'],'Find theoretical product from the limiting reagent before dividing actual by theoretical.');
  }
  // Unknown amount of excess reagent given a target theoretical product, and independent yield interpretation.
  const requiredA=rx.a*extent,requiredB=rx.b*extent,excessInitial=requiredB*ratio,Mremaining=(excessInitial-requiredB)*rx.MB;
  p.requiredA=requiredA;p.requiredB=requiredB;p.excessInitial=excessInitial;p.Mremaining=Mremaining;
  return mk(ids.chemistry,phase,'inverse',p,rx.eq+'. Assume '+fmt(product)+' mol '+rx.product+' is the theoretical yield and '+rx.A+' is limiting. Initially '+fmt(excessInitial)+' mol '+rx.B+' is present. Find the minimum initial amount of '+rx.A+' in mol and mass of '+rx.B+' remaining in grams (molar mass '+rx.MB+' g/mol).',
   [field('Initial limiting reagent amount',requiredA,'mol',[wrong(product,'Use the product-to-reactant coefficient ratio.'),wrong(extent,'Extent must be multiplied by reactant coefficient.')]),field('Mass of excess remaining',Mremaining,'g',[wrong(excessInitial*rx.MB,'Subtract the amount consumed first.'),wrong((excessInitial-requiredB),'This is mol, not mass.')])],
   'Why can product amount determine consumed reactant amount?','The balanced equation fixes the mole ratios.',['All reactions consume equal masses.','Product and reactant amounts must be equal.','Percentage yield fixes the coefficient ratio.'],
   'A balanced equation fixes stoichiometric mole proportions, not equal masses.', ['Extent = product mol/'+rx.c+'='+fmt(extent)+' mol.','n('+rx.A+')='+rx.a+'×extent='+fmt(requiredA)+' mol.','Consumed '+rx.B+'='+rx.b+'×extent='+fmt(requiredB)+' mol.','Remainder='+fmt(excessInitial)+'−'+fmt(requiredB)+'='+fmt(excessInitial-requiredB)+' mol.','Mass remaining='+fmt(excessInitial-requiredB)+'×'+rx.MB+'='+fmt(Mremaining)+' g.'],'Work backwards from product amount to extent, then coefficients.');
 }
 function polynomial(a,b,c){return (a===1?'':a===-1?'−':fmt(a))+'x²'+(b<0?' − ':' + ')+fmt(Math.abs(b))+'x'+(c<0?' − ':' + ')+fmt(Math.abs(c))}
 function maths(phase,family,i){
  const a=(i%2===0?1:-1)*(1+seq(i,7,6)),h=(i-96)/4,base=(3+seq(i,13,29)),k=family==='discriminant'?(i%3===0?0:i%3===1?base:-base):(i%2===0?-1:1)*base,b=-2*a*h,c=a*h*h+k;
  const p={i,a,h,k,b,c};
  const sense=a>0?'minimum':'maximum',range=a>0?'y ≥ '+fmt(k):'y ≤ '+fmt(k);
  if(family==='vertex'){
   return mk(ids.maths,phase,family,p,'Complete the square for f(x) = '+polynomial(a,b,c)+'. Find the turning-point coordinates (h,k) and identify its range. Answers are unitless.',
    [field('h coordinate',h,null,[wrong(-h,'Check the sign in h=−b/(2a).'),wrong(-b/2,'Divide by 2a, not just 2.')]),field('k coordinate',k,null,[wrong(c,'That is f(0), not the vertex value.'),wrong(a*h*h+c,'Include the bx term when substituting.')])],
    'Which range follows from the sign of a? ',range,[a>0?'y ≤ '+fmt(k):'y ≥ '+fmt(k),'All real values of y','y = '+fmt(h)],
    'The square is nonnegative; with '+(a>0?'positive':'negative')+' leading coefficient, the vertex gives the '+sense+'.',
    ['h=−b/(2a)=−('+fmt(b)+')/(2×'+fmt(a)+')='+fmt(h)+'.','k=f(h)='+fmt(a)+'×('+fmt(h)+')²+('+fmt(b)+')×('+fmt(h)+')+'+fmt(c)+'='+fmt(k)+'.','Completed form: '+fmt(a)+'(x−('+fmt(h)+'))²+('+fmt(k)+').','Axis x='+fmt(h)+'; range '+range+'.'],'Find h using −b/(2a) and then evaluate f(h).');
  }
  if(family==='roots'){
   const d=(1+seq(i,5,13))/2,r1=h-d,r2=h+d,K=-a*d*d,B=b,C=a*h*h+K;
   p.d=d;p.r1=r1;p.r2=r2;p.rootK=K;p.rootC=C;
   return mk(ids.maths,phase,family,p,'Sketch f(x) = '+polynomial(a,B,C)+' by completing the square. Find the smaller and larger x-intercept. Then identify the symmetry axis.',
    [field('Smaller x-intercept',r1,null,[wrong(h,'That is the symmetry axis, not a root.'),wrong(r2,'This is the larger root.')]),field('Larger x-intercept',r2,null,[wrong(h,'This is the vertex x-coordinate.'),wrong(r1,'This is the smaller root.')])],
    'What is the symmetry axis?','x = '+fmt(h),['x = '+fmt(r1),'x = '+fmt(r2),'y = '+fmt(h)],
    'The axis passes through the midpoint of the two x-intercepts.',
    ['Complete square: '+fmt(a)+'(x−('+fmt(h)+'))²+('+fmt(K)+').','Set f(x)=0. (x−('+fmt(h)+'))²='+fmt(d*d)+'.','x='+fmt(h)+' ± '+fmt(d)+'.','Roots '+fmt(r1)+' and '+fmt(r2)+'; axis x='+fmt(h)+'.','Vertex at ('+fmt(h)+', '+fmt(K)+'), y-intercept '+fmt(C)+'.'],'Set completed-square expression to zero; take both square roots.');
  }
  if(family==='reconstruct'){
   const offset=1+seq(i,3,9),x=h+offset,y=a*offset*offset+k;p.offset=offset;p.x=x;p.y=y;
   return mk(ids.maths,phase,family,p,'A quadratic has turning point ('+fmt(h)+', '+fmt(k)+') and passes through ('+fmt(x)+', '+fmt(y)+'). Find leading coefficient a and constant term c in ax²+bx+c.',
    [field('Leading coefficient a',a,null,[wrong((y-k)/offset,'The horizontal displacement is squared.'),wrong(-a,'Check the sign of y−k.')]),field('Constant term c',c,null,[wrong(k,'This is the vertex y-coordinate, not necessarily f(0).'),wrong(a*h*h,'Add the vertical offset k.')])],
    'Which form uses the known turning point directly?','f(x)=a(x−h)²+k',['f(x)=a(x+h)²+k','f(x)=a(x−k)²+h','f(x)=a(x−h)+k'],
    'Completed-square form directly identifies the turning point.',
    ['Using f(x)=a(x−h)²+k, substitute the extra point.','a=(y−k)/(x−h)²=('+fmt(y)+'−('+fmt(k)+'))/('+fmt(offset)+'²)='+fmt(a)+'.','Expand: f(x)='+fmt(a)+'x²+('+fmt(b)+')x+('+fmt(c)+'); c='+fmt(c)+'.','Check c=f(0)=a h²+k.'],'Use the vertex form, substitute the second point and solve for a.');
  }
  const D=b*b-4*a*c;
  return mk(ids.maths,phase,'discriminant',p,'For f(x) = '+polynomial(a,b,c)+', calculate the discriminant and the x-coordinate of the turning point. Then identify the number of real x-intercepts.',
   [field('Discriminant',D,null,[wrong(b*b+4*a*c,'The discriminant is b² minus 4ac.'),wrong(c,'That is the y-intercept coefficient.')]),field('Turning-point x-coordinate',h,null,[wrong(-h,'Check the sign in −b/(2a).')])],
   'Interpret the discriminant.',D>0?'Positive: two distinct real roots.':D<0?'Negative: no real roots.':'Zero: one distinct real root.',
   ['A discriminant always equals the vertex height.','Every quadratic has two distinct real intercepts.',D>0?'Negative: no real roots.':'Positive: two distinct real roots.'],
   'The discriminant controls the sign of the quantity under the square root in the quadratic formula.',
   ['D=b²−4ac=('+fmt(b)+')²−4×('+fmt(a)+')×('+fmt(c)+')='+fmt(D)+'.','D '+(D>0?'>0: two distinct real roots.':D<0?'<0: no real roots.':'=0: one distinct real root.'),'h=−b/(2a)='+fmt(h)+'.','Graph check: leading coefficient '+fmt(a)+' and turning point ('+fmt(h)+', '+fmt(k)+').'],'Compute b²−4ac, then interpret its sign.');
 }
 const families={
  physics:{guided:['series','parallel'],independent:['mixed','parallel'],assessA:['inverse'],assessB:['power'],retention:['mixed','inverse','power','parallel']},
  chemistry:{guided:['moles','mass'],independent:['mass','moles'],assessA:['yield'],assessB:['inverse'],retention:['moles','mass','yield','inverse']},
  maths:{guided:['vertex'],independent:['vertex','roots'],assessA:['roots'],assessB:['reconstruct','discriminant'],retention:['vertex','roots','reconstruct','discriminant']}
 };
 const builders={physics,chemistry,maths};
 const banks=Object.fromEntries(Object.entries(ids).map(([domain,id])=>[id,Object.fromEntries(phaseNames.map((phase,j)=>[phase,Array.from({length:N},(_,i)=>{const k=j*N+i,opts=families[domain][phase],f=opts[i%opts.length];return builders[domain](phase,f,k)})]))]));
 // Frozen data prevents unintended mutation during session.
 const freeze=o=>{if(o&&typeof o==='object'&&!Object.isFrozen(o)){Object.freeze(o);for(const v of Object.values(o))freeze(v)}return o};freeze(banks);
 function number(value){return g.UCCircularMotion?.number?g.UCCircularMotion.number(value):parse(value)}
 function parse(value){const s=String(value??'').trim();if(!s||s.length>80)return null;let n;if(/^[-+]?\d+(?:\.\d+)?\s*\/\s*[-+]?\d+(?:\.\d+)?$/.test(s)){const [a,b]=s.split('/').map(Number);if(!b)return null;n=a/b}else if(/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+)?$/.test(s))n=Number(s);else return null;return Number.isFinite(n)?n:null}
 function grade(q,entries,selected){
  if(!q||!Array.isArray(entries)||entries.length!==q.fields.length)return {invalid:'Complete all fields.'};
  const numeric=entries.map(e=>number(e.value));
  if(numeric.some(n=>n===null))return {invalid:'Enter every numeric field as a valid number or fraction.'};
  if(q.fields.some((f,i)=>f.unit&&!unitsFor(q.topic).includes(entries[i].unit)))return {invalid:'Select the requested unit for each measurement.'};
  if(!q.concept.choices.some(c=>c.id===selected))return {invalid:'Choose the reasoning statement.'};
  const parts=q.fields.map((f,i)=>{
   const n=numeric[i],valueOK=near(n,f.value),unitOK=!f.unit||entries[i].unit===f.unit;
   let text=valueOK?'Numeric value matches.':(f.mistakes.find(m=>near(n,m.value))?.text||'Number does not match; review the conversion, selected method and substitution.');
   if(!valueOK)text+=' This is a possible error pattern, not a diagnosis of your working.';
   if(!unitOK)text+=' Dimension/unit: expected '+f.unit+', not '+entries[i].unit+'.';
   return {label:f.label,valueOK,unitOK,text};
  });
  const conceptOK=selected===q.concept.correct,correct=parts.every(r=>r.valueOK&&r.unitOK)&&conceptOK;
  return {correct,parts,conceptOK,score:correct?1:(parts.some(r=>r.valueOK)||conceptOK?0.5:0)};
 }
 function empty(){return {version:1,topics:Object.fromEntries(Object.values(ids).map(id=>[id,{next:Object.fromEntries(phaseNames.map(p=>[p,0])),verifiedAt:0,retainedAt:0}]))}}
 function read(storage){
  const out=empty();try{const x=JSON.parse(storage.getItem(key));if(x?.version!==1||!x.topics)return out;
   for(const id of Object.values(ids)){const r=x.topics[id],d=out.topics[id];if(!r)continue;for(const p of phaseNames)if(Number.isInteger(r.next?.[p])&&r.next[p]>=0&&r.next[p]<=N)d.next[p]=r.next[p];for(const k of ['verifiedAt','retainedAt'])if(Number.isFinite(r[k])&&r[k]>=0&&r[k]<=Date.now())d[k]=r[k]}return out;
  }catch{return out}
 }
 function write(storage,cursor){try{storage.setItem(key,JSON.stringify(cursor));return true}catch{return false}}
 function issue(cursor,id,phase){const r=cursor?.topics?.[id];if(!Object.hasOwn(banks,id)||!phaseNames.includes(phase)||!r||!Number.isInteger(r.next[phase])||r.next[phase]<0)return null;const q=banks[id][phase][r.next[phase]];if(q)r.next[phase]++;return q||null}
 const api={ids,phaseNames,N,key,units,unitsFor,banks,fmt,display,near,parse,grade,empty,read,write,issue};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else g.UCValidatedPractice=api;
})(globalThis);
