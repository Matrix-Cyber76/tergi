import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const source=ts.transpile(fs.readFileSync('lib/browser-fetch.ts','utf8'),{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS});
let network,activeTimers=0;
const compiledModule={exports:{}};
// Deliberately supply no AbortSignal.any or AbortSignal.timeout.
vm.runInNewContext(source,{module:compiledModule,exports:compiledModule.exports,AbortController,fetch:(...args)=>network(...args),setTimeout:(fn,ms)=>{activeTimers++;return setTimeout(()=>{activeTimers--;fn()},ms)},clearTimeout:id=>{if(!id._destroyed)activeTimers--;clearTimeout(id)}});
const {browserFetch}=compiledModule.exports;
network=async(_url,options)=>{assert.equal(options.cache,'no-store');assert.ok(options.signal instanceof AbortSignal);return new Response('ok')};
assert.equal(await (await browserFetch('/map',{cache:'no-store'})).text(),'ok');assert.equal(activeTimers,0);
network=(_url,{signal})=>new Promise((resolve,reject)=>{if(signal.aborted)reject(new Error('aborted'));else signal.addEventListener('abort',()=>reject(new Error('aborted')),{once:true})});
const parent=new AbortController();const pending=browserFetch('/map',{signal:parent.signal});parent.abort();await assert.rejects(pending,/aborted/);assert.equal(activeTimers,0);
await assert.rejects(browserFetch('/map',{},10),/aborted/);assert.equal(activeTimers,0);
const stopped=new AbortController();stopped.abort();await assert.rejects(browserFetch('/map',{signal:stopped.signal}),/aborted/);assert.equal(activeTimers,0);
network=async()=>{throw Error('offline')};await assert.rejects(browserFetch('/map'),/offline/);assert.equal(activeTimers,0);
console.log('Mobile-compatible fetch: success, cancellation, timeout, pre-aborted request and network failure passed; timers cleaned up.');
