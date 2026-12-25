# Georgia geographic data

## Source and licence

Country and municipality polygons are derived from Georgia - Subnational Administrative Boundaries (COD-AB), version 01, published by UN OCHA Field Information Services Section (FISS) and contributed by OCHA ROMENA.

- Dataset: https://data.humdata.org/dataset/cod-ab-geo
- Source GeoJSON ZIP: https://data.humdata.org/dataset/3ee95199-2dfe-40fc-b9bd-b44cc8c91024/resource/e5f2125c-d2aa-49ee-a7d1-1fa27fb030df/download/geo_admin_boundaries.geojson.zip
- Metadata API: https://data.humdata.org/api/3/action/package_show?id=cod-ab-geo
- Licence: Creative Commons Attribution 3.0 IGO, https://creativecommons.org/licenses/by/3.0/igo/legalcode
- Geometry valid-on date: 2019-10-18; source edit: 2019-08-28; OCHA accuracy/completeness review: 2024-01-31.
- Downloaded: 2026-11-21. Dataset metadata last modified: 2026-08-14.
- Published country area: 69,656.73472394 km².

Attribution to display in the app or its data sources/privacy page:

> Administrative boundaries: OCHA COD-AB Georgia (2019; reviewed 2024), CC BY 3.0 IGO. Simplified and normalized for this application.

The UN OCHA source is not a Russian mapping service. It provides international coverage; this attribution makes no guarantee about every historical upstream contributor.

## Modifications and coverage

- Country geometry contains internationally recognized Georgia, including Abkhazia and the Tskhinvali/South Ossetia region.
- Country ring simplification: Douglas-Peucker tolerance 0.00007 degrees (roughly 6–8 m in this region), coordinates rounded to 6 decimal places.
- Municipality simplification tolerance: 0.0003 degrees (roughly 25–33 m). Polygons are only routing/filter hints, not legal or cadastral boundaries.
- Source ADM2 contains 70 features and lacks a separate Tbilisi ADM2. Tbilisi is added from the source ADM1 polygon.
- The source retains seven historical city/rural splits. The city and surrounding municipality geometries are grouped as MultiPolygons for Akhaltsikhe, Ambrolauri, Gori, Mtskheta, Ozurgeti, Telavi and Zugdidi. Rural municipality P-codes are retained as canonical IDs.
- This normalization follows Georgia's 2017 parliamentary merger: https://matsne.gov.ge/ka/document/download/3705170/0/ge/pdf . The resulting 64 municipalities include the five self-governing cities Tbilisi, Batumi, Kutaisi, Poti and Rustavi.
- Municipality coverage is partial. In occupied territories lacking ADM2 coverage, country validation succeeds but municipalityAt returns null. Do not invent a municipality or mark any organization as having received a report.
- Every municipality lookup has approximate: true, reflecting source age and geometry simplification. Agency responsibility requires human confirmation.
- These data are not a survey, official legal determination, service area guarantee, or evidence of recognition of a de facto border.

## Runtime interface

Use server-side lib/geo/index.ts:

- pointInGeorgia(lat, lng): boolean
- municipalityAt(lat, lng): { id, name, nameKa, region, regionKa, approximate } | null
- municipalities: lightweight list of the same metadata without geometry.

For country-only browser validation, import lib/geo/country.ts directly to avoid shipping all municipality polygons.

Map display files:

- /data/georgia-country.geojson
- /data/georgia-municipalities.geojson

The English municipality names and Georgian labels are from OCHA. Several Georgian labels use the genitive form; append მუნიციპალიტეტი as appropriate rather than representing them as a native-language editorial review.

## Reproduction and verification

Download and unpack the source GeoJSON ZIP into lib/geo/ocha-source/, then run node lib/geo/build-geodata.mjs from the project.

Run node lib/geo/verify-geodata.mjs. This uses the existing TypeScript dev dependency only and checks 16 fixtures, including the seven main city/municipality matches, occupied-territory inclusion, nearby foreign cities, sea and invalid coordinates. It does not certify every boundary segment or establish current legal accuracy.

## Internal delineations for Abkhazia and the Tskhinvali region

The file /data/georgia-internal-boundaries.geojson contains TWO MultiLineString features grouping only existing OCHA COD-AB internal ADM1 line features for:

- GE12: display name Abkhazia; OCHA source name Autonomous Republic of Abkhazia / აფხაზეთი.
- GE48: display name Tskhinvali region / South Ossetia; OCHA source name Provisional Administration / დროებითი ადმინისტრაცია.

The display alias for GE48 helps identify the geographic region. It does not change the source administrative unit, recognize a country, or assert its current governance. Both features have isInternational: false and boundaryType: Internal administrative delineation.

Provenance:

- Same OCHA COD-AB v01 GeoJSON ZIP and CC BY 3.0 IGO licence cited above.
- Source file: geo_adminlines.geojson, with supporting identification against geo_admin1.geojson.
- Geometry valid on 2019-10-18; dataset reviewed by OCHA on 2024-01-31; downloaded on 2026-11-21.
- ADM1 source SHA-256: 4005c7c8c42d0fb9e2a4fc4dafffdf053e1cd36d71f7e8c59910ff871c5cd1c0.
- Administrative-lines source SHA-256: 467fb77b4ff5dcf1bcfbc9c8ca4b2d4d3c12fecefc7926e8d246747be25ee3aa.

