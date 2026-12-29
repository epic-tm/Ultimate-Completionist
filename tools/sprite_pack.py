#!/usr/bin/env python3
"""Review-only native sprite pack tooling. Requires Pillow; no network or data writes.

Owner approval is a human review gate, never inferred from an AI score. Audit and
blind reviews are non-mutating; build writes the static allowlist and cache tags.
"""
from pathlib import Path
from collections import Counter
import argparse,hashlib,json,random,re,statistics,sys,zipfile
from PIL import Image,ImageDraw,ImageFont

ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/'assets/achievement-icons'
MANIFEST=ASSETS/'manifest.json'
BASE_CATALOGUE=ROOT/'catalogue-v2.json'
SAFE=re.compile(r'^[a-z0-9][a-z0-9-]*$')
HEX=re.compile(r'^[0-9a-f]{64}$')
SEMANTIC=('requirement','verification','kind','hidden','counts')
def sha(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def load(path):return json.loads(Path(path).read_text(encoding='utf-8'))
def save(path,data):Path(path).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
def sem(node):return {k:node.get(k) for k in SEMANTIC}
def pixel_info(path):
    im=Image.open(path)
    if im.format!='PNG' or im.mode!='RGBA' or im.size!=(16,16):raise ValueError('must be native PNG RGBA 16×16')
    pixels=list(im.get_flattened_data() if hasattr(im,'get_flattened_data') else im.getdata());alpha={p[3] for p in pixels}
    if alpha!={0,255}:raise ValueError('requires both clear and opaque pixels; no fractional alpha')
    # Pixel identity ignores invisible RGB bytes, so duplicate art cannot be
    # disguised by metadata or transparency payloads.
    rgba=bytes(channel for p in pixels for channel in (p if p[3] else (0,0,0,0)))
    opaque=[p for p in pixels if p[3]]
    colors=Counter(p[:3] for p in opaque)
    return {'pixel_sha256':hashlib.sha256(rgba).hexdigest(),'visible_pixels':len(opaque),'colors':len(colors),'top3_percent':round(sum(v for _,v in colors.most_common(3))*100/len(opaque),1),'bbox':list(im.getbbox())}
def inspect_file(entry,file,errors,warnings,key,seen_pixels):
    if not HEX.fullmatch(str(entry.get('sha256',''))):errors.append(f'{key}: missing exact SHA256');return None
    if (not file.is_file() or file.is_symlink() or file.parent.is_symlink() or ASSETS.is_symlink() or not file.resolve().is_relative_to(ASSETS.resolve())):
        errors.append(f'{key}: absent, symlinked or out-of-allowlist native asset');return None
    try:
        if sha(file)!=entry['sha256']:errors.append(f'{key}: native asset bytes differ from approved hash')
        info=pixel_info(file)
        if info['pixel_sha256'] in seen_pixels:
            errors.append(f'{key}: duplicate visible native pixels of {seen_pixels[info["pixel_sha256"]]}')
        seen_pixels[info['pixel_sha256']]=key
        # Diagnostic only, never a style score. A meaningful sparse item may
        # be smaller or have a broader palette than its reference.
        if info['visible_pixels']<30 or info['visible_pixels']>200:warnings.append(f'{key}: unusual occupied area, inspect silhouette')
        if info['colors']>20:warnings.append(f'{key}: >20 colours, inspect unnecessary transitions')
        return info
    except Exception as e:errors.append(f'{key}: {e}');return None
def audit(catalogue=BASE_CATALOGUE,require_complete=False):
    c=load(catalogue);m=load(MANIFEST)
    rows=c.get('achievements',[]);by={n['id']:n for n in rows};domains={d['id']:d for d in c.get('domains',[])}
    errors=[];blocked=[];warnings=[];title_changes=[];valid={};seen=set();seen_pixels={};review=[]
    if len(by)!=len(rows):errors.append('catalogue has duplicate stable IDs')
    if m.get('schema')!=1:errors.append('unsupported sprite manifest schema')
    locked=load(ASSETS/'approved-calibration.json')['entries']
    for id,expected in locked.items():
        match=[e for e in m.get('entries',[]) if e.get('id')==id]
        if len(match)!=1 or match[0].get('sha256')!=expected:errors.append(f'{id}: owner-approved calibration bytes changed; explicit review required')
    for entry in m.get('entries',[]):
        id=entry.get('id');key=str(id)
        if not isinstance(id,str) or not SAFE.fullmatch(id):errors.append(f'{key}: unsafe achievement ID');continue
        if id in seen:errors.append(f'{id}: duplicate manifest ID');continue
        seen.add(id)
        if entry.get('file')!='items/'+id+'.png':errors.append(f'{id}: file must be exact per-ID items/<id>.png');continue
        if not str(entry.get('approval','')).startswith('approved-'):errors.append(f'{id}: art approval record missing')
        if not entry.get('subject') or not entry.get('provenance'):errors.append(f'{id}: subject/provenance missing')
        info=inspect_file(entry,ASSETS/entry['file'],errors,warnings,id,seen_pixels)
        node=by.get(id)
        if not node:blocked.append({'id':id,'reason':'removed-from-active-catalogue'});continue
        changed=[k for k in SEMANTIC if entry.get('semantic',{}).get(k)!=node.get(k)]
        if entry.get('domain')!=node.get('domain'):changed.insert(0,'domain')
        if changed:
            blocked.append({'id':id,'reason':'semantic-review-needed','changed':changed});continue
        if entry.get('title')!=node.get('title'):title_changes.append({'id':id,'old':entry.get('title'),'new':node.get('title')})
        if info:
            valid[id]=entry;review.append({'id':id,**info})
    root_entries={};root_files=set();root_seen_pixels={}
    domain_ledger=ASSETS/'approved-domain-calibration.json'
    if domain_ledger.is_file():
        for id,expected in load(domain_ledger)['entries'].items():
            match=[e for e in m.get('roots',[]) if e.get('spriteId')==id]
            if len(match)!=1 or match[0].get('sha256')!=expected:errors.append(f'{id}: owner-approved domain bytes changed; explicit review required')
    for entry in m.get('roots',[]):
        domain=entry.get('domain');skill=entry.get('skill');sprite=entry.get('spriteId')
        key=json.dumps([domain,skill],ensure_ascii=False,separators=(',',':'))
        if key in root_entries:errors.append(f'root {key}: duplicate scope');continue
        if not isinstance(sprite,str) or not SAFE.fullmatch(sprite) or not sprite.startswith('root-') or entry.get('file')!='roots/'+sprite+'.png':
            errors.append(f'root {key}: unsafe root sprite/path');continue
        if sprite in root_files or sprite in seen:errors.append(f'root {key}: duplicate sprite key');continue
        root_files.add(sprite)
        if not str(entry.get('approval','')).startswith('approved-') or not entry.get('subject') or not entry.get('provenance'):errors.append(f'root {key}: approval/subject/provenance missing')
        if domain=='overview':
            if skill is not None:errors.append(f'root {key}: overview has no skill roots');continue
        elif domain not in domains or domain=='convergence':blocked.append({'id':key,'reason':'root-scope-not-current-navigation'});continue
        elif skill is not None and skill not in {s['name'] for s in domains[domain].get('skills',[])}:
            blocked.append({'id':key,'reason':'root-scope-removed'});continue
        if inspect_file(entry,ASSETS/entry['file'],errors,warnings,key,root_seen_pixels):root_entries[key]=entry
    listed={e.get('file') for e in m.get('entries',[])+m.get('roots',[])}
    for directory in ('items','roots'):
        for p in (ASSETS/directory).glob('*.png'):
            if directory+'/'+p.name not in listed:errors.append(f'unmanifested sprite {directory}/{p.name}')
    missing=sorted(set(by)-set(valid))
    # Root coverage is reported separately from achievement completion.
    # Overview navigation, each ordinary domain and each ordinary skill have
    # their own future root art slots. Convergence is not a separate tab.
    ordinary=[d for d in domains.values() if d['id']!='convergence']
    root_scopes=[['overview',None]]+[[d['id'],None] for d in ordinary]+[[d['id'],s['name']] for d in ordinary for s in d.get('skills',[])]
    missing_roots=[x for x in root_scopes if json.dumps(x,ensure_ascii=False,separators=(',',':')) not in root_entries]
    if require_complete and missing:errors.append(f'complete achievement pack requested but {len(missing)} IDs not mapped')
    # Navigation roots are optional separate design review, not part of the
    # counted catalogue; caller can require them separately at that stage.
    return {'catalogue_sha256':sha(Path(catalogue)),'active_ids':len(by),'counted_ids':sum(n.get('counts') is True for n in rows),
            'derived_or_uncounted':sum(n.get('counts') is not True for n in rows),'approved_mapped':len(valid),'missing_active':missing,
            'complete_achievement_pack':not missing and not errors and not blocked,'root_coverage':len(root_entries),'root_scope_count':len(root_scopes),'missing_root_scopes':missing_roots,
            'semantic_blockers':blocked,'title_only_changes':title_changes,'errors':errors,'warnings':warnings,'native_metrics':review},valid,root_entries

def build():
    report,entries,roots=audit()
    if report['errors'] or report['semantic_blockers']:raise SystemExit('Refusing to build; run audit for asset/semantic blockers')
    version=sha(MANIFEST)[:16]
    data={'version':version,'entries':{},'roots':{}}
    for id,n in sorted(entries.items()):
        data['entries'][id]={'id':id,'spriteKey':id,'domain':n['domain'],'semantic':n['semantic'],'src':'assets/achievement-icons/'+n['file'],'sha256':n['sha256']}
    for key,n in sorted(roots.items()):
        data['roots'][key]={'spriteKey':n['spriteId'],'domain':n['domain'],'skill':n.get('skill'),'src':'assets/achievement-icons/'+n['file'],'sha256':n['sha256']}
    script='/* Generated by tools/sprite_pack.py build; source is reviewed manifest.json. */\nwindow.ucAchievementSpritePack='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n'
    # Classic external script data is generated from JSON, never untrusted inline HTML.
    (ROOT/'achievement-sprite-pack.js').write_text(script,encoding='utf-8')
    for file in ('index.html','achievements-v2.html'):
        p=ROOT/file;s=p.read_text(encoding='utf-8');pattern=r'achievement-sprite-pack\.js\?v=[a-z0-9]+'
        s,num=re.subn(pattern,'achievement-sprite-pack.js?v='+version,s)
        if num!=1:raise SystemExit(f'{file}: expected one static pack script')
        p.write_text(s,encoding='utf-8')
    print(f'Generated {len(entries)} ID bindings and {len(roots)} navigation roots; cache {version}; not a complete pack' if report['missing_active'] else f'Generated complete {len(entries)} ID bindings; cache {version}')

def font(size,bold=False):
    try:return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if bold else '')+'.ttf',size)
    except OSError:return ImageFont.load_default(size=size)
