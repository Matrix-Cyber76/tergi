import fs from 'node:fs';
const url=new URL(process.argv[2]||'http://127.0.0.1:5173');
if(url.username||url.password||url.search||url.hash||url.pathname!=='/'||url.protocol!=='https:'&&!(url.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(url.hostname)))throw Error('Supply a public HTTPS origin or local HTTP origin, without credentials, path, query or fragment.');
const report={checkedAt:new Date().toISOString(),scope:'Read-only public routes; no report submission or private export',checks:[]};
for(const route of ['/','/map','/rules','/api/health']){
 try{const response=await fetch(new URL(route,url),{signal:AbortSignal.timeout(15000),redirect:'error'});let passed=response.status===200;const headers=['Content-Security-Policy','X-Content-Type-Options','Referrer-Policy','Permissions-Policy'];const absent=headers.filter(name=>!response.headers.has(name));passed=passed&&!absent.length;
 if(route==='/api/health')passed=passed&&(await response.json()).status==='ok'&&/no-store/.test(response.headers.get('Cache-Control')||'');else await response.body?.cancel();report.checks.push({route,status:response.status,passed,missingHeaders:absent});
 }catch{report.checks.push({route,passed:false,error:'Request failed or timed out'})}
}
report.passed=report.checks.every(check=>check.passed);fs.mkdirSync('outputs',{recursive:true});fs.writeFileSync('outputs/launch-smoke-latest.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));if(!report.passed)process.exitCode=1;
