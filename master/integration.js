/* Explicitly disabled on deployed hosts. Preview route links are local-only. */
(() => {
  if(!['localhost','127.0.0.1','[::1]'].includes(location.hostname))return;
  const library=document.querySelector('#library section'),minigames=document.querySelector('#minigames section');
  if(!library||!minigames)return;
  const routes=Object.freeze({
    world:'master/index.html', encyclopedia:'master/knowledge/index.html?mode=encyclopedia',
    handbook:'master/knowledge/index.html?mode=handbook', recall:'master/recall/index.html',
    minigames:'master/games/index.html', academics:'master/academics/index.html', trails:'master/trails.html', achievements:'master/atlas.html'
  });
  const games=new Set(['world','memory','maths','reflex','typing','knowledge','ear']);
  window.ucMasterOpen=(name,value)=>{
    if(!Object.hasOwn(routes,name))return false;
    const url=new URL(routes[name],document.baseURI);
    if(name==='minigames'&&games.has(value))url.searchParams.set('game',value);
    else if(name==='academics'&&/^lc2028:[a-z-]+:[a-z0-9-]+$/.test(value||''))url.searchParams.set('topic',value);
    else if((name==='encyclopedia'||name==='handbook')&&/^(knowledge|skill)\.[a-z0-9.-]{1,110}$/.test(value||''))url.searchParams.set('entry',value);
    else if(name==='handbook'&&/^[a-z-]+\/[a-z0-9-]{1,80}$/.test(value||''))url.searchParams.set('achievement',value);
    else if(name==='recall'&&/^knowledge\.[a-z0-9.-]{1,110}$/.test(value||''))url.searchParams.set('article',value);
    else if(name==='recall'&&/^skill\.[a-z0-9.-]{1,110}$/.test(value||''))url.searchParams.set('guide',value);
    else if(name==='recall'&&/^lc2028:[a-z-]+:[a-z0-9-]+$/.test(value||''))url.searchParams.set('topic',value);
    else if(name==='achievements'&&/^[a-z-]+\/[a-z0-9-]{1,80}$/.test(value||''))url.searchParams.set('achievement',value);
    location.assign(url.href);return true;
  };
  function button(label,route){const b=document.createElement('button');b.type='button';b.dataset.masterPreview=route;b.textContent=label;b.addEventListener('click',()=>window.ucMasterOpen(route));return b}
  for(const [label,route] of [['Learning World · Review','world'],['Encyclopedia · Review','encyclopedia'],['Handbook · Review','handbook'],['Recall · Review','recall'],['Academics · Review','academics']])library.insertBefore(button(label,route),document.getElementById('libraryBack'));
  const start=button('Play Minigames · Review','minigames');const note=minigames.querySelector('p');if(note)note.textContent='Review build · local play';minigames.insertBefore(start,document.getElementById('gamesBack'));
})();
