// Rencana anggaran per periode: susun → setuju berdua → berlaku 26 (diterapkan ke ANGGARAN & sheet) →
// terkunci, geser beralasan → evaluasi & sisa dibawa. Sejarah bulan lalu tidak berubah.
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { D1 } = await import('./d1shim.mjs');
const API = await import('../worker/api.mjs');
const L = await import('../worker/logic.mjs');
let ok = true; const check = (n, c) => { console.log((c ? 'PASS ' : 'FAIL ') + n); ok = ok && c; };
const gas = require('./realmock.js')();
const raw = o => gas.ctx.handleApiRequest_(JSON.stringify(o));
const env = { DB: new D1(), APP_PIN: '1234', GAS_URL: 'https://gas.test/exec', PUSH_TOKEN: gas.ctx.pasangNotifikasi() };
globalThis.fetch = async (url, opt) => new Response(JSON.stringify(raw(JSON.parse(opt.body))));
let waits = []; const ctx = { waitUntil: x => waits.push(x) };
const settle = async () => { while (waits.length) { const w = waits; waits = []; await Promise.all(w); } };
let rid = 0;
const A = async o => { const r = await API.handleApi(Object.assign({ pin: '1234', requestId: 'rc-' + String(++rid).padStart(6, '0') }, o), env, ctx); await settle(); return r; };
const setTgl = iso => { L.jam.now = () => Date.parse(iso + 'T03:00:00Z'); };

setTgl('2026-12-21');
await A({ action: 'imporDariSheet' });
await A({ action: 'aktifkanCloudflare', apiUrl: 'https://mencatat-uang.rahmatisnaini55.workers.dev/api' });
let d = await A({ action: 'getAppData', selectedPeriode: 'Des 2026' });
const desAwal = d.dashboard.posSummary.find(x => x.pos === 'Jajan dan refreshing');
console.log('   Des: anggaran Jajan', desAwal.anggaran, '| info rencana:', d.rencana.kini, '→', d.rencana.berikut);
const pos = d.budgetItems.map(b => ({ pos: b.pos, kantong: b.kantong, a26: b.alokasi26, a1: b.alokasi1 }));
const jan = pos.map(x => x.pos === 'Jajan dan refreshing' ? Object.assign({}, x, { a26: 100000, a1: 100000 }) : x);
jan.push({ pos: 'Les anak', kantong: 'Keluarga & Sosial', a26: 0, a1: 400000 });

// Susun & setujui
let r = await A({ action: 'simpanRencana', payload: { periode: 'Jan 2027', pos: jan, oleh: 'Istri' } });
check('rencana Jan tersimpan sebagai draf', r.ok && r.rencana.data['Jan 2027'].status === 'draf');
r = await A({ action: 'setujuiRencana', payload: { periode: 'Jan 2027', peran: 'Istri' } });
check('satu orang setuju: masih draf', r.ok && r.rencana.data['Jan 2027'].status === 'draf' && r.rencana.data['Jan 2027'].setuju.Istri);
r = await A({ action: 'setujuiRencana', payload: { periode: 'Jan 2027', peran: 'Suami' } });
check('berdua setuju: disepakati, Des dibekukan', r.ok && r.rencana.data['Jan 2027'].status === 'disepakati' && r.rencana.data['Des 2026'].status === 'arsip');
check('belum berlaku sebelum 26: ANGGARAN sheet tetap', gas.sheets.ANGGARAN_GAJIAN.cells['12,4'].v === 175000);
r = await A({ action: 'saveBudgetItem', payload: { rowNum: 12, pos: 'Jajan dan refreshing', kantong: 'Operasional & Jajan', alokasi26: 999000, alokasi1: 0 } });
check('anggaran Des terkunci untuk diubah langsung', !r.ok && /terkunci/.test(r.message));

