from PIL import Image,ImageDraw,ImageFont
import json,os,math
P=str(__import__('pathlib').Path(__file__).resolve().parents[2])
OUT=P+'/assets/definitive/sprites'
os.makedirs(OUT,exist_ok=True)
K='#141218'; W='#e4e6d9'; DH='#929a9e'; SH='#59616b'; R='#b92f36'; RH='#f76c57'; G='#40864c'; GH='#8bd26c'; B='#326bad'; BH='#73c3e3'; Y='#e9b64a'; YH='#ffe385'; O='#b66d36'; OH='#dfa463'; BR='#784c32'; PUR='#874eb0'; LG='#c9d6bc'
def start():
 global im,d
 im=Image.new('RGBA',(16,16));d=ImageDraw.Draw(im)
def rect(a,c,o=K):d.rectangle(a,fill=c,outline=o)
def poly(a,c,o=K):d.polygon(a,fill=c,outline=o)
def ell(a,c,o=K):d.ellipse(a,fill=c,outline=o)
def ln(a,c,w=1):d.line(a,fill=c,width=w)
def px(x,y,c):d.point((x,y),fill=c)
def save(id):im.save(OUT+'/'+id+'.png')
def doc(x=2,y=1,w=10,h=14,color=W):
 poly([(x,y),(x+w-4,y),(x+w-1,y+3),(x+w-1,y+h-1),(x,y+h-1)],color)
 ln([(x+w-4,y+1),(x+w-4,y+4),(x+w-2,y+4)],SH)
def lines(x,y,n=3,w=6):
 for i in range(n):ln([(x,y+i*2),(x+w-1-i%2,y+i*2)],SH)
def check(x,y,c=G):
 ln([(x,y+2),(x+2,y+4),(x+5,y-1)],K,3);ln([(x,y+2),(x+2,y+4),(x+5,y-1)],c,1)
def cross(x,y,c=R):
 rect((x+1,y,x+3,y+4),c,None);rect((x,y+1,x+4,y+3),c,None)
def leaf(x,y,c=G):
 poly([(x,y+5),(x+1,y+1),(x+5,y),(x+4,y+4)],c)
 ln([(x+1,y+4),(x+3,y+2)],GH)
def bottle(x=4,y=1,c=BH):
 rect((x+2,y,x+5,y+2),DH);poly([(x+1,y+3),(x+6,y+3),(x+7,y+6),(x+7,y+13),(x,y+13),(x,y+6)],c)
 ln([(x+1,y+6),(x+1,y+10)],W)
def tent(c=O):
 poly([(1,13),(6,2),(14,13)],c);poly([(6,4),(10,12),(3,12)],OH,None);poly([(6,6),(8,12),(5,12)],BR,None);ln([(7,5),(11,12)],OH);ln([(0,14),(15,14)],SH)
def coin(x,y):
 ell((x,y,x+5,y+6),Y); ln([(x+2,y+1),(x+2,y+4)],YH);px(x+4,y+4,O)
def pot(c=SH):
 poly([(2,5),(12,5),(12,12),(10,14),(4,14),(2,12)],c);rect((0,6,2,8),SH);rect((12,6,15,8),SH);rect((1,4,13,5),DH);rect((5,2,9,3),K);ln([(4,7),(4,11)],DH)
def car(c=R):
 poly([(1,8),(3,4),(10,4),(13,8),(14,12),(1,12)],c)
 rect((4,5,9,7),BH);ln([(4,5),(8,5)],W);ell((2,10,6,14),SH);ell((10,10,14,14),SH);px(4,12,DH);px(12,12,DH)
def toolbox(c=R):
 rect((1,6,14,14),c);rect((5,2,10,6),K);rect((6,3,9,5),SH);ln([(2,8),(13,8)],RH);rect((6,7,9,10),Y)
def mapbase():
 poly([(1,3),(5,2),(9,4),(14,2),(14,12),(9,14),(5,12),(1,14)],LG)
 ln([(5,3),(5,11)],SH);ln([(9,5),(9,13)],SH)
 ln([(2,10),(4,7),(7,8),(10,5),(13,7)],B)
def trail(x=2,y=11):
 ln([(x,y),(x+2,y-2),(x+4,y-2),(x+6,y-5),(x+9,y-5)],O,1)
