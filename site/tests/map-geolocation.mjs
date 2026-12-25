import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import assert from 'node:assert/strict';import ts from 'typescript';
const cache=new Map();function load(file){file=path.resolve(file);if(file.endsWith('.json'))return JSON.parse(fs.readFileSync(file,'utf8'));if(cache.has(file))return cache.get(file);const compiledModule={exports:{}};vm.runInNewContext(ts.transpile(fs.readFileSync(file,'utf8'),{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}),{module:compiledModule,exports:compiledModule.exports,require:r=>load(path.resolve(path.dirname(file),r.endsWith('.json')?r:r+'.ts')),Math,Number,Promise,Error});cache.set(file,compiledModule.exports);return compiledModule.exports;}
const {requestMapLocation,locationZoom,locationError}=load('lib/map-geolocation.ts');let checks=0;
async function check(fn){await fn();checks++}
let calls=0;const success={getCurrentPosition(ok,error,options){calls++;assert.equal(options.enableHighAccuracy,true);assert.equal(options.maximumAge,0);assert.equal(options.timeout,15000);ok({coords:{latitude:41.7151,longitude:44.8271,accuracy:25},timestamp:12345})}};
await check(()=>assert.equal(calls,0));
await check(async()=>assert.equal(JSON.stringify(await requestMapLocation(success,true)),JSON.stringify({lat:41.7151,lng:44.8271,accuracy:25})));
await check(()=>assert.equal(calls,1));
await check(()=>assert.rejects(requestMapLocation(success,false),/HTTPS/));await check(()=>assert.equal(calls,1));
await check(()=>assert.rejects(requestMapLocation(undefined,true),/does not support/));
for(const code of [1,2,3])await check(()=>assert.rejects(requestMapLocation({getCurrentPosition:(ok,error)=>error({code})},true),e=>e.message===locationError(code)));
for(const coords of [{latitude:55.75,longitude:37.6,accuracy:10},{latitude:NaN,longitude:44.8,accuracy:10},{latitude:41.7,longitude:44.8,accuracy:0},{latitude:41.7,longitude:44.8,accuracy:1e308}])await check(()=>assert.rejects(requestMapLocation({getCurrentPosition:ok=>ok({coords})},true)));
await check(()=>assert.rejects(requestMapLocation({getCurrentPosition(){throw Error('OS failure')}},true),/unavailable/));
for(const [accuracy,zoom] of [[25,16],[100,16],[101,14],[1000,14],[1001,11],[10000,11],[10001,8]])await check(()=>assert.equal(locationZoom(accuracy),zoom));
await check(async()=>assert.equal((await requestMapLocation({getCurrentPosition:ok=>ok({coords:{latitude:41.63,longitude:41.55,accuracy:12}})},true)).lng,41.55));
const {MapViewHistory}=load('lib/map-navigation.ts'),history=new MapViewHistory();history.visit({lat:42.35,lng:43.35,zoom:6});history.visit({lat:41.7151,lng:44.8271,zoom:16,privateView:true});history.visit({lat:42.35,lng:43.35,zoom:6});await check(()=>assert.equal(history.back().privateView,true));
console.log(JSON.stringify({passed:true,checks,scope:'Synthetic GPS success, denial, timeout, unsupported/insecure browsers, foreign/invalid fixes, zoom accuracy and private history. No real location accessed.'},null,2));
