const assert=require('node:assert/strict'),c=require('../profile-completion.js');
const den=[71,21,41,34,29,30,24];let count=0;const eq=(a,b,m)=>{assert.ok(Math.abs(a-b)<1e-8,m+': '+a+' != '+b);count++};
for(const scenario of [{ns:[0,0,0,0,0,0,0],n:0},{ns:[4,0,0,0,0,0,0],n:4},{ns:den,n:250},{ns:den,n:263}]){
 const s=c.snapshot({domains:c.axes.map((a,i)=>({name:a.name,n:scenario.ns[i],total:den[i]})),overall:{n:scenario.n,total:263}});
 eq(s.overall.percent,100*scenario.n/263,'convergence-inclusive total');
 const pts=c.geometry(s);pts.forEach(([x,y],i)=>{eq(Math.hypot(x-110,y-91),64*scenario.ns[i]/den[i],'linear radial distance');eq(s.domains[i].percent,100*scenario.ns[i]/den[i],'domain ratio')});
}
assert.equal(c.snapshot({domains:[],overall:null}).overall,null);count++;
assert.equal(c.geometry(c.snapshot({domains:[]})),null);count++;
for(const [n,d] of [[4,3],[4,0],[-1,263],[1.5,263],[0,-1]]){assert.equal(c.pct(n,d),null);count++}
assert.equal(c.axes.map(x=>x.abbr).join(' '),'PHY MEN INT CRE TEC PRA COM');count++;
let missing=c.snapshot({domains:c.axes.map((a,i)=>({name:a.name,n:0,total:den[i]})).slice(1),overall:{n:0,total:263}});
assert.equal(missing.domains[0].available,false);assert.equal(c.geometry(missing),null);count+=2;
const dup=c.snapshot({domains:[{name:'Physical',n:1,total:71},{name:'Physical',n:4,total:71}],overall:{n:4,total:263}});
assert.equal(dup.domains[0].available,false);count++;
for(const progress of [0,.25,.5,1]){
 const model=c.snapshot({domains:c.axes.map((a,i)=>({name:a.name,n:den[i],total:den[i]})),overall:{n:250,total:263}});
 c.geometry(model,progress).forEach(([x,y])=>eq(Math.hypot(x-110,y-91),64*progress,'linear diagnostic scale'));
}
console.log('PASS',count,'Completion V5 pure model, invalid/missing/duplicate source and linear geometry assertions');
