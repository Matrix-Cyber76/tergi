import {localTestURL} from "./local-only.mjs";
import fs from 'node:fs';import {randomUUID} from 'node:crypto';import assert from 'node:assert/strict';import {localSQL} from './local-db.mjs';
const {id,photo}=JSON.parse(fs.readFileSync('outputs/security-fixture.json','utf8')),row=localSQL("SELECT title,moderation FROM reports WHERE id='"+id+"'")[0];assert.ok(row?.title.startsWith('Security fixture '));assert.equal(row.moderation,'Withdrawn');
localSQL("UPDATE reports SET deleted_at='2000-01-01T00:00:00Z' WHERE id='"+id+"'");localSQL("DELETE FROM rate_limits WHERE id LIKE 'backup:____-__-__'");
const marker='retention-fixture-'+randomUUID();localSQL("INSERT INTO telemetry(id,kind,created) VALUES('"+marker+"','camera_error','2000-01-01T00:00:00Z')");localSQL("INSERT INTO rate_limits(id,count,expires) VALUES('"+marker+"',1,1)");
const base=localTestURL(5174),r=await fetch(base+'/api/v2/session');assert.equal(r.status,200);assert.deepEqual(await r.json(),{signedIn:false,admin:false,role:'resident'});
for(const name of ['Content-Security-Policy','X-Content-Type-Options','Referrer-Policy','Permissions-Policy','X-Frame-Options'])assert.ok(r.headers.has(name),name);assert.match(r.headers.get('Cache-Control'),/no-store/);
assert.equal((await fetch(base+'/api/v2/admin/queue')).status,403);assert.equal((await fetch(base+'/signin-with-tergi?return_to=/')).status,404);
for(let i=0;i<40;i++){if(!localSQL("SELECT id FROM reports WHERE id='"+id+"'").length)break;await new Promise(resolve=>setTimeout(resolve,250))}
assert.equal(localSQL("SELECT id FROM reports WHERE id='"+id+"'").length,0);assert.equal(localSQL("SELECT id FROM report_photos WHERE id='"+photo+"'").length,0);assert.equal(localSQL("SELECT id FROM telemetry WHERE id='"+marker+"'").length,0);assert.equal(localSQL("SELECT id FROM rate_limits WHERE id='"+marker+"'").length,0);
assert.equal((await fetch(base+'/api/photos/'+photo)).status,404);assert.ok(localSQL("SELECT id FROM backup_snapshots WHERE verified=1").length);
console.log(JSON.stringify({passed:true,productionStyleLocal:true,headersVerified:true,privilegedAccessDeniedWithoutConfiguration:true,devSignInAbsent:true,expiredWithdrawnFixturePurged:true,technicalRetentionVerified:true,scope:'Built local Worker and disposable synthetic fixture only; no production activity.'},null,2));

const health=await fetch(base+"/api/health");assert.equal(health.status,200);assert.deepEqual(await health.json(),{status:"ok"});assert.match(health.headers.get("Cache-Control"),/no-store/);
