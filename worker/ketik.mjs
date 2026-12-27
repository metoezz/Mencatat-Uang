// Membaca kalimat bebas ("cilok es teh 8rb cash istri") menjadi transaksi — sama dengan "Ketik cepat" di aplikasi
// (js/app.js: parseSmart, parseAmount, guessAccount, guessPos, numWordsToDigits), dipakai bot Telegram.
export const POS_HINTS = [
  [/\b(bensin|pertalite|pertamax|parkir|ojek|ojol|grab|gojek|tol|bus|kereta|krl|angkot)\b/, 'transport'],
  [/\b(sarapan|makan|maksi|lauk|sayur|beras|galon|telur|minyak|bumbu|nasi|mie|ayam|ikan|dapur|belanja)\b/, 'dapur'],
  [/\b(jajan|es|kopi|teh|cilok|cimol|syilok|seblak|boba|snack|camilan|gorengan|martabak|yogurt)\b/, 'jajan'],
  [/\b(skincare|sabun|sampo|shampo|pembalut|odol|deterjen|tisu|sabun|pel|sapu)\b/, 'bulanan'],
  [/\b(listrik|token|kuota|internet|pulsa|wifi|pdam|air)\b/, 'listrik'],
  [/\b(infaq|infak|sedekah|zakat)\b/, 'infaq'],
  [/\b(ortu|ibu|ibuk|bapak|mamah|papah)\b/, 'ortu'],
  [/\b(servis|service|oli|ban|bengkel)\b/, 'servis'],
  [/\b(jagong|kondangan|nikahan|takziah|kado|amplop)\b/, 'sosial'],
  [/\b(kos|kost|sewa|kontrakan)\b/, 'sewa']
];
const GENERIC_ACC_WORDS = ['rekening', 'utama', 'gaji', 'cash', 'tunai', 'tabungan', 'dompet', 'suami', 'istri', 'bersama', 'darurat', 'sinking', 'fund', 'dan'];
export function wordsOf(str) { return String(str || '').toLowerCase().replace(/[^a-z0-9à-ÿ\s]/g, ' ').split(/\s+/).filter(w => w.length >= 3); }

export function parseAmount(text) {
  const re = /(\d+(?:[.,]\d+)*)\s*(rb|ribu|k|jt|juta)?(?![a-z])/gi;
  let m, best = null;
  while ((m = re.exec(text))) {
    const numStr = m[1], suffix = (m[2] || '').toLowerCase();
    let value;
    if (suffix) {
      const lastSep = Math.max(numStr.lastIndexOf('.'), numStr.lastIndexOf(','));
      const frac = lastSep !== -1 && numStr.length - lastSep - 1 !== 3;
      value = frac ? parseFloat(numStr.replace(/[.,](?=.*[.,])/g, '').replace(',', '.')) : parseFloat(numStr.replace(/[.,]/g, ''));
      value *= (suffix === 'jt' || suffix === 'juta') ? 1e6 : 1e3;
    } else {
      value = parseInt(numStr.replace(/[.,]/g, ''), 10);
      if (value < 1000) value *= 1000;
    }
    const cand = { value: Math.round(value), span: m[0], hasSuffix: Boolean(suffix) };
    if (!best || (cand.hasSuffix && !best.hasSuffix) || (cand.hasSuffix === best.hasSuffix && cand.value > best.value)) best = cand;
  }
  return best;
}
export function numWordsToDigits(str) {
  const U = { nol: 0, satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10, sebelas: 11, seratus: 100, seribu: 1000, setengah: 0.5 };
  const M = { belas: 'belas', puluh: 10, ratus: 100, ribu: 1000, juta: 1e6 };
  const out = []; let total = 0, cur = 0, active = false;
  const flush = () => { if (active) out.push(String(Math.round(total + cur))); total = 0; cur = 0; active = false; };
  str.split(/(\s+)/).forEach(tok => {
    const w = tok.trim();
    if (!w) { if (!active) out.push(tok); return; }
    if (w in U) { const v = U[w]; if (v >= 1000) { total += (cur || 1) * v; cur = 0; } else if (v === 100) cur = (cur || 1) * 100; else cur += v; active = true; return; }
    if (active && w in M) { if (w === 'belas') cur += 10; else if (M[w] >= 1000) { total += (cur || 1) * M[w]; cur = 0; } else cur = (cur || 1) * M[w]; return; }
    flush(); out.push(' ' + tok + ' ');
  });
  flush();
  return out.join(' ').replace(/\s+/g, ' ');
}
const isTab = a => a && /tabungan/i.test(a.kategori) && !/sinking/i.test(a.nama);
function guessAccount(text, oleh, accounts) {
  const wantCash = /\b(cash|tunai|kas)\b/.test(text);
  const wantBank = /\b(rek|rekening|bank|tf|transfer|qris|mbanking|m-banking|debit)\b/.test(text);
  const ownerWord = (text.match(/\b(cash|tunai|rek|rekening|bank)\s+(suami|istri)\b/) || [])[2];
  const owner = ownerWord ? ownerWord[0].toUpperCase() + ownerWord.slice(1) : oleh;
  let best = null, bestScore = 0;
  accounts.forEach(a => {
    let sc = 0;
    wordsOf(a.nama).filter(w => GENERIC_ACC_WORDS.indexOf(w) === -1).forEach(w => { if (text.indexOf(w) !== -1) sc += 3; });
    if (wantCash && /tunai/i.test(a.kategori)) sc += 2;
    if (wantBank && /bank|operasional/i.test(a.kategori)) sc += 2;
    if ((wantCash || wantBank) && a.pemilik === owner) sc += 1;
    if (sc > bestScore) { bestScore = sc; best = a; }
  });
  return bestScore >= 2 ? best : null;
}
function guessPos(words, posOptions, transactions) {
  const names = posOptions.filter(o => o.tipe !== 'Pemasukan').map(o => o.pos);
  const idx = {};
  transactions.forEach(t => {
    if (!t.pos || t.tipe === 'Pemasukan') return;
    new Set(wordsOf(t.deskripsi)).forEach(w => { idx[w] = idx[w] || {}; idx[w][t.pos] = (idx[w][t.pos] || 0) + 1; });
  });
  const score = {};
  words.forEach(w => {
    const hits = idx[w]; if (!hits) return;
    const total = Object.values(hits).reduce((a, b) => a + b, 0);
    Object.entries(hits).forEach(([pos, n]) => { if (names.indexOf(pos) !== -1) score[pos] = (score[pos] || 0) + n / total; });
  });
  const text = ' ' + words.join(' ') + ' ';
  POS_HINTS.forEach(([re, key]) => { if (!re.test(text)) return; const pos = names.find(n => n.toLowerCase().indexOf(key) !== -1); if (pos) score[pos] = (score[pos] || 0) + 0.8; });
  const best = Object.entries(score).sort((a, b) => b[1] - a[1])[0];
  return best ? best[0] : null;
}
const addDays = (iso, n) => { const d = new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10) + n)); return d.toISOString().slice(0, 10); };

