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
 'profile.js':'6f493a6479518b18e6c97a84b3e6d8be6d95013f4bb00e1128ff7bb37f3a7520',
 'profile.css':'794d74d3526f3a72a4a3883ecba5a6d3223fdcfe4daf97c5f15bdf8d94141573',
 'social.js':'c06f7d11cf5188322c440e178560fdcc0ce5bbf6caa5c261f3378fe81bc4f834',
 'social.css':'9da0fe6a939741bcb32c0c9e7393d37fbf9635f42b637b5c11212c3a1b6d6596',
 'sync.js':'de4c4fca2e0fbb8f325af1fd0fc6d6e1e12679cb3c925356e220d514274779a9',
 'ui-frames/challenge-earned.png':'fd1d7c1e4b3ffac3b1a5f1f6c76a2b512194cf2eb7137fb10a9a9a2ce496b233',
 'ui-frames/challenge.png':'6c1c9fe6ce9d72030508528640aa794496dd23777338cc80b37b08995295527d',
 'ui-frames/standard-earned.png':'22572187b370226ff2ab8ece26d024d88046f226721ca08794b25095c69c5e70',
 'ui-frames/standard.png':'457ff80d6131aeb2d70b6f0652cb2cfe560f57e28040a20597f63903f98d5dec',
 'gateway.js':'4172982a29f0a2ac0757e12a016035d570d18190c76b01b0db244b3f3bd39262'
};
for(const [file,expected] of Object.entries(original))assert.equal(sha(fs.readFileSync(path.join(root,file))),expected,file+' changed');
for(const [file,expected] of Object.entries({'index.html':'46373d7b14e81104944743198f612eeddf50059c81e06a1807012c5d298aaa1b','achievements-v2.html':'d1741e6a4d7d7236e74a65433f872b1fe4113bc06f71617304be617b2fe78bea'})){
 const font=fs.readFileSync(path.join(root,file),'utf8').match(/@font-face\s*\{[^}]+\}/g);
 assert.equal(font.length,1,file+' has extra font definitions');assert.equal(sha(font[0]),expected,file+' original font changed');
}
assert.equal(sha(fs.readFileSync(path.join(root,'assets/epic-stone.jpg'))),'66ba9284384aaa0a88b761443d01fcc40a2c72374ca47d4cce20b6d4888251d9','Exact owner stone texture');
console.log('PASS: original embedded font definitions, four frames, catalogue, progress, profile, sync, gateway and exact user stone verified byte-for-byte.');
