from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import json
A=json.load(open('catalogue-v2.json'))['achievements']+json.load(open('docs/definitive/master-candidate-baseline.json'))['additions']+json.load(open('docs/definitive/physical.json'))['additions']
A=[a for a in A if a['domain']=='physical']
K='#15151b';W='#eee9d9';G='#92938e';D='#4b4c56';B='#527fa8';L='#8bc7df';BR='#794f38';T='#c79d63';Y='#e2b64b';R='#c45850';P='#9d79c7';E='#61a877';S='#b2cbc0';SK='#e9ad79';SH='#ae704d'
imgs={}
def new(name):
 global im,d
 im=Image.new('RGBA',(16,16));d=ImageDraw.Draw(im);imgs['p-'+name]=im
def rect(a,c,o=K):d.rectangle(a,fill=c,outline=o)
def poly(a,c,o=K):d.polygon(a,fill=c,outline=o)
def ell(a,c,o=K):d.ellipse(a,fill=c,outline=o)
def ln(a,c,w=1):d.line(a,fill=c,width=w)
def dot(a,c):d.point(a,fill=c)
def stroke(a,c,w=1):
 ln(a,K,w+2);ln(a,c,w)
def person(head,torso,arms,legs,shirt=B):
 # joints are drawn as dark outlined limbs and two-pixel torso.
 for a in legs:stroke(a,D,1)
 stroke(torso,shirt,2)
 for a in arms:stroke(a,SK,1)
 x,y=head;ell((x-2,y-2,x+2,y+2),SK);dot((x-1,y-1),W)
def bar(x1=1,x2=14,y=2):
 ln([(x1,y),(x2,y)],K,3);ln([(x1,y),(x2,y)],G)
def floor(y=13):
 ln([(1,y),(14,y)],K,2);ln([(1,y),(14,y)],T)
def shoe(x=1,y=5,c=B):
 poly([(x,y),(x+3,y),(x+5,y+4),(x+8,y+5),(min(x+12,14),y+5),(min(x+12,14),y+8),(x,y+8)],c)
 ln([(x+1,y+7),(min(x+11,13),y+7)],W);ln([(x+2,y+2),(x+4,y+2)],L);ln([(x+3,y+4),(x+6,y+4)],W)
def watch(x=4,y=1,c=D):
 rect((x+3,y,x+7,y+2),c);ell((x,y+2,x+10,y+12),G);ell((x+2,y+4,x+8,y+10),W)
 ln([(x+5,y+5),(x+5,y+8),(x+7,y+8)],R)
def flag(x=1,y=2,c=Y):
 stroke([(x,y),(x,y+11)],G)
 poly([(x+1,y),(x+7,y),(x+5,y+3),(x+7,y+5),(x+1,y+5)],c)
def medal(x=4,y=2,c=Y):
 poly([(x,y),(x+4,y),(x+6,y+6),(x+3,y+8)],B);poly([(x+7,y),(x+10,y),(x+6,y+8),(x+4,y+6)],R)
 ell((x+1,y+6,x+8,y+13),c);dot((x+3,y+8),W)
def wave(y=12,c=B):
 poly([(1,y),(3,y-2),(5,y),(7,y-2),(9,y),(11,y-2),(14,y),(14,14),(1,14)],c);ln([(2,y),(3,y-1),(5,y),(7,y-1),(9,y),(11,y-1),(13,y)],L)
def swimmer(style='crawl',y=11):
 wave(y+1)
 ell((2,y-4,6,y),SK);stroke([(6,y-2),(11,y-1)],B,2)
 if style=='crawl':stroke([(6,y-2),(8,y-6),(12,y-4)],SK)
 if style=='back':stroke([(7,y-2),(10,y-7)],SK)
 if style=='breast':stroke([(7,y-2),(9,y-4),(13,y-3)],SK)
def bike(x=0,y=0,c=R):
 ell((x+1,y+7,x+7,y+13),D);ell((x+2,y+8,x+6,y+12),L);ell((x+9,y+7,x+15,y+13),D);ell((x+10,y+8,x+14,y+12),L)
 stroke([(x+4,y+10),(x+7,y+5),(x+10,y+10),(x+4,y+10),(x+12,y+5),(x+12,y+10)],c)
 stroke([(x+6,y+4),(x+8,y+4)],G);stroke([(x+11,y+4),(x+13,y+4),(x+12,y+6)],G)
