import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as E from '../engine.mjs';
test('all 56 original positions replay legally from standard initial setup; balanced unique mating positions',()=>{
 const seen=new Set(),counts={};
 for(const p of E.PUZZLES){const b=new E.Chess();for(const u of p.witness)assert.ok(E.playUci(b,u),p.id+' '+u);assert.equal(b.fen(),p.fen,p.id);assert.ok(!b.isGameOver());const key=p.fen.split(' ').slice(0,2).join(' ');assert.ok(!seen.has(key));seen.add(key);counts[p.depth+b.turn()]=(counts[p.depth+b.turn()]||0)+1;}
 assert.deepEqual(counts,{'1w':16,'1b':16,'2w':12,'2b':12})
});
test('all unique mate-in-one moves exactly match chess.js checkmates and actual resulting checkmate',()=>{
 for(const p of E.PUZZLES.filter(x=>x.depth===1)){const b=new E.Chess(p.fen),mates=b.moves({verbose:true}).filter(m=>m.san.endsWith('#'));assert.deepEqual(mates.map(E.toUci),[p.solution.move]);assert.ok(E.playUci(b,p.solution.move));assert.ok(b.isCheckmate());}
});
test('all 24 mate-in-two positions have no immediate mate; every defensive branch matches legal replies and every terminal mating move',()=>{
 let replies=0,mates=0;
 for(const p of E.PUZZLES.filter(x=>x.depth===2)){const b=new E.Chess(p.fen);assert.ok(!b.moves().some(s=>s.endsWith('#')));assert.ok(E.playUci(b,p.solution.move));assert.equal(b.isCheckmate(),false);assert.deepEqual(b.moves({verbose:true}).map(E.toUci).sort(),p.solution.replies.map(r=>r.move).sort());for(const r of p.solution.replies){const c=new E.Chess(b.fen());assert.ok(E.playUci(c,r.move));const m=c.moves({verbose:true}).filter(m=>m.san.endsWith('#')).map(E.toUci).sort();assert.deepEqual(m,r.mates.map(x=>x.move).sort());for(const u of m){const end=new E.Chess(c.fen());assert.ok(E.playUci(end,u));assert.ok(end.isCheckmate());mates++}replies++}}
 assert.equal(replies,39);assert.ok(mates>=39)
});
test('coordinate orientation has 64 unique squares, square colours correct for all squares',()=>{
 for(const side of ['w','b']){const a=E.boardSquares(side);assert.equal(new Set(a).size,64);assert.equal(a[0],side==='w'?'a8':'h1');assert.equal(a[56],side==='w'?'a1':'h8')}
 assert.equal(E.squareColour('a1'),'Dark');assert.equal(E.squareColour('h8'),'Dark');assert.equal(E.squareColour('e4'),'Light');assert.equal(E.squareColour('e5'),'Dark');assert.throws(()=>E.squareColour('z8'));assert.equal(E.SQUARES.filter(x=>E.squareColour(x)==='Dark').length,32)
});
test('every available variant generates deterministic valid 10-question rounds with unique primary positions',()=>{
 for(const v of E.variants)for(const level of E.LEVELS){const seed=E.newSeed({variant:v.id,level,mode:'daily'},'2026-12-28'),qs=Array.from({length:10},(_,i)=>E.questionFor(v.id,level,seed,i));assert.deepEqual(qs,Array.from({length:10},(_,i)=>E.questionFor(v.id,level,seed,i)));assert.equal(new Set(qs.map(q=>q.puzzle?.id||q.fen||q.square)).size,10);for(const q of qs){assert.ok(q.question);if(q.variant==='attack-map'){assert.ok(q.answer.length>=1);assert.ok(E.checkSquares(q,q.answer));assert.ok(!E.checkSquares(q,[...q.answer,q.source]));}}}
});
test('geometric attacks match independent python-chess oracle on every piece in every position',()=>{
 const path=process.env.STRATEGY_ATTACK_ORACLE||'/tmp/uc-strategy-attack-oracle.json';assert.ok(fs.existsSync(path),'Generate oracle with verify-puzzles.py');const oracle=JSON.parse(fs.readFileSync(path));let count=0;for(const p of E.PUZZLES){const b=new E.Chess(p.fen);for(const [square,expected] of Object.entries(oracle[p.id])){assert.deepEqual(E.attacksFrom(b,square),expected,p.id+' '+square);count++}}assert.ok(count>800)
});
test('legal knight, castle, promotion and pinned-piece moves are validated; malformed UCI cannot mutate the board',()=>{
 const b=new E.Chess();let before=b.fen();assert.equal(E.playUci(b,'e2e5'),null);assert.equal(E.playUci(b,'<script>'),null);assert.equal(b.fen(),before);assert.ok(E.playUci(b,'g1f3'));
 const castle=new E.Chess('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');assert.ok(E.playUci(castle,'e1g1'));assert.equal(castle.get('f1').type,'r');
 const promotion=new E.Chess('7k/P7/8/8/8/8/8/7K w - - 0 1');assert.equal(E.legalUci(promotion,'a7a8'),false);assert.ok(E.playUci(promotion,'a7a8n'));assert.equal(promotion.get('a8').type,'n');
 const pinned=new E.Chess('4r2k/8/8/8/8/8/4R3/4K3 w - - 0 1');assert.ok(E.attacksFrom(pinned,'e2').includes('f2'));assert.equal(E.legalUci(pinned,'e2f2'),false);
});
test('record namespaces preserve previous game records and UTC date/difficulty/mode scopes; invalid storage ignored',()=>{
 const m=new Map([['uc.master.games.v1','[{"existing":true}]']]),s={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)},session={variant:'coordinates',level:'foundation',mode:'daily',date:'2026-12-28'};
 const answers=Array(10).fill(true);answers[2]=false;assert.ok(E.record(s,session,answers).saved);assert.equal(m.get('uc.master.games.v1'),'[{"existing":true}]');let r=E.readRecords(s);assert.equal(E.personalBest(r,'coordinates','foundation','daily','2026-12-28'),9);assert.equal(E.personalBest(r,'coordinates','foundation','daily','2026-12-29'),null);assert.equal(E.personalBest(r,'coordinates','challenge','daily','2026-12-28'),null);assert.equal(E.personalBest(r,'coordinates','foundation','unlimited'),null);assert.equal(E.record(s,session,[]).saved,false);m.set(E.STORAGE_KEY,'invalid');assert.deepEqual(E.readRecords(s),[]);
});
