#!/usr/bin/env python3
"""Materialize only authenticated visual UI assets and one non-musical click effect.

Source: Mojang Java 1.20.4 official version metadata and client distribution.
No music, full client archive, unrelated asset packs or account files are copied
into the repository. This script checks upstream hashes before extracting.
"""
from pathlib import Path
import urllib.request, json, hashlib, io, zipfile, tempfile
from PIL import Image
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

DEST=Path(__file__).resolve().parents[1]/'review/design-foundation/assets/java-1.20.4'
VERSION_URL='https://piston-meta.mojang.com/v1/packages/34e9df1462c692b9261a767af5d58e76b732808a/1.20.4.json'
VERSION_SHA='34e9df1462c692b9261a767af5d58e76b732808a'
CLIENT_SHA='fd19469fed4a4b4c15b2d5133985f0e3e7816a8a'
def get(url, sha=None, size=None):
    raw=urllib.request.urlopen(url,timeout=60).read()
    if sha: assert hashlib.sha1(raw).hexdigest()==sha, 'upstream hash mismatch'
    if size: assert len(raw)==size, 'upstream size mismatch'
    return raw
version=json.loads(get(VERSION_URL,VERSION_SHA))
client=version['downloads']['client'];assert client['sha1']==CLIENT_SHA
clientfile=Path(tempfile.gettempdir())/'uc-minecraft-1.20.4-client.jar'
if clientfile.is_file() and hashlib.sha1(clientfile.read_bytes()).hexdigest()==CLIENT_SHA:
    raw=clientfile.read_bytes()
else:
    raw=get(client['url'],CLIENT_SHA,client['size']);clientfile.write_bytes(raw)
z=zipfile.ZipFile(io.BytesIO(raw))
paths=[
 'font/ascii.png','gui/options_background.png','gui/light_dirt_background.png','gui/book.png',
 'gui/advancements/window.png','gui/sprites/advancements/title_box.png',
 'gui/sprites/advancements/box_obtained.png','gui/sprites/advancements/box_unobtained.png',
 'gui/sprites/container/slot.png','gui/container/inventory.png',
 'gui/sprites/icon/accessibility.png','gui/sprites/icon/checkmark.png',
 'block/chiseled_bookshelf_occupied.png','block/chiseled_bookshelf_empty.png','block/chiseled_bookshelf_top.png','block/chiseled_bookshelf_side.png','block/dark_oak_planks.png','block/oak_planks.png','block/bookshelf.png',
 'item/book.png','item/written_book.png','item/writable_book.png','item/enchanted_book.png','item/knowledge_book.png',
 'item/compass_16.png','item/clock_16.png','item/diamond.png','item/paper.png','item/map.png','item/iron_sword.png','item/totem_of_undying.png',
]
for k in ['button','button_highlighted','button_disabled','checkbox','checkbox_selected','checkbox_highlighted','checkbox_selected_highlighted','slider','slider_highlighted','slider_handle','slider_handle_highlighted','text_field','text_field_highlighted','tab','tab_selected','tab_highlighted','tab_selected_highlighted','page_forward','page_backward','page_forward_highlighted','page_backward_highlighted','scroller','slot_frame','cross_button','cross_button_highlighted']:
    paths.append('gui/sprites/widget/'+k+'.png')
for where in ['left','middle','right']:
    for variant in ['','_selected']:
        paths.append(f'gui/sprites/advancements/tab_above_{where}{variant}.png')
for k in ['task','goal','challenge']:
    for v in ['obtained','unobtained']:
        paths.append(f'gui/sprites/advancements/{k}_frame_{v}.png')
