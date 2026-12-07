'use strict';

const fs = require('node:fs');
const path = require('node:path');

const TEST_DOMAIN = '127.0.0.1';
const COMPLEX_ROOT = path.resolve(__dirname, '..', '..', '..', 'Lab', 'fixtures');
const COMPLEX_FIXTURES = {
  spa: { route: '/spa/', file: '10-spa/index.html' },
  canvas: { route: '/canvas/', file: '09-canvas/index.html' },
  media: { route: '/media/', file: '08-media/index.html' }
};
const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webm': 'video/webm',
  '.wav': 'audio/wav',
  '.vtt': 'text/vtt; charset=utf-8'
};

function prepareTestExtension(source, target) {
  fs.rmSync(target, { recursive: true, force: true });
  fs.cpSync(source, target, { recursive: true });
  const manifestPath = path.join(target, 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  if (!manifest.host_permissions.includes('http://127.0.0.1/*')) {
    manifest.host_permissions.push('http://127.0.0.1/*');
  }
  for (const script of manifest.content_scripts) {
    if (!script.matches.includes('http://127.0.0.1/*')) script.matches.push('http://127.0.0.1/*');
  }
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

  const profile = {
    schemaVersion: 1,
    id: 'local-fixture',
    name: 'Local Fixture',
    version: '1.0.0',
    updated: '2026-11-07',
    domains: [TEST_DOMAIN],
    features: { cleanup: true, layout: true, network: true },
    selectors: { hide: ['.ad-slot', '#sidebarPromo', '#sideAd', '#overlayAd'] },
    styles: { cleanup: [], layout: ['.content, .wrap, .layout { max-width: none !important; }'] },
    networkRules: [{ urlFilter: 'ad.js', resourceTypes: ['script'] }],
    compatibility: { testedAt: '2026-11-07', testedViewports: ['360x700'], notes: 'Local browser harness.' }
  };
  fs.writeFileSync(path.join(target, 'profiles', 'local-fixture.json'), `${JSON.stringify(profile, null, 2)}\n`);
  fs.writeFileSync(path.join(target, 'profiles', 'index.json'), `${JSON.stringify({
    schemaVersion: 1,
    profiles: [{ domain: TEST_DOMAIN, file: 'local-fixture.json' }]
  }, null, 2)}\n`);
  return target;
}

function startFixture() {
  const http = require('node:http');
  const server = http.createServer((request, response) => {
    const pathname = new URL(request.url, 'http://127.0.0.1').pathname;
    const send = (status, body, type) => {
      response.writeHead(status, { 'content-type': type, 'cache-control': 'no-store' });
      response.end(body);
    };
    if (pathname === '/ad.js') {
      send(200, 'window.__adLoaded = true;\n', 'text/javascript');
      return;
    }
    const complex = Object.values(COMPLEX_FIXTURES).find((item) => pathname === item.route || pathname === `${item.route}index.html`);
    if (complex) {
      try {
        send(200, fs.readFileSync(path.join(COMPLEX_ROOT, complex.file)), CONTENT_TYPES['.html']);
      } catch {
        send(404, 'fixture not found', 'text/plain; charset=utf-8');
      }
      return;
    }
    if (pathname.startsWith('/assets/')) {
      const assetRoot = path.join(COMPLEX_ROOT, 'assets');
      const file = path.resolve(assetRoot, decodeURIComponent(pathname.slice('/assets/'.length)));
      if (!file.startsWith(`${assetRoot}${path.sep}`)) {
        send(404, 'not found', 'text/plain; charset=utf-8');
        return;
      }
      try {
        send(200, fs.readFileSync(file), CONTENT_TYPES[path.extname(file)] || 'application/octet-stream');
      } catch {
        send(404, 'asset not found', 'text/plain; charset=utf-8');
      }
      return;
    }
    send(200, `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Live fixture</title>
<style>body{margin:0;font:16px/1.5 system-ui;background:#f4f1ea;color:#2a1d15}.content{max-width:760px;margin:40px auto;padding:24px;background:#fffdf8;border:2px solid #2a1d15}.ad-slot{height:80px;background:#ddd;display:grid;place-items:center}</style></head>
<body><main class="content"><h1>Controlled fixture</h1><div class="ad-slot">Ad placeholder</div><p>Navigation, content and controls stay visible.</p><a href="/next">Next page</a></main>
<script src="/ad.js"></script></body></html>`, CONTENT_TYPES['.html']);
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      const base = `http://127.0.0.1:${port}`;
      resolve({
        server,
        port,
        url: `${base}/`,
        complexAvailable: Object.values(COMPLEX_FIXTURES).every((item) => fs.existsSync(path.join(COMPLEX_ROOT, item.file))),
        fixtures: Object.fromEntries(Object.entries(COMPLEX_FIXTURES).map(([key, item]) => [key, `${base}${item.route}`]))
      });
    });
  });
}

module.exports = { TEST_DOMAIN, prepareTestExtension, startFixture };
