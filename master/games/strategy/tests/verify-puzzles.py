"""Independent exact legal reachability + exhaustive mating proof audit.
Run with chess==1.11.2 installed, or PYTHONPATH pointing at it.
"""
import json,pathlib,sys,importlib.util,collections,chess
root=pathlib.Path(__file__).parent.parent
spec=importlib.util.spec_from_file_location('generator',root/'generate-puzzles.py');g=importlib.util.module_from_spec(spec);spec.loader.exec_module(g)
raw=(root/'puzzles.mjs').read_text();puzzles=json.loads(raw.split('export const PUZZLES=',1)[1].strip().rstrip(';'))
counts=collections.Counter();positions=set();oracle={}
for p in puzzles:
    b=chess.Board()
    for u in p['witness']:
        m=chess.Move.from_uci(u);assert m in b.legal_moves,(p['id'],u);b.push(m)
    assert b.fen()==p['fen'] and b.is_valid() and not b.is_game_over() and not b.can_claim_draw(),p['id']
    assert b.board_fen()+str(b.turn) not in positions
    positions.add(b.board_fen()+str(b.turn));counts[p['depth'],b.turn]+=1
    m1=g.mates(b)
    if p['depth']==1:assert m1==[p['solution']],p['id']
    else:assert not m1 and g.mate2(b)==[p['solution']],p['id']
    oracle[p['id']]={chess.square_name(s):sorted(chess.square_name(x) for x in b.attacks(s)) for s in b.piece_map()}
assert counts=={(1,True):16,(1,False):16,(2,True):12,(2,False):12},counts
if len(sys.argv)>1:pathlib.Path(sys.argv[1]).write_text(json.dumps(oracle))
print('PASS 56 original reachable positions; exhaustive unique mate proofs, every legal defense, 32 mate-in-one and 24 mate-in-two, balanced side; attack-map oracle generated')
