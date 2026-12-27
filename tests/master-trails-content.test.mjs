import assert from 'node:assert/strict';
import fs from 'node:fs';
import {paths} from '../master/trails-data.mjs';
import {getEntry,getRecallCards} from '../master/knowledge/content.js';
import {GAMES} from '../master/games/game-data.js';
const cat=JSON.parse(fs.readFileSync(new URL('../catalogue-v2.json',import.meta.url)));
const slug=v=>v.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const ids=new Set(cat.achievements.map(a=>a.domain+'/'+a.id)),seen=new Set(),base='http://localhost/Ultimate-Completionist/master/';
assert.ok(paths.length>=10,'Meaningful initial trails across learning types');
for(const p of paths){
 assert.ok(!seen.has(p.id));seen.add(p.id);
 assert.deepEqual(p.steps.map(s=>s[0]),['Diagnose','Learn','Practise','Correct','Verify','Retain']);
 for(const [stage,text,href,label] of p.steps){
  assert.ok(text.length>20&&label.length>0);const u=new URL(href,base);assert.equal(u.origin,'http://localhost');
  if(u.pathname.endsWith('/knowledge/index.html')){
   const e=getEntry(u.searchParams.get('entry'));assert.ok(e,p.id+' invalid entry '+href);assert.equal(e.kind,u.searchParams.get('mode')==='handbook'?'guide':'article');
  }else if(u.pathname.endsWith('/recall/index.html')){
   const id=u.searchParams.get('guide')||u.searchParams.get('article');assert.ok(getEntry(id),p.id+' invalid review entry');assert.ok(getRecallCards(id).length>0,p.id+' no linked cards');
  }else if(u.pathname.endsWith('/atlas.html'))assert.ok(ids.has(u.searchParams.get('achievement')),p.id+' invalid existing attainment ID');
  else if(u.pathname.endsWith('/games/index.html')){
   const g=GAMES.find(x=>x.id===u.searchParams.get('game'));assert.ok(g,p.id+' invalid game');
   if(u.searchParams.has('variant'))assert.ok(g.variants.some(v=>slug(v[0])===u.searchParams.get('variant')),p.id+' invalid game variant');
  }else assert.equal(u.pathname,'/Ultimate-Completionist/index.html',p.id+' unrecognized local route');
 }
}
console.log('PASS:',paths.length,'real learning recipes, 6 stages each; every article, guide, Recall card, existing achievement and minigame variant ID resolved.');
