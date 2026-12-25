export function distanceMetres(a:{lat:number;lng:number},b:{lat:number;lng:number}){
 const rad=Math.PI/180,dLat=(b.lat-a.lat)*rad,dLng=(b.lng-a.lng)*rad;
 const h=Math.sin(dLat/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin(dLng/2)**2;
 return 6371000*2*Math.atan2(Math.sqrt(h),Math.sqrt(Math.max(0,1-h)));
}
import {pointInReportingArea} from "./geo/country";
export function validEvidence(f:FormData,lat:number,lng:number,now=Date.now()){
 const required=["gpsLat","gpsLng","gpsAccuracy","locationAt","capturedAt"];
 if(required.some(k=>!f.get(k))||f.get("captureSource")!=="camera")return false;
 const [gpsLat,gpsLng,accuracy,locationAt,capturedAt]=required.map(k=>Number(f.get(k)));
 if(![gpsLat,gpsLng,accuracy,locationAt,capturedAt,lat,lng].every(Number.isFinite))return false;
 return pointInReportingArea(gpsLat,gpsLng)&&accuracy>0&&accuracy<=100&&now-locationAt>=-30000&&now-locationAt<=300000&&now-capturedAt>=-30000&&now-capturedAt<=300000&&distanceMetres({lat:gpsLat,lng:gpsLng},{lat,lng})<=100;
}

/** Manual fallback applies only to a new primary report; live camera validation remains separate and mandatory. */
export function validSubmissionLocation(f:FormData,lat:number,lng:number,now=Date.now()){const mode=f.get("locationMode")||"GPS";if(mode!=="GPS"&&mode!=="Manual")return false;if(![lat,lng].every(Number.isFinite)||!pointInReportingArea(lat,lng))return false;if(mode==="Manual")return f.get("manualLocationAcknowledged")==="true"&&f.get("captureSource")==="camera";return validEvidence(f,lat,lng,now)}
