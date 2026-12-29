'use strict';
// Run exact shipped deterministic geometry checks on an in-memory candidate fixture.
// No application storage, account, main catalogue edits or candidate release guard changes.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const repo=path.resolve(__dirname,'..'),base=require('../catalogue-v2.json'),proposal=require('../docs/review/catalogue-balance.json');
const catalogue=structuredClone(base);catalogue.achievements.push(...structuredClone(proposal.additions));
for(const d of catalogue.domains){
  const count=new Map();for(const n of catalogue.achievements.filter(n=>n.domain===d.id&&n.counts))count.set(n.skill,(count.get(n.skill)||0)+1);
  d.count=[...count.values()].reduce((a,b)=>a+b,0);d.skills=[...count].map(([name,count])=>({name,count}));
  if(d.id==='convergence')d.skills.push({name:'Ultimate Core',count:0});
}
const js=fs.readFileSync(path.join(repo,'achievement-tree-v2.js'),'utf8');
const actual=fs.readFileSync(path.join(__dirname,'layout.test.cjs'),'utf8');
const functions=actual.slice(actual.indexOf('const start=js.indexOf'),actual.indexOf('// Pin the actual reference geometry'));
const checks=`
let tested=0;
for(const d of catalogue.domains.filter(d=>d.id!=='convergence'))for(const mode of ['compact','expanded'])for(const width of [390,1440]){
 const nodes=catalogue.achievements.filter(n=>n.domain===d.id),l=calc(d.id,mode,width,nodes);
 geometry(nodes,l);tested++;
 for(const skill of d.skills){const sample=nodes.filter(n=>n.skill===skill.name);geometry(sample,calc(d.id,mode,width,nodes,skill.name));}
}
for(const width of [390,1440])for(const mode of ['compact','expanded']){
 const l=calc('overview',mode,width),nodes=catalogue.achievements;geometry(nodes,l,true);
 assert.equal(l.positions.get('x-final').x,l.origin.x);assert.equal(l.positions.get('x-final').y,l.origin.y);
 tested++;
}
console.log('PASS:',tested,'candidate domain/overview layouts, all skill focus layouts,',catalogue.achievements.length,'nodes, every connector checked for overlap/orthogonality.');
`;
vm.runInNewContext(functions+'\n'+checks,{fs,vm,assert,path,repo,catalogue,js,console});
