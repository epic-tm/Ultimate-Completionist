"""Generate offline world-map paths from the pinned Natural Earth GeoJSON.
Run: python make-world-data.py /path/to/ne_110m_admin_0_countries.geojson
"""
import json,sys, pathlib,math
root=pathlib.Path(__file__).parent
data=json.load(open(sys.argv[1]))['features']
def polygons(geom):
    if geom['type']=='Polygon': return [geom['coordinates']]
    if geom['type']=='MultiPolygon':return geom['coordinates']
    return []
def outline(geom):
    paths=[]
    for poly in polygons(geom):
        for ring in poly[:1]:
            if len(ring)<5:continue
            coords=[]
            for x,y,*_ in ring:
                pt=(round((x+180)*2,1),round((90-y)*2,1))
                if not coords or pt!=coords[-1]:coords.append(pt)
            if len(coords)>3:
                paths.append('M'+'L'.join(f'{x:g},{y:g}' for x,y in coords)+'Z')
    return ''.join(paths)
paths={}
for f in data:
    p=f['properties']; c=p['ISO_A2_EH']
    if c and c!='-99':paths[c]=outline(f['geometry'])
all_paths=''.join(outline(f['geometry']) for f in data if f['properties']['NAME_EN']!='Antarctica')
rows=[]
for line in (root/'country-source.tsv').read_text().splitlines():
    code,name,capital,region=line.split('|')
    if code not in paths:print('Missing map:',code)
    rows.append(dict(code=code,name=name,capital=capital,region=region,map=paths.get(code,'')))
(root/'world-data.js').write_text('/* Natural Earth public domain map geometry; see SOURCES.md. */\nexport const WORLD='+json.dumps(rows,ensure_ascii=False,separators=(',',':'))+';\nexport const WORLD_MAP='+json.dumps(all_paths)+';\n')
print(f'{len(rows)} countries; {sum(bool(r["map"]) for r in rows)} mapped')
