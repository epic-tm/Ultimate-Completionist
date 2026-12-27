/* Explicitly disabled on deployed hosts. Preview route links are local-only. */
(() => {
  if(!['localhost','127.0.0.1','[::1]'].includes(location.hostname))return;
  const library=document.querySelector('#library section'),minigames=document.querySelector('#minigames section');
  if(!library||!minigames)return;
  function button(label,href){const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',()=>{location.assign(href)});return b}
  const hub=button('Learning World · Review','master/index.html');library.insertBefore(hub,document.getElementById('libraryBack'));
  const start=button('Play Minigames · Review','master/games/index.html');const note=minigames.querySelector('p');if(note)note.textContent='Review build · local play';minigames.insertBefore(start,document.getElementById('gamesBack'));
})();
