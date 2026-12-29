#!/usr/bin/env python3
"""Refresh only the sandbox full-art DRAFT review and owner-safe contact gallery.

Input is a frozen/snapshot unapproved draft directory from the art workflow.
No changes to released/approved17 art, catalogue, normal index/profile or progress.
"""
import argparse,hashlib,html,json,re,shutil,tempfile,os
from pathlib import Path
from html.parser import HTMLParser
from PIL import Image
from io import BytesIO
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'review/full-sprite-remaster'
APPROVED=ROOT/'assets/achievement-icons'
SEMANTIC=('requirement','verification','kind','hidden','counts')
def require(test,reason):
 if not test:raise ValueError(reason)
def sha(b):return hashlib.sha256(b).hexdigest()
def load(path):return json.loads(path.read_text(encoding='utf-8'))
def write(path,text):path.write_text(text,encoding='utf-8')
def js(value):return json.dumps(value,ensure_ascii=False,separators=(',',':'))
class Srcdoc(HTMLParser):
 def __init__(self):super().__init__();self.value=None
 def handle_starttag(self,tag,attrs):
  if tag=='iframe':
   require(self.value is None,'One iframe only');self.value=dict(attrs).get('srcdoc')
def native(data,id,seen):
 with Image.open(BytesIO(data)) as im:
  require(im.format=='PNG' and im.mode=='RGBA' and im.size==(16,16),id+': expected 16×16 RGBA PNG')
  px=list(im.get_flattened_data() if hasattr(im,'get_flattened_data') else im.getdata())
  require({p[3] for p in px}=={0,255},id+': binary transparency')
  require(im.n_frames==1,id+': animated sprite rejected')
  key=sha(bytes(v for p in px for v in (p if p[3] else (0,0,0,0))))
  require(key not in seen,id+': duplicate visible pixels of '+seen.get(key,''))
  seen[key]=id
def read_safe(path):
 require(path.is_file() and not path.is_symlink(),'Missing/symlinked source: '+str(path))
 return path.read_bytes()
