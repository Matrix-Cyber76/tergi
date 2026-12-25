import fs from 'node:fs';import path from 'node:path';import {DatabaseSync} from 'node:sqlite';
if(process.env.TERGI_LOCAL_FIXTURES!=='1'||!path.basename(process.cwd()).startsWith('tergi-fixtures-')||!fs.existsSync('.tergi-local-fixture'))throw Error('Database fixtures require the isolated local release runner');
const root=path.resolve('.wrangler/state/v3/d1');
function files(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?files(path.join(dir,entry.name)):/^[a-f0-9]{64}\.sqlite$/.test(entry.name)?[path.join(dir,entry.name)]:[])}
export function localSQL(sql){const candidates=files(root);if(candidates.length!==1)throw Error('Expected one isolated local D1 database');const db=new DatabaseSync(candidates[0]);try{db.exec('PRAGMA busy_timeout=10000;');if(!db.prepare("SELECT name FROM sqlite_master WHERE name='reports'").get())throw Error('Fixture migrations are missing');return db.prepare(sql).all()}finally{db.close()}}
