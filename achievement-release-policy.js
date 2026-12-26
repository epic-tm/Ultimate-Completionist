/* Review-only release switches. Change only after approving the catalogue, staging
   access tests and matching server migration. These are navigation controls, NOT authorization. */
(function (root) {
  'use strict';
  const flags=Object.freeze({memberAccess:false, memberEvidence:false, hideLegacyArchive:false, cataloguePublish:false});
  const memberRoles=new Set(['Founder','Admin','Verifier','Member']);
  const confirmed=account=>Boolean(account?.uid && memberRoles.has(account?.self?.role));
  const founder=account=>confirmed(account)&&account.self.role==='Founder';
  const achievements=(account,config=flags)=>confirmed(account)&&(founder(account)||config.memberAccess===true);
  const evidence=(account,config=flags)=>confirmed(account)&&(founder(account)||(config.memberAccess===true&&config.memberEvidence===true));
  const review=(account,config=flags)=>evidence(account,config)&&['Founder','Admin','Verifier'].includes(account.self.role);
  const archive=(account,config=flags)=>founder(account)&&config.hideLegacyArchive!==true;
  // A branch/localhost preview must never connect to the production project.
  const canConnect=location=>location?.origin==='https://epic-tm.github.io'&&/^\/Ultimate-Completionist\/(?:index\.html|[0-9]{6}\/?)?$/.test(location.pathname||'');
  const publishable=(entry,baseline,legacy,config=flags)=>{
    if(config.cataloguePublish===true)return true;
    if(baseline?.has(String(entry.item)))return true;
    return Boolean(legacy?.[entry.domain]?.some(n=>String(n.id)===String(entry.item)));
  };
  // Complete an already published version using its own node count; adding future
  // achievements must not revoke a previously earned title.
  const completedVersion=(groups,isComplete,expectedCount)=>{
    const nodes=groups.flatMap(g=>g.nodes.map(n=>[g.domain,n]));
    return nodes.length>0&&(expectedCount===undefined||nodes.length===expectedCount)&&nodes.every(([d,n])=>isComplete(d,n));
  };
  const historicalTitle=(label,published,legacy,isComplete,expectedCount)=>{
    if(label==='Ultimate Completionist')return true;
    if(label==='The One Who Remained Human')return completedVersion(published,isComplete,expectedCount);
    if(!label?.endsWith(' Master'))return false;
    const name=label.slice(0,-7);
    return [...published,...legacy].some(g=>g.name===name&&completedVersion([g],isComplete));
  };
  const policy=Object.freeze({flags,confirmed,founder,achievements,evidence,review,archive,canConnect,publishable,completedVersion,historicalTitle});
  root.ucAchievementRelease=policy;
  root.ucAchievementAccess=()=>achievements(root.UC);
  root.ucLegacyArchiveVisible=()=>archive(root.UC);
})(typeof window==='undefined'?globalThis:window);
