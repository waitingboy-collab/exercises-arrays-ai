// build.mjs: zero-dependency build for the Arrays Lab mini-site.
//
//   node build.mjs
//
// Every src/*.html page is copied to dist/ with each marker
//   <!-- @inline fx/file.css -->   -> <style>…</style>
//   <!-- @inline fx/file.js -->    -> <script>…</script>
//   <!-- @inline fx/partial.html --> -> the partial's markup (markers inside it are inlined too)
// replaced by the file's contents. The build fails loudly if a marker points to a
// missing file, if any marker is left over, or if any local src=/href= to a .js/.css
// file survives (external CDNs such as Google Fonts and unpkg are allowed).

import { readFileSync, writeFileSync, readdirSync, rmSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname, extname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const SRC = join(ROOT, 'src');
const DIST = join(ROOT, 'dist');
const MARKER = /<!--\s*@inline\s+(\S+?)\s*-->/g;
const MAX_DEPTH = 5;

function fail(msg) {
  console.error('\n\x1b[31m✖ build failed:\x1b[0m ' + msg + '\n');
  process.exit(1);
}

function inline(html, fromFile, depth = 0) {
  if (depth > MAX_DEPTH) fail(`@inline nesting deeper than ${MAX_DEPTH} in ${fromFile}`);
  // A replacer *function* is used on purpose: a replacement string would treat "$&", "$1"… in the JS as patterns.
  return html.replace(MARKER, (_, rel) => {
    const file = join(SRC, rel);
    if (!existsSync(file)) fail(`${relative(ROOT, fromFile)}: marker points to missing file "${rel}"`);
    let body = readFileSync(file, 'utf8');
    if (body.charCodeAt(0) === 0xfeff) body = body.slice(1); // strip a UTF-8 BOM
    switch (extname(file)) {
      case '.css':
        if (/<\/style/i.test(body)) fail(`${rel} contains "</style"`);
        return `<style data-inlined="${rel}">\n${body}\n</style>`;
      case '.js':
        // "</script" inside a string would end the inline block early.
        return `<script data-inlined="${rel}">\n${body.replace(/<\/script/gi, '<\\/script')}\n</script>`;
      case '.html':
        return inline(body, file, depth + 1);
      default:
        fail(`${rel}: unsupported @inline type "${extname(file)}"`);
    }
  });
}

function check(html, page) {
  const leftover = html.match(/@inline\b[^\n]*/);
  if (leftover) fail(`${page}: unresolved marker "${leftover[0].trim()}"`);
  const ref = /\b(?:src|href)\s*=\s*["']([^"']+)["']/gi;
  for (const [, url] of html.matchAll(ref)) {
    const isExternal = /^(?:https?:)?\/\//i.test(url) || /^(?:data|mailto|tel):/i.test(url);
    if (!isExternal && /\.(?:js|css)(?:[?#].*)?$/i.test(url)) fail(`${page}: local reference left in output: ${url}`);
  }
}

const pages = readdirSync(SRC).filter((f) => f.endsWith('.html'));
if (!pages.length) fail('no pages in src/');

// Build and check every page in memory first, so a failure never leaves a half-written dist/.
const built = pages.map((page) => {
  const srcFile = join(SRC, page);
  const out = inline(readFileSync(srcFile, 'utf8'), srcFile);
  check(out, page);
  return [page, out];
});

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST);
for (const [page, out] of built) {
  writeFileSync(join(DIST, page), out);
  console.log(`  ✓ dist/${page}  ${(Buffer.byteLength(out) / 1024).toFixed(1)} KB`);
}
console.log(`\n\x1b[32m✔ built ${pages.length} pages\x1b[0m`);
