import {publicDate} from './security';
export type ComparisonPhoto={id:string;date:string|null;role:string;preview:boolean};
export type ComparisonRow={id:string;created:string;purpose:string;related_id:string|null;hidden:number;deleted_at:string|null;mime?:string;has_thumb?:number;publicEvent?:number};
/** Deliberately excludes raw timestamps, uploader IDs, case notes and unapproved evidence. */
export function publicComparison(rows:ComparisonRow[],publicReport:boolean,acceptedPhotoIds:ReadonlySet<string>=new Set()){
 const original:ComparisonPhoto[]=[],updated:ComparisonPhoto[]=[];if(!publicReport)return {original,updated};
 for(const row of rows){if(row.hidden||row.deleted_at||row.mime&&!row.mime.startsWith('image/'))continue;const photo={id:row.id,date:publicDate(row.created),role:'Original',preview:!!row.has_thumb};
  if(row.purpose==='Report'&&!row.related_id)original.push(photo);
  else if(row.purpose==='Official response')updated.push({...photo,role:'Official response'});
  else if(row.purpose==='Completion'&&row.publicEvent)updated.push({...photo,role:'Cleanup completion'});
  else if(row.purpose==='Report'&&row.related_id&&acceptedPhotoIds.has(row.id))updated.push({...photo,role:'Reviewed update'});
 }
 return {original,updated};
}
