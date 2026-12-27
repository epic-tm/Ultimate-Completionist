"""Generate original native 16×16 RGBA server icons with no external artwork."""
import struct,zlib,pathlib,random
root=pathlib.Path(__file__).parent/'assets'
def png(name,pixels):
    def chunk(t,p):return struct.pack('>I',len(p))+t+p+struct.pack('>I',zlib.crc32(t+p)&0xffffffff)
    h=len(pixels);w=len(pixels[0]); raw=b''.join(b'\x00'+bytes(v for pixel in row for v in pixel) for row in pixels)
    (root/(name+'.png')).write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',w,h,8,6,0,0,0))+chunk(b'IDAT',zlib.compress(raw))+chunk(b'IEND',b''))
def sprite(name,rows,pal):
    assert len(rows)==16 and all(len(r)==16 for r in rows),(name,[len(r) for r in rows])
    palette={'.':(0,0,0,0),'#':(16,19,21,255),**{c:tuple(bytes.fromhex(h))+(255,) for c,h in pal.items()}}
    png(name,[[palette[c] for c in row] for row in rows])
sprite('world',[
'................',
'......####......',
'....##bbbb##....',
'...#bBLLLbbb#...',
'..#bBLLBBbggb#..',
'.#bbBLLBbbgggb#.',
'.#bBLBbbbLgggb#.',
'.#bbbbbbLgggBb#.',
'.#ggbbbbbgggBb#.',
'.#ggggbbbbBbbb#.',
'.#BgggggbBBbbb#.',
'..#BgggBBBBbb#..',
'...#BBBBbbbb#...',
'....##bbbb##....',
'......####......',
'................'],{'b':'2e6b96','B':'234b73','g':'4c9860','L':'84ba70'})
sprite('memory',[
'................',
'...########.....',
'...#LLLLLL#.....',
'...#LwLLL#####..',
'...#LLLLL#WWWW#.',
'...#L####WWrWW#.',
'...#L#bb#WrrrW#.',
'...#L#bb#WrrrW#.',
'...#L#bb#WWrWW#.',
'...#L#bb#WWWWW#.',
'...#L#bb#WWWWW#.',
'...##bbbb#WWWW#.',
'....######WWwW#.',
'.........######.',
'................',
'................'],{'L':'bfa46b','w':'eee5ce','b':'675a43','W':'e6dfc9','r':'b94446'})
sprite('maths',[
'................',
'..############..',
'..#cccccccccc#..',
'..#cggggggggc#..',
'..#cgvvvvvvgc#..',
'..#cggggggggc#..',
'..#cccccccccc#..',
'..#ctt#tt#ttc#..',
'..#ctt#tt#ttc#..',
'..#c########c#..',
'..#ctt#tt#ttc#..',
'..#ctt#tt#ttc#..',
'..#cccccccccc#..',
'..############..',
'................',
'................'],{'c':'858b90','g':'254943','v':'a9d2a0','t':'b6b9b8'})
sprite('reflex',[
'................',
'......####......',
'....##rrrr##....',
'...#rrWWWWrr#...',
'..#rWWrrrrWWr#..',
'.#rWrr####rrWr#.',
'.#rWr#yyyy#rWr#.',
'.#rWr#yLLy#rWr#.',
'.#rWr#yLLy#rWr#.',
'.#rWr#yyyy#rWr#.',
'.#rWrr####rrWr#.',
'..#rWWrrrrWWr#..',
'...#rrWWWWrr#...',
'....##rrrr##....',
'......####......',
'................'],{'r':'b34547','W':'d4d0bf','y':'d3a847','L':'f3d16b'})
sprite('typing',[
'................',
'................',
'...##########...',
'..#llllllllll#..',
'.#llssssssssll#.',
'.#lssksksksssl#.',
'.#lskksksksssl#.',
'.#lskskskskssl#.',
'.#lsskkkkkkssl#.',
'.#lssssssssssl#.',
'.#llllllllllll#.',
'.##############.',
'................',
'................',
'................',
'................'],{'l':'adb2b4','s':'73777a','k':'35393a'})
sprite('knowledge',[
'................',
'................',
'.######..######.',
'.#llll####llll#.',
'.#lwwl#gg#lwwl#.',
'.#lwwl#gg#lwwl#.',
'.#lggl#gg#lggl#.',
'.#lwwl#gg#lwwl#.',
'.#lwwl#gg#lwwl#.',
'.#lggl#gg#lggl#.',
'.#lwwl#gg#lwwl#.',
'.#llll#gg#llll#.',
'.######gg######.',
'......####......',
'................',
'................'],{'l':'b9aa89','w':'e5d9bb','g':'8d6949'})
r=random.Random(93031);png('stone',[[((v:=r.choice([35,38,39,39,42,45,47])),v,v,255) for x in range(16)] for y in range(16)])
skins=['bc835b','e9b48c','805034','db9a74','f2c99e','a46c4b']
hairs=['402820','151b1e','b77e39','713425','d1af72','34322f']
shirts=['597c93','a65b53','678a57','b28b47','777098','607b73']
for i in range(12):
    skin=tuple(bytes.fromhex(skins[i%6]))+(255,)
    hair=tuple(bytes.fromhex(hairs[(i*5)%6]))+(255,)
    shirt=tuple(bytes.fromhex(shirts[(i*3+i//3)%6]))+(255,)
    edge=(20,21,23,255); eyes=(38,36,32,255); background=(43,46,48,255)
    a=[[background for _ in range(16)] for _ in range(16)]
    def rect(x,y,w,h,c):
        for yy in range(y,min(16,y+h)):
            for xx in range(x,min(16,x+w)):a[yy][xx]=c
    rect(3,2,10,10,edge);rect(4,3,8,8,skin);rect(2,12,12,4,edge);rect(3,13,10,3,shirt);rect(7,11,2,2,skin)
    if i%4==0:rect(4,2,8,3,hair);rect(4,5,2,3,hair)
    elif i%4==1:rect(4,2,8,3,hair);rect(10,4,2,5,hair)
    elif i%4==2:rect(3,2,10,3,hair);rect(3,5,2,5,hair);rect(11,5,2,5,hair)
    else:rect(5,2,6,2,hair);rect(4,4,8,1,hair);rect(7,1,3,2,hair)
    rect(6,7,1,1,eyes);rect(9,7,1,1,eyes);rect(7,9,2,1,(111,54,49,255))
    if i>=6:rect(5,6,3,1,eyes);rect(9,6,3,1,eyes);rect(8,7,1,1,eyes)
    png(f'face-{i}',a)
