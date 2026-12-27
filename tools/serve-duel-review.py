#!/usr/bin/env python3
"""Loopback-only, in-memory private arithmetic duel review. No production service."""
from __future__ import annotations
from dataclasses import dataclass, field
import argparse, json, mimetypes, re, secrets, threading, time
from collections import defaultdict, deque
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, parse_qs

PREFIX='/api/duels/v1'
ALPHABET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
CODE_RE=re.compile(r'[A-HJ-NP-Z2-9]{8}')
TOKEN_RE=re.compile(r'[A-Za-z0-9_-]{43}')
CSP="default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
ROUND_SECONDS=20
INTERMISSION=3
ROUND_COUNT=10
LOBBY_TTL=300
MATCH_TTL=600
RESULT_TTL=180
OFFLINE_SECONDS=25
MAX_ROOMS=32
MAX_BODY=1024
MAX_SLOTS=32
class Rejected(Exception):
    def __init__(self,status,reason): self.status=status;self.reason=reason
def demand(ok,status,reason):
    if not ok: raise Rejected(status,reason)
def new_token(): return secrets.token_urlsafe(32)
def random_question(index, rng=secrets.SystemRandom()):
    op=rng.choice(('+','−','×','÷'))
    a,b=rng.randint(2,30+index*2),rng.randint(2,12+index)
    if op=='+': ans=a+b
    elif op=='−': a,b=max(a,b),min(a,b);ans=a-b
    elif op=='×': ans=a*b
    else: ans=a;a=a*b
    return {'prompt':f'{a} {op} {b} = ?', 'answer':ans}
@dataclass
class Player:
    token: str
    seen: float
    ready: bool=False
    score: int=0
@dataclass
class Room:
    code: str
    created: float
    players: list[Player]
    phase: str='lobby'
    started: float=0
    ended: float=0
    number: int=0
    deadline: float=0
    next_at: float=0
    question: dict=field(default_factory=dict)
    answers: dict=field(default_factory=dict)
    rounds: list=field(default_factory=list)
    reason: str=''
