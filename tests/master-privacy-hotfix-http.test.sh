#!/usr/bin/env bash
set -euo pipefail
[[ ${UC_DISPOSABLE_HTTP_FIXTURE:-} == YES && ${PGHOST:-} == 127.0.0.1 && ${PGDATABASE:-} == uc_review_fixture && ${PGPORT:-} == 5432 && ${PGUSER:-} == postgres && ${PGPASSWORD:-} == fixture-only && -z ${PGHOSTADDR:-} && -z ${PGSERVICE:-} ]] || { echo 'Refusing anything except the disposable loopback HTTP fixture'; exit 2; }
command -v docker; command -v psql
bash tests/master-privacy-hotfix-sql.test.sh
# Fixture stubs only: modern PostgREST supplies request.jwt.claims, not just legacy sub GUC.
psql -X -v ON_ERROR_STOP=1 <<'SQL'
CREATE OR REPLACE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
 SELECT coalesce(nullif(current_setting('request.jwt.claim.sub',true),''), nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'sub')::uuid
$$;
CREATE ROLE uc_http_fixture LOGIN NOINHERIT PASSWORD 'fixture-only-postgrest';
GRANT anon, authenticated TO uc_http_fixture;
-- Synthetic fixture only; real invite enrollment is not tested here.
ALTER TABLE auth.users DISABLE TRIGGER USER;
INSERT INTO auth.users(id,email,email_confirmed_at,raw_app_meta_data) VALUES
 ('00000000-0000-0000-0000-000000000005','other-member@example.invalid',now(),'{}'),
 ('00000000-0000-0000-0000-000000000006','outside-fixture@example.invalid',now(),'{}');
ALTER TABLE auth.users ENABLE TRIGGER USER;
INSERT INTO uc_social.members(id,name,role,player_id) VALUES
 ('00000000-0000-0000-0000-000000000005','Fixture Other Member','Member',5);
SQL
export UC_HTTP_SECRET='fixture-only-HS256-testing-no-production-secret-2026'
container="uc-privacy-http-${GITHUB_RUN_ID:-local}-$$"
cleanup(){ docker logs "$container" 2>&1 || true; docker rm -f "$container" >/dev/null 2>&1 || true; }
trap cleanup EXIT
docker run -d --name "$container" --network host \
 -e PGRST_DB_URI='postgres://uc_http_fixture:fixture-only-postgrest@127.0.0.1:5432/uc_review_fixture' \
 -e PGRST_DB_SCHEMAS=public -e PGRST_DB_ANON_ROLE=anon -e PGRST_SERVER_HOST=127.0.0.1 -e PGRST_SERVER_PORT=33000 \
 -e PGRST_JWT_SECRET="$UC_HTTP_SECRET" -e PGRST_JWT_AUD=authenticated \
 postgrest/postgrest:v12.2.3
docker image inspect postgrest/postgrest:v12.2.3 --format '{{.Id}}'
python3 -B - <<'PY'
import base64, hashlib, hmac, json, os, re, subprocess, time
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError
from email.utils import parsedate_to_datetime
from datetime import datetime, timezone

URL='http://127.0.0.1:33000'; SECRET=os.environ['UC_HTTP_SECRET'].encode()
OWNER='00000000-0000-0000-0000-000000000002'
PRIVATE={1,14,30,31,34}; ALL=set(range(37)); count=0

def ident(n): return f'00000000-0000-0000-0000-{n:012d}'
def jwt(n=None,role='authenticated',expiry=None,secret=SECRET,**extra):
 def b64(data): return base64.urlsafe_b64encode(data).rstrip(b'=')
 claims={'role':role,'aud':'authenticated','exp':int(time.time())+600 if expiry is None else expiry,**extra}
 if n is not None: claims['sub']=ident(n)
 signing=b'.'.join(b64(json.dumps(v,separators=(',',':')).encode()) for v in ({'alg':'HS256','typ':'JWT'},claims))
 return (signing+b'.'+b64(hmac.new(secret,signing,hashlib.sha256).digest())).decode()

def http(path,body,token=None,headers=None,method='POST'):
 h={'Content-Type':'application/json','Accept':'application/json',**(headers or {})}
 if token is not None: h['Authorization']='Bearer '+token
 req=Request(URL+path,data=None if body is None else json.dumps(body).encode(),headers=h,method=method)
 try:
  with urlopen(req,timeout=10) as r: return r.status,r.headers,json.loads(r.read() or b'null')
 except HTTPError as e:
  raw=e.read(); return e.code,e.headers,json.loads(raw or b'null')

def rpc(op,p=None,token=None,deny=False,headers=None):
 global count
 status,h,result=http('/rpc/uc_social_api',{'op':op,'p':p or {}},token,headers)
 count+=1
 if deny:
  assert 400<=status<500,(op,status,result)
 else:
  assert status==200,(op,status,result)
  # This is direct localhost PostgREST, not proof of the hosted proxy.
  cc=h.get('Cache-Control','').lower()
  assert 'public' not in cc and not re.search(r'(?:s-maxage|max-age)\s*=\s*[1-9]',cc),(op,cc)
  expires=h.get('Expires')
  assert expires in (None,'0') or parsedate_to_datetime(expires)<=datetime.now(timezone.utc),(op,expires)
 return result