def paste(canvas,icon,x,y,scale):
    icon=icon.convert('RGBA').resize((icon.width*scale,icon.height*scale),Image.Resampling.NEAREST);canvas.paste(icon,(x,y),icon)
def frame(icon,earned=False,challenge=False):
    p=ROOT/'ui-frames'/(('challenge' if challenge else 'standard')+('-earned.png' if earned else '.png'))
    out=Image.open(p).convert('RGBA');assert out.size==(52,52)
    out.alpha_composite(icon.convert('RGBA').resize((32,32),Image.Resampling.NEAREST),(10,10));return out
def review_records(catalogue=BASE_CATALOGUE,source=None,metadata=None):
    """Use scratch candidates BEFORE approval without inserting into live manifest."""
    report,entries,_=audit(catalogue)
    if report['errors'] or report['semantic_blockers']:raise SystemExit('Resolve audit blockers first')
    by={n['id']:n for n in load(catalogue)['achievements']}
    if source is None and metadata is None:
        return [{**r,'reviewPath':str(ASSETS/r['file'])} for r in entries.values()],by
    if source is None or metadata is None:raise SystemExit('Candidate review requires both --source and --metadata')
    if source.resolve().is_relative_to(ROOT.resolve()) or metadata.resolve().is_relative_to(ROOT.resolve()):
        raise SystemExit('Unapproved candidates and metadata must stay in separate private scratch')
    m=load(metadata)
    if m.get('catalogue_sha256')!=sha(Path(catalogue)):raise SystemExit('Candidate metadata not bound to exact catalogue snapshot')
    rows=[];ids=set();visible={pixel_info(ASSETS/e['file'])['pixel_sha256']:e['id'] for e in entries.values()}
    for r in m.get('sprites',[]):
        id=r.get('id');n=by.get(id)
        if not isinstance(id,str) or not SAFE.fullmatch(id) or n is None or id in ids or id in entries:
            raise SystemExit(f'{id}: invalid, duplicated or already reviewed ID')
        if r.get('domain')!=n['domain'] or r.get('semantic')!=sem(n):raise SystemExit(f'{id}: catalogue semantics mismatch')
        if not r.get('subject') or not r.get('material_cues') or not r.get('provenance'):
            raise SystemExit(f'{id}: motif, material cues and provenance required')
        path=source/(id+'.png')
        if not path.is_file() or path.is_symlink() or sha(path)!=r.get('sha256'):raise SystemExit(f'{id}: candidate hash mismatch')
        info=pixel_info(path)
        if info['pixel_sha256'] in visible:raise SystemExit(f'{id}: exact duplicate pixels of {visible[info["pixel_sha256"]]}')
        visible[info['pixel_sha256']]=id;ids.add(id)
        rows.append({**r,'title':n['title'],'reviewPath':str(path),'approval':'unapproved-candidate'})
    if not rows:raise SystemExit('Candidate batch empty')
    return rows,by
