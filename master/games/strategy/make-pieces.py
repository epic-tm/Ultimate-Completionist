"""Original 16×16 pixel sprites, no third-party/franchise artwork."""
from PIL import Image,ImageDraw
from pathlib import Path
out=Path(__file__).parent/'pieces';out.mkdir(exist_ok=True)
patterns={
'pawn':[
'................','................','......OOOO......','.....OLLLMO.....','.....OLMMMO.....','......OOOO......','......OMMO......','.....OLLMMO.....','.....OLMMMO.....','....OLLMMMMO....','...OLLLMMMMMO...','...OOOOOOOOOO...','..OLLLLLMMMMMO..','..OOOOOOOOOOOO..','................','................'],
'knight':[
'................','.....OO.........','....OLMO.OO.....','....OLMOOLO.....','...OLLLMMMO.....','..OLLOMMMO......','..OLLLMMMO......','..OOOMMMMMO.....','.....OLMMMO.....','....OLMMMMO.....','...OLLMMMMMO....','...OOOOOOOOOO...','..OLLLLLMMMMMO..','..OOOOOOOOOOOO..','................','................'],
'bishop':[
'................','.......OO.......','......OLMO......','.....OLLMMO.....','.....OLMOMO.....','....OLL OMMO....','....OL OMMMO....','.....OOOOOO.....','......OMMO......','.....OLLMMO.....','....OLLMMMMO....','...OOOOOOOOOO...','..OLLLLLMMMMMO..','..OOOOOOOOOOOO..','................','................'],
'rook':[
'................','................','..OOO.OO.OOO....','..OLO.OO.OLO....','..OLLLLLMMMO....','..OOOOOOOOOO....','....OLMMMO......','....OLMMMO......','....OLMMMO......','...OLLMMMMO.....','...OLMMMMMO.....','...OOOOOOOOOO...','..OLLLLLMMMMMO..','..OOOOOOOOOOOO..','................','................'],
'queen':[
'................','..O....O....O...','.OLO..OLO..OLO..','.OOO..OOO..OOO..','..OLO.OMO.OMO...','..OLLOMMOMMO....','...OLLLLLMMO....','....OOOOOOO.....','.....OLMMO......','....OLLMMMO.....','...OLLMMMMMO....','...OOOOOOOOOO...','..OLLLLLMMMMMO..','..OOOOOOOOOOOO..','................','................'],
'king':[
'................','.......OO.......','.......LO.......','.....OOLLLO.....','.....OOOOOO.....','.......OO.......','...OOOOLMOOOO...','..OLLLLMMMMMMO..','..OLLLLMMMMMMO..','...OOOOOOOOOO...','....OLLMMMO.....','...OOOOOOOOOO...','..OLLLLLMMMMMO..','..OOOOOOOOOOOO..','................','................']}
palette={'w':{'O':'#302a25','L':'#fff0cf','M':'#c6af8a',' ':'#302a25'},'b':{'O':'#151719','L':'#78858d','M':'#343e47',' ':'#151719'}}
for name,rows in patterns.items():
 for side,pal in palette.items():
    img=Image.new('RGBA',(16,16));pixels=img.load()
    for y,row in enumerate(rows):
        if len(row)!=16:raise ValueError((name,y,len(row)))
        for x,c in enumerate(row):
            if c!='.':pixels[x,y]=tuple(bytes.fromhex(pal[c][1:]))+(255,)
    img.save(out/f'{side}-{name}.png')
# knight silhouette on mossy board: server icon
img=Image.new('RGBA',(16,16),'#232522');d=ImageDraw.Draw(img);d.rectangle((0,0,15,15),outline='#101010')
for y in range(1,15,4):
 for x in range(1,15,4):d.rectangle((x,y,min(x+3,14),min(y+3,14)),fill='#87906b' if ((x-1)//4+(y-1)//4)%2==0 else '#495540')
kn=Image.open(out/'w-knight.png');img.alpha_composite(kn);img.save(Path(__file__).parent/'strategy.png')