// data: { transactions, posOptions, accounts }, oleh: 'Suami'|'Istri', today: 'YYYY-MM-DD'
export function parseKetik(raw, data, oleh, today) {
  const text = ' ' + numWordsToDigits(String(raw || '').toLowerCase()) + ' ';
  if (!text.trim()) return null;
  const accounts = data.accounts || [], txs = data.transactions || [];
  const out = { oleh };
  let rest = text;
  const amt = parseAmount(text);
  if (amt) { out.nominal = amt.value; rest = rest.replace(amt.span.toLowerCase(), ' '); }
  const acc = guessAccount(text, oleh, accounts);
  if (acc) {
    out.akun = acc.nama;
    rest = rest.replace(/\b(pakai|pake|dari|via|lewat)?\s*(cash|tunai|kas|rek|rekening|bank|tf|transfer|qris|mbanking|m-banking|debit)(\s+(suami|istri))?\b/g, ' ');
    wordsOf(acc.nama).filter(w => GENERIC_ACC_WORDS.indexOf(w) === -1).forEach(w => { rest = rest.replace(new RegExp('\\b' + w + '\\b', 'g'), ' '); });
  }
  out.tanggal = /\bkemarin\b/.test(text) ? addDays(today, -1) : today;
  rest = rest.replace(/\b(kemarin|tadi|hari ini|barusan|rp\.?)\b/g, ' ');
  out.deskripsi = rest.replace(/\s+/g, ' ').trim();
  out.pos = guessPos(wordsOf(out.deskripsi), data.posOptions || [], txs);
  if (!out.akun) out.akun = akunBiasa(data, oleh, out.pos), out.akunGuess = true;
  return out;
}
// Rekening yang biasa dipakai orang ini (untuk pos ini bila ada); tidak pernah rekening tabungan/dana darurat.
export function akunBiasa(data, oleh, pos) {
  const accounts = data.accounts || [];
  const ok = n => accounts.some(a => a.nama === n && !isTab(a));
  const hist = (data.transactions || []).filter(t => t.akunSumber && t.dicatatOleh === oleh && t.tipe !== 'Pemasukan' && ok(t.akunSumber))
    .sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''));
  const usual = (pos && hist.find(t => t.pos === pos)) || hist[0];
  if (usual) return usual.akunSumber;
  const mine = accounts.filter(a => !isTab(a) && !/tabungan|investasi/i.test(a.kategori));
  return ((mine.find(a => a.pemilik === oleh)) || mine.sort((a, b) => (b.saldoAkhir || 0) - (a.saldoAkhir || 0))[0] || {}).nama || '';
}