class DuelStore:
    """One bounded shared store, all state transitions protected by one lock."""
    def __init__(self, clock=time.monotonic):
        self.clock=clock; self.lock=threading.RLock();self.rooms={};self.rates=defaultdict(deque)
    def rate(self,key,count,window,now):
        events=self.rates[key]
        while events and events[0]<=now-window: events.popleft()
        demand(len(events)<count,429,'Too many requests. Wait briefly.')
        events.append(now)
    def cleanup(self,now):
        for code,r in list(self.rooms.items()):
            self.advance(r,now)
            if r.phase=='lobby' and now-r.created>=LOBBY_TTL: del self.rooms[code]
            elif r.phase in ('results','abandoned') and now-r.ended>=RESULT_TTL: del self.rooms[code]
        for k,q in list(self.rates.items()):
            if not q or q[-1]<now-60: del self.rates[k]
    def finish(self,r,now,reason=''):
        r.phase='abandoned' if reason else 'results';r.reason=reason;r.ended=now
    def open_round(self,r,now):
        r.number+=1;r.phase='round';r.question=random_question(r.number);r.answers={};r.deadline=now+ROUND_SECONDS
    def resolve(self,r,now):
        correct=r.question['answer'];items=[]
        for i,p in enumerate(r.players):
            submitted=r.answers.get(i)
            good=submitted is not None and submitted==correct
            p.score+=int(good);items.append({'answer':submitted,'correct':good})
        r.rounds.append({'number':r.number,'prompt':r.question['prompt'],'correctAnswer':correct,'players':items})
        if r.number>=ROUND_COUNT: self.finish(r,now)
        else:r.phase='feedback';r.next_at=now+INTERMISSION
    def advance(self,r,now):
        if r.phase not in ('round','feedback'): return
        if now-r.started>=MATCH_TTL: self.finish(r,now,'Match expired. No winner declared.');return
        if any(now-p.seen>=OFFLINE_SECONDS for p in r.players):
            self.finish(r,now,'A player disconnected. No winner declared.');return
        if r.phase=='round' and now>=r.deadline:self.resolve(r,now)
        elif r.phase=='feedback' and now>=r.next_at:self.open_round(r,now)
    def snapshot(self,r,i,now):
        return {'room':r.code,'you':i+1,'phase':r.phase,'number':r.number,'total':ROUND_COUNT,
                'players':[{'seat':j+1,'ready':p.ready,'connected':now-p.seen<OFFLINE_SECONDS,'score':p.score} for j,p in enumerate(r.players)],
                'remainingMs':max(0,int((r.deadline-now)*1000)) if r.phase=='round' else 0,
                'prompt':r.question.get('prompt') if r.phase=='round' else None,
                'submitted':i in r.answers if r.phase=='round' else False,
                'feedback':r.rounds[-1] if r.phase=='feedback' else None,
                'results':r.rounds if r.phase=='results' else None,'reason':r.reason if r.phase=='abandoned' else '',
                'roomExpiresMs':max(0,int((r.created+LOBBY_TTL-now)*1000)) if r.phase=='lobby' else None}
    def action(self,action,body,token,ip='127.0.0.1'):
        with self.lock:
            now=self.clock()
            self.cleanup(now)
            self.rate(('ip',ip),360,60,now)
            if action=='create':
                self.rate(('create',ip),12,60,now)
                demand(body=={},400,'Unexpected fields')
                demand(len(self.rooms)<MAX_ROOMS,503,'Room limit reached; wait for expiry.')
                code=''.join(secrets.choice(ALPHABET) for _ in range(8))
                while code in self.rooms: code=''.join(secrets.choice(ALPHABET) for _ in range(8))
                p=Player(new_token(),now);r=Room(code,now,[p]);self.rooms[code]=r
                return {'token':p.token,'state':self.snapshot(r,0,now)}
            code=body.get('room')
            demand(isinstance(code,str) and CODE_RE.fullmatch(code),400,'Enter a valid room code.')
            if action=='join': self.rate(('join',ip),24,60,now)
            else: demand(isinstance(token,str) and TOKEN_RE.fullmatch(token),401,'Room authorization required.')
            r=self.rooms.get(code)
            demand(r is not None,404,'Room missing or expired.')
            if action=='join':
                demand(set(body)=={'room'},400,'Unexpected fields')
                demand(r.phase=='lobby' and len(r.players)==1,409,'Room is full or no longer waiting.')
                p=Player(new_token(),now);r.players.append(p);return {'token':p.token,'state':self.snapshot(r,1,now)}
            demand(isinstance(token,str) and TOKEN_RE.fullmatch(token),401,'Room authorization required.')
            i=next((j for j,p in enumerate(r.players) if secrets.compare_digest(p.token,token)),None)
            demand(i is not None,401,'Room authorization required.')
            self.rate(('player',token),12,5,now)
            p=r.players[i];p.seen=now
            if action=='state':demand(set(body)=={'room'},400,'Unexpected fields')
            elif action=='ready':
                demand(set(body)=={'room','ready'} and type(body['ready']) is bool,400,'Expected ready boolean.')
                demand(r.phase=='lobby',409,'Match is already under way.')
                p.ready=body['ready']
                if len(r.players)==2 and all(x.ready and now-x.seen<OFFLINE_SECONDS for x in r.players):
                    r.started=now;self.open_round(r,now)
            elif action=='answer':
                demand(set(body)=={'room','round','answer'},400,'Unexpected fields.')
                demand(type(body['round']) is int and type(body['answer']) is int and abs(body['answer'])<=100000,400,'Enter a whole-number answer.')
                demand(r.phase=='round' and r.number==body['round'] and now<r.deadline,409,'Round ended or changed.')
                demand(i not in r.answers,409,'Answer already submitted.')
                r.answers[i]=body['answer']
                if len(r.answers)==2:self.resolve(r,now)
            elif action=='leave':
                demand(set(body)=={'room'},400,'Unexpected fields.')
                if r.phase not in ('results','abandoned'): self.finish(r,now,'A player left. No winner declared.')
            else:raise Rejected(404,'Unknown endpoint.')
            return {'state':self.snapshot(r,i,now)}
