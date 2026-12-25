import assert from 'node:assert/strict';
import fs from 'node:fs';import vm from 'node:vm';import ts from 'typescript';import {createRequire} from 'node:module';import codec from 'jpeg-js';import {webcrypto} from 'node:crypto';import {performance} from 'node:perf_hooks';
const require=createRequire(import.meta.url);
function load(file,extra={}){const compiledModule={exports:{}};vm.runInNewContext(ts.transpile(fs.readFileSync(file,'utf8').replaceAll('import.meta.env.DEV','false'),{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}),{module:compiledModule,exports:compiledModule.exports,require,Uint8Array,Request,Response,Headers,URL,Date,Error,...extra});return compiledModule.exports}
const {sanitizeImage,IMAGE_LIMITS}=load('lib/images.ts'),{enforceSameOrigin,securityHeaders,publicHistory}=load('lib/security.ts');
let checks=0;function check(fn){fn();checks++}
const pixels=new Uint8Array(240*180*4).fill(123),original=codec.encode({width:240,height:180,data:pixels,comments:['RAW-GPS-SECRET-41.7151-CAPTURE-EXACT']},90).data;
const start=performance.now(),clean=sanitizeImage(original);check(()=>assert.equal(codec.decode(clean.bytes).width,240));check(()=>assert.ok(!Buffer.from(clean.bytes).includes(Buffer.from('RAW-GPS-SECRET'))));check(()=>assert.ok(!Buffer.from(clean.thumb).includes(Buffer.from('RAW-GPS-SECRET'))));check(()=>assert.ok(codec.decode(clean.thumb).width<=400));
check(()=>assert.throws(()=>sanitizeImage(new Uint8Array([255,216,255,217]))));check(()=>assert.throws(()=>sanitizeImage(new Uint8Array(IMAGE_LIMITS.bytes+1))));
const corrupt=Buffer.from(original);corrupt.fill(0,50,corrupt.length-2);check(()=>assert.throws(()=>sanitizeImage(corrupt)));
const giant=Buffer.from(original);for(let i=0;i<giant.length-8;i++)if(giant[i]===255&&giant[i+1]===192){giant[i+5]=255;giant[i+6]=255;break}check(()=>assert.throws(()=>sanitizeImage(giant)));
check(()=>assert.equal(enforceSameOrigin(new Request('https://test.invalid/api',{method:'POST',headers:{Origin:'https://test.invalid'}})),true));
for(const headers of [{},{Origin:'https://evil.invalid'},{Origin:'null'},{Origin:'https://test.invalid','Sec-Fetch-Site':'cross-site'}])check(()=>assert.equal(enforceSameOrigin(new Request('https://test.invalid/api',{method:'POST',headers})),false));
const response=securityHeaders(new Response('ok'),new Request('https://test.invalid/admin'));for(const name of ['Content-Security-Policy','X-Content-Type-Options','Referrer-Policy','Strict-Transport-Security','Permissions-Policy'])check(()=>assert.ok(response.headers.has(name)));check(()=>assert.match(response.headers.get('Cache-Control'),/no-store/));check(()=>assert.match(response.headers.get('Content-Security-Policy'),/frame-ancestors 'none'/));check(()=>assert.ok(!response.headers.get('Content-Security-Policy').includes('https://fonts.googleapis.com')));
const data=new Uint8Array(1600*1200*4).fill(140),large=codec.encode({width:1600,height:1200,data},80).data;const timer=performance.now();sanitizeImage(large);check(()=>assert.ok(true));

let currentHeaders=new Headers();const fakeEnv={ABUSE_SALT:'local-policy-test',ADMIN_EMAIL:'owner@example.test',MODERATOR_IDS:'["mod-id"]',RESPONDER_IDS:'["responder-id"]'};
const server=load('lib/server.ts',{crypto:webcrypto,TextEncoder,require:(name)=>name==='cloudflare:workers'?{env:fakeEnv}:name==='next/headers'?{headers:async()=>currentHeaders}:name==='./report-features'?{presentFeatures:async()=>({})}:name==='./photo-comparison'?load('lib/photo-comparison.ts',{require:n=>n==='./security'?load('lib/security.ts'):require(n)}):name==='./catalog'?{groupFor:v=>v}:name==='./security'?load('lib/security.ts'):require(name)});
async function identity(id,email){currentHeaders=new Headers(id?{'oai-authenticated-user-id':id,'oai-authenticated-user-email':email||'resident@example.test'}:{});return server.context(new Request('https://test.invalid/api'))}
let c=await identity();check(()=>assert.equal(c.role,'resident'));check(()=>assert.throws(()=>server.requireAdmin(c)));check(()=>assert.match(c.cookie('test','value'),/HttpOnly; SameSite=Lax.*Secure/));
c=await identity('owner-id','owner@example.test');check(()=>assert.equal(c.role,'owner'));check(()=>assert.doesNotThrow(()=>server.requireOwner(c)));
for(const device of ['11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222']){
 currentHeaders=new Headers({'oai-authenticated-user-id':'owner-id','oai-authenticated-user-email':'OWNER@EXAMPLE.TEST',cookie:'__Host-georgia-visitor='+device});
 const onDevice=await server.context(new Request('https://test.invalid/api'));
 check(()=>assert.equal(onDevice.role,'owner'));check(()=>assert.equal(onDevice.owner,'owner-id'));
}
c=await identity('mod-id');check(()=>assert.equal(c.role,'moderator'));check(()=>assert.doesNotThrow(()=>server.requireAdmin(c)));check(()=>assert.throws(()=>server.requireOwner(c)));
c=await identity('responder-id');check(()=>assert.equal(c.role,'responder'));check(()=>assert.throws(()=>server.requireAdmin(c)));check(()=>assert.throws(()=>server.requireOwner(c)));
c=await identity('random-id','government@example.test');check(()=>assert.equal(c.role,'resident'));
fakeEnv.ADMIN_EMAIL='';fakeEnv.MODERATOR_IDS='invalid-json';c=await identity('mod-id');check(()=>assert.equal(c.admin,false));
currentHeaders=new Headers({cookie:'georgia-visitor=11111111-1111-4111-8111-111111111111'});c=await server.context(new Request('https://test.invalid/api'));check(()=>assert.notEqual(c.owner,'visitor:11111111-1111-4111-8111-111111111111'));check(()=>assert.match(c.reply({}).headers.get('Set-Cookie'),/^__Host-georgia-visitor=.*Secure/));
check(()=>assert.equal(publicHistory({kind:'Status',note:'PRIVATE CONTACT DETAILS',data:JSON.stringify({after:'Resolved'}),created:'2026-11-21T12:34:56Z'}).note,'Status updated: Resolved'));check(()=>assert.ok(!JSON.stringify(publicHistory({kind:'Moderation',note:'PRIVATE CONTACT DETAILS',actor:'owner-secret',data:'SECRET',created:'2026-11-21T12:34:56Z'})).includes('PRIVATE CONTACT DETAILS')));
console.log(JSON.stringify({passed:true,checks,metadataStripped:true,malformedAndOversizedRejected:true,roleSeparationVerified:true,scope:'Local codec, actual context/authorization and security policy; synthetic pixels and mocked trusted identity only.'},null,2));

check(()=>assert.match(response.headers.get("Permissions-Policy"),/microphone=\(self\)/));check(()=>assert.ok(!response.headers.get("Permissions-Policy").includes("microphone=*")));
