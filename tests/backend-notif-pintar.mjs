// Notifikasi pintar dari D1: pengeluaran besar → HP pasangan saja, amplop 80%, rekap Minggu malam,
// pengaturan, dan ringkasan tag semua tahun.
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const nodeCrypto = require('crypto');
const ece = require('http_ece');
const { D1 } = await import('./d1shim.mjs');
const API = await import('../worker/api.mjs');
const W = await import('../worker/index.mjs');
const P = await import('../worker/pintar.mjs');
const L = await import('../worker/logic.mjs');
let ok = true; const check = (n, c) => { console.log((c ? 'PASS ' : 'FAIL ') + n); ok = ok && c; };

const gas = require('./realmock.js')();
const raw = o => gas.ctx.handleApiRequest_(JSON.stringify(o));
const env = { DB: new D1(), APP_PIN: '1234', GAS_URL: 'https://gas.test/exec', PUSH_TOKEN: gas.ctx.pasangNotifikasi() };
const sent = [];
globalThis.fetch = async (url, opt) => {
  if (url === env.GAS_URL) return new Response(JSON.stringify(raw(JSON.parse(opt.body))));
  sent.push({ url, opt });
  return new Response('', { status: url.includes('/gone') ? 410 : 201 });
};
let waits = [];
const ctx = { waitUntil: x => waits.push(x) };
const settle = async () => { while (waits.length) { const w = waits; waits = []; await Promise.all(w); } };
const A = async o => { const r = await API.handleApi(Object.assign({ pin: '1234' }, o), env, ctx); await settle(); return r; };
await A({ action: 'imporDariSheet' });
await A({ action: 'aktifkanCloudflare', apiUrl: 'https://mencatat-uang.rahmatisnaini55.workers.dev/api' });

const keys = {};
const mkSub = (name) => { const e = nodeCrypto.createECDH('prime256v1'); e.generateKeys(); const auth = nodeCrypto.randomBytes(16); keys[name] = { e, auth };
  return { endpoint: 'https://fcm.googleapis.com/fcm/send/' + name, keys: { p256dh: W.b64u(e.getPublicKey()), auth: W.b64u(auth) } }; };
await A({ action: 'savePushSub', requestId: 'sub-suami1', payload: { sub: mkSub('hpSuami'), peran: 'Suami' } });
await A({ action: 'savePushSub', requestId: 'sub-istri1', payload: { sub: mkSub('hpIstri'), peran: 'Istri' } });
const open = s => { const k = keys[s.url.split('/').pop()]; return JSON.parse(ece.decrypt(Buffer.from(s.opt.body), { version: 'aes128gcm', privateKey: k.e, authSecret: W.b64u(k.auth) }).toString()); };
const take = () => { const out = sent.filter(s => /fcm/.test(s.url)).map(s => ({ ke: s.url.split('/').pop(), m: open(s) })); sent.length = 0; return out; };
take();

const today = L.todayIso();
const tx = (o, id) => A({ action: 'addTransaction', requestId: id, payload: Object.assign({ tanggal: today, tipe: 'Pengeluaran', akunSumber: 'Cash Suami', dicatatOleh: 'Suami' }, o) });

// 1) Pengeluaran besar oleh Suami → hanya HP Istri
await tx({ kantong: 'Keluarga & Sosial', pos: 'Sosial', deskripsi: 'kondangan sepupu', nominal: 600000 }, 'big-000001');
let got = take();
console.log('   besar:', JSON.stringify(got.map(g => g.ke + ': ' + g.m.title + ' — ' + g.m.body)));
check('pengeluaran besar hanya ke HP pasangan', got.length === 1 && got[0].ke === 'hpIstri' && /Rp600rb dicatat Suami/.test(got[0].m.title) && /kondangan sepupu/.test(got[0].m.body));
await tx({ kantong: 'Keluarga & Sosial', pos: 'Sosial', deskripsi: 'iuran rt', nominal: 50000 }, 'small-00001');
check('pengeluaran kecil tidak dikabarkan', take().length === 0);

