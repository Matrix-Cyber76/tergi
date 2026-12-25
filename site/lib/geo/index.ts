import municipalityData from "./municipalities.json";
import {bboxContains,geometryContains,pointInGeorgia} from "./country";
export {pointInGeorgia,pointInReportingArea,pointInTerritorialWaters} from "./country";
export type Municipality={id:string;name:string;nameKa:string;region:string;regionKa:string;approximate:boolean};
export const municipalities:Municipality[]=municipalityData.map(({id,name,nameKa,region,regionKa,approximate})=>({id,name,nameKa,region,regionKa,approximate}));
/** Approximate routing hint. OCHA COD-AB polygons are from 2019, reviewed 2024.
 * Historical city/rural splits are normalized to 2017 merged municipalities.
 * Returns null in country areas without municipality coverage; do not infer agency receipt.
 */
export function municipalityAt(lat:number,lng:number):Municipality|null{
 if(!pointInGeorgia(lat,lng))return null;
 const feature=municipalityData.find(f=>bboxContains(f.bbox,lat,lng)&&geometryContains(f.geometry,lat,lng));
 if(!feature)return null;
 const {id,name,nameKa,region,regionKa,approximate}=feature;
 return {id,name,nameKa,region,regionKa,approximate};
}
