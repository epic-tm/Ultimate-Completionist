from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import json,hashlib,collections
root=Path(__file__).resolve().parents[1]
domain=['physical','mental','intellectual','creative','technical','practical','communication']
rows=json.loads((root/'catalogue-v2.json').read_text())['achievements']+json.loads((root/'docs/definitive/master-candidate-baseline.json').read_text())['additions']+sum([json.loads((root/'docs/definitive'/f'{d}.json').read_text())['additions'] for d in domain],[])
files={p.stem:p for p in (root/'assets/definitive/sprites').glob('*.png')}
assert set(files)=={r['id'] for r in rows}
hashes={}
for id,p in files.items():
 im=Image.open(p);assert im.mode=='RGBA' and im.size==(16,16),id
 assert set(im.getchannel('A').getdata())=={0,255},id
 assert any(a==255 and max(r,g,b)<=50 for r,g,b,a in im.getdata()),id
 assert len(set(im.getdata()))<=40,id
 h=hashlib.sha256(im.tobytes()).hexdigest();assert h not in hashes,(id,hashes.get(h));hashes[h]=id
assert len(hashes)==537
assert hashlib.sha256((root/'assets/definitive/epic-stone.jpg').read_bytes()).hexdigest()=='66ba9284384aaa0a88b761443d01fcc40a2c72374ca47d4cce20b6d4888251d9'
print('PASS 537 distinct original 16×16 RGBA sprites; binary alpha, outlines, controlled palette; exact Epic tile SHA-256')
# Complete contact sheet of actual files, native and integer 3× side by side.
if __name__=='__main__':
 cols=12;cw=126;ch=72;heights={d:((len([r for r in rows if r['domain']==d])+cols-1)//cols)*ch+35 for d in domain+['convergence']}
 out=Image.new('RGB',(cols*cw,sum(heights.values())+35),'#333333');draw=ImageDraw.Draw(out)
 try:font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11);big=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',18)
 except:font=ImageFont.load_default();big=font
 draw.text((10,7),'ULTIMATE COMPLETIONIST • 537 ORIGINAL SPRITES • 1× and 3×',font=big,fill='#eeeeee');y=35
 for d in domain+['convergence']:
  rr=[r for r in rows if r['domain']==d];draw.rectangle((0,y,cols*cw,y+28),fill='#181818');draw.text((10,y+5),d.upper()+' · '+str(len(rr)),font=big,fill='#f5df99');y+=30
  for i,r in enumerate(rr):
   x=(i%cols)*cw;yy=y+(i//cols)*ch
   draw.rectangle((x+1,yy+1,x+cw-2,yy+ch-2),outline='#545454',fill='#7a7a7a')
   im=Image.open(files[r['id']]);out.paste(im,(x+9,yy+18),im);enlarged=im.resize((48,48),Image.Resampling.NEAREST);out.paste(enlarged,(x+43,yy+3),enlarged)
   label=r['id'];label=label if len(label)<=22 else label[:21]+'…';draw.text((x+4,yy+56),label,font=font,fill='#131313')
  y+=heights[d]-30
 out.save(root/'docs/definitive/COMPLETE-PIXEL-PACK.png')