class DuelHandler(BaseHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def setup(self):super().setup();self.connection.settimeout(8)
    def log_message(self,*args):pass # URLs, room codes, tokens never enter logs
    def reply(self,status,body,mime='application/json; charset=utf-8'):
        if not isinstance(body,bytes):body=json.dumps(body,separators=(',',':'),ensure_ascii=False).encode()
        self.send_response(status);self.send_header('Content-Type',mime);self.send_header('Content-Length',str(len(body)))
        self.send_header('Cache-Control','no-store');self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Referrer-Policy','no-referrer');self.send_header('Content-Security-Policy',CSP)
        self.send_header('X-Frame-Options','DENY');self.send_header('Connection','close');self.end_headers();self.wfile.write(body);self.close_connection=True
    def guard(self,post=False):
        expected=f'127.0.0.1:{self.server.server_port}'
        demand(self.client_address[0]=='127.0.0.1' and self.headers.get('Host')==expected,403,'Loopback host required.')
        origin=self.headers.get('Origin')
        site=self.headers.get('Sec-Fetch-Site')
        # The verified combined launcher uses a different loopback port. Allow
        # ONLY an unauthenticated top-level GET to the public HTML entry point;
        # never same-site API, asset embedding, POST or cross-site navigation.
        top_level_link=(not post and self.path in ('/master/games/duel/','/master/games/duel/index.html')
            and site=='same-site' and self.headers.get('Sec-Fetch-Mode')=='navigate'
            and self.headers.get('Sec-Fetch-Dest')=='document'
            and (origin is None or re.fullmatch(r'http://127\.0\.0\.1:[0-9]{1,5}',origin) is not None))
        if post or origin is not None:demand(origin=='http://'+expected or top_level_link,403,'Same-origin API request required.')
        demand(site in (None,'same-origin','none') or top_level_link,403,'Cross-origin request rejected.')
    def dispatch(self,post):
        try:
            self.guard(post)
            url=urlsplit(self.path);p=url.path
            if p==PREFIX+'/health' and not post:
                demand(not url.query,400,'Invalid health query.')
                self.reply(200,{'service':'uc-private-duel','version':1,'scope':'loopback-review'});return
            if p==PREFIX+'/state' and not post:
                try:qs=parse_qs(url.query,keep_blank_values=True,max_num_fields=2)
                except ValueError:raise Rejected(400,'Invalid room query.')
                demand(set(qs)=={'room'} and len(qs['room'])==1,400,'Invalid room query.')
                body={'room':qs['room'][0]};action='state'
            elif post and p in [PREFIX+'/'+a for a in ('create','join','ready','answer','leave')]:
                demand(not url.query and not self.headers.get('Transfer-Encoding'),400,'Invalid request.')
                demand(self.headers.get_content_type()=='application/json',415,'JSON required.')
                length=self.headers.get('Content-Length','')
                demand(len(self.headers.get_all('Content-Length',[]))==1 and length.isascii() and length.isdecimal(),411,'Content length required.')
                demand(len(length)<=4,413,'Request too large.')
                size=int(length);demand(0<size<=MAX_BODY,413,'Request too large.')
                raw=self.rfile.read(size);demand(len(raw)==size,400,'Incomplete JSON body.')
                try:body=json.loads(raw)
                except (ValueError,UnicodeDecodeError):raise Rejected(400,'Malformed JSON.')
                demand(isinstance(body,dict),400,'JSON object required.');action=p.split('/')[-1]
            elif not post:
                self.static(p);return
            else:raise Rejected(404,'Unknown endpoint.')
            auth=self.headers.get('Authorization','')
            token=auth[7:] if auth.startswith('Bearer ') else None
            self.reply(200,self.server.store.action(action,body,token,self.client_address[0]))
        except Rejected as e:self.reply(e.status,{'error':e.reason})
        except (BrokenPipeError,ConnectionResetError,TimeoutError):self.close_connection=True
    def static(self,p):
        if p in ('/','/master/games/duel/'):p='/master/games/duel/index.html'
        allowed=(p in ('/master/games/duel/index.html','/master/games/duel/duel.js','/master/games/duel/duel.css','/master/games/duel/swords.png') or
                 p in ('/master/shared/design.css','/master/shared/fonts/PixelifySans.ttf','/master/shared/fonts/VT323-Regular.ttf'))
        demand(allowed,404,'Not part of this review server.')
        file=self.server.root/p.lstrip('/')
        demand(file.is_file(),404,'Review file missing.')
        self.reply(200,file.read_bytes(),mimetypes.guess_type(file.name)[0] or 'application/octet-stream')
    def do_GET(self):self.dispatch(False)
    def do_POST(self):self.dispatch(True)
    def do_OPTIONS(self):self.reply(403,{'error':'Cross-origin request rejected.'})
class DuelServer(ThreadingHTTPServer):
    daemon_threads=True
    def __init__(self,port,root,store=None):
        self.root=Path(root);self.store=store or DuelStore();self.slots=threading.BoundedSemaphore(MAX_SLOTS)
        super().__init__(('127.0.0.1',port),DuelHandler)
    def process_request(self,request,address):
        if not self.slots.acquire(blocking=False):self.shutdown_request(request);return
        try:super().process_request(request,address)
        except BaseException:self.slots.release();raise
    def process_request_thread(self,request,address):
        try:super().process_request_thread(request,address)
        finally:self.slots.release()
    def service_actions(self):
        with self.store.lock:self.store.cleanup(self.store.clock())
def main():
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--port',type=int,default=8790);args=parser.parse_args()
    root=Path(__file__).resolve().parents[1]
    with DuelServer(args.port,root) as server:
        print(f'Private arithmetic duel review: http://127.0.0.1:{server.server_port}/master/games/duel/',flush=True)
        try:server.serve_forever()
        except KeyboardInterrupt:pass
if __name__=='__main__':main()
