(() => {
  const $=id=>document.getElementById(id);
  const store=window.questStore, device=store.deviceKey;
  const panel=$('cloud'), form=$('login'), status=$('qSync');
  const empty=()=>({history:{},custom:{}});
  const read=k=>JSON.parse(localStorage.getItem(k))||empty();
  const write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
  const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  let client,user,key=device,busy=false,pending=false,loading;
  function show(label,info){
    status.textContent=label.includes('Retry')?'Account - Retry':'Account';
    status.title=label;
    $('syncInfo').textContent=(user?user.email+' - ':'')+info;
    form.hidden=!!user;$('account').hidden=!user;
    const guestData=read(device);
    $('importSave').hidden=![...Object.values(guestData.history),...Object.values(guestData.custom)].some(items=>items.length);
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
    for(const field of ['imports','results','records']){
      for(const [k,v] of Object.entries(local[field]||{})){
        if(!equal(base[field]?.[k],v)){
          out[field]??={};out[field][k]=v;
        }
      }
    }
    return out;
  }
  let reported='';
  async function report(progress,uid){
    const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Dublin'}).format(new Date());
    const tasks=progress.plans?.[date]?.Dailies;
    if(reported===uid+date||!tasks?.length||!tasks.every(n=>progress.history[date]?.includes(n.toLowerCase())))return;
    try{
      const response=await client.functions.invoke('daily-report',{body:{date}});
      if(response.data?.ok)reported=uid+date;
    }catch{}
  }
  async function sync(){
    if(!user)return;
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
        report(progress,uid);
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
  function renderFounder(account){
    const meta=account?.app_metadata||{};
    const verified=meta.uc_verified===true;
    for(const node of document.querySelectorAll('#identity .uc-verification, .dash-sidebar .uc-verification'))node.remove();
    if(!verified)return;
    const targets=[document.querySelector('#identity div:not(.sky):not(.portrait)') ,document.querySelector('.dash-sidebar strong')];
    const profile=document.querySelector('#identity .uc-name');
    targets[0]=profile;
    for(const target of targets){
      if(!target)continue;
      const badge=document.createElement('span');
      badge.className='uc-verification';
      badge.style.cssText='display:inline-block;margin-left:6px;color:white;font: bold 15px sans-serif;vertical-align:middle';
      badge.textContent='✓';
      badge.title=meta.uc_founder===true?'Verified · Founder · Member #0001':'Verified';
      badge.setAttribute('aria-label',badge.title);
      target.append(badge);
    }
  }
  function switchUser(session){
    const next=session?.user;
    renderFounder(next);
    if(next?.id===user?.id)return;
    user=next;key=user?device+':'+user.id:device;
    store.select(key);
    if(user){show('Syncing...','Loading quest save.');sync()}else guest();
  }
  async function connect(){
    if(client)return;
    if(!loading)loading=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.min.js';
      script.onload=resolve;script.onerror=reject;document.head.append(script);
    });
    try{
      await loading;
      if(client)return;
      client=window.supabase.createClient('https://dxelvzanfkecqmwywlis.supabase.co','sb_publishable_sYQwqszgirLj8nBoy8lsuA_Pnzd68Kc',{
        auth:{storageKey:'uc-auth',detectSessionInUrl:false},
        global:{fetch:(url,opts)=>fetch(url,{...opts,signal:opts?.signal||AbortSignal.timeout(15000)})}
      });
      client.auth.onAuthStateChange((event,session)=>setTimeout(()=>switchUser(session),0));
      const {data}=await client.auth.getSession();
      switchUser(data.session);
      if(data.session){const {data:verifiedData}=await client.auth.getUser();if(user?.id===verifiedData?.user?.id)renderFounder(verifiedData.user);}
    }catch{
      loading=null;
      show('Device only - Retry','Cannot connect to sign-in. Check your internet connection and try again.');
    }
  }
  window.questSaved=k=>{if(user&&key===k){show('Syncing...','Saving changes.');sync()}};
  status.onclick=()=>{panel.showModal();connect()};
  $('dismiss').onclick=()=>panel.close();
  panel.onclose=()=>form.reset();
  addEventListener('popstate',()=>panel.close());
  form.onsubmit=async e=>{
    e.preventDefault();
    const signup=e.submitter?.value==='signup';
    const [email,password]=form.querySelectorAll('input');
    const credentials={email:email.value.trim(),password:password.value};
    const buttons=form.querySelectorAll('button');
    buttons.forEach(b=>b.disabled=true);
    try{
      await connect();if(!client)return;
      const result=signup?await client.auth.signUp({...credentials,options:{emailRedirectTo:location.origin+location.pathname}}):
        await client.auth.signInWithPassword(credentials);
      if(result.error)throw result.error;
      password.value='';
      if(result.data.session)switchUser(result.data.session);
      else $('syncInfo').textContent='Check your email to confirm your account, then return here and sign in.';
    }catch(err){$('syncInfo').textContent=err.message||'Sign-in failed. Try again.'}
    finally{buttons.forEach(b=>b.disabled=false)}
  };
  $('logout').onclick=async()=>{
    try{
      if((busy||!equal(read(key),read(key+':base')))&&
         !confirm('Changes are still pending. Sign out and keep them on this device until your next sign-in?'))return;
      const result=await client.auth.signOut({scope:'local'});
      if(result.error)throw result.error;
      switchUser(null);
    }catch{$('syncInfo').textContent='Could not sign out. Reconnect and try again.'}
  };
  $('retry').onclick=sync;
  $('importSave').onclick=()=>{
    if(!user)return;
    try{
      write(key,merge(empty(),read(device),read(key)));
      store.reload();window.questSaved(key);
    }catch{$('syncInfo').textContent='Unable to merge. Check browser storage.'}
  };
  addEventListener('online',sync);
  addEventListener('storage',e=>{if(e.key==='uc-auth'&&!client)connect()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
  setInterval(()=>{if(!document.hidden&&['#quests','#dashboard'].includes(location.hash))sync()},60000);
  try{guest();if(localStorage.getItem('uc-auth'))connect()}catch{}
})();
