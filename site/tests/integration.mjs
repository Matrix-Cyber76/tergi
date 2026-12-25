import {localTestURL} from "./local-only.mjs";
import {moderationRequest} from "./moderation-request.mjs";
import {DatabaseSync} from "node:sqlite";
function localSQL(sql){
 assert.equal(process.cwd(),process.env.TERGI_DATA);
 assert.equal(fs.readFileSync('.tergi-local-fixture','utf8'),'synthetic-only');
 const db=new DatabaseSync('tergi.sqlite');
 try{db.exec(sql)}finally{db.close()}
}
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {randomUUID,randomBytes,createHash} from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import {verifyRestore} from "../scripts/verify-restore.mjs";
const base=localTestURL(5173);
if(!/^http:\/\/(127\.0\.0\.1|localhost):/.test(base))throw Error("Integration tests only run against a local development server.");
let checks=0;
class Client{
 cookies=new Map();
 async raw(route,body,options={}){const headers={Origin:base,...(body instanceof FormData?{}:body===undefined?{}:{"Content-Type":"application/json"}),...(options.headers||{})};if(this.cookies.size)headers.Cookie=[...this.cookies].map(([k,v])=>k+"="+v).join("; ");const response=await fetch(base+route,{method:body===undefined?"GET":"POST",...options,headers,body:body===undefined?undefined:body instanceof FormData?body:JSON.stringify(body),redirect:options.redirect||"follow"});for(const c of response.headers.getSetCookie()){const [kv]=c.split(";"),i=kv.indexOf("=");this.cookies.set(kv.slice(0,i),kv.slice(i+1))}return response}
 async api(route,body,status=200){if(route==="admin/moderate")body=await moderationRequest(this,body);const r=await this.raw("/api/v2/"+route,body),d=await r.json();assert.equal(r.status,status,route+" "+JSON.stringify(d));checks++;return d}
}
const owner=new Client(),other=new Client(),admin=new Client();
assert.equal((await owner.api("session")).signedIn,false);await other.api("session");await admin.api("admin/queue",undefined,403);