manifest={'edition':'Java 1.20.4','metadata':VERSION_URL,'metadata_sha1':VERSION_SHA,'client_sha1':CLIENT_SHA,'client_size':client['size'],'scope':'visual UI PNG allowlist and one authentic non-musical menu click effect; owner asserted broad permission including public project use; no protected music','assets':{}}
DEST.mkdir(parents=True,exist_ok=True)
for path in paths:
    data=z.read('assets/minecraft/textures/'+path);target=DEST/path
    target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(data)
    im=Image.open(io.BytesIO(data))
    manifest['assets'][path]={'sha256':hashlib.sha256(data).hexdigest(),'dimensions':list(im.size),'source':'assets/minecraft/textures/'+path}
# Derive an accessible selectable font from exact bitmap glyph cells; no unrelated font.
bitmap=Image.open(DEST/'font/ascii.png').convert('RGBA')
provider=next(p for p in json.loads(z.read('assets/minecraft/font/include/default.json'))['providers'] if p.get('file','').endswith('ascii.png'))
fb=FontBuilder(1024,isTTF=True);order=['.notdef','space'];glyphs={};metrics={};cmap={32:'space'}
for g in order:glyphs[g]=TTGlyphPen(None).glyph();metrics[g]=(512 if g=='space' else 768,0)
for y,row in enumerate(provider['chars']):
    for x,ch in enumerate(row):
        if ch in ('\x00',' ') or ord(ch) in cmap:continue
        tile=bitmap.crop((x*8,y*8,x*8+8,y*8+8));bb=tile.getbbox()
        if not bb:continue
        name=f'uni{ord(ch):04X}';pen=TTGlyphPen(None)
        for py in range(8):
            for px in range(8):
                if tile.getpixel((px,py))[3] < 128:continue
                l=px*128;r=l+128;b=(6-py)*128;t=b+128
                pen.moveTo((l,b));pen.lineTo((l,t));pen.lineTo((r,t));pen.lineTo((r,b));pen.closePath()
        order.append(name);glyphs[name]=pen.glyph();metrics[name]=((bb[2]+1)*128,0);cmap[ord(ch)]=name
fb.setupGlyphOrder(order);fb.setupCharacterMap(cmap);fb.setupGlyf(glyphs);fb.setupHorizontalMetrics(metrics);fb.setupHorizontalHeader(ascent=896,descent=-128)
fb.setupNameTable({'familyName':'DF Minecraft','styleName':'Regular','uniqueFontIdentifier':'UC Design Foundation Minecraft Java Bitmap 1.20.4','fullName':'DF Minecraft','psName':'DFMinecraft-Regular','version':'Version 1.0'})
fb.setupOS2(sTypoAscender=896,sTypoDescender=-128,usWinAscent=896,usWinDescent=128);fb.setupPost();fb.setupMaxp();fb.font.recalcTimestamp=False;fb.font['head'].created=3786912000;fb.font['head'].modified=3786912000;fb.save(DEST/'font/df-minecraft.ttf')
fontdata=(DEST/'font/df-minecraft.ttf').read_bytes()
manifest['assets']['font/df-minecraft.ttf']={'sha256':hashlib.sha256(fontdata).hexdigest(),'source':'derived from font/ascii.png by integral pixel outline conversion; Unicode falls back to system UI'}
# Single permitted non-musical click effect, not an audio/music catalogue download.
try:
    idx=version['assetIndex'];index=json.loads(get(idx['url'],idx['sha1'],idx['size']))
    key='minecraft/sounds/random/click.ogg';entry=index['objects'][key]
    url=f"https://resources.download.minecraft.net/{entry['hash'][:2]}/{entry['hash']}"
    data=get(url,entry['hash'],entry['size'])
    (DEST/'sounds').mkdir(exist_ok=True);(DEST/'sounds/ui-click.ogg').write_bytes(data)
    manifest['assets']['sounds/ui-click.ogg']={'sha256':hashlib.sha256(data).hexdigest(),'sha1':entry['hash'],'source':key,'kind':'single non-musical UI effect'}
except Exception as e:
    manifest['click_status']='Unavailable; gallery remains silent: '+type(e).__name__
(DEST/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
print(f"Verified {len(manifest['assets'])} assets; edition {manifest['edition']}")
