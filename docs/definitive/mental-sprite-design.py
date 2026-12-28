from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import json
A=json.load(open('docs/definitive/mental.json'))['additions']
K='#15151b';W='#eee9d9';G='#92938e';D='#4b4c56';B='#527fa8';L='#8bc7df';BR='#794f38';T='#c79d63';Y='#e2b64b';R='#c45850';P='#9d79c7';E='#61a877';S='#b2cbc0'
imgs={}
def new(name):
 global im,d
 im=Image.new('RGBA',(16,16));d=ImageDraw.Draw(im);imgs[name]=im
def rect(a,c,o=K):d.rectangle(a,fill=c,outline=o)
def poly(a,c,o=K):d.polygon(a,fill=c,outline=o)
def ell(a,c,o=K):d.ellipse(a,fill=c,outline=o)
def ln(a,c,w=1):d.line(a,fill=c,width=w)
def dot(a,c):d.point(a,fill=c)
def paper(x=3,y=2,w=10,h=12,c=W):
 poly([(x,y),(x+w-3,y),(x+w-1,y+2),(x+w-1,y+h-1),(x,y+h-1)],c)
 ln([(x+w-3,y),(x+w-3,y+2),(x+w-1,y+2)],G)
def calendar():
 rect((2,3,13,13),W);rect((2,3,13,6),R);ln([(5,2),(5,4)],K,2);ln([(10,2),(10,4)],K,2)
 for y in [8,10,12]:
  for x in [4,7,10]:dot((x,y),G)
def book(x=2,y=2):
 poly([(x,y+1),(x+8,y),(x+11,y+2),(x+11,y+11),(x+3,y+13),(x,y+11)],BR);poly([(x+2,y+2),(x+8,y+1),(x+10,y+3),(x+10,y+10),(x+3,y+11),(x+2,y+10)],W);ln([(x+3,y+3),(x+3,y+10)],T)
def cube(x,y,s,c=L,side=B):
 p=[(x,y),(x+s,y-2),(x+2*s,y),(x+s,y+3)]
 poly(p,c);poly([(x,y),(x+s,y+3),(x+s,y+s+3),(x,y+s)],side);poly([(x+s,y+3),(x+2*s,y),(x+2*s,y+s),(x+s,y+s+3)],D)
def arrow(a,b,c=Y):
 ln([a,b],K,3);ln([a,b],c)
 x,y=b
 if a[0]<x:poly([(x,y),(x-4,y-3),(x-4,y+3)],c)
 elif a[0]>x:poly([(x,y),(x+4,y-3),(x+4,y+3)],c)
 elif a[1]<y:poly([(x,y),(x-3,y-4),(x+3,y-4)],c)
 else:poly([(x,y),(x-3,y+4),(x+3,y+4)],c)
def card(x,y,c=R):
 rect((x,y,x+7,y+10),W);poly([(x+3,y+2),(x+5,y+4),(x+3,y+7),(x+1,y+4)],c)
def abacus(rows=3):
 rect((2,2,13,13),BR);rect((3,3,12,12),D);ln([(3,3),(12,3)],T);ln([(3,3),(3,12)],T)
 for i in range(rows):
  y=4+i*3;ln([(3,y),(12,y)],T)
  for x in (4+(i%2),8,10):rect((x,y-1,x+1,y+1),Y)
def clock():
 ell((2,2,13,13),W);ln([(7,4),(7,8),(10,8)],K)
 dot((7,3),R);dot((7,12),D)
def person(x,y,c=T):
 ell((x+1,y,x+5,y+4),T);poly([(x,y+5),(x+6,y+5),(x+7,y+9),(x-1,y+9)],c)
def gear(x,y,c):
 poly([(x+2,y),(x+4,y),(x+4,y+2),(x+6,y+2),(x+6,y+4),(x+4,y+4),(x+4,y+6),(x+2,y+6),(x+2,y+4),(x,y+4),(x,y+2),(x+2,y+2)],c)
 dot((x+3,y+3),K)
