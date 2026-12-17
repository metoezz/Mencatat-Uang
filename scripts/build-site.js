// Menyalin HANYA file tampilan ke dist/ untuk Cloudflare (Workers static assets).
// GitHub Pages tidak memakai file ini (ia menyajikan repo apa adanya).
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const out = path.join(root, 'dist');
const PUBLIC = ['index.html', 'css', 'js', 'icons', 'sw.js', 'manifest.webmanifest', '_headers'];
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
for (const item of PUBLIC) {
  fs.cpSync(path.join(root, item), path.join(out, item), { recursive: true });
}
const count = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .reduce((n, e) => n + (e.isDirectory() ? count(path.join(dir, e.name)) : 1), 0);
console.log(`dist/ siap: ${count(out)} file (${PUBLIC.join(', ')})`);
