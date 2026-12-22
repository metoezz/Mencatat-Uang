// Kesetaraan Cloudflare D1 vs Google Sheet (Code.gs asli):
// 1) data sheet realistis diimpor ke D1 → jawaban getAppData harus sama untuk semua periode;
// 2) perubahan dilakukan HANYA lewat Worker, lalu disalin ke sheet (mirrorBatch) → sheet & D1 tetap sama;
// 3) setelah dialihkan, HP lama diarahkan ke server baru.
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';
import { D1 } from './d1shim.mjs';
const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const descs = () => Object.entries(gas.sheets.CATATAN_HARIAN.cells).filter(([k, c]) => k.endsWith(',7') && c.v).map(([, c]) => String(c.v));
const API = await import(path.join(__dirname, '..', 'worker', 'api.mjs'));
let ok = true; const check = (n, c) => { console.log((c ? 'PASS ' : 'FAIL ') + n); ok = ok && c; };

const gas = require('./realmock.js')();
const raw = o => gas.ctx.handleApiRequest_(JSON.stringify(o));
const tpl = { tipe: 'Pengeluaran', kantong: 'Dapur & Rumah', pos: 'Belanja dapur & makan harian', akunSumber: 'Cash Istri', dicatatOleh: 'Istri' };
let n = 0; const rid = p => p + '-' + String(n++).padStart(8, '0');
// Data tambahan: pemasukan, transfer manual (tipe & kantong bukan rumus), setoran tabungan, data pendukung
gas.call({ action: 'addTransaction', requestId: rid('s'), payload: { tanggal: '2026-12-01', tipe: 'Pemasukan', kantong: 'Pemasukan Rutin', pos: 'Gaji Tgl 1', deskripsi: 'Gaji', akunSumber: 'Rekening Utama Suami (Gaji)', nominal: 5000000, dicatatOleh: 'Suami' } });
gas.call({ action: 'addTransaction', requestId: rid('s'), payload: { tanggal: '2026-12-02', tipe: 'Transfer', kantong: 'Tabungan Awal', pos: 'Tabungan Dana Darurat', deskripsi: 'Setor', akunSumber: 'Rekening Utama Suami (Gaji)', akunTujuan: 'Rekening Tabungan Utama / Darurat', nominal: 500000, dicatatOleh: 'Suami' } });
gas.call({ action: 'addTransaction', requestId: rid('s'), payload: { tanggal: '2026-12-03', tipe: 'Transfer', kantong: 'Transfer Antar Akun', pos: 'Transfer Antar Akun', deskripsi: 'Tarik tunai', akunSumber: 'Rekening Utama Istri (Gaji)', akunTujuan: 'Cash Istri', nominal: 300000, dicatatOleh: 'Istri' } });
gas.call({ action: 'addTransaction', requestId: rid('s'), payload: { tanggal: '2026-11-20', tipe: 'Pengeluaran', kantong: 'Operasional & Jajan', pos: 'Jajan dan refreshing', deskripsi: 'nov', akunSumber: 'Cash Suami', nominal: 15000, dicatatOleh: 'Suami' } });
gas.call({ action: 'saveTarget', requestId: rid('s'), payload: { nama: 'Umroh', nominal: 80000000, rekening: 'Rekening Sinking Fund', tenggat: '2028-02' } });
gas.call({ action: 'saveTarget', requestId: rid('s'), payload: { nama: 'Dana Darurat', nominal: 30000000, rekening: 'Rekening Tabungan Utama / Darurat' } });
gas.call({ action: 'saveReminder', requestId: rid('s'), payload: { pos: 'Sewa kos', hari: 5 } });
gas.call({ action: 'saveJatah', requestId: rid('s'), payload: { pos: 'Belanja dapur & makan harian', suami: 600000, istri: 700000 } });
gas.call({ action: 'saveTalangan', requestId: rid('s'), payload: { id: 'talanganIbu1', tanggal: '2026-12-04', untuk: 'Ibu', keterangan: 'obat', nominal: 85000, dicatatOleh: 'Istri' } });
gas.call({ action: 'saveAset', requestId: rid('s'), payload: { id: 'emasAntam0001', jenis: 'emas', nama: 'Antam 10', rincian: 'Antam', jumlah: 10, kadar: 24, modal: 13500000, tanggal: '2025-03-01', tujuan: 'Umroh' } });
gas.call({ action: 'saveUtang', requestId: rid('s'), payload: { id: 'motor0000001', nama: 'Motor', total: 21600000, cicilan: 900000, hari: 10, mulai: '2025-06-10', dibayar: 16200000 } });
gas.call({ action: 'saveZakat', requestId: rid('s'), payload: { hargaEmas: 1500000, orang: { Istri: { hartaLain: 1000000, haulMulai: '2026-01-05' } } } });
gas.call({ action: 'saveBerulang', requestId: rid('s'), payload: { id: 'sppKakak0001', hari: 10, template: Object.assign({ deskripsi: 'SPP', nominal: 450000 }, tpl) } });
gas.call({ action: 'saveHarga', requestId: rid('s'), payload: { emas: { Antam: 2238000 }, kurs: { SAR: 4300 } } });

