import type {ComparisonPhoto} from './photo-comparison';
import type {ObservationContext,ReportSection,Clarification} from "./report-context";
export const categories=["Roads & movement","Waste & cleanliness","Water & drainage","Public spaces & infrastructure","Buildings & public safety","Animals & environmental concerns","Other / not sure"];
export const subcategories:Record<string,string[]>={
"Roads & movement":["Damaged roads & potholes","Sidewalks, steps & ramps","Crossings, signs & traffic lights","Blocked access & parking","Other"],
"Waste & cleanliness":["Litter & overflowing bins","Illegal dumping & construction waste","Street cleaning","Waste burning","Other"],
"Water & drainage":["Water supply interruptions & leaks","Sewage leaks & overflow","Blocked drains & flooding","Damaged or blocked irrigation channels","Other"],
"Public spaces & infrastructure":["Street lighting","Parks, trees & greenery","Playgrounds & sports grounds","Bus stops, benches & public facilities","Other"],
"Buildings & public safety":["Damaged façades, balconies & walls","Open manholes & uncovered pits","Unsafe construction sites","Damaged poles & exposed wires","Other"],
"Animals & environmental concerns":["Stray or aggressive dogs","Injured animals & animal remains","River or soil pollution","Persistent smoke, dust & noise","Other"],
"Other / not sure":["Describe the issue"]};
export const legacyGroups:Record<string,string>={"Roads & sidewalks":"Roads & movement","Waste & litter":"Waste & cleanliness","Street lighting":"Public spaces & infrastructure","Green spaces":"Public spaces & infrastructure","Wheelchair access":"Roads & movement","Curb ramps":"Roads & movement","Accessible crossings":"Roads & movement","Other":"Other / not sure"};
export function groupFor(category:string){return legacyGroups[category]||category}
export const photoPrompts:Record<string,string>={
"Roads & movement":"Capture the damaged surface, blocked entrance, or crossing, then show the affected stretch of street.",
"Waste & cleanliness":"Show the bin or dumped waste and its surroundings. Keep people and vehicle plates out of frame.",
"Water & drainage":"Show the leak, blocked drain, or flooded area from a safe distance. Include a nearby landmark.",
"Public spaces & infrastructure":"Show the broken facility and a wider view that helps identify it.",
"Buildings & public safety":"Keep a safe distance. Show the hazard without entering unsafe areas or filming inside homes.",
"Animals & environmental concerns":"Do not approach an aggressive or injured animal. Show the issue from a safe distance.",
"Other / not sure":"Take one clear overview and one close-up of the problem, without personal details."};
export const groupShort=["Roads","Waste","Water","Public spaces","Buildings","Animals","Other"];

