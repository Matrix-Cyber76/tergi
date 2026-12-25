import {mapTileUpstream} from '../../../../lib/map-assets';

/** Fixed-provider public tiles only. Visitor cookies and request headers stay here. */
export async function GET(request: Request) {
  const target = mapTileUpstream(new URL(request.url).pathname);
  if (!target) return new Response('Not found', {status: 404});
  try {
    const response = await fetch(target, {redirect: 'manual', signal: AbortSignal.timeout(12000)});
    if (response.status === 204) return new Response(null, {status: 204, headers: {'Cache-Control': 'public, max-age=60'}});
    if (response.status !== 200 || !/protobuf|mapbox-vector-tile|octet-stream/.test(response.headers.get('Content-Type') || '')) throw new Error('Tile unavailable');
    return new Response(response.body, {headers: {
      'Content-Type': 'application/x-protobuf', 'Cache-Control': 'public, max-age=86400, immutable',
      'X-Content-Type-Options': 'nosniff',
    }});
  } catch {
    return new Response('Map tile temporarily unavailable', {status: 503, headers: {'Cache-Control': 'no-store'}});
  }
}
