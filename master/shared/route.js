/* Shared review routing. Stores only a safe last-visited content route on this browser. */
(() => {
  'use strict';
  const base = new URL('../', document.currentScript.src);
  const routes = new Set(['knowledge/index.html','knowledge/graph.html','recall/index.html','games/index.html','games/ear-lab/index.html','games/strategy/index.html','academics/index.html','atlas.html','trails.html','index.html']);
  const allowedParams = new Set(['mode','entry','achievement','article','guide','game','variant','level','topic','practice','path']);
  const key = 'uc.master.resume.v1';
  function safeRoute(input) {
    try {
      const url = new URL(input, base);
      if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return null;
      let path = url.pathname.slice(base.pathname.length);
      if (path.endsWith('/')) path += 'index.html';
      if (!routes.has(path) || path === 'index.html') return null;
      const clean = new URLSearchParams();
      for (const [k,v] of url.searchParams) if (allowedParams.has(k) && /^[a-zA-Z0-9._:/-]{1,120}$/.test(v)) clean.set(k,v);
      return path + (clean.size ? '?' + clean : '');
    } catch { return null; }
  }
  function capture(input=location.href) {
    const route = safeRoute(input);
    if (!route) return;
    try {
      const prev = JSON.parse(localStorage.getItem(key) || '[]');
      const list = Array.isArray(prev) ? prev.filter(x => x && safeRoute(x.route) === x.route && x.route !== route) : [];
      localStorage.setItem(key, JSON.stringify([{route, visitedAt:new Date().toISOString()}, ...list].slice(0,5)));
    } catch {}
  }
  function recent() {
    try {
      const stored = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(stored) ? stored.filter(x=>x && safeRoute(x.route)===x.route && !Number.isNaN(Date.parse(x.visitedAt))).slice(0,5) : [];
    } catch { return []; }
  }
  window.ucMasterRoute = Object.freeze({base, safeRoute, capture, recent, clear(){try{localStorage.removeItem(key)}catch{}}});
  capture(); addEventListener('hashchange',()=>capture()); addEventListener('popstate',()=>capture());
  for(const name of ['pushState','replaceState']){
    const original=history[name].bind(history);
    history[name]=(...args)=>{const result=original(...args);capture();return result};
  }
  window.addEventListener('pagehide',()=>capture());
})();
