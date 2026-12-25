# Black Sea visual context and camera-only area

New assets, retrieved 2026-11-21; existing land/reporting/territorial-sea files are unchanged.

## Source and license

Flanders Marine Institute (2018). **IHO Sea Areas, version 3**. Marine Regions, DOI [10.14284/323](https://doi.org/10.14284/323). Belgian VLIZ primary service; no Russian service or runtime data request is introduced. The sea limits derive from IHO's 1953 *Limits of Oceans and Seas*; this is geographic context, not a current maritime-jurisdiction map.

- [Official dataset description/citation](https://www.marineregions.org/sources.php#iho)
- [Official WFS documentation](https://www.marineregions.org/webservices.php)
- [Official license and disclaimer](https://www.marineregions.org/disclaimer.php), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- WFS layer `MarineRegions:iho`; schema geometry `gml:MultiPolygon`; exact filter `name='Black Sea'`; one feature, MRGID **3319**, id **30**.
- Exact download URL and original attributes/hash: `black-sea-provenance.json`. Schema and raw subset retained only in ignored `outputs/black-sea-source/`.

Suggested attribution: **Black Sea: Flanders Marine Institute (2018), IHO Sea Areas v3 / Marine Regions, CC BY 4.0. Subset and derived visual masks.** Retain existing OCHA and territorial-sea attribution alongside it. VLIZ requests referring users to its original source for current downloads; link the dataset rather than presenting this subset as an independent authoritative data service. No endorsement implied.

## New outputs

- `public/data/black-sea.geojson`: 299,923 bytes, one original MultiPolygon, source numeric geometry unchanged. Sea bbox `[27.44371212,40.90875351,42.35496044,47.31029642]` (west/south/east/north). Northern estuary detail is retained, not cropped to an arbitrary open-water rectangle.
- `public/data/georgia-black-sea-outside-mask.geojson`: 536,848 bytes, MultiPolygon dimming mask, world rectangle `[-180,-85,180,85]` minus the union below. Thus foreign mainland and original sea islands stay dimmed; no additional foreign land is deliberately exposed.
- `lib/geo/black-sea-navigation-area.json`: 536,433 bytes, Polygon for **camera-center constraints only**; bbox `[27.44371212,40.90875351,46.726724,47.31029642]`. Union of existing Georgia reporting-area geometry (full land plus sourced 12 NM sea) and the full sourced Black Sea. Has 85 holes; camera containment and nearest-boundary logic must consider all rings. **Never import it into reporting, GPS or evidence validation.**
- `black-sea-provenance.json`: input URL/SHA-256, original attributes, license, transforms and output hashes.

No buffers, shoreline smoothing, hole filling or inferred maritime limits are added. Existing OCHA, territorial-sea and IHO datasets have different shoreline resolutions; tiny mismatches can remain. The computed union is valid and has zero area loss against either input. Floating-point boundary predicates can differ at an exact crossing vertex; treat this as display/camera context only.

Keep the existing `georgia-territorial-sea.geojson` as the distinct dotted/dashed **12 NM reporting limit**. Displaying other Black Sea waters does not authorize reports there and does not represent them as Georgian waters. Avoid a Georgian-colored fill across the full sea. VLIZ data has no legal or navigational value; no surveying, navigation, sovereignty or enforcement guarantee is offered.

## Rebuild and checks

Run from the project root with Python 3 and Shapely 2.x:

```powershell
$blackSeaUrl = 'https://geo.vliz.be/geoserver/MarineRegions/wfs?service=WFS&version=2.0.0&request=GetFeature&typeNames=MarineRegions%3Aiho&outputFormat=application%2Fjson&srsName=EPSG%3A4326&CQL_FILTER=name%3D%27Black%20Sea%27'
Invoke-WebRequest -Uri $blackSeaUrl -OutFile outputs/black-sea-source/iho-black-sea.geojson
$env:PYTHONPATH = Join-Path (Get-Location) 'outputs/marine-tools'
python lib/geo/build-black-sea.py outputs/black-sea-source/iho-black-sea.geojson
```

`build-black-sea.py` only writes the four new assets/metadata files. Checks: input identity, valid geometry, zero-area input loss, Tbilisi/central sea camera inclusion, central sea outside original reporting area, Istanbul/Ankara/Yerevan/Krasnodar outside camera area and inside dim mask, and unchanged hashes for six protected existing geographic assets/validator files. No app rendering or GPS submission behavior was modified or tested by this asset subtask.

## Framing guidance

For a complete sea-and-Georgia overview, `fitBounds([[27.40,40.85],[46.80,47.35]])` with responsive padding fits all sourced sea detail and Georgia. Use the geometry bbox as the source of truth if inputs change. Desktop landscape can show this effectively; portrait mobile makes Georgia small. A Georgia-focused mobile initial view can retain existing Georgia bounds and expose eastern sea context, with a clear full-sea overview action using the complete bbox. Camera panning should allow the full new geometry at every viewport size; do not use this larger bbox as reporting coverage. Exact zoom/padding requires browser visual checks by the integrating agent.
