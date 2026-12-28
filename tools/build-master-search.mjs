import {readFileSync as read, writeFileSync as write} from 'node:fs';
import {articles,guides} from '../master/knowledge/content.js';
import {GAMES} from '../master/games/game-data.js';
import {variantSlug} from '../master/games/engine.js';
import {paths} from '../master/trails-data.mjs';
import {PROTOCOLS} from '../master/assessments/protocols.js';
import {createRequire} from 'node:module';
const {sets:academicPacks}=createRequire(import.meta.url)('../master/academics/practice-sets.js');
const json=(f,prefix)=>JSON.parse(read(new URL(f,import.meta.url),'utf8').split('\n').find(l=>l.startsWith(prefix)).slice(prefix.length).replace(/;\s*$/,''));
const catalogue=json('../achievement-data-v2.js','const ucCatalogue=');
const candidates=json('../achievement-candidates.js','const ucMasterAchievementCandidates=');
const academic=JSON.parse(read(new URL('../master/academics/manifest.json',import.meta.url),'utf8'));
const url=(file,p)=>file+'?'+new URLSearchParams(p),data=[];
const row=(id,type,title,topic,summary,href,keywords='')=>data.push({id,type,title,topic,summary,href,keywords});
for(const a of [...catalogue.achievements,...candidates.additions])if(!a.hidden)row(`${a.domain}/${a.id}`,'achievement',a.title,a.domain+(candidates.additions.includes(a)?' · candidate':''),(candidates.refinements[a.id]?.requirement||a.requirement),url('atlas.html',{achievement:`${a.domain}/${a.id}`}),(a.skill||'')+' '+(a.discipline||'')+(candidates.additions.includes(a)?' candidate':''));
const visibleAchievements=new Set(data.filter(r=>r.type==='achievement').map(r=>r.id));
for(const p of PROTOCOLS)if(visibleAchievements.has(p.domain+'/'+p.id))row('benchmark:'+p.id,'benchmark',p.title,p.playable?'Unverified practice':'Observer protocol',p.criterion,url('assessments/index.html',{protocol:p.domain+'/'+p.id}),p.category+' objective benchmark assessment practice verification');
for(const a of articles)row(a.id,'article',a.title,a.subject,a.intro,url('knowledge/index.html',{mode:'encyclopedia',entry:a.id}),a.level+' '+a.concepts.join(' '));
for(const g of guides)row(g.id,'guide',g.title,g.domain,g.intro,url('knowledge/index.html',{mode:'handbook',entry:g.id}),g.level+' '+g.equipment.join(' '));
for(const a of academic.lessons)row(a.id,'lesson',a.title,a.subject,a.goal,url('academics/index.html',{topic:a.id}),'Leaving Certificate LC 2028 '+a.curriculumAlignment.section);
for(const p of academicPacks)row('practice:'+p.id,'practice',p.title,p.subject,p.description,url('academics/index.html',{practice:p.id}),'Leaving Certificate original mixed practice not SEC question');
for(const g of GAMES){
 row('game:'+g.id,'game',g.name,g.skill,g.description,url('games/index.html',{game:g.id}),g.variants.map(v=>v[0]).join(' '));
 for(const [name,description] of g.variants){const slug=variantSlug(name);row('game:'+g.id+':'+slug,'game',g.name+' · '+name,g.skill,description,url('games/index.html',{game:g.id,variant:slug}),'practice local minigame '+g.name);}
}
for(const p of paths)row('path:'+p.id,'path',p.name,p.tag,p.summary,url('trails.html',{path:p.id}));
const ids=new Set();for(const r of data){if(ids.has(r.id)||!r.title||!r.href||!r.summary)throw Error('Invalid entry: '+JSON.stringify(r));ids.add(r.id)}
const encoded=JSON.stringify(data)+'\n';const dest=new URL('../master/search-index.json',import.meta.url);
if(process.argv.includes('--check')){if(read(dest,'utf8')!==encoded)throw Error('Regenerate with node tools/build-master-search.mjs');}else write(dest,encoded);
console.log('Indexed',data.length,'public review learning destinations; hidden achievements omitted.');
