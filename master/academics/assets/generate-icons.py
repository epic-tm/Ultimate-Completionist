from PIL import Image
from pathlib import Path
palette={'#':'#151515','a':'#5e6267','b':'#9a9ea4','c':'#d5d9de','g':'#e5ca73','r':'#b78777','t':'#8cb7c0','w':'#f3f3f3','s':'#91cc81'}
data={
'maths':["  #######       "," #ggcccc#       "," #ggcbbc#  ##   "," #ggcbwc# #ww#  "," #ggcccc##w##   "," #ggcbbc#w#     "," #ggcbwc##      "," #ggcccc#       "," #ggcbbc#       "," #ggcbwc#       "," #ggcccc#       "," #aaaaaa#       "," ########       "],
'physics':["       ##       ","   ## #gg# ##   ","  #tt# gg #tt#  "," #t  ##gg##  t# "," #t ## gg ## t# ","  #####gg#####  ","    # gggg #    ","  #####gg#####  "," #t ## gg ## t# "," #t  ##gg##  t# ","  #tt# gg #tt#  ","   ## #gg# ##   ","       ##       "],
'chemistry':["      ####      ","      #cc#      ","       ##       ","       ##       ","      #cc#      ","      #cc#      ","     #cccc#     ","    #cccccc#    ","   #tttttttt#   ","   #tsstttct#   ","  #tstttttctt#  ","  #ttttsttttt#  ","  ############  "],
'business':["     ######     ","     #aaaa#     ","  ############  ","  #ggbbggbbgg#  ","  #gbaaabaag#   ","  #bbbbbbbbbb#  ","  ####bbbb####  ","  #bb#gggg#bb#  ","  #bb######bb#  ","  #bbbbbbbbbb#  ","  #aaaaaaaaaa#  ","  ############  "],
'music':["      #######   ","      #cccc#    ","      #c###     ","      #c#       ","      #c#       ","      #c#       ","   ####c#       ","  #gggc#        "," #gcccc#        "," #gcccc#        ","  #####         "],
'english':[" ####   ####    "," #ccc###ccc#    "," #cbb#c#bbc#    "," #cwc#c#cwc#    "," #ccc#c#ccc#    "," #cbb#c#bbc#    "," #ccc#c#ccc#    "," #cbb#c#bbc#    "," #ccc#c#ccc#    "," #aaa###aaa#    ","  #### ####     "],
'irish':["  ############  ","  #ssssssssss#  ","  #sswwwwwwss#  ","  #sswsssswss#  ","  #sswsssswss#  ","  #sswwwwwwss#  ","  #sswsssswss#  ","  #sswsssswss#  ","  #ssssssssss#  ","  #####s######  ","      #s#       ","      ##        "]
}
for name,rows in data.items():
 im=Image.new("RGBA",(16,16)); y0=(16-len(rows))//2
 for y,row in enumerate(rows):
  for x,c in enumerate(row[:16]):
   if c in palette: im.putpixel((x,y+y0),tuple(bytes.fromhex(palette[c][1:]))+(255,))
 im.save(Path(__file__).parent/(name+".png"))
