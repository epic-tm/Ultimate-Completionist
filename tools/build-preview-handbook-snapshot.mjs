// Reproduce exact prior reviewed guide fields using a local source extraction.
// Example: git archive <approved prior commit> master/knowledge | tar -x -C /tmp/uc-guides
// node tools/build-preview-handbook-snapshot.mjs /tmp/uc-guides/master/knowledge
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const source=process.argv[2];if(!source)throw Error('Provide local prior reviewed master/knowledge directory');
const {findPreferredGuideForAchievement,getEntry}=await import(pathToFileURL(path.resolve(source,'content.js')));
const base=JSON.parse(fs.readFileSync('catalogue-v2.json'));const proposal=JSON.parse(fs.readFileSync('docs/review/catalogue-balance.json'));
const guides={};for(const n of base.achievements){const g=findPreferredGuideForAchievement(n.id);assert(g,n.id);guides[n.id]=g;}
for(const n of proposal.additions.filter(n=>n.handbookReference)){const g=getEntry(n.handbookReference.guideId);assert(g,n.id);guides[n.id]=g;}
const names=['id','title','intro','equipment','entry','technique','exercises','corrections','practice','milestones','advanced','test','safety','references'];
const compact=Object.fromEntries(Object.entries(guides).map(([id,g])=>[id,Object.fromEntries(names.map(k=>[k,g[k]]))]));
fs.writeFileSync('review/catalogue-balance/handbook-snapshot.js','// Exact prior reviewed guide fields from definitive 80ec9705; training only, not current eligibility.\nconst ucReviewHandbook='+JSON.stringify(compact)+';\n');
console.log('Mapped',Object.keys(guides).length,'previously reviewed guide records');