// Seperti sheet asli: kolom Periode Buku berisi TANGGAL (tampil "Des 2026"), dan satu periode diisi manual beda dari tanggalnya.
{ const C = gas.sheets.CATATAN_HARIAN; const descRow = d => +Object.keys(C.cells).find(k => k.endsWith(',7') && C.cells[k].v === d).split(',')[0];
  C.cells[descRow('es teh kos') + ',3'] = { v: new Date(2026, 11, 1), f: '' };
  C.cells[descRow('token listrik') + ',3'] = { v: new Date(2026, 11, 1), f: '' };
  C.cells[descRow('nov') + ',3'] = { v: 'Des 2026', f: '' }; }
// Rumus SALDO_REKENING (G masuk, H keluar, I akhir) dihitung ulang seperti Google Sheets.
function recalcSaldo() {
  const C = gas.sheets.CATATAN_HARIAN, R = gas.sheets.SALDO_REKENING;
  const rows = C.getRange(6, 1, 2995, 12).getValues();
  for (let r = 6; r <= 17; r++) {
    const nama = (R.cells[r + ',3'] || {}).v;
    if (!nama) continue;
    let m = 0, k = 0;
    rows.forEach(x => {
      const d = x[3], j = Number(x[9]) || 0;
      if (x[7] === nama && d === 'Pemasukan') m += j;
      if (x[8] === nama && d === 'Transfer') m += j;
      if (x[7] === nama && (d === 'Pengeluaran' || d === 'Transfer')) k += j;
    });
    R.cells[r + ',7'] = { v: m, f: '' }; R.cells[r + ',8'] = { v: k, f: '' }; R.cells[r + ',9'] = { v: (Number((R.cells[r + ',6'] || {}).v) || 0) + m - k, f: '' };
  }
}
const norm = app => {
  const a = JSON.parse(JSON.stringify(app));
  ['serverMs', 'serverTiming', 'me', 'backend', 'spreadsheetName', 'cadangan', 'periodes', 'impor', 'duplicateIgnored', 'rencana'].forEach(k => delete a[k]);
  // statusValidasi: di sheet asli dari rumus MAP kolom L (tidak dijalankan sheet tiruan); diuji terpisah di bawah.
  a.transactions = (a.transactions || []).map(t => { delete t.rowNum; delete t.no; delete t.statusValidasi; return t; }).sort((x, y) => (x.fp + x.tanggal).localeCompare(y.fp + y.tanggal));
  a.talangan = (a.talangan || []).slice().sort((x, y) => x.id.localeCompare(y.id));
  a.aset = (a.aset || []).slice().sort((x, y) => x.id.localeCompare(y.id));
  a.utang = (a.utang || []).slice().sort((x, y) => x.id.localeCompare(y.id));
  return a;
};
function diff(a, b, p = '') {
  if (JSON.stringify(a) === JSON.stringify(b)) return [];
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    return [...keys].flatMap(k => diff(a[k], b[k], p + '.' + k)).slice(0, 8);
  }
  return [p + ': sheet=' + JSON.stringify(a) + ' d1=' + JSON.stringify(b)];
}

const token = gas.ctx.pasangNotifikasi();
const db = new D1();
const env = { DB: db, APP_PIN: '1234', GAS_URL: 'https://gas.test/exec', PUSH_TOKEN: token };
globalThis.fetch = async (url, opt) => { if (url === env.GAS_URL) return new Response(JSON.stringify(raw(JSON.parse(opt.body)))); throw new Error('host tak terduga ' + url); };
const W = (o, waits) => API.handleApi(Object.assign({ pin: '1234', izinkanNonaktif: true }, o), env, { waitUntil: p => waits && waits.push(p) });

