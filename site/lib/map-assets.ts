/** Validate provider metadata before it reaches MapLibre. Never accept arbitrary hosts. */
export function publicTileJSON(value: unknown) {
  const data = value as {tiles?: unknown; minzoom?: unknown; maxzoom?: unknown; attribution?: unknown};
  if (!data || !Array.isArray(data.tiles) || !data.tiles.length || data.tiles.length > 4 ||
      !data.tiles.every(tile => typeof tile === 'string' && /^https:\/\/tiles\.openfreemap\.org\/planet\/[a-zA-Z0-9_-]+\/\{z\}\/\{x\}\/\{y\}\.pbf$/.test(tile))) {
    throw new Error('Invalid map metadata');
  }
  const minzoom = typeof data.minzoom === 'number' ? data.minzoom : 0;
  const maxzoom = typeof data.maxzoom === 'number' ? data.maxzoom : 14;
  if (!Number.isInteger(minzoom) || !Number.isInteger(maxzoom) || minzoom < 0 || maxzoom > 22 || maxzoom < minzoom) throw new Error('Invalid map zoom range');
  return {tilejson: '3.0.0', tiles: (data.tiles as string[]).map(tile => tile.replace("https://tiles.openfreemap.org/planet/", "/map-assets/tiles/")), minzoom, maxzoom,
    attribution: '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> · <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>'};
}

/** This cannot proxy arbitrary URLs or paths. Vector tiles stop at provider zoom 14. */
export function mapTileUpstream(path: string) {
  const match = /^\/map-assets\/tiles\/(\d{8}_\d{6}_pt)\/(\d{1,2})\/(\d{1,5})\/(\d{1,5})\.pbf$/.exec(path);
  if (!match) return null;
  const [, version, rawZ, rawX, rawY] = match, z = Number(rawZ), x = Number(rawX), y = Number(rawY);
  if (z > 14 || x >= 2 ** z || y >= 2 ** z) return null;
  return `https://tiles.openfreemap.org/planet/${version}/${z}/${x}/${y}.pbf`;
}
