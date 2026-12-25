// Runtime-independent policy, shared by the Worker and meaningful unit checks.
export function enforceSameOrigin(request: Request) {
  const origin = request.headers.get("origin"), site = request.headers.get("sec-fetch-site");
  if (site === "cross-site" || !origin || origin !== new URL(request.url).origin) return false;
  return true;
}
export const publicDate = (value: string | null) => {if(!value)return value;if(/^\d{4}-\d{2}-\d{2}$/.test(value))return value;const date=new Date(value);if(Number.isNaN(date.getTime()))return null;const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Tbilisi",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(date);const part=(kind:string)=>parts.find(p=>p.type===kind)?.value;return part("year")+"-"+part("month")+"-"+part("day")};
export function safeText(value: unknown, max: number) {
  if (typeof value !== "string" || value.trim().length > max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value)) throw new Error("INVALID_FIELD");
  return value.trim();
}
export function securityHeaders(response: Response, request: Request) {
  const h = new Headers(response.headers), production = new URL(request.url).protocol === "https:";
  h.set("X-Content-Type-Options", "nosniff"); h.set("Referrer-Policy", "no-referrer");
  h.set("X-Frame-Options", "DENY"); h.set("Cross-Origin-Resource-Policy", "same-origin");
  h.set("Permissions-Policy", "camera=(self), geolocation=(self), microphone=(self), payment=(), usb=()");
  if (production) h.set("Strict-Transport-Security", "max-age=31536000");
  // Vinext hydration has inline scripts/styles; TFJS uses WASM, MapLibre workers
  // use blob URLs. No remote scripts, analytics, fonts, photo or AI endpoints.
  h.set("Content-Security-Policy", "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'" + (production ? "" : " 'unsafe-eval'") + "; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://tiles.openfreemap.org; connect-src 'self' https://tiles.openfreemap.org" + (production ? "" : " ws://127.0.0.1:* ws://localhost:*") + "; worker-src 'self' blob:; child-src blob:; media-src 'self' blob:; font-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'");
  if (new URL(request.url).pathname.startsWith("/api/") || /\/(admin|contributions)(\/|$)/.test(new URL(request.url).pathname)) h.set("Cache-Control", "private, no-store");
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers: h });
}

export function publicHistory(entry:{id:string;kind:string;role:string;created:string;note:string;data?:string|null}){if(entry.kind==="Moderation decision"){let explanation="Publication decision recorded";try{const data=JSON.parse(entry.data||"{}");if(typeof data.publicExplanation==="string")explanation=data.publicExplanation}catch{}return {id:entry.id,kind:entry.kind,role:entry.role,created:publicDate(entry.created),note:explanation}}let after="";if(entry.kind==="Status"){try{const value=JSON.parse(entry.data||"{}").after;if(["Reported","Under review","Assigned","Resolved"].includes(value))after=value}catch{}}const labels:Record<string,string>={Submitted:"Submitted for moderation",Status:"Status updated",Moderation:"Publication decision recorded","Resolution claimed":"Reported fixed; awaiting independent review","Concern reviewed":"Concern reviewed","Photo moderation":"Photo visibility reviewed"};return {id:entry.id,kind:entry.kind,role:entry.role,created:publicDate(entry.created),note:entry.kind==="Official response"?entry.note:after?"Status updated: "+after:labels[entry.kind]||"Update recorded"}}
