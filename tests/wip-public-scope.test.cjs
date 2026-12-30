/* Explicit runtime-only allowlist for the additive public WIP area. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p)),str=p=>read(p).toString('utf8');
function files(dir){return fs.readdirSync(path.join(root,dir),{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(dir+'/'+e.name):[dir+'/'+e.name])}
const expected=[
'wip/PROVENANCE.md','wip/epic-font.css','wip/index.html','wip/inequalities/epic-font.css','wip/inequalities/index.html','wip/motor/index.html','wip/recall/app.mjs','wip/recall/decks.json','wip/recall/epic-font.css','wip/recall/index.html','wip/recall/learning.css','wip/recall/library-room.css','wip/recall/recall/audio-budget.mjs','wip/recall/recall/core.mjs','wip/recall/recall/image-budget.mjs','wip/recall/recall/vendor/SRS-KIT-LICENSE','wip/recall/recall/vendor/TS-FSRS-LICENSE','wip/recall/recall/vendor/ts-fsrs-6.0.1.js','wip/wip.css'
].sort();
assert.deepEqual(files('wip').sort(),expected,'exact runtime-only allowlist; no hidden files or assessment banks');
for(const f of expected){
 assert.ok(!/\.(mp3|wav|ogg|flac|mp4|webm|mov|zip|tar|7z|log|pyc|png)$/i.test(f));
 const s=str(f);assert.ok(!/beyond-universes-private-playtest|libfile_fde3|drnathanborromeo|user\.epic\.business|\/workspace\/scratch\/|user-p7aGux|Bearer\s+[A-Za-z0-9._-]{30,}/.test(s),'no private records/internal refs '+f);
 if(f.endsWith('.html')){assert.ok(s.includes('Content-Security-Policy'),'CSP '+f);assert.ok(s.includes('name="robots" content="noindex"'),'preview is not promoted for indexing '+f);assert.ok(!/<script[^>]+src\s*=\s*["']https?:/i.test(s),'no CDN script '+f)}
}
const font=str('learning/epic-font.css');
for(const f of ['wip/epic-font.css','wip/recall/epic-font.css','wip/inequalities/epic-font.css'])assert.equal(str(f),font,'existing owner font exact');
for(const file of ['audio-budget.mjs','core.mjs','image-budget.mjs','vendor/SRS-KIT-LICENSE','vendor/TS-FSRS-LICENSE','vendor/ts-fsrs-6.0.1.js'])assert.deepEqual(read('wip/recall/recall/'+file),read('learning/recall/'+file),'scheduler and license unchanged '+file);
const decks=JSON.parse(str('wip/recall/decks.json'));
assert.equal(decks.length,8);const cards=decks.flatMap(x=>x[1]);assert.equal(cards.length,231);assert.equal(new Set(cards.map(x=>x.id)).size,231);
assert.equal(cards.filter(x=>x.id.startsWith('atlas.capital.v1.')).length,195);
const recall=str('wip/recall/app.mjs');assert.ok(recall.includes("const localPrefix='uc.learning.wip.recall.v1.'"));assert.ok(!recall.includes('uc.learning.public')&&!recall.includes('uc-core-v1:'));
assert.equal((recall.match(/localStorage\./g)||[]).length,2,'only namespaced read/write adapter');
const motor=str('wip/motor/index.html');assert.ok(motor.includes("KEY='uc.learning.wip.motor.v1.session'"));assert.ok(motor.includes("connect-src 'none'"));assert.ok(!/Anonymous pair code|Assignment slot|Coordinator:|study invitation, not/i.test(motor));
assert.ok(!/localStorage|sessionStorage|fetch\(/.test(str('wip/inequalities/index.html')),'inequalities is transient only');
for(const f of ['wip/recall/index.html','wip/inequalities/index.html','wip/motor/index.html'])assert.ok(str(f).includes('href="../index.html"'),'Back to WIP '+f);
assert.ok(str('wip/index.html').includes('href="../index.html#library"'));
for(const f of ['recall/index.html?view=recall','inequalities/index.html','motor/index.html'])assert.ok(str('wip/index.html').includes('href="'+f+'"'));
assert.ok(str('wip/PROVENANCE.md').includes('CC BY 3.0 IGO'));
console.log('PASS: bounded 19-file WIP allowlist, exact fonts/FSRS/license, 231 unique factual/learning cards, separate storage, no assessment banks/private data/network scripts, three preview return routes');
