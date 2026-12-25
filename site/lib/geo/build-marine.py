"""Build Georgia-only display/reporting assets from a downloaded VLIZ WFS subset.
Requires Shapely 2.x. Run from checkout with source path as the first argument.
The source is eez_12nm v4 (2023), iso_ter1=GEO, MRGID 49019, CC BY 4.0.
No buffers or inferred international delimitations are constructed.
"""
import hashlib, json, pathlib, sys
from shapely.geometry import shape, mapping, box, Polygon
from shapely.ops import unary_union

root = pathlib.Path.cwd()
raw = pathlib.Path(sys.argv[1]).read_bytes()
source = json.loads(raw)
assert len(source['features']) == 1
feature = source['features'][0]
assert feature['properties']['iso_ter1'] == 'GEO'
assert feature['properties']['mrgid'] == 49019
land = shape(json.loads((root/'lib/geo/country.json').read_text()))
sea = shape(feature['geometry'])
assert land.is_valid and sea.is_valid
area = unary_union([land, sea])
# OCHA and VLIZ use different shorelines, leaving narrow enclosed slivers.
# Reconcile only those enclosed gaps; preserve the sourced exterior unchanged.
assert area.geom_type == 'Polygon'
gap_count = len(area.interiors)
max_gap = max((Polygon(r).area for r in area.interiors), default=0)
assert max_gap < 0.0002, 'Unexpected large gap: review source geometry'
area = Polygon(area.exterior)
display_sea = area.difference(land)
outside = box(-180,-85,180,85).difference(area)
assert area.is_valid and outside.is_valid and display_sea.is_valid

def write(path, data):
    (root/path).write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
def geometry(g):
    result = dict(mapping(g))
    result['bbox'] = list(g.bounds)
    return result
write('lib/geo/territorial-sea.json',geometry(sea))
write('lib/geo/reporting-area.json',geometry(area))
properties = {'name':'Georgian territorial waters (12 NM)','source':'Marine Regions / VLIZ, Territorial Seas v4 (2023), MRGID 49019','license':'CC BY 4.0','source_url':'https://www.marineregions.org/downloads.php','changes':'Georgia subset; OCHA land overlaps clipped and enclosed shoreline slivers reconciled; sourced exterior unchanged','not_for_navigation':True}
write('public/data/georgia-territorial-sea.geojson',{'type':'FeatureCollection','features':[{'type':'Feature','properties':properties,'geometry':mapping(display_sea)}]})
write('public/data/georgia-outside-mask.geojson',{'type':'FeatureCollection','features':[{'type':'Feature','properties':{'purpose':'Dim outside Georgia land and sourced 12 NM territorial sea'},'geometry':mapping(outside)}]})
label = display_sea.representative_point()
write('public/data/georgia-sea-label.geojson',{'type':'FeatureCollection','features':[{'type':'Feature','properties':{},'geometry':mapping(label)}]})
write('lib/geo/marine-provenance.json',{'source_url':'https://geo.vliz.be/geoserver/MarineRegions/wfs?service=WFS&version=1.0.0&request=GetFeature&typeName=eez_12nm&outputFormat=application%2Fjson&srsName=EPSG%3A4326&cql_filter=iso_ter1%3D%27GEO%27','source_sha256':hashlib.sha256(raw).hexdigest(),'dataset':'Territorial Seas (12 NM), v4 (2023-10-25)','provider':'Flanders Marine Institute (VLIZ), Marine Regions','mrgid':49019,'license':'CC BY 4.0','license_url':'https://creativecommons.org/licenses/by/4.0/','retrieved':'2026-11-21','source_properties':feature['properties'],'sea_bbox':list(sea.bounds),'reporting_bbox':list(area.bounds),'label':[label.x,label.y],'enclosed_shoreline_gaps_reconciled':gap_count,'largest_gap_square_degrees':max_gap,'processing':'Geometry union/difference with the existing OCHA full-country polygon. Enclosed shoreline slivers reconciled; sourced exterior unchanged. No generated 12 NM buffer. Not a legal or navigational boundary.'})
print(json.dumps({'valid':True,'land_type':land.geom_type,'sea_type':sea.geom_type,'reporting_type':area.geom_type,'sea_bbox':sea.bounds,'reporting_bbox':area.bounds,'label':[label.x,label.y]},indent=2))