// 1) impor
const imp = await W({ action: 'imporDariSheet' });
console.log('   impor:', JSON.stringify(imp.impor));
check('periode berupa tanggal ikut terhitung di Des 2026 (dulu terlewat)', gas.call({ action: 'getAppData', selectedPeriode: 'Des 2026' }).transactions.filter(t => ['es teh kos', 'token listrik', 'nov'].includes(t.deskripsi)).every(t => t.periode === 'Des 2026'));
check('impor berhasil', imp.ok && imp.impor.transaksi === gas.call({ action: 'getAppData' }).transaksiInfo.total && imp.impor.rekening === 6);
recalcSaldo();
const pers = gas.call({ action: 'getAppData' }).periodes;
let allSame = true;
for (const p of pers) {
  const d = diff(norm(gas.call({ action: 'getAppData', selectedPeriode: p })), norm(await W({ action: 'getAppData', selectedPeriode: p })));
  if (d.length) { allSame = false; console.log('   beda', p, d.join(' | ')); }
}
check('setelah impor: semua ' + pers.length + ' periode sama persis (saldo, anggaran, transaksi, dashboard, data pendukung)', allSame);
const w0 = await W({ action: 'getAppData', selectedPeriode: 'Des 2026' });
console.log('   contoh saldo D1:', w0.accounts.map(a => a.nama.split(' ')[0] + ' ' + a.saldoAkhir).join(', '), '| sisa anggaran', w0.dashboard.kpi.sisaAlokasiGaji);

// 2) perubahan lewat Worker saja, lalu salin ke sheet
const waits = [];
const P = (o) => W(Object.assign({ requestId: rid('w') }, o), waits);
const firstRid = rid('w');
let r = await W({ requestId: firstRid, action: 'addTransaction', lean: true, payload: Object.assign({ tanggal: '2026-12-21', deskripsi: 'sayur', nominal: 25000 }, tpl) });
check('catat di D1: balasan ringkas', r.ok && r.lean);
let app = await W({ action: 'getAppData', selectedPeriode: 'Des 2026' });
const tSayur = app.transactions.find(t => t.deskripsi === 'sayur');
await P({ action: 'updateTransaction', lean: true, payload: Object.assign({ tanggal: '2026-12-21', deskripsi: 'sayur + tempe', nominal: 32000, rowNum: tSayur.rowNum, fp: tSayur.fp }, tpl) });
app = await W({ action: 'getAppData', selectedPeriode: 'Des 2026' });
const tEs = app.transactions.find(t => t.deskripsi === 'cimol, es jeruk');
await P({ action: 'deleteTransaction', lean: true, rowNum: tEs.rowNum, fp: tEs.fp, selectedPeriode: 'Des 2026' });
await P({ action: 'saveAccount', payload: { nama: 'GoPay Istri', kategori: 'E-Wallet', pemilik: 'Istri', saldoAwal: 50000 } });
await P({ action: 'saveBudgetItem', payload: { pos: 'Langganan', kantong: 'Tagihan Tetap', alokasi26: 0, alokasi1: 60000 } });
await P({ action: 'addTransaction', lean: true, payload: { tanggal: '2026-12-21', tipe: 'Pengeluaran', kantong: 'Tagihan Tetap', pos: 'Langganan', deskripsi: 'netflix', akunSumber: 'GoPay Istri', nominal: 54000, dicatatOleh: 'Istri' } });
await P({ action: 'deleteTarget', payload: { row: 2, nama: 'Umroh' } });
await P({ action: 'saveTarget', payload: { nama: 'Liburan', nominal: 8000000, rekening: 'Rekening Sinking Fund' } });
await P({ action: 'settleTalangan', payload: { id: 'talanganIbu1', tanggal: '2026-12-21' } });
await P({ action: 'bayarUtang', payload: { id: 'motor0000001', nominal: 900000 } });
await P({ action: 'saveReminder', payload: { pos: 'Langganan', hari: 21 } });
await P({ action: 'saveJatah', payload: { pos: 'Jajan dan refreshing', suami: 100000, istri: 150000 } });
await P({ action: 'tandaiBerulang', payload: { id: 'sppKakak0001', bulan: '2026-12' } });
await P({ action: 'setSheetActivePeriode', periode: 'Des 2026' });
const dup = await W({ action: 'addTransaction', lean: true, requestId: firstRid, payload: Object.assign({ tanggal: '2026-12-21', deskripsi: 'sayur', nominal: 25000 }, tpl) });
check('kirim ulang requestId sama tidak dobel di D1', dup.duplicateIgnored === true);
await Promise.all(waits);
const q = await db.prepare('SELECT COUNT(*) AS n FROM antrean').first();
check('antrean salinan ke sheet kosong (semua terkirim)', q.n === 0);
recalcSaldo();
let same2 = true;
for (const p of ['Des 2026', 'Nov 2026']) {
  const d = diff(norm(gas.call({ action: 'getAppData', selectedPeriode: p })), norm(await W({ action: 'getAppData', selectedPeriode: p })));
  if (d.length) { same2 = false; console.log('   beda setelah salin', p, d.join(' | ')); }
}
check('setelah perubahan lewat Cloudflare: sheet = D1 (saldo, anggaran, transaksi, target, talangan, utang, ...)', same2);
const logs = (() => { const sh = gas.sheets.LOG_AKTIVITAS; const out = []; for (let i = 2; i <= sh.getLastRow(); i++) out.push([2, 4, 5, 6].map(c => (sh.cells[i + ',' + c] || {}).v || '').join(' | ')); return out; })();
console.log('   log sheet:', logs.filter(l => /Cloudflare/.test(l)).slice(0, 3).join(' || '));
check('LOG_AKTIVITAS di sheet ikut terisi lengkap (termasuk isi lama)', logs.some(l => /Cloudflare.*updateTransaction.*sayur \+ tempe.*sayur · Rp25\.000/.test(l)) && logs.some(l => /Cloudflare.*deleteTransaction \| dihapus \| .*cimol, es jeruk/.test(l)));
const d1log = (await db.prepare("SELECT aksi, rincian, sebelumnya FROM log WHERE aksi = 'deleteTransaction'").all()).results[0];
check('log juga tersimpan di D1', d1log && /cimol, es jeruk/.test(d1log.sebelumnya));