// 26 Des: berlaku → diterapkan ke ANGGARAN & sheet
setTgl('2026-12-26');
const W = await import('../worker/index.mjs');
await W.default.scheduled({ cron: '*/20 * * * *' }, env, ctx); await settle();
const S = gas.sheets.ANGGARAN_GAJIAN.cells;
const rowOf = p => +Object.keys(S).find(k => k.endsWith(',2') && S[k].v === p).split(',')[0];
check('diterapkan ke sheet: Jajan 100rb+100rb, Les anak baru', S[rowOf('Jajan dan refreshing') + ',4'].v === 100000 && S[rowOf('Les anak') + ',5'].v === 400000);
d = await A({ action: 'getAppData', selectedPeriode: 'Des 2026' });
check('sejarah Des tidak berubah', d.dashboard.posSummary.find(x => x.pos === 'Jajan dan refreshing').anggaran === desAwal.anggaran);
d = await A({ action: 'getAppData', selectedPeriode: 'Jan 2027' });
check('Jan memakai rencana', d.dashboard.posSummary.find(x => x.pos === 'Jajan dan refreshing').anggaran === 200000 && d.posOptions.some(o => o.pos === 'Les anak'));
r = await A({ action: 'simpanRencana', payload: { periode: 'Jan 2027', pos: jan } });
check('rencana berjalan terkunci', !r.ok && /Geser anggaran/.test(r.message));

// Geser
r = await A({ action: 'geserAnggaran', payload: { periode: 'Jan 2027', dari: 'Belanja bulanan (rumah, skincare)', ke: 'Transportasi dan bensin', nominal: 100000, alasan: '', oleh: 'Suami' } });
check('geser wajib beralasan', !r.ok && /alasan/.test(r.message));
r = await A({ action: 'geserAnggaran', payload: { periode: 'Jan 2027', dari: 'Belanja bulanan (rumah, skincare)', ke: 'Transportasi dan bensin', nominal: 100000, alasan: 'BBM naik', oleh: 'Suami' } });
const ps = n => r.dashboard.posSummary.find(x => x.pos === n);
check('geser: total tetap, pos berpindah', r.ok && ps('Belanja bulanan (rumah, skincare)').anggaran === 450000 && ps('Transportasi dan bensin').anggaran === 345000);
check('geser tersalin ke sheet', S[rowOf('Transportasi dan bensin') + ',5'].v === 220000);
r = await A({ action: 'geserAnggaran', payload: { periode: 'Jan 2027', dari: 'Lain-lain', ke: 'Sosial', nominal: 999999, alasan: 'coba', oleh: 'Suami' } });
check('tidak bisa geser melebihi anggaran', !r.ok && /hanya/.test(r.message));

// Tutup Des (sudah lewat) → sisa Belanja bulanan (rumah, skincare) dibawa ke Jan
d = await A({ action: 'getAppData', selectedPeriode: 'Des 2026' });
const sisaMakan = d.dashboard.posSummary.find(x => x.pos === 'Belanja bulanan (rumah, skincare)').sisa;
r = await A({ action: 'tutupPeriode', payload: { periode: 'Des 2026', oleh: 'Istri', pilihan: [{ pos: 'Belanja bulanan (rumah, skincare)', tujuan: 'bawa' }] } });
console.log('   evaluasi Des:', JSON.stringify(r.evaluasi), '| sisa Belanja bulanan (rumah, skincare)', sisaMakan);
check('Des ditutup, sisa dibawa', r.ok && r.rencana.data['Des 2026'].status === 'ditutup' && r.evaluasi.bawa === sisaMakan);
d = await A({ action: 'getAppData', selectedPeriode: 'Jan 2027' });
check('sisa dibawa menambah anggaran Jan', d.dashboard.posSummary.find(x => x.pos === 'Belanja bulanan (rumah, skincare)').anggaran === 450000 + sisaMakan);
r = await A({ action: 'tutupPeriode', payload: { periode: 'Jan 2027', oleh: 'Istri', pilihan: [] } });
check('periode berjalan belum bisa ditutup', !r.ok && /belum selesai/.test(r.message));

// Riwayat di sheet RENCANA_ANGGARAN
const RA = gas.sheets.RENCANA_ANGGARAN;
const rows = []; for (let i = 2; RA && RA.cells[i + ',3']; i++) rows.push(RA.cells[i + ',2'].v + ' · ' + RA.cells[i + ',3'].v + ' · ' + RA.cells[i + ',4'].v);
console.log('   RENCANA_ANGGARAN:', JSON.stringify(rows));
check('riwayat tercatat di sheet', rows.length === 5 && /Geser anggaran/.test(rows.join()) && /Disepakati berdua/.test(rows.join()));
console.log(ok ? 'SEMUA LOLOS' : 'ADA YANG GAGAL');
process.exit(ok ? 0 : 1);
