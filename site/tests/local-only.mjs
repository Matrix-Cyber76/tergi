export function localTestURL(port=5173){
 const value=process.env.TEST_BASE_URL||'http://127.0.0.1:'+port,url=new URL(value);
 if(url.protocol!=='http:'||!['127.0.0.1','localhost'].includes(url.hostname)||url.username||url.password||url.pathname!=='/'||url.search||url.hash)throw Error('Fixtures require a loopback-only HTTP origin');
 return url.origin;
}
