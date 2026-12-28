/*
 * Stage 1 visual/interaction proof. The sample passages and retrieval questions
 * below are excerpts or close summaries of existing Ultimate Completionist
 * master-review content, not published courses. No scheduler, account, network,
 * localStorage or migration is introduced here.
 */
const BOOKS = [
  {
    id:'physics', title:'Physics', subtitle:'Uniform circular motion', collection:'Academics', type:'Curriculum excerpt',
    icon:'physics', item:'written_book', colour:'#7fabc1', source:'Master review · lc2028:physics:circular-motion',
    chapters:[
      {title:'Uniform circular motion', intro:'Goal: distinguish speed from velocity, then calculate inward acceleration and force.',
       paragraphs:['An object moving at constant speed around a circle changes velocity because its direction changes. Its acceleration points towards the centre.'],
       formula:'a = v² / r', diagram:true},
      {title:'Worked example', paragraphs:['An object of mass 0.5 kg travels in a circle of radius 2 m at speed 4 m/s.','Square the speed, then divide by the radius. Finally, multiply the acceleration by the mass to find the resultant force.'],
       formula:'a = 16 / 2 = 8 m/s²', result:'F = 0.5 × 8 = 4 N inward.',
       note:'Centripetal force is the inward resultant, not an additional force.'},
      {title:'Your turn', intro:'Try the calculation mentally or on paper before revealing the answer.',
       practice:{q:'At a speed of 6 m/s on a radius of 3 m, what is the centripetal acceleration?',a:'36 / 3 = 12 m/s² inward.'},
       paragraphs:['Hint, if needed: square the speed and divide by the radius.']},
      {title:'Remember later', paragraphs:['Velocity includes direction as well as speed. Even when the speed is constant, changing direction means the velocity changes.','In a circular satellite orbit, gravity supplies the inward resultant force.'],
       note:'A self-marked practice answer is feedback for learning, not evidence of independent mastery.',
       recall:true}
    ],
    recall:{q:'Which direction does centripetal acceleration point?',a:'Towards the centre of the circle.'}
  },
  {
    id:'maths', title:'Mathematics', subtitle:'Balancing equations', collection:'Academics', type:'Reference excerpt',
    icon:'math', item:'enchanted_book', colour:'#c69b81', source:'Master review · knowledge.mathematics.linear-equations',
    chapters:[
      {title:'Balancing equations', intro:'An equation asserts that two expressions have the same value.',
       bullets:['An unknown represents a number; an expression uses variables and operations.','Equivalent equations have exactly the same solutions.','Apply the same reversible operation to both sides.'],
       note:'Moving a term across the equals sign is shorthand for doing the same operation on each side.'},
      {title:'Worked example', paragraphs:['Solve 3x + 7 = 22. Subtract 7 on both sides: 3x = 15. Divide by 3: x = 5. Check: 3(5) + 7 = 22.'],
       formula:'3x + 7 = 22  →  x = 5', practice:{q:'Solve 5x − 3 = 17.',a:'x = 4.'}, recall:true}
    ],
    recall:{q:'What equation operation can lose information?',a:'Multiplying both sides by zero.'}
  },
  {
    id:'geography', title:'World geography', subtitle:'Latitude, longitude and scale', collection:'General Knowledge', type:'Reference excerpt',
    icon:'geography', item:'knowledge_book', colour:'#91b780', source:'Master review · knowledge.geography.coordinates',
    chapters:[
      {title:'Where on Earth?', intro:'Geographic coordinates identify positions on Earth using angular distances from agreed reference lines.',
       bullets:['Latitude runs from −90° to +90° relative to the equator.','Longitude runs east or west relative to the prime meridian, wrapping at ±180°.','Map scale relates mapped length to actual distance under stated conditions.'],
       note:'Latitude is not east–west position, even though its lines often run east–west on a map.'},
      {title:'Map scale', paragraphs:['On a 1:50,000 map, 2 cm represents 100,000 cm = 1 km. Coordinates near 53° N, 6° W are in the Northern and Western hemispheres.'],
       practice:{q:'4 cm on a 1:25,000 map represents what distance?',a:'1 km.'}, recall:true}
    ],
    recall:{q:'Which geographic coordinate is zero at the equator?',a:'Latitude.'}
  },
  {
    id:'biology', title:'Biology', subtitle:'Cells and living systems', collection:'General Knowledge', type:'Reference excerpt',
    icon:'biology', item:'book', colour:'#9ebc8d', source:'Master review · knowledge.biology.cells',
    chapters:[
      {title:'The cell as a living system', intro:'Cells are the basic units of living organisms.',
       bullets:['Membranes separate internal and external environments and selectively transport substances.','DNA contains genetic instructions; ribosomes construct proteins.','Eukaryotes have a nucleus; prokaryotes lack one.']},
      {title:'Structure follows function', paragraphs:['Mitochondria contribute to ATP production in most eukaryotes. Chloroplasts enable photosynthesis in plants and algae.','A root hair cell has a long projection that increases surface area for exchange with soil.'],
       practice:{q:'What organelle makes proteins?',a:'Ribosomes.'}, recall:true}
    ],
    recall:{q:'What separates eukaryotic DNA from cytoplasm?',a:'The nuclear envelope.'}
  },
  {
    id:'juggling', title:'Juggling', subtitle:'The three-ball cascade', collection:'Skill & Dexterterity', type:'Handbook excerpt',
    icon:'physical', item:'writable_book', colour:'#dbb277', source:'Master review · skill.cascade-progression',
    chapters:[
      {title:'Before the cascade', intro:'Make alternating throws and catches dependable; build the three-ball cascade only after a repeatable foundation.',
       paragraphs:['Use one lightweight soft ball. Send it across to the other hand at a comfortable apex below overhead obstacles. Let it land naturally rather than reaching far forward.'],
       note:'Use soft props, a clear floor and adequate overhead clearance. Never use sharp, hot, hard or flaming objects.'},
      {title:'Two-ball exchange', paragraphs:['Hold one ball in each hand. Toss the first ball, then release the second around the first ball’s apex on a crossing arc. Catch both and pause. Practise starting from both hands.','For a three-ball flash, alternate three crossing throws, catch all three and stop. A flash is not continuous juggling.'],
       practice:{q:'When should the second ball be released in a two-ball exchange?',a:'Around the first ball’s apex, so the throws have time to cross.'},
       recall:true}
    ],
    recall:{q:'What distinguishes a juggling flash from a continuous pattern?',a:'A flash throws each object once and catches all of them. A continuous pattern repeats without a drop.'}
  },
  {
    id:'languages', title:'Language patterns', subtitle:'Grammar, structure and meaning', collection:'Languages', type:'Reference excerpt',
    icon:'languages', item:'writable_book', colour:'#9cabc5', source:'Master review · knowledge.languages.grammar',
    chapters:[
      {title:'Patterns of meaning', intro:'Grammar describes patterns for forming and interpreting utterances.',
       bullets:['A morpheme is a minimal meaning-bearing unit, sometimes part of a word.','Syntax concerns relationships and ordering in sentences.','Pragmatics concerns how contextual clues affect intended meaning.']},
      {title:'Form and use', paragraphs:['English “dogs” combines dog + plural -s. “Could you open the window?” has question structure but often functions as a request.','Languages use different structures: one language is not a direct substitution cipher for another.'],
       practice:{q:'What is a morpheme?',a:'A smallest meaning-bearing grammatical unit.'}, recall:true}
    ],
    recall:{q:'Why might a question act as a request?',a:'Context and convention shape the intended meaning.'}
  }
];
const BOOK_MAP = new Map(BOOKS.map(book => [book.id, book]));
const COLLECTIONS = [
  { title:'General Knowledge', description:'Explore the world and understand life.', ids:['geography','biology'] },
  { title:'Academics', description:'Learn a concept, see an example and practise.', ids:['physics','maths'] },
  { title:'Skill & Dexterterity', description:'Read the guide, then practise away from the screen.', ids:['juggling'] },
  { title:'Languages', description:'Explore how language structures create meaning.', ids:['languages'] }
];
const esc = value => String(value).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const image = (src, classes='', attrs='') => `<img class="${classes}" src="${esc(src)}" alt="" draggable="false" ${attrs}>`;
const btn = (label, action, attrs='') => `<button class="df-button df-lib-control" type="button" data-lib-action="${action}" ${attrs}>${label}</button>`;

