import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';import ts from 'typescript';
const compiled={exports:{}};vm.runInNewContext(ts.transpile(fs.readFileSync('lib/map-style.ts','utf8'),{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}),{module:compiled,exports:compiled.exports,structuredClone});const {prepareMapStyle,changedMapSize}=compiled.exports;
const input={version:8,layers:[{id:'boundary_country',type:'line','source-layer':'boundary'},{id:'place_country',type:'symbol',layout:{'text-field':['get','name']}},{id:'place_city',type:'symbol',layout:{'text-field':['get','name']},filter:['==','class','city']},{id:'water',type:'fill',paint:{'fill-color':'blue'}}]},land={type:'FeatureCollection',features:[]};
const style=prepareMapStyle(input,land,'ka');assert.equal(style.layers[0].layout.visibility,'none');assert.equal(style.layers[1].layout.visibility,'none');assert.equal(style.layers[2].minzoom,5.4);assert.ok(JSON.stringify(style.layers[2].filter).includes('within'));assert.ok(JSON.stringify(style.layers[2].layout).includes('name:ka'));assert.equal(style.layers[3].paint['fill-color'],'#c8dfe4');assert.equal(input.layers[0].layout,undefined);
assert.equal(changedMapSize(null,400,300),true);assert.equal(changedMapSize({width:400,height:300},400,300),false);assert.equal(changedMapSize({width:400,height:300},400.2,300.2),false);assert.equal(changedMapSize({width:400,height:300},400,340),true);assert.equal(changedMapSize(null,0,0),false);
console.log('Passed: 12 pre-render style and resize-loop regression checks.');
const terrain=prepareMapStyle({sources:{ne2_shaded:{type:'raster'},openmaptiles:{type:'vector'}},layers:[{id:'natural_earth',source:'ne2_shaded',type:'raster'},{id:'roads',source:'openmaptiles',type:'line'}]},land,'en');
assert.equal(terrain.sources.ne2_shaded,undefined);assert.deepEqual(terrain.layers.map(l=>l.id),['roads']);assert.equal(terrain.sources.openmaptiles.type,'vector');
console.log('Optional raster relief removed; vector map retained.');
const {cooperativeMapGestures}=compiled.exports;
for(const picker of [false,true])for(const fullscreen of [false,true]){
 assert.equal(cooperativeMapGestures(picker,fullscreen,true),false,'Touch panning never requires two fingers, including after leaving full screen');
 assert.equal(cooperativeMapGestures(picker,fullscreen,false),!picker&&!fullscreen,'Desktop modifier guard is retained outside picker/full screen');
}
console.log('Passed: 8 touch, picker and full-screen interaction-policy checks.');

const places=prepareMapStyle({layers:['city','town','village','other'].map(name=>({id:'label_'+name,type:'symbol',minzoom:11}))},land,'en');
assert.equal(places.layers.map(l=>l.minzoom).join(','),'5.4,7.1,8.7,10');
