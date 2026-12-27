"""Generate offline world-map geometry for the audited 195-entry roster.

Run with pinned Natural Earth files:
  python make-world-data.py ne_110m_admin_0_countries.geojson ne_50m_admin_0_countries.geojson

Use 1:110m context and country shapes where readable; 1:50m supplies actual
smaller states' geography. Tiny/dispersed geometry is represented by a clearly
labelled location marker from the largest actual mapped land polygon, never by
an empty path or invented silhouette. The geographic coordinates are simplified,
not authoritative borders or the national capital. See WORLD-EXPLORER-DATA.md.
"""
import json,sys,pathlib,math,collections
root=pathlib.Path(__file__).parent
coarse=json.load(open(sys.argv[1]))['features']
fine=json.load(open(sys.argv[2]))['features']
notes=json.load(open(root/'capital-notes.json'))
roster={}
for line in (root/'country-roster.tsv').read_text().splitlines():
    code,iso3,m49,official,region,membership=line.split('|')
    roster[code]=dict(iso3=iso3,m49=m49,officialName=official,membership=membership)
assert len(roster)==195
def polygons(geom):
    if geom['type']=='Polygon': return [geom['coordinates']]
    if geom['type']=='MultiPolygon':return geom['coordinates']
    return []
def projected(ring,precision=3):
    return [(round((x+180)*2,precision),round((90-y)*2,precision)) for x,y,*_ in ring]
def ring_area(ring):
    return abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(ring,ring[1:]+ring[:1])))/2
def ring_centroid(ring):
    cross=[a[0]*b[1]-b[0]*a[1] for a,b in zip(ring,ring[1:]+ring[:1])]
    den=sum(cross)*3
    if abs(den)<1e-10:return ring[0]
    return (sum((a[0]+b[0])*c for a,b,c in zip(ring,ring[1:]+ring[:1],cross))/den,
            sum((a[1]+b[1])*c for a,b,c in zip(ring,ring[1:]+ring[:1],cross))/den)
def inside(p,ring):
    x,y=p;inside=False
    for a,b in zip(ring,ring[1:]+ring[:1]):
        if (a[1]>y)!=(b[1]>y):
            ix=(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]
            if x<ix:inside=not inside
    return inside
def point_on_land(ring):
    c=ring_centroid(ring)
    if inside(c,ring):return c
    # Longest interior crossing at a horizontal line near the bounding centre.
    ys=[p[1] for p in ring];low,high=min(ys),max(ys)
    best=None
    for fraction in (.5,.25,.75,.1,.9):
        y=low+(high-low)*fraction
        xs=sorted(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]) for a,b in zip(ring,ring[1:]+ring[:1]) if (a[1]>y)!=(b[1]>y))
        for x1,x2 in zip(xs[::2],xs[1::2]):
            if x2>x1 and (best is None or x2-x1>best[0]):best=(x2-x1,((x1+x2)/2,y))
    return best[1] if best else ring[0]
def largest_ring(geom):
    rings=[projected(poly[0],5) for poly in polygons(geom) if poly and len(poly[0])>=4]
    return max(rings,key=ring_area) if rings else []
def outline(geom,precision=1):
    paths=[]
    for poly in polygons(geom):
        for ring in poly[:1]:
            if len(ring)<4:continue
            coords=[]
            for pt in projected(ring,precision):
                if not coords or pt!=coords[-1]:coords.append(pt)
            if len(set(coords))>=3 and ring_area(coords)>0:
                paths.append('M'+'L'.join(f'{x:g},{y:g}' for x,y in coords)+'Z')
    return ''.join(paths)
def get_features(features):
    matches=collections.defaultdict(list)
    for f in features:
        c=f['properties'].get('ISO_A2_EH')
        if c and c!='-99':matches[c].append(f)
    # Some separate territories carry Australia's ISO code at 1:50m. Choose
    # the main mapped country by its largest land polygon, not an offshore area.
    return {code:max(fs,key=lambda f:ring_area(largest_ring(f['geometry']))) for code,fs in matches.items()}
coarse_by=get_features(coarse);fine_by=get_features(fine)
world_paths=[outline(f['geometry']) for f in coarse if f['properties']['NAME_EN']!='Antarctica']
# Add 1:50m shapes absent from the coarse context (microstates and islands).
world_paths += [outline(fine_by[c]['geometry'],3) for c in sorted(roster) if c not in coarse_by and c in fine_by]
rows=[]
for line in (root/'country-source.tsv').read_text().splitlines():
    code,name,capital,region=line.split('|')
    raw=coarse_by.get(code) or fine_by.get(code)
    detailed=fine_by.get(code)
    row=dict(code=code,name=name,capital=capital,region=region,**roster[code],map='',mapType='unavailable')
    row.update(notes.get(code,{}))
    if raw:
        ring=largest_ring(raw['geometry'])
        area=ring_area(ring) if ring else 0
        if ring:
            xs=[p[0] for p in ring];ys=[p[1] for p in ring]
            bounds=[min(xs),min(ys),max(xs)-min(xs),max(ys)-min(ys)]
            primary_span=max(bounds[2],bounds[3])
            # A renderable shape has a meaningful main land component at the
            # regional map scale, not just a tiny sliver or collapsed ring.
            path=outline(raw['geometry'],1 if code in coarse_by else 3)
            if area>=1.2 and primary_span>=1.6 and path:
                row.update(map=path,mapType='polygon',mapFrame=[round(v,3) for v in bounds],mapScale='110m' if code in coarse_by else '50m')
            elif detailed:
                # Fine geometry can supply a precise marker for a small country.
                # If an archipelago straddles the date line, use one actual
                # largest land component; marker is not asserted to be capital.
                precise=largest_ring(detailed['geometry'])
                if precise and ring_area(precise)>0:
                    x,y=point_on_land(precise)
                    row.update(mapType='point',mapPoint=[round(x,4),round(y,4)],mapScale='50m')
    rows.append(row)
assert len(rows)==195 and {r['code'] for r in rows}==set(roster)
assert all(r['mapType']!='unavailable' for r in rows),[r['code'] for r in rows if r['mapType']=='unavailable']
(root/'world-data.js').write_text('/* Audited UN roster/capital facts; public domain Natural Earth maps. See WORLD-EXPLORER-DATA.md. */\nexport const WORLD='+json.dumps(rows,ensure_ascii=False,separators=(',',':'))+';\nexport const WORLD_MAP='+json.dumps(''.join(world_paths))+';\n')
print(f'{len(rows)} countries: '+str(dict(collections.Counter(r['mapType'] for r in rows))))
print('Location markers: '+', '.join(r['code']+':'+r['name'] for r in rows if r['mapType']=='point'))