def mountain(high=2,c=G):
 poly([(0,14),(6,high),(10,8),(12,5),(15,14)],c)
 poly([(6,high),(9,7),(7,6),(5,8),(3,8)],W)
 poly([(6,high),(7,10),(10,14),(15,14),(12,5),(11,10)],D)
def lightning(x=10,y=1):
 poly([(x+1,y),(x-2,y+6),(x+1,y+6),(x-1,y+12),(x+5,y+4),(x+1,y+4)],Y)
def cube(x=2,y=2,s=6,solved=True):
 poly([(x,y+3),(x+s,y),(x+2*s,y+3),(x+s,y+6)],W);poly([(x,y+3),(x+s,y+6),(x+s,y+12),(x,y+9)],R);poly([(x+s,y+6),(x+2*s,y+3),(x+2*s,y+9),(x+s,y+12)],E)
 ln([(x+2,y+4),(x+2,y+10)],K);ln([(x+4,y+5),(x+4,y+11)],K);ln([(x,y+6),(x+s,y+9),(x+2*s,y+6)],K)
 ln([(x+s+2,y+5),(x+s+2,y+11)],K);ln([(x+s+4,y+4),(x+s+4,y+10)],K)
 ln([(x+2,y+2),(x+s+2,y+5)],K);ln([(x+4,y+1),(x+s+4,y+4)],K)
 if not solved:dot((x+1,y+7),Y);dot((x+s+1,y+8),B)
def card(x,y,c=R):
 rect((x,y,x+6,y+8),W);poly([(x+3,y+1),(x+5,y+3),(x+3,y+5),(x+1,y+3)],c)
def pen(a=(2,13),b=(13,2),c=B):
 stroke([a,b],c,2);dot(b,W);dot(a,Y)
def belt(c=K,trim=G):
 poly([(1,6),(5,4),(10,4),(14,6),(12,9),(10,8),(8,12),(6,9),(3,11)],c)
 rect((6,6,9,9),trim)
def ball(x,y,c=R,s=3):ell((x,y,x+s,y+s),c);dot((x+1,y+1),W)
def climb(advanced=False):
 poly([(9,1),(14,1),(14,14),(6,14),(8,10),(8,5)],D)
 for x,y in [(10,3),(12,6),(10,9),(13,12)]:rect((x,y,x+2,y+1),Y)
 if advanced:person((6,5),[(6,7),(4,9)], [[(6,7),(10,4)],[(5,8),(8,9)]],[[(4,9),(6,12),(9,12)],[(4,9),(3,11),(2,13)]],R)
 else:person((5,5),[(5,7),(6,10)], [[(5,7),(9,4)],[(6,8),(9,9)]],[[(6,10),(8,13),(10,13)],[(6,10),(3,12)]],B)
def rower(long=False):
 floor();stroke([(3,12),(12,12)],G,2);rect((10,7,14,12),D);ell((10,8,14,12),D);person((3,4),[(4,6),(6,9)], [[(4,6),(8,7),(11,7)]],[[(6,9),(8,10),(10,10)]],B if not long else R);stroke([(11,7),(13,5)],G)
