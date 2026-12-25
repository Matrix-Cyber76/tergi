import {localTestURL} from "./local-only.mjs";
import assert from 'node:assert/strict';

// Read-only smoke check of the built local Worker, never a deployed website.
const base=localTestURL(5174);
assert.ok(['127.0.0.1', 'localhost'].includes(new URL(base).hostname));
let checks = 0;
function check(value, message) { assert.ok(value, message); checks++; }
const home = await fetch(base);
check(home.ok, 'home renders');
const html = await home.text();
check(html.includes('თერგი'), 'Tergi Georgian brand renders');
check(html.includes('/tergi-logo.svg'), 'approved wordmark renders');
const mapPage = await fetch(base + '/map');
check(mapPage.ok, 'map route renders');
check((await mapPage.text()).includes('explore-search'), 'existing map controls are preserved');
check(html.includes('lang="ka"'), 'server document defaults to Georgian');
check((await fetch(base + '/og-tergi.png')).ok, 'social image available');
const session = await fetch(base + '/api/v2/session');
check(session.ok, 'session available');
check((await session.json()).admin === false, 'no unauthenticated admin');
for (const header of ['Content-Security-Policy', 'X-Content-Type-Options', 'Referrer-Policy', 'Permissions-Policy', 'X-Frame-Options']) {
  check(session.headers.has(header), header);
}
check(/no-store/.test(session.headers.get('Cache-Control')), 'API not cached');
check((await fetch(base + '/api/v2/admin/queue')).status === 403, 'queue requires moderator');
check((await fetch(base + '/signin-with-tergi?return_to=/')).status === 404, 'development sign-in absent');
const reports = await (await fetch(base + '/api/v2/reports')).json();
check(Array.isArray(reports.reports), 'public reports response');
for (const report of reports.reports) {
  for (const key of ['created', 'updated']) check(/^\d{4}-\d{2}-\d{2}$/.test(report[key]), 'public ' + key + ' is day-only');
}
if (reports.reports.length) {
  const {report} = await (await fetch(base + '/api/v2/report/' + reports.reports[0].id)).json();
  for (const event of report.history || []) check(/^\d{4}-\d{2}-\d{2}$/.test(event.created), 'public history is day-only');
}
console.log(JSON.stringify({passed:true,checks,publicReports:reports.reports.length,scope:'Read-only built local Worker; no real GPS, camera, or production changes.'},null,2));
