import type {Report} from "./catalog";
import {distanceMetres} from "./location";
import {pointInReportingArea} from "./geo/country";

export type Spot={lat:number;lng:number};
export function spotError(point:Spot|null,gps:(Spot&{accuracy:number;timestamp:number})|null,now=Date.now()) {
 if(!gps||!Number.isFinite(gps.timestamp)||!Number.isFinite(gps.accuracy)||gps.accuracy<=0||gps.accuracy>100||now-gps.timestamp>=300000||now-gps.timestamp< -30000)return "Refresh your location before confirming this spot.";
 if(!point||![point.lat,point.lng].every(Number.isFinite)||!pointInReportingArea(point.lat,point.lng))return "Choose a spot in Georgia or its permitted territorial waters.";
 if(!pointInReportingArea(gps.lat,gps.lng)||distanceMetres(point,gps)>100)return "Keep the issue pin inside the 100-metre reporting area.";
 return "";
}
export function confirmedImprovement(r:Pick<Report,"reportType"|"status"|"verification"|"moderation">) {return r.reportType!=="Suggestion"&&r.moderation==="Published"&&r.status==="Resolved"&&r.verification==="Moderator verified";}
export type PublicUpdate={id:string;kind:string;role:string;note:string;created:string};
/** Accept only the already projected public DTO. Never read raw event data or private notes. */
export function meaningfulTimeline(rows:PublicUpdate[]=[]):PublicUpdate[]{
 const allowed=["Submitted","Status","Resolution claimed","Official response","Moderation decision"];
 const seen=new Set<string>();return rows.filter(e=>{
  if(!allowed.includes(e.kind)||!e.note||["Update recorded","Publication decision recorded","Concern reviewed","Photo visibility reviewed"].includes(e.note))return false;
  const key=[e.created,e.kind,e.note].join("|");if(seen.has(key))return false;seen.add(key);return true;
 }).map(e=>({id:e.id,kind:e.kind,role:e.kind==="Official response"?"Official response":e.role==="Reporter"?"Author statement":e.role==="Moderator"?"Reviewed public update":"Community observation",note:e.note,created:e.created?.slice(0,10)}));
}
export function publicReportLink(origin:string,id:string,lang:string){if(!/^[a-f0-9-]{36}$/.test(id))return "";const url=new URL("/map",origin);url.searchParams.set("report",id);url.searchParams.set("lang",lang==="en"?"en":"ka");return url.href;}
export function visibleSpot(point:Spot,bbox:string){const [w,s,e,n]=bbox.split(",").map(Number);return point.lng>=w&&point.lng<=e&&point.lat>=s&&point.lat<=n;}
export function reconcileSelection(ids:string[],selected:string|null){return selected&&ids.includes(selected)?selected:null;}
