import importlib.util,sys,pathlib,unittest,threading,concurrent.futures, http.client,json
ROOT=pathlib.Path(__file__).resolve().parents[4]
spec=importlib.util.spec_from_file_location('duel_review',ROOT/'tools/serve-duel-review.py')
D=importlib.util.module_from_spec(spec);sys.modules[spec.name]=D;spec.loader.exec_module(D)
class FakeClock:
    def __init__(self):self.t=100
    def __call__(self):return self.t
    def step(self,seconds):self.t+=seconds
class StoreTests(unittest.TestCase):
    def setUp(self):self.clock=FakeClock();self.store=D.DuelStore(self.clock)
    def create(self):return self.store.action('create',{},None)
    def play(self):
        a=self.create();b=self.store.action('join',{'room':a['state']['room']},None);return a,b
    def go(self,action,p,**args):return self.store.action(action,{'room':p['state']['room'],**args},p['token'])['state']
    def start(self,a,b):self.go('ready',a,ready=True);return self.go('ready',b,ready=True)
    def rejects(self,code,fn,*args,**kwargs):
        with self.assertRaises(D.Rejected) as e:fn(*args,**kwargs)
        self.assertEqual(e.exception.status,code)
    def test_create_join_no_answer_or_token_leak(self):
        a,b=self.play();self.assertNotEqual(a['token'],b['token']);self.assertRegex(a['state']['room'],D.CODE_RE)
        self.assertNotIn(a['token'],json.dumps(b['state']));self.assertNotIn(b['token'],json.dumps(a['state']))
        s=self.start(a,b);self.assertEqual(s['phase'],'round');self.assertNotIn('answer',s);self.assertIsNone(s['feedback'])
        self.rejects(409,self.store.action,'join',{'room':s['room']},None)
    def test_ten_rounds_correct_tie_and_server_results(self):
        a,b=self.play();s=self.start(a,b);room=self.store.rooms[s['room']]
        for i in range(1,11):
            self.assertEqual(room.number,i);ans=room.question['answer']
            x=self.go('answer',a,round=i,answer=ans)
            self.assertTrue(x['submitted']);self.assertIsNone(x['results']);self.assertIsNone(x['feedback'])
            self.rejects(409,self.go,'answer',a,round=i,answer=ans)
            out=self.go('answer',b,round=i,answer=ans if i<=8 else ans+1)
            if i<10:
                self.assertEqual(out['phase'],'feedback');self.clock.step(D.INTERMISSION);self.go('state',a);self.go('state',b)
        self.assertEqual(out['phase'],'results');self.assertEqual([x['score'] for x in out['players']],[10,8]);self.assertEqual(len(out['results']),10)
    def test_unauthorized_wrong_room_stale_and_invalid(self):
        a,b=self.play();s=self.start(a,b);code=s['room']
        self.rejects(401,self.store.action,'state',{'room':code},None)
        self.rejects(401,self.store.action,'state',{'room':code},D.new_token())
        self.rejects(409,self.go,'answer',a,round=0,answer=5)
        self.rejects(400,self.go,'answer',a,round=1,answer=True)
        self.rejects(400,self.go,'answer',a,round=1,answer=5,score=100)
        self.clock.step(20);s=self.go('state',a);self.assertEqual(s['phase'],'feedback');self.assertEqual(s['feedback']['players'][0]['answer'],None)
        self.rejects(409,self.go,'answer',b,round=1,answer=5)
    def test_race_join_ready_answer(self):
        a=self.create();code=a['state']['room']
        def join():
            try:return self.store.action('join',{'room':code},None)
            except D.Rejected as e:return e.status
        with concurrent.futures.ThreadPoolExecutor(5) as pool:r=list(pool.map(lambda _:join(),range(5)))
        self.assertEqual(r.count(409),4);b=next(x for x in r if isinstance(x,dict))
        with concurrent.futures.ThreadPoolExecutor(2) as pool:list(pool.map(lambda p:self.go('ready',p,ready=True),[a,b]))
        room=self.store.rooms[code];self.assertEqual(room.number,1);ans=room.question['answer']
        def answer(p):
            try:return self.go('answer',p,round=1,answer=ans)
            except D.Rejected as e:return e.status
        with concurrent.futures.ThreadPoolExecutor(4) as pool:r=list(pool.map(answer,[a,a,b,b]))
        self.assertEqual(r.count(409),2);self.assertEqual([p.score for p in room.players],[1,1]);self.assertEqual(len(room.rounds),1)
    def test_disconnect_reload_expiry_and_limits(self):
        a,b=self.play();self.start(a,b);self.clock.step(10);s=self.go('state',a);self.assertEqual(s['phase'],'round') # same token reconnect
        self.clock.step(16);s=self.go('state',a);self.assertEqual(s['phase'],'abandoned');self.assertIn('disconnected',s['reason'])
        self.clock.step(D.RESULT_TTL);self.rejects(404,self.go,'state',a)
        a=self.create();self.clock.step(D.LOBBY_TTL);self.rejects(404,self.go,'state',a)
        a,b=self.play();self.start(a,b);s=self.go('leave',b);self.assertEqual(s['phase'],'abandoned')
    def test_rate_and_room_limit(self):
        for i in range(D.MAX_ROOMS):self.store.action('create',{},None,ip='test'+str(i))
        self.rejects(503,self.store.action,'create',{},None,'new')
        self.clock.step(D.LOBBY_TTL)
        a=self.create()
        for i in range(12):self.go('state',a)
        self.rejects(429,self.go,'state',a)
    def test_lobby_cannot_start_without_two_real_players(self):
        a=self.create();s=self.go('ready',a,ready=True);self.assertEqual(s['phase'],'lobby')
        b=self.store.action('join',{'room':s['room']},None);self.assertEqual(b['state']['phase'],'lobby')
        self.go('ready',b,ready=False);self.assertEqual(self.go('state',a)['phase'],'lobby')
class HTTPTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server=D.DuelServer(0,ROOT);cls.thread=threading.Thread(target=cls.server.serve_forever,daemon=True);cls.thread.start();cls.port=cls.server.server_port
    @classmethod
    def tearDownClass(cls):cls.server.shutdown();cls.server.server_close()
    def request(self,method,path,body=None,headers=None):
        c=http.client.HTTPConnection('127.0.0.1',self.port,timeout=3);h={'Origin':f'http://127.0.0.1:{self.port}','Content-Type':'application/json',**(headers or {})}
        c.request(method,path,body,h);r=c.getresponse();data=r.read();h=dict(r.getheaders());c.close();return r.status,data,h
    def test_strict_host_origin_csp_body_and_static_scope(self):
        path=D.PREFIX+'/create'
        for headers in ({'Origin':'https://evil.example'},{'Host':'evil.example'},{'Sec-Fetch-Site':'cross-site'}):
            self.assertEqual(self.request('POST',path,'{}',headers)[0],403)
        self.assertEqual(self.request('POST',path,'{',{})[0],400)
        self.assertEqual(self.request('POST',path,'{}',{'Content-Type':'text/plain'})[0],415)
        self.assertEqual(self.request('POST',path,'x'*1025)[0],413)
        self.assertEqual(self.request('OPTIONS',path)[0],403)
        self.assertEqual(self.request('GET','/.git/config')[0],404)
        nav={'Origin':'http://127.0.0.1:12345','Sec-Fetch-Site':'same-site','Sec-Fetch-Mode':'navigate','Sec-Fetch-Dest':'document'}
        self.assertEqual(self.request('GET','/master/games/duel/',headers=nav)[0],200)
        self.assertEqual(self.request('GET',D.PREFIX+'/health',headers=nav)[0],403)
        self.assertEqual(self.request('GET','/master/games/duel/duel.js',headers=nav)[0],403)
        self.assertEqual(self.request('GET','/master/games/duel/',headers={**nav,'Sec-Fetch-Site':'cross-site'})[0],403)
        hstatus,hdata,_=self.request('GET',D.PREFIX+'/health');self.assertEqual(hstatus,200);self.assertEqual(json.loads(hdata),{'service':'uc-private-duel','version':1,'scope':'loopback-review'})
        status,data,headers=self.request('GET','/master/games/duel/')
        self.assertEqual(status,200);self.assertIn('frame-ancestors',headers['Content-Security-Policy']);self.assertEqual(headers['Cache-Control'],'no-store')
        self.assertNotIn('Access-Control-Allow-Origin',headers)
        status,data,_=self.request('POST',path,'{}');self.assertEqual(status,200);self.assertIn('token',json.loads(data))
if __name__=='__main__':unittest.main()
