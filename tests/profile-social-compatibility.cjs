const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {test}=require('node:test');
const code=fs.readFileSync(require.resolve('../social.js'),'utf8');
function fixture(){
 const initial={id:'synthetic-member',name:'Fixture',reason:'Synthetic verified reason',
  status:'  status with spaces  ',bio:':: legacy\r\n__underline__\n\n  padded  ',
  appearance:{region:'IE',avatar:'https://example.invalid/avatar',banner:'https://example.invalid/banner',frame:'None'},
  title:{id:'award-a',name:'Synthetic award'},posts:[{id:'my-post',author:'synthetic-member',pinned:false},{id:'other-post',author:'other-member',pinned:false}]};
 let current=structuredClone(initial),calls=[],failEquip=false;
 const el=()=>({children:[],style:{setProperty(){}},classList:{add(){},toggle(){}},querySelector(){return el()},replaceChildren(){this.children=[]},append(...nodes){this.children.push(...nodes)},setAttribute(){},close(){}});
 const nodes=new Map();
 const ctx={document:{getElementById(id){if(!nodes.has(id))nodes.set(id,el());return nodes.get(id)},createElement:el,addEventListener(){}},
  console,queueMicrotask,URL,addEventListener(){}};
 ctx.window=ctx;
 vm.runInNewContext(code,ctx);
 const db={rpc:async(_,q)=>{let {op,p}=q;calls.push({op,p:JSON.parse(JSON.stringify(p))});
  if(op==='self')return {data:{profile:structuredClone(current),role:'Member',titles:[{id:'award-a'},{id:'award-b'}]}};
  if(op==='directory')return {data:[]};
  if(op==='save'){current={...current,name:p.value,status:p.status,bio:p.bio,appearance:structuredClone(p.appearance)};return {data:true}}
  if(op==='pin'){current.posts.find(post=>post.id===p.id).pinned=!current.posts.find(post=>post.id===p.id).pinned;return {data:true}}
  if(op==='equip'){if(failEquip)return {error:{message:'Title unavailable.'}};current.title=p.id?{id:p.id}:null;return {data:true}}
  throw Error(op);
 },from(){return {select(){return {order:async()=>({data:[]})}}}}};
 return {UC:ctx.UC,initial,calls,db,get current(){return current},failEquip(){failEquip=true}};
}
test('appearance-only round trip exact raw legacy biography and status; no title RPC',async()=>{
 const f=fixture();await f.UC.session(f.db,{id:f.initial.id});f.calls.length=0;
 await f.UC.saveProfile({appearance:{region:'FR'}});
 assert.deepEqual(f.calls.map(x=>x.op),['save','self','directory']);
 assert.deepEqual(f.calls[0].p,{value:f.initial.name,status:f.initial.status,bio:f.initial.bio,appearance:{...f.initial.appearance,region:'FR'}});
 assert.equal(f.current.title.id,'award-a');
});
test('title-only validates ownership, no save or extra calls; same value is no-op',async()=>{
 const f=fixture();await f.UC.session(f.db,{id:f.initial.id});f.calls.length=0;
 await assert.rejects(f.UC.saveProfile({titleId:'fake',status:'changed'}),/Title unavailable/);
 assert.equal(f.calls.length,0);
 await f.UC.saveProfile({titleId:'award-b'});
 assert.deepEqual(f.calls.map(x=>x.op),['equip','self','directory']);
 f.calls.length=0;await f.UC.saveProfile({titleId:'award-b'});assert.equal(f.calls.length,0);
 await f.UC.saveProfile({titleId:null});assert.equal(f.current.title,null);
});
test('explicit empty and leading/trailing whitespace survive; unsupported fields reject without writing',async()=>{
 const f=fixture();await f.UC.session(f.db,{id:f.initial.id});f.calls.length=0;
 for(const change of [{appearance:{accent:'#ffff00'}},{appearance:{avatar:'javascript:alert(1)'}},{appearance:{background:'http://example.invalid/bg'}},{appearance:{background:'https://name:password@example.invalid/bg'}},{appearance:{frame:''}},{reason:'Forged'},{appearance:{region:'invalid'}}])await assert.rejects(f.UC.saveProfile(change));
 assert.equal(f.calls.length,0);
 await f.UC.saveProfile({status:'',bio:'   new\n '});
 assert.equal(f.current.bio,'   new\n ');assert.equal(f.current.status,'');
 await assert.rejects(f.UC.saveProfile({status:'other'},'old-account'),/Account changed/);
});
test('partial save success and equip failure refreshes server-visible result for honest retry',async()=>{
 const f=fixture();await f.UC.session(f.db,{id:f.initial.id});f.calls.length=0;
 f.failEquip();await assert.rejects(f.UC.saveProfile({bio:'new',titleId:'award-b'}),/Title unavailable/);
 assert.deepEqual(f.calls.map(x=>x.op),['save','equip','self','directory']);
 assert.equal(f.UC.self.profile.bio,'new');assert.equal(f.UC.self.profile.title.id,'award-a');
});
test('badge source is server reason only; exact approved white rosette and black check',async()=>{
 const f=fixture();
 const el=()=>({children:[],style:{},classList:{add(){}},replaceChildren(){this.children=[]},append(...nodes){this.children.push(...nodes)}});
 const n=el();
 f.UC.identity(n,{name:'Guest',founder:true});
 assert.equal(n.children.length,1);
 f.UC.identity(n,{name:'Member',reason:'Verified by server'});
 assert.equal(n.children.length,2);
 const badge=n.children[1];
 assert.equal(badge.style.background,'transparent');
 assert.match(badge.innerHTML,/M24 2 30 8 38 7 40 15 46 18 42 25 46 32 38 35 37 43 29 41 24 47 18 41 10 43 9 35 2 32 6 25 2 18 9 14 10 7 18 8Z/);
 assert.match(badge.innerHTML,/fill="#fff"/);
 assert.match(badge.innerHTML,/m13 24 7 7 15-15.*stroke="#181818"/);
});