def loupe(x,y):
 ell((x,y,x+8,y+8),D);ell((x+2,y+2,x+6,y+6),L);ln([(x+6,y+7),(x+10,y+11)],K,3);ln([(x+7,y+8),(x+10,y+11)],BR)
def circuit():
 rect((1,2,14,13),D);ln([(2,7),(5,7),(5,4),(8,4),(8,10),(12,10)],E,2)
new('eventcalendar');calendar();poly([(9,7),(14,7),(14,14),(9,14)],Y);ln([(10,9),(12,9),(12,11),(10,12)],K)
new('abstractgallery');rect((1,3,10,12),BR);rect((2,4,9,11),W);poly([(3,9),(5,5),(8,9)],B);rect((7,5,14,14),BR);rect((8,6,13,13),W);ell((9,7,12,10),P);ln([(9,12),(12,11)],E)
new('portraitalbum');book();person(5,3,B)
new('wordchest');poly([(1,6),(4,3),(12,3),(14,6),(14,13),(1,13)],T);rect((2,7,13,12),BR);rect((6,7,9,10),Y);ln([(3,4),(11,4)],Y);paper(5,1,7,7);ln([(6,4),(9,4)],K);ln([(6,6),(9,6)],G)
new('digitvault');rect((1,2,14,14),D);rect((3,4,12,12),G);ell((5,5,10,10),Y);dot((7,7),K);ln([(11,5),(11,10)],K,2)
new('cardstack');card(1,1,B);card(4,3,P);card(7,5,R)
new('bitcoil');rect((2,2,13,13),D);ln([(3,11),(3,4),(11,4),(11,10),(7,10),(7,7),(9,7)],L,2)
for k in [(3,4),(11,4),(11,10),(7,7)]:dot(k,Y)
new('breadcrumbmap');poly([(1,3),(5,1),(10,3),(14,1),(14,13),(10,14),(5,12),(1,14)],W);ln([(5,1),(5,12)],G);ln([(10,3),(10,14)],T);ln([(2,10),(4,7),(8,8),(12,4)],BR,2);dot((12,4),R)
new('quillscroll');paper();ln([(5,6),(10,6),(5,8),(9,8),(5,10)],G);poly([(7,12),(8,7),(13,1),(15,1),(14,5),(10,10)],L);ln([(7,13),(12,5)],K)
new('sealedletter');rect((1,4,14,12),W);ln([(1,4),(8,9),(14,4)],BR);ell((6,7,10,11),R)
new('stackedabacus');abacus(3);ln([(7,3),(7,12)],G)
new('longabacus');abacus(3);rect((1,4,3,12),T);rect((12,4,14,12),T)
new('crossabacus');abacus(3);ln([(4,4),(11,11)],L,2);ln([(4,11),(11,4)],L,2)
new('crossgear');gear(1,1,B);gear(8,8,Y);ln([(3,13),(12,4)],K,3);ln([(3,13),(12,4)],T)
new('divisionbar');rect((2,7,13,9),Y);ell((6,2,9,5),E);ell((6,11,9,14),E)
new('squaretile');rect((3,3,12,12),L);rect((4,4,11,11),B);ln([(4,4),(11,4)],W);ln([(4,4),(4,11)],W);rect((6,6,9,9),D)
new('sqrtbranch');poly([(1,8),(4,8),(7,12),(9,2),(14,2),(14,4),(11,4),(8,15),(6,15),(3,10),(1,10)],Y);cube(9,8,2,L,B)
new('cubicroot');cube(3,5,5,L,B);ln([(2,13),(6,13),(6,15)],Y)
new('fractionpie');ell((2,2,13,13),Y);poly([(8,8),(8,2),(12,3),(13,6)],W);ln([(8,8),(3,11)],K)
new('percentcoin');ell((2,2,13,13),Y);ell((4,4,6,6),D);ell((9,9,11,11),D);ln([(5,10),(10,5)],K,2)
new('ratioarrows');rect((2,3,5,11),B);rect((10,6,13,11),E);arrow((7,3),(12,3));arrow((8,13),(3,13))
new('rulerweights');poly([(1,11),(11,1),(14,4),(4,14)],T)
for k in range(4):ln([(4+k*2,9-k*2),(5+k*2,10-k*2)],K)
new('worldclock');clock();ln([(3,7),(12,7)],B);ln([(7,3),(7,12)],G);ln([(7,7),(11,5)],R,2)
new('calendarflash');calendar();poly([(10,6),(7,11),(10,11),(7,15),(14,9),(11,9),(14,6)],Y)
new('receipttill');rect((2,6,13,13),D);rect((3,7,12,9),E);rect((4,11,11,12),T);paper(5,1,6,9);ln([(6,4),(9,4),(6,6),(9,6)],G)
new('foldedsheet');poly([(2,3),(13,3),(13,13),(2,13)],W);poly([(2,3),(8,3),(8,13),(2,13)],L);ln([(8,3),(8,13)],B);ell((4,5,6,7),D);ell((9,5,11,7),D)
new('cubenetwork')
for x,y in [(5,1),(1,5),(5,5),(9,5),(5,9),(5,13)]:rect((x,y,x+3,min(y+3,15)),L)
new('mirrorglass');poly([(3,2),(12,2),(12,12),(8,14),(3,12)],BR);poly([(4,3),(11,3),(11,11),(8,13),(4,11)],L);ln([(5,9),(9,4)],W,2)
new('compasseye');poly([(1,7),(5,3),(10,3),(14,7),(10,12),(5,12)],W);ell((5,5,10,10),B);ell((7,6,9,9),K);poly([(8,2),(11,1),(10,5)],R)
new('cutprism');poly([(2,11),(7,2),(12,5),(14,12)],B);poly([(2,11),(7,7),(14,12),(9,14)],D);poly([(4,8),(10,4),(12,8),(7,11)],Y)
new('shadowlamp');poly([(5,2),(11,2),(14,7),(2,7)],Y);ln([(8,7),(8,13)],K,2);rect((4,13,12,14),D);poly([(1,12),(4,10),(7,11),(4,14)],G)
new('hollowcube');cube(2,4,6,L,B);poly([(4,5),(8,4),(12,5),(8,7)],D);poly([(5,8),(7,9),(7,12),(5,11)],K)
new('pathcompass');ell((2,2,13,13),BR);ell((3,3,12,12),W);poly([(11,3),(9,8),(4,12),(6,7)],R);poly([(4,12),(9,8),(6,7)],B)
new('packedbox');rect((1,2,14,13),BR);rect((2,3,7,8),Y);rect((8,3,13,6),B);rect((8,7,10,12),P);rect((11,7,13,12),E);rect((2,9,7,12),T)
new('meshedgears');gear(2,2,Y);gear(8,8,B);dot((5,5),W);dot((11,11),W)
new('auditloupe');paper(1,1,9,12);ln([(3,4),(7,4),(3,6),(7,6),(3,8),(7,8)],G);loupe(4,3)
new('magnifyinglens');loupe(1,1);ln([(3,4),(5,3)],W)
new('signalmonitor');circuit();rect((5,2,7,4),R);dot((11,6),Y)
new('scenecompare');rect((1,2,8,10),BR);rect((2,3,7,9),W);rect((3,4,4,7),B);rect((7,5,14,13),BR);rect((8,6,13,12),W);rect((11,7,12,10),B);arrow((4,12),(9,12),Y)
new('bellnote');paper(1,1,8,11);poly([(8,5),(11,3),(13,5),(13,10),(15,11),(7,11),(8,10)],Y);ell((10,11,12,13),T)
new('clockbell');clock();poly([(12,1),(14,2),(14,6),(11,6),(11,2)],Y);dot((12,7),K)
new('bookmarkarrow');book();poly([(6,1),(9,1),(9,8),(7,6),(6,8)],R);arrow((5,13),(13,13))
new('switchtracks');ln([(2,13),(6,9),(6,2)],K,4);ln([(6,9),(12,3)],K,4);ln([(2,13),(6,9),(6,2)],G,2);ln([(6,9),(12,3)],G,2);arrow((7,9),(13,8),Y)
new('flowchart');rect((6,1,10,4),Y);ln([(8,4),(8,7),(3,7),(3,10),(12,7),(12,10)],K);rect((1,10,5,14),B);rect((10,10,14,14),E)
new('reroutepath');ln([(2,13),(2,5),(7,5),(7,2),(13,2)],K,3);ln([(2,13),(2,5),(7,5),(7,2),(13,2)],G);arrow((2,10),(12,10),Y);arrow((12,10),(12,5),Y)
assert set(imgs)==set(a['icon'] for a in A),(set(imgs)-set(a['icon'] for a in A),set(a['icon'] for a in A)-set(imgs))
assert len(set(i.tobytes() for i in imgs.values()))==45
font=ImageFont.load_default()
# Published/proposed roster: coherent original alternates, not numeric overlays.
new('m-pi100');paper(2,2,12,12);ln([(4,5),(11,5)],B,2);ln([(6,6),(6,10),(5,11)],B,2);ln([(9,6),(9,10),(10,11),(11,10)],B,2)
new('m-pi500');book();ln([(6,5),(12,5)],P,2);ln([(7,6),(7,10)],P,2);ln([(10,6),(10,9),(11,10)],P,2)
new('m-pi1000');poly([(1,4),(5,1),(10,1),(14,4),(14,13),(10,15),(5,15),(1,13)],D);poly([(3,5),(6,3),(10,3),(12,5),(12,12),(9,13),(6,13),(3,12)],Y);ln([(4,6),(11,6)],K,2);ln([(6,7),(6,11)],K,2);ln([(9,7),(9,10),(10,11)],K,2)
new('m-deck');card(3,3,R);card(6,1,B)
new('m-deck300');card(2,4,R);card(5,2,R);ell((8,8,14,14),W);ln([(11,9),(11,11),(13,11)],K)
new('m-deck120');card(4,3,B);card(1,1,Y);poly([(12,5),(8,10),(11,10),(9,15),(15,8),(12,8),(14,5)],Y)
new('m-deck60');card(2,4,P);poly([(6,1),(9,4),(13,2),(12,6),(5,8),(3,4)],Y);poly([(13,7),(7,12),(10,12),(8,15),(15,10),(12,10)],L)
new('m-deck30');card(3,4,R);poly([(1,2),(14,2),(9,6),(15,6),(4,14),(7,8),(1,8),(6,5)],Y)
new('m-words');book()
for y in [5,7,9]:ln([(7,y),(10,y-1)],G)
new('m-digits');rect((2,2,13,13),G)
for y in [4,7,10]:
 for x in [4,7,10]:rect((x,y,x+1,y+1),B if (x+y)%2 else L)
