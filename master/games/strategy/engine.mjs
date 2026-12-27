import {Chess,SQUARES} from './vendor/chess.mjs';
import {PUZZLES} from './puzzles.mjs';
export {Chess,PUZZLES,SQUARES};
import {variants,MODES,LEVELS,DATASET,dayKey} from './catalog.mjs';
export * from './catalog.mjs';
export const PIECE_NAMES={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
export function seeded(text){let n=2166136261;for(const c of String(text)){n^=c.charCodeAt(0);n=Math.imul(n,16777619)}return()=>{n=(n+0x6D2B79F5)|0;let t=n;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
export function shuffle(a,rng){const r=[...a];for(let i=r.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[r[i],r[j]]=[r[j],r[i]]}return r}
const pick=(a,r)=>a[Math.floor(r()*a.length)],cycle=(a,seed,i)=>shuffle(a,seeded(seed+'|cycle|'+Math.floor(i/a.length)))[i%a.length];
export function newSeed(session,date=dayKey()){return session.mode==='daily'?[DATASET,date,session.variant,session.level].join('|'):Array.from(crypto.getRandomValues(new Uint32Array(2))).join('|')}
export function squareColour(s){if(!/^[a-h][1-8]$/.test(s))throw Error('Invalid square');return ((s.charCodeAt(0)-97+Number(s[1])-1)%2===0)?'Dark':'Light'}
export function boardSquares(orientation='w'){const files=[...'abcdefgh'],ranks=[8,7,6,5,4,3,2,1];if(orientation==='b'){files.reverse();ranks.reverse()}return ranks.flatMap(rank=>files.map(file=>file+rank))}
export const toUci=m=>m.from+m.to+(m.promotion||'');
export function attacksFrom(board,square){
 const piece=board.get(square);if(!piece)return [];
 return SQUARES.filter(s=>board.attackers(s,piece.color).includes(square)).sort()
}
function chosenPosition(seed,index){return cycle(PUZZLES,seed,index)}
export function questionFor(variant,level,seed,index){
 if(!variants.some(v=>v.id===variant)||!LEVELS.includes(level)||!Number.isInteger(index)||index<0)throw Error('Invalid strategy settings');
 const rng=seeded(seed+'|'+index);
 if(variant==='coordinates'){
  const square=cycle(SQUARES,seed,index),orientation=level==='foundation'?'w':index%2?'b':'w';
  return {variant,question:'Select '+square+'.',square,orientation,explain:square+' is file '+square[0]+' and rank '+square[1]+'. '+(orientation==='w'?'White views a1 at the lower-left.':'Black views h8 at the lower-left.')}
 }
 if(variant==='square-colours'){
  const square=cycle(SQUARES,seed,index);if(level==='foundation')return {variant,square,question:'What colour is '+square+'?',choices:['Dark','Light'],answer:squareColour(square),explain:square+' is '+squareColour(square).toLowerCase()+'. a1 is dark; step one file or rank to alternate colours.'};
  const b=pick(SQUARES.filter(x=>x!==square),rng),same=squareColour(square)===squareColour(b);
  return {variant,square,other:b,question:'Are '+square+' and '+b+' the same colour?',choices:['Same','Different'],answer:same?'Same':'Different',explain:square+' is '+squareColour(square).toLowerCase()+'; '+b+' is '+squareColour(b).toLowerCase()+'.'}
 }
 if(variant==='attack-map'){
  const puzzle=chosenPosition(seed,index),board=new Chess(puzzle.fen),types=level==='foundation'?['p','n','k','r']:['b','r','q','n'],eligible=SQUARES.filter(s=>{const p=board.get(s);return p&&types.includes(p.type)&&attacksFrom(board,s).length>=2});
  const source=pick(eligible.length?eligible:SQUARES.filter(s=>board.get(s)&&attacksFrom(board,s).length>=1),rng),piece=board.get(source),answer=attacksFrom(board,source);
  return {variant,fen:puzzle.fen,source,piece,orientation:level==='foundation'?'w':(index%2?'b':'w'),question:'Select every square attacked or defended by the '+(piece.color==='w'?'white ':'black ')+PIECE_NAMES[piece.type]+' on '+source+'.',answer,explain:'Geometric attacks include the first occupied square on each sliding ray, including friendly pieces they defend. They stop there. Pinned pieces still attack squares; this is not a legal-move list.'}
 }
 const depth=variant==='mate-in-one'?1:2,pool=PUZZLES.filter(p=>p.depth===depth),puzzle=cycle(pool,seed,index),board=new Chess(puzzle.fen);
 return {variant,puzzle,fen:puzzle.fen,orientation:board.turn(),depth,question:(board.turn()==='w'?'White':'Black')+' to move. Mate in '+depth+'.',explain:'Checkmate means the king is attacked and has no legal reply. This position has one unique first move.'}
}
export function checkSquares(q,selected){if(!Array.isArray(selected)||selected.some(s=>!SQUARES.includes(s)))return false;return [...new Set(selected)].sort().join(',')===q.answer.join(',')}
export function legalUci(board,uci){return typeof uci==='string'&&/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci)&&board.moves({verbose:true}).some(m=>toUci(m)===uci)}
export function playUci(board,uci){if(!legalUci(board,uci))return null;return board.move({from:uci.slice(0,2),to:uci.slice(2,4),...(uci.length===5?{promotion:uci[4]}:{})})}
export function chooseDefense(puzzle,seed,index){return pick(puzzle.solution.replies,seeded(seed+'|defense|'+index))}
export function solutionLine(puzzle,reply=puzzle.solution.replies?.[0]){return [puzzle.solution.san,reply?.san,reply?.mates?.[0]?.san].filter(Boolean).join(' → ')}
