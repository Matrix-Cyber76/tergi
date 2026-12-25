import {env} from 'cloudflare:workers';
export const dynamic='force-dynamic';
// Read-only readiness probe. Never returns secrets, identities or report content.
export async function GET(){
 const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
 try{
  if(!env.DB||!env.BUCKET||!env.ABUSE_SALT)throw Error('Unavailable');
  await Promise.all([env.DB.prepare('SELECT id FROM reports LIMIT 1').first(),env.BUCKET.head('healthcheck/not-an-upload')]);
  return Response.json({status:'ok'},{headers});
 }catch{return Response.json({status:'unavailable'},{status:503,headers})}
}
