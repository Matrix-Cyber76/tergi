import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
process.env.TERGI_DATA=fs.mkdtempSync(path.join(os.tmpdir(),'tergi-fixtures-'));
process.env.ADMIN_EMAIL='owner@example.invalid';
process.env.PORT='5317';
delete process.env.TERGI_ORIGIN;
await import('./server.mjs');
