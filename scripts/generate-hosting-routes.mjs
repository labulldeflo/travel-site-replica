// Generate hosting allowlists from the actual router, independently of the sitemap.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export function readRoutes(app) {
  const routes = [];
  const redirects = [];
  for (const match of app.matchAll(/<Route\s+path="([^"]+)"\s+element=\{<([\w.]+)([^}]*?)\/>\}/g)) {
    const [, pathname, component, props] = match;
    if (pathname === '*') continue;
    if (!pathname.startsWith('/') || /[:*?]/.test(pathname)) {
      throw new Error(`Update hosting generation for non-static route: ${pathname}`);
    }
    if (component === 'Navigate') {
      const destination = props.match(/to="([^"]+)"/);
      if (!destination) throw new Error(`Missing redirect target: ${pathname}`);
      redirects.push({ source: pathname, destination: destination[1] });
    } else {
      routes.push(pathname);
    }
  }
  if (!routes.includes('/')) throw new Error('Router parsing failed: missing home page');
  return { routes: [...new Set(routes)].sort(), redirects };
}

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export function apacheRules(routes) {
  const paths = routes.filter((route) => route !== '/').map((route) => escapeRegex(route.slice(1)));
  const lines = ['# Generated from src/App.tsx. Do not edit this block by hand.'];
  for (let i = 0; i < paths.length; i += 25) {
    lines.push('RewriteCond %{REQUEST_FILENAME} !-f', 'RewriteCond %{REQUEST_FILENAME} !-d',
      `RewriteRule ^(?:${paths.slice(i, i + 25).join('|')})/?$ /index.html [END,NC]`);
  }
  lines.push('# Preserve real files and directories; reject unmatched paths with HTTP 404.',
    'RewriteCond %{REQUEST_FILENAME} !-f', 'RewriteCond %{REQUEST_FILENAME} !-d',
    'RewriteRule ^ - [R=404,L]');
  return lines.join('\n');
}

export function vercelRewrites(routes, redirects) {
  // Exact paths only: no catch-all to index.html, so Vercel can return a real 404.
  return [...new Set([...routes, ...redirects.map((entry) => entry.source)])]
    .sort().map((source) => ({ source, destination: '/index.html' }));
}

export function generate(root = process.cwd()) {
  const manifest = readRoutes(readFileSync(path.join(root, 'src/App.tsx'), 'utf8'));
  writeFileSync(path.join(root, 'scripts/routes-manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  const apachePath = path.join(root, 'public/.htaccess');
  const apache = readFileSync(apachePath, 'utf8');
  const block = /# BEGIN GENERATED PUBLIC ROUTES\n[\s\S]*?# END GENERATED PUBLIC ROUTES/;
  if (!block.test(apache)) throw new Error('Missing Apache generation markers');
  writeFileSync(apachePath, apache.replace(block,
    `# BEGIN GENERATED PUBLIC ROUTES\n${apacheRules(manifest.routes)}\n# END GENERATED PUBLIC ROUTES`));
  const vercelPath = path.join(root, 'vercel.json');
  const vercel = JSON.parse(readFileSync(vercelPath, 'utf8'));
  vercel.rewrites = vercelRewrites(manifest.routes, manifest.redirects);
  writeFileSync(vercelPath, JSON.stringify(vercel, null, 2) + '\n');
  console.log(`Hosting routes: ${manifest.routes.length} pages, ${manifest.redirects.length} application redirects`);
  return manifest;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) generate();