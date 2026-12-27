import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {candidateGuideCoverage,getCandidateGuideCoverage} from '../master/knowledge/candidate-guide-map.js';
import {getCandidateUpgrade} from '../master/knowledge/candidate-guide-upgrades.js';
const audit=JSON.parse(await readFile(new URL('../docs/master/achievement-candidate-audit.json',import.meta.url),'utf8'));
const document=JSON.parse(await readFile(new URL('../docs/master/candidate-guide-mapping.json',import.meta.url),'utf8'));
const knowledgeUrl=process.argv[2]?pathToFileURL(resolve(process.argv[2])):new URL('../master/knowledge/content.js',import.meta.url);
const {guides,articles,contentVersion}=await import(knowledgeUrl.href);
const guideIds=new Set(guides.map(x=>x.id)),articleIds=new Set(articles.map(x=>x.id));
assert.deepEqual(candidateGuideCoverage,document.mapping);
assert.deepEqual(Object.keys(candidateGuideCoverage).sort(),audit.additions.map(x=>x.id).sort());
const counts={'direct-core':0,partial:0,missing:0};
for(const n of audit.additions){
 const m=candidateGuideCoverage[n.id];assert.equal(m.domain,n.domain);assert.equal(m.title,n.title);
 assert(Object.hasOwn(counts,m.coverage));counts[m.coverage]++;assert(m.gap&&m.evidence&&m.next);
 assert.equal(getCandidateGuideCoverage(n.id),m);assert.equal(getCandidateGuideCoverage(n.domain+'/'+n.id),m);
 if(m.coverage==='direct-core')assert(guideIds.has(m.guideId),'Primary guide must exist: '+m.guideId);else assert.equal(m.guideId,null,'No false direct links for '+n.id);
 for(const id of m.relatedGuideIds)assert(guideIds.has(id),'Unknown guide '+id);for(const id of m.articleIds)assert(articleIds.has(id),'Unknown article '+id);
}
assert.deepEqual(counts,document.counts);assert.equal(getCandidateGuideCoverage('unknown'),null);for(const key of ['__proto__','constructor','prototype','unknown']){assert.equal(getCandidateGuideCoverage(key),null);assert.equal(getCandidateUpgrade(key),null)}
console.log('PASS:',Object.keys(candidateGuideCoverage).length,'candidate mappings against',guides.length,'actual guides and',articles.length,'articles; coverage',counts,'content',contentVersion);