# New sport 11, designed before existing art.
new('longjump');poly([(7,10),(14,8),(15,14),(6,14)],T);ln([(7,11),(14,10)],W);person((3,4),[(4,6),(7,7)], [[(4,6),(2,9)],[(4,6),(7,4)]],[[(7,7),(10,8),(12,8)],[(7,7),(9,5),(11,6)]],B)
new('badminton');poly([(2,2),(14,3),(9,10),(6,12),(3,9)],W);ln([(4,3),(7,10),(9,3)],G);ln([(11,3),(8,10)],G);ell((6,9,10,14),T)
new('badminton-match');ell((1,1,8,9),B);ell((2,2,7,8),W)
for x in [3,5]:ln([(x,3),(x,7)],G)
for y in [4,6]:ln([(2,y),(6,y)],G)
stroke([(5,9),(8,14)],BR,2);poly([(10,3),(14,5),(13,10),(10,10)],W);ell((10,9,14,13),T)
new('table-tennis');ell((2,1,12,10),R);ln([(4,3),(8,2)],W);stroke([(7,9),(9,14)],BR,2);ball(11,10,W,3)
new('topspin');ell((3,3,11,11),W);ln([(4,5),(10,9)],G);poly([(1,8),(1,4),(4,1),(9,1),(12,4),(15,3),(13,8),(11,5),(9,3),(5,3),(3,6)],E)
new('basketball');rect((2,2,13,7),W);rect((5,4,10,6),R);stroke([(3,7),(12,7)],R);poly([(4,8),(11,8),(9,13),(6,13)],W);ln([(5,9),(10,12)],G);ln([(10,9),(6,12)],G);ball(10,9,T,4)
new('basketball-play');poly([(1,3),(13,1),(15,12),(3,14)],T);ln([(7,2),(9,13)],W);ell((6,6,10,10),W);ball(4,5,R,4);ln([(6,6),(6,8)],K)
new('kayak');wave(12);poly([(1,8),(4,6),(10,6),(14,8),(11,11),(4,11)],Y);ell((6,6,10,10),D);stroke([(3,2),(12,13)],BR);poly([(1,1),(4,2),(5,5),(2,5)],W);poly([(11,11),(14,11),(15,14),(12,14)],L)
new('kayak-journey');poly([(1,3),(5,1),(10,3),(14,1),(14,14),(10,13),(5,14),(1,12)],W);ln([(5,1),(5,13)],G);ln([(10,3),(10,12)],G);stroke([(2,8),(5,6),(8,10),(13,7)],B,2);poly([(4,10),(8,8),(12,8),(14,10),(9,12),(5,12)],Y)
new('cycling-control');bike(0,0,E);poly([(2,1),(4,1),(6,6),(1,6)],R);poly([(10,1),(11,1),(13,5),(9,5)],Y)
new('volleyball');stroke([(1,3),(14,3)],W);stroke([(2,3),(2,13)],G);stroke([(13,3),(13,13)],G)
for x in [4,7,10]:ln([(x,4),(x,9)],W)
for y in [6,9]:ln([(3,y),(12,y)],G)
ball(6,1,Y,6);ln([(7,3),(10,6)],K);ln([(10,2),(9,4)],K)
# Endurance and racing.
new('run1');shoe(c=B)
new('run5');flag(3,1,R);shoe(2,6,E)
new('run10');shoe(1,2,B);shoe(2,7,E)
new('half');poly([(1,14),(5,10),(10,8),(12,2),(14,2),(13,9),(8,12),(5,14)],D);ln([(3,13),(7,10),(11,8),(13,3)],W);flag(9,1,Y)
new('marathon');medal(2,1,Y);flag(2,2,R)
new('ultra');mountain(2);shoe(1,6,BR);dot((11,5),E)
new('sub30');watch(2,1);shoe(1,8,B)
new('sub20');watch(2,1);lightning(9,1)
new('sub17');shoe(1,6,R);poly([(2,8),(1,3),(4,5),(4,1),(6,4),(8,1),(9,5),(6,8)],W)
new('marathon3');medal(1,1,Y);watch(6,2)
new('swim1');swimmer('crawl')
new('strokes');wave(12);swimmer('back',8);poly([(9,3),(13,1),(14,4),(12,7),(9,6)],R)
new('ocean');wave(10);wave(13,L);ell((10,4,13,7),Y);stroke([(11,7),(11,9)],BR);swimmer('crawl',11)
new('swim100');swimmer('breast');stroke([(1,2),(1,13)],G);dot((2,3),W)
new('swim-open3');wave(12);flag(12,2,R);swimmer('crawl',9)
new('medley400');wave(12);swimmer('back',8);swimmer('breast',12);dot((1,2),R)
new('cycle50');bike(c=B)
new('cycle100');bike(c=E);flag(2,1,Y)
new('cycle200');poly([(1,14),(5,9),(10,4),(13,2),(15,2),(12,7),(8,11),(5,14)],D);bike(c=R)
new('everest');mountain(1);bike(c=Y)
new('sprinttri');wave(13);bike(0,-1,B);lightning(9,1)
new('triathlon');wave(13);bike(0,-2,E);shoe(2,1,B)
new('halftri');wave(13);bike(0,-2,Y);medal(2,1,Y)
new('iron');wave(13);bike(0,-1,R);poly([(2,1),(4,4),(7,1),(10,4),(12,1),(11,7),(3,7)],Y)
new('row2k');rower()
new('row10k');rower(True);lightning(11,1)
new('rowhalf');rower(True);stroke([(1,1),(14,7)],BR,2);poly([(10,4),(14,5),(14,8),(11,7)],Y)
# Calisthenics: explicitly posed joint geometry and movement progression.
def push(phase=0,one=False):
 floor()
 if one:person((4,8),[(6,9),(10,8)], [[(6,9),(6,12)],[(7,9),(8,7)]],[[(10,8),(13,10),(14,12)]],R)
 elif phase==0:person((3,7),[(5,8),(10,8)], [[(5,8),(5,12)],[(6,8),(7,12)]],[[(10,8),(13,10),(14,12)]],B)
 elif phase==1:person((3,9),[(5,10),(10,9)], [[(5,10),(7,10),(6,12)],[(6,10),(8,11),(8,12)]],[[(10,9),(14,11)]],E)
 else:person((4,6),[(6,7),(10,7)], [[(6,7),(5,12)],[(7,7),(8,12)]],[[(10,7),(13,9),(14,12)]],R);lightning(11,1)
