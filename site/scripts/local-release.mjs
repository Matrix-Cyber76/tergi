import os from 'node:os';import fs from 'node:fs';import path from 'node:path';import net from 'node:net';import {spawn,spawnSync} from 'node:child_process';import {integration,built} from '../tests/registry.mjs';import {sourceFile} from './release-guards.mjs';
const root=process.cwd(),run=fs.mkdtempSync(path.join(fs.realpathSync.native(os.tmpdir()),'tergi-fixtures-'));fs.writeFileSync(path.join(run,'.tergi-local-fixture'),'synthetic-only');
for(const entry of fs.readdirSync(root)){if(sourceFile(entry))fs.cpSync(path.join(root,entry),path.join(run,entry),{recursive:true,filter:file=>sourceFile(path.relative(root,file))})}
fs.symlinkSync(path.join(root,'node_modules'),path.join(run,'node_modules'),process.platform==='win32'?'junction':'dir');fs.mkdirSync(path.join(run,'outputs'),{recursive:true});
const rehearsal=process.argv.includes('--rehearsal'),result={startedAt:new Date().toISOString(),fixtureDirectory:run,scope:'Isolated loopback-only synthetic fixtures; no production data',checks:[]};let server,stream;
async function port(){return new Promise(resolve=>{const s=net.createServer();s.listen(0,'127.0.0.1',()=>{const value=s.address().port;s.close(()=>resolve(value))})})}
function execute(name,args,cwd=run){const start=Date.now(),file=path.join(run,'outputs',name+'.log'),fd=fs.openSync(file,'w');const command=spawnSync(process.execPath,args,{cwd,env:{...process.env,TEST_BASE_URL:base,TERGI_LOCAL_FIXTURES:"1"},stdio:['ignore',fd,fd],timeout:900000});fs.closeSync(fd);result.checks.push({name,passed:command.status===0,ms:Date.now()-start});if(command.status!==0)throw Error(name+' failed: '+file)}
async function start(args){const file=path.join(run,'outputs/server-'+Date.now()+'.log');stream=fs.openSync(file,'w');server=spawn(process.execPath,args,{cwd:run,env:{...process.env,TEST_BASE_URL:base,TERGI_LOCAL_FIXTURES:"1"},stdio:['ignore',stream,stream]});const deadline=Date.now()+180000;while(Date.now()<deadline){if(server.exitCode!==null)throw Error('Local server exited: '+file);try{const r=await fetch(base+'/api/v2/session',{signal:AbortSignal.timeout(1500)});if(r.ok)return}catch{}await new Promise(resolve=>setTimeout(resolve,500))}throw Error('Local server unavailable: '+file)}
async function stop(){if(!server)return;if(process.platform==="win32")spawnSync("taskkill",["/PID",String(server.pid),"/T","/F"],{stdio:"ignore",windowsHide:true});else server.kill();await Promise.race([new Promise(resolve=>server.once('exit',resolve)),new Promise(resolve=>setTimeout(resolve,5000))]);if(server.exitCode===null)server.kill('SIGKILL');server=undefined;if(stream!==undefined)fs.closeSync(stream);stream=undefined}
const base='http://127.0.0.1:'+await port();
try{
 await start(['scripts/run-framework.mjs','dev','--host','127.0.0.1','--port',new URL(base).port,'--strictPort']);
 await fetch(base+'/api/v2/reports');execute('initialize-local-schema',['tests/init-local-db.mjs']);
 for(const name of rehearsal?['integration','security.integration']:integration)execute(name,['tests/'+name+'.mjs']);
 await stop();
 const builder=process.env.SITES_RELEASE_BUILDER;execute('production-build',builder? [builder]:['scripts/run-framework.mjs','build'],root);
 fs.cpSync(path.join(root,'dist'),path.join(run,'dist'),{recursive:true});
 await start(['--import','./scripts/sites-env.mjs','node_modules/wrangler/bin/wrangler.js','dev','--config','dist/server/wrangler.json','--local','--var','ABUSE_SALT:local-synthetic-release-only','--persist-to','.wrangler/state','--ip','127.0.0.1','--port',new URL(base).port,'--inspector-port','0']);
 for(const name of built)execute(name,['tests/'+name+'.mjs']);
 const directories=fs.readdirSync(path.join(run,'outputs')).filter(name=>name.startsWith('restore-test-'));if(!directories.length)throw Error('No restored backup fixture');
 execute('restore-verification',['scripts/verify-restore.mjs','outputs/'+directories.at(-1)+'/snapshot.json','outputs/'+directories.at(-1)]);
 result.status='passed';
}catch(error){result.status='failed';result.error=String(error);process.exitCode=1}finally{await stop();result.finishedAt=new Date().toISOString();result.elapsedMs=Date.parse(result.finishedAt)-Date.parse(result.startedAt);fs.writeFileSync(path.join(root,'outputs',rehearsal?'restore-rehearsal-latest.json':'local-release-latest.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2))}
