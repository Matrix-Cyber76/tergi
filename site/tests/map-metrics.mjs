import fs from 'node:fs';import vm from 'node:vm';import ts from 'typescript';import assert from 'node:assert/strict';
const compiled={exports:{}},events=[];
vm.runInNewContext(ts.transpile(fs.readFileSync('lib/map-metrics.ts','utf8'),{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}),{module:compiled,exports:compiled.exports,Set});
const clock={mark:name=>events.push(['mark',name]),measure:(...args)=>events.push(['measure',...args])},first=compiled.exports.mapStartupMetrics(clock);
first.mark('controls-ready');first.mark('controls-ready');first.mark('tiles-ready');assert.equal(events.filter(e=>e[0]==='measure').length,2);assert.notEqual(events[1][1],events[3][1]);
first.stop();first.mark('tiles-ready');assert.equal(events.length,5);const second=compiled.exports.mapStartupMetrics(clock);second.mark('tiles-ready');assert.notEqual(events[0][1],events[5][1]);
assert.doesNotThrow(()=>compiled.exports.mapStartupMetrics({mark(){throw Error('unavailable')},measure(){throw Error('unavailable')}}).mark('controls-ready'));
assert.ok(!/gps|owner|recover|report=|fetch\(/i.test(JSON.stringify(events)));console.log('Passed map milestone separation, deduplication, retry and privacy checks.');