// 2) Amplop belanja melewati 80%
const data = await API.getAppData(env.DB, L.periodeBuku(today));
const am = P.amplop(data, today);
console.log('   amplop minggu ini:', am && am.target, 'terpakai', am && am.cur.spent);
const need = Math.ceil(am.target * 0.85) - am.cur.spent;
await tx({ kantong: 'Dapur & Rumah', pos: 'Belanja dapur & makan harian', deskripsi: 'belanja pasar', nominal: need, dicatatOleh: 'Istri', akunSumber: 'Cash Istri' }, 'amp-000001');
got = take();
console.log('   amplop:', JSON.stringify(got.map(g => g.ke + ': ' + g.m.title + ' — ' + g.m.body)));
check('amplop 80% dikabarkan ke semua HP', got.filter(g => g.m.tag === 'amplop').length === 2 && /Amplop minggu ini sudah 8\d%/.test(got.find(g => g.m.tag === 'amplop').m.title));
await tx({ kantong: 'Dapur & Rumah', pos: 'Belanja dapur & makan harian', deskripsi: 'tahu', nominal: 1000, dicatatOleh: 'Istri', akunSumber: 'Cash Istri' }, 'amp-000002');
check('tidak diulang setelah lewat 80%', take().filter(g => g.m.tag === 'amplop').length === 0);
await tx({ kantong: 'Dapur & Rumah', pos: 'Belanja dapur & makan harian', deskripsi: 'gas elpiji', nominal: Math.ceil(am.target * 0.2), dicatatOleh: 'Istri', akunSumber: 'Cash Istri' }, 'amp-000003');
got = take();
check('amplop habis dikabarkan', got.some(g => g.m.title === 'Amplop belanja minggu ini habis'));

// 3) Pengaturan: matikan kabar pengeluaran besar
await A({ action: 'simpanPrefNotif', requestId: 'pref-00001', payload: { besar: 0, amplop: true, rekap: true } });
await tx({ kantong: 'Keluarga & Sosial', pos: 'Sosial', deskripsi: 'sumbangan', nominal: 900000 }, 'big-000002');
check('kabar pengeluaran besar bisa dimatikan', take().length === 0 && (await A({ action: 'prefNotif' })).pref.besar === 0);
await A({ action: 'simpanPrefNotif', requestId: 'pref-00002', payload: { besar: 500000, amplop: true, rekap: true } });

// 4) Rekap Minggu malam dari D1 (cron), bukan dari Apps Script
const now = Date.now(); const wib = new Date(now + 7 * 3600e3);
const sunday = Date.UTC(wib.getUTCFullYear(), wib.getUTCMonth(), wib.getUTCDate() - wib.getUTCDay(), 12, 30);
const msgs = await P.pesanTerjadwal(env.DB, 'malam', sunday);
const rekap = msgs.find(m => m.tag === 'rekap');
console.log('   rekap:', rekap && rekap.body);
check('rekap mingguan hari Minggu', rekap && /^Keluar Rp/.test(rekap.body) && /(aman Rp.*\/hari sampai gajian|anggaran bulan ini sudah habis)/.test(rekap.body));
const senin = await P.pesanTerjadwal(env.DB, 'malam', sunday + 86400e3);
check('hari lain tanpa rekap', !senin.some(m => m.tag === 'rekap'));
const gasCalls = []; const f0 = globalThis.fetch; globalThis.fetch = async (u, o) => { if (u === env.GAS_URL) gasCalls.push(JSON.parse(o.body).action); return f0(u, o); };
const res = await W.runReminders(env, 'malam', sunday);
globalThis.fetch = f0;
console.log('   cron:', JSON.stringify(res), '| panggilan Apps Script:', JSON.stringify(gasCalls));
check('cron memakai D1 & terkirim ke 2 HP', res.sumber === 'd1' && res.sent === res.messages * 2 && !gasCalls.includes('pushJobs'));
take();

// 5) Ringkasan tag semua tahun
await tx({ kantong: 'Operasional & Jajan', pos: 'Transportasi dan bensin', deskripsi: 'bensin #Mudik2026', nominal: 150000 }, 'tag-000001');
await tx({ kantong: 'Operasional & Jajan', pos: 'Jajan dan refreshing', deskripsi: 'oleh-oleh #mudik2026 #keluarga', nominal: 250000 }, 'tag-000002');
const tags = await A({ action: 'ringkasanTag' });
const mudik = tags.items.find(t => t.tag === '#mudik2026');
console.log('   tag:', JSON.stringify(tags.items));
check('total per tag (huruf besar/kecil sama)', mudik && mudik.keluar === 400000 && mudik.n === 2 && tags.items.some(t => t.tag === '#keluarga'));
const cari = await A({ action: 'cariTransaksi', payload: { q: '#mudik2026' } });
check('tag bisa dicari', cari.jumlah === 2 && cari.total.pengeluaran === 400000);

console.log(ok ? 'SEMUA LOLOS' : 'ADA YANG GAGAL');
process.exit(ok ? 0 : 1);
