import {db,bucket,hash,now,mine,rate,ApiError,event,present} from "./server";
import type {Context} from "./server";
type ManagedReport={id:string;owner:string;recovery_hash?:string|null;photo:string|null;created:string;deleted_at:string|null};
type ManagedPhoto={id:string;uploaded_by:string|null;purpose:string;deleted_at:string|null};
export async function ownerAction(r:ManagedReport,c:Context,b:Record<string,unknown>) {
  if(typeof b.action!=="string"||!["delete-report","restore-report","delete-photo","restore-photo"].includes(b.action))return;
  if(b.action.endsWith("report")&&!mine(r,c))throw new ApiError("Only the uploader can manage this content.",403);
  await rate(c,"owner-content",20,3600,100);
  if(b.confirmed!==true)throw new ApiError("Confirm this content change.");
  if(b.action==="delete-report") {
    await db().prepare("UPDATE reports SET moderation='Withdrawn',deleted_at=?,updated=? WHERE id=? AND deleted_at IS NULL").bind(now(),now(),r.id).run();
    await event(r.id,c,"Uploader withdrawal","Uploader withdrew this report");
  } else if(b.action==="restore-report") {
    if(!r.deleted_at||Date.now()-Date.parse(r.deleted_at)>=30*86400000)throw new ApiError("The restoration period has ended.");
    await db().prepare("UPDATE reports SET moderation='Pending',deleted_at=NULL,updated=? WHERE id=?").bind(now(),r.id).run();
    await event(r.id,c,"Uploader restoration","Restored for fresh moderation");
  } else {
    let p=await db().prepare("SELECT * FROM report_photos WHERE id=? AND report_id=?").bind(String(b.photoId||""),r.id).first<ManagedPhoto>();
    if(!p&&mine(r,c)&&r.photo&&r.photo===b.photoId){const object=await bucket().get(r.photo);if(object){await db().prepare("INSERT OR IGNORE INTO report_photos(id,report_id,created,sha,purpose,mime) VALUES(?,?,?,?,'Report','image/jpeg')").bind(r.photo,r.id,r.created,await hash(new Uint8Array(await object.arrayBuffer()))).run();p=await db().prepare("SELECT * FROM report_photos WHERE id=?").bind(r.photo).first<ManagedPhoto>()}}if(!p)throw new ApiError("Photo not found.",404);
    if(![c.owner,c.visitor].includes(p.uploaded_by||"")&&!(mine(r,c)&&["Report","Video"].includes(p.purpose)))throw new ApiError("Only the uploader can manage this content.",403);
    if(b.action==="delete-photo")await db().prepare("UPDATE report_photos SET hidden=2,deleted_at=? WHERE id=?").bind(now(),p.id).run();
    else {if(!p.deleted_at||Date.now()-Date.parse(p.deleted_at)>=30*86400000)throw new ApiError("The restoration period has ended.");await db().prepare("UPDATE report_photos SET hidden=1,deleted_at=NULL WHERE id=?").bind(p.id).run()}
    await event(r.id,c,"Uploader photo change",b.action==="delete-photo"?"Uploader removed a photo":"Photo restored for moderator review");
  }
  return {report:await present(await db().prepare("SELECT * FROM reports WHERE id=?").bind(r.id).first(),c,true)};
}
