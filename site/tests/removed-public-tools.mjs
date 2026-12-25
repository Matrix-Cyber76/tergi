import {localTestURL} from "./local-only.mjs";
import assert from 'node:assert/strict';
const base=localTestURL(5174);
assert.ok(['127.0.0.1','localhost'].includes(new URL(base).hostname));
let checks=0;const check=(value,message)=>{assert.ok(value,message);checks++};
for(const path of ['/api/v2/analytics','/api/v2/analytics.csv','/api/v2/statistics','/api/v2/admin/forward']){
 for(const method of ['GET','POST']){const r=await fetch(base+path,{method,headers:{Origin:base}});check(r.status===410,path+' removed for '+method);check(/no-store/.test(r.headers.get('cache-control')||''),'Retirement response is not cached')}
}
for(const path of ['/','/map','/rules','/contributions']){
 const response=await fetch(base+path),html=await response.text();check(response.ok,path+' remains available');check(!/href=["'][^"']*\/statistics/.test(html),'No statistics navigation on '+path);check(!/area-analytics|Prepare an appeal|მიმართვის მომზადება|სავარაუდოდ შესაბამისი უწყება/.test(html),'No speculative tools on '+path);
}
check((await fetch(base+'/statistics')).status===404,'Removed statistics page has no remaining application route');
console.log(JSON.stringify({passed:true,checks,scope:'Removed analytics/statistics and email endpoints, no stale navigation, and working main public routes. Local server only.'}));