def pack(c=G):
 poly([(4,3),(11,3),(13,6),(13,14),(2,14),(2,6)],c);rect((6,0,9,3),SH);rect((3,7,12,10),BR);rect((5,9,10,13),c);ln([(4,4),(10,4)],GH if c==G else RH)
def wheel(x=2,y=2,r=11):
 ell((x,y,x+r,y+r),SH);ell((x+2,y+2,x+r-2,y+r-2),None,K)
 cx=x+r//2;cy=y+r//2;ln([(cx,y+2),(cx,cy),(x+r-2,cy)],DH);ln([(x+2,cy),(cx,cy),(cx,y+r-2)],DH);ell((cx-1,cy-1,cx+1,cy+1),W)
def ring(x=1,y=2):
 ell((x,y,x+11,y+11),R);ell((x+3,y+3,x+8,y+8),None,K)
 for a in [(x+4,y+1,x+7,y+3),(x+4,y+8,x+7,y+10),(x+1,y+4,x+3,y+7),(x+8,y+4,x+10,y+7)]:rect(a,W,None)
def compass(x=1,y=1):
 ell((x,y,x+13,y+13),DH);ell((x+2,y+2,x+11,y+11),B)
 poly([(x+7,y+3),(x+9,y+8),(x+4,y+10)],W);poly([(x+7,y+3),(x+9,y+8),(x+6,y+7)],R)
def plate(y=8,c=G):
 ell((1,y-2,14,y+5),DH);ell((3,y-1,12,y+4),W)
 poly([(4,y),(7,y-1),(8,y+2),(5,y+3)],c);ell((8,y,11,y+3),O)
def key(x=2,y=2,c=Y):
 ell((x,y,x+6,y+6),c);ell((x+2,y+2,x+4,y+4),None,K)
 poly([(x+5,y+4),(14,11),(14,14),(11,14),(11,12),(8,12),(8,10),(x+3,y+6)],c)
def wrench(x=0,y=0):
 poly([(9+x,1+y),(12+x,0+y),(12+x,3+y),(14+x,4+y),(15+x,2+y),(15+x,6+y),(12+x,8+y),(10+x,7+y),(3+x,14+y),(1+x,14+y),(0+x,12+y),(8+x,4+y)],DH)
 ln([(2+x,12+y),(9+x,5+y)],W)
def folder(c=Y):
 poly([(1,3),(7,3),(9,5),(14,5),(14,13),(1,13)],c);rect((2,6,13,12),OH);ln([(3,7),(12,7)],YH)
def crate(x=1,y=3):
 poly([(x,y+2),(x+6,y),(x+13,y+3),(x+13,y+10),(x+6,y+12),(x,y+9)],O)
 poly([(x+1,y+2),(x+6,y+1),(x+12,y+3),(x+6,y+5)],Y)
 poly([(x+1,y+4),(x+5,y+6),(x+5,y+10),(x+1,y+8)],OH,None)
 ln([(x+7,y+6),(x+12,y+4)],BR)
def bus(c=Y):
 poly([(1,4),(3,2),(12,2),(14,4),(14,12),(1,12)],c);rect((3,4,12,7),BH);ln([(7,4),(7,7)],K);rect((3,8,12,10),OH);ell((2,10,6,14),SH);ell((10,10,14,14),SH)
def house():
 poly([(0,6),(7,0),(15,6),(13,7),(13,14),(2,14),(2,7)],BR)
 poly([(2,6),(7,2),(13,6)],R);rect((3,7,12,13),OH);rect((6,9,9,14),SH);rect((3,8,5,10),BH)
def plant():
 poly([(4,8),(12,8),(11,14),(5,14)],O)
 ln([(8,8),(8,3)],G,2);leaf(3,2);leaf(8,0);ln([(5,9),(10,9)],OH)
