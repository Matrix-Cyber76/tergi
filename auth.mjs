import fs from 'node:fs';
import path from 'node:path';
import {randomBytes,scrypt,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
const derive=promisify(scrypt),sessions=new Map(),attempts=new Map();
// Bound work independently of the per-address throttle. Expire sessions on
// inactivity as well as at the absolute cookie deadline.
const idleMs=30*60_000;
let pending=0;
const accountPath=path.join(process.env.TERGI_DATA,'accounts.json');
const accounts=()=>fs.existsSync(accountPath)?JSON.parse(fs.readFileSync(accountPath,'utf8')):[];
export async function addAccount(email,password){
 if(!/^[^\s@]+@[^\s@]+$/.test(email)||password.length<16||password.length>256)throw Error('Use an email and 16–256 character password');
 const salt=randomBytes(24).toString('hex'),hash=(await derive(password,salt,64)).toString('hex');
 const users=accounts();
 if(users.some(a=>a.email===email))throw Error('Account already exists');
 users.push({email,salt,hash,id:'tergi:'+randomBytes(24).toString('hex')});
 fs.writeFileSync(accountPath+'.tmp',JSON.stringify(users),{mode:0o600,flag:'wx'});
 fs.renameSync(accountPath+'.tmp',accountPath);
}
export async function authenticate(request,ip){
 const url=new URL(request.url),secure=url.protocol==='https:',key=secure?'__Host-tergi':'tergi';
 const token=request.headers.get('cookie')?.split(/; */).find(s=>s.startsWith(key+'='))?.slice(key.length+1);
 const now=Date.now();
 for(const [k,v] of sessions)if(v.until<=now||v.idle<=now)sessions.delete(k);
 const user=sessions.get(token);
 if(user&&!["/api/v2/admin/alerts","/api/v2/updates","/api/v2/area-updates"].includes(url.pathname))user.idle=now+idleMs;
 const formKey=key+'-form';
 const proof=request.headers.get('cookie')?.split(/; */).find(s=>s.startsWith(formKey+'='))?.slice(formKey.length+1);
 const nonce=randomBytes(32).toString('hex');
 const logout=url.pathname==='/signout-with-tergi';
 if(!logout&&url.pathname!=='/signin-with-tergi')return user;
 const dest=url.searchParams.get('return_to')==='/admin'?'/admin':'/map';
 const headers={'Cache-Control':'no-store','Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'",'Referrer-Policy':'no-referrer'};
 const redirect=value=>{
  const h=new Headers(headers);
  h.set('Location',dest);
  h.append('Set-Cookie',key+'='+value+'; Path=/; HttpOnly; SameSite=Lax; Max-Age='+(value?28800:0)+(secure?'; Secure':''));
  h.append('Set-Cookie',formKey+'=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0'+(secure?'; Secure':''));
  return new Response(null,{status:303,headers:h});
 };
 let error=false;
 if(!['GET','HEAD','POST'].includes(request.method))return new Response(null,{status:405,headers:{Allow:'GET, HEAD, POST'}});
 if(request.method==='POST'){
  const form=new URLSearchParams(await request.text());
  const source=request.headers.get('origin'),site=request.headers.get('sec-fetch-site');
  // Native no-referrer forms can have an opaque Origin. Require both browser
  // same-origin metadata and the host-only, short-lived double-submit token.
  const nativeForm=source==='null'&&site==='same-origin'&&
   /^[a-f0-9]{64}$/.test(proof||'')&&form.get('nonce')===proof;
  if(site==='cross-site'||(source!==url.origin&&!nativeForm)){
   return new Response('გთხოვთ, თავიდან გახსნათ შესვლის გვერდი. / Reopen the sign-in page and try again.',{status:403,headers});
  }
  if(logout){sessions.delete(token);return redirect('')}
  for(const [k,v] of attempts)if(v.until<now)attempts.delete(k);
  if(pending>=4||(!attempts.has(ip)&&attempts.size>=10000))return new Response(null,{status:503,headers:{'Retry-After':'30'}});
  const counter=attempts.get(ip)||{n:0,until:now+900000};
  attempts.set(ip,counter);
  if(++counter.n>8)return new Response('სცადე მოგვიანებით / Try again later',{status:429,headers});
  const account=accounts().find(a=>a.email===form.get('email')?.trim().toLowerCase());
  const password=form.get('password')||'';
  if(password.length>256)return new Response(null,{status:400});
  let actual;
  pending++;
  try{actual=await derive(password,account?.salt||'unknown',64)}
  finally{pending--}
  if(account&&timingSafeEqual(actual,Buffer.from(account.hash,'hex'))){
   const id=randomBytes(32).toString('hex');
   sessions.delete(token);
   const active=[...sessions].filter(([,s])=>s.id===account.id);
   if(active.length>=10)sessions.delete(active[0][0]);
   sessions.set(id,{id:account.id,email:account.email,idle:now+idleMs,until:now+28800000});
   return redirect(id);
  }
  error=true;
 }
 headers['Set-Cookie']=formKey+'='+nonce+'; Path=/; HttpOnly; SameSite=Strict; Max-Age=900'+(secure?'; Secure':'');
 const title=logout?'გასვლა / Sign out':'შესვლა / Sign in';
 return new Response(`<!doctype html><html lang="ka"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>თერგი · ${title}</title><style>body{background:#faf8f2;color:#24372e;font:1rem system-ui;padding:5vw}form{max-width:24rem;margin:auto}input,button{display:block;font:inherit;box-sizing:border-box;width:100%;padding:.85rem;margin:.5rem 0 1rem;border:1px solid #245c46;border-radius:.6rem}button{background:#245c46;color:white}a{color:#245c46}</style><form method="post"><input type="hidden" name="nonce" value="${nonce}"><h1>თერგი</h1>${error?'<p role="alert">მონაცემები არასწორია / Sign-in failed</p>':''}${logout?'':'<label>ელფოსტა / Email<input type="email" name="email" autocomplete="username" required></label><label>პაროლი / Password<input type="password" name="password" autocomplete="current-password" required></label>'}<p>არსებული ანგარიშებისთვის · Existing accounts</p><button>${title}</button><a href="/map">რუკაზე დაბრუნება / Back to map</a></form></html>`,{status:error?401:200,headers});
}
