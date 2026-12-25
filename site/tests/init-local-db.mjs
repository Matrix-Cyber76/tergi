import fs from 'node:fs';import path from 'node:path';import {DatabaseSync} from 'node:sqlite';
const root=path.resolve('.wrangler/state/v3/d1');
if(!path.basename(process.cwd()).startsWith('tergi-fixtures-')||!fs.existsSync('.tergi-local-fixture'))throw Error('Schema initialization requires the isolated release fixture directory');
function files(dir){return fs.existsSync(dir)?fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?files(path.join(dir,entry.name)):entry.name.endsWith('.sqlite')?[path.join(dir,entry.name)]:[]):[]}
const candidates=files(root).filter(file=>/^[a-f0-9]{64}\.sqlite$/.test(path.basename(file)));if(candidates.length!==1)throw Error('Expected exactly one fresh local D1 database');
const db=new DatabaseSync(candidates[0]);try{if(db.prepare("SELECT name FROM sqlite_master WHERE name='reports'").get())throw Error('Refusing to initialize an existing report database');for(const file of fs.readdirSync('drizzle').filter(name=>name.endsWith('.sql')).sort())db.exec(fs.readFileSync(path.join('drizzle',file),'utf8'));console.log('Initialized isolated synthetic database only.')}finally{db.close()}
