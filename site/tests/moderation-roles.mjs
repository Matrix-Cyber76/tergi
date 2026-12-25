import fs from 'node:fs';import vm from 'node:vm';import ts from 'typescript';import assert from 'node:assert/strict';import {createHash,randomUUID} from 'node:crypto';
let checks=0;class ApiError extends Error{constructor(message,status=400){super(message);this.status=status}}
const r={id:randomUUID(),owner:'report-author',recovery_hash:'recovered-hash',moderation_revision:0,moderation:'Published',status:'Reported',resolution_claim:1};
const reached=Error('Storage reached after role check');let allowStorage=false;
const server={db:()=>({prepare:()=>{if(!allowStorage)throw reached;return{bind(){return this},first:async()=>null}}}),getReport:async()=>r,present:async()=>({}),reference:()=>'',hash:async s=>createHash('sha256').update(s).digest('hex'),now:()=>new Date().toISOString(),uid:randomUUID,rate:async()=>{},readJson:request=>request.json(),ApiError,requireOwner:c=>{if(c.role!=='owner')throw new ApiError('Owner required',403)},mine:(r,c)=>r.owner===c.owner||r.owner===c.visitor||!!c.recovery&&c.recovery===r.recovery_hash};
const model={reviewSections:['needs','new','privacy','corrections','repairs','community','all'],decisionReasons:['Decision corrected'],proposalPending:p=>!p.reviewState,decisionSuccess:()=>'',actionSuccess:{}};
const compiledModule={exports:{}};vm.runInNewContext(ts.transpile(fs.readFileSync('lib/moderation.ts','utf8'),{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}),{module:compiledModule,exports:compiledModule.exports,Request,URL,Date,Math,Number,JSON,Error,require:name=>name==='cloudflare:workers'?{env:{}}:name==='./server'?server:name==='./catalog'?{categories:[],statuses:[],normalizeStatus:s=>s}:name==='./location'?{}:name==='./moderation-model'?model:null});
const {moderationInbox,moderationRoute,applyModeration}=compiledModule.exports;
for(const c of [{admin:false,role:'resident'},{admin:false,role:'responder'},{admin:true,role:'responder'}]){
 await assert.rejects(()=>moderationInbox(c,new URL('https://test.invalid/?section=needs')),e=>e.status===403);checks++;
 await assert.rejects(()=>applyModeration(new Request('https://test.invalid/',{method:'POST',body:'{}'}),c),e=>e.status===403);checks++;
}
for(const role of ['owner','moderator']){await assert.rejects(()=>moderationInbox({admin:true,role},new URL('https://test.invalid/?section=needs')),e=>e===reached);checks++}
await assert.rejects(()=>moderationRoute(new Request('https://test.invalid/admin/system'),{admin:true,role:'moderator'},'admin/system'),e=>e.status===403);checks++;
allowStorage=true;
for(const identity of [{owner:'report-author',visitor:'different'},{owner:'different',visitor:'report-author'},{owner:'different',visitor:'different',recovery:'recovered-hash'}]){
 const request=new Request('https://test.invalid/',{method:'POST',body:JSON.stringify({id:r.id,itemKey:'report:'+r.id,requestId:randomUUID(),expectedRevision:0,action:'claim-confirm',independentlyVerified:true,note:'Synthetic independent evidence.'})});
 await assert.rejects(()=>applyModeration(request,{...identity,admin:true,role:'moderator'}),e=>e.status===403&&/own report/.test(e.message));checks++;
}
console.log(JSON.stringify({passed:true,checks,scope:'Actual moderation entry points with mocked storage: owner/moderator access, responder isolation even with admin boolean, owner-only system, and prohibition of self-verification through signed-in, anonymous or recovered ownership.'},null,2));
