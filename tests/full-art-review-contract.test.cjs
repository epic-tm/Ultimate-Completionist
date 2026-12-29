'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p)),json=p=>JSON.parse(read(p)),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const b=json('catalogue-v2.json'),p=json('docs/review/catalogue-balance.json'),a=json('assets/achievement-icons/manifest.json'),d=json('review/full-sprite-remaster/draft-assets/manifest.json');
const nodes=new Map([...b.achievements,...p.additions].map(n=>[n.id,n]));
assert.equal(nodes.size,541);assert.equal(d.status,'draft-review-only-unapproved');assert.deepEqual(d.counts,{definitions:541,counted:540,approved_items:10,draft_items:531,approved_primary_roots:7,hidden:9,overview_approved:false});
assert.equal(d.proposal_sha256,sha(read('docs/review/catalogue-balance.json')));
assert.equal(d.released_catalogue_sha256,sha(read('catalogue-v2.json')));
assert.equal(d.approved_manifest_sha256,sha(read('assets/achievement-icons/manifest.json')));
const keys=Object.keys(d.entries),approved=new Set(a.entries.map(x=>x.id));assert.equal(keys.length,531);assert.equal(approved.size,10);
const expected=[...nodes.keys()].filter(k=>!approved.has(k)).sort();assert.deepEqual(keys.sort(),expected);
assert.deepEqual(fs.readdirSync(path.join(root,'review/full-sprite-remaster/draft-assets/items')).sort(),expected.map(id=>id+'.png').sort());
for(const [id,n] of Object.entries(d.entries)){
 const canonical=nodes.get(id);assert.equal(n.id,id);assert.equal(n.domain,canonical.domain);assert.equal(n.status,'draft-unapproved');assert.equal(n.src,'review/full-sprite-remaster/draft-assets/items/'+id+'.png');assert.equal(sha(read(n.src)),n.sha256);
 assert.deepEqual(n.semantic,Object.fromEntries(['requirement','verification','kind','hidden','counts'].map(k=>[k,canonical[k]])));
}
const g=JSON.parse(vm.runInNewContext(read('review/full-sprite-remaster/draft-assets/gallery-data.js').toString()+'\nJSON.stringify(ucArtGallery)'));
assert.equal(g.rows.length,541);assert.equal(g.rows.filter(r=>r.hidden).length,9);assert.equal(g.roots.length,7);
for(const row of g.rows){
 if(row.hidden){assert.equal(row.title,'Hidden achievement');assert(!row.id&&!row.src&&!row.sha256&&!row.discipline);continue}
 const n=nodes.get(row.id);assert(n&&!n.hidden);assert.equal(row.title,n.title);
 assert.equal(sha(read(row.src)),row.sha256);
}
// Existing public and approved17 surfaces cannot reference the draft resolver or data.
for(const f of ['index.html','achievements-v2.html','achievement-tree-v2.js','profile.js','achievement-sprites.js','achievement-sprite-pack.js','review/catalogue-balance/index.html','review/catalogue-balance/review-details.js'])assert(!read(f).toString().includes('full-sprite-remaster'),f);
const index=read('review/full-sprite-remaster/index.html').toString();assert(index.includes('sandbox="allow-scripts"')&&!index.includes('allow-same-origin')&&index.includes("connect-src 'none'")&&!index.includes('achievement-progress.js')&&!index.includes('sync.js')&&!index.includes('supabase'));
assert(index.includes('achievement-tree-v2.js')&&index.includes('achievement-tree-v2.css')&&index.includes('draft-resolver.js'));
console.log('PASS full artwork review coverage, exact 531 draft hashes and semantic bindings, 10+7 separately approved, hidden-safe gallery rows, no draft resolver on public/approved17 surfaces, opaque sandbox');
