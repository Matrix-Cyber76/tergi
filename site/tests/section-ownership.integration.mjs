import {localTestURL} from "./local-only.mjs";
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {localSQL} from './local-db.mjs';

const base=localTestURL(5173);
const {id} = JSON.parse(fs.readFileSync('outputs/report-features-fixtures.json'));
let cookie = '';
async function call(path, body) {
  const response = await fetch(base + '/api/v2/' + path, {
    method: body ? 'POST' : 'GET',
    headers: {Origin: base, Cookie: cookie, ...(body ? {'Content-Type': 'application/json'} : {})},
    body: body ? JSON.stringify(body) : undefined,
  });
  for (const entry of response.headers.getSetCookie()) {
    const pair = entry.split(';')[0], key = pair.split('=')[0];
    cookie = cookie.split('; ').filter(value => !value.startsWith(key + '=')).concat(pair).filter(Boolean).join('; ');
  }
  return response;
}
await call('session');
assert.equal((await call('recover', {id, token: 'b'.repeat(64)})).status, 200);
const section = localSQL("SELECT id,owner,deleted_at FROM report_sections WHERE report_id='" + id + "' AND position=1")[0];
try {
  localSQL("UPDATE report_sections SET owner='fixture:other-section-author' WHERE id='" + section.id + "'");
  assert.equal((await call('action', {id, action: 'delete-section', sectionId: section.id, confirmed: true})).status, 403);
  localSQL("UPDATE report_sections SET deleted_at=datetime('now') WHERE id='" + section.id + "'");
  assert.equal((await call('action', {id, action: 'restore-section', sectionId: section.id, confirmed: true})).status, 403);
} finally {
  localSQL("UPDATE report_sections SET owner='" + section.owner + "',deleted_at=" + (section.deleted_at ? "'" + section.deleted_at + "'" : 'NULL') + " WHERE id='" + section.id + "'");
}
console.log('Passed: parent ownership does not permit deleting or restoring another author’s section. Local synthetic records only.');
