import fs from 'node:fs';import path from 'node:path';import {spawnSync} from 'node:child_process';import {unit} from '../tests/registry.mjs';import {lintGate} from './lint-gate.mjs';import {sourceDigest,validateMobile} from './release-guards.mjs';
const args=process.argv.slice(2),output=path.resolve('outputs/release-latest.json');fs.mkdirSync('outputs',{recursive:true});
if(args[0]==='--complete'){
 const report=JSON.parse(fs.readFileSync(output)),evidence=JSON.parse(fs.readFileSync(args[1]));
 if(report.automated!=='passed'||report.sourceDigest!==sourceDigest())throw Error('Automated checks must pass on current source');
 validateMobile(evidence,report);report.mobile=evidence;report.status='passed';fs.writeFileSync(output,JSON.stringify(report,null,2));console.log('Release gate passed, including recorded narrow-mobile checks.');
}else{
 const report={startedAt:new Date().toISOString(),sourceDigest:sourceDigest(),status:'running',automated:'pending',mobile:'pending',checks:[]};
 function run(name,command){const start=Date.now(),log=path.resolve('outputs/release-'+name+'.log'),fd=fs.openSync(log,'w');const result=spawnSync(process.execPath,command,{stdio:['ignore',fd,fd],timeout:900000});fs.closeSync(fd);report.checks.push({name,passed:result.status===0,ms:Date.now()-start,log});if(result.status!==0)throw Error(name+' failed; see '+log)}
 try{
  run('types',['node_modules/typescript/bin/tsc','--noEmit']);report.lint=await lintGate();
  for(const name of unit)run(name,['tests/'+name+'.mjs']);
  run('local-workflow',['scripts/local-release.mjs']);
  if(sourceDigest()!==report.sourceDigest)throw Error('Source changed during checks');
  report.automated='passed';report.status='awaiting-mobile-smoke';console.log('Automated checks passed. Narrow-mobile evidence is still required.');
 }catch(error){report.status='failed';report.error=String(error);process.exitCode=1}
 report.finishedAt=new Date().toISOString();fs.writeFileSync(output,JSON.stringify(report,null,2));
 if(!process.exitCode&&!args.includes('--automated'))process.exitCode=2;
}
