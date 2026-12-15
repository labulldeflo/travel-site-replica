import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { readRoutes, apacheRules, vercelRewrites } from './generate-hosting-routes.mjs';

const app = readFileSync('src/App.tsx', 'utf8');
const manifest = readRoutes(app);
const canonical = 'https://www.cap-sur-le-monde.com/comparatifs/meilleure-assurance-voyage';
const config = JSON.parse(readFileSync('vercel.json', 'utf8'));
const htaccess = readFileSync('public/.htaccess', 'utf8');

test('Every explicit page is retained, including technical routes but not the catch-all', () => {
  const paths = [...app.matchAll(/<Route\s+path="([^"]+)"/g)].map((m) => m[1]).filter((p) => p !== '*');
  assert.deepEqual(new Set([...manifest.routes, ...manifest.redirects.map((r) => r.source)]), new Set(paths));
  assert.ok(manifest.routes.includes('/recherche'));
  assert.ok(!manifest.routes.includes('/comparatifs'));
});

test('All 349 sitemap URLs remain allowed as real pages', () => {
  const urls = [...readFileSync('public/sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(urls.length, 349);
  for (const url of urls) assert.ok(manifest.routes.includes(new URL(url).pathname), url);
});

test('Vercel legacy insurance redirects are permanent and absolute on production hosts only', () => {
  for (const source of ['/meilleure-assurance-voyage', '/meilleure-assurance-voyage/']) {
    const rule = config.redirects.find((r) => r.source === source);
    assert.equal(rule.destination, canonical);
    assert.equal(rule.permanent, true);
    const host = new RegExp(`^(?:${rule.has[0].value})$`);
    assert.ok(host.test('cap-sur-le-monde.com'));
    assert.ok(host.test('www.cap-sur-le-monde.com'));
    assert.ok(!host.test('id-preview--example.lovable.app'));
    assert.ok(!host.test('third-party.example'));
  }
});

test('Host normalization never matches the canonical host, previews or unrelated domains', () => {
  const rule = config.redirects.find((r) => r.source === '/:path*');
  assert.equal(rule.permanent, true);
  assert.equal(rule.destination, 'https://www.cap-sur-le-monde.com/:path*');
  const host = new RegExp(`^(?:${rule.has[0].value})$`);
  assert.ok(host.test('cap-sur-le-monde.com'));
  for (const value of ['www.cap-sur-le-monde.com', 'preview.vercel.app', 'example.lovable.app', 'other.example']) assert.ok(!host.test(value));
});

test('Vercel allowlist excludes unknown URLs and assets, retaining the application legacy fallback', () => {
  assert.deepEqual(config.rewrites, vercelRewrites(manifest.routes, manifest.redirects));
  const sources = new Set(config.rewrites.map((r) => r.source));
  for (const value of ['/unknown', '/comparatifs', '/assets/vendor.js', '/missing.pdf']) assert.ok(!sources.has(value));
  assert.ok(sources.has('/meilleure-assurance-voyage'));
  assert.equal(config.redirects.find((r) => r.source === '/index.htm').destination, '/');
});

test('Apache allowlist covers real routes, rejects unknown URLs and does not consume files', () => {
  const rules = apacheRules(manifest.routes);
  const patterns = [...rules.matchAll(/RewriteRule (\S+) \/index\.html/g)].map((m) => new RegExp(m[1], 'i'));
  for (const route of manifest.routes.filter((r) => r !== '/')) assert.ok(patterns.some((p) => p.test(route.slice(1))), route);
  for (const route of ['unknown', 'comparatifs', 'assets/example.js', 'missing.pdf']) assert.ok(!patterns.some((p) => p.test(route)));
  assert.equal((rules.match(/RewriteCond %{REQUEST_FILENAME} !-f/g) || []).length, patterns.length + 1);
  assert.ok(rules.includes('[END,NC]'));
  assert.ok(rules.includes('[R=404,L]'));
});

test('Apache index redirects require an external request and preserve query strings', () => {
  assert.match(htaccess, /RewriteCond %{THE_REQUEST}[^\n]*index\\\.html[^\n]*\nRewriteRule \^index/);
  assert.match(htaccess, /ErrorDocument 404 \/404\.html/);
  assert.ok(!htaccess.includes('QSD'));
  assert.ok(!htaccess.includes('https://www.%{HTTP_HOST}'));
  assert.match(htaccess, /RewriteCond %{REQUEST_FILENAME} !-f\nRewriteCond %{REQUEST_FILENAME} !-d\nRewriteCond %{THE_REQUEST}/);
});

test('Legacy internal links are gone; replacement breadcrumb destinations exist', () => {
  for (const file of readdirSync('src', { recursive: true }).filter((name) => /\.(tsx?|jsx?)$/.test(name) && name !== 'App.tsx')) {
    const content = readFileSync(`src/${file}`, 'utf8');
    assert.doesNotMatch(content, /["']\/meilleure-assurance-voyage(?:["'?#])/ , file);
    assert.doesNotMatch(content, /["']\/comparatifs["']/ , file);
  }
  assert.ok(manifest.routes.includes('/preparer-voyage'));
  assert.ok(manifest.routes.includes('/equipement-voyage'));
  assert.deepEqual(manifest.redirects.find((r) => r.source === '/meilleure-assurance-voyage'), {
    source: '/meilleure-assurance-voyage', destination: '/comparatifs/meilleure-assurance-voyage',
  });
});