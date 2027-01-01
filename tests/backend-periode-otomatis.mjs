// Aplikasi dibuka di periode berjalan sesuai tanggal (bukan periode aktif sheet yang tertinggal), dan periode aktif
// sheet ikut maju otomatis lewat jadwal (tersalin ke Google Sheet). Memilih periode lain tetap bisa.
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
const A = async o => { const r = await API.handleApi(Object.assign({ pin: '1234' }, o), env, ctx); await settle(); return r; };
await A({ action: 'imporDariSheet' });
await A({ action: 'aktifkanCloudflare', apiUrl: 'https://mencatat-uang.rahmatisnaini55.workers.dev/api' });
L.jam.now = () => Date.parse('2027-01-01T03:00:00Z');
let d = await A({ action: 'getAppData' });
console.log('   periode aktif sheet:', d.activePeriodeSheet, '| dibuka di:', d.selectedPeriode);
check('dibuka di periode berjalan (Jan 2027), bukan periode sheet', d.selectedPeriode === 'Jan 2027' && d.activePeriodeSheet === 'Des 2026');
check('pilihan manual tetap bisa', (await A({ action: 'getAppData', selectedPeriode: 'Des 2026' })).selectedPeriode === 'Des 2026');
let r = await API.majukanPeriodeAktif(env); await API.flushMirror(env);
console.log('   jadwal:', JSON.stringify(r), '| sheet sekarang:', gas.ctx.getAppData(null).activePeriodeSheet);
check('jadwal memajukan periode aktif & menyalin ke sheet', r.maju && r.ke === 'Jan 2027' && (await A({ action: 'getAppData' })).activePeriodeSheet === 'Jan 2027' && gas.ctx.getAppData(null).activePeriodeSheet === 'Jan 2027');
check('tidak diulang bila sudah sesuai', (await API.majukanPeriodeAktif(env)).maju === false);
console.log(ok ? 'SEMUA LOLOS' : 'ADA YANG GAGAL');
process.exit(ok ? 0 : 1);
