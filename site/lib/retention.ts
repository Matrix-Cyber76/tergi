import {db,bucket} from "./server";
export async function cleanupRetention() {
  await db().prepare("DELETE FROM moderation_decisions WHERE created<?").bind(new Date(Date.now()-90*86400000).toISOString()).run();
  const cutoff=new Date(Date.now()-30*86400000).toISOString();
  // Technical records expire independently of whether a backup succeeds.
  await db().batch([
    db().prepare("DELETE FROM rate_limits WHERE expires<?").bind(Date.now()),
    db().prepare("DELETE FROM challenges WHERE expires<?").bind(Date.now()),
    db().prepare("DELETE FROM search_cache WHERE expires<?").bind(Date.now()),
    db().prepare("DELETE FROM telemetry WHERE created<?").bind(cutoff),
    db().prepare("UPDATE reports SET risk='',fingerprint=NULL WHERE created<?").bind(cutoff)
  ]);
  // Bounded batches: avoid an unbounded request. Later visits continue cleanup.
  const reports=(await db().prepare("SELECT id,photo FROM reports WHERE deleted_at<? LIMIT 10").bind(cutoff).all<any>()).results;
  for(const r of reports){
    const images=(await db().prepare("SELECT id FROM report_photos WHERE report_id=?").bind(r.id).all<any>()).results;
    const ids=new Set(images.map(p=>p.id));if(r.photo)ids.add(r.photo);
    for(const id of ids){await bucket().delete(id);await bucket().delete("thumb/"+id)}
    await db().batch([
      db().prepare("DELETE FROM event_rsvps WHERE event_id IN (SELECT id FROM cleanup_events WHERE report_id=?)").bind(r.id),
      ...["report_sections","report_clarifications","moderation_decisions","cleanup_events","report_photos","report_events","report_flags","confirmations","report_follows"].map(table=>db().prepare("DELETE FROM "+table+" WHERE report_id=?").bind(r.id)),
      db().prepare("DELETE FROM reports WHERE id=?").bind(r.id)
    ]);
  }
  await db().prepare("DELETE FROM report_sections WHERE deleted_at<?").bind(cutoff).run();
  const photos=(await db().prepare("SELECT id FROM report_photos WHERE deleted_at<? LIMIT 30").bind(cutoff).all<any>()).results;
  for(const p of photos){await bucket().delete(p.id);await bucket().delete("thumb/"+p.id);await db().prepare("UPDATE reports SET photo=NULL WHERE photo=?").bind(p.id).run();await db().prepare("UPDATE report_sections SET photo_id=NULL WHERE photo_id=?").bind(p.id).run();await db().prepare("DELETE FROM report_photos WHERE id=?").bind(p.id).run()}
  const backups=(await db().prepare("SELECT id FROM backup_snapshots WHERE created<? LIMIT 5").bind(cutoff).all<any>()).results;
  for(const b of backups){const listed=await bucket().list({prefix:"backups/"+b.id+"/",limit:100});for(const object of listed.objects)await bucket().delete(object.key);if(!listed.truncated)await db().prepare("DELETE FROM backup_snapshots WHERE id=?").bind(b.id).run()}
}
