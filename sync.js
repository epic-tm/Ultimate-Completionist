(() => {
  const $=id=>document.getElementById(id);
  const store=window.questStore, device=store.deviceKey, guestKey=store.guestKey;
  const panel=$('cloud'), form=$('login'), status=$('qSync');
  const empty=()=>({history:{},custom:{}});
  const read=k=>JSON.parse(localStorage.getItem(k))||empty();
  const write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
  const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  let client,user,key=guestKey,busy=false,pending=false,loading,transition=0,authorizing=false,signupMode=false;
  function show(label,info){
    status.textContent=label.includes('Retry')?'Settings - Retry':'Settings';
    status.title=label;
    const message=user?user.email:info;
    if($('syncInfo').textContent!==message)$('syncInfo').textContent=message;
    $('syncInfo').title=label.includes('Retry')?info:'';
    $('authTabs').hidden=!!user;form.hidden=!!user||signupMode;$('register').hidden=!!user||!signupMode;$('account').hidden=!user;
    const contains=k=>{const d=read(k);return Object.values(d.history||{}).some(x=>x.length)||Object.values(d.custom||{}).some(x=>x.length)||Object.keys(d.records||{}).length>0};
    $('importSave').hidden=!user||!contains(guestKey);
    $('importLegacy').hidden=!user||!store.founder||!contains(device);
    const zone=store.snapshot().settings?.timezone||'';if($('ucZone').value!==zone)$('ucZone').value=zone;

  }
  function guest(){show('Device only - Sign in','Sign in to sync quests across devices. Your device save stays separate until you merge it.')}
  // Apply changes since this device's last successful save to the latest remote copy.
  function merge(base,local,remote){
    const out=structuredClone(remote);
    for(const field of ['history','custom']){
      for(const k of new Set([...Object.keys(base[field]),...Object.keys(local[field])])){
        const before=base[field][k]||[], now=local[field][k]||[];
        if(equal(before,now))continue;
        const kept=(remote[field][k]||[]).filter(n=>!before.includes(n)||now.includes(n));
        out[field][k]=[...new Set([...kept,...now.filter(n=>!before.includes(n))])];
      }
    }
    for(const g of Object.keys({...base.instructions,...local.instructions})){
      const before=base.instructions?.[g]||{},now=local.instructions?.[g]||{};
      out.instructions??={};out.instructions[g]??={};
      for(const n of Object.keys({...before,...now})){
        if(before[n]===now[n])continue;
        if(Object.hasOwn(now,n))Object.defineProperty(out.instructions[g],n,{value:now[n],enumerable:true,configurable:true,writable:true});
        else delete out.instructions[g][n];
      }
    }
    // Keep each date's original requirements when custom quests change.
    for(const [date,plan] of Object.entries(local.plans||{})){
      if(!equal(base.plans?.[date],plan)){
        out.plans??={};
        if(!out.plans[date]||base.plans?.[date])out.plans[date]=plan;
      }
    }
    for(const group of ['Schedule','Dailies']){
      const before=base.questPrefs?.[group]||{},now=local.questPrefs?.[group]||{};
      for(const [k,v] of Object.entries(now)){
        if(equal(before[k],v))continue;
        out.questPrefs??={};out.questPrefs[group]??={};
        const changed={};for(const [field,val] of Object.entries(v))if(!equal(before[k]?.[field],val))changed[field]=val;
        Object.defineProperty(out.questPrefs[group],k,{value:{...out.questPrefs[group][k],...changed},enumerable:true,writable:true,configurable:true});
      }
      if(!equal(base.questOrder?.[group],local.questOrder?.[group])&&local.questOrder?.[group]){
        out.questOrder??={};out.questOrder[group]=local.questOrder[group];
      }
    }
    for(const [date,groups] of Object.entries(local.questObjectives||{}))for(const group of ['Schedule','Dailies']){
      for(const [k,v] of Object.entries(groups[group]||{})){
        if(equal(base.questObjectives?.[date]?.[group]?.[k],v))continue;
        out.questObjectives??={};out.questObjectives[date]??={};out.questObjectives[date][group]??={};
        Object.defineProperty(out.questObjectives[date][group],k,{value:v,enumerable:true,writable:true,configurable:true});
      }
    }
    if(!equal(base.settings?.timezone,local.settings?.timezone)&&Object.hasOwn(local.settings||{},'timezone')){
      out.settings={...out.settings,timezone:local.settings.timezone};
    }
    for(const field of ['imports','results','records']){
      for(const [k,v] of Object.entries(local[field]||{})){
        if(!equal(base[field]?.[k],v)){
          out[field]??={};out[field][k]=v;
        }
      }
    }
    // Each date / group / quest practice record merges independently; no private
    // target data is copied into profile progress, and no existing field is reset.
    for(const [date,groups] of Object.entries(local.questPractice||{})){
      if(!/^20[0-9]{2}-[0-9]{2}-[0-9]{2}$/.test(date))continue;
      for(const group of ['Schedule','Dailies']){
        for(const [name,value] of Object.entries(groups?.[group]||{})){
          if(equal(base.questPractice?.[date]?.[group]?.[name],value))continue;
          if(!value||typeof value!=='object'||!Number.isFinite(value.value)||value.value<0||value.value>1000000000||!Number.isFinite(value.target?.value)||value.target.value<=0||value.target.value>1000000000||typeof value.target.unit!=='string'||value.target.unit.length>24)continue;
          out.questPractice??={};out.questPractice[date]??={};out.questPractice[date][group]??={};
          Object.defineProperty(out.questPractice[date][group],name,{value:{target:{value:value.target.value,unit:value.target.unit},value:value.value,...(typeof value.logged==='boolean'?{logged:value.logged}:{})},enumerable:true,writable:true,configurable:true});
        }
      }
    }
    return out;
  }
  let reported='';
  async function report(progress,uid){
    if(!store.founder)return;
    const date=store.today();
    const tasks=progress.plans?.[date]?.Dailies;
    if(reported===uid+date||!tasks?.length||!tasks.every(n=>progress.history[date]?.includes(n.toLowerCase())))return;
    try{
      const response=await client.functions.invoke('daily-report',{body:{date}});
      if(response.data?.ok)reported=uid+date;
    }catch{}
  }
  async function sync(){
    if(!user||authorizing)return;
    if(busy){pending=true;return}
    const k=key,uid=user.id;
    busy=true;
    try{
      for(let attempt=0;attempt<3;attempt++){
        const table=()=>client.from('quest_saves');
        const {data:row,error}=await table().select('revision,progress').eq('user_id',uid).maybeSingle();
        if(error)throw error;
        if(key!==k)return;
        const local=read(k),base=read(k+':base');
        const progress=merge(base,local,row?.progress||empty());
        if(!row||!equal(progress,row.progress)){
          const op=row?table().update({progress}).eq('user_id',uid).eq('revision',row.revision):
            table().insert({user_id:uid,progress});
          const result=await op.select('revision').maybeSingle();
          if(result.error?.code==='23505')continue;
          if(result.error)throw result.error;
          if(!result.data)continue;
        }
        if(key!==k)return;
        const current=read(k),latest=equal(current,local)?progress:merge(local,current,progress);
        write(k+':base',progress);
        if(!equal(current,latest)){write(k,latest);store.reload()}
        if(!equal(latest,progress)){pending=true;return}
        store.setReady();window.publishProfileProgress?.();report(progress,uid);
        show('Quests synced','Quest history, custom tasks and instructions are synced. Merging adds device check-ins and custom tasks.');
        return;
      }
      throw Error();
    }catch{
      if(key===k)show('Sync pending - Retry','Could not sync. Check your connection and browser storage, then retry.');
    }finally{
      busy=false;
      if(pending){pending=false;sync()}
    }
  }
  async function switchUser(session){
    const next=session?.user;
    if(next?.id===user?.id){await UC.session(client,next);return}
    const current=++transition;authorizing=true;
    user=next;key=user?device+':'+user.id:guestKey;
    // session changes UC.uid synchronously, before any account-scoped rendering.
    const role=UC.session(client,next);
    store.select(key);
    if(user)show('Syncing...','Loading account and quest save.');
    await role;
    if(current!==transition)return;
    authorizing=false;
    if(user){sync();panel.close()}else guest();
  }
  let connecting;
  function connect(){
    if(connecting)return connecting;
    connecting=initializeConnection().finally(()=>{connecting=null});
    return connecting;
  }
  async function initializeConnection(){
    if(!window.ucAchievementRelease?.canConnect(window.location)){
      show('Preview - offline','Review build: account connection and production sync are disabled outside the live site.');
      return;
    }
    if(client){await UC.session(client,user);return;}
    if(!loading)loading=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.min.js';
      script.onload=resolve;script.onerror=reject;document.head.append(script);
    });
    try{
      await loading;
      if(client)return;
      client=window.supabase.createClient('https://dxelvzanfkecqmwywlis.supabase.co','sb_publishable_sYQwqszgirLj8nBoy8lsuA_Pnzd68Kc',{
        auth:{storageKey:'uc-auth',detectSessionInUrl:true},
        global:{fetch:(url,opts)=>fetch(url,{...opts,signal:opts?.signal||AbortSignal.timeout(15000)})}
      });
      client.auth.onAuthStateChange((event,session)=>setTimeout(()=>switchUser(session),0));
      const {data}=await client.auth.getSession();
      await switchUser(data.session);
      
    }catch{
      client=null;loading=null;
      show('Device only - Retry','Cannot connect to sign-in. Check your internet connection and try again.');
    }
  }
  window.connectUC=connect;
  window.questSaved=k=>{if(user&&key===k&&!authorizing)sync()};
  status.onclick=()=>{if(!panel.open)panel.showModal();connect()};
  $('dismiss').onclick=()=>panel.close();
  panel.onclose=()=>{form.reset();$('register').reset()};
  addEventListener('popstate',()=>panel.close());
  function authMode(create){
    signupMode=create;$('signInTab').setAttribute('aria-pressed',String(!create));$('signUpTab').setAttribute('aria-pressed',String(create));
    if(!user){form.hidden=create;$('register').hidden=!create}
    $('syncInfo').textContent=create?'Use your one-time invitation to join.':'Sign in with your email and password.';
  }
  $('signInTab').onclick=()=>authMode(false);$('signUpTab').onclick=()=>authMode(true);
  async function authenticate(e,signup){
    e.preventDefault();
    const f=e.currentTarget, email=$(signup?'ucNewEmail':'ucEmail'), password=$(signup?'ucNewPassword':'ucPassword'), code=$('ucInvite').value.trim().toLowerCase();
    const credentials={email:email.value.trim(),password:password.value};
    const display=$('ucNewName').value.trim();
    if(signup&&(!display||!/^[a-f0-9]{40}$/.test(code)||credentials.password.length<8||credentials.password===code)){
      $('syncInfo').textContent='Use a valid invite, display name and separate password of at least 8 characters.';return
    }
    const buttons=f.querySelectorAll('button');buttons.forEach(b=>b.disabled=true);
    try{
      await connect();if(!client)return;
      const result=signup?await client.auth.signUp({...credentials,options:{data:{display_name:display,uc_proof:await UC.hash(code)},emailRedirectTo:location.origin+location.pathname}}):await client.auth.signInWithPassword(credentials);
      if(result.error)throw Error(signup?'Check the invitation and email, or sign in if already activated.':result.error.message);
      password.value='';if(signup)$('ucInvite').value='';
      if(result.data.session)await switchUser(result.data.session);
      else {authMode(false);$('syncInfo').textContent='Check your email to confirm your account, then sign in with your chosen password.'}
    }catch(err){$('syncInfo').textContent=err.message||'Sign-in failed. Try again.'}
    finally{buttons.forEach(b=>b.disabled=false)}
  }
  form.onsubmit=e=>authenticate(e,false);$('register').onsubmit=e=>authenticate(e,true);
  const zone=$('ucZone'),auto=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
  zone.add(new Option('Automatic · '+auto,''));
  for(const z of [...new Set([auto,'UTC','Europe/Dublin',...(Intl.supportedValuesOf?.('timeZone')||['America/New_York','Asia/Manila','Asia/Tokyo','Australia/Sydney'])])].sort())zone.add(new Option(z.replaceAll('_',' '),z));
  zone.onchange=()=>store.setTimezone(zone.value);
  $('logout').onclick=async()=>{
    try{
      if((busy||!equal(read(key),read(key+':base')))&&
         !confirm('Changes are still pending. Sign out and keep them on this device until your next sign-in?'))return;
      const result=await client.auth.signOut({scope:'local'});
      if(result.error)throw result.error;
      await switchUser(null);
    }catch{$('syncInfo').textContent='Could not sign out. Reconnect and try again.'}
  };
  $('retry').onclick=sync;
  $('importSave').onclick=()=>{
    if(!user)return;
    try{
      if(!confirm('Merge this browser’s guest quest activity into your account?'))return;
      write(key,merge(empty(),read(guestKey),read(key)));
      store.reload();window.questSaved(key);
    }catch{$('syncInfo').textContent='Unable to merge. Check browser storage.'}
  };
  $('importLegacy').onclick=()=>{
    if(!user||!store.founder||!confirm('Recover older device quests into your Founder account? Existing records are preserved.'))return;
    write(key,merge(empty(),read(device),read(key)));store.reload();window.questSaved(key);
  };
  addEventListener('online',sync);
  addEventListener('storage',e=>{if(e.key==='uc-auth'&&!client)connect()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
  setInterval(()=>{if(!document.hidden&&['#quests','#dashboard'].includes(location.hash))sync()},60000);
  try{guest();const params=new URLSearchParams(location.search),authHash=new URLSearchParams(location.hash.slice(1));if(localStorage.getItem('uc-auth')||params.has('code')||authHash.has('access_token')||authHash.has('error_description'))connect()}catch{}
})();