test('editor exports existing formatter controls; pin only own current authenticated post',async()=>{
 const f=fixture();await f.UC.session(f.db,{id:f.initial.id});f.calls.length=0;
 for(const fn of ['profileTextEditor','profileEmojiPicker','profileEmojiText'])assert.equal(typeof f.UC[fn],'function');
 for(const id of ['other-post','missing'])await assert.rejects(f.UC.togglePostPin(id),/Your post is unavailable/);
 await assert.rejects(f.UC.togglePostPin('my-post','stale-account'),/Account changed/);
 assert.equal(f.calls.length,0);
 assert.equal(await f.UC.togglePostPin('my-post'),true);
 assert.deepEqual(f.calls.map(x=>x.op),['pin','self','directory']);
 f.calls.length=0;assert.equal(await f.UC.togglePostPin('my-post'),false);
 assert.deepEqual(f.calls.map(x=>x.op),['pin','self','directory']);
});

test('background round trip preserves other public appearance fields',async()=>{const f=fixture();await f.UC.session(f.db,{id:f.initial.id});f.calls.length=0;await f.UC.saveProfile({appearance:{background:'https://example.invalid/background'}});assert.deepEqual(f.calls[0].p.appearance,{...f.initial.appearance,background:'https://example.invalid/background'})});
test('public cosmetic payload round trips without altering account or legacy appearance',async()=>{
 const f=fixture();await f.UC.session(f.db,{id:f.initial.id});f.calls.length=0;
 const profileExtras=JSON.stringify({profileGallery:[{id:'one',name:'Fixture',category:'Series'}],profileMusic:{track:'Fixture track',placement:'bio'}});
 await f.UC.saveProfile({appearance:{profileExtras}});
 assert.deepEqual(f.current.appearance,{...f.initial.appearance,profileExtras});
 assert.equal(f.current.bio,f.initial.bio);
 await f.UC.saveProfile({appearance:{region:'JP'}});
 assert.equal(f.current.appearance.profileExtras,profileExtras);
 let n=f.calls.length;await assert.rejects(f.UC.saveProfile({appearance:{profileExtras:'{"role":"Founder"}'}}),/Invalid profile cosmetics/);assert.equal(f.calls.length,n);
});
