'use strict';
// Use exact reviewed IDs/parents. Heavy compact route optimization is performed
// once at build time, rather than blocking a phone when opening the overview.
const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),L=require('../achievement-definitive-layout.js'),base=require('../catalogue-v2.json');
const payload=vm.runInNewContext(fs.readFileSync('achievement-definitive-data.js','utf8')+'\nucDefinitive');
const results={};
for(const [key,items] of [['published',base.achievements],['review',base.achievements.concat(payload.additions)]]){
 const layout=L.radial(items,true,null,payload.parents);
 const signature=JSON.stringify(items.map(x=>[x.id,payload.parents[x.id]??null]));
 const positions=[...layout.positions].map(([id,p])=>{const {node,...rest}=p;return [id,{...rest,node:node.virtual?{id:node.id,domain:node.domain,skill:node.skill,virtual:true,junction:!!node.junction}:null}]});
 results[key]={signature,positions,edges:layout.edges,width:layout.width,height:layout.height,origin:layout.origin.id,cardW:layout.cardW,cardH:layout.cardH,roots:layout.roots,translate:layout.translate,routeObstructions:layout.routeObstructions};
 console.log(key,layout.width,layout.height,'non-endpoint obstruction checks',layout.routeObstructions);
}
fs.writeFileSync('achievement-definitive-overview.js','/* Generated compact overview geometry. Do not edit by hand. */\nconst ucDefinitiveOverview='+JSON.stringify(results)+';\n');