Selection is reproducible: retain only source line features with adm_level = 1 where more than 99% of vertices, compared at six decimal places, occur on the corresponding source ADM1 polygon's boundary. The selected zero-based source feature indices are:

- GE12: 177, 193, 199 (3 existing segments, 2,693 vertices).
- GE48: 102, 123, 125, 134, 155, 156, 176, 182 (8 existing segments, 6,191 vertices).

The original source line coordinates are preserved apart from rounding to six decimal places (approximately decimetre precision). Segments are grouped as MultiLineStrings without connecting them, interpolating a line, or creating any new boundary. No international ADM0 segments, shoreline/unclassified adm_level 99 segments, or whole polygon rings are included. The existing full Georgia country outline and validation data are unchanged.

Important display limitation: these are historical humanitarian administrative delineations WITHIN internationally recognized Georgia. They are not a survey, a newly sourced current occupation/contact line, evidence of present control, or an international border. If the product needs a current de facto line of control, these features must not be relabelled as one. Source age, positional uncertainty, and political sensitivity should remain explicit. Use a distinct internal/dashed style rather than the national-border style.

The public asset is 194,948 bytes. Test-only raw source and detailed selection metadata remain under outputs/ocha-internal-source and outputs/ocha-internal-provenance.json, outside published assets.

## Georgian territorial waters (12 nautical miles)

Source: Flanders Marine Institute (VLIZ), Marine Regions, **Territorial Seas (12 NM), v4 (2023-10-25)**; Georgia-only WFS subset `iso_ter1=GEO`, MRGID **49019**, retrieved 2026-11-21. Source/metadata: https://www.marineregions.org/downloads.php and https://www.marineregions.org/webservices.php . License: **CC BY 4.0**, https://creativecommons.org/licenses/by/4.0/ . No endorsement is implied. Source URL, SHA-256 and original feature attributes are recorded in `marine-provenance.json`.

The 12 NM scope is selected by the user and corresponds to Article 15 of Georgia's Law on the Maritime Space (https://matsne.gov.ge/en/document/view/18244). Its breadth is measured from baselines; this application does not compute a buffer from an approximate shoreline or adjudicate treaties/baselines. VLIZ explicitly says its geometry has no legal or navigational value. Do not use this civic map for navigation, maritime enforcement, or legal delimitation.

Processing: `build-marine.py` unions the sourced marine polygon with the existing OCHA full-country land polygon. The two datasets use different coastlines; 109 enclosed shoreline slivers (largest <0.0002 square degrees) are reconciled by retaining the union's exterior and removing the interior gaps. The exterior is unchanged. Marine display geometry is the resulting reporting area minus land; the outside dimming mask is its world difference. No foreign EEZ, adjacent-zone expansion, or inferred 12 NM buffer is added. This includes the internationally recognized Georgian coast of Abkhazia. The original land validation function remains available; reporting, evidence and camera coverage explicitly use the combined area.

Assets: `territorial-sea.json` preserves the original marine geometry; `reporting-area.json` is derived combined coverage; public display assets are `georgia-territorial-sea.geojson`, `georgia-sea-label.geojson`, and the updated outside mask. The mask URL is versioned to avoid an existing offline cache hiding the marine zone. Rebuilding requires the Georgia-only WFS source and Shapely 2.x; build-time tooling/raw data remain under ignored `outputs/` and are not shipped. All polygon outputs are checked valid during generation.

Validation added: geographic/mask/camera/evidence unit fixtures, a local synthetic offshore submission and outside-zone rejection. Offshore records remain in ordinary moderation; their municipality/service stay unassigned rather than implying agency receipt. GPS and live camera requirements are retained.

## Public line-display audit (2026-11-22)
The land display now uses OCHA geo_adminlines class 0 directly; class 99 is the separate coastline. It no longer infers coast from marine proximity. All 28 sourced international land segments are retained, including river boundaries and the northern perimeter of occupied territories. Nine coastline segments are excluded. Endpoints join at five-decimal precision except the two expected sea junctions. Source CRS is longitude/latitude EPSG:4326. `lib/geo/display-line-source.json` stores the derived classifications, source SHA-256, 0.00007-degree simplification and six-decimal rounding for reproducible generation. `tests/map-lines.mjs` checks full-country extent, no painted coastline edges, junction continuity and deterministic output.

Offshore display selects the westward arc of the existing sourced territorial-sea polygon between vertices nearest the two sourced coast endpoints; no 500m exclusion buffer remains. OCHA and VLIZ have different shoreline precision, so the junctions are approximate. This is a display audit against the retained source, not independent certification of legal boundaries. Reporting polygons, GPS validation and municipalities are unchanged. The 2019 internal delineations do not certify current physical fences or control lines.
