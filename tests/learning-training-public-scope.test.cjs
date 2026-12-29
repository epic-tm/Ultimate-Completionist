/* Release-specific integrity guard for additive public learning/Training.
   The existing baseline preservation test independently protects main's
   catalogue, renderer, profile, account/sync, original font and stone. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.join(__dirname,'..'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const read=p=>fs.readFileSync(path.join(root,p));
function files(dir){return fs.readdirSync(path.join(root,dir),{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(dir+'/'+e.name):[dir+'/'+e.name])}
const manifest=JSON.parse(read('training/ASSET-MANIFEST.json'));
assert.equal(manifest.assets.length,213);
const listed=new Set(manifest.assets.map(a=>'training/'+a.file));
const assetFiles=files('training').filter(f=>/\.(png|svg|ttf|jpg|webp|woff2?)$|\/LICENSE\.txt$/i.test(f));
assert.deepEqual([...listed].sort(),assetFiles.sort(),'all Training assets have explicit provenance');
for(const a of [...manifest.assets,...manifest.main_asset_references,manifest.world_data]){
 const f=path.normalize(path.join('training',a.file));
 assert.equal(sha(read(f)),a.sha256,f+' provenance hash mismatch');
}
assert.equal(manifest.assets.filter(a=>/assets\/flags\/[a-z]{2}\.svg$/.test(a.file)).length,195);
assert.ok(read('training/assets/flags/LICENSE.txt').toString().includes('MIT License'));
assert.ok(read('learning/recall/vendor/TS-FSRS-LICENSE').toString().includes('MIT License'));
assert.ok(read('learning/recall/vendor/SRS-KIT-LICENSE').length>0);
const mainFont=read('index.html').toString().match(/@font-face\s*\{[^}]+\}/)[0];
assert.ok(read('learning/epic-font.css').toString().includes(mainFont),'identical owner font definition');
for(const dir of ['training','learning'])for(const f of files(dir)){
 assert.ok(!/\.(mp3|wav|ogg|flac|mp4|webm|mov|zip|tar|7z|log|pyc)$/i.test(f),'no private media, archives or QA outputs: '+f);
 if(/\.(html|js|mjs|css|json|md|txt|tsv|py|svg)$/i.test(f)||/LICENSE$/.test(f)){
  const s=read(f).toString();
  assert.ok(!/beyond-universes-private-playtest|libfile_fde3|drnathanborromeo|user\.epic\.business|\/workspace\/scratch\/|user-p7aGux|Bearer\s+[A-Za-z0-9._-]{30,}/.test(s),'no private data or internal refs: '+f);
  if(f.endsWith('.html'))assert.ok(!/<script[^>]+src\s*=\s*["']https?:/i.test(s),'no remote script: '+f);
 }
}
for(const [path_,target] of [['learning/index.html','library'],['training/index.html','minigames']]){
 const s=read(path_).toString();
 assert.ok(s.includes('../index.html#'+target),'stable main return: '+path_);
 assert.ok(s.includes('Content-Security-Policy'),'static CSP: '+path_);
}
console.log('PASS: exact 213 Training asset provenance entries incl. 195 MIT flags, shared owner assets, owner font, no private media/archives/internal refs, no CDN scripts, explicit return routes and CSP.');
