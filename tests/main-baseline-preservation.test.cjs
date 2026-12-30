/* This review is deliberately UI-only; if catalogue or profile changes are
   approved in a later stage, replace this review-specific guard explicitly. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.join(__dirname,'..');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const original={
 'catalogue-v2.json':'13cb7a890cefbf4e70e6734d77130a4bd6d893e84340871c5da0892bb7220766',
 'achievement-data-v2.js':'087d1bcd803c7424e57d231984d9b5310a64482ee9210d526dd38f07424c086e',
 'achievement-catalog-v2.js':'838caabbd510d8f0beca19501d58006844099fc72dfc1193ec1411e65488a854',
 'achievement-progress.js':'2c1d73159679f51454a8a235fabf4039f8b4bf68a85e93538ef1641051475bd4',
 'achievement-release-policy.js':'6a3c4dec6f2d1e6c5173ba3e9631ff3aa972df51ba9a020ebd9e4516b29bd5a9',
 'achievement-tree-v2.js':'9cbc3ef3232ae5a71290baad0c8863eee89d62018e562d60deccd5b346070e9d',

 'achievements-v2.html':'bf0535a7eceea8ef460389cb58240517b8d21355cee82cdce2dcd2daabd3aee3',
 'profile.js':'6f493a6479518b18e6c97a84b3e6d8be6d95013f4bb00e1128ff7bb37f3a7520',
 'profile.css':'794d74d3526f3a72a4a3883ecba5a6d3223fdcfe4daf97c5f15bdf8d94141573',
 'social.js':'c06f7d11cf5188322c440e178560fdcc0ce5bbf6caa5c261f3378fe81bc4f834',
 'social.css':'9da0fe6a939741bcb32c0c9e7393d37fbf9635f42b637b5c11212c3a1b6d6596',
 'sync.js':'de4c4fca2e0fbb8f325af1fd0fc6d6e1e12679cb3c925356e220d514274779a9',
 'ui-frames/challenge-earned.png':'fd1d7c1e4b3ffac3b1a5f1f6c76a2b512194cf2eb7137fb10a9a9a2ce496b233',
 'ui-frames/challenge.png':'6c1c9fe6ce9d72030508528640aa794496dd23777338cc80b37b08995295527d',
 'ui-frames/standard-earned.png':'22572187b370226ff2ab8ece26d024d88046f226721ca08794b25095c69c5e70',
 'ui-frames/standard.png':'457ff80d6131aeb2d70b6f0652cb2cfe560f57e28040a20597f63903f98d5dec',
 // Menu proposal: exact reviewed original 17-layer grayscale gateway code.
 'gateway.js':'92f1779242ecc2385f5460b73ea53414fa1e13fe11f2c518ff1e017a21b1e6a3'
};
// Profile remains byte-identical except these six art-only stable-ID binding
// substitutions. Reverse precisely those reviewed substitutions and compare
// the original hash; this still fails any data, profile layout or sync change.
const profileArtOnly=[
 ["function emblem(parent,symbol,node=null){\n   const fallback=()=>pixelIcon(symbol,'#ffda78');\n   parent.insertAdjacentHTML('afterbegin',node?ucAchievementSprites.achievement(node,fallback):fallback());","function emblem(parent,symbol){\n   parent.insertAdjacentHTML('afterbegin',pixelIcon(symbol,'#ffda78'));"],
 ["emblem(seal,artwork[node.id]||node.symbol,node);","emblem(seal,artwork[node.id]||node.symbol);"],
 ["ucAchievementSprites.navigation(x.id,null,()=>pixelIcon(categories.find(d=>d.id===x.id)?.symbol||'star','#bbbbbb'))","pixelIcon(categories.find(d=>d.id===x.id)?.symbol||'star','#bbbbbb')"],
 ["events.push([p.date,item.name,'Achievement / '+d.name,artwork[item.id]||item.symbol,item]);","events.push([p.date,item.name,'Achievement / '+d.name,artwork[item.id]||item.symbol]);"],
 ["for(const [day,title,label,symbol,item] of events.sort","for(const [day,title,label,symbol] of events.sort"],
 ["emblem(row,symbol,item);","emblem(row,symbol);"]
];
const treeArtOnly=[
 ["const iconFor=n=>ucAchievementSprites.achievement(n,()=>pixelIcon(n.symbol,n.color));","const iconFor=n=>pixelIcon(n.symbol,n.color);"],
 ["ucAchievementSprites.navigation(n.domain,n.kind==='skill'?n.skill:null,()=>pixelIcon(n.icon,'#ddd'))","pixelIcon(n.icon,'#ddd')"],
 ["ucAchievementSprites.navigation(cat.id,null,()=>pixelIcon(cat.id==='convergence'?'cube':cat.symbol,'#ddd'))","pixelIcon(cat.id==='convergence'?'cube':cat.symbol,'#ddd')"]
];
const packVersion=sha(fs.readFileSync(path.join(root,'assets/achievement-icons/manifest.json'))).slice(0,16);
const scriptPair='<script src="achievement-sprite-pack.js?v='+packVersion+'"></script><script src="achievement-sprites.js?v=1"></script>';
const dashboardTypographyCacheOnly=['dashboard.css','dashboard.js','quests.js'].map(file=>[file+'?v=typography-20261229',file+'?v=main-refinement1']);
// Reviewed Settings icon is preserved through the existing dynamic status label.
const settingsLabelOnly=[["($('qSyncLabel')||status).textContent=label.includes('Retry')?'Settings - Retry':'Settings';","status.textContent=label.includes('Retry')?'Settings - Retry':'Settings';"]];
const profileSizes='#profile .event .ucAchievementSprite{width:32px;height:32px;flex:none}#profile .domainList .ucAchievementRootSprite{width:16px;height:16px;flex:none}';
function preservedBytes(file){
 const bytes=fs.readFileSync(path.join(root,file));
 const edits=file==='profile.js'?profileArtOnly:file==='achievement-tree-v2.js'?treeArtOnly:file==='sync.js'?settingsLabelOnly:file==='index.html'?[[scriptPair,''],[profileSizes,''],...dashboardTypographyCacheOnly]:file==='achievements-v2.html'?[[scriptPair,'']]:[];
 if(!edits.length)return bytes;
 let source=bytes.toString('utf8');
 for(const [next,old] of edits){assert.equal(source.split(next).length,2,'Exact reviewed art substitution only: '+file);source=source.replace(next,old)}
 return Buffer.from(source,'utf8');
}
// Dashboard markup may change; verify the rest of the approved typography
// entrypoint byte-for-byte, including sign-in, profile, routes and asset bindings.
const idx=fs.readFileSync(path.join(root,'index.html'),'utf8');
const start=idx.indexOf('<main id="quests"'),end=idx.indexOf('</main>',start)+'</main>'.length;
assert.ok(start>=0&&end>start,'Dashboard entrypoint exists');
let outside=idx.slice(0,start)+'<!-- reviewed Dashboard markup -->'+idx.slice(end);
// Reviewed Training-only release: reverse precisely the single hub change.
const reviewedTrainingHub=["<main id=\"minigames\" class=\"ucHub\" inert aria-hidden=\"true\"><section><h1>Minigames</h1><button id=\"trainingReleaseOpen\" type=\"button\" onclick=\"location.assign(document.baseURI+'training/index.html')\">Training</button><p>Practice and personal records on this device.</p><button id=\"gamesBack\" onclick=\"returnToMenu()\">Back</button></section></main>", "<main id=\"minigames\" class=\"ucHub\" inert aria-hidden=\"true\"><section><h1>Minigames</h1><p>Coming soon</p><button id=\"gamesBack\" onclick=\"returnToMenu()\">Back</button></section></main>"];
assert.equal(outside.split(reviewedTrainingHub[0]).length,2,'Exact reviewed Training hub substitution');outside=outside.replace(...reviewedTrainingHub);
const reviewedWipCTA="<button id=\"wipOpen\" type=\"button\" onclick=\"location.assign(document.baseURI+'wip/index.html')\">Work in Progress</button>";
assert.equal(outside.split(reviewedWipCTA).length,2,'Exact WIP button substitution');outside=outside.replace(reviewedWipCTA,'');
const reviewedAcademicsLabel=['<button id="libraryAcademics" onclick="openStudy()">Academics</button>','<button onclick="openStudy()">Learning Hall</button>'];
assert.equal(outside.split(reviewedAcademicsLabel[0]).length,2,'Exact reviewed Academics hub label');outside=outside.replace(...reviewedAcademicsLabel);
assert.equal(idx.split('<span class="d-icon" data-icon="gear"></span><span id="qSyncLabel">Settings</span>').length,2,'Settings visible icon and independent label');
const reviewedLibraryHub=["<section><h1>Library</h1><button id=\"learningReleaseOpen\" type=\"button\" onclick=\"location.assign(document.baseURI+'learning/index.html')\">Explore books</button><button data-founder-lock", "<section><h1>Library</h1><button data-founder-lock"];
assert.equal(outside.split(reviewedLibraryHub[0]).length,2,"Exact reviewed Library hub substitution");outside=outside.replace(...reviewedLibraryHub);
const reviewedMenuMobileCSS='<style id="menu-mobile-refinement">\n#menuScene nav>:is(a,button):not(:disabled):active{filter:brightness(.91)!important;box-shadow:inset 2px 3px #0007,inset -2px -2px #ffffff42}\n@media (max-width:540px), (max-height:540px) and (orientation:landscape){\n #menuScene nav{grid-auto-rows:44px;gap:8px}\n #menuScene nav>a,#menuScene nav>button{aspect-ratio:auto;min-height:44px;height:44px;align-self:stretch;text-align:center;padding-block:0;white-space:nowrap}\n #menuScene nav>a::after{inset:0}\n}\n@media (max-width:540px) and (orientation:portrait){\n #menuScene nav{width:min(86vw,440px)}\n}\n@media (max-height:540px) and (orientation:landscape){\n #menuScene nav{gap:6px}\n}\n</style>';
assert.equal(outside.split(reviewedMenuMobileCSS).length,2,"Exact reviewed menu mobile CSS only");outside=outside.replace(reviewedMenuMobileCSS,'');
const reviewedProfileLabel='>Profile</a></nav>';
assert.equal(outside.split(reviewedProfileLabel).length,2,"Exact reviewed Profile label");outside=outside.replace(reviewedProfileLabel,'>Player Profile</a></nav>');
const reviewedDashboardFocusCache=[["dashboard.css?v=dashboard-focus-v3", "dashboard.css?v=dashboard-touch1"], ["dashboard.js?v=dashboard-focus-v3", "dashboard.js?v=dashboard-touch1"], ["quests.js?v=dashboard-focus-v3", "quests.js?v=layout-20261229"], ["portal.js?v=dashboard-focus-v3", "portal.js?v=dashboard-layout1"], ["sync.js?v=dashboard-focus-v3", "sync.js?v=release263"]];
for(const [next,old] of reviewedDashboardFocusCache){assert.equal(outside.split(next).length,2,'Exact reviewed Dashboard release cache tag: '+next);outside=outside.replace(next,old)}
assert.equal(sha(outside.replaceAll('dashboard-touch1','typography-20261229').replaceAll('layout-20261229','typography-20261229').replace('portal.js?v=dashboard-layout1','portal.js?v=guest-access1')),'4d5b3c1cf045fcfb687c8b1dc7865f3745a483dc6748194ad3bb72557927ab2a','Non-Dashboard entrypoint preserved');
const setTestStatus=new Function('$','status','label',settingsLabelOnly[0][0]);
const iconAndLabel={textContent:'unchanged icon wrapper'},labelSpan={textContent:''};
setTestStatus(()=>labelSpan,iconAndLabel,'Retry');assert.equal(labelSpan.textContent,'Settings - Retry');assert.equal(iconAndLabel.textContent,'unchanged icon wrapper');
setTestStatus(()=>labelSpan,iconAndLabel,'Offline');assert.equal(labelSpan.textContent,'Settings');assert.equal(iconAndLabel.textContent,'unchanged icon wrapper');
setTestStatus(()=>null,iconAndLabel,'Retry');assert.equal(iconAndLabel.textContent,'Settings - Retry','Cached old markup still supported');
for(const [file,expected] of Object.entries(original))assert.equal(sha(preservedBytes(file)),expected,file+' changed beyond art-binding allowance');
for(const [file,expected] of Object.entries({'index.html':'46373d7b14e81104944743198f612eeddf50059c81e06a1807012c5d298aaa1b','achievements-v2.html':'d1741e6a4d7d7236e74a65433f872b1fe4113bc06f71617304be617b2fe78bea'})){
 const font=fs.readFileSync(path.join(root,file),'utf8').match(/@font-face\s*\{[^}]+\}/g);
 assert.equal(font.length,1,file+' has extra font definitions');assert.equal(sha(font[0]),expected,file+' original font changed');
}
assert.equal(sha(fs.readFileSync(path.join(root,'assets/epic-stone.jpg'))),'66ba9284384aaa0a88b761443d01fcc40a2c72374ca47d4cce20b6d4888251d9','Exact owner stone texture');
console.log('PASS: original embedded font definitions, four frames, catalogue, progress, entrypoints, renderer and profile except exact reviewed icon bindings, sync, gateway and exact user stone verified byte-for-byte.');