// Salinan tertunda saat Apps Script gagal → dicoba lagi tanpa dobel
const realFetch = globalThis.fetch;
globalThis.fetch = async () => { throw new Error('Apps Script sedang sibuk'); };
await P({ action: 'addTransaction', lean: true, payload: Object.assign({ tanggal: '2026-12-22', deskripsi: 'tertunda', nominal: 7000 }, tpl) });
await Promise.all(waits);
check('saat sheet tidak bisa dihubungi: tersimpan di D1, antrean menunggu', (await db.prepare('SELECT COUNT(*) AS n FROM antrean').first()).n === 1);
globalThis.fetch = realFetch;
await API.flushMirror(env); await API.flushMirror(env);
check('dicoba lagi: masuk ke sheet sekali saja', descs().filter(x => x === 'tertunda').length === 1 && (await db.prepare('SELECT COUNT(*) AS n FROM antrean').first()).n === 0);

// 3) alihkan: HP lama diarahkan
const sw = await W({ action: 'aktifkanCloudflare', apiUrl: 'https://mencatat-uang.rahmatisnaini55.workers.dev/api' });
const old = gas.call({ action: 'addTransaction', requestId: rid('o'), payload: Object.assign({ tanggal: '2026-12-22', deskripsi: 'hp lama', nominal: 1000 }, tpl) });
check('setelah dialihkan: permintaan HP lama ke Apps Script diarahkan ke Cloudflare (tidak tercatat di sheet)', sw.ok && old.pindah === true && /workers\.dev\/api$/.test(old.apiUrl) && !descs().includes('hp lama'));
check('salinan dari Cloudflare tetap diterima sheet setelah dialihkan', (await (async () => { await P({ action: 'addTransaction', lean: true, payload: Object.assign({ tanggal: '2026-12-22', deskripsi: 'sesudah pindah', nominal: 2000 }, tpl) }); await Promise.all(waits); return descs().includes('sesudah pindah'); })()));
check('impor ulang ditolak setelah dialihkan (melindungi data baru)', !(await W({ action: 'imporDariSheet' })).ok);
const back = await W({ action: 'kembaliKeSheet' });
check('bisa kembali ke Google Sheet', back.ok && gas.call({ action: 'getAppData' }).ok);
check('setelah kembali: HP yang masih di Cloudflare diarahkan balik ke Google Sheet', (await API.handleApi({ action: 'getAppData', pin: '1234' }, env, {})).kembali === true);
check('PIN salah ditolak Cloudflare', (await API.handleApi({ action: 'getAppData', pin: '0000' }, env, {})).unauthorized === true);
// statusValidasi = rumus MAP kolom L (LENGKAP / CEK DATA)
const L = await import(path.join(__dirname, '..', 'worker', 'logic.mjs'));
const sv = o => L.statusValidasi(Object.assign({ tanggal: '2026-12-01', tipe: 'Pengeluaran', kantong: 'Dapur & Rumah', pos: 'x', akunSumber: 'BCA', akunTujuan: '', nominal: 1000 }, o));
check('status validasi sama dengan rumus kolom L', sv({}) === 'LENGKAP' && sv({ akunSumber: '' }) === 'CEK DATA' && sv({ tipe: 'Transfer' }) === 'CEK DATA' && sv({ tipe: 'Transfer', akunTujuan: 'Cash' }) === 'LENGKAP'
  && sv({ tipe: 'Pemasukan', akunSumber: '', akunTujuan: 'BCA' }) === 'LENGKAP' && sv({ tipe: '' }) === 'CEK DATA' && sv({ nominal: 0 }) === 'CEK DATA' && sv({ tanggal: '' }) === '');
process.exit(ok ? 0 : 1);
