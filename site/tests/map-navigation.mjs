import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';
const cache = new Map();
function load(file) {
  file = path.resolve(file);
  if (file.endsWith('.json')) return JSON.parse(fs.readFileSync(file, 'utf8'));
  if (cache.has(file)) return cache.get(file);
  const compiledModule={exports:{}};
  const source = ts.transpile(fs.readFileSync(file, 'utf8'), {target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true});
  vm.runInNewContext(source, {module:compiledModule,exports:compiledModule.exports,require:relative=>load(path.resolve(path.dirname(file),relative.endsWith('.json')?relative:relative+'.ts')),Math,Number});
  cache.set(file,compiledModule.exports);return compiledModule.exports;
}
const {constrainMapCenter,MapViewHistory,pointInCameraArea} = load('lib/map-navigation.ts');
const {pointInGeorgia,pointInReportingArea} = load('lib/geo/country.ts');
let checks=0;function check(fn){fn();checks++}
for (const [lng,lat] of [[44.8271,41.7151],[41.6367,41.6168],[41.0234,43.0015],[43.968,42.227]]) {
  const p={lng,lat};check(()=>assert.ok(pointInGeorgia(lat,lng)));
  check(()=>assert.equal(JSON.stringify(constrainMapCenter(p)),JSON.stringify(p)));
}
for (const [lng,lat] of [[37.6,55.75],[44.5,43.1],[44.5,40],[28.9,41],[50,42],[-170,70],[Infinity,0],[NaN,NaN]]) {
  const result=constrainMapCenter({lng,lat});
  check(()=>assert.ok(pointInCameraArea(result.lat,result.lng),JSON.stringify({lng,lat,result})));
  check(()=>assert.equal(JSON.stringify(constrainMapCenter(result)),JSON.stringify(result)));
}
const h=new MapViewHistory(),a={lng:43.35,lat:42.35,zoom:6},b={lng:44.8,lat:41.7,zoom:17};
check(()=>assert.equal(h.back(),null));h.visit(a);check(()=>assert.equal(h.canGoBack,false));
h.visit({...a,lng:a.lng+0.000001});check(()=>assert.equal(h.canGoBack,false));
h.visit(b);check(()=>assert.equal(h.canGoBack,true));
check(()=>assert.ok(Math.abs(h.back().lng-a.lng)<0.00001));check(()=>assert.equal(h.canGoBack,false));
h.visit(b);h.sync({...b,zoom:16});check(()=>assert.equal(h.back().zoom,6));
for(let i=0;i<45;i++)h.visit({...a,zoom:i});let n=0;while(h.back())n++;
check(()=>assert.equal(n,30));check(()=>assert.equal(h.canGoBack,false));
console.log(JSON.stringify({passed:true,checks,scope:'Full-country camera constraints, occupied territories, invalid/foreign centers, reversible bounded in-memory view history.'},null,2));

for(const [lng,lat] of [[35,43],[30,43],[40,43]]){assert.equal(pointInCameraArea(lat,lng),false);const center=constrainMapCenter({lng,lat});assert.ok(pointInReportingArea(center.lat,center.lng));}
const {mapPlaces}=load('lib/map-places.ts');assert.deepEqual(Object.keys(mapPlaces).slice(0,2),['Georgia','Tbilisi']);assert.ok(Object.keys(mapPlaces).length>=45);assert.equal(mapPlaces['Black Sea'],undefined);

const {constrainOverviewCenter}=load("lib/map-navigation.ts");const overviewCenter={lng:43.35,lat:42.35};for(const point of [{lng:55,lat:60},{lng:20,lat:30}])assert.deepEqual(JSON.parse(JSON.stringify(constrainOverviewCenter(point,6,6,overviewCenter))),overviewCenter);console.log("Overview frame locking and expanded city shortcuts passed.");
