// Membuka aplikasi cepat: getAppData cukup 1 kali bolak-balik ke D1 (bukan 6), database baru tetap otomatis dibuat,
// PIN salah tetap dihitung & dikunci.
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { D1 } = await import('./d1shim.mjs');
const API = await import('../worker/api.mjs');
let ok = true; const check = (n, c) => { console.log((c ? 'PASS ' : 'FAIL ') + n); ok = ok && c; };

const gas = require('./realmock.js')();
const raw = o => gas.ctx.handleApiRequest_(JSON.stringify(o));
const db = new D1();
const env = { DB: db, APP_PIN: '1234', GAS_URL: 'https://gas.test/exec', PUSH_TOKEN: gas.ctx.pasangNotifikasi() };
globalThis.fetch = async (url, opt) => new Response(JSON.stringify(raw(JSON.parse(opt.body))));
let waits = []; const ctx = { waitUntil: x => waits.push(x) };
const settle = async () => { while (waits.length) { const w = waits; waits = []; await Promise.all(w); } };
const A = async o => { const r = await API.handleApi(Object.assign({ pin: '1234' }, o), env, ctx); await settle(); return r; };

// Database kosong: permintaan pertama tetap berhasil (tabel dibuat otomatis)
let r = await A({ action: 'statusCloudflare' });
check('database baru dibuat otomatis', r.ok && r.aktif === false);
await A({ action: 'imporDariSheet' });
await A({ action: 'aktifkanCloudflare', apiUrl: 'https://mencatat-uang.rahmatisnaini55.workers.dev/api' });

// Hitung bolak-balik ke D1 pada isolate yang sudah hangat
let trips = 0;
const S = Object.getPrototypeOf(db.prepare('SELECT 1'));
for (const m of ['all', 'first', 'run']) { const f = S[m]; S[m] = function (...a) { trips++; return f.apply(this, a); }; }
const B = db.batch; db.batch = function (st) { trips++; const save = trips; const out = B.call(this, st); return out.then(x => { trips = save; return x; }); };
trips = 0; r = await API.handleApi({ pin: '1234', action: 'getAppData' }, env, ctx);
console.log('   bolak-balik D1 saat buka aplikasi:', trips, '| transaksi:', r.transactions.length);
check('buka aplikasi = 1 kali bolak-balik', r.ok && trips === 1 && r.transactions.length > 0);
// tanpa ctx.waitUntil: salinan ke sheet (latar belakang, tidak ditunggu pengguna) tidak ikut dihitung
trips = 0; r = await API.handleApi({ pin: '1234', action: 'addTransaction', requestId: 'cepat-0001', lean: true, payload: { tanggal: '2026-12-22', tipe: 'Pengeluaran', kantong: 'Operasional & Jajan', pos: 'Jajan dan refreshing', deskripsi: 'uji cepat', akunSumber: 'Cash Istri', nominal: 7000, dicatatOleh: 'Istri' } }, env, {});
console.log('   bolak-balik D1 saat menyimpan transaksi:', trips, '| id baru:', r.txId);
check('simpan transaksi ≤ 3 kali bolak-balik', r.ok && trips <= 3 && r.txId > 0);
const hist = await API.handleApi({ pin: '1234', action: 'riwayatTransaksi', payload: { id: r.txId } }, env, ctx);
check('riwayat transaksi baru tetap tertaut (Dicatat)', hist.ok && hist.log.some(l => l.aksi === 'addTransaction') && hist.diimpor === false);
trips = 0; r = await API.handleApi({ pin: '1234', action: 'addTransaction', requestId: 'cepat-0001', lean: true, payload: { tanggal: '2026-12-22', tipe: 'Pengeluaran', kantong: 'Operasional & Jajan', pos: 'Jajan dan refreshing', deskripsi: 'uji cepat', akunSumber: 'Cash Istri', nominal: 7000, dicatatOleh: 'Istri' } }, env, ctx);
check('kiriman ulang dikenali dobel dalam 1 bolak-balik', r.duplicateIgnored === true && trips === 1 && (await API.handleApi({ pin: '1234', action: 'cariTransaksi', payload: { q: 'uji cepat' } }, env, ctx)).jumlah === 1);
trips = 0; r = await API.handleApi({ pin: '1234', action: 'authConfig' }, env, ctx);
check('authConfig tanpa D1', r.ok && trips === 0);

// PIN salah tetap dihitung, PIN benar mengatur ulang
for (let i = 0; i < 3; i++) r = await API.handleApi({ pin: '9999', action: 'getAppData' }, env, ctx);
check('PIN salah dihitung', r.unauthorized && /Sisa 7 percobaan/.test(r.message));
r = await API.handleApi({ pin: '1234', action: 'getAppData' }, env, ctx);
const f = await API.kvGet(db, 'pin_gagal', {});
check('PIN benar mengatur ulang hitungan', r.ok && f.n === 0);
for (let i = 0; i < 10; i++) r = await API.handleApi({ pin: '0000', action: 'getAppData' }, env, ctx);
r = await API.handleApi({ pin: '1234', action: 'getAppData' }, env, ctx);
check('setelah 10 kali salah, terkunci walau PIN benar', r.locked === true);
console.log(ok ? 'SEMUA LOLOS' : 'ADA YANG GAGAL');
process.exit(ok ? 0 : 1);
