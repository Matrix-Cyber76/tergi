import {context,db,bucket,mine} from "../../../../lib/server";
export async function GET(request:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params;if(!/^[a-f0-9-]{36}$/.test(id))return new Response("Not found",{status:404});
 const c=await context(request),row=await db().prepare("SELECT r.*,p.hidden AS photo_hidden,p.has_thumb,p.purpose AS photo_purpose,p.deleted_at AS photo_deleted FROM reports r LEFT JOIN report_photos p ON p.report_id=r.id AND p.id=? WHERE r.photo=? OR p.id=? LIMIT 1").bind(id,id,id).first<any>();
 if(!row||row.photo_purpose==="Case"&&!c.admin||row.deleted_at||row.photo_deleted||row.photo_hidden&&!c.admin||row.moderation!=="Published"&&!c.admin&&!mine(row,c)||row.moderation==="Hidden"&&!c.admin)return new Response("Not found",{status:404});
 const small=new URL(request.url).searchParams.get("size")==="small",key=small&&row.has_thumb?"thumb/"+id:id,head=await bucket().head(key);if(!head||small&&!row.has_thumb&&head.size>128000)return new Response("Preview unavailable; open the original explicitly.",{status:404});
 const headers:Record<string,string>={"Content-Type":head.httpMetadata?.contentType||"image/jpeg","X-Content-Type-Options":"nosniff","Cache-Control":"private, no-store","Accept-Ranges":"bytes","Referrer-Policy":"same-origin"};
 const range=request.headers.get("Range")?.match(/^bytes=(\d+)-(\d*)$/);if(range){const start=Number(range[1]),end=range[2]?Math.min(Number(range[2]),head.size-1):head.size-1;if(start>=head.size||end<start)return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+head.size}});const object=await bucket().get(key,{range:{offset:start,length:end-start+1}});headers["Content-Range"]="bytes "+start+"-"+end+"/"+head.size;headers["Content-Length"]=String(end-start+1);return new Response(object!.body,{status:206,headers})}
 const object=await bucket().get(key);headers["Content-Length"]=String(head.size);return new Response(object!.body,{headers});
}
