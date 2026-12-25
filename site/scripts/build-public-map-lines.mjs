import fs from 'node:fs';
// OCHA class 0 land borders and class 99 coast are separate source lines.
// Never infer land borders by deleting everything near water: rivers remain borders.
const source=JSON.parse(fs.readFileSync('lib/geo/display-line-source.json'));
const sea=JSON.parse(fs.readFileSync('public/data/georgia-territorial-sea.geojson')).features[0];
const properties={source:source.source,validOn:source.validOn,crs:source.crs,license:'CC BY 3.0 IGO',approximate:true,changes:'Class 0 lines only; class 99 shoreline excluded. Simplified 0.00007 degrees, rounded 6 decimals. Validation geometry unchanged.'};
fs.writeFileSync('public/data/georgia-land-border.geojson',JSON.stringify({type:'FeatureCollection',features:[{type:'Feature',properties,geometry:{type:'MultiLineString',coordinates:source.land}}]}));
// Coast endpoints come from the source topology, not manually selected coordinates.
const key=p=>p.join(','),counts=new Map();for(const line of source.coast)for(const p of [line[0],line.at(-1)])counts.set(key(p),(counts.get(key(p))||0)+1);
const ends=[...counts].filter(([,n])=>n===1).map(([k])=>k.split(',').map(Number));if(ends.length!==2)throw Error('Coast topology changed: review required');
const ring=sea.geometry.coordinates[0].slice(0,-1),nearest=p=>ring.reduce((best,q,i)=>Math.hypot(q[0]-p[0],q[1]-p[1])<Math.hypot(ring[best][0]-p[0],ring[best][1]-p[1])?i:best,0);
const [a,b]=ends.map(nearest);const arc=(a,b)=>{let r=[ring[a]];while(a!==b){a=(a+1)%ring.length;r.push(ring[a])}return r};const candidates=[arc(a,b),arc(b,a)];
// The offshore arc lies west of the source coastline; choose by its mean longitude.
const mean=r=>r.reduce((v,p)=>v+p[0],0)/r.length;const offshore=candidates.sort((a,b)=>mean(a)-mean(b))[0];
fs.writeFileSync('public/data/georgia-offshore-line.geojson',JSON.stringify({type:'FeatureCollection',features:[{...sea,properties:{...sea.properties,changes:'Offshore arc between nearest marine vertices to OCHA coastline endpoints; no distance buffer. Approximate cross-source junctions.'},geometry:{type:'MultiLineString',coordinates:[offshore]}}]}));
console.log({landSegments:source.land.length,coastSegmentsExcluded:source.coast.length,offshoreVertices:offshore.length,sourceSha256:source.sourceSha256});
