// check-dist.mjs: guard before deploying. Fails (exit 1) with the reason if dist/
//  • holds anything but the 4 pages (no subfolders, no other files),
//  • references a local file via src=/href= other than a page link (*.html), an anchor (#…),
//    an external https:// URL or an inline data: URI,
//  • still contains an @inline marker,
//  • has a link to a page that does not exist in dist/.
//
//   node check-dist.mjs

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = join(dirname(fileURLToPath(import.meta.url)), 'dist');
const PAGES = ['index.html', 'balancer.html', 'polygon-editor.html', 'maze.html'];
const problems = [];

let entries = [];
try { entries = readdirSync(DIST); } catch { problems.push('dist/ does not exist. Run "node build.mjs" first.'); }

for (const e of entries) {
  if (statSync(join(DIST, e)).isDirectory()) problems.push(`subfolder not allowed: dist/${e}/`);
  else if (!PAGES.includes(e)) problems.push(`file not allowed: dist/${e}`);
}
for (const p of PAGES) if (entries.length && !entries.includes(p)) problems.push(`missing page: dist/${p}`);

for (const page of PAGES.filter((p) => entries.includes(p))) {
  const html = readFileSync(join(DIST, page), 'utf8');
  if (/<!--\s*@inline/.test(html)) problems.push(`${page}: unresolved <!-- @inline marker`);
  for (const [, attr, url] of html.matchAll(/\b(src|href)\s*=\s*["']([^"']*)["']/gi)) {
    if (url.startsWith('#') || /^https:\/\//i.test(url) || /^data:/i.test(url)) continue;
    const pageLink = url.match(/^([\w-]+\.html)(#.*)?$/);
    if (attr.toLowerCase() === 'href' && pageLink) {
      if (!PAGES.includes(pageLink[1])) problems.push(`${page}: link to a page that is not in dist/: ${url}`);
      continue;
    }
    problems.push(`${page}: local or non-https reference: ${attr}="${url}"`);
  }
}

if (problems.length) {
  console.error('\x1b[31m✖ dist/ check failed:\x1b[0m\n  - ' + problems.join('\n  - '));
  process.exit(1);
}
console.log(`\x1b[32m✔ dist/ OK:\x1b[0m exactly ${PAGES.length} pages, no local assets, no markers, all page links resolve`);
