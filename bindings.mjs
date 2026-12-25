import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import {createHash,randomBytes} from 'node:crypto';
const root=process.env.TERGI_DATA;
if(!root||!path.isAbsolute(root))throw Error('Set an absolute private TERGI_DATA path');
process.umask(0o077);
fs.mkdirSync(root,{recursive:true});
const db=new DatabaseSync(path.join(root,'tergi.sqlite'));
db.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;');
function transaction(fn){
 db.exec('BEGIN IMMEDIATE');
 try{const result=fn();db.exec('COMMIT');return result}
 catch(error){db.exec('ROLLBACK');throw error}
}
transaction(()=>{
 db.exec('CREATE TABLE IF NOT EXISTS local_migrations(name TEXT PRIMARY KEY,digest TEXT); CREATE TABLE IF NOT EXISTS local_objects(key TEXT PRIMARY KEY,mime TEXT,digest TEXT); CREATE TABLE IF NOT EXISTS local_blobs(digest TEXT PRIMARY KEY,bytes BLOB); CREATE TABLE IF NOT EXISTS local_config(name TEXT PRIMARY KEY,value TEXT)');
 for(const name of fs.readdirSync('site/drizzle').filter(n=>n.endsWith('.sql')).sort()){
  const sql=fs.readFileSync(path.join('site/drizzle',name),'utf8'),digest=createHash('sha256').update(sql).digest('hex');
  const old=db.prepare('SELECT digest FROM local_migrations WHERE name=?').get(name);
  if(old){if(old.digest!==digest)throw Error('Changed migration '+name);continue}
  db.exec(sql);db.prepare('INSERT INTO local_migrations VALUES(?,?)').run(name,digest);
 }
 db.prepare('INSERT OR IGNORE INTO local_config VALUES(?,?)').run('salt',randomBytes(32).toString('hex'));
});
function prepare(sql,args=[]){
 const statement=db.prepare(sql);
 const run=()=>{const rows=statement.columns().length;
 if(rows)return {success:true,results:statement.all(...args),meta:{changes:0}};
 const info=statement.run(...args);return {success:true,results:[],meta:{changes:info.changes,last_row_id:info.lastInsertRowid}}};
 return {bind:(...values)=>prepare(sql,values),first:async col=>{const row=statement.get(...args);return (col?row?.[col]:row)??null},all:async()=>run(),run:async()=>run(),execute:run};
}
const DB={prepare,batch:async statements=>transaction(()=>statements.map(s=>s.execute()))};
const info=key=>db.prepare('SELECT mime,length(bytes) AS size FROM local_objects JOIN local_blobs USING(digest) WHERE key=?').get(key);
function remove(key){
 const row=db.prepare('DELETE FROM local_objects WHERE key=? RETURNING digest').get(key);
 if(row)db.prepare('DELETE FROM local_blobs WHERE digest=? AND NOT EXISTS(SELECT 1 FROM local_objects WHERE digest=?)').run(row.digest,row.digest);
}
const BUCKET={
 async put(key,value,opts){
  const bytes=Buffer.from(value),digest=createHash('sha256').update(bytes).digest('hex');
  transaction(()=>{remove(key);db.prepare('INSERT OR IGNORE INTO local_blobs VALUES(?,?)').run(digest,bytes);db.prepare('INSERT INTO local_objects VALUES(?,?,?)').run(key,opts?.httpMetadata?.contentType||'application/octet-stream',digest)});
 },
 async head(key){const row=info(key);return row?{size:row.size,httpMetadata:{contentType:row.mime}}:null},
 async get(key,{range}={}){
  const row=db.prepare('SELECT mime,substr(bytes,?,?) AS body FROM local_objects JOIN local_blobs USING(digest) WHERE key=?').get((range?.offset??0)+1,range?.length??2147483647,key);
  if(!row)return null;
  return {...row,httpMetadata:{contentType:row.mime},arrayBuffer:async()=>row.body.slice().buffer,text:async()=>new TextDecoder().decode(row.body)};
 },
 async delete(keys){transaction(()=>[keys].flat().forEach(remove))},
 async list({prefix,limit}){const objects=db.prepare('SELECT key FROM local_objects WHERE substr(key,1,length(?))=? ORDER BY key LIMIT ?').all(prefix,prefix,limit+1);return {objects:objects.slice(0,limit),truncated:objects.length>limit}}
};
export const env={DB,BUCKET,ABUSE_SALT:db.prepare("SELECT value FROM local_config WHERE name='salt'").get().value,ADMIN_EMAIL:process.env.ADMIN_EMAIL,GEOCODER_URL:process.env.GEOCODER_URL,MAP_STYLE_PATH:process.env.MAP_STYLE_PATH};