def contact(out,batch,catalogue=BASE_CATALOGUE,source=None,metadata=None):
    records,by=review_records(catalogue,source,metadata)
    out.mkdir(parents=True,exist_ok=True)
    batch=max(1,min(30,batch));files=[]
    for start in range(0,len(records),batch):
        subset=records[start:start+batch];h=100+100*len(subset)
        canvas=Image.new('RGB',(1010,h),'#191b1d');d=ImageDraw.Draw(canvas)
        d.text((24,16),f'Native achievement art • {"candidate" if source else "approved"} files {start+1}–{start+len(subset)} of {len(records)}',font=font(22,True),fill='#ecd394')
        d.text((24,50),'Literal 16px / exact locked and earned 52px frames / 4× native detail; not a full-pack claim',font=font(15),fill='#c0cbc7')
        for j,r in enumerate(subset):
            y=84+j*100;d.rectangle((20,y,990,y+90),fill='#252729' if j%2==0 else '#1f2122')
            # Hidden art review labels stay private; don't expose condition text.
            d.text((32,y+13),r['id'] if r['semantic']['hidden'] else r['title'],font=font(17,True),fill='white')
            d.text((32,y+42),r['id']+' • '+r['domain'],font=font(13),fill='#bbc5c1')
            im=Image.open(r['reviewPath']);node=by[r['id']];challenge=node['tier']=='L' or node['kind'] in ('convergence','final')
            paste(canvas,im,435,y+36,1);paste(canvas,frame(im,challenge=challenge),500,y+19,1);paste(canvas,frame(im,True,challenge=challenge),575,y+19,1);paste(canvas,im,677,y+13,4)
        file=out/('contact-%03d.png'%(start//batch+1));canvas.save(file);files.append(str(file))
    print('\n'.join(files))
def blind(out,seed,batch,controls,catalogue=BASE_CATALOGUE,source=None,metadata=None):
    items,_=review_records(catalogue,source,metadata)
    # Private output only. Never copy genuine controls to the repository.
    if out.resolve().is_relative_to(ROOT.resolve()):raise SystemExit('Blind review sheets/mapping belong in private scratch outside repo')
    out.mkdir(parents=True,exist_ok=True);records=[]
    for r in items:records.append({'key':r['id'],'subject':r['subject'],'source':'candidate','file':r['reviewPath']})
    for path in controls:
        with Image.open(path) as im:
            if im.format!='PNG' or im.size!=(16,16):raise ValueError(f'{path}: genuine reference must be native 16×16 PNG')
        records.append({'key':path.stem,'subject':'genuine reference control','source':'control','file':str(path)})
    rng=random.Random(seed);rng.shuffle(records);batch=max(1,min(40,batch));mapping=[]
    for start in range(0,len(records),batch):
        subset=records[start:start+batch];n=(len(subset)+5)//6
        true=Image.new('RGB',(6*105,86*n+65),'#252729');detail=Image.new('RGB',(6*128,135*n+65),'#252729')
        a=ImageDraw.Draw(true);b=ImageDraw.Draw(detail)
        a.text((16,12),'First: identify item at actual frame size',font=font(18,True),fill='white')
        b.text((16,12),'Second: enlarged clarification and visual style',font=font(18,True),fill='white')
        for j,r in enumerate(subset):
            label=f'B{start+j+1:03d}';mapping.append({'label':label,**r});im=Image.open(r['file'])
            x=(j%6)*105;y=50+(j//6)*86;a.text((x+50,y),label,anchor='mm',font=font(13,True),fill='white');paste(true,frame(im),x+27,y+13,1)
            x=(j%6)*128;y=50+(j//6)*135;b.text((x+64,y),label,anchor='mm',font=font(13,True),fill='white');paste(detail,im,x+16,y+13,6)
        k=start//batch+1;true.save(out/f'blind-{k:02d}-1-real-frame.png');detail.save(out/f'blind-{k:02d}-2-enlarged.png')
    # Mapping stays separate. Only give reviewers the unlabeled sheets in order.
    save(out/'private-mapping.json',mapping)
    save(out/'review-form.json',[{'label':r['label'],'frame_guess':'','frame_confidence_1_to_5':None,'enlarged_clarification':'','subjective_style_fit_1_to_5':None} for r in mapping])
    print(f'{len(mapping)} shuffled items; reveal actual frame sheet first, then enlargement; private mapping kept separate.')
def stage(source,approval):
    """Import a future, explicitly owner-reviewed batch; no overwrite of a reviewed ID."""
    c=load(BASE_CATALOGUE);m=load(MANIFEST);a=load(approval);by={n['id']:n for n in c['achievements']}
    if a.get('catalogue_sha256')!=sha(BASE_CATALOGUE) or a.get('approval_status')!='owner-approved' or not a.get('approval_record'):
        raise SystemExit('Batch requires explicit owner approval record against exact current catalogue bytes')
    existing={x['id'] for x in m['entries']};pending=[]
    for x in a.get('sprites',[]):
        id=x.get('id')
        if not isinstance(id,str) or not SAFE.fullmatch(id) or id not in by or id in existing:raise SystemExit(f'{id}: invalid or already approved; reviewed IDs cannot be silently overwritten')
        existing.add(id);n=by[id]
        if x.get('domain')!=n['domain'] or x.get('semantic')!=sem(n):raise SystemExit(f'{id}: semantic review mismatch')
        path=source/(id+'.png')
        if path.is_symlink() or not path.is_file() or sha(path)!=x.get('sha256'):raise SystemExit(f'{id}: candidate hash or source mismatch')
        info=pixel_info(path)
        if not x.get('subject') or not x.get('material_cues') or not x.get('provenance'):raise SystemExit(f'{id}: subject/material cues/provenance required')
        pending.append((path,{'id':id,'domain':n['domain'],'title':n['title'],'semantic':sem(n),'file':'items/'+id+'.png','sha256':x['sha256'],'subject':x['subject'],'material_cues':x['material_cues'],'provenance':x['provenance'],'approval':'approved-batch','approval_record':a['approval_record']}))
    if not pending:raise SystemExit('No reviewed sprites in batch')
    duplicate={pixel_info(ASSETS/e['file'])['pixel_sha256'] for e in m['entries']}
    for path,entry in pending:
        h=pixel_info(path)['pixel_sha256']
        if h in duplicate:raise SystemExit(f'{entry["id"]}: duplicate visible pixels')
        duplicate.add(h)
    # Validate the complete batch before any copy. This is local review checkout
    # action only; the metadata is not a substitute for human authorization.
    for path,entry in pending:(ASSETS/entry['file']).write_bytes(path.read_bytes());m['entries'].append(entry)
    m['entries'].sort(key=lambda n:n['id']);save(MANIFEST,m)
    print(f'Staged {len(pending)} newly approved sprites only. Run audit and build; no live deployment.')
def package(out):
    report,entries,roots=audit()
    if report['errors'] or report['semantic_blockers']:raise SystemExit('Resolve audit blockers first')
    with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:
        z.write(MANIFEST,'manifest.json');z.write(ASSETS/'approved-calibration.json','approved-calibration.json')
        if (ASSETS/'approved-domain-calibration.json').is_file():z.write(ASSETS/'approved-domain-calibration.json','approved-domain-calibration.json')
        for n in list(entries.values())+list(roots.values()):z.write(ASSETS/n['file'],n['file'])
        guide=ROOT/'docs/design/SPRITE-STYLE-GUIDE.md'
        if guide.is_file():z.write(guide,'SPRITE-STYLE-GUIDE.md')
    with zipfile.ZipFile(out) as z:
        if z.testzip():raise SystemExit('Corrupt output ZIP')
    print(f'{len(entries)} original achievement PNGs, {len(roots)} navigation roots; no genuine controls. {"Complete" if report["complete_achievement_pack"] else "Partial review"} artwork pack.')
def main():
    parser=argparse.ArgumentParser(description=__doc__);sub=parser.add_subparsers(dest='cmd',required=True)
    p=sub.add_parser('audit');p.add_argument('--catalogue',type=Path,default=BASE_CATALOGUE);p.add_argument('--require-complete',action='store_true');p.add_argument('--report',type=Path)
    sub.add_parser('build')
    p=sub.add_parser('contact');p.add_argument('--out',type=Path,required=True);p.add_argument('--batch',type=int,default=20);p.add_argument('--catalogue',type=Path,default=BASE_CATALOGUE);p.add_argument('--source',type=Path);p.add_argument('--metadata',type=Path)
    p=sub.add_parser('blind');p.add_argument('--out',type=Path,required=True);p.add_argument('--seed',type=int,default=20261229);p.add_argument('--batch',type=int,default=24);p.add_argument('--controls',type=Path,nargs='*',default=[]);p.add_argument('--catalogue',type=Path,default=BASE_CATALOGUE);p.add_argument('--source',type=Path);p.add_argument('--metadata',type=Path)
    p=sub.add_parser('stage-approved');p.add_argument('--source',type=Path,required=True);p.add_argument('--approval',type=Path,required=True)
    p=sub.add_parser('package');p.add_argument('--out',type=Path,required=True)
    a=parser.parse_args()
    if a.cmd=='audit':
        report,_,_=audit(a.catalogue,a.require_complete)
        if a.report:save(a.report,report)
        print(json.dumps({k:v for k,v in report.items() if k not in ('missing_active','missing_root_scopes','native_metrics')},ensure_ascii=False,indent=2));sys.exit(1 if report['errors'] or report['semantic_blockers'] else 0)
    if a.cmd=='build':build()
    elif a.cmd=='contact':contact(a.out,a.batch,a.catalogue,a.source,a.metadata)
    elif a.cmd=='blind':blind(a.out,a.seed,a.batch,a.controls,a.catalogue,a.source,a.metadata)
    elif a.cmd=='stage-approved':stage(a.source,a.approval)
    elif a.cmd=='package':package(a.out)
if __name__=='__main__':main()
