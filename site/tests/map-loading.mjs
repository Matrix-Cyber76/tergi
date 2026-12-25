import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import ts from 'typescript';
const compile = path => ts.transpile(fs.readFileSync(path, 'utf8'), {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true});
const compiledModule={exports: {}};
vm.runInNewContext(compile('lib/map-assets.ts'), {module:compiledModule, exports: compiledModule.exports});
const {publicTileJSON, mapTileUpstream} = compiledModule.exports;
const snapshot = JSON.parse(fs.readFileSync('lib/map-provider-snapshot.json', 'utf8'));
assert.equal(publicTileJSON(snapshot).tiles.length, 1);
for (const input of [null, {}, {tiles: []}, {tiles: ['https://evil.invalid/{z}/{x}/{y}']},
  {tiles: ['https://tiles.openfreemap.org@evil.invalid/planet/a/{z}/{x}/{y}.pbf']},
  {...snapshot, maxzoom: 99}, {...snapshot, minzoom: 15}, {...snapshot, tiles: ['/private']}]) assert.throws(() => publicTileJSON(input));
assert.ok(!publicTileJSON({...snapshot, attribution: '<script>bad</script>'}).attribution.includes('<script>'));
assert.equal(mapTileUpstream('/map-assets/tiles/20261122_124456_pt/6/39/23.pbf'), 'https://tiles.openfreemap.org/planet/20261122_124456_pt/6/39/23.pbf');
for (const path of ['/https://evil.invalid', '/map-assets/tiles/../../secret', '/map-assets/tiles/20261122_124456_pt/15/1/1.pbf', '/map-assets/tiles/20261122_124456_pt/6/64/1.pbf', '/map-assets/tiles/20261122_124456_pt/6/-1/1.pbf']) assert.equal(mapTileUpstream(path), null);
function route(fetcher) {
  const compiled = {exports: {}};
  vm.runInNewContext(compile('app/map-assets/planet/route.ts'), {
    module: compiled, exports: compiled.exports, Response, AbortSignal, Date,
    require: name => name.endsWith('.json') ? snapshot : {publicTileJSON}, fetch: fetcher,
  });
  return compiled.exports.GET;
}
let calls = 0;
const recovered = route(async (url, options) => {
  assert.equal(url, 'https://tiles.openfreemap.org/planet');
  assert.equal(options.headers.Cookie, undefined);
  assert.equal(options.redirect, 'manual');
  return ++calls === 1 ? new Response(null, {status: 204}) : Response.json(snapshot);
});
const responses = await Promise.all([recovered(), recovered()]);
for (const response of responses) {assert.equal(response.status, 200);assert.equal((await response.json()).tiles[0], publicTileJSON(snapshot).tiles[0]);}
assert.equal(calls, 2, 'Concurrent visitors share one retry sequence');
await recovered(); assert.equal(calls, 2, 'Valid metadata is cached');
const outage = route(async () => {throw new Error('provider unavailable');});
assert.equal((await (await outage()).json()).tiles[0], publicTileJSON(snapshot).tiles[0], 'Cold-start outage uses a validated snapshot');
const invalid = route(async () => Response.json({tiles: ['https://evil.invalid']}));
assert.equal((await (await invalid()).json()).tiles[0], publicTileJSON(snapshot).tiles[0], 'Invalid metadata cannot poison the map');
const tileModule = {exports: {}};
let tileRequests = 0;
vm.runInNewContext(compile('app/map-assets/tiles/[...tile]/route.ts'), {module: tileModule, exports: tileModule.exports,
  Response, AbortSignal, URL, require: () => ({mapTileUpstream}), fetch: async (_, options) => {
    tileRequests++; assert.equal(options.headers, undefined, 'No visitor headers forwarded');
    return new Response(new Uint8Array([1, 2, 3]), {headers: {'Content-Type': 'application/x-protobuf'}});
  }});
assert.equal((await tileModule.exports.GET(new Request('https://example.org/map-assets/tiles/invalid'))).status, 404);
assert.equal(tileRequests, 0);
const tile = await tileModule.exports.GET(new Request('https://example.org/map-assets/tiles/20261122_124456_pt/6/39/23.pbf', {headers: {Cookie: 'PRIVATE'}}));
assert.equal(tile.status, 200); assert.match(tile.headers.get('Cache-Control'), /immutable/);
assert.deepEqual([...new Uint8Array(await tile.arrayBuffer())], [1, 2, 3]);
console.log('Passed: empty 204 recovery, concurrent requests, bounded retries, warm cache, cold-start outage, untrusted hosts and metadata validation.');