admin.cookies.set(...process.env.TEST_COOKIE.split('='));assert.equal((await admin.api("session")).admin,true);
const jpeg=await sharp({create:{width:220,height:160,channels:3,background:"#426e56"}}).jpeg().toBuffer();
async function proof(client){const challenge=await client.api("challenge",{});let nonce=0;while(!createHash("sha256").update(challenge.id+":"+nonce).digest("hex").startsWith("000"))nonce++;await new Promise(r=>setTimeout(r,800));return {challengeId:challenge.id,nonce:String(nonce)}}
// An unauthenticated visitor can send a private letter but cannot list or mark letters.
const correspondent=new Client();
await correspondent.api("session");
const letter={key:randomUUID(),message:"Private local test <i>only</i>"};
await correspondent.api("admin/letters",undefined,403);
await correspondent.api("contact",{...letter,message:"x".repeat(2001)},400);
for(let i=0;i<2;i++)await correspondent.api("contact",{...letter,...await proof(correspondent)},201);
const mail=await admin.api("admin/letters");
assert.equal(mail.items.length,1);
assert.equal(mail.items[0].message,letter.message);
assert.equal(mail.unread,1);
assert.deepEqual(Object.keys(mail.items[0]).sort(),["day","id","message","seen"]);
await correspondent.api("admin/letters",{id:mail.items[0].id},403);
await admin.api("admin/letters",{id:mail.items[0].id});
assert.equal((await admin.api("admin/letters")).unread,0);
assert.ok(!JSON.stringify(await correspondent.api("reports")).includes(letter.message));
function form(title,proofData={}){const f=new FormData(),token=randomBytes(32).toString("hex");for(const [k,v] of Object.entries({title,description:"A local development fixture. This is not a real public report.",category:"Roads & sidewalks",place:"Tbilisi (local test)",urgency:"Routine",requestKey:randomUUID(),recoveryToken:token,lat:41.7151,lng:44.8271,gpsLat:41.7151,gpsLng:44.8271,gpsAccuracy:10,locationAt:Date.now(),capturedAt:Date.now(),captureSource:"camera",photoTimes:JSON.stringify([Date.now()]),privacyReviewed:"true",...proofData}))f.set(k,String(v));f.set("photo",new Blob([jpeg],{type:"image/jpeg"}),"live.jpg");f.set("thumb",new Blob([jpeg],{type:"image/jpeg"}),"thumb.jpg");return f}
const valid=form("Local moderation fixture "+randomUUID().slice(0,6)),token=valid.get("recoveryToken");
await owner.api("reports",valid,400);
const badBoundary=form("Foreign boundary fixture");for(const k of ["lat","gpsLat"])badBoundary.set(k,"43.317");for(const k of ["lng","gpsLng"])badBoundary.set(k,"45.698");await owner.api("reports",badBoundary,400);
const distant=form("Distant pin fixture");distant.set("lat","41.72");await owner.api("reports",distant,400);
const stale=form("Old capture fixture");stale.set("photoTimes",JSON.stringify([Date.now()-600000]));await owner.api("reports",stale,400);
const privacy=form("Privacy unchecked fixture");privacy.set("privacyReviewed","false");await owner.api("reports",privacy,400);
const noPhoto=form("No photo fixture");noPhoto.delete("photo");await owner.api("reports",noPhoto,400);
const p=await proof(owner);for(const [k,v] of Object.entries(p))valid.set(k,v);
const saved=await owner.api("reports",valid,201),id=saved.report.id,photo=saved.report.photos[0];assert.equal(saved.report.moderation,"Pending");assert.equal(saved.report.municipality,"Tbilisi");assert.ok(saved.report.reference.startsWith("GE-"));
assert.ok((await owner.api("reports?mine=1")).reports.some(r=>r.id===id));
await other.api("report/"+id,undefined,404);assert.equal((await other.raw("/api/photos/"+photo)).status,404);
const repeated=await owner.api("reports",valid,201);assert.equal(repeated.report.id,id);assert.equal(repeated.duplicateRequest,true);
await other.api("admin/moderate",{id,action:"approve",note:"Unauthorized change"},403);
const moderated=await admin.api("admin/moderate",{id,action:"approve",note:"Local test evidence reviewed; no real-world claim."});assert.equal(moderated.record.report.moderation,"Published");
assert.equal((await other.raw("/api/photos/"+photo)).status,200);
const seen=await other.api("action",{id,action:"confirm"});await other.api("action",{id,action:"confirm"});assert.equal((await owner.api("report/"+id)).report.confirmations,1);
await other.api("action",{id,action:"edit",title:"Unauthorized edit",description:"Should not be allowed to change someone else's report.",category:"Other",reason:"Unauthorized"},400);
await other.api("action",{id,action:"flag",reason:"Local test: inappropriate content concern for moderation."});
await other.api("action",{id,action:"privacy",reason:"Local test: privacy request about a visible personal detail."});
const queue=await admin.api("admin/queue?filter=Concerns");assert.ok(queue.flags.some(f=>f.report_id===id&&f.kind==="Privacy removal"));
await owner.api("action",{id,action:"claim-resolved",note:"Local fixture: the reporter claims a fix, not independently checked."});let report=(await owner.api("report/"+id)).report;assert.equal(report.status,"Reported");assert.equal(report.resolutionClaim,true);
await admin.api("admin/moderate",{id,action:"status",status:"Assigned",service:"Test municipal public works",note:"Test assignment recorded with a responsible service."});
await admin.api("admin/moderate",{id,action:"delivery",delivery:"Receipt recorded",service:"Test municipal public works",receipt:"",note:"A receipt requires evidence."},400);
await admin.api("admin/moderate",{id,action:"delivery",delivery:"Receipt recorded",service:"Test municipal public works",receipt:"LOCAL-FIXTURE-ACK-001",note:"Synthetic local test acknowledgement; no message was sent."});
await admin.api("admin/moderate",{id,action:"claim-confirm",independentlyVerified:true,note:"Local test moderator verification with explicit recorded evidence."});report=(await other.api("report/"+id)).report;assert.equal(report.status,"Resolved");assert.equal(report.verification,"Moderator verified");assert.equal(report.resolutionClaim,false);assert.ok(report.history.length>=5);