new('m-digits60');rect((2,2,13,13),D)
for y in [4,7,10]:
 for x in [3,6,9]:dot((x,y),L)
poly([(10,5),(7,10),(10,10),(8,15),(15,8),(11,8),(14,5)],Y)
new('m-binary');paper(2,2,12,12);rect((4,4,6,7),B);rect((8,9,10,12),D);ln([(9,4),(9,7)],R,2);ln([(5,9),(5,12)],E,2)
new('m-calendar');calendar();poly([(8,7),(12,7),(12,11),(10,13),(8,11)],E);dot((10,9),W)
new('m-calendar10');calendar();dot((4,8),R);dot((7,8),R);dot((10,8),R)
new('m-arithmetic');abacus(3);rect((4,4,5,6),E);rect((9,10,10,12),R)
new('m-bigmath');rect((1,2,14,13),BR);rect((2,3,13,12),D)
for y in [4,6,9,11]:
 ln([(2,y),(13,y)],T)
 for x in [3,6,9,11]:dot((x,y),Y)
new('m-spatial');cube(3,6,5,L,B);arrow((2,3),(11,3),Y)
new('m-spatial-build');cube(1,4,3,L,B);cube(7,4,3,E,B);cube(4,9,3,Y,T)
new('m-names');person(2,2,B);person(9,4,E);rect((2,12,8,14),W);ln([(3,13),(7,13)],G)
new('m-delayed');paper(1,2,9,11);clock()
new('m-estimate');rect((1,5,14,11),BR);ln([(2,8),(13,8)],W,2)
for x in [3,6,9,12]:ln([(x,5),(x,7)],Y)
poly([(8,2),(10,2),(9,6)],R)
new('m-spoken30');poly([(3,8),(3,4),(5,2),(10,2),(12,4),(12,8),(10,8),(10,5),(8,4),(7,4),(5,5),(5,8)],D);rect((2,7,5,12),B);rect((10,7,13,12),B);ln([(13,13),(9,14)],K)
new('m-spoken60');poly([(2,8),(2,4),(5,1),(10,1),(13,4),(13,8),(11,8),(11,5),(9,3),(6,3),(4,5),(4,8)],Y);rect((1,7,5,12),D);rect((10,7,14,12),D);ln([(4,13),(6,11),(7,14),(9,10),(11,13)],L)
new('m-pattern');rect((1,1,14,14),W)
for x,y in [(3,3),(6,3),(12,3),(3,6),(9,6),(6,9),(12,9),(3,12),(9,12)]:rect((x-1,y-1,x,y),B)
new('m-signedsum');rect((2,3,13,13),BR);rect((3,4,12,12),W);ln([(4,6),(8,6)],E,2);ln([(6,4),(6,8)],E,2);ln([(8,10),(11,10)],R,2)
# Refine low-silhouette gears; keep strong outline and tooth profile.
new('meshedgears')
def toothed(x,y,c,light):
 pts=[(x+2,y),(x+5,y),(x+5,y+2),(x+7,y+2),(x+7,y+5),(x+5,y+5),(x+5,y+7),(x+2,y+7),(x+2,y+5),(x,y+5),(x,y+2),(x+2,y+2)]
 poly(pts,c);ell((x+2,y+2,x+5,y+5),D);dot((x+2,y+1),light);dot((x+1,y+2),light)
