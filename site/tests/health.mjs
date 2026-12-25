import fs from 'node:fs';import vm from 'node:vm';import ts from 'typescript';import assert from 'node:assert/strict';
const env={ABUSE_SALT:'PRIVATE-SECRET',DB:{prepare:()=>({first:async()=>({id:'PRIVATE-REPORT'})})},BUCKET:{head:async()=>null}},compiled={exports:{}};
vm.runInNewContext(ts.transpile(fs.readFileSync('app/api/health/route.ts','utf8'),{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}),{module:compiled,exports:compiled.exports,require:()=>({env}),Response,Promise});
let response=await compiled.exports.GET();assert.equal(response.status,200);assert.deepEqual(await response.json(),{status:'ok'});assert.match(response.headers.get('Cache-Control'),/no-store/);
env.DB.prepare=()=>{throw Error('PRIVATE-DATABASE-PATH')};response=await compiled.exports.GET();assert.equal(response.status,503);assert.deepEqual(await response.json(),{status:'unavailable'});
env.ABUSE_SALT='';response=await compiled.exports.GET();assert.equal(response.status,503);assert.equal(await response.text(),'{"status":"unavailable"}');console.log('Readiness: healthy, dependency failure and missing configuration return bounded, non-sensitive responses.');
