import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import {execFileSync} from 'node:child_process';
let checks=0;const check=fn=>{fn();checks++};
const compiled={exports:{}};
vm.runInNewContext(ts.transpile(fs.readFileSync('lib/map-navigation.ts','utf8'),{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}),{module:compiled,exports:compiled.exports,require:p=>p.endsWith('.json')?JSON.parse(fs.readFileSync('lib/'+p.replace('./',''))):{geometryContains:()=>true},Math,Number});
const {mapPadding,isCountryOverview}=compiled.exports;
for(const [width,height] of [[280,180],[320,200],[390,250],[680,320],[1000,500]]){
 const p=mapPadding(width,height);
 check(()=>assert.ok(p.left+p.right<width*.15));
 check(()=>assert.ok(p.top+p.bottom<height*.3));
}
check(()=>assert.equal(isCountryOverview([39.42,38.04,47.28,46.41]),true));
check(()=>assert.equal(isCountryOverview([39.9,41,46.8,43.7]),true));
check(()=>assert.equal(isCountryOverview([44.7,41.6,44.9,41.8]),false));
check(()=>assert.equal(isCountryOverview([NaN,41,46.8,43.7]),false));
const filename='public/maps/georgia-display.json',before=fs.readFileSync(filename);
execFileSync(process.execPath,['scripts/build-map-display.mjs']);
check(()=>assert.deepEqual(fs.readFileSync(filename),before));
const display=JSON.parse(before);
for(const [key,name] of Object.entries({border:'georgia-land-border',outside:'georgia-black-sea-outside-mask',internal:'georgia-internal-boundaries'}))check(()=>assert.deepEqual(display.overlays[key],JSON.parse(fs.readFileSync('public/data/'+name+'.geojson'))));
check(()=>assert.ok(JSON.stringify(display.land).length<fs.statSync('public/data/georgia-country.geojson').size*.35));
check(()=>assert.deepEqual(Object.keys(display.overlays).sort(),['border','internal','outside']));
const configModule={exports:{}};vm.runInNewContext(ts.transpile(fs.readFileSync('lib/map-config.ts','utf8'),{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}),{module:configModule,exports:configModule.exports});
check(()=>assert.equal(configModule.exports.mapStyleURL('/maps/custom.json'),'/maps/custom.json'));
for(const value of [undefined,'https://foreign.invalid/map.json','/api/private','/maps/../../secret.json'])check(()=>assert.equal(configModule.exports.mapStyleURL(value),'/maps/tergi.json?v=20261122'));
console.log(JSON.stringify({passed:true,checks,scope:'Responsive padding, legacy overview repair, deterministic display bundle, exact unchanged boundary/mask data, no maritime overlays, safe shared map configuration.'}));