def main():
 ap=argparse.ArgumentParser();ap.add_argument('--source',type=Path,required=True,help='Local unapproved 531-item folder with metadata.json');ap.add_argument('--snapshot-label',required=True,help='Explicit draft snapshot label (not art approval)');ap.add_argument('--validate-only',action='store_true',help='Validate frozen source without writing review files');a=ap.parse_args()
 require(0<len(a.snapshot_label)<=120,'Snapshot label must be brief')
 source=a.source.resolve();require(source.is_dir(),'Source folder unavailable')
 b=load(ROOT/'catalogue-v2.json');p=load(ROOT/'docs/review/catalogue-balance.json')
 nodes={n['id']:n for n in b['achievements']+p['additions']};require(len(nodes)==541 and sum(n['counts'] for n in nodes.values())==540,'Expected 541 definition snapshot')
 manifest=load(APPROVED/'manifest.json');approved={r['id']:r for r in manifest['entries']};roots={r['domain']:r for r in manifest['roots']}
 ledger=load(APPROVED/'approved-calibration.json')['entries'];rootledger=load(APPROVED/'approved-domain-calibration.json')['entries']
 require(len(approved)==10 and set(approved)==set(ledger),'Approved item count/ledger mismatch')
 require(len(roots)==7 and set(rootledger)=={r['spriteId'] for r in roots.values()},'Approved root count/ledger mismatch')
 require('x-final' not in approved and 'overview' not in roots and all(r['skill'] is None for r in roots.values()),'Overview/final/skill root not approved')
 draft_ids=set(nodes)-set(approved)
 files={f.stem:f for f in source.glob('*.png')}
 require(set(files)==draft_ids,'Draft PNG coverage mismatch: missing '+str(sorted(draft_ids-set(files)))+' extra '+str(sorted(set(files)-draft_ids)))
 raw_meta=read_safe(source/'metadata.json');meta=json.loads(raw_meta)
 require('unapproved' in meta.get('status','').lower(),'Input metadata must explicitly label unapproved art')
 records=meta.get('sprites',[]);md={r['id']:r for r in records};require(len(records)==len(md)==len(draft_ids) and set(md)==draft_ids,'Metadata ID coverage mismatch')
 seen={};draft={};payload={};gallery=[]
 for id,n in nodes.items():
  require(re.fullmatch(r'[a-z0-9][a-z0-9-]*',id),'Unsafe catalogue ID')
  r=approved.get(id) or md[id];semantic={k:n.get(k) for k in SEMANTIC}
  require(r['domain']==n['domain'] and r['semantic']==semantic,id+': substantive artwork binding changed')
  if id in approved:
   data=read_safe(APPROVED/r['file']);require(sha(data)==r['sha256']==ledger[id],id+': approved hash changed')
   path='assets/achievement-icons/'+r['file'];status='approved'
  else:
   data=read_safe(files[id]);require(sha(data)==r['sha256'],id+': draft bytes changed during snapshot; refresh after art agent freeze')
   require(bool(r.get('subject') and r.get('material_cues') and r.get('provenance')),id+': draft provenance absent')
   path='review/full-sprite-remaster/draft-assets/items/'+id+'.png';status='draft'
   draft[id]={'id':id,'domain':n['domain'],'semantic':semantic,'sha256':r['sha256'],'src':path,'status':'draft-unapproved','subject':r['subject'],'material_cues':r['material_cues'],'provenance':r['provenance']}
   payload[id]=data
  native(data,id,seen)
  hidden=n['hidden'] is True
  # The public-safe contact gallery never renders hidden titles, ID, criteria or images.
  row={'title':'Hidden achievement' if hidden else n['title'],'domain':n['domain'],'skill':n['skill'],'tier':None if hidden else n['tier'],'status':status,'hidden':hidden,'counts':n['counts'],'kind':'hidden' if hidden else n['kind']}
  if not hidden:row.update(id=id,discipline=n['discipline'],src=path,sha256=r['sha256'])
  gallery.append(row)
 for domain,r in roots.items():
  data=read_safe(APPROVED/r['file']);require(sha(data)==r['sha256']==rootledger[r['spriteId']],domain+': approved root hash changed');native(data,r['spriteId'],seen)
 require(len(draft)==531 and len(gallery)==541 and len(seen)==548,'Unexpected distinct item+root coverage')
 # Recheck input metadata after reading all PNGs; refuse concurrent partial revisions.
 require(sha(read_safe(source/'metadata.json'))==sha(raw_meta),'Metadata changed during snapshot; retry after freeze')
 if a.validate_only:
  print('PASS validate-only 531 draft bytes, exact 10+7 approved, 548 distinct native sprites; no writes');return
 OUT.mkdir(parents=True,exist_ok=True)
 snapshot={'status':'draft-review-only-unapproved','snapshot':a.snapshot_label,'source_metadata_sha256':sha(raw_meta),'source_catalogue_sha256':meta.get('catalogue_sha256'),'released_catalogue_sha256':sha((ROOT/'catalogue-v2.json').read_bytes()),'proposal_sha256':sha((ROOT/'docs/review/catalogue-balance.json').read_bytes()),'approved_manifest_sha256':sha((APPROVED/'manifest.json').read_bytes()),'counts':{'definitions':541,'counted':540,'approved_items':10,'draft_items':531,'approved_primary_roots':7,'hidden':sum(n['hidden'] is True for n in nodes.values()),'overview_approved':False},'entries':draft}
 # No draft assets are copied into assets/achievement-icons, ever.
 tmp=Path(tempfile.mkdtemp(prefix='.draft-assets-',dir=OUT));old=OUT/'draft-assets';backup=OUT/'.draft-assets-previous'
 require(not backup.exists(),'Prior interrupted refresh: inspect backup before retry')
 try:
  (tmp/'items').mkdir()
  for id,data in payload.items():(tmp/'items'/f'{id}.png').write_bytes(data)
  write(tmp/'manifest.json',json.dumps(snapshot,ensure_ascii=False,indent=2)+'\n')
  write(tmp/'draft-pack.js','// GENERATED: unapproved draft art, sandbox only.\nwindow.ucFullArtDraft='+js(snapshot)+';\n')
  root_rows=[{'domain':d,'src':'assets/achievement-icons/'+r['file'],'sha256':r['sha256']} for d,r in roots.items()]
  write(tmp/'gallery-data.js','// GENERATED: hidden row names and artwork deliberately omitted.\nconst ucArtGallery='+js({'snapshot':a.snapshot_label,'rows':gallery,'roots':root_rows,'counts':snapshot['counts']})+';\n')
  if old.exists():old.rename(backup)
  tmp.rename(old)
  if backup.exists():shutil.rmtree(backup)
 except BaseException:
  if not old.exists() and backup.exists():backup.rename(old)
  if tmp.exists():shutil.rmtree(tmp)
  raise
 # Actual approved preview shell is the sole source of auth-free chrome.
 approved_html=(ROOT/'review/catalogue-balance/index.html').read_text()
 parser=Srcdoc();parser.feed(approved_html);shell=parser.value;require(bool(shell),'Approved preview shell missing')
 require('achievement-sprite-pack.js' in shell and 'achievement-sprites.js' in shell and 'achievement-progress.js' not in shell,'Approved17 preview integration missing')
 renderer='<script src="achievement-tree-v2.js?v=java-window1"></script>'
 require(shell.count(renderer)==1,'Actual renderer seam missing')
 shell=shell.replace(renderer,'<script src="review/full-sprite-remaster/draft-assets/draft-pack.js"></script><script src="review/full-sprite-remaster/draft-resolver.js"></script>'+renderer)
 prior='<script src="review/catalogue-balance/review-details.js"></script>'
 require(shell.count(prior)==1,'Review detail seam missing')
 shell=shell.replace(prior,prior+'<script src="review/full-sprite-remaster/draft-details.js"></script>')
 host=re.sub(r'srcdoc="[^"]*"',lambda _: 'srcdoc="'+html.escape(shell,quote=True)+'"',approved_html,count=1)
 host=host.replace('Catalogue balance review','Full-art draft review').replace('CATALOGUE REVIEW · 540 COUNTED','FULL-ART DRAFT · 540 COUNTED')
 host=host.replace('Read-only · 263 released / 277 proposed · 10 approved items / 7 domain icons · others provisional','Read-only · 531 UNAPPROVED DRAFT items / 10 approved · 7 approved domains · Overview pending')
 host=host.replace('<link rel="stylesheet" href="review-host.css">','<link rel="stylesheet" href="../catalogue-balance/review-host.css"><link rel="stylesheet" href="full-art-host.css">')
 host=host.replace('</header>','<a class="galleryLink" href="gallery.html">Art gallery</a></header>',1)
 host=host.replace('Read-only achievement catalogue proposal','Read-only full-art draft atlas')
 require('sandbox="allow-scripts"' in host and 'allow-same-origin' not in host and "connect-src 'none'" in host,'Sandbox security contract missing')
 write(OUT/'index.html',host)
 font=re.search(r'<style>@font-face.*?</style>',approved_html,re.S).group(0)
 template=(OUT/'gallery-template.html').read_text();require(template.count('<!--SHARED_FONT-->')==1,'Gallery font marker missing')
 write(OUT/'gallery.html',template.replace('<!--SHARED_FONT-->',font))
 print('PASS 541 definitions / 540 counted, 531 explicitly unapproved drafts, exact 10+7 separately approved, 548 distinct pixel hashes; metadata',snapshot['source_metadata_sha256'])
if __name__=='__main__':main()
