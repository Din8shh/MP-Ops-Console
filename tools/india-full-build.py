# Builds states/india-full/mapdata.js (the India machine map outline) from udit-001 india.geojson (2011 districts).
# Usage: pip install shapely; curl -L -o india.geojson https://raw.githubusercontent.com/udit-001/india-maps-data/main/geojson/india.geojson
#        python3 tools/india-full-build.py india.geojson states/india-full/mapdata.js
import json,sys
from shapely.geometry import shape, mapping
from shapely.ops import unary_union
d=json.load(open(sys.argv[1]))
by={}
for f in d['features']:
    s=f['properties']['st_nm']; by.setdefault(s,[]).append(shape(f['geometry']).buffer(0))
CODES={'Uttar Pradesh':'UP','Madhya Pradesh':'MP','Bihar':'BR','Tamil Nadu':'TN','Maharashtra':'MH','Gujarat':'GJ','Telangana':'TG','Assam':'AS','Rajasthan':'RJ','Odisha':'OD','Karnataka':'KA','Chhattisgarh':'CG','Arunachal Pradesh':'AR','Jharkhand':'JH','West Bengal':'WB','Haryana':'HR','Jammu and Kashmir':'JK','Punjab':'PB','Manipur':'MN','Kerala':'KL','Andhra Pradesh':'AP','Uttarakhand':'UK','Himachal Pradesh':'HP','Nagaland':'NL','Meghalaya':'ML','Mizoram':'MZ','Tripura':'TR','Puducherry':'PY','Sikkim':'SK','Dadra and Nagar Haveli and Daman and Diu':'DN','Andaman and Nicobar Islands':'AN','Goa':'GA','Ladakh':'LA','Lakshadweep':'LD','Delhi':'DL','Chandigarh':'CH'}
feats=[]
def rnd(c): return [round(c[0],2),round(c[1],2)]
for s,gs in by.items():
    g=unary_union(gs).simplify(0.02,preserve_topology=True)
    polys=[g] if g.geom_type=='Polygon' else list(g.geoms)
    mp=[]
    for p in polys:
        if p.area<0.002: continue
        ring=[rnd(c) for c in p.exterior.coords]
        out=[ring[0]]
        for c in ring[1:]:
            if c!=out[-1]: out.append(c)
        if len(out)>=4: mp.append([out])
    c=g.representative_point()
    feats.append({"type":"Feature","properties":{"name":s,"code":CODES[s],"lon":round(c.x,2),"lat":round(c.y,2)},"geometry":{"type":"MultiPolygon","coordinates":mp}})
feats.sort(key=lambda f:f['properties']['name'])
js='// India — every state / UT as one MultiPolygon (districts dissolved, simplified 0.02°, 2dp). Source: udit-001 india.geojson (2011 districts).\n// Built by tools/india-full-build.py. Used by the Fleet map (view `imap`). lon/lat = a point inside the state, for its label.\nexport const BASE = '+json.dumps({"type":"FeatureCollection","features":feats},separators=(',',':'))+';\n'
open(sys.argv[2],'w').write(js); print(len(js), len(feats))
