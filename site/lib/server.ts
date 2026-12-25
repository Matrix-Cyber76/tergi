import {publicComparison} from './photo-comparison';
import {presentFeatures} from "./report-features";
import {env} from "cloudflare:workers";
import {headers} from "next/headers";
import {enforceSameOrigin,publicDate,publicHistory} from "./security";
import {groupFor} from "./catalog";
export const db=()=>env.DB!;
export const bucket=()=>env.BUCKET!;
export const uid=()=>crypto.randomUUID();
export const now=()=>new Date().toISOString();
export async function hash(s:string|Uint8Array){const bytes=typeof s==="string"?new TextEncoder().encode(s):s;return [...new Uint8Array(await crypto.subtle.digest("SHA-256",bytes as BufferSource))].map(b=>b.toString(16).padStart(2,"0")).join("")}
export async function context(request:Request){
 const h=await headers(),signedIn=h.get("oai-authenticated-user-id"),email=h.get("oai-authenticated-user-email")?.toLowerCase();
 const secure=new URL(request.url).protocol==="https:",cookiePrefix=secure?"__Host-":"";
 const cookies=Object.fromEntries((h.get("cookie")||"").split(";").map(p=>{const at=p.indexOf("=");return [p.slice(0,at).trim(),p.slice(at+1)]}));
 const token=/^[a-f0-9-]{36}$/.test(cookies[cookiePrefix+"georgia-visitor"]||"")?cookies[cookiePrefix+"georgia-visitor"]:uid(),visitor="visitor:"+token,owner=signedIn||visitor;
 const salt=env.ABUSE_SALT||(import.meta.env.DEV?"local-development-only":"");if(!salt)throw Error("Abuse protection is not configured");
 const network=await hash(salt+"|"+new Date().toISOString().slice(0,10)+"|"+(h.get("cf-connecting-ip")||"local-network"));
 const recovery=/^[a-f0-9]{64}$/.test(cookies[cookiePrefix+"georgia-recovery"]||"")?await hash(cookies[cookiePrefix+"georgia-recovery"]):"";
 const allow=(raw?:string)=>{try{const list=JSON.parse(raw||"[]");return !!signedIn&&Array.isArray(list)&&list.every(v=>typeof v==="string")&&list.includes(signedIn)}catch{return false}};
 const ownerRole=!!signedIn&&!!email&&(email===(env.ADMIN_EMAIL||"").toLowerCase()||(import.meta.env.DEV&&email==="seedy@sites.test"));
 const role=ownerRole?"owner":allow(env.MODERATOR_IDS)?"moderator":allow(env.RESPONDER_IDS)?"responder":"resident",admin=role==="owner"||role==="moderator";
 const cookie=(name:string,value:string)=>cookiePrefix+name+"="+value+"; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000"+(secure?"; Secure":"");
 const reply=(data:unknown,status=200,extra:Record<string,string>={})=>Response.json(data,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Set-Cookie":cookie("georgia-visitor",token),...extra}});
 return {owner,visitor,signedIn,admin,role,network,recovery,reply,cookie};
}
export type Context=Awaited<ReturnType<typeof context>>;
export function mine(r:any,c:Context){return r.owner===c.owner||r.owner===c.visitor||!!c.recovery&&r.recovery_hash===c.recovery}
export function visible(r:any,c:Context){return (r.deleted_at?mine(r,c):r.moderation==="Published"||c.admin||mine(r,c))}
export async function rate(c:Context,scope:string,max:number,seconds:number,networkMax=max*3){const window=Math.floor(Date.now()/(seconds*1000)),expires=(window+1)*seconds*1000;for(const [subject,limit] of [[await hash(c.owner),max],[c.network,networkMax]] as [string,number][]){const row:any=await db().prepare("INSERT INTO rate_limits(id,count,expires) VALUES(?,1,?) ON CONFLICT(id) DO UPDATE SET count=count+1 RETURNING count").bind(scope+":"+subject+":"+window,expires).first();if(row.count>limit)throw new ApiError("Too many requests. Please wait and try again.",429)}}
export class ApiError extends Error{constructor(message:string,public status=400){super(message)}}
export const requireAdmin=(c:Context)=>{if(!c.admin)throw new ApiError("Moderator sign-in required.",403)};
export function sameOrigin(request:Request){if(!enforceSameOrigin(request))throw new ApiError("Request not allowed.",403)}
export function requireOwner(c:Context){if(c.role!=="owner")throw new ApiError("Owner sign-in required.",403)}
export async function event(reportId:string,c:Context,kind:string,note:string,data:unknown=null){await db().prepare("INSERT INTO report_events(id,report_id,kind,actor,role,note,data,created) VALUES(?,?,?,?,?,?,?,?)").bind(uid(),reportId,kind,await hash((env.ABUSE_SALT||"local")+"|audit|"+reportId+"|"+c.owner),c.role==="responder"?"Municipal responder":c.admin?"Moderator":"Reporter",note,data?JSON.stringify(data):null,now()).run();await db().prepare("UPDATE reports SET updated=? WHERE id=?").bind(now(),reportId).run()}
export async function telemetry(kind:string){await db().prepare("INSERT INTO telemetry(id,kind,created) VALUES(?,?,?)").bind(uid(),kind,now()).run()}
export async function getReport(id:string){if(!/^[a-f0-9-]{36}$/.test(id))throw new ApiError("Report not found.",404);const r=await db().prepare("SELECT * FROM reports WHERE id=?").bind(id).first<any>();if(!r)throw new ApiError("Report not found.",404);return r}
export function reference(r:any){return "GE-"+(publicDate(r.created)||"undated").replaceAll("-","")+"-"+r.id.slice(0,8).toUpperCase()}
export async function present(r:any,c:Context,detail=false,preloaded?:any){
 const photoRows=preloaded?{results:preloaded.photos.filter((p:any)=>p.report_id===r.id)}:await db().prepare("SELECT id,hidden,purpose,deleted_at FROM report_photos WHERE report_id=? ORDER BY created,id").bind(r.id).all<any>();
 const canSeeHidden=c.admin;
 const reportRows=photoRows.results.filter((p:any)=>!p.purpose||p.purpose==="Report");
 const videos=(r.deleted_at?[]:photoRows.results).filter((p:any)=>p.purpose==="Video"&&(!p.deleted_at&&(!p.hidden||canSeeHidden))).map((p:any)=>p.id);
 const images=r.deleted_at||r.moderation==="Hidden"&&!c.admin?[]:reportRows.filter((p:any)=>!p.deleted_at&&(!p.hidden||canSeeHidden)).map((p:any)=>p.id);
 if(!photoRows.results.some((p:any)=>p.id===r.photo)&&!reportRows.length&&r.photo&&!r.deleted_at&&r.moderation!=="Hidden")images.push(r.photo);
 const count=preloaded?(preloaded.counts.find((v:any)=>v.report_id===r.id)||{n:0,confirmed:0}):await db().prepare("SELECT COUNT(*) AS n, MAX(CASE WHEN owner IN (?,?) THEN 1 ELSE 0 END) AS confirmed FROM confirmations WHERE report_id=?").bind(c.owner,c.visitor,r.id).first<any>();
 const follow=preloaded?preloaded.follows.find((f:any)=>f.report_id===r.id):await db().prepare("SELECT id FROM report_follows WHERE report_id=? AND owner IN (?,?)").bind(r.id,c.owner,c.visitor).first();
 const out:any={id:r.id,reference:reference(r),title:r.title,description:r.description,category:groupFor(r.category),subcategory:r.subcategory||r.category,place:r.place,lat:r.lat,lng:r.lng,photos:images,videos:r.moderation==="Hidden"&&!c.admin?[]:videos,status:r.status==="Open"?"Reported":r.status==="Resolved"&&r.verification!=="Moderator verified"?"Under review":r.status,created:publicDate(r.created),updated:publicDate(r.updated||r.created),mine:mine(r,c),moderation:r.moderation,municipality:r.municipality,urgency:r.urgency,service:c.admin?r.service:"",delivery:r.delivery,receipt:r.receipt,verification:r.verification,resolutionClaim:!!r.resolution_claim||(r.status==="Resolved"&&r.verification!=="Moderator verified"),confirmations:count.n,confirmed:!!count.confirmed,following:!!follow,locationMode:r.location_mode,recurringPublic:!!(preloaded?preloaded.series.find((v:{series:string;n:number})=>v.series===(r.series_id||r.id))?.n>1:(await db().prepare("SELECT COUNT(*) AS n FROM reports WHERE moderation='Published' AND deleted_at IS NULL AND report_type='Problem' AND COALESCE(series_id,id)=?").bind(r.series_id||r.id).first<{n:number}>())!.n>1),seriesId:r.series_id||r.id,expiresAt:r.expires_at,archiveState:r.archive_state,nextAction:r.next_action||(r.archive_state==="Archived"?"Archived; no action needed":r.moderation==="Pending"?"Moderator review":r.expires_at&&Date.parse(r.expires_at)<Date.now()&&r.archive_state!=="Archived"?"Confirm temporary issue":r.resolution_claim?"Resolution verification":r.status==="Assigned"?"Service response":"Community follow-up")};
 if(r.report_type==="Suggestion")out.status=r.suggestion_state||"Submitted";
 Object.assign(out,await presentFeatures(r,c,detail));
 if(mine(r,c)){out.deletedAt=r.deleted_at?publicDate(r.deleted_at):null;out.deletedPhotos=photoRows.results.filter((p:any)=>p.deleted_at).map((p:any)=>({id:p.id,deletedAt:publicDate(p.deleted_at)}))}
 if(detail){const history=await db().prepare(`SELECT id,kind,role,note,created ,data FROM report_events WHERE report_id=? ORDER BY created`).bind(r.id).all();out.publicUpdates=history.results.map((e:any)=>publicHistory(e));out.resolvedOn=r.status==="Resolved"&&r.verification==="Moderator verified"?publicDate((await db().prepare("SELECT MAX(created) AS created FROM moderation_decisions WHERE report_id=? AND action='claim-confirm'").bind(r.id).first<{created:string|null}>())?.created||null):null;out.history=history.results.map((e:any)=>c.admin?{...e,created:publicDate(e.created)}:publicHistory(e))}
 if(detail){const [images,cases]=await db().batch([db().prepare("SELECT p.id,p.created,p.purpose,p.related_id,p.hidden,p.deleted_at,p.mime,p.has_thumb,CASE WHEN e.moderation='Published' AND e.state='Completed' THEN 1 ELSE 0 END AS publicEvent FROM report_photos p LEFT JOIN cleanup_events e ON e.id=p.related_id AND e.report_id=p.report_id WHERE p.report_id=? ORDER BY p.created,p.id").bind(r.id),db().prepare("SELECT proposed FROM report_flags WHERE report_id=? AND kind='Clarification' AND state IN ('Accepted','Pending')").bind(r.id)]);const accepted=new Set<string>();for(const row of cases.results as {proposed:string}[]){try{const proposals=JSON.parse(String(row.proposed));if(Array.isArray(proposals))for(const proposal of proposals)if(proposal.reviewState==='Accepted'&&Array.isArray(proposal.photos))for(const id of proposal.photos)if(typeof id==='string')accepted.add(id)}catch{}}out.photoComparison=publicComparison(images.results as import('./photo-comparison').ComparisonRow[],r.moderation==='Published'&&!r.deleted_at,accepted)}
 if(detail){out.officialPhotos=(await db().prepare("SELECT id FROM report_photos WHERE report_id=? AND purpose='Official response' AND hidden=0 AND deleted_at IS NULL").bind(r.id).all<any>()).results.map(p=>p.id);out.related=(await db().prepare("SELECT id,title,status,created FROM reports WHERE moderation='Published' AND (id=? OR series_id=?) ORDER BY created DESC LIMIT 20").bind(r.series_id||r.id,r.series_id||r.id).all<any>()).results.map(v=>({...v,created:publicDate(v.created)}));out.impacts=(await db().prepare("SELECT impact,created FROM confirmations WHERE report_id=? AND moderation='Published' AND impact<>'' ORDER BY created DESC LIMIT 20").bind(r.id).all<any>()).results.map(v=>({...v,created:publicDate(v.created)}));const eventRows=(await db().prepare("SELECT id,title,meeting,lat,lng,starts,state,moderation FROM cleanup_events WHERE report_id=? AND (moderation='Published' OR owner IN (?,?)) ORDER BY starts DESC LIMIT 20").bind(r.id,c.owner,c.visitor).all<any>()).results;out.cleanupEvents=await Promise.all(eventRows.map(async(e:any)=>({...e,participants:(await db().prepare("SELECT COUNT(*) AS n FROM event_rsvps WHERE event_id=?").bind(e.id).first<any>()).n,photos:(await db().prepare("SELECT id FROM report_photos WHERE related_id=? AND purpose='Completion' AND hidden=0").bind(e.id).all<any>()).results.map(p=>p.id)})))}
 if(c.admin){out.photoReview=photoRows.results;out.revision=r.moderation_revision}
 return out;
}

export async function presentList(rows:any[],c:Context,detail=false){
 if(!rows.length)return [];if(rows.length>40){const chunks:any[]=[];for(let i=0;i<rows.length;i+=40)chunks.push(...await presentList(rows.slice(i,i+40),c,detail));return chunks}
 const ids=rows.map(r=>r.id),q=ids.map(()=>"?").join(",");
 const [photos,counts,follows,series]=await db().batch([
 db().prepare("SELECT id,report_id,hidden,purpose,deleted_at FROM report_photos WHERE report_id IN ("+q+") ORDER BY created,id").bind(...ids),
 db().prepare("SELECT report_id,COUNT(*) AS n,MAX(CASE WHEN owner IN (?,?) THEN 1 ELSE 0 END) AS confirmed FROM confirmations WHERE report_id IN ("+q+") GROUP BY report_id").bind(c.owner,c.visitor,...ids),
 db().prepare("SELECT report_id FROM report_follows WHERE report_id IN ("+q+") AND owner IN (?,?)").bind(...ids,c.owner,c.visitor),db().prepare("SELECT COALESCE(series_id,id) AS series,COUNT(*) AS n FROM reports WHERE moderation='Published' AND deleted_at IS NULL AND report_type='Problem' AND COALESCE(series_id,id) IN ("+q+") GROUP BY COALESCE(series_id,id)").bind(...rows.map(r=>r.series_id||r.id))]);
 const related={photos:photos.results,counts:counts.results,follows:follows.results,series:series.results};
 return Promise.all(rows.map(r=>present(r,c,detail,related)));
}

export async function boundedBytes(request:Request,max:number){if(Number(request.headers.get("content-length"))>max)throw new ApiError("Request is too large.",413);const reader=request.body?.getReader();if(!reader)return new Uint8Array();const chunks:Uint8Array[]=[];let total=0;for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>max){await reader.cancel();throw new ApiError("Request is too large.",413)}chunks.push(value)}const bytes=new Uint8Array(total);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length}return bytes}
export async function readJson(request:Request){try{if(!request.headers.get("content-type")?.startsWith("application/json"))throw new ApiError("Invalid request.");const value=JSON.parse(new TextDecoder().decode(await boundedBytes(request,32768)));if(!value||typeof value!=="object"||Array.isArray(value))throw new ApiError("Invalid request.");return value}catch(e){if(e instanceof ApiError)throw e;throw new ApiError("Invalid request.")}}
export async function readForm(request:Request,max=7*1024*1024){if(!request.headers.get("content-type")?.startsWith("multipart/form-data;"))throw new ApiError("Invalid upload.");const bytes=await boundedBytes(request,max);return new Response(bytes,{headers:{"Content-Type":request.headers.get("content-type")||""}}).formData()}