new('push10');push()
new('push50');push(1)
new('push100');push(2)
new('onepush');push(one=True)
def pull(phase=0,one=False):
 bar()
 if one:person((8,5),[(8,7),(8,10)], [[(8,7),(7,4),(7,2)],[(8,7),(11,9),(12,10)]],[[(8,10),(6,13)],[(8,10),(10,13)]],Y)
 elif phase==0:person((8,8),[(8,10),(8,12)], [[(7,10),(5,6),(4,2)],[(9,10),(11,6),(12,2)]],[[(8,12),(6,14)],[(8,12),(10,14)]],B)
 elif phase==1:person((8,4),[(8,6),(8,10)], [[(7,6),(4,5),(4,2)],[(9,6),(12,5),(12,2)]],[[(8,10),(6,13)],[(8,10),(10,13)]],E)
 else:person((8,2),[(8,4),(8,9)], [[(7,4),(4,5),(4,2)],[(9,4),(12,5),(12,2)]],[[(8,9),(6,12)],[(8,9),(10,12)]],R)
new('pull1');pull()
new('pull10');pull(1)
new('pull20');pull(2)
new('onepull');pull(one=True)
new('deadhang');bar();person((8,7),[(8,9),(8,11)], [[(7,9),(5,5),(4,2)],[(9,9),(11,5),(12,2)]],[[(8,11),(7,14)],[(8,11),(9,14)]],D)
new('muscle1');bar(y=8);person((8,3),[(8,5),(8,9)], [[(7,5),(5,6),(5,8)],[(9,5),(11,6),(11,8)]],[[(8,9),(6,13)],[(8,9),(10,13)]],B)
new('muscle5');bar(y=8);person((8,2),[(8,4),(8,8)], [[(7,4),(5,8)],[(9,4),(11,8)]],[[(8,8),(6,12)],[(8,8),(10,12)]],Y)
new('lsit');floor();person((4,4),[(5,6),(5,10)], [[(5,7),(3,12)],[(6,8),(8,12)]],[[(5,10),(10,10),(14,10)]],E)
new('handstand');floor();person((8,10),[(8,8),(8,5)], [[(7,8),(5,12)],[(9,8),(11,12)]],[[(8,5),(7,1)],[(8,5),(9,1)]],B)
new('hspu');floor();person((8,11),[(8,9),(8,5)], [[(7,9),(4,10),(4,12)],[(9,9),(12,10),(12,12)]],[[(8,5),(6,1)],[(8,5),(9,1)]],R)
new('planche');floor();person((3,6),[(5,7),(8,7)], [[(5,7),(5,12)],[(7,7),(8,12)]],[[(8,7),(12,7),(14,7)]],Y)
new('flag');stroke([(2,1),(2,14)],G,2);person((6,6),[(8,7),(10,7)], [[(8,7),(5,4),(2,4)],[(8,7),(5,10),(2,10)]],[[(10,7),(14,7)],[(10,7),(14,8)]],B)
new('pistol');floor();person((5,5),[(6,7),(7,10)], [[(6,7),(10,7),(13,7)]],[[(7,10),(5,11),(7,13)],[(7,10),(11,10),(14,9)]],E)
new('frontlever');bar();person((4,7),[(6,8),(10,8)], [[(7,8),(7,2)],[(8,8),(10,2)]],[[(10,8),(14,8)]],R)
new('bridge');floor();person((4,10),[(5,8),(8,6),(11,8)], [[(5,8),(2,11),(2,13)]],[[(11,8),(14,11),(14,13)]],B)
new('splits');floor();person((8,4),[(8,6),(8,10)], [[(8,6),(4,8)],[(8,6),(12,8)]],[[(8,10),(2,12),(1,12)],[(8,10),(14,12)]],P)
new('dance1');person((8,4),[(8,6),(8,9)], [[(8,6),(4,4),(2,5)],[(8,6),(12,4),(14,5)]],[[(8,9),(5,13),(3,13)],[(8,9),(11,11),(12,14)]],P)
new('dance');person((7,4),[(7,6),(7,9)], [[(7,6),(4,4)],[(7,6),(11,3),(13,1)]],[[(7,9),(4,13)],[(7,9),(11,12),(13,11)]],R);poly([(1,2),(2,1),(5,2),(5,5),(2,4)],Y)
new('gym');floor();person((7,9),[(8,7),(8,5)], [[(8,7),(4,11)],[(8,7),(12,11)]],[[(8,5),(4,2),(2,2)],[(8,5),(12,2),(14,2)]],P)
new('balance');floor();person((8,4),[(8,6),(8,9)], [[(8,6),(3,6),(1,5)],[(8,6),(13,6),(14,5)]],[[(8,9),(8,13)],[(8,9),(11,8),(10,5)]],B)
new('martial-grade');belt(Y,T)
new('blackbelt');belt(D,W);ln([(2,6),(5,5),(10,5)],G)
# Dexterity and precision.
new('cube');cube(solved=False)
new('cube30');cube();dot((2,1),Y);dot((3,1),Y)
new('cube20');cube();poly([(1,2),(5,1),(3,4),(1,4)],L)
new('cube10');cube();lightning(9,1)
new('cubebld');cube();poly([(1,5),(14,5),(14,8),(1,8)],D);ln([(2,6),(13,6)],G)
new('cube-oh');cube();poly([(1,10),(3,9),(4,13),(6,11),(8,12),(6,15),(2,15)],SK)
new('juggle3');ball(1,5,R);ball(6,1,B);ball(11,5,Y);stroke([(1,13),(4,12)],SK,2);stroke([(11,12),(14,13)],SK,2)
new('juggle5');ball(1,5,R);ball(6,1,B);ball(11,5,Y);ball(3,8,E);ball(9,8,P);stroke([(1,13),(4,12)],SK,2);stroke([(11,12),(14,13)],SK,2)
new('card');card(1,6,B);card(5,4,R);card(9,2,P);stroke([(4,13),(9,13)],SK,2)
new('faro');card(1,1,R);card(8,3,B);ln([(3,5),(10,5),(3,7),(10,7),(3,9),(10,9)],K);ln([(3,5),(10,5)],L)
new('card-combo');card(1,1,E);card(6,4,R);card(9,7,B);poly([(1,12),(3,10),(7,13),(12,10),(14,12),(8,15)],Y)
new('pen');pen();stroke([(5,12),(6,8),(9,9)],SK,2)
new('pen-combo');pen((3,13),(13,3),P);poly([(1,4),(4,1),(9,1),(11,3),(9,4),(6,3),(3,5),(4,7),(1,7)],Y)
new('ambidex');pen((1,12),(6,2),R);pen((9,12),(14,2),B);stroke([(3,10),(5,12)],SK,2);stroke([(11,10),(13,12)],SK,2)
new('type');poly([(1,5),(14,5),(15,12),(0,12)],D)
for y in [7,9]:
 for x in [2,5,8,11]:rect((x,y,x+1,y+1),G)
