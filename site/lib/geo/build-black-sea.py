"""Build camera/visual-only Black Sea assets. Never modify reporting validation.
Run from project root with Shapely 2.x and the official WFS source path argument.
See BLACK-SEA-ASSETS.md for provenance and usage.
"""
import hashlib,json,pathlib,sys
from shapely.geometry import shape,mapping,box,Point
from shapely.ops import unary_union
root=pathlib.Path.cwd()
def digest(p):return hashlib.sha256((root/p).read_bytes()).hexdigest()
protected=['lib/geo/country.json','lib/geo/reporting-area.json','lib/geo/territorial-sea.json','lib/geo/country.ts','public/data/georgia-territorial-sea.geojson','public/data/georgia-outside-mask.geojson']
before={p:digest(p) for p in protected}
raw=pathlib.Path(sys.argv[1]).read_bytes();source=json.loads(raw)
assert len(source['features'])==1
feature=source['features'][0];attrs=feature['properties']
assert attrs['name']=='Black Sea' and attrs['mrgid']==3319
sea=shape(feature['geometry']);reporting=shape(json.loads((root/'lib/geo/reporting-area.json').read_text()));land=shape(json.loads((root/'lib/geo/country.json').read_text()))
assert sea.is_valid and reporting.is_valid and land.is_valid
navigation=unary_union([reporting,sea]);mask=box(-180,-85,180,85).difference(navigation)
assert navigation.is_valid and mask.is_valid and reporting.difference(navigation).area == 0 and sea.difference(navigation).area == 0
assert navigation.covers(Point(34,43)) and not reporting.covers(Point(34,43))
assert navigation.covers(Point(44.793,41.715))
for name,lng,lat in [('Istanbul',28.9784,41.0082),('Ankara',32.8597,39.9334),('Yerevan',44.5152,40.1872),('Krasnodar',38.976,45.0355)]:
 assert not navigation.covers(Point(lng,lat)),name
 assert mask.covers(Point(lng,lat)),name
url='https://geo.vliz.be/geoserver/MarineRegions/wfs?service=WFS&version=2.0.0&request=GetFeature&typeNames=MarineRegions%3Aiho&outputFormat=application%2Fjson&srsName=EPSG%3A4326&CQL_FILTER=name%3D%27Black%20Sea%27'
props={'name':'Black Sea','nameKa':'შავი ზღვა','source':'Flanders Marine Institute (2018), IHO Sea Areas v3, MRGID 3319','source_url':url,'license':'CC BY 4.0','license_url':'https://creativecommons.org/licenses/by/4.0/','purpose':'Visual sea context only; does not extend permitted reporting area','not_for_navigation':True,'changes':'Single named WFS subset; original geometry retained'}
def write(p,obj):(root/p).write_text(json.dumps(obj,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
def fc(g,p):return {'type':'FeatureCollection','features':[{'type':'Feature','properties':p,'geometry':mapping(g)}]}
write('public/data/black-sea.geojson',fc(sea,props))
write('public/data/georgia-black-sea-outside-mask.geojson',fc(mask,{'purpose':'Dim outside Georgia reporting area plus full Black Sea; visual context only','source':'Existing OCHA Georgia + VLIZ 12 NM reporting area union VLIZ IHO Black Sea','not_reporting_coverage':True}))
nav=dict(mapping(navigation));nav['bbox']=list(navigation.bounds);nav['purpose']='Camera-center constraint only; NEVER reporting/evidence validation'
write('lib/geo/black-sea-navigation-area.json',nav)
outputs=['public/data/black-sea.geojson','public/data/georgia-black-sea-outside-mask.geojson','lib/geo/black-sea-navigation-area.json']
meta={'dataset':'Flanders Marine Institute (2018). IHO Sea Areas, version 3. doi:10.14284/323','provider':'Marine Regions / VLIZ (Belgium)','source_url':url,'source_sha256':hashlib.sha256(raw).hexdigest(),'source_properties':attrs,'retrieved':'2026-11-21','license':'CC BY 4.0','license_url':'https://creativecommons.org/licenses/by/4.0/','license_statement':'https://www.marineregions.org/disclaimer.php','sea_bbox':list(sea.bounds),'camera_bbox':list(navigation.bounds),'geometry_types':{'sea':sea.geom_type,'navigation':navigation.geom_type,'mask':mask.geom_type},'transforms':'Original sea geometry retained. Exact planar WGS84-coordinate union with existing reporting area for camera only; world rectangle minus that union for dimming. No buffers, hole filling or simplification. Original reporting geometry and territorial boundary unchanged.','outputs':{p:{'bytes':(root/p).stat().st_size,'sha256':digest(p)} for p in outputs},'validation':{'all_geometries_valid':True,'no_area_removed_from_reporting_or_sea':True,'central_sea_is_camera_only':True,'foreign_city_land_dimmed':True,'protected_source_files_unchanged':before=={p:digest(p) for p in protected}}}
assert meta['validation']['protected_source_files_unchanged']
write('lib/geo/black-sea-provenance.json',meta)
print(json.dumps(meta,ensure_ascii=False,indent=2))

