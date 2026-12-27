"""Original 16x16 assets, each pixel intentional; no game art sourced."""
from PIL import Image
from pathlib import Path
palette={'X':'#171717','a':'#777777','A':'#bcbcbc','w':'#f0efdd','g':'#8fae61','G':'#52743b','b':'#668ca5','B':'#304c66','y':'#e0c36f','Y':'#a47b3d','r':'#a6594c','R':'#733b37','s':'#b6a17a','S':'#6c5845','c':'#d7c6a5'}
patterns={
'atlas':["................","......XXXX......",".....XyyyyX.....","....XyyyyYYX....","...XyyyyYYyYX...","...XyXXyXXyYX...","...XyYXXYyyYX...","....XyyYyyyX....",".....XyYyyX.....","......XyyX......","......XyyX......",".....XyyyyX.....","....XYYYYYYX....","....XXXXXXXX....","................","................"],
'encyclopedia':["................","..XXXXXXXXXXXX..","..XcccXccccccX..","..XcwwXcwwwwcX..","..XcwwXcwwwwcX..","..XcaaXcaaaacX..","..XcwwXcwwwwcX..","..XcaaXcaaaacX..","..XcwwXcwwwwcX..","..XcccXccccccX..","..XcccXccccccX..","...XSXcXSSSSX...","....XXXXXXX.....","................","................","................"],
'handbook':["................","...XXXXXXXXX....","..XrrrRRRRRcX...","..XrcccrrrRcX...","..XrcyycrrRcX...","..XrcyYcrrRcX...","..XrcccrrrRcX...","..XrrrrrrrRcX...","..XrAAAArrRcX...","..XrrrrrrrRcX...","..XRrrrrrRRcX...","..XXcccccccXX...","...XXXXXXXXX....","................","................","................"],
'recall':["................","......XXXXXXX...",".....XbbbbbbX...","....XbbbbBbbX...","...XwwwwwwXbX...","..XcccccccXbX...","..XcaaaaacXbX...","..XcccccccXbX...","..XcaaacccXbX...","..XcccccccXbX...","..XcaaaaacXbX...","..XcccccccXXX...","..XXXXXXXXX.....","................","................","................"],
'games':["................","................","..XXXXXXXXXXXX..",".XbbbBBBBBBbbbX.",".XbXbbBBBBbXbbX.",".XXXbbbBBbyyybX.",".XbXbbbBbyyYybX.",".XbbbbbBbyyYybX.",".XbbbXXBBbyyybX.",".XbbX..XBBbbbbX.","..XX....XXXXXX..","................","................","................","................","................"],
'academics':["................","................","......XXXX......","....XXyyyyXX....","..XXyyyyyyyYXX..",".XyyyyyyyyyyyyX.","..XXyyYYYYYYXX..","....XXYYYYXX.X..",".....XAAAAAX.X..",".....XAAAAAX.X..","....XAAAAAAAXXX.","....XXXXXXXXX.X.","..............X.","................","................","................"],
'profile':["................",".....XXXXXX.....","....XssssssX....","....XswsswsX....","....XsXssXsX....","....XssssssX....","....XsSssSsX....",".....XssssX.....","......XXXX......","....XXaaaaXX....","...XaaAAaaAaX...","...XaAAAAAAaX...","...XaAAAAAAaX...","...XXXXXXXXXX...","................","................"],
'dailies':["................","....XXXXXXXX....","...XccYYYYccX...","...XccyyyyccX...","...XccYYYYccX...","...XccccccccX...","...XgXcaaaaaX...","...XgGccccccX...","...XgXcaaaaaX...","...XgGccccccX...","...XgXcaaaaaX...","...XccccccccX...","...XXXXXXXXXX...","................","................","................"],
}
dest=Path(__file__).parent/'icons'
dest.mkdir(exist_ok=True)
for name,rows in patterns.items():
    assert len(rows)==16 and all(len(r)==16 for r in rows),name
    im=Image.new('RGBA',(16,16))
    for y,row in enumerate(rows):
        for x,s in enumerate(row):
            if s!='.': im.putpixel((x,y),tuple(bytes.fromhex(palette[s][1:]))+(255,))
    im.save(dest/f'{name}.png')
