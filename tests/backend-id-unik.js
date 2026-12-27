// Setiap id di index.html harus unik: dua elemen ber-id sama membuat formulir saling menimpa
// (pernah terjadi: form "Tambah saldo" vs form "Diganti" talangan).
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const ids = {}; (html.match(/\sid="([^"]+)"/g) || []).forEach(m => { const id = m.slice(5, -1); ids[id] = (ids[id] || 0) + 1; });
const dup = Object.keys(ids).filter(k => ids[k] > 1);
console.log((dup.length ? 'FAIL' : 'PASS') + ' id unik di index.html (' + Object.keys(ids).length + ' id)' + (dup.length ? ': ' + dup.join(', ') : ''));
process.exit(dup.length ? 1 : 0);
