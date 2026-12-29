"""Exactly ten original native review-only icons. Six designs retained from blind-recognized artwork; four focused concept/semantic revisions. Each string is a row of 16 source pixels."""
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).parent
ART={}
ART['p-run1']=({'a': '#293239', 'b': '#9e9d8a', 'c': '#394957', 'd': '#e0d9ba', 'e': '#344850', 'f': '#416f83', 'g': '#a0cdd1', 'h': '#86a8b0', 'i': '#e5e3cc', 'j': '#6097b0', 'k': '#54594f', 'l': '#b3b5ab', 'm': '#b0c1ba'},
[
'................',
'................',
'................',
'................',
'.....a..........',
'..aaecaa........',
'..fcfeee........',
'.afgiiiee.......',
'.afgjliiia......',
'.cfjgjjlllaaaa..',
'accjggggleeemha.',
'acccfffjfehhhmh.',
'.bddddcccchhddba',
'.bbbbbddddddbbb.',
'...kkbbkkbbkkaa.',
'................',
])
ART['p-marathon']=({'a': '#601c11', 'b': '#714111', 'c': '#b57819', 'd': '#e5a71a', 'e': '#ffce3c', 'f': '#b52916', 'g': '#e45f36', 'h': '#ffe765', 'i': '#fff5b2', 'j': '#f39257'},
[
'...aaaaa.aaaa...',
'...affga.agfa...',
'....agfaagjfa...',
'....affgaagfa...',
'....aafgagffa...',
'.....abiebfa....',
'.....bbbbbba....',
'....bchhhdcb....',
'...bciihddecb...',
'...chddeehedc...',
'..bchddeedcecb..',
'..bcddccddcecb..',
'...ccddcdddecb..',
'...bbddeeeecb...',
'.....beecccb....',
'......bbbb......',
])
ART['m-deck']=({'a': '#fffcef', 'b': '#7e7b73', 'c': '#e1dfd5', 'd': '#332f30', 'e': '#b9b8af', 'f': '#b21417', 'g': '#df342c'},
[
'................',
'....bbbb........',
'...baaaabb......',
'..baaaaaceb.....',
'.bafgfaaceb.....',
'.bagffaabbbbb...',
'.bcafaabaaaaab..',
'..bcaabaaaaaceb.',
'..bcabadaaaaceb.',
'...cbbaadddaceb.',
'...bbaaddddaceb.',
'....baaaddaaceb.',
'....bcaadaaaceb.',
'.....bcaaadaceb.',
'.....beccccceb..',
'......bbbbbbb...',
])
ART['i-countries']=({'a': '#70633e', 'b': '#e0d1a2', 'c': '#ac9d63', 'd': '#75a14f', 'e': '#89a85b', 'f': '#5796b6', 'g': '#fff1c8', 'h': '#527842', 'i': '#8fc5d1', 'j': '#9b9d70', 'k': '#b0c37f'},
[
'................',
'..............a.',
'....a.......agca',
'..aacaaaaaaggbba',
'acgggjccccgbdfba',
'agbkejbbbbbkkdba',
'abehkjfidddhddba',
'abeeejeidhhdddba',
'abeeeeffdddkdiba',
'abehhffififddfba',
'abeeefbbbbidbcca',
'abfefjcccccbcaaa',
'abfbbbaaaaacaa..',
'acbcca.....a....',
'aacaa...........',
'..a.............',
])
ART['c-paint']=(
{'o': '#603a15', 'd': '#985d25', 'b': '#c5914d', 'h': '#e6b974', 'r': '#b92820', 'R': '#ed5740', 'u': '#2c53a0', 'U': '#5488d8', 'g': '#507f2d', 'G': '#82b545', 'y': '#e0ad26', 'Y': '#ffe267'},
[
"................",
"................",
".....oooooo.....",
"...oohhhhbboo...",
"..obhRRhUUubbo..",
".obhRRrUUubbbbo.",
".obhbbbbbbbbdbo.",
".obGGgbbbooobdo.",
".obhGgYybo..obo.",
".obbbbyybo..odo.",
"..odbbbbbooodo..",
"...odddddddoo...",
"....ooooooo.....",
"................",
"................",
"................",
])
ART['t-circuit']=({'a': '#19382b', 'b': '#50855a', 'c': '#24302e', 'd': '#2a533b', 'e': '#424c48', 'f': '#626e66', 'g': '#346049', 'h': '#78b477', 'i': '#80a26b', 'j': '#cbd1cb', 'k': '#79332b', 'l': '#b1b5a0', 'm': '#ce5141', 'n': '#f78a6d', 'o': '#d5bb78'},
[
'................',
'.........a......',
'.......ahha.....',
'.....ahhbbjka...',
'....hiibcbbnmk..',
'..hhibccfcckmkba',
'ahjijffffffekbga',
'abbblefffeeelgda',
'abobcceeeeejcda.',
'abbiilcceclcga..',
'adgbbbjccldga...',
'.addbbbbcdd.....',
'..aaddbdga......',
'....agdga.......',
'.....aga........',
'......a.........',
])
ART['r-knots']=({'a': '#503418', 'b': '#c49354', 'c': '#94612e', 'd': '#e0b87b', 'e': '#a6763c', 'f': '#f0d19a'},
[
'................',
'...aaaaaaa......',
'..abfdfdcca.....',
'..adbcbcdebaa...',
'.abf....e.fca...',
'.abbee.....baa..',
'.abeb.....bcca..',
'.accbbb..acca...',
'..acccadfdaaa...',
'...aaaaabefba...',
'.......aebbba...',
'.......abccaa...',
'.......acda..db.',
'.......aabdbdeba',
'.........acebbb.',
'..........aaaaa.',
])
# Swimming goggles, seen face-on, NOT two dangling lenses.
# Two horizontal eye cups, small solid nose bridge and head strap tabs
# at outer ends. The rear elastic band stays flat behind the lenses.
ART['p-swim1']=(
{'o':'#123047','d':'#1c5277','m':'#247a9c','c':'#2eabc7','l':'#58d3d9','w':'#caffee','g':'#495970','s':'#718598'},
[
"................",
"................",
"................",
"..oooo....oooo..",
".godddo..odddog.",
"godlccdooodlcdo g".replace(" ",""),
"odlccc dggdclccdo".replace(" ",""),
"odcwccdoo dcwccdo".replace(" ",""),
"odcmmddoodcmmddo",
".odmmdo..odmmdo.",
"..oooo....oooo..",
"................",
"................",
"................",
"................",
"................",
])
# Single palm-support training glove: separated fingertips, left thumb, padded palm and red cuff.
ART['p-push10']=(
{'o': '#29282d', 'd': '#3e444d', 'g': '#56616d', 'h': '#879096', 's': '#b4bfc0', 'r': '#b53a28', 'R': '#e56b40', 'a': '#6d2119'},
[
"................",
".......oo.......",
"....oo.og.oo....",
"....og.oh.og.oo.",
"....og.og.og.og.",
"....ohogogog.og.",
"..ooogggggggggo.",
".ogoghhggghgggo.",
".ogghhggghhgggo.",
".oggggddgggggdo.",
"..ogdggdggggdo..",
"...odggggggdo...",
"....odddddoo....",
".....oRrrrao....",
".....orrrrao....",
".....oooooo.....",
])
# Handheld radio transceiver: obvious top aerial and channel knob;
# display with a separated dot and dash, speaker grille below.
ART['k-morse']=(
{'o':'#22282e','d':'#3e424b','g':'#555d68','h':'#89929a','s':'#b5bdbe','b':'#234036','l':'#a0d494','m':'#73b477','k':'#35443d','r':'#c84c37'},
[
"................",
".....oo.........",
".....ho.........",
".....go..ooo....",
".....go..hooo...",
"....oooooogo o...".replace(" ",""),
"....ohgggggdo...",
"....ogmlmmgdo...",
"....ogk lkkgdo...".replace(" ",""),
"....ogmmmmgdo...",
"....ogggggrdo...",
"....ogsssggdo...",
"....ogdgdggdo...",
"....ogsssggdo...",
"....oggggggdo...",
"....ooooooooo...",
])
def main(out):
  out.mkdir(parents=True,exist_ok=True)
  for id,(palette,rows) in ART.items():
    assert len(rows)==16,(id,len(rows));im=Image.new('RGBA',(16,16));pixels=im.load()
    for y,row in enumerate(rows):
      assert len(row)<=16,(id,y,row,len(row))
      for x,ch in enumerate(row):
       if ch!='.':
        assert ch in palette,(id,y,ch,row)
        rgb=bytes.fromhex(palette[ch].lstrip('#'));pixels[x,y]=(*rgb,255)
    im.save(out/(id+'.png'))
if __name__=='__main__':
 import argparse
 parser=argparse.ArgumentParser(description='Reproduce only the ten approved original native pixel matrices in a requested test directory')
 parser.add_argument('--out',required=True,type=Path)
 main(parser.parse_args().out)
