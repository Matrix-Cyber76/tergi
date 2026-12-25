import {db,uid,hash,rate,requireOwner,readJson,ApiError} from "./server";
import type {Context} from "./server";
function scope(path: string) {
  const url = new URL(path, "https://local.invalid/api/v2/");
  if (!/^\/api\/v2\/admin\/(export|backup-file|backup-photo)$/.test(url.pathname) || url.origin !== "https://local.invalid") throw new ApiError("Invalid export scope.");
  url.searchParams.sort(); return url.pathname + url.search;
}
export async function authorizeExport(request:Request,c:Context) {
  requireOwner(c); await rate(c,"export-approval",240,3600,500);
  const b=await readJson(request);
  if(b.confirmed!==true||typeof b.reason!=="string"||b.reason.trim().length<15||b.reason.length>300||typeof b.target!=="string")throw new ApiError("Confirm the sensitive export and explain its purpose.");
  const target=scope(b.target),token=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,"0")).join("");
  await db().prepare("INSERT INTO challenges(id,owner,expires,created,used,purpose) VALUES(?,?,?,?,0,?)").bind(await hash(token),c.owner,Date.now()+60000,Date.now(),"export:"+target).run();
  // Purpose text stays only in the short-lived request; no sensitive free text in logs.
  return {token,expires:Date.now()+60000};
}
export async function consumeExport(request:Request,c:Context,_kind:string) {
  requireOwner(c);await rate(c,"sensitive-export",240,3600,500);
  const b=await readJson(request),url=new URL(request.url),target=scope(url.pathname+url.search);
  if(typeof b.approval!=="string"||!/^[a-f0-9]{64}$/.test(b.approval))throw new ApiError("A fresh owner export approval is required.",403);
  const result=await db().prepare("UPDATE challenges SET used=1 WHERE id=? AND owner=? AND purpose=? AND used=0 AND expires>?").bind(await hash(b.approval),c.owner,"export:"+target,Date.now()).run();
  if(!result.meta.changes)throw new ApiError("Export approval expired or already used.",403);
}
