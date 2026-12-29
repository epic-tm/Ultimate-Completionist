'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const proposal=require('../docs/review/catalogue-balance.json'),base=require('../catalogue-v2.json');
const run=(file,name)=>JSON.parse(vm.runInNewContext(fs.readFileSync(file,'utf8')+'\nJSON.stringify('+name+')'));
const additions=run('review/catalogue-balance/catalogue-projection.js','ucReviewAdditions');
const guides=run('review/catalogue-balance/handbook-snapshot.js','ucReviewHandbook');
assert.deepEqual(additions,proposal.additions);
assert.deepEqual(run('review/catalogue-balance/catalogue-projection.js','ucReviewRationale'),Object.fromEntries(proposal.additions.map(n=>[n.id,proposal.audit[n.id]])));
assert.equal(base.achievements.length,264);assert.equal(additions.length,277);
assert(base.achievements.every(n=>guides[n.id]?.id&&guides[n.id]?.title));
for(const n of additions){
 assert(n.guide||guides[n.id],n.id);
 if(n.handbookReference&&!n.guide)assert.equal(guides[n.id]?.id,n.handbookReference.guideId);
}
const html=fs.readFileSync('review/catalogue-balance/index.html','utf8');
assert(html.includes('sandbox="allow-scripts"')&&!html.includes('allow-same-origin')&&html.includes("connect-src 'none'"));
assert(!html.includes('achievement-progress.js')&&!html.includes('sync.js')&&!html.includes('supabase'));
assert(html.includes('achievement-tree-v2.js')&&html.includes('achievement-tree-v2.css')&&html.includes('review-adapter.js'));
console.log('PASS: exact 277 candidate objects, guide coverage for every one of 541 definitions, opaque sandbox and real shared renderer, no progress/auth/sync loading');