async function newPhoto(){return sharp({create:{width:240,height:180,channels:3,background:"#"+randomBytes(3).toString("hex")}}).jpeg().toBuffer()}
async function reviewForm(client,kind,targetId,reason,extra={},image=null){const photo=image||await newPhoto(),f=new FormData(),p=await proof(client);for(const [k,v] of Object.entries({id:targetId,kind,reason,lat:41.7151,lng:44.8271,gpsLat:41.7151,gpsLng:44.8271,gpsAccuracy:10,locationAt:Date.now(),capturedAt:Date.now(),captureSource:"camera",photoTimes:JSON.stringify([Date.now()]),privacyReviewed:"true",...p,...extra}))f.set(k,String(v));f.set("photo",new Blob([photo],{type:"image/jpeg"}),"evidence.jpg");return f}
const evidenceImage=await newPhoto(),proposal={title:"Corrected local test report",description:"Corrected description for a local evidence-backed case only.",category:"Waste & cleanliness",subcategory:"Litter & overflowing bins"};
const correction=await owner.api("case",await reviewForm(owner,"Correction",id,"Fresh local evidence supports the corrected category.",proposal,evidenceImage));
assert.equal((await other.api("report/"+id)).report.title,saved.report.title);assert.equal((await other.api("report/"+id)).report.status,"Resolved");assert.equal((await other.raw("/api/photos/"+photo)).status,200);
const repeatedCase=await other.api("case",await reviewForm(other,"Correction",id,"The same claim repeated by another visitor adds no priority.",proposal,evidenceImage));assert.equal(repeatedCase.caseId,correction.caseId);assert.equal(repeatedCase.merged,true);
await other.api("admin/moderate",{id,action:"case-accept",caseId:correction.caseId,note:"Claiming official affiliation gives no moderator privileges.",authority:"government"},403);
await admin.api("admin/moderate",{id,action:"case-accept",caseId:correction.caseId,proposalIndex:0,note:"Local evidence examined independently; only the text correction is accepted."});
assert.equal((await other.api("report/"+id)).report.title,proposal.title);assert.equal((await other.api("report/"+id)).report.status,"Resolved");
await owner.api("case",await reviewForm(owner,"Correction",id,"Repeating a closed case requires genuinely new evidence.",proposal,evidenceImage),400);
await admin.api("admin/moderate",{id,action:"photo-hide",photoId:photo,note:"Local test of photo visibility protection."});assert.equal((await other.raw("/api/photos/"+photo)).status,404);assert.equal((await other.api("report/"+id)).report.photos.length,0);
await admin.api("admin/moderate",{id,action:"photo-show",photoId:photo,note:"Local test photo restored after review."});
await admin.api("admin/moderate",{id,action:"hide",note:"Local test of report visibility protection."});await other.api("report/"+id,undefined,404);assert.equal((await other.raw("/api/photos/"+photo)).status,404);assert.equal((await owner.api("report/"+id)).report.photos.length,0);
await admin.api("admin/moderate",{id,action:"approve",note:"Local test report restored for recovery test."});
const recovered=new Client();await recovered.api("session");await recovered.api("recover",{id,token:randomBytes(32).toString("hex")},403);await recovered.api("recover",{id,token});assert.equal((await recovered.api("report/"+id)).report.mine,true);
await recovered.api("action",{id,action:"follow"});assert.ok((await recovered.api("updates")).updates.some(r=>r.id===id));
await admin.api("admin/export-approval",{target:"/api/v2/admin/forward?id="+id,reason:"Removed feature must not receive export approval.",confirmed:true},400);assert.equal((await admin.raw("/api/v2/admin/forward?id="+id,{})).status,410);
const approved=async(target)=>{const approval=await admin.api("admin/export-approval",{target,reason:"Local test of an explicitly approved private download.",confirmed:true});return admin.raw(target,{approval:approval.token})};
const csv=await approved("/api/v2/admin/export?id="+id);assert.equal(csv.status,200);assert.ok((await csv.text()).includes("Receipt"));
const csrf=await other.raw("/api/v2/action",{id,action:"confirm"},{headers:{Origin:"https://untrusted.example"}});assert.equal(csrf.status,403);
await owner.api("telemetry",{kind:"camera_error"});const health=await admin.api("admin/health");assert.ok(health.errors.some(e=>e.kind==="camera_error"));

