"""Reproduce the factual UN roster/capital snapshots from public source files.

Run with downloaded 8 UNGEGN dashboard country pages, UNSD M49 HTML and WUP2025 File 20:
  python make-country-sources.py /path/to/ungegn-pages /path/to/m49.html /path/to/F20.xlsx

The 193-member roster comes only from checked UN-member entries in UNGEGN; the
two observer states are separately verified by the official UN observer roster.
M49/ISO code crosswalk corrects two anomalies in the dashboard (RS blank, ME
mislabelled MN). The F20 capital roles are factual extracts from a CC BY 3.0 IGO
dataset. See WORLD-EXPLORER-DATA.md for exact URLs, license and version hashes.
Requires openpyxl when regenerating the XLSX-derived snapshot; gameplay does not.
"""
import html,re,pathlib,sys,collections
import openpyxl
out=pathlib.Path(__file__).parent
pages, m49file, f20file=map(pathlib.Path,sys.argv[1:4])
def txt(s):return html.unescape(re.sub('<[^>]*>','',s)).strip()
members={}
for f in sorted(pages.glob('*.html')):
    s=f.read_text()
    body=re.search(r'<tbody>(.*?)</tbody>',s,re.S).group(1)
    for row in re.findall(r'<tr>(.*?)</tr>',body,re.S):
        td=re.findall(r'<td(?:\s[^>]*)?>(.*?)</td>',row,re.S)
        if len(td)==10 and 'checked="checked"' in td[7]:
            code=txt(td[0]);assert code not in members,f'Duplicate member {code}'
            members[code]=txt(td[1])
assert len(members)==193, f'Expected 193 checked members, found {len(members)}'
m49={}
for r in re.findall(r'<tr>(.*?)</tr>',m49file.read_text(),re.S):
    t=[txt(a) for a in re.findall(r'<td(?:\s[^>]*)?>(.*?)</td>',r,re.S)]
    if len(t)>=12 and re.match(r'^\d{3}$',t[9]) and re.match(r'^[A-Z]{2}$',t[10]):
        m49.setdefault(str(int(t[9])),t)
all_ids=set(members)|{'336','275'}
rows={}
for num in all_ids:
    t=m49[num]
    region=t[3] if t[3]!='Americas' else ('South America' if 'South America' in t[7] or 'South America' in t[5] else 'North America')
    rows[num]=(t[10],t[11],t[8],region,'member' if num in members else 'observer')
assert len(rows)==195 and len(set(t[0] for t in rows.values()))==195
assert rows['499'][0]=='ME' and rows['688'][0]=='RS'
# F20: Country M49, ISO, designated city, capital role
capitals=collections.defaultdict(list)
w=openpyxl.load_workbook(f20file,read_only=True,data_only=True)
for r in list(w['Data'].values)[1:]:
    num=str(r[1])
    if num not in all_ids:continue
    assert r[5]==rows[num][0], (num,r[5],rows[num][0])
    pair=(r[7],r[9])
    if pair not in capitals[num]:capitals[num].append(pair)
assert set(capitals)==all_ids
with (out/'country-roster.tsv').open('w',encoding='utf-8') as file:
    for num,(iso2,iso3,name,region,membership) in sorted(rows.items(),key=lambda x:x[1][0]):
        file.write('|'.join([iso2,iso3,num.zfill(3),name,region,membership])+'\n')
with (out/'capital-source.tsv').open('w',encoding='utf-8') as file:
    for num,roles in sorted(capitals.items(),key=lambda x:rows[x[0]][0]):
        for city,role in roles:file.write('|'.join([rows[num][0],num.zfill(3),city,role])+'\n')
print(f'Validated {len(members)} members + 2 observers, {len(capitals)} F20 country code groups and {sum(map(len,capitals.values()))} distinct city/role rows')
