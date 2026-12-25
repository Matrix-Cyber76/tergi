import {DatabaseSync} from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import {createHash} from "node:crypto";
export function verifyRestore(snapshot,photoDirectory){
 if(snapshot.format!=="georgia-together-backup-v1")throw Error("Unknown snapshot format");
 const database=new DatabaseSync(":memory:");
 const migrations=fs.readdirSync("drizzle").filter(f=>f.endsWith(".sql")).sort();for(const file of migrations)database.exec(fs.readFileSync(path.join("drizzle",file),"utf8"));
 database.exec("PRAGMA foreign_keys=ON");
 let rows=0;for(const table of ["reports","report_photos","report_events","report_flags","confirmations","report_follows","cleanup_events","event_rsvps","moderation_decisions","report_sections","report_clarifications"]){
 const columns=new Set(database.prepare("PRAGMA table_info("+table+")").all().map(c=>c.name));
 for(const row of snapshot.tables[table]||[]){const keys=Object.keys(row);if(keys.some(k=>!columns.has(k)))throw Error("Unknown restored column");database.prepare("INSERT INTO "+table+"("+keys.map(k=>'"'+k+'"').join(",")+") VALUES("+keys.map(()=>"?").join(",")+")").run(...keys.map(k=>row[k]));rows++}
 }
 if(database.prepare("PRAGMA foreign_key_check").all().length)throw Error("Restored foreign keys are invalid");
 for(const photo of snapshot.photos){if(!/^[a-f0-9-]{36}$/.test(photo.id))throw Error("Invalid photo ID");const bytes=fs.readFileSync(path.join(photoDirectory,photo.id));if(createHash("sha256").update(bytes).digest("hex")!==photo.sha)throw Error("Restored photo checksum mismatch");if(photo.thumbnail){const thumbnail=fs.readFileSync(path.join(photoDirectory,photo.id+".thumb"));if(createHash("sha256").update(thumbnail).digest("hex")!==photo.thumbnail.sha)throw Error("Restored thumbnail checksum mismatch")}}
 const reports=database.prepare("SELECT COUNT(*) AS n FROM reports").get().n;database.close();return {reports,rows,photos:snapshot.photos.length};
}
if(process.argv[1]?.endsWith("verify-restore.mjs")&&process.argv[2])console.log(verifyRestore(JSON.parse(fs.readFileSync(process.argv[2],"utf8")),process.argv[3]));
