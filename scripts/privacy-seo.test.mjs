import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
const file = p => read(p,'utf8');
test('No analytics or advertising script in initial HTML',()=>{
 assert.doesNotMatch(file('index.html'), /googletagmanager|adsbygoogle|googlesyndication/);
 assert.doesNotMatch(file('src/main.tsx'), /<Analytics/);
});
test('Analytics gated by explicit consent',()=>{
 assert.match(file('src/components/CookieConsent.tsx'), /consent === 'accepted' && <Analytics/);
 assert.match(file('src/lib/consent.ts'), /readConsent\(\) !== 'accepted'/);
});
test('FAQ schema has one owner and search results are noindex',()=>{
 assert.doesNotMatch(file('src/components/SEO.tsx'), /FAQPage/);
 assert.match(file('src/components/FAQSection.tsx'), /FAQPage/);
 assert.match(file('src/pages/Recherche.tsx'), /noindex/);
});
test('All baseline sitemap URLs survive exactly',()=>{
 const actual = [...file('public/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]).sort();
 assert.deepEqual(actual, JSON.parse(file('scripts/sitemap-baseline.json')));
});
test('Branch deployment is disabled',()=>{
 assert.equal(JSON.parse(file('vercel.json')).git.deploymentEnabled['seo-reparation-2026'],false);
});