# Each actual native raster is assembled independently from defined silhouette primitives and hand placed pixels.
for id in ['knife','allergens','pantry','sauce','propagate','compost','soil','energy','waste','tripplan','relocate','weather','shelter','multiday','cycling','drivetheory','cyclefix','tripaccess','hazard','medlist','healthvisit','remoteaid','waterhazard','infection','carehandover','payslip','insurance','consumer','contract','debt','accessplan','event','move','repairdecision','gardenwater','foodscale']:
 start()
 if id=='knife':
  rect((1,6,14,14),O);ln([(2,7),(13,7)],OH);ln([(3,11),(11,11)],BR);poly([(1,7),(7,1),(14,1),(12,5),(8,7)],DH);ln([(7,2),(12,2)],W);poly([(1,7),(5,7),(6,9),(2,12),(0,10)],SH);rect((10,9,12,11),G);rect((11,12,13,13),RH)
 elif id=='allergens':
  poly([(3,1),(10,1),(14,5),(14,14),(1,14),(1,4)],Y);ell((5,3,7,5),K);poly([(8,6),(13,12),(3,12)],W);ln([(8,8),(8,10)],R);px(8,11,R)
 elif id=='pantry':
  rect((1,1,14,14),BR);rect((2,2,13,7),OH,None);rect((2,9,13,13),OH,None);rect((3,3,5,7),G,None);rect((7,4,10,7),R,None);rect((11,2,12,7),BH,None);rect((3,10,7,13),Y,None);rect((9,10,12,13),W,None);ln([(2,1),(13,1)],OH);ln([(2,8),(13,8)],K)
 elif id=='sauce':
  poly([(1,6),(10,6),(11,10),(8,13),(3,13),(1,10)],SH);ell((1,4,11,8),O);ln([(3,5),(8,5)],OH);poly([(10,8),(14,3),(15,3),(15,6),(11,10)],BR);ln([(3,9),(3,11),(6,12)],DH)
 elif id=='propagate': plant();rect((1,8,4,13),BR);ln([(2,7),(2,3)],G);leaf(0,1)
 elif id=='compost':
  rect((2,5,13,14),G);poly([(1,5),(3,2),(12,2),(14,5)],GH);ln([(3,7),(12,7)],SH);ln([(3,10),(12,10)],SH);rect((5,11,10,14),BR);leaf(5,6)
 elif id=='soil':
  poly([(2,11),(2,7),(5,5),(10,10),(10,14),(4,14)],BR);ln([(3,10),(5,8),(7,9)],OH);poly([(7,10),(10,3),(12,1),(14,2),(13,5),(10,7),(9,11)],DH);rect((12,1,14,3),O);px(5,12,Y);px(7,12,OH)
 elif id=='energy':
  rect((3,1,12,14),SH);rect((4,2,11,6),BH);ln([(5,4),(10,4)],B);poly([(8,7),(5,10),(8,10),(6,14),(11,9),(8,9)],Y);px(4,12,RH)
 elif id=='waste':
  for x,y,c in [(0,6,B),(5,3,G),(10,5,O)]:
   rect((x,y,x+4,13),c);rect((x,y-1,x+4,y),DH);ln([(x+1,y+2),(x+1,11)],W)
 elif id=='tripplan': doc();mapbase();trail(2,10);rect((10,1,14,5),Y);check(9,8)
 elif id=='relocate': mapbase();compass(5,4);px(5,6,R)
 elif id=='weather':
  ell((1,1,8,8),Y);ell((5,4,12,11),DH);ell((1,6,8,12),W);ell((9,5,14,11),DH);rect((3,9,13,11),DH,None);ln([(4,12),(3,14)],BH);ln([(8,12),(7,14)],BH);ln([(12,12),(11,14)],BH)
 elif id=='shelter': tent(G);ln([(2,12),(0,15)],K);ln([(13,12),(15,15)],K);px(0,15,Y);px(15,15,Y)
 elif id=='multiday': pack();rect((11,5,14,11),BH);ln([(13,6),(13,9)],W);rect((3,0,5,4),Y)
 elif id=='cycling':
  poly([(1,8),(2,4),(6,1),(11,2),(14,6),(14,10),(9,10),(7,8),(3,10),(1,10)],B);ln([(4,4),(7,2),(10,3)],BH);ln([(6,5),(9,5),(11,7)],K,2);poly([(2,10),(5,12),(8,11),(11,12),(13,10),(12,14),(5,14)],SH)
 elif id=='drivetheory':
  rect((7,5,8,15),SH);poly([(7,0),(14,6),(7,12),(0,6)],Y);ln([(4,7),(7,4),(10,7)],K,2);ln([(7,5),(7,9)],K);ln([(2,6),(7,1),(11,5)],YH)
 elif id=='cyclefix': wheel(1,1,13); wrench()
 elif id=='tripaccess': bus(B);ell((5,7,10,12),W);ell((7,8,9,10),B);poly([(8,3),(10,3),(10,6),(13,6),(13,8),(9,8),(8,6)],W);px(9,2,W)
 elif id=='hazard':
  rect((3,1,12,14),R);rect((4,3,11,9),SH);ln([(5,4),(10,4)],DH);cross(5,5,W);rect((6,11,9,12),DH);ln([(5,4),(7,6),(10,4)],BH);ln([(2,1),(1,0)],Y);ln([(13,1),(14,0)],Y)
 elif id=='medlist': doc();lines(3,7,3);poly([(8,1),(11,1),(14,4),(14,6),(11,8),(8,5)],R);rect((9,2,11,4),W,None);px(11,5,W)
 elif id=='healthvisit': folder(B);doc(4,1,10,12);lines(5,6,2);cross(9,3,R);check(8,9)
 elif id=='remoteaid': pack(R);rect((6,6,9,12),W,None);rect((4,8,11,10),W,None);poly([(0,11),(2,7),(4,11)],DH)
 elif id=='waterhazard': ring(1,1);ln([(12,10),(15,14)],BR,2);ln([(12,10),(15,14)],OH)
 elif id=='infection':
  poly([(8,0),(14,3),(14,10),(8,15),(2,10),(2,3)],B);poly([(4,6),(12,6),(12,10),(10,12),(4,12)],W);ln([(5,7),(10,7)],BH);ell((9,2,11,4),BH);px(5,4,W)
 elif id=='carehandover': rect((3,2,12,14),BR);rect((4,3,11,13),W);rect((5,1,10,4),DH);lines(5,7,3,4);rect((9,6,11,12),R,None);rect((7,8,13,10),R,None)
 elif id=='payslip': doc();lines(3,6,4,5);coin(9,8);ln([(3,3),(6,3)],G)
 elif id=='insurance':
  poly([(1,8),(2,4),(6,1),(10,1),(14,4),(15,8),(11,7),(9,8),(6,7),(4,8)],B);ln([(3,4),(6,2),(10,2)],BH);ln([(8,8),(8,13),(10,14),(12,13)],SH,2);coin(1,9)
 elif id=='consumer':
  poly([(2,1),(12,1),(12,13),(10,15),(8,13),(6,15),(4,13),(2,15)],W);lines(4,3,4,6);rect((9,8,14,10),O);rect((10,6,13,8),BR);rect((8,11,14,13),R)
 elif id=='contract': doc();lines(3,7,3);poly([(9,8),(10,3),(14,0),(15,3),(12,7)],W);ln([(14,2),(7,13)],BR,2);px(7,13,K)
 elif id=='debt':
  rect((1,2,10,14),R);rect((3,3,9,13),W);lines(4,5,4,4);coin(9,9);ln([(8,2),(11,4),(14,1)],G,2)
 elif id=='accessplan': house();key(8,7)
 elif id=='event':
  rect((1,5,14,14),O);ln([(2,7),(13,7)],OH);rect((2,1,13,5),W);rect((4,0,5,2),SH);rect((10,0,11,2),SH);rect((4,8,6,11),G);rect((7,8,9,11),B);rect((10,8,12,11),R)
 elif id=='move': crate();poly([(5,5),(8,4),(10,5),(8,6),(8,12),(6,11)],YH);ln([(10,11),(12,10)],W)
 elif id=='repairdecision':
  poly([(0,5),(6,1),(12,5),(12,11),(5,14),(0,9)],Y);ell((3,4,5,6),K);wrench()
 elif id=='gardenwater':
  poly([(3,5),(10,5),(12,8),(11,14),(4,14)],B);ell((9,4,15,11),BH);ell((10,6,13,9),None,K);poly([(3,8),(0,4),(0,2),(3,2),(5,8)],DH);ln([(5,6),(9,6)],BH);px(1,12,BH);px(0,14,BH)
 elif id=='foodscale':
  rect((2,10,13,14),SH);rect((5,11,10,13),BH);ell((1,2,14,7),DH);poly([(1,5),(4,10),(11,10),(14,5)],W);ell((3,3,12,6),Y);px(5,4,YH)
 save('r-def-'+id)
