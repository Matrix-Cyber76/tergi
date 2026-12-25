export type Changes={id:string;status:string;moderation:string;updated:string;archive_state?:string;suggestion_state?:string;verification?:string};
export function revision(r:Changes){return JSON.stringify([r.status,r.moderation,r.updated,r.archive_state,r.suggestion_state,r.verification])}
export function areaBox(raw:string){
 const b=raw.split(",").map(Number);
 if(b.length!==4||!b.every(Number.isFinite)||b[0]>=b[2]||b[1]>=b[3]||b[0]<-180||b[1]<-90||b[2]>180||b[3]>90||b[2]-b[0]>1||b[3]-b[1]>1)return "";
 return b.map((n,i)=>(i<2?Math.floor(n*1000):Math.ceil(n*1000))/1000).join(",");
}
export function newIds(before:string[]|undefined,now:string[]){
 if(!before)return [];
 const seen=new Set(before);
 return now.filter(id=>!seen.has(id));
}