export function mountLibrary(container, ctx) {
  const view = document.createElement('section');
  view.className = 'df-library';
  view.dataset.testid = 'df-library';
  view.setAttribute('aria-label','Library design proof');
  const cssImage = (key,path) => view.style.setProperty(key, `url(${JSON.stringify(ctx.asset(path))})`);
  cssImage('--df-lib-empty','block/chiseled_bookshelf_empty.png');
  cssImage('--df-lib-occupied','block/chiseled_bookshelf_occupied.png');
  cssImage('--df-lib-wood','block/dark_oak_planks.png');
  cssImage('--df-lib-slot','gui/sprites/container/slot.png');
  cssImage('--df-lib-prev-hi','gui/sprites/widget/page_backward_highlighted.png');
  cssImage('--df-lib-next-hi','gui/sprites/widget/page_forward_highlighted.png');
  container.replaceChildren(view);
  const state = {
    route:'shelf', shelf:'all', query:'', book:'physics', resume:'physics',
    saved:new Set(['physics']), positions:new Map([['physics',0]]), revealed:new Set(),
    recallState:'question', recallRating:null
  };
  const mq = window.matchMedia('(min-width: 860px)');
  const projectIcon = file => ctx.project(`review/design-foundation/project-assets/icons/${file}.png`);
  const itemArt = item => ctx.asset(`item/${item}.png`);
  const heading = () => view.querySelector('[data-lib-focus]');
  const announce = msg => { if(typeof ctx.announce === 'function') ctx.announce(msg); };
  const sound = () => { if(typeof ctx.play === 'function') ctx.play(); };
  const activeBook = () => BOOK_MAP.get(state.book) || BOOK_MAP.get('physics');
  const isWide = () => mq.matches;
  const span = () => isWide() ? 2 : 1;
  const currentPage = () => {
    const index = Math.min(activeBook().chapters.length - 1, state.positions.get(state.book) || 0);
    return isWide() ? Math.floor(index / 2) * 2 : index;
  };
  const meta = `<p class="df-lib-disclosure">Stage 1 visual proof · Existing content excerpts · Session only; no account progress or reviews are saved.</p>`;
  function moveFocus() {
    heading()?.focus({preventScroll:true});
    view.scrollIntoView({block:'start',behavior:'auto'});
  }
  function bookCard(book) {
    const saved = state.saved.has(book.id);
    return `
      <button type="button" class="df-lib-book" data-lib-action="open" data-book="${book.id}" data-testid="df-lib-book-${book.id}"
        aria-label="Open ${esc(book.title)}: ${esc(book.subtitle)}">
        <span class="df-lib-cover" style="--book-colour:${book.colour}">
          <span class="df-lib-cover-art">${image(itemArt(book.item),'df-lib-book-icon')}${image(projectIcon(book.icon),'df-lib-subject-icon')}</span>
          <span class="df-lib-book-name">${esc(book.title)}</span>
        </span>
        <span class="df-lib-book-topic">${esc(book.subtitle)}</span>
        <span class="df-lib-book-kind">${esc(book.type)}${saved?' · Saved':''}</span>
      </button>`;
  }
  function matchingBooks() {
    const q = state.query.trim().toLocaleLowerCase();
    return BOOKS.filter(book => (state.shelf==='all'||state.saved.has(book.id)) &&
      [book.title,book.subtitle,book.collection,book.type,book.id].join(' ').toLocaleLowerCase().includes(q));
  }
  function renderShelves() {
    const list = matchingBooks();
    const grid = view.querySelector('[data-lib-shelves]');
    if (!grid) return;
    const groups = state.shelf === 'saved'
      ? [{title:'My Bookshelf',description:'Titles saved during this preview session.',ids:list.map(b=>b.id)}]
      : COLLECTIONS;
    grid.innerHTML = groups.map(group => {
      const books = group.ids.map(id=>list.find(book=>book.id===id)).filter(Boolean);
      return books.length ? `
        <section class="df-lib-collection" aria-label="${esc(group.title)}">
          <div class="df-lib-collection-heading">
            <h3>${esc(group.title)}</h3><p>${esc(group.description)}</p>
          </div>
          <div class="df-lib-shelf" data-testid="df-library-shelf">
            <div class="df-lib-shelf-cap" aria-hidden="true"></div>
            <div class="df-lib-books">${books.map(bookCard).join('')}</div>
            <div class="df-lib-shelf-base" aria-hidden="true"></div>
          </div>
        </section>` : '';
      }).join('');
    if (!list.length) grid.innerHTML = `<p class="df-lib-empty">No ${state.shelf==='saved'?'saved ':''}books match. ${state.query?'Try another search.':'Open a book and choose Save book.'}</p>`;
    view.querySelector('[data-lib-count]').textContent = `${list.length} ${list.length===1?'book':'books'}`;
  }
  function renderShelf() {
    const resumeBook = BOOK_MAP.get(state.resume);
    const page = state.positions.get(resumeBook.id) || 0;
    view.innerHTML = `
      <header class="df-lib-header">
        <div class="df-lib-title">${image(itemArt('book'),'df-lib-title-icon')}
          <div><h2 tabindex="-1" data-lib-focus>Bookshelves</h2><p>Knowledge and abilities</p></div>
        </div>
        <div class="df-lib-header-actions">
          ${btn(`<span aria-hidden="true">${image(itemArt('enchanted_book'),'df-lib-button-icon')}</span> Recall`,'recall','data-testid="df-lib-recall"')}
        </div>
      </header>
      ${meta}
      <section class="df-lib-resume" aria-label="Continue your last book">
        <div class="df-lib-resume-art">${image(itemArt(resumeBook.item),'df-lib-resume-book')}${image(projectIcon(resumeBook.icon),'df-lib-resume-icon')}</div>
        <div class="df-lib-resume-text"><span class="df-lib-eyebrow">Continue reading</span><strong>${esc(resumeBook.title)}</strong><span>${esc(resumeBook.chapters[page]?.title||resumeBook.subtitle)}</span></div>
        ${btn('Resume book','resume','data-testid="df-lib-resume"')}
      </section>
      <div class="df-lib-browser">
        <div class="df-lib-toolbar">
          <div class="df-lib-shelf-tabs" role="group" aria-label="Choose a bookshelf">
            ${btn('All collections','shelf-all',`aria-pressed="${state.shelf==='all'}" data-testid="df-lib-all"`)}
            ${btn('My Bookshelf','shelf-saved',`aria-pressed="${state.shelf==='saved'}" data-testid="df-lib-saved"`)}
          </div>
          <label class="df-lib-search">
            <span>Search books</span>
            <input autocomplete="off" type="search" data-testid="df-library-search" name="library-search" placeholder="Search title, topic or collection" value="${esc(state.query)}">
          </label>
        </div>
        <div class="df-lib-index-line"><span>${state.shelf==='saved'?'Saved books':'Collection preview'}</span><span data-lib-count aria-live="polite"></span></div>
        <div class="df-lib-collections" data-lib-shelves></div>
      </div>`;
    renderShelves();
  }
  function diagram() {
    return `<figure class="df-lib-diagram">
      <svg viewBox="0 0 280 150" role="img" aria-label="Circular path with velocity tangential and acceleration inward">
        <defs>
          <marker id="df-lib-arrow-blue" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto-start-reverse"><path d="M0,0 L6,3 L0,6 Z" fill="#204b73"/></marker>
          <marker id="df-lib-arrow-red" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto-start-reverse"><path d="M0,0 L6,3 L0,6 Z" fill="#7d3220"/></marker>
        </defs>
        <circle cx="128" cy="82" r="52" stroke="#705336" fill="none" stroke-width="1.8" stroke-dasharray="4 3"/>
        <circle cx="128" cy="82" r="3" fill="#705336"/><circle cx="180" cy="82" r="6" fill="#424242"/>
        <path d="M180 82 L132 82" stroke="#7d3220" stroke-width="2.5" marker-end="url(#df-lib-arrow-red)"/>
        <path d="M180 80 L180 22" stroke="#204b73" stroke-width="2.5" marker-end="url(#df-lib-arrow-blue)"/>
        <text x="146" y="71" font-size="12" fill="#7d3220">a</text><text x="190" y="34" font-size="12" fill="#204b73">v</text>
        <text x="128" y="142" text-anchor="middle" font-size="10" fill="#503a24">Path of the object</text>
      </svg><figcaption>Velocity is tangent to the orbit; acceleration is directed inward.</figcaption>
    </figure>`;
  }
  function parchment() {
    // Official gui/book.png contains a 146 x 180 pixel page at (20, 1).
    // The SVG viewport clips to that genuine artwork; no new texture is generated.
    return `<svg class="df-lib-paper-art" viewBox="20 1 146 180" preserveAspectRatio="none" aria-hidden="true"><image href="${esc(ctx.asset('gui/book.png'))}" x="0" y="0" width="256" height="256" preserveAspectRatio="none"/></svg>`;
  }
  function renderPage(book, pageIndex) {
    const chapter = book.chapters[pageIndex];
    const key = `${book.id}:${pageIndex}`;
    return `<article class="df-lib-paper" data-testid="df-lib-book-page-${pageIndex+1}" aria-label="Page ${pageIndex+1}: ${esc(chapter.title)}">
      ${parchment()}
      <div class="df-lib-paper-copy">
        <p class="df-lib-page-number">Page ${pageIndex+1} of ${book.chapters.length}</p>
        <h3>${esc(chapter.title)}</h3>
        ${chapter.intro?`<p class="df-lib-lesson-intro">${esc(chapter.intro)}</p>`:''}
        ${(chapter.paragraphs||[]).map(p=>`<p>${esc(p)}</p>`).join('')}
        ${chapter.bullets?`<ul>${chapter.bullets.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>`:''}
        ${chapter.formula?`<p class="df-lib-formula">${esc(chapter.formula)}</p>`:''}
        ${chapter.diagram?diagram():''}
        ${chapter.result?`<p><strong>${esc(chapter.result)}</strong></p>`:''}
        ${chapter.note?`<aside class="df-lib-note">${esc(chapter.note)}</aside>`:''}
        ${chapter.practice?`<div class="df-lib-practice"><h4>Practice</h4><p>${esc(chapter.practice.q)}</p>
          ${state.revealed.has(key)?`<p class="df-lib-answer" data-testid="df-lib-practice-answer">${esc(chapter.practice.a)}</p>`:
            btn('Show answer','practice-reveal',`data-page="${pageIndex}" data-testid="df-lib-practice-reveal"`)}</div>`:''}
        ${chapter.recall?btn('Try a Recall card','recall-active','data-testid="df-lib-recall-active"'):''}
      </div>
    </article>`;
  }
  function pageControl(direction, disabled, label) {
    const file = direction==='prev'?'page_backward':'page_forward';
    return `<button class="df-lib-page-turn" type="button" data-lib-action="page-${direction}" aria-label="${label}" ${disabled?'disabled':''} data-testid="df-lib-page-${direction}">
      ${image(ctx.asset(`gui/sprites/widget/${file}.png`),'df-lib-arrow')}
      <span>${label}</span>
    </button>`;
  }
  function renderReader() {
    const book = activeBook();
    const page = currentPage();
    const saved = state.saved.has(book.id);
    const pages = Array.from({length:Math.min(span(), book.chapters.length-page)}, (_,i)=>page+i);
    view.innerHTML = `
      <header class="df-lib-reader-header">
        ${btn('Back to Library','back-shelf','data-testid="df-lib-back-shelf"')}
        <div class="df-lib-reader-title">${image(projectIcon(book.icon),'df-lib-reader-icon')}<div><h2 data-lib-focus tabindex="-1">${esc(book.title)}</h2><p>${esc(book.subtitle)}</p></div></div>
        ${btn(saved?'Saved — remove':'Save book','bookmark',`aria-pressed="${saved}" data-testid="df-lib-bookmark"`)}
      </header>
      <p class="df-lib-reader-source">${esc(book.type)} · ${esc(book.source)} · Visual preview only</p>
      <div class="df-lib-spread" data-testid="df-lib-reader" data-pages="${pages.length}">
        ${pages.map(i=>renderPage(book,i)).join('')}
      </div>
      <nav class="df-lib-reader-nav" aria-label="Book page navigation">
        ${pageControl('prev',page===0,'Previous page')}
        <span class="df-lib-reader-position" aria-live="polite">${pages.length===1?`Page ${page+1}`:`Pages ${page+1}–${page+pages.length}`} / ${book.chapters.length}</span>
        ${pageControl('next',page+pages.length>=book.chapters.length,'Next page')}
      </nav>
      <div class="df-lib-reader-footer">
        ${btn('Recall','recall-active','data-testid="df-lib-reader-recall"')}
        <p>Resume position and saved books are only retained while this component stays open.</p>
      </div>`;
  }
  function renderRecall() {
    const book = activeBook();
    const review = book.recall;
    const stateText = state.recallState;
    const revealed = stateText !== 'question';
    const completed = stateText === 'done';
    view.innerHTML = `
      <header class="df-lib-reader-header">
        ${btn('Library','back-shelf','data-testid="df-lib-recall-back"')}
        <div class="df-lib-reader-title">${image(itemArt('enchanted_book'),'df-lib-reader-icon')}<div><h2 tabindex="-1" data-lib-focus>Recall</h2><p>${esc(book.title)} · Demonstration card</p></div></div>
        ${btn('Open book','back-book','data-testid="df-lib-recall-book"')}
      </header>
      ${meta}
      <div class="df-lib-card-wrap" data-testid="df-lib-recall-card">
        <article class="df-lib-paper df-lib-recall-paper">
          ${parchment()}
          <div class="df-lib-paper-copy">
            <p class="df-lib-page-number">1 / 1 sample card</p>
            <p class="df-lib-recall-label">Think of the answer before revealing it.</p>
            <h3 class="df-lib-recall-question">${esc(review.q)}</h3>
            ${revealed?`<div class="df-lib-answer" data-testid="df-lib-recall-answer"><strong>Answer</strong><p>${esc(review.a)}</p></div>`:''}
            ${completed?`<div class="df-lib-session-result" role="status" data-testid="df-lib-recall-result"><strong>Preview complete.</strong><p>You chose ${state.recallRating==='forgot'?'Forgot':'Remembered'}. This is a self-reported practice response, not proof of mastery. No adaptive schedule or account record has been written.</p></div>`:''}
          </div>
        </article>
      </div>
      <div class="df-lib-recall-actions">
        ${stateText==='question'?btn('Show answer','recall-show','data-testid="df-lib-recall-show"'):
          completed?btn('Try again','recall-reset','data-testid="df-lib-recall-reset"'):
          `${btn('Forgot','recall-forgot','data-testid="df-lib-recall-forgot"')}${btn('Remembered','recall-remembered','data-testid="df-lib-recall-remembered"')}`}
      </div>
      <p class="df-lib-reader-source">Simple retrieval, honest feedback. A real Recall scheduler requires later functional review.</p>`;
  }
  function render(focus=false) {
    if(state.route==='reader') renderReader();
    else if(state.route==='recall') renderRecall();
    else renderShelf();
    if(focus) moveFocus();
  }
  function openBook(id, resume=false) {
    if(!BOOK_MAP.has(id)) return;
    state.book=id; state.resume=id; state.route='reader';
    if(!resume || !state.positions.has(id)) state.positions.set(id,resume?(state.positions.get(id)||0):0);
    render(true); view.querySelector('.df-lib-spread')?.classList.add('df-lib-open'); announce(`Opened ${activeBook().title}`);
  }
  function startRecall(id) {
    if(BOOK_MAP.has(id)) state.book=id;
    state.route='recall'; state.recallState='question'; state.recallRating=null;
    render(true); announce('Recall demonstration');
  }
  function onClick(event) {
    const button = event.target.closest('button[data-lib-action]');
    if(!button || !view.contains(button) || button.disabled) return;
    const action = button.dataset.libAction;
    sound();
    switch(action) {
      case 'shelf-all': state.shelf='all'; renderShelf(); view.querySelector('[data-testid="df-lib-all"]')?.focus({preventScroll:true}); break;
      case 'shelf-saved': state.shelf='saved'; renderShelf(); view.querySelector('[data-testid="df-lib-saved"]')?.focus({preventScroll:true}); break;
      case 'resume': openBook(state.resume,true); break;
      case 'open': openBook(button.dataset.book,true); break;
      case 'back-shelf': state.route='shelf'; render(true); break;
      case 'back-book': openBook(state.book,true); break;
      case 'bookmark': {
        const saved=state.saved.has(state.book);
        if(saved) state.saved.delete(state.book); else state.saved.add(state.book);
        renderReader(); view.querySelector('[data-testid="df-lib-bookmark"]')?.focus({preventScroll:true});
        announce(saved?'Book removed from this session’s shelf':'Book saved to this session’s shelf');
        break;
      }
      case 'page-prev':
      case 'page-next': {
        const n = Math.max(0, Math.min(activeBook().chapters.length-1, currentPage() + (action==='page-prev'?-span():span())));
        state.positions.set(state.book,n); render(true);
        view.querySelector('.df-lib-spread')?.classList.add('df-lib-turn');
        announce(`Page ${n+1}`); break;
      }
      case 'practice-reveal': {
        const n=Number(button.dataset.page);
        if(Number.isInteger(n) && activeBook().chapters[n]?.practice) {
          state.revealed.add(`${state.book}:${n}`); renderReader(); announce('Practice answer shown');
          const answer=view.querySelector('[data-testid="df-lib-practice-answer"]');
          if(answer) { answer.tabIndex=-1; answer.focus({preventScroll:true}); }
        } break;
      }
      case 'recall': startRecall(state.resume); break;
      case 'recall-active': startRecall(state.book); break;
      case 'recall-show':
        state.recallState='answer'; renderRecall();
        view.querySelector('[data-testid="df-lib-recall-forgot"]')?.focus({preventScroll:true});
        announce('Answer shown. Choose Forgot or Remembered.'); break;
      case 'recall-forgot':
      case 'recall-remembered':
        if(state.recallState==='answer'){
          state.recallRating=action==='recall-forgot'?'forgot':'remembered';state.recallState='done';renderRecall();
          view.querySelector('[data-testid="df-lib-recall-reset"]')?.focus({preventScroll:true});
          announce('Preview card finished; no review schedule saved');
        } break;
      case 'recall-reset': startRecall(state.book); break;
    }
  }
  function onInput(event) {
    if(event.target.matches('[name="library-search"]')) {
      state.query=event.target.value; renderShelves();
    }
  }
  function onResize() { if(state.route==='reader') renderReader(); }
  view.addEventListener('click',onClick);
  view.addEventListener('input',onInput);
  mq.addEventListener('change',onResize);
  // Optional Dailies deep-link is a single-page transient hint from the shell.
  // It intentionally does not claim restored account state or persist beyond this mount.
  if(ctx.libraryStart==='physics') state.route='reader';
  else if(ctx.libraryStart==='recall') state.route='recall';
  render();
  return () => {
    view.removeEventListener('click',onClick);
    view.removeEventListener('input',onInput);
    mq.removeEventListener('change',onResize);
    view.remove();
  };
}