# Distinct improved prior 34, all previously approved frames remain untouched.
for id in ['meal','threecourse','baking','cuisine','knots','navigation','camp','sew','diy','build','grow','drive','bike','firstaid','water','budget','admin','safefood','banquet','compass','orienteer','tools','garment','preserve','gardenplan','cpr','prepared','transit','repairreuse','household','carcare','waterstop','accountcare','foodcontrol']:
 start()
 if id=='meal': plate(9,G);ell((6,1,10,5),O);ln([(2,1),(2,5),(3,5),(3,1)],DH);ln([(3,5),(3,9)],SH)
 elif id=='threecourse':
  for y,c in [(0,G),(5,O),(10,R)]:ell((2,y,13,y+5),W);ell((5,y+1,10,y+4),c)
 elif id=='baking':
  poly([(1,9),(2,5),(6,2),(11,2),(14,6),(14,11),(10,14),(2,13)],O);poly([(3,7),(6,3),(11,3),(13,6),(11,10),(5,10)],Y);ln([(6,4),(4,7)],BR);ln([(9,4),(7,7)],BR);ln([(12,5),(10,8)],BR)
 elif id=='cuisine': ell((1,1,14,14),B);poly([(2,3),(5,2),(7,5),(5,7),(2,6)],G);poly([(8,6),(13,4),(14,8),(10,12),(8,10)],GH);ln([(0,8),(15,8)],DH);rect((4,12,11,14),O)
 elif id=='knots':
  ln([(2,14),(4,9),(11,3),(14,5),(13,9),(7,11),(3,7),(6,2),(10,1),(12,4),(8,8),(9,12),(14,14)],K,4);ln([(2,14),(4,9),(11,3),(14,5),(13,9),(7,11),(3,7),(6,2),(10,1),(12,4),(8,8),(9,12),(14,14)],O,2);px(8,7,YH);px(4,6,OH)
 elif id=='navigation': mapbase();trail(2,11);poly([(9,5),(14,3),(12,8),(11,6)],R);px(3,11,Y)
 elif id=='camp': tent();ell((10,1,14,5),YH);ell((11,0,14,3),None,None);px(2,1,W);px(5,0,W)
 elif id=='sew':
  poly([(2,13),(13,1),(14,1),(15,2),(3,14),(1,14)],DH);px(13,2,K);ln([(2,13),(1,9),(4,6),(7,7),(8,11),(6,13),(8,15)],R,1);ell((8,9,14,15),R);rect((10,10,12,14),RH)
 elif id=='diy': wrench();rect((1,3,6,7),O);ln([(3,4),(5,4)],OH)
 elif id=='build':
  rect((1,3,14,5),O);rect((2,6,4,13),BR);rect((11,6,13,13),BR);rect((4,7,11,9),OH);ln([(2,4),(13,4)],YH);rect((5,0,10,2),Y);px(6,1,K);px(8,1,K)
 elif id=='grow': plant();ell((9,5,14,10),R);px(11,6,RH)
 elif id=='drive':
  rect((1,2,14,13),DH);rect((2,3,13,5),B);ell((3,6,6,9),O);rect((2,9,7,11),B);lines(8,7,3,5)
 elif id=='bike':
  wheel(1,6,8);wheel(8,6,7);ln([(4,10),(7,4),(11,10),(4,10),(8,6)],R,1);ln([(7,4),(4,4)],SH);ln([(9,4),(11,10),(12,2)],SH);ln([(11,2),(14,2)],SH)
 elif id=='firstaid': toolbox();rect((6,7,9,12),W,None);rect((4,9,11,10),W,None)
 elif id=='water': ring(2,2);ln([(0,12),(3,10),(6,12),(9,10),(13,12),(15,10)],BH);ln([(0,14),(3,12),(6,14),(9,12),(13,14),(15,12)],B)
 elif id=='budget':
  rect((1,1,9,14),G);rect((3,3,8,12),W);lines(4,5,3,3);coin(9,8);coin(10,4)
 elif id=='admin': folder();doc(4,1,9,11);lines(5,6,3,4)
 elif id=='safefood':
  rect((1,5,14,13),B);rect((1,4,14,6),BH);rect((6,1,9,4),SH);rect((3,7,12,11),W);check(5,7)
 elif id=='banquet':
  rect((1,5,14,12),O);rect((2,6,13,10),W);rect((1,12,3,14),BR);rect((12,12,14,14),BR)
  for x in [3,7,11]:ell((x,4,x+2,6),Y);ell((x,9,x+2,11),G)
 elif id=='compass': compass()
 elif id=='orienteer': mapbase();poly([(10,1),(14,1),(14,7),(8,7),(8,4)],W);poly([(10,1),(14,1),(14,7)],O);ln([(8,7),(8,14)],K)
 elif id=='tools': toolbox(O);poly([(1,6),(4,2),(5,3),(3,7)],DH);poly([(10,6),(13,0),(14,1),(12,7)],SH)
 elif id=='garment':
  poly([(1,3),(5,1),(7,4),(9,4),(11,1),(15,3),(13,8),(11,7),(11,14),(4,14),(4,7),(2,8)],B);ln([(5,2),(7,5),(9,5),(11,2)],BH);ln([(5,9),(5,12)],BH)
 elif id=='preserve':
  rect((3,1,12,3),SH);poly([(3,4),(12,4),(13,7),(13,14),(2,14),(2,7)],BH);rect((4,6,11,12),W);ell((5,7,9,11),R);px(5,8,RH);leaf(8,5)
 elif id=='gardenplan':
  poly([(1,9),(7,6),(14,9),(14,13),(7,15),(1,13)],BR);ln([(2,10),(7,8),(13,10)],OH);leaf(2,2);leaf(7,1);leaf(10,4);ln([(4,6),(4,9)],G);ln([(9,5),(9,9)],G)
 elif id=='cpr':
  poly([(7,14),(1,8),(1,4),(4,1),(7,4),(10,1),(14,3),(15,7),(11,12)],R);ln([(2,7),(5,7),(6,4),(8,11),(10,7),(14,7)],W)
 elif id=='prepared': toolbox(B);rect((2,9,5,13),W);cross(2,8,R);rect((10,8,12,12),Y);poly([(5,2),(10,2),(10,5),(5,5)],SH)
 elif id=='transit': bus(G);rect((0,0,5,2),SH);px(3,1,YH)
 elif id=='repairreuse':
  poly([(1,7),(1,3),(5,1),(9,3),(7,4),(5,3),(3,5),(3,7)],G);poly([(8,1),(13,3),(14,6),(11,9),(11,6),(12,5),(9,4)],GH);poly([(14,9),(12,13),(8,15),(4,13),(6,10),(7,12),(11,11)],G);rect((5,5,10,10),O);ln([(5,5),(10,5)],OH)
 elif id=='household': house();rect((10,8,14,14),W);lines(10,9,2,4)
 elif id=='carcare': car(B);check(9,2)
 elif id=='waterstop':
  poly([(2,3),(10,3),(13,6),(13,10),(10,10),(10,7),(2,7)],DH);rect((5,1,8,4),R);rect((3,0,10,1),R);ln([(3,4),(9,4),(11,6)],W);poly([(11,11),(9,14),(11,15),(13,14)],BH)
 elif id=='accountcare': key();rect((1,9,8,15),SH);poly([(2,9),(2,5),(6,5),(7,9)],DH);px(4,12,Y)
 elif id=='foodcontrol':
  rect((5,1,10,10),W);ell((3,8,12,15),R);rect((7,3,8,12),RH,None);ln([(9,3),(10,3)],SH);ln([(9,6),(10,6)],SH);poly([(12,0),(13,3),(15,4),(13,5),(12,8),(11,5),(9,4),(11,3)],BH)
 save('r-'+id)
