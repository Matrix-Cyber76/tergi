import countryData from "./country.json";
import reportingArea from "./reporting-area.json";
export type Point=[number,number];
export type Geometry={type:string;coordinates:any};
function ringPosition(lng:number,lat:number,ring:Point[]):number{
 let inside=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const a=ring[j],b=ring[i],dx=b[0]-a[0],dy=b[1]-a[1],cross=(lng-a[0])*dy-(lat-a[1])*dx;
  if(Math.abs(cross)<1e-11&&lng>=Math.min(a[0],b[0])-1e-10&&lng<=Math.max(a[0],b[0])+1e-10&&lat>=Math.min(a[1],b[1])-1e-10&&lat<=Math.max(a[1],b[1])+1e-10)return 2;
  if((a[1]>lat)!==(b[1]>lat)&&lng<(b[0]-a[0])*(lat-a[1])/(b[1]-a[1])+a[0])inside=!inside;
 }
 return inside?1:0;
}
export function geometryContains(geometry:Geometry,lat:number,lng:number):boolean{
 if(!Number.isFinite(lat)||!Number.isFinite(lng))return false;
 const polygons:Point[][][]=geometry.type==="Polygon"?[geometry.coordinates]:geometry.coordinates;
 return polygons.some(polygon=>{const outer=ringPosition(lng,lat,polygon[0]);if(!outer)return false;if(outer===2)return true;for(const hole of polygon.slice(1))if(ringPosition(lng,lat,hole)===1)return false;return true});
}
export function bboxContains(bbox:number[],lat:number,lng:number):boolean{
 return Number.isFinite(lat)&&Number.isFinite(lng)&&lng>=bbox[0]&&lat>=bbox[1]&&lng<=bbox[2]&&lat<=bbox[3];
}
/** OCHA COD-AB polygon for internationally recognised Georgia, including occupied territories.
 * Approximate to the source boundary and ~8 m simplification; never a survey/legal boundary.
 */
export function pointInGeorgia(lat:number,lng:number):boolean{
 return bboxContains(countryData.bbox,lat,lng)&&geometryContains(countryData,lat,lng);
}
/** App reporting coverage: full land territory plus sourced 12 NM territorial sea.
 * An approximate display/data boundary, never a navigational or legal survey. */
export function pointInReportingArea(lat:number,lng:number):boolean{
 return bboxContains(reportingArea.bbox,lat,lng)&&geometryContains(reportingArea,lat,lng);
}
export function pointInTerritorialWaters(lat:number,lng:number):boolean{
 return !pointInGeorgia(lat,lng)&&pointInReportingArea(lat,lng);
}
