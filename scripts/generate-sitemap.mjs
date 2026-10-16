// Génère public/sitemap.xml à partir des routes réellement déclarées dans src/App.tsx.
// Exécuté automatiquement avant chaque build (voir package.json).
// lastmod = date du dernier commit git du fichier de la page (omis si indisponible).
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { execSync } from "node:child_process";
import path from "node:path";

const SITE = "https://www.cap-sur-le-monde.com";
const root = process.cwd();
const app = readFileSync(path.join(root, "src/App.tsx"), "utf8");

// Pages techniques / privées / sans valeur SEO
const EXCLUDE = new Set(["/recherche", "/tests", "/article-template-example"]);

// Composant -> fichier source
const imports = {};
for (const m of app.matchAll(/(?:import\s+(\w+)\s+from\s+["'](\.\/[^"']+)["'])|(?:const\s+(\w+)\s*=\s*lazy\(\(\)\s*=>\s*import\(["'](\.\/[^"']+)["']\)\))/g)) {
  imports[m[1] || m[3]] = m[2] || m[4];
}

const resolveFile = (rel) => {
  for (const ext of [".tsx", ".ts", "/index.tsx"]) {
    const f = path.join(root, "src", rel.replace(/^\.\//, "") + ext);
    if (existsSync(f)) return f;
  }
  return null;
};

const gitDate = (file) => {
  if (!file) return null;
  try {
    const d = execSync(`git log -1 --format=%cs -- "${file}"`, { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : null;
  } catch { return null; }
};

const seen = new Set();
const entries = [];
for (const m of app.matchAll(/<Route\s+path="([^"]+)"\s+element=\{<(\w+)/g)) {
  const [, p, comp] = m;
  if (comp === "Navigate" || p === "*" || p.includes(":") || p.includes("?") || EXCLUDE.has(p)) continue;
  const loc = p === "/" ? "/" : p.replace(/\/+$/, "");
  if (seen.has(loc)) continue;
  seen.add(loc);
  const depth = loc === "/" ? 0 : loc.split("/").length - 1;
  const priority = loc === "/" ? "1.0" : loc.startsWith("/comparatifs/") ? "0.9" : depth === 1 ? "0.8" : "0.7";
  entries.push({ loc, lastmod: gitDate(imports[comp] && resolveFile(imports[comp])), priority });
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map((e) => `  <url><loc>${SITE}${e.loc}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ""}<priority>${e.priority}</priority></url>`).join("\n")}
</urlset>
`;
writeFileSync(path.join(root, "public/sitemap.xml"), xml);
console.log(`sitemap.xml : ${entries.length} URLs`);