toothed(1,1,Y,W);toothed(7,7,B,L)
# New asset location requested by parent.
out=Path('assets/definitive/sprites');out.mkdir(parents=True,exist_ok=True)
for a in A:imgs[a['icon']].save(out/(a['id']+'.png'))
oldids=[k for k in imgs if k.startswith('m-')]
assert len(oldids)==25,len(oldids)
for k in oldids:imgs[k].save(out/(k+'.png'))
keys=[(a['id'],a['icon']) for a in A]+[(k,k) for k in oldids]
assert len(keys)==70 and len({imgs[k].tobytes() for id,k in keys})==70
for id,k in keys:
 f=Image.open(out/(id+'.png')); assert f.size==(16,16) and f.mode=='RGBA'; assert f.getbbox() and f.getpixel((0,0))[3]==0
canvas=Image.new('RGB',(800,8*100),(49,49,49));d=ImageDraw.Draw(canvas)
for n,(id,k) in enumerate(keys):
 x=n%9*88;y=n//9*100
 pic=imgs[k].resize((64,64),Image.Resampling.NEAREST);canvas.paste(pic,(x+11,y+5),pic)
 d.text((x+2,y+71),id[2:14],fill='white',font=font)
canvas.save('docs/definitive/mental-contact-sheet.png')
print('70 unique RGBA 16x16, transparent corners, full 70-entry contact sheet')
