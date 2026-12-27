const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright'),{spawn}=require('node:child_process');
const axeSource=process.env.UC_AXE_JS?fs.readFileSync(process.env.UC_AXE_JS,'utf8'):require('axe-core').source;
const server=spawn('python3',['tools/serve-master-review.py','--port','8791'],{stdio:'ignore'}); const base='http://127.0.0.1:8791/Ultimate-Completionist/';
(async()=>{let b;const problems=[];let scans=0;try{await new Promise(r=>setTimeout(r,500));b=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']}: {})});
for(const size of [{width:1440,height:900},{width:390,height:844}]){
 const p=await b.newPage({viewport:size,isMobile:size.width<500,hasTouch:size.width<500});
 async function audit(target,view){
   if(!await target.evaluate('typeof axe!=="undefined"'))await target.evaluate(axeSource);
   const v=await target.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))});scans++;
   if(v.length)problems.push({width:size.width,view,violations:v});
   console.log(size.width,view,v.length+' rule violations');
 }
 for(const [route,name,selector] of [
  ['master/index.html','Hub','.station'],
  ['master/trails.html?path=geography','Path','#step-list li'],
  ['master/knowledge/index.html','Library','.book-row'],
  ['master/knowledge/index.html?mode=encyclopedia&entry=knowledge.geography.coordinates','Article','.cover-head h2'],
  ['master/knowledge/index.html?mode=handbook&entry=skill.running','Guide','.cover-head h2'],
  ['master/academics/index.html?topic=lc2028%3Aphysics%3Aacceleration','Academics lesson','#ac-body h2'],
  ['master/atlas.html?achievement=physical%2Fp-run1','Atlas details','#milestoneTitle']]){
    await p.goto(base+route);await p.evaluate(()=>document.fonts.ready);
    const target=name==='Atlas details'?(await p.locator('#achievement-atlas').elementHandle()).contentFrame():p;
    const frame=await target;await frame.locator(selector).first().waitFor({state:'visible'});await audit(frame,name);
 }
 await p.close();
}
console.log('Scans:',scans,'issues:',JSON.stringify(problems));assert.equal(problems.length,0,'Review and correct accessibility rule violations before release');
}finally{await b?.close();server.kill()}})().catch(e=>{console.error(e);process.exit(1)});
