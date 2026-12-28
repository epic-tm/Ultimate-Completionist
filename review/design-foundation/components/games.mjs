/** Interactive Stage 1 visual proof. No accounts, storage, network, online counts or rankings. */
const GAMES = [
  { id: 'world', title: 'World Explorer', icon: 'world.png', description: 'Countries, capitals, flags and maps', detail: 'Practice recalling capitals without typing. Reveal the answer, then mark your own recall.' },
  { id: 'memory', title: 'Memory Arena', icon: 'memory.png', description: 'Numbers, cards and sequence recall', detail: 'A future memory-practice station. This visual gallery demonstrates its lobby, not its training engine.' },
  { id: 'maths', title: 'Maths Rush', icon: 'maths.png', description: 'Mental arithmetic and useful techniques', detail: 'A future calculation-practice station. The engine is outside Stage 1.' },
  { id: 'ear', title: 'Ear Lab', icon: 'ear.png', description: 'Pitch, intervals and rhythm', detail: 'A future ear-training station. No audio tests or pitch assessment are implemented in this visual gallery.' }
];
const QUESTION_SET = [
  { q: 'What is the capital of Ireland?', a: 'Dublin', hint: 'Ireland is an island in north-west Europe.' },
  { q: 'What is the capital of Japan?', a: 'Tokyo', hint: 'Tokyo lies on the island of Honshu.' },
  { q: 'What is the capital of Brazil?', a: 'Brasília', hint: 'Brasília replaced Rio de Janeiro as the capital in 1960.' }
];
const projectRoot = 'review/design-foundation/project-assets/';
function node(tag, className = '', text = '') {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}
function makeButton(label, fn, className = '') {
  const b = node('button', ('df-button df-game-button ' + className).trim(), label);
  b.type = 'button'; if (fn) b.addEventListener('click', fn);
  return b;
}
export function mountGames(container, ctx = {}) {
  const root = node('section', 'df-games');
  root.setAttribute('aria-label', 'Minigames design preview');
  container.replaceChildren(root);
  const texture = (path) => ctx.asset?.(path) ?? '';
  root.style.setProperty('--df-games-dirt', `url("${texture('gui/options_background.png')}")`);
  for (const [k,p] of [['normal','button.png'],['hover','button_highlighted.png'],['disabled','button_disabled.png']])
    root.style.setProperty('--df-games-button-' + k, `url("${texture('gui/sprites/widget/' + p)}")`);
  let selected = 'world';
  let index = 0, revealed = false, remembered = 0, forgotten = 0;
  let reviewItems = [];
  const playSound = () => ctx.play?.();
  const announce = (message) => ctx.announce?.(message);
  let title = node('h2','df-games-title','Play Minigames');
  title.hidden = true;
  const status = node('p','df-games-status','Local visual proof • no online players or rankings');
  const view = node('div','df-games-view');
  root.append(title, status, view);
  function setView(newTitle, children) {
    title.textContent = newTitle;
    title.hidden = newTitle === 'Play Minigames';
    view.replaceChildren(...children);
  }
  function focus(selector) {
    requestAnimationFrame(() => {
      window.scrollTo({top:0, behavior:'instant'});
      const target = view.querySelector(selector);
      const rect = target?.getBoundingClientRect();
      if (rect && rect.bottom <= window.innerHeight && rect.top >= 0) {
        target.focus({preventScroll:true});
      } else if (!title.hidden) {
        title.tabIndex = -1; title.focus({preventScroll:true});
      }
    });
  }
  function renderList(returnFocus = false) {
    status.textContent = 'Local visual proof • no online players or rankings';
    const list = node('div','df-games-list');
    list.setAttribute('role','group'); list.setAttribute('aria-label','Choose a minigame');
    const actions = node('div','df-games-actions');
    const summary = node('p','df-games-record','Personal record: not recorded in this proof');
    const playBtn = makeButton('Play', () => { playSound(); renderLobby(); }, 'df-games-enter');
    playBtn.id = 'df-games-play';
    const back = makeButton('Back', () => {
      playSound();
      if (ctx.navigate) ctx.navigate('menu'); else announce('You are already at the minigame list.');
    });
    actions.append(playBtn, back);
    for (const [i,g] of GAMES.entries()) {
      const row = node('button','df-games-row');
      row.type = 'button'; row.dataset.game = g.id;
      row.setAttribute('aria-pressed',String(g.id === selected));
      const img = node('img','df-games-icon');
      img.alt = ''; img.width = 64; img.height = 64;
      img.src = ctx.project?.(projectRoot + 'games/' + g.icon) ?? '';
      const info = node('div','df-games-info');
      info.append(node('span','df-games-name',g.title), node('span','df-games-description',g.description));
      const right = node('span','df-games-meta',g.id === 'world' ? 'Local' : 'Preview');
      row.append(img, info, right);
      row.addEventListener('click', () => {
        if (selected !== g.id) playSound();
        selected = g.id;
        for (const other of list.querySelectorAll('.df-games-row'))
          other.setAttribute('aria-pressed',String(other.dataset.game === selected));
        announce(g.title + ' selected.');
      });
      row.addEventListener('dblclick', () => { selected = g.id; playSound(); renderLobby(); });
      row.addEventListener('keydown', (event) => {
        let target;
        if (event.key === 'ArrowDown') target = Math.min(i + 1, GAMES.length - 1);
        else if (event.key === 'ArrowUp') target = Math.max(i - 1, 0);
        else if (event.key === 'Home') target = 0;
        else if (event.key === 'End') target = GAMES.length - 1;
        if (target !== undefined) {
          event.preventDefault();
          const next = list.querySelectorAll('.df-games-row')[target];
          next?.click(); next?.focus();
        }
      });
      list.append(row);
    }
    const footer = node('div','df-games-footer');
    footer.append(summary, actions);
    setView('Play Minigames',[list,footer]);
    if (returnFocus) focus('.df-games-row[aria-pressed="true"]');
  }
  function renderLobby() {
    const g = GAMES.find(game => game.id === selected);
    status.textContent = 'Local training • no multiplayer connection';
    const box = node('div','df-games-lobby');
    const img = node('img','df-games-lobby-icon');
    img.src = ctx.project?.(projectRoot + 'games/' + g.icon) ?? ''; img.alt = '';
    img.width = 64; img.height = 64;
    const desc = node('p','df-games-lobby-desc',g.detail);
    const mode = node('div','df-games-mode');
    mode.append(node('strong','df-games-mode-title','Practice'), node('span','df-games-mode-text',g.id === 'world' ? '3 capital questions • self-marked recall • no saved score' : 'Lobby design preview only'));
    const challenge = node('div','df-games-mode df-games-pending');
    challenge.append(node('strong','df-games-mode-title','Challenge'),node('span','df-games-mode-text','Not implemented in this design phase.'));
    box.append(img,desc,mode,challenge);
    const actions = node('div','df-games-actions');
    const start = makeButton(g.id === 'world' ? 'Start practice' : 'Practice unavailable', () => { playSound(); beginPractice(); });
    start.disabled = g.id !== 'world';
    actions.append(start,makeButton('Back to list', () => {playSound();renderList(true);}));
    setView(g.title,[box,actions]);
    focus(g.id === 'world' ? '.df-games-actions button:first-child' : '.df-games-actions button:last-child');
  }
  function beginPractice() {
    index = remembered = forgotten = 0;
    revealed = false;
    reviewItems = [];
    renderQuestion();
  }
  function renderQuestion() {
    const question = QUESTION_SET[index];
    status.textContent = 'World Explorer • no-typing practice demo';
    const box = node('div','df-games-question');
    box.append(node('p','df-games-counter',`Card ${index + 1} of ${QUESTION_SET.length}`),node('h3','df-games-question-title',question.q));
    if (revealed) {
      box.append(node('p','df-games-answer',question.a),node('p','df-games-hint',question.hint));
    } else {
      box.append(node('p','df-games-prompt','Think of the answer before revealing it.'));
    }
    const actions = node('div','df-games-actions df-games-practice-actions');
    if (!revealed) {
      actions.append(makeButton('Show answer', () => { playSound(); revealed = true; renderQuestion(); }, 'df-games-reveal'));
    } else {
      actions.append(makeButton('Forgot', () => marked(false), 'df-games-forgot'),makeButton('Remembered', () => marked(true), 'df-games-remembered'));
    }
    const exit = makeButton('Leave practice', () => {playSound();renderLobby();}, 'df-games-exit');
    setView('Capital recall',[box,actions,exit]);
    focus(revealed ? '.df-games-forgot' : '.df-games-reveal');
  }
  function marked(ok) {
    playSound();
    if (ok) remembered++; else {forgotten++; reviewItems.push(QUESTION_SET[index].a);}
    index++; revealed = false;
    if (index >= QUESTION_SET.length) renderSummary(); else renderQuestion();
  }
  function renderSummary() {
    status.textContent = 'Session complete • self-reported, not mastery or a record';
    const box = node('div','df-games-question df-games-summary');
    box.append(node('h3','df-games-question-title','Practice complete'),node('p','df-games-answer',`${remembered} remembered / ${QUESTION_SET.length}`),node('p','df-games-hint',`${forgotten} to practise again.`));
    if (reviewItems.length) box.append(node('p','df-games-review','Revisit: ' + reviewItems.join(', ')));
    box.append(node('p','df-games-prompt','These ratings stay in this temporary demo. No records or achievement progress were changed.'));
    const actions = node('div','df-games-actions');
    actions.append(makeButton('Practise again', () => {playSound();beginPractice();},'df-games-restart'),makeButton('Back to list', () => {playSound();renderList(true);}));
    setView('Practice summary',[box,actions]);
    announce('Practice complete. ' + remembered + ' remembered.');
    focus('.df-games-restart');
  }
  renderList();
}
