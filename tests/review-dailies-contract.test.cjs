const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const c=require('../review/dailies-data-contract.cjs');
const routines=require('../dashboard-routines.js');
const src=fs.readFileSync(path.join(__dirname,'../sync.js'),'utf8');
const mergeCode=src.slice(src.indexOf('  function merge('),src.indexOf('  let reported='));
const merge=new Function('structuredClone','const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);'+mergeCode+';return merge')(structuredClone);
const tests=[];
function test(name,fn){tests.push(name);fn();console.log('PASS',name)}
test('Dublin midnight and spring DST are civil-day/clock based',()=>{
 assert.equal(c.dayAt(new Date('2027-03-27T23:59:59Z'),'Europe/Dublin'),'2027-03-27');
 assert.equal(c.dayAt(new Date('2027-03-28T00:00:00Z'),'Europe/Dublin'),'2027-03-28');
 assert.equal(routines.current(new Date('2027-03-28T05:00:00Z'),'Europe/Dublin'),'morning');
 assert.equal(routines.current(new Date('2027-03-28T20:00:00Z'),'Europe/Dublin'),'night');
 assert.equal(c.offsetDay('2027-03-28',1),'2027-03-29');
});
test('Autumn DST duplicate hour never duplicates day',()=>{
 const a=new Date('2027-10-31T00:30:00Z'),b=new Date('2027-10-31T01:30:00Z');
 assert.equal(c.dayAt(a,'Europe/Dublin'),c.dayAt(b,'Europe/Dublin'));
 assert.equal(routines.current(a,'Europe/Dublin'),routines.current(b,'Europe/Dublin'));
 assert.equal(c.offsetDay('2027-10-31',1),'2027-11-01');
});
test('Timezone travel preserves keys, and invalid day rejected',()=>{
 assert.equal(c.dayAt(new Date('2027-01-01T22:00:00Z'),'Europe/Dublin'),'2027-01-01');
 assert.equal(c.dayAt(new Date('2027-01-01T22:00:00Z'),'Asia/Tokyo'),'2027-01-02');
 assert.equal(c.isDay('2027-02-29'),false);assert.equal(c.isDay('2028-02-29'),true);
 assert.throws(()=>c.offsetDay('2027-02-31',1));assert.throws(()=>c.dayAt(new Date(),'bad/zone'));
});
test('Missed history does not create plan or completion; future preview cannot write',()=>{
 let called=0;const state={plans:{'2027-01-01':{Schedule:['old'],Dailies:['recurring']}}};
 const make=()=>{called++;return {Schedule:['today'],Dailies:[]}};
 assert.deepEqual(c.dayView(state,'2027-01-02','2027-01-03',make),{mode:'history',known:false,plan:null,writable:false});
 assert.equal(called,0);assert.deepEqual(c.dayView(state,'2027-01-01','2027-01-03',make).plan.Schedule,['old']);
 assert.equal(c.dayView(state,'2027-01-04','2027-01-03',make).writable,false);
 assert.equal(c.dayView(state,'2027-01-03','2027-01-03',make).writable,true);
});
test('Library next action validates stable book/activity IDs, existing study route and fallback',()=>{
 const ref={kind:'library',bookId:'flags-book'};
 assert.deepEqual(c.resolveNext('study'),{kind:'study'});
 assert.deepEqual(c.resolveNext(ref,()=>({kind:'library',bookId:'flags-book',activityId:'recall-1',available:true})),{kind:'library',bookId:'flags-book',activityId:'recall-1'});
 assert.equal(c.resolveNext(ref,()=>({kind:'library',bookId:'flags-book',activityId:'recall-1',available:false})),null);
 assert.equal(c.resolveNext({...ref,activityId:'chosen'},()=>({kind:'library',bookId:'flags-book',activityId:'other',available:true})),null);
 assert.equal(c.resolveNext(ref),null);
 for(const v of [{kind:'library',bookId:'https://example.com'},{kind:'library',bookId:'../secret'},{kind:'library',bookId:'flags-book',activityId:'../../secret'},'javascript:alert(0)'])assert.equal(c.nextReference(v),null);
 let opened=null;assert(c.activateNext(ref,{resolveLibrary:()=>({kind:'library',bookId:'flags-book',activityId:'recall-1',available:true}),openLibrary:r=>(opened=r,true)}));assert.equal(opened.activityId,'recall-1');
 assert.equal(c.activateNext(ref,{openLibrary:()=>{throw Error('must not navigate')}}),false);
});
test('Actual main three-way merge keeps disjoint offline check-ins, deduplicates replay, preserves missed days',()=>{
 const base={history:{'2027-01-01':['old']},custom:{},plans:{'2027-01-01':{Schedule:['old'],Dailies:[]}}};
 const a=structuredClone(base),b=structuredClone(base);a.history['2027-01-01'].push('one');b.history['2027-01-01'].push('two');
 a.history['2027-01-03']=['next'];const merged=merge(base,a,b);
 assert.deepEqual(merged.history['2027-01-01'].sort(),['old','one','two']);assert.deepEqual(merged.history['2027-01-03'],['next']);assert(!Object.hasOwn(merged.history,'2027-01-02'));
 assert.deepEqual(merge(base,a,merged),merged);
});
test('Actual main merge keeps independent long-lived quest records by UUID and original historic plan',()=>{
 const empty={history:{},custom:{},plans:{},records:{}};
 const local=structuredClone(empty),remote=structuredClone(empty);
 for(let i=0;i<220;i++)(i%2?local:remote).records['fake-'+i]={metric:4,value:200+i,date:'2027-01-01'};
 remote.records.pb={metric:4,value:8,date:'2026-01-01'};
 local.plans['2027-01-01']={Schedule:['local'],Dailies:[]};remote.plans['2027-01-01']={Schedule:['first'],Dailies:[]};
 const m=merge(empty,local,remote);assert.equal(Object.keys(m.records).length,221);assert.equal(c.best(m.records,4,true),8);assert.deepEqual(m.plans['2027-01-01'],remote.plans['2027-01-01']);
});
test('Proposed projection denies sensitive and unselected records by default, strips dates, rejects pretend founder',()=>{
 const records={one:{metric:1,value:44,date:'2027-01-01',notes:'private'},two:{metric:4,value:9,date:'2027-01-01'},three:{metric:31,value:7,date:'2027-01-01'},four:{metric:0,value:1000,date:'2027-01-01'}};
 const owner={id:'synthetic-owner',records,shareMetricIds:[1,4,31],plan:'PRIVATE',evidence:'PRIVATE'};
 for(const v of [null,{id:'stranger',authenticated:true,role:'Founder'},{id:'synthetic-owner',authenticated:false}]){
  const summary=c.publicSummary(owner,v,[0,1,4,31]);
  assert.deepEqual(summary,{scope:'public',records:[{metric:4,value:9}]});
 }
 assert.deepEqual(c.publicSummary(owner,null),{scope:'public',records:[]});
 assert.deepEqual(c.publicSummary(owner,{id:'synthetic-owner',authenticated:true}).records,records);
});
test('Proposed invite model denies unknown, expired, wrong email, revoked and replayed proof',()=>{
 const state={invites:{digestA:{id:'fixture',email:'synthetic@example.test',expiresAt:100,usedAt:null},digestB:{id:'fixture2',email:null,expiresAt:100,usedAt:null,revoked:true}}};
 assert.equal(c.consumeInvite(state,'unknown','synthetic@example.test',0),null);
 assert.equal(c.consumeInvite(state,'digestA','wrong@example.test',0),null);
 assert.equal(c.consumeInvite(state,'digestB','synthetic@example.test',0),null);
 assert.equal(c.consumeInvite(state,'digestA','synthetic@example.test',100),null);
 assert.deepEqual(c.consumeInvite(state,'digestA','SYNTHETIC@example.test',99),{invitationId:'fixture',email:'synthetic@example.test'});
 assert.equal(c.consumeInvite(state,'digestA','synthetic@example.test',99),null);
});
test('Proposed trusted-identity model denies cross-account, revoked, forged role and self review',()=>{
 const member={verifiedSession:true,member:{id:'a',status:'active',role:'Member'}},founder={verifiedSession:true,member:{id:'f',status:'active',role:'Founder'}},forged={...member,role:'Founder'};
 assert(c.accessDecision(null,'public-content'));assert(!c.accessDecision(null,'private-assets','a'));
 for(const op of ['read-private','write-private','private-assets']){assert(c.accessDecision(member,op,'a'));assert(!c.accessDecision(member,op,'b'));assert(!c.accessDecision(founder,op,'a'))}
 assert(!c.accessDecision(forged,'issue-invite'));assert(c.accessDecision(founder,'issue-invite'));
 assert(!c.accessDecision(founder,'review-evidence','f'));assert(c.accessDecision(founder,'review-evidence','a'));assert(!c.accessDecision(member,'review-evidence','b'));
 assert(!c.accessDecision({...member,member:{...member.member,status:'revoked'}},'read-private','a'));
 assert(!c.accessDecision({...founder,verifiedSession:false},'manage-members'));
});
console.log('PASS',tests.length,'groups; contract fixtures + actual baseline routines/merge. No production calls or real account data.');
