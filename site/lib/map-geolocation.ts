import {pointInReportingArea} from "./geo/country";

export type MapLocation = {lat:number;lng:number;accuracy:number};
export function locationError(code:number) {
  return code===1 ? "Location permission denied. Allow Location in your browser’s site settings and try again."
    : code===3 ? "Finding your location timed out. Turn on location services and try again outdoors."
    : "Your location is unavailable. Check your device’s location services and try again.";
}
export function locationZoom(accuracy:number) { return accuracy<=100?16:accuracy<=1000?14:accuracy<=10000?11:8; }
/** Navigation only; this fix is never submission evidence and is not persisted. */
export function requestMapLocation(geolocation:Pick<Geolocation,"getCurrentPosition">|undefined,secure:boolean):Promise<MapLocation> {
  if(!secure)return Promise.reject(new Error("Location needs a secure HTTPS connection."));
  if(!geolocation)return Promise.reject(new Error("This browser does not support location sharing."));
  return new Promise((resolve,reject)=>{
    try { geolocation.getCurrentPosition(position=>{
      const {latitude:lat,longitude:lng,accuracy}=position.coords;
      if(![lat,lng,accuracy].every(Number.isFinite)||accuracy<=0||accuracy>1000000)return reject(new Error(locationError(2)));
      if(!pointInReportingArea(lat,lng))return reject(new Error("Your location is outside Georgia. The map stays focused on Georgia."));
      resolve({lat,lng,accuracy});
    },error=>reject(new Error(locationError(error.code))),{enableHighAccuracy:true,maximumAge:0,timeout:15000});
    } catch { reject(new Error(locationError(2))); }
  });
}
