import {localTestURL} from "./local-only.mjs";
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import fs from 'node:fs';
import {localSQL} from './local-db.mjs';
const base=localTestURL(5173);let checks=0;
class Client{
 cookies=new Map();
 async raw(path,body){const r=await fetch(base+path,{method:body===undefined?'GET':'POST',redirect:'manual',headers:{Origin:base,Cookie:[...this.cookies].map(([k,v])=>k+'='+v).join('; '),...(body===undefined?{}:{'Content-Type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body)});for(const c of r.headers.getSetCookie()){const [s]=c.split(';'),i=s.indexOf('=');this.cookies.set(s.slice(0,i),s.slice(i+1))}return r}
 async api(path,body,status=200){const r=await this.raw('/api/v2/'+path,body),data=await r.json();assert.equal(r.status,status,path+' '+JSON.stringify(data));checks++;return data}
}
const admin=new Client(),publicClient=new Client();await admin.raw('/signin-with-tergi?return_to=/');await publicClient.api('session');
for(const path of ['admin/queue?section=needs','admin/review?key=report:'+randomUUID(),'admin/activity','admin/system'])await publicClient.api(path,undefined,403);
await publicClient.api('admin/moderate',{},403);await admin.api('admin/moderate',{id:randomUUID(),action:'approve'},428);
const quote=v=>"'"+String(v).replaceAll("'","''")+"'",fixtureOwner='fixture:moderation:'+randomUUID(),ids=[];
function report(title,extra={}){const id=randomUUID();ids.push(id);const data={id,title,description:'Synthetic local moderation fixture only. No real person, camera or GPS.',category:'Roads & movement',subcategory:'Damaged roads & potholes',place:'თბილისი · local fixture',municipality:'Tbilisi',lat:41.7151,lng:44.8271,owner:fixtureOwner,status:'Reported',moderation:'Pending',created:'2026-10-01T12:00:00Z',updated:'2026-10-01T12:00:00Z',...extra};localSQL('INSERT INTO reports('+Object.keys(data).join(',')+') VALUES('+Object.values(data).map(quote).join(',')+')');return id}
function flag(id,kind,proposed=[],extra={}){const data={id:randomUUID(),report_id:id,owner:fixtureOwner,kind,reason:'Synthetic evidence for independent review.',state:'Pending',case_key:id+':'+kind,proposed:JSON.stringify(proposed),evidence:'[]',created:'2026-10-02T12:00:00Z',...extra};localSQL('INSERT INTO report_flags('+Object.keys(data).join(',')+') VALUES('+Object.values(data).map(quote).join(',')+')');return data.id}
async function record(key){return admin.api('admin/review?key='+encodeURIComponent(key))}
async function decide(key,action,extra={},status=200){const r=await record(key);return admin.api('admin/moderate',{id:r.report.id,itemKey:key,action,requestId:randomUUID(),expectedRevision:r.report.revision,...extra},status)}
const marker='ModSearch'+randomUUID().slice(0,8);
try{
 for(let i=0;i<37;i++)report(marker+' '+String(i).padStart(2,'0'),{created:new Date(Date.UTC(2026,9,1,i)).toISOString()});
 const queue=await admin.api('admin/queue?section=new&q='+marker);assert.equal(queue.total,37);assert.equal(queue.items.length,30);assert.equal(queue.pages,2);checks+=3;
 const second=await admin.api('admin/queue?section=new&q='+marker+'&page=1');assert.equal(second.items.length,7);assert.ok(!queue.items.some(a=>second.items.some(b=>a.key===b.key)));checks+=2;
 const found=await admin.api('admin/queue?section=new&q='+marker+'%2036');assert.equal(found.total,1);assert.equal(found.items[0].title,marker+' 36');checks+=2;
 const refSearch=await admin.api('admin/queue?section=all&q='+found.items[0].reference);assert.equal(refSearch.total,1);checks++;
 const filtered=await admin.api('admin/queue?section=new&q='+marker+'&visibility=Published');assert.equal(filtered.total,0);assert.ok(filtered.queueTotal>=37);assert.equal(filtered.counts.new,queue.counts.new);checks+=3;
 const firstId=queue.items[0].reportId,key='new:'+firstId,initial=await record(key);
 const body={id:firstId,itemKey:key,action:'approve',expectedRevision:initial.report.revision,requestId:randomUUID(),note:'STAFF-ONLY-SECRET',publicExplanation:'Reviewed for publication.'};
 const retry=await Promise.all([admin.api('admin/moderate',body),admin.api('admin/moderate',body)]);assert.ok(retry.some(r=>r.duplicate));assert.equal(localSQL('SELECT count(*) AS n FROM moderation_decisions WHERE id='+quote(body.requestId))[0].n,1);checks+=2;
 const changed=await publicClient.api('report/'+firstId);assert.equal(changed.report.moderation,'Published');assert.ok(!JSON.stringify(changed).includes('STAFF-ONLY-SECRET'));assert.ok(!JSON.stringify(changed).includes('moderation_revision'));checks+=3;
 await admin.api('admin/moderate',{...body,note:'different'},409);
 await admin.api('admin/moderate',{...body,requestId:randomUUID(),action:'hide',reason:'Privacy exposure'},409);
 const parallel=await record('report:'+firstId),decision={id:firstId,itemKey:'report:'+firstId,action:'next-action',nextAction:'Community follow-up',expectedRevision:parallel.report.revision};
 const outcomes=await Promise.all([admin.raw('/api/v2/admin/moderate',{...decision,requestId:randomUUID()}),admin.raw('/api/v2/admin/moderate',{...decision,nextAction:'Resident confirmation',requestId:randomUUID()})]);assert.deepEqual(outcomes.map(r=>r.status).sort(),[200,409]);checks++;
 const stale=await record('report:'+firstId);flag(firstId,'Abuse');await admin.api('admin/moderate',{...decision,expectedRevision:stale.report.revision,requestId:randomUUID()},409);
 const privacy=flag(firstId,'Privacy removal'),privacy2=flag(firstId,'Privacy removal',[],{case_key:'',reason:'Another legacy allegation.'});
 const concerns=await admin.api('admin/queue?section=privacy&q='+marker+'%2000');assert.equal(concerns.items.filter(i=>i.kind==='Privacy removal').length,1);checks++;
 await decide('case:'+privacy,'flag-close');assert.ok(localSQL('SELECT state FROM report_flags WHERE id IN ('+quote(privacy)+','+quote(privacy2)+')').every(f=>f.state==='Reviewed'));assert.equal((await publicClient.api('report/'+firstId)).report.status,'Reported');checks+=2;
 const current=await record('report:'+firstId),proposals=[{title:'Correction A',description:current.report.description,category:current.report.category,subcategory:current.report.subcategory,reason:'First independent evidence.'},{title:'Correction B',description:current.report.description,category:current.report.category,subcategory:current.report.subcategory,reason:'Second independent evidence.'}];
 const correction=flag(firstId,'Correction',proposals);await decide('case:'+correction,'case-accept',{proposalIndex:1});let row=localSQL('SELECT * FROM report_flags WHERE id='+quote(correction))[0];assert.equal(row.state,'Pending');assert.equal(JSON.parse(row.proposed)[0].reviewState,undefined);assert.equal(JSON.parse(row.proposed)[1].reviewState,'Accepted');assert.equal((await publicClient.api('report/'+firstId)).report.title,'Correction B');checks+=4;
 const audit=localSQL('SELECT * FROM moderation_decisions WHERE target_id='+quote(correction+':1'))[0];assert.ok(!audit.before_json.includes(marker));assert.ok(!audit.after_json.includes('Correction B'));assert.ok(JSON.parse(audit.after_json).textHashes.title);assert.throws(()=>localSQL('UPDATE moderation_decisions SET reason=reason WHERE id='+quote(audit.id)));checks+=4;
 await decide('case:'+correction,'case-reject',{proposalIndex:0,reason:'Insufficient evidence'});row=localSQL('SELECT * FROM report_flags WHERE id='+quote(correction))[0];assert.equal(row.state,'Accepted');assert.equal((await publicClient.api('report/'+firstId)).report.title,'Correction B');checks+=2;
 const otherId=ids[1],foreignPhoto=randomUUID(),privatePhoto=randomUUID(),photo=randomUUID();for(const [pid,rid,purpose] of [[foreignPhoto,otherId,'Report'],[privatePhoto,firstId,'Case'],[photo,firstId,'Report']])localSQL('INSERT INTO report_photos(id,report_id,created,hidden,sha,purpose) VALUES('+[pid,rid,new Date().toISOString(),0,pid,purpose].map(quote).join(',')+')');
 await decide('report:'+firstId,'photo-hide',{photoId:foreignPhoto,reason:'Privacy exposure'},404);await decide('report:'+firstId,'photo-show',{photoId:privatePhoto,reason:'Decision corrected'},404);
 await decide('report:'+firstId,'photo-hide',{photoId:photo,reason:'Privacy exposure'});assert.equal(localSQL('SELECT hidden FROM report_photos WHERE id='+quote(photo))[0].hidden,1);assert.equal((await publicClient.api('report/'+firstId)).report.moderation,'Published');checks+=2;
 localSQL('UPDATE report_photos SET deleted_at='+quote(new Date().toISOString())+' WHERE id='+quote(photo));await decide('report:'+firstId,'photo-show',{photoId:photo,reason:'Decision corrected'},404);
 localSQL('UPDATE reports SET resolution_claim=1 WHERE id='+quote(firstId));await decide('claim:'+firstId,'claim-confirm',{note:'Independent evidence required.'},400);await decide('claim:'+firstId,'claim-confirm',{note:'Independent synthetic verification.',independentlyVerified:true});assert.equal((await publicClient.api('report/'+firstId)).report.verification,'Moderator verified');checks++;
 const reopen=flag(firstId,'Reopen',[{reason:'Synthetic recurrence; retain earlier fix.'}]);await decide('case:'+reopen,'case-accept',{proposalIndex:0});assert.equal((await publicClient.api('report/'+firstId)).report.status,'Reported');assert.ok((await record('report:'+firstId)).audit.some(a=>a.action==='claim-confirm'));checks+=2;
 const expiryId=report('Expiry synthetic',{moderation:'Published',expires_at:'2020-01-01T00:00:00Z'});await decide('expiry:'+expiryId,'expiry-followup');assert.equal((await publicClient.api('report/'+expiryId)).report.status,'Reported');checks++;
 const expiry=flag(expiryId,'Expiry',[{reason:'Disruption ended, no repair claimed.',result:'Ended'}]);await decide('case:'+expiry,'case-accept',{proposalIndex:0});assert.equal((await publicClient.api('report/'+expiryId)).report.archiveState,'Archived');assert.notEqual((await publicClient.api('report/'+expiryId)).report.verification,'Moderator verified');checks+=2;
 const impact=randomUUID();localSQL('INSERT INTO confirmations(id,report_id,owner,impact,moderation,created) VALUES('+[impact,firstId,fixtureOwner,'Synthetic access impact.','Pending',new Date().toISOString()].map(quote).join(',')+')');await decide('impact:'+impact,'impact-approve');assert.equal((await publicClient.api('report/'+firstId)).report.impacts.length,1);checks++;
 const event=randomUUID();localSQL('INSERT INTO cleanup_events(id,report_id,owner,title,meeting,lat,lng,starts,created) VALUES('+[event,firstId,fixtureOwner,'Synthetic cleanup','Public fixture meeting place',41.7151,44.8271,new Date().toISOString(),new Date().toISOString()].map(quote).join(',')+')');await decide('event:'+event,'event-approve');assert.equal((await publicClient.api('report/'+firstId)).report.cleanupEvents.length,1);checks++;
 await decide('report:'+firstId,'status',{status:'Assigned',service:'Synthetic service'});assert.equal((await publicClient.api('report/'+firstId)).report.delivery,'Not sent');checks++;
 await decide('report:'+firstId,'delivery',{delivery:'Receipt recorded',service:'Synthetic service',receipt:''},400);
 await decide('report:'+firstId,'status',{status:'Resolved'},400);
 const system=await admin.api('admin/system');assert.ok(Array.isArray(system.backups));const activity=await admin.api('admin/activity?q=Correction%20B');assert.ok(activity.total>0);assert.ok(activity.items.every(a=>!('payload_hash'in a)));checks+=3;
 const transparency=await publicClient.api('transparency');assert.ok(!JSON.stringify(transparency).includes('STAFF-ONLY-SECRET'));assert.ok(!JSON.stringify(transparency).includes(fixtureOwner));checks+=2;
 localSQL('UPDATE reports SET deleted_at='+quote(new Date().toISOString())+",moderation='Withdrawn' WHERE id="+quote(firstId));const withdrawn=await record('report:'+firstId);assert.equal(withdrawn.report.lat,null);assert.equal(withdrawn.report.description,'');assert.equal(withdrawn.actions.length,0);checks+=3;await decide('report:'+firstId,'approve',{},403);
 console.log(JSON.stringify({passed:true,checks,scope:'Local-only fixtures: global queue search/pagination/counts, role denial, atomic concurrent decisions, idempotency, stale evidence, grouped allegations, scoped proposals/photos, independent fixes, expiry, community decisions, audit immutability/minimization, public/private separation and withdrawn content.'},null,2));
 fs.writeFileSync('outputs/moderation-tests.json',JSON.stringify({passed:true,checks}));
}finally{
 // Fixtures from this run only. Runtime data is never included in publication.
 for(const id of ids){for(const table of ['event_rsvps'])localSQL('DELETE FROM '+table+' WHERE event_id IN (SELECT id FROM cleanup_events WHERE report_id='+quote(id)+')');for(const table of ['moderation_decisions','report_events','report_photos','report_flags','confirmations','report_follows','cleanup_events'])localSQL('DELETE FROM '+table+' WHERE report_id='+quote(id));localSQL('DELETE FROM reports WHERE id='+quote(id))}
}