# native and nearest-neighbour enlarged sheet with readable captions
j=json.load(open(P+'/docs/definitive/practical.json'))
ids=list(j['parents'])
names={a['id']:a['title'] for a in j['additions']}
names.update({a['id']:a['title'] if 'title' in a else a['id'] for a in j['audit']})
for scale in (1,5):
 cw=118 if scale==5 else 118; ch=111 if scale==5 else 42
 cols=7;rows=math.ceil(len(ids)/cols)
 sheet=Image.new('RGB',(cw*cols,ch*rows),'#34353b'); dr=ImageDraw.Draw(sheet)
 for n,id in enumerate(ids):
  sprite=Image.open(OUT+'/'+id+'.png').convert('RGBA')
  assert sprite.size==(16,16)
  sprite=sprite.resize((16*scale,16*scale),Image.Resampling.NEAREST)
  x=(n%cols)*cw;y=(n//cols)*ch
  sheet.paste(sprite,(x+(cw-16*scale)//2,y+2),sprite)
  label=id.removeprefix('r-def-').removeprefix('r-')
  dr.text((x+3,y+16*scale+6),label,fill=W)
 sheet.save(P+'/docs/definitive/practical-contact-'+str(scale)+'x.png')
print('Rendered 70 practical PNGs + native and enlarged sheets')
