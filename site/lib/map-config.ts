/** Same configuration for server-rendered map bootstrap and the public config endpoint. */
export function mapStyleURL(configured?: string) {
  return configured && /^\/maps\/[a-zA-Z0-9_/-]+\.json$/.test(configured)
    ? configured : '/maps/tergi.json?v=20261122';
}
export const displayMapURL = '/maps/georgia-display.json?v=20261122b';