def psql(sql):
 return subprocess.run(['psql','-X','-v','ON_ERROR_STOP=1','-Atq'],input=sql,text=True,stdout=subprocess.PIPE,check=True).stdout.strip()

def hashes():
 return psql('''SELECT jsonb_build_array(
 (SELECT md5(string_agg(to_jsonb(m)::text,'|' ORDER BY id)) FROM uc_social.members m),
 (SELECT md5(string_agg(to_jsonb(q)::text,'|' ORDER BY user_id)) FROM public.quest_saves q),
 (SELECT md5(string_agg(to_jsonb(c)::text,'|' ORDER BY id)) FROM uc_social.claims c),
 (SELECT md5(string_agg(to_jsonb(a)::text,'|' ORDER BY member,title)) FROM uc_social.awards a),
 (SELECT md5(string_agg(to_jsonb(a)::text,'|' ORDER BY domain)) FROM public.achievement_core a),
 (SELECT md5(string_agg(to_jsonb(p)::text,'|' ORDER BY id)) FROM uc_social.posts p),
 (SELECT md5(pg_get_functiondef('uc_social.dispatch(text,jsonb)'::regprocedure))) );''')

def check_profile(p,expected):
 progress=p['progress']; records=progress['records']
 assert len(records)==len(expected) and {r['metric'] for r in records}==expected,(len(records),expected)
 assert all(r['value']==r['metric']+100 and r['date']=='2026-12-26' for r in records)
 assert progress['daily']['2026-12-26']==[1,1]
 assert progress['entries']['physical/p-run5']['value']==1
 assert progress['presentation']['slots']==['physical/p-run5'] and progress['presentation']['title']=='Ultimate Completionist'
 assert any(r['item']=='p-run5' for r in p['verified']) and any(r['body']=='Fixture public accomplishment' for r in p['posts'])
 body=json.dumps(p); assert 'private-proof' not in body and 'private study task' not in body

def both(token,expected):
 check_profile(rpc('profile',{'player_id':'2'},token),expected)
 check_profile(rpc('profile',{'id':OWNER},token),expected)

for i in range(60):
 try:
  status,_,_=http('/rpc/uc_social_api',{'op':'profile','p':{'player_id':'2'}})
  if status==200: break
 except (URLError,TimeoutError): pass
 time.sleep(1)
else: raise RuntimeError('PostgREST did not become ready')
owner,other,founder,admin,verifier,outside=map(jwt,(2,5,1,4,3,6))
both(None,ALL)
before=hashes(); original=psql("SELECT pg_get_functiondef('uc_social.visible_progress(uuid,jsonb)'::regprocedure);")
fix=Path('review/public-record-privacy-hotfix.sql').read_text(); assert fix.rstrip().endswith('ROLLBACK;')
try:
 psql(fix[:fix.rfind('ROLLBACK;')]+'COMMIT;')
 assert hashes()==before,'Candidate unexpectedly changed data or dispatcher'
 for token in [owner,None,other,founder,admin,verifier,outside,jwt(),jwt(5,user_metadata={'role':'Founder'}),owner,None,other]:
  both(token,ALL if token==owner else ALL-PRIVATE)
 check_profile(rpc('self',token=owner)['profile'],ALL)
 rpc('self',token=outside,deny=True); rpc('self',deny=True)
 rpc('manage',token=other,deny=True); rpc('manage',token=jwt(5,user_metadata={'role':'Founder'}),deny=True)
 assert rpc('manage',token=admin)['members']
 assert rpc('manage',token=founder)['members']
 rpc('claims',token=founder); rpc('claims',deny=True);rpc('claims',token=other,deny=True)
 for bad in [jwt(2,secret=b'wrong-fixture-signature-0123456789'),jwt(2,expiry=int(time.time())-120),'malformed.jwt',jwt(2,role='postgres')]:
  rpc('profile',{'id':OWNER},bad,deny=True)
 rpc('profile',{'id':'not-a-uuid'},owner,deny=True)
 for token in [None,other,owner,founder]:
  for headers in [{},{'Content-Profile':'uc_social'}]:
   code,_,_=http('/rpc/visible_progress',{'member_id':OWNER,'presentation':{}},token,headers)
   count+=1; assert 400<=code<500,code
 psql("UPDATE uc_social.members SET role='Member' WHERE id='00000000-0000-0000-0000-000000000004';")
 try: rpc('manage',token=admin,deny=True); both(admin,ALL-PRIVATE)
 finally: psql("UPDATE uc_social.members SET role='Admin' WHERE id='00000000-0000-0000-0000-000000000004';")
 assert hashes()==before,'Read-only API tests or revocation restoration changed fixture data'
finally:
 # Fixture rollback check only: never restore vulnerable production output.
 psql(original+';')
 assert psql("SELECT pg_get_functiondef('uc_social.visible_progress(uuid,jsonb)'::regprocedure);")==original
 assert hashes()==before
both(None,ALL)
print(f'PASS: {count} actual HTTP assertions, synthetic JWT identity/role, redaction/owner, unchanged public fields, baseline→patch→restore, denial paths and no positive public freshness headers. No hosted Supabase or production data used.')
PY
