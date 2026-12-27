import {Chess,variants,MODES,LEVELS,PIECE_NAMES,dayKey,newSeed,questionFor,boardSquares,squareColour,toUci,legalUci,playUci,chooseDefense,solutionLine,checkSquares,readRecords,record,personalBest,result} from './engine.mjs';
const $=id=>document.getElementById(id),screen=$('screen'),layout=document.querySelector('.layout'),storage={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)};
const h=(tag,attrs={},...children)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(v===false||v==null)continue;if(k==='class')e.className=v;else if(k==='text')e.textContent=v;else if(k==='on')e.addEventListener('click',v);else if(k==='disabled')e.disabled=v;else e.setAttribute(k,String(v));}for(const c of children.flat())if(c!=null)e.append(c instanceof Node?c:document.createTextNode(String(c)));return e};
const btn=(text,on,cls='')=>h('button',{type:'button',on,class:cls,text}),p=(text,cls='')=>h('p',{class:cls,text});
let session=null,q=null,board=null,selected=null,marked=new Set(),locked=false,feedback=null,reply=null,moveText=[],focusSquare='a1',screenKind='welcome',promotionChoices=[];
const params=new URLSearchParams(location.search);
for(const v of variants)$('variant').append(h('option',{value:v.id,text:v.name}));
$('variant').value=variants.some(v=>v.id===params.get('variant'))?params.get('variant'):'coordinates';
$('mode').value=MODES.includes(params.get('mode'))?params.get('mode'):'practice';
$('level').value=LEVELS.includes(params.get('level'))?params.get('level'):'foundation';
function settings(){return {variant:$('variant').value,mode:$('mode').value,level:$('level').value,date:dayKey()}}
function explainSettings(){const s=settings(),v=variants.find(x=>x.id===s.variant);$('variant-description').textContent=v.description;
 $('level-description').textContent=s.variant==='coordinates'?(s.level==='foundation'?'White orientation, no square labels.':'Alternate white/black orientation, no labels.'):s.variant==='square-colours'?(s.level==='foundation'?'Recall a single square colour.':'Compare two square colours without a board.'):s.variant==='attack-map'?(s.level==='foundation'?'Common pieces, White view.':'Sliding pieces and mixed board orientation.'):s.level==='foundation'?'Legal destinations shown after selecting a piece.':'No destination hints; calculate independently.';
 const best=personalBest(readRecords(storage),s.variant,s.level,s.mode,s.date);$('best-record').textContent='Personal best: '+(s.mode==='unlimited'?'Practice history':best===null?'Unplayed':best+'/10 correct');
 const url=new URL(location.href);for(const k of ['variant','mode','level'])url.searchParams.set(k,s[k]);url.searchParams.delete('start');history.replaceState(null,'',url);
}
for(const id of ['variant','mode','level'])$(id).addEventListener('change',()=>{if(session&&!session.finished){if(!confirm('Change settings and discard the unfinished result?'))return;session=null;welcome()}explainSettings()});
function announce(text){$('announce').textContent=text}
function error(text){const e=$('answer-error');if(e)e.textContent=text;announce(text)}
function clearState(){q=null;board=null;selected=null;marked=new Set();locked=false;feedback=null;reply=null;moveText=[];promotionChoices=[]}
function setView(kind){screenKind=kind;layout.classList.toggle('playing',kind!=='welcome');$('counter').textContent=kind==='welcome'?'Not started':kind==='records'?'Local records':kind==='results'?'Session complete':(session.answers.length+(locked?0:1))+' / '+(session.mode==='unlimited'?'∞':'10')}
function welcome(){clearState();setView('welcome');screen.replaceChildren(h('div',{class:'welcome'},h('img',{src:'strategy.png',alt:'',width:96,height:96,class:'uc-pixel'}),h('h2',{text:'Ready to train?'}),p('Choose your challenge and start. Read the position, calculate, then get exact feedback.'),p('Board: Tab to a square, move with arrow keys, Enter or Space selects. Enter moves as coordinate notation if preferred (e2e4, e7e8q). Square colours is a text-only drill.','smallprint')))}
function start(){if(session&&!session.finished&&!confirm('Restart? Unfinished practice is not recorded.'))return;session={...settings(),answers:[],finished:false};session.seed=newSeed(session,session.date);next();if(matchMedia('(max-width:720px)').matches)window.scrollTo(0,0)}
function next(){if(!session||session.finished)return;if(session.mode!=='unlimited'&&session.answers.length>=10||session.answers.length>=1000){finish();return}clearState();q=questionFor(session.variant,session.level,session.seed,session.answers.length);if(q.fen)board=new Chess(q.fen);focusSquare=boardSquares(q.orientation||'w')[0];render();announce(q.question)}
function squareLabel(square,piece){return square+(piece?' · '+(piece.color==='w'?'white ':'black ')+PIECE_NAMES[piece.type]:' · empty')}
function boardView(){
 const orientation=q.orientation||'w',coords=boardSquares(orientation),showLabels=q.variant!=='coordinates'||locked,legal=selected&&board&&!locked&&session.level==='foundation'&&q.depth?board.moves({square:selected,verbose:true}).map(m=>m.to):[];
 const wrap=h('div',{class:'board-shell'}),grid=h('div',{class:'board',role:'group','aria-label':'Chess board, '+(orientation==='w'?'White':'Black')+' orientation. Use arrow keys to navigate.'});
 coords.forEach((sq,i)=>{
  const piece=board?.get(sq),edge=showLabels?[i%8===0?sq[1]:'',i>=56?sq[0]:''].filter(Boolean).join(' '):'',label=squareLabel(sq,piece)+(edge?' · '+edge:'');const b=h('button',{type:'button',class:'square '+squareColour(sq).toLowerCase(),tabindex:sq===focusSquare?'0':'-1','data-square':sq,'aria-label':label,on:()=>squareClick(sq)});
  if(piece)b.append(h('img',{src:'pieces/'+piece.color+'-'+PIECE_NAMES[piece.type]+'.png',alt:'',width:32,height:32}));
  if(showLabels&&i%8===0)b.append(h('span',{class:'rank','aria-hidden':'true',text:sq[1]+' '}));if(showLabels&&i>=56)b.append(h('span',{class:'file','aria-hidden':'true',text:sq[0]}));
  if(selected===sq||marked.has(sq)){b.classList.add('selected');b.setAttribute('aria-pressed','true')}else if(!locked)b.setAttribute('aria-pressed','false');
  if(q.source===sq){b.classList.add('source');b.setAttribute('aria-label',label+' · selected source piece')}
  if(legal.includes(sq))b.classList.add('legal');
  const correct=feedback?.correctSquares?.includes(sq),wrong=feedback?.wrongSquares?.includes(sq);if(correct||wrong){b.classList.add(correct?'correct':'wrong');b.append(h('span',{class:'mark','aria-hidden':'true',text:correct?'✓':'×'}));b.setAttribute('aria-label',label+(correct?' · ✓ correct square':' · × incorrect square'));}
  if(locked)b.setAttribute('aria-disabled','true');
  b.addEventListener('keydown',e=>{let j=i;if(e.key==='ArrowRight')j=i%8===7?i:i+1;else if(e.key==='ArrowLeft')j=i%8===0?i:i-1;else if(e.key==='ArrowUp')j=Math.max(i-8,i<8?i:0);else if(e.key==='ArrowDown')j=Math.min(i+8,i>=56?i:63);else return;e.preventDefault();focusSquare=coords[j];grid.querySelectorAll('button').forEach(x=>x.tabIndex=x.dataset.square===focusSquare?0:-1);grid.querySelector('[data-square="'+focusSquare+'"]')?.focus();});
  grid.append(b)
 });
 wrap.append(grid,p((orientation==='w'?'White':'Black')+' view · '+(orientation==='w'?'a1 at lower-left':'h8 at lower-left')+(showLabels?'':' · square labels hidden'),'board-caption'));return wrap
}
function replaceBoard(restore=true){const existing=screen.querySelector('.board-shell');if(existing){existing.replaceWith(boardView());if(restore)screen.querySelector('[data-square="'+focusSquare+'"]')?.focus()}}
function squareClick(sq){if(!q||locked)return;focusSquare=sq;promotionChoices=[];
 if(q.variant==='coordinates'){const good=sq===q.square;complete(good,q.explain,{correctSquares:[q.square],wrongSquares:good?[]:[sq]});return}
 if(q.variant==='attack-map'){if(sq===q.source){error('The source square itself is not attacked by that piece.');return}if(marked.has(sq))marked.delete(sq);else marked.add(sq);replaceBoard();updateMarked();return}
 if(!q.depth)return;const piece=board.get(sq);
 if(selected===sq){selected=null;replaceBoard();updateMoveText();return}
 if(piece?.color===board.turn()){selected=sq;replaceBoard();updateMoveText();return}
 if(!selected){error('Choose one of the side-to-move pieces first.');return}
 const options=board.moves({square:selected,verbose:true}).filter(m=>m.to===sq);
 if(!options.length){error('That move is not legal. Choose another destination.');return}
 if(options.length>1){promotionChoices=options.map(toUci);showPromotion();return}
 submitMove(toUci(options[0]));
}
function showPromotion(){const box=$('promotion');if(!box)return;box.replaceChildren(p('Choose promotion:'));for(const u of promotionChoices)box.append(btn(PIECE_NAMES[u[4]],()=>submitMove(u)));box.querySelector('button')?.focus()}
function updateMarked(){const e=$('marked');if(e)e.textContent=marked.size?Array.from(marked).sort().join(', '):'No squares selected';error('')}
function updateMoveText(){const e=$('move-line');if(e)e.textContent=moveText.length?moveText.join(' → '):selected?'Selected '+selected:'No move yet';error('')}
function submitMove(uci){
 if(locked||!q.depth)return;
 if(!legalUci(board,uci)){error('Enter a legal move, for example e2e4 or e7e8q.');return}
 const correctFirst=uci===q.puzzle.solution.move,solvedMove=q.puzzle.solution.move;
 if(!reply){
  if(!correctFirst){const san=board.moves({verbose:true}).find(m=>toUci(m)===uci).san;complete(false,'Your move '+san+' is legal but does not force the requested mate. Correct line: '+solutionLine(q.puzzle)+'.',{correctSquares:[solvedMove.slice(0,2),solvedMove.slice(2,4)],wrongSquares:[uci.slice(2,4)]});return}
  const move=playUci(board,uci);moveText.push(move.san);selected=null;
  if(q.depth===1){complete(board.isCheckmate(),'Checkmate: '+move.san+'. The opposing king has no legal reply.',{correctSquares:[move.to]});return}
  const typedMove=!!document.activeElement?.closest('#move-form');reply=chooseDefense(q.puzzle,session.seed,session.answers.length);const defense=playUci(board,reply.move);moveText.push(defense.san);focusSquare=defense.to;render();if(typedMove)$('move-input')?.focus();else screen.querySelector(`[data-square="${focusSquare}"]`)?.focus();announce('Correct first move. Opponent replies '+defense.san+'. Find the final mating move.');return
 }
 const move=board.moves({verbose:true}).find(m=>toUci(m)===uci);
 const mate=reply.mates.some(m=>m.move===uci);
 if(!mate){const target=reply.mates[0].move;complete(false,'Your second move '+move.san+' is legal but not mate. Correct line: '+solutionLine(q.puzzle,reply)+'.',{correctSquares:[target.slice(0,2),target.slice(2,4)],wrongSquares:[move.to]});return}
 playUci(board,uci);moveText.push(move.san);complete(board.isCheckmate(),'Checkmate: '+moveText.join(' → ')+'. The unique first move forces mate against all '+q.puzzle.solution.replies.length+' legal defensive repl'+(q.puzzle.solution.replies.length===1?'y.':'ies.'),{correctSquares:[move.to]})
}
function complete(good,explain,marks={}){if(locked)return;locked=true;selected=null;feedback={good,explain,...marks};session.answers.push(good);render();announce((good?'Correct. ':'Not quite. ')+explain);$('next-question')?.focus()}
function submitAttack(){if(!marked.size){error('Select at least one square.');return}const answer=q.answer,good=checkSquares(q,[...marked]),wrong=[...marked].filter(x=>!answer.includes(x));complete(good,'Correct squares: '+answer.join(', ')+'. '+q.explain,{correctSquares:answer,wrongSquares:wrong})}
function render(){
 setView('play');const r=result(session.answers),v=variants.find(x=>x.id===q.variant);
 screen.replaceChildren(h('div',{class:'session-title'},h('h2',{text:v.name}),h('span',{class:'score',text:r.correct+' correct'})),h('p',{class:'prompt',id:'question',text:reply&&!locked?(board.turn()==='w'?'White':'Black')+' to move. Find the final mate.':q.question}));
 if(q.variant==='square-colours'){
  if(!locked)screen.append(h('div',{class:'choices',role:'group','aria-label':'Answer choices'},q.choices.map(x=>btn(x,()=>complete(x===q.answer,q.explain)))));
 }else{
  const side=h('div',{class:'board-note'});screen.append(h('div',{class:'board-and-info'},boardView(),side));
  if(q.variant==='coordinates')side.append(p(locked?'The answer square is marked.':'Tap the named square without labels.','label-mini'),p('Visual exercise; square names are exposed to assistive technology for navigation, so scores are not comparable to visual recognition.'));
  if(q.variant==='attack-map')side.append(p('Mark every attacked or defended square, including friendly blockers. Sliding pieces stop at the first blocker.','label-mini'),h('div',{class:'move-line',id:'marked',text:marked.size?[...marked].sort().join(', '):'No squares selected'}));
  if(q.depth)side.append(p(reply?'Opponent has replied. Find the final mate.':session.level==='foundation'?'Select a piece to reveal legal destinations.':'Select a piece and calculate its destination.','label-mini'),h('div',{class:'move-line',id:'move-line',text:moveText.length?moveText.join(' → '):'No move yet'}));
  if(!locked&&q.variant==='attack-map'){
   side.append(btn('Check attack map',submitAttack,'play'),h('label',{for:'square-list',text:'Or enter square names'}),h('form',{id:'square-form'},h('div',{class:'form-row'},h('input',{id:'square-list',placeholder:'e2, f3',maxlength:100,autocomplete:'off'}),h('button',{type:'submit',text:'Select'}))));
   $('square-form').addEventListener('submit',e=>{e.preventDefault();const values=$('square-list').value.trim().toLowerCase().split(/[ ,]+/).filter(Boolean);if(!values.length||values.some(s=>!/^([a-h][1-8])$/.test(s)||s===q.source)){error('Enter valid squares, excluding the source.');return}marked=new Set(values);replaceBoard(false);updateMarked()});
  }
  if(!locked&&q.depth){side.append(h('label',{for:'move-input',text:'Or enter a coordinate move'}),h('form',{id:'move-form'},h('div',{class:'form-row'},h('input',{id:'move-input',placeholder:'e2e4',maxlength:5,autocomplete:'off',spellcheck:'false'}),h('button',{type:'submit',text:'Move'}))),h('div',{class:'promotion',id:'promotion'}));
   $('move-form').addEventListener('submit',e=>{e.preventDefault();submitMove($('move-input').value.trim().toLowerCase())});
  }
 }
 if(!locked)screen.append(h('div',{class:'error',id:'answer-error',role:'status'}));
 if(locked){screen.append(h('div',{class:'feedback'+(feedback.good?'':' bad'),role:'status'},h('strong',{text:feedback.good?'Correct!':'Not quite.'}),p(feedback.explain)),h('div',{class:'actions'},h('button',{type:'button',class:'play',id:'next-question',on:next,text:session.mode!=='unlimited'&&session.answers.length>=10?'View result':'Next question ›'}),btn(session.mode==='unlimited'?'Finish practice':'Leave session',leave)));}
 else screen.append(h('div',{class:'actions'},btn(session.mode==='unlimited'?'Finish practice':'Leave session',leave)));
}
function leave(){if(session.mode==='unlimited'){if(!session.answers.length&&!confirm('Leave without a result?'))return;finish();return}if(confirm('Leave this session? The unfinished result will not be recorded.')){session=null;welcome();$('start').focus()}}
function finish(){if(!session||session.finished)return;session.finished=true;const saved=record(storage,session,session.answers),r=saved.result;clearState();setView('results');screen.replaceChildren(h('h2',{text:'Practice result'}),h('div',{class:'result-score',id:'result-score',text:r.correct+' / '+r.count}),p(r.accuracy+'% correct · '+(saved.saved?'Saved locally':'Not saved')+'.'),p('These are local drill scores, not Elo or FIDE ratings. No achievement awarded.','smallprint'),btn('Practice again',start,'play'),btn('Change settings',()=>{session=null;welcome();$('variant').focus()}),btn('View strategy records',showRecords));explainSettings()}
function showRecords(){if(session&&!session.finished&&!confirm('Leave this session? Unfinished result will not be recorded.'))return;session=null;clearState();setView('records');const rows=readRecords(storage),table=h('table',{class:'history'},h('thead',{},h('tr',{},['Challenge','Mode / Date','Result'].map(t=>h('th',{scope:'col',text:t})))),h('tbody',{},rows.map(r=>h('tr',{},h('td',{text:variants.find(v=>v.id===r.variant).name+' · '+r.level}),h('td',{text:r.mode+' · '+r.date}),h('td',{text:r.correct+'/'+r.count})))));
 screen.replaceChildren(h('h2',{text:'Personal records'}),p('Browser-local history. No competitive rating or verified results.','smallprint'),rows.length?table:p('No completed practice yet.'),btn('Back to training lobby',welcome,'play'))}
$('start').addEventListener('click',start);$('record-toggle').addEventListener('click',showRecords);
window.addEventListener('beforeunload',e=>{if(session&&!session.finished){e.preventDefault();e.returnValue=''}});
explainSettings();welcome();if(params.get('start')==='1')start();