ln([(5,11),(10,11)],W)
new('darts');ell((2,2,14,14),D);ell((4,4,12,12),W);ell((6,6,10,10),R);dot((8,8),Y);stroke([(1,1),(8,8)],G);poly([(1,1),(4,1),(1,4)],E)
new('reflex');watch(1,1);lightning(10,1)
new('climb-v2');climb()
new('climb');climb(True)
new('summit1000');mountain(4);flag(6,1,E)
new('summit');mountain(1);flag(7,0,Y)
new('sky');poly([(1,6),(2,3),(6,1),(10,1),(14,4),(14,6)],R);poly([(6,1),(10,1),(11,6),(5,6)],W);ln([(2,6),(7,10),(14,6)],G);person((8,10),[(8,12),(8,13)], [[(8,12),(5,10)],[(8,12),(11,10)]],[[(8,13),(6,14)],[(8,13),(10,14)]],B)
# Visual comparison/refinement pass. Leave milestone cues meaningful, no text or numerals.
new('reflex');ell((2,2,11,11),D);ell((4,4,9,9),W);ell((6,6,8,8),R)
poly([(8,9),(9,6),(11,6),(11,10),(14,10),(14,13),(10,15),(8,13)],SK);dot((9,7),W)
new('cube30');cube();poly([(1,1),(4,1),(4,3),(1,3)],Y);ln([(2,1),(2,2)],K)
new('cube20');cube();ln([(1,1),(4,1)],L);ln([(1,3),(3,3)],L);ln([(1,5),(2,5)],L)
new('pull1');bar(y=4);person((8,2),[(8,5),(8,9)], [[(7,5),(5,7),(4,4)],[(9,5),(11,7),(12,4)]],[[(8,9),(7,13)],[(8,9),(10,13)]],B)
new('pull10');bar(y=3);person((8,3),[(8,5),(8,10)], [[(7,5),(4,7),(4,3)],[(9,5),(12,7),(12,3)]],[[(8,10),(6,13)],[(8,10),(10,13)]],E)
poly([(1,10),(1,6),(3,8),(2,8),(2,10)],L)
new('pull20');bar(y=3);person((8,2),[(8,4),(8,9)], [[(7,4),(4,6),(4,3)],[(9,4),(12,6),(12,3)]],[[(8,9),(6,12)],[(8,9),(10,12)]],R)
poly([(1,10),(1,5),(3,7),(2,7),(2,10)],Y);poly([(13,10),(13,5),(15,7),(14,7),(14,10)],Y)
new('ocean');wave(10);wave(13,L);ell((10,2,13,5),Y);stroke([(11,5),(11,8)],BR);swimmer('crawl',11);ln([(1,4),(5,4)],L)
new('strokes');wave(12);swimmer('back',8);poly([(11,2),(14,4),(13,6),(10,6),(9,5)],Y);ln([(9,7),(14,7)],L)
new('type');poly([(1,5),(14,5),(15,12),(0,12)],D)
for y in [7,9]:
 for x in [2,5,8,11]:rect((x,y,x+1,y+1),G,o=G)
