import {publicTileJSON} from '../../../lib/map-assets';
import snapshot from '../../../lib/map-provider-snapshot.json';

// A fixed public upstream only: no visitor cookies, identity or location are forwarded.
// Some browser/network caches return an empty 204 for the provider's metadata URL.
let cached: {value: ReturnType<typeof publicTileJSON>; until: number} | undefined;
let pending: Promise<ReturnType<typeof publicTileJSON>> | undefined;
async function load() {
  if (cached && cached.until > Date.now()) return cached.value;
  if (!pending) pending = (async () => {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await fetch('https://tiles.openfreemap.org/planet', {
          headers: {Accept: 'application/json'}, redirect: 'manual', signal: AbortSignal.timeout(8000),
        });
        if (response.status !== 200) throw new Error('Map metadata unavailable');
        const value = publicTileJSON(await response.json());
        cached = {value, until: Date.now() + 300000};
        return value;
      } catch (error) { if (attempt) {
        // Retain the last valid metadata during a provider outage; the bundled
        // snapshot also covers a cold start. Never cache an empty 204 as JSON.
        const value = cached?.value ?? publicTileJSON(snapshot);
        cached = {value, until: Date.now() + 60000};
        return value;
      } }
    }
    throw new Error('Map metadata unavailable');
  })().finally(() => { pending = undefined; });
  return pending;
}
export async function GET(request?: Request) {
  try {
    const value=await load();
    const tiles=request?value.tiles.map(tile=>new URL(tile,request.url).href.replaceAll("%7B","{").replaceAll("%7D","}")):value.tiles;
    return Response.json({...value,tiles}, {headers: {'Cache-Control': 'public, max-age=300', 'X-Content-Type-Options': 'nosniff'}});
  } catch {
    return Response.json({error: 'Map metadata is temporarily unavailable.'}, {status: 503, headers: {'Cache-Control': 'no-store'}});
  }
}
