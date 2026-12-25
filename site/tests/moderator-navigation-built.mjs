import {localTestURL} from "./local-only.mjs";
import assert from 'node:assert/strict';
const base=localTestURL(5174);let checks=0;
for(const path of ['/','/map','/contributions']){
 const response=await fetch(base+path);assert.equal(response.status,200);checks++;
 const html=await response.text();
 if(path!=='/contributions'){assert.match(html,/<a[^>]+href="\/admin"[^>]*>მოდერატორის შესვლა<\/a>/);checks++;}
}
const session=await fetch(base+'/api/v2/session');assert.match(session.headers.get('cache-control'),/(?:^|,\s*)no-store(?:,|$)/);checks++;
const admin=await fetch(base+'/admin');assert.equal(admin.status,200);checks++;
assert.match(admin.headers.get('cache-control'),/no-store/);checks++;
console.log(JSON.stringify({passed:true,checks,scope:'Discoverable public moderator entry points, working routes, private session/admin cache policy. Local built server only.'}));