if(saved.report.videos.length){const video=saved.report.videos[0];const range=await other.raw("/api/photos/"+video,undefined,{headers:{Range:"bytes=0-31"}});assert.equal(range.status,206);assert.equal((await range.arrayBuffer()).byteLength,32);checks++;}
assert.equal((await other.raw("/api/photos/"+photo+"?size=small")).status,200);
const reopenClient=new Client();await reopenClient.api("session");
const reopen=await reopenClient.api("case",await reviewForm(reopenClient,"Reopen",id,"New local evidence shows the same issue returning after a fix."));
assert.equal((await other.api("report/"+id)).report.status,"Resolved");
await admin.api("admin/moderate",{id,action:"case-accept",caseId:reopen.caseId,note:"Local recurring issue independently checked; retain the previous resolution history."});
report=(await other.api("report/"+id)).report;assert.equal(report.status,"Reported");assert.ok(report.history.some(e=>e.kind==="Moderation decision"));assert.ok(report.history.some(e=>e.kind==="Resolution claimed"));
await other.api("action",{id,action:"confirm",impact:"This local test issue obstructs a public route used by residents."});
assert.equal((await other.api("report/"+id)).report.impacts.length,0);
const impactQueue=await admin.api("admin/queue?filter=Community%20explanations");const impact=impactQueue.impacts.find(i=>i.report_id===id);assert.ok(impact);
await admin.api("admin/moderate",{id,action:"impact-approve",confirmationId:impact.id,note:"Local explanation reviewed for privacy and relevance."});
assert.equal((await other.api("report/"+id)).report.impacts.length,1);
const eventProof=await proof(reopenClient),event=await reopenClient.api("event",{reportId:id,title:"Local test cleanup",meeting:"Public test meeting point, no personal contact information.",lat:41.7151,lng:44.8271,starts:new Date(Date.now()+3600000).toISOString(),...eventProof});
assert.equal((await other.api("report/"+id)).report.cleanupEvents.length,0);
await admin.api("admin/moderate",{id,action:"event-approve",eventId:event.id,note:"Local event reviewed; no invitations or external messages are sent."});
await other.api("event-rsvp",{id:event.id});await other.api("event-rsvp",{id:event.id});
report=(await other.api("report/"+id)).report;assert.equal(report.cleanupEvents[0].participants,1);assert.equal(report.cleanupEvents[0].owner,undefined);
function sqlLocal(sql,name){localSQL(sql)}
sqlLocal("UPDATE cleanup_events SET starts='2000-01-01T00:00:00Z' WHERE id='"+event.id+"';","event-clock-fixture");
const completionClient=new Client();await completionClient.api("session");const completion=await completionClient.api("case",await reviewForm(completionClient,"Completion",id,"Local completion photos after the simulated cleanup.",{eventId:event.id}));
await admin.api("admin/moderate",{id,action:"case-accept",caseId:completion.caseId,note:"Local completion photos checked; publish only the reviewed edited evidence."});
assert.equal((await other.api("report/"+id)).report.cleanupEvents[0].state,"Completed");
const manual=new Client();await manual.api("session");const manualForm=form("Manual GPS-jamming fallback fixture",await proof(manual));manualForm.set("locationMode","Manual");manualForm.delete("gpsLat");manualForm.delete("gpsLng");manualForm.set("expiresAt",new Date(Date.now()+120000).toISOString());await manual.api("reports",manualForm,400);manualForm.set("locationMode","GPS");manualForm.set("gpsLat","41.7151");manualForm.set("gpsLng","44.8271");const temporary=await manual.api("reports",manualForm,201);assert.equal(temporary.report.locationMode,"GPS");assert.equal(temporary.report.moderation,"Pending");
await admin.api("admin/moderate",{id:temporary.report.id,action:"approve",note:"Manual unverified location reviewed explicitly for the local fixture."});
sqlLocal("UPDATE reports SET expires_at='2000-01-01T00:00:00Z' WHERE id='"+temporary.report.id+"';","expiry-clock-fixture");
assert.equal((await other.api("report/"+temporary.report.id)).report.archiveState,"Active");
const expiryClient=new Client();await expiryClient.api("session");const expiry=await expiryClient.api("case",await reviewForm(expiryClient,"Expiry",temporary.report.id,"Local evidence confirms the temporary disruption has ended.",{result:"Ended"}));
assert.equal((await other.api("report/"+temporary.report.id)).report.archiveState,"Active");
await admin.api("admin/moderate",{id:temporary.report.id,action:"case-accept",caseId:expiry.caseId,note:"Temporary issue checked before archival; no automatic disappearance."});
assert.equal((await other.api("report/"+temporary.report.id)).report.archiveState,"Archived");assert.ok(!(await other.api("reports")).reports.some(r=>r.id===temporary.report.id));
const contributions=await owner.api("contributions");assert.ok(contributions.reports.some(r=>r.id===id));assert.ok((await other.api("contributions")).supported.some(r=>r.id===id));
const transparency=await other.api("transparency");assert.ok(transparency.records.some(e=>e.report===id));assert.ok(!JSON.stringify(transparency).includes("LOCAL-FIXTURE-ACK"));assert.ok(!JSON.stringify(transparency).includes(token));
const backup=await admin.api("admin/backup",{});const snapshot=await (await approved("/api/v2/admin/backup-file?id="+backup.id)).json();// The server verifies the complete archive. Download this run's fixture subset
// for the independent restore check, rather than exporting years of old local QA media.
const restoreIds=new Set([id,temporary.report.id]);for(const [table,rows] of Object.entries(snapshot.tables))if(table!=="event_rsvps")snapshot.tables[table]=rows.filter(row=>table==="reports"?restoreIds.has(row.id):restoreIds.has(row.report_id));const eventIds=new Set(snapshot.tables.cleanup_events.map(row=>row.id));snapshot.tables.event_rsvps=snapshot.tables.event_rsvps.filter(row=>eventIds.has(row.event_id));const restorePhotos=new Set(snapshot.tables.report_photos.map(row=>row.id));for(const row of snapshot.tables.reports)if(row.photo)restorePhotos.add(row.photo);snapshot.photos=snapshot.photos.filter(photo=>restorePhotos.has(photo.id));
const directory="outputs/restore-test-"+randomUUID();fs.mkdirSync(directory,{recursive:true});for(const p of snapshot.photos){const r=await approved("/api/v2/admin/backup-photo?backup="+backup.id+"&photo="+p.id);assert.equal(r.status,200);fs.writeFileSync(path.join(directory,p.id),Buffer.from(await r.arrayBuffer()));if(p.thumbnail){const thumb=await approved("/api/v2/admin/backup-photo?backup="+backup.id+"&photo="+p.id+"&thumb=1");fs.writeFileSync(path.join(directory,p.id+".thumb"),Buffer.from(await thumb.arrayBuffer()))}}fs.writeFileSync(path.join(directory,"snapshot.json"),JSON.stringify(snapshot));const restored=verifyRestore(snapshot,directory);assert.ok(restored.reports>=1);assert.ok(restored.photos>=1);await admin.api("admin/verify-backup",{id:backup.id});
// Exercise the media-only flow against an isolated, synthetic database.
const clipClient=new Client();
await clipClient.api("session");
const videoForm=form("Video without photo",await proof(clipClient));
for(const field of ["photo","thumb","privacyReviewed"])videoForm.delete(field);
videoForm.set("publicationPreview","confirmed");
videoForm.set("photoTimes","[]");
await clipClient.api("reports",videoForm,400);
videoForm.set("video",new Blob([fs.readFileSync(new URL("./fixtures/video/hd.mp4",import.meta.url))],{type:"video/mp4"}),"live.mp4");
videoForm.set("videoAudio","1");
videoForm.set("videoAt",String(Date.now()));
const videoOnly=await clipClient.api("reports",videoForm,201);
assert.deepEqual(videoOnly.report.photos,[]);
assert.equal(videoOnly.report.videos.length,1);
assert.equal(videoOnly.report.moderation,"Pending");
assert.ok(!(await other.raw("/api/photos/"+videoOnly.report.videos[0])).ok);
assert.equal((await clipClient.api("reports",videoForm,201)).report.id,videoOnly.report.id);
const queueFor=section=>admin.api("admin/queue?section="+section);
const pendingMedia=(await queueFor("needs")).items.find(x=>x.reportId===videoOnly.report.id);
assert.equal(pendingMedia.hasVideo,1);
assert.ok(!pendingMedia.previewPhoto);
assert.ok((await queueFor("published")).items.every(x=>x.visibility==="Published"));
localSQL("UPDATE reports SET urgency='Immediate hazard' WHERE id='"+videoOnly.report.id+"'");
assert.ok((await queueFor("urgent")).items.some(x=>x.reportId===videoOnly.report.id));
localSQL("UPDATE reports SET archive_state='Archived' WHERE id='"+videoOnly.report.id+"'");
assert.ok((await queueFor("archived")).items.some(x=>x.reportId===videoOnly.report.id));
assert.ok(!(await queueFor("urgent")).items.some(x=>x.reportId===videoOnly.report.id));
await other.api("admin/queue?section=urgent",undefined,403);
const removal={id:videoOnly.report.id,action:"moderator-delete",confirmed:true,reason:"Duplicate issue"};
await other.api("admin/moderate",removal,403);
await admin.api("admin/moderate",{...removal,confirmed:false},400);
await admin.api("admin/moderate",{...removal,reason:""},400);
const removed=await admin.api("admin/moderate",removal);
assert.ok(removed.record.report.redacted);
assert.equal(removed.record.report.videos.length,0);
assert.ok(removed.record.audit.some(row=>row.action==="moderator-delete"));
assert.ok(!(await other.raw("/api/photos/"+videoOnly.report.videos[0])).ok);
await other.api("action",{id:removal.id,action:"restore-report",confirmed:true},404);
const restoredByAuthor=await clipClient.api("action",{id:removal.id,action:"restore-report",confirmed:true});
assert.equal(restoredByAuthor.report.moderation,"Pending");
const spam=new Client();for(let i=0;i<25;i++)await spam.api("challenge",{});await spam.api("challenge",{},429);
await admin.api("admin/moderate",{id,action:"hide",note:"Local integration fixture hidden after successful tests."});
console.log(JSON.stringify({passed:true,checks,restored,scope:"Local development only; no live device location, camera, external messages, or production reports used."},null,2));
