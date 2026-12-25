import {env} from 'cloudflare:workers';
import {mapStyleURL} from '../../../../lib/map-config';
/** Public static configuration: no visitor identity or moderation/database work is needed. */
export function GET(){return Response.json({style:mapStyleURL(env.MAP_STYLE_PATH)},{headers:{'Cache-Control':'public, max-age=300','X-Content-Type-Options':'nosniff'}})}
