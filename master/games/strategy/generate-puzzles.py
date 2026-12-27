"""Generate original, reachable chess puzzles; build-time only (python-chess 1.11.2).
No puzzle database/opening book imported. Each position has a replayable legal witness
from the standard initial setup. The mate search exhausts all legal defensive replies.
"""
import chess, random, json, pathlib, sys
R=random.Random(20261228)
ROOT=pathlib.Path(__file__).parent
TARGET={1:32,2:24}
def mates(b):
    ans=[]
    for m in list(b.legal_moves):
        if not b.gives_check(m):continue
        san=b.san(m);b.push(m)
        if b.is_checkmate():ans.append({'move':m.uci(),'san':san})
        b.pop()
    return ans
def mate2(b):
    out=[]
    for m in list(b.legal_moves):
        san=b.san(m);b.push(m)
        if b.is_game_over():b.pop();continue
        replies=[]
        for d in list(b.legal_moves):
            ds=b.san(d);b.push(d);ms=mates(b);b.pop()
            if not ms:break
            replies.append({'move':d.uci(),'san':ds,'mates':ms})
        else:out.append({'move':m.uci(),'san':san,'replies':replies})
        b.pop()
    return out
def move_weight(b,m):
    return 1+int(b.is_capture(m))*3+int(b.gives_check(m))*2+int(bool(m.promotion))*8
def save(puzzles):
    (ROOT/'puzzles.mjs').write_text('/* Original generated legal positions; see generate-puzzles.py. */\nexport const PUZZLES='+json.dumps(puzzles,ensure_ascii=False,separators=(',',':'))+';\n')
def main():
    puzzles=[];counts={(n,c):0 for n in TARGET for c in (True,False)};seen=set();games=0
    while any(counts[n,c]<TARGET[n]//2 for n in TARGET for c in (True,False)):
        games+=1;b=chess.Board();history=[]
        for ply in range(125):
            if b.is_game_over():break
            legal=list(b.legal_moves)
            if ply>=22 and 8<=len(b.piece_map())<=30 and b.halfmove_clock<90 and not b.can_claim_draw() and ply%3==games%3:
                k=b.board_fen()+' '+str(b.turn)
                if k not in seen:
                    m1=mates(b)
                    n=1 if len(m1)==1 and counts[1,b.turn]<TARGET[1]//2 else 0
                    solution=m1 if n else []
                    # For a true two-move puzzle, no immediate mating move is allowed.
                    if not n and not m1 and counts[2,b.turn]<TARGET[2]//2 and ply>=36:
                        m2=mate2(b)
                        # Avoid trivial only-legal-move positions; require one unique first move.
                        if len(m2)==1 and len(legal)>=5:n=2;solution=m2
                    if n:
                        # Keep variety; at most one position from a random game.
                        seen.add(k);counts[n,b.turn]+=1
                        puzzles.append({'id':f'mate-{n}-{len(puzzles)+1:03d}','depth':n,'fen':b.fen(),'witness':history[:],'solution':solution[0]})
                        print(games,n,'white' if b.turn else 'black',counts,flush=True);save(puzzles);break
            move=R.choices(legal,weights=[move_weight(b,m) for m in legal])[0];history.append(move.uci());b.push(move)
    print('Generated',len(puzzles),'unique reachable positions from',games,'games')
if __name__=='__main__':main()
