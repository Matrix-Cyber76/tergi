import {registerHooks} from 'node:module';
import {createServer} from 'node:http';
import {createGzip} from 'node:zlib';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import path from 'node:path';
import fs from 'node:fs';
import {env} from './bindings.mjs';
import {authenticate,addAccount} from './auth.mjs';
if(process.argv[2]==='account'){
 let password='';for await(const chunk of process.stdin)password+=chunk;
 await addAccount(process.argv[3].toLowerCase(),password.trimEnd());process.exit(0);
}
registerHooks({resolve(name,context,next){
 if(name==='cloudflare:workers')return {url:new URL('./bindings.mjs',import.meta.url).href,shortCircuit:true};
 return next(name,context);
}});
const worker=(await import('./site/dist/server/index.js')).default;
const port=Number(process.env.PORT||5317),local='http://127.0.0.1:'+port,origin=process.env.TERGI_ORIGIN||local;
if(origin!==local&&origin!=='https://tergi.org')throw Error('Invalid origin');
const types={webmanifest:'application/manifest+json',js:'text/javascript',mjs:'text/javascript',css:'text/css',svg:'image/svg+xml',json:'application/json',geojson:'application/geo+json',png:'image/png',jpg:'image/jpeg',webp:'image/webp',woff2:'font/woff2',wasm:'application/wasm',pbf:'application/x-protobuf',txt:'text/plain',ico:'image/x-icon'};
const assets=new Map();
for(const entry of fs.readdirSync('site/dist/client',{recursive:true,withFileTypes:true})){
 if(!entry.isFile())continue;
 const file=path.resolve(entry.parentPath,entry.name),key='/'+path.relative('site/dist/client',file).split(path.sep).join('/');
 if(!key.includes('/.')&&!key.endsWith('.map')&&!key.startsWith('/api/')&&key!=='/_headers')assets.set(key,file);
}
// Cover static assets, sign-in redirects and early errors as well as worker responses.
let reading=0;
export const server=createServer({headersTimeout:15000,requestTimeout:120000},async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store');
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('X-Frame-Options','DENY');
 res.setHeader('Referrer-Policy','no-referrer');
 res.setHeader('Cross-Origin-Resource-Policy','same-origin');
 if(origin!==local)res.setHeader('Strict-Transport-Security','max-age=31536000');
 try{
  if(req.headers.host!==new URL(origin).host||!/^\/(?![/\\])/.test(req.url)){res.writeHead(400).end();return}
  const url=new URL(req.url,origin);
  if(url.origin!==origin){res.writeHead(400).end();return}
  let pathname;
  try{pathname=decodeURIComponent(url.pathname)}catch{res.writeHead(400).end();return}
  const file=assets.get(pathname);
  if(file&&['GET','HEAD'].includes(req.method)){
   const mapFile=pathname.startsWith('/maps/')||pathname.startsWith('/vendor/maplibre-gl.');
   const compressible=/\.(?:js|mjs|css|json|geojson|svg)$/.test(pathname);
   const gzip=compressible&&/(?:^|,)\s*gzip\s*(?:,|$)/i.test(req.headers['accept-encoding']||'');
   if(compressible)res.setHeader('Vary','Accept-Encoding');
   if(gzip)res.setHeader('Content-Encoding','gzip');
   res.writeHead(200,{'Content-Type':types[path.extname(file).slice(1)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Cache-Control':url.pathname.startsWith('/_next/static/')?'public,max-age=31536000,immutable':mapFile?'public,max-age=86400':'no-cache'});
   if(req.method==='HEAD')res.end();
   else if(gzip)await pipeline(fs.createReadStream(file),createGzip({level:4}),res);
   else await pipeline(fs.createReadStream(file),res);
   return
  }
  const headers=new Headers();
  for(const name of ['accept','accept-language','content-type','cookie','origin','sec-fetch-site','range','rsc','next-router-state-tree','next-url','user-agent']){
   if(req.headers[name])headers.set(name,req.headers[name]);
  }
  const ip=origin===local?req.socket.remoteAddress:req.headers['x-tergi-ip'];
  if(!ip){res.writeHead(403).end();return}
  headers.set('cf-connecting-ip',ip);
  const write=req.method==='POST'||req.method==='PATCH';
  if(!write&&!['GET','HEAD'].includes(req.method)){res.writeHead(405,{Allow:'GET, HEAD, POST, PATCH'}).end();return}
  const authForm=req.method==='POST'&&['/signin-with-tergi','/signout-with-tergi'].includes(url.pathname);
  if(write&&!authForm&&(headers.get('origin')!==origin||headers.get('sec-fetch-site')==='cross-site')){res.writeHead(403).end();return}
  const limit=!write?0:pathname.startsWith('/sign')?4096:32*1024*1024;
  if(Number(req.headers['content-length'])>limit){res.writeHead(413).end();return}
  if(write&&reading>=8){res.writeHead(503,{'Retry-After':'5'}).end();return}
  if(write)reading++;
  try{
  const chunks=[];let size=0;
  for await(const chunk of req){
   size+=chunk.length;if(size>limit){res.writeHead(413).end();return}
   chunks.push(chunk);
  }
  if(size)headers.set('content-length',String(size));
  const request=new Request(url,{method:req.method,headers,body:size?Buffer.concat(chunks):undefined});
  const session=await authenticate(request,ip);
  let response;
  if(session instanceof Response)response=session;
  else{
   if(session){request.headers.set('oai-authenticated-user-id',session.id);request.headers.set('oai-authenticated-user-email',session.email)}
   response=await worker.fetch(request,env,{props:{},waitUntil(p){p.catch(()=>console.error('Background operation failed'))}});
  }
  for(const [key,value] of response.headers)if(key!=='set-cookie')res.setHeader(key,value);
  const cookies=response.headers.getSetCookie();if(cookies.length)res.setHeader('Set-Cookie',cookies);
  if(session||cookies.length||response.status>=400||pathname.startsWith('/api/')||
     response.headers.get('content-type')?.includes('text/html')){
   res.setHeader('Cache-Control','private, no-store');
  }
  res.writeHead(response.status);
  if(response.body)await pipeline(Readable.fromWeb(response.body),res);else res.end();
  }finally{if(write)reading--}
 }catch(err){if(origin===local)console.error(err.name,err.message);if(!res.headersSent)res.writeHead(500);res.end()}
});
server.maxRequestsPerSocket=500;
server.listen(port,'127.0.0.1',()=>console.log('Tergi listening '+local));
