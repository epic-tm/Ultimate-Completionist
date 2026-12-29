const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const root=path.join(__dirname,'..'),read=file=>fs.readFileSync(path.join(root,file)),json=file=>JSON.parse(read(file));
const manifest=json('assets/achievement-icons/manifest.json'),locked=json('assets/achievement-icons/approved-calibration.json'),catalogue=json('catalogue-v2.json');
const by=new Map(catalogue.achievements.map(n=>[n.id,n])),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const handlers={},doc={addEventListener:(name,f)=>handlers[name]=f,createElement:name=>({innerHTML:'',get content(){return this.innerHTML}})};
const box={window:{document:doc},console};vm.createContext(box);
vm.runInContext(read('achievement-sprite-pack.js').toString('utf8'),box);vm.runInContext(read('achievement-sprites.js').toString('utf8'),box);
const pack=box.window.ucAchievementSpritePack,registry=box.window.ucAchievementSprites,fallback=()=>'<img alt="" src="data:image/png;base64,OLD">';
assert.equal(Object.keys(pack.entries).length,manifest.entries.length);
assert.equal(Object.keys(pack.roots).length,manifest.roots.length);
assert.equal(pack.version,sha(read('assets/achievement-icons/manifest.json')).slice(0,16));
for(const [id,hash] of Object.entries(locked.entries)){
 const r=manifest.entries.find(n=>n.id===id);assert.ok(r);assert.equal(r.sha256,hash);
 assert.equal(sha(read('assets/achievement-icons/'+r.file)),hash);
}
const seen=new Set();
for(const entry of manifest.entries){
 const node=by.get(entry.id);assert.ok(node);assert.ok(!seen.has(entry.id));seen.add(entry.id);
 assert.equal(registry.status(node),'mapped');
 const markup=registry.achievement(node,fallback);assert.match(markup,/ucAchievementSprite/);
 assert.ok(markup.includes('assets/achievement-icons/items/'+entry.id+'.png?v='+entry.sha256.slice(0,16)));
 assert.equal(registry.status({...node,title:'Cosmetic rename'}),'mapped');
 for(const change of [{requirement:node.requirement+' another threshold'},{verification:node.verification+' changed'},{domain:'other-domain'},{kind:'final'},{hidden:!node.hidden},{counts:!node.counts},{retired:true}]){
  const modified={...node,...change};assert.equal(registry.status(modified),'semantic-mismatch');assert.equal(registry.achievement(modified,fallback),fallback());
 }
}
for(const node of catalogue.achievements.filter(n=>!seen.has(n.id))){assert.equal(registry.status(node),'unmapped');assert.equal(registry.achievement(node,fallback),fallback())}
assert.equal(registry.achievement({id:'../../malicious',domain:'mental'},fallback),fallback());
assert.equal(registry.achievement({id:'__proto__',domain:'physical'},fallback),fallback());
assert.equal(registry.achievement({id:'p-run1',domain:'physical',name:'Historical label'},fallback),fallback());
const domainLedger=json('assets/achievement-icons/approved-domain-calibration.json').entries;
assert.equal(manifest.entries.length,10,'Approved item count only');
assert.equal(manifest.roots.length,7,'Approved root count only');
assert.deepEqual(manifest.entries.map(n=>n.id).sort(),Object.keys(locked.entries).sort());
assert.deepEqual(manifest.roots.map(n=>n.spriteId).sort(),Object.keys(domainLedger).sort());
assert(!manifest.entries.some(n=>n.id==='x-final')&&!manifest.roots.some(n=>n.domain==='overview'||n.skill!==null));
for(const [id,hash] of Object.entries(domainLedger)){
 const r=manifest.roots.find(n=>n.spriteId===id);assert.ok(r);assert.equal(r.sha256,hash);
 assert.equal(sha(read('assets/achievement-icons/'+r.file)),hash);
}
for(const r of manifest.roots){
 const markup=registry.navigation(r.domain,r.skill??null,fallback);assert.match(markup,/ucAchievementRootSprite/);
 assert.ok(markup.includes(r.file+'?v='+r.sha256.slice(0,16)));
}
assert.equal(registry.navigation('physical','Endurance',fallback),fallback());
assert.equal(registry.navigation('overview',null,fallback),fallback());
assert.equal(registry.navigation('unrecognized-domain',null,fallback),fallback());
const first=by.get(manifest.entries[0].id);registry.achievement(first,fallback);
let replaced=null;handlers.error({target:{tagName:'IMG',dataset:{ucSpriteKey:first.id},replaceWith:content=>{replaced=content}}});
assert.equal(replaced,fallback());assert.equal(registry.status(first),'load-error');assert.equal(registry.achievement(first,fallback),fallback());
for(const file of ['index.html','achievements-v2.html']){
 const content=read(file).toString('utf8');assert.ok(content.includes('achievement-sprite-pack.js?v='+pack.version));assert.ok(content.includes('achievement-sprites.js?v=1'));
}
console.log('PASS stable ID bindings, exact ten approved hashes, no symbol aliasing, semantic-change and archive fallback, cache tags, decode-error fallback and separate roots. Coverage:',seen.size,'/',by.size);