ln([(5,11),(10,11)],W);ln([(2,5),(13,5)],G)
ids={a['id'] for a in A}
assert ids==set(imgs),(ids-set(imgs),set(imgs)-ids)
# ensure every raster unique before exporting.
assert len(set(i.tobytes() for i in imgs.values()))==len(A)
out=Path('assets/definitive/sprites');out.mkdir(parents=True,exist_ok=True)
for id,img in imgs.items():img.save(out/(id+'.png'))
font=ImageFont.load_default()
for scale,name in [(1,'physical-contact-native.png'),(4,'physical-contact-sheet.png')]:
 cellw=16 if scale==1 else 90; cellh=16 if scale==1 else 96;cols=10
 canvas=Image.new('RGB',(cols*cellw,((len(A)+cols-1)//cols)*cellh),'#777777')
 d=ImageDraw.Draw(canvas)
 for n,a in enumerate(A):
  x=n%cols*cellw;y=n//cols*cellh
  img=imgs[a['id']].resize((16*scale,16*scale),Image.Resampling.NEAREST);canvas.paste(img,(x+(0 if scale==1 else 10),y+2 if scale!=1 else y),img)
  if scale>1:d.text((x+2,y+70),a['id'][2:16],fill='white',font=font)
 canvas.save('docs/definitive/'+name)
print(len(A),'unique physical sprites, native 16×16 RGBA')
