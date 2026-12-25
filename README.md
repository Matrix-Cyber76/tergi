# თერგი · Tergi

A Georgian and English community reporting map. This is a standalone Node.js port under development. The original application lives under site/. The build emits a Worker-shaped module. The Node entry point supplies a local SQLite database and private media store, so no Cloudflare account is needed for this runtime.

## Local setup

Use Node.js 24.12 or later in the 24.x line. From this directory run

```sh
npm --prefix site ci
npm run build
npm test
npm run preview
```

Open http://127.0.0.1:5317/map. Preview creates an empty disposable database in the OS temporary directory. Tests use an isolated loopback server on port 5343 and synthetic fixtures. Do not use real reports in preview. Existing upstream development tests under site/tests may require the original development runtime. Use the root test command for the standalone integration suite.

## Deployment draft

Build in an isolated environment. Copy server.mjs, auth.mjs, bindings.mjs, site/dist and site/drizzle to /opt/tergi with the same relative layout. Create an unprivileged tergi user with private state in /var/lib/tergi (0700). Keep code read-only. Set ADMIN_EMAIL in /etc/tergi.conf to the designated owner address. Use a private terminal with hidden input to pass a unique password via stdin to the account command as the service user.

```bash
cd /opt/tergi
read -rsp 'New password (16+ characters): ' secret
printf '%s' "$secret" | sudo -u tergi env TERGI_DATA=/var/lib/tergi /usr/bin/node server.mjs account "$ADMIN_EMAIL"
unset secret
```

Set ADMIN_EMAIL in the current shell before running that command. Accounts are pre-provisioned. Anonymous reporting is supported. Sessions expire on restart or after eight hours. Use /signout-with-tergi to end a session. Only expose the HTTPS proxy. Review deploy/ examples for systemd and Caddy. Keep port 5317 local. The proxy must overwrite X-Tergi-IP. No automatic deployment is enabled.

Before production, verify the proxy, implement independent encrypted backups and restore drills, monitor disk usage, test account recovery and moderator security, and plan the transition of existing users and media. An empty install does not migrate old reports. External map and search services remain in use. No EU-only processing claim is made.

## Rights and contributions

Tergi’s original software is licensed under [GNU AGPL version 3 only](LICENSE). See [BRAND.md](BRAND.md) for names, logos and separate rights. User submissions and private data are excluded. See [SECURITY.md](SECURITY.md) to report security issues privately. Keep third-party notices in site/public/licenses, site/public/vendor, site/public/maps, site/vendor, site/lib/geo and site/scripts/vite. Check separate terms for map data, artwork, quotations, fonts and model files before redistribution. Never distribute runtime records or personal information with source. See CONTRIBUTING.md.