export const statuses=["Reported","Under review","Assigned","Resolved"];
export const urgencies=["Routine","Needs attention","Immediate hazard"];
export function normalizeStatus(s:string){return s==="Open"?"Reported":s}
export function statusColor(s:string){s=normalizeStatus(s);return s==="Resolved"?"#247a4d":s==="Reported"?"#c53c3c":s==="Assigned"?"#bd8916":"#c89520"}
/** Dark text keeps amber statuses readable; suggestions keep their blue identity. */
export function statusTextColor(status:string){return ["Reported","Resolved"].includes(normalizeStatus(status))?"#ffffff":"#332600"}
export function reportStatusStyle(report:{status:string;reportType?:string}){return {background:report.reportType==="Suggestion"?"#356a85":statusColor(report.status),color:report.reportType==="Suggestion"?"#ffffff":statusTextColor(report.status)}}
export const categoryPaths:Record<string,string>={
"Roads & sidewalks":'<path d="m9 3-2 18m8-18 2 18M12 5v3m0 3v3m0 3v3"/>',
"Waste & litter":'<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
"Street lighting":'<path d="M9 18h6m-5 3h4M8.5 14.5a6 6 0 1 1 7 0L15 18H9z"/>',
"Water & drainage":'<path d="M12 3s-7 8-7 12a7 7 0 0 0 14 0c0-4-7-12-7-12z"/>',
"Green spaces":'<path d="m12 2 6 8h-3l5 7H4l5-7H6zM12 17v5"/>',
"Wheelchair access":'<circle cx="13" cy="4" r="2"/><path d="m12 8-1 7h6l3 5M12 11h5M8 11a6 6 0 1 0 7 9"/>',
"Curb ramps":'<path d="M3 20h18M3 15h7l7-8h4M7 4v6m-3-3 3 3 3-3"/>',
"Accessible crossings":'<path d="M3 4h18M3 20h18M5 8v8m4-8v8m6-8v8m4-8v8"/>',
"Other":'<circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 3v1"/>'
};
Object.assign(categoryPaths,{
"Roads & movement":categoryPaths["Roads & sidewalks"],"Waste & cleanliness":categoryPaths["Waste & litter"],
"Public spaces & infrastructure":categoryPaths["Green spaces"],
"Buildings & public safety":'<path d="M4 22V4h16v18M8 8h2m4 0h2M8 12h2m4 0h2M8 16h2m4 0h2M10 22v-3h4v3"/>',
"Animals & environmental concerns":'<ellipse cx="12" cy="16" rx="6" ry="5"/><circle cx="5" cy="9" r="2"/><circle cx="10" cy="5" r="2"/><circle cx="16" cy="5" r="2"/><circle cx="20" cy="10" r="2"/>',
"Other / not sure":categoryPaths.Other});
export function categorySvg(category:string){return '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(categoryPaths[category]||categoryPaths.Other)+'</svg>'}
export type Report={recurringPublic?:boolean;photoComparison?:{original:ComparisonPhoto[];updated:ComparisonPhoto[]};publicUpdates?:{id:string;kind:string;role:string;note:string;created:string}[];resolvedOn?:string|null;reportType?:"Problem"|"Suggestion";context?:ObservationContext;benefit?:string;suggestionState?:string;sections?:ReportSection[];sectionSummary?:{total:number;fixed:number};clarifications?:Clarification[];clarificationCount?:number;deletedSections?:{id:string;description:string;deletedAt:string}[];id:string;reference:string;title:string;description:string;category:string;place:string;lat:number;lng:number;photos:string[];status:string;created:string;updated:string;mine:boolean;moderation:string;municipality:string;urgency:string;service:string;delivery:string;receipt:string;verification:string;resolutionClaim:boolean;confirmations:number;confirmed:boolean;following:boolean;subcategory?:string;locationMode?:string;seriesId?:string;expiresAt?:string;archiveState?:string;nextAction?:string;related?:any[];impacts?:any[];cleanupEvents?:any[];videos?:string[];history?:any[];deletedAt?:string|null;deletedPhotos?:{id:string;deletedAt:string}[];officialPhotos?:string[]};

export function displayReportStatus(r:Pick<Report,"reportType"|"status"|"suggestionState">){return r.reportType==="Suggestion"?r.suggestionState||"Submitted":r.status}
export function reportSymbol(r:Pick<Report,"reportType"|"category">&Partial<Pick<Report,"title"|"description"|"subcategory">>){if(r.reportType==="Suggestion")return "Improvement suggestion";const text=(r.title||"")+" "+(r.description||"");if(/სკოლ|საბავშვო ბაღ|უნივერსიტეტ|\bschool\b|\bkindergarten\b|\buniversity\b/i.test(text))return "School infrastructure";const specific:Record<string,string>={"Street lighting":"Street lighting","Sidewalks, steps & ramps":"Wheelchair access","Parks, trees & greenery":"Green spaces","Crossings, signs & traffic lights":"Accessible crossings"};return specific[r.subcategory||""]||r.category;}
categoryPaths["Improvement suggestion"]='<path d="m12 2 9 10-9 10L3 12zM12 7v10m-5-5h10"/>';

categoryPaths["School infrastructure"]='<path d="m3 10 9-7 9 7M5 9v12h14V9M10 21v-6h4v6M8 11h1m6 0h1M12 4v5"/>';
