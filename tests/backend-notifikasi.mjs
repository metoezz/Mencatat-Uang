// Notifikasi: token Worker↔Apps Script, daftar HP, isi pengingat, enkripsi Web Push (dibuka dengan http_ece), VAPID, pembersihan HP lama.
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const mk = require('./gasmock.js');
const ece = require('http_ece');
const nodeCrypto = require('crypto');
const g = mk(path.join(__dirname, '..', 'apps-script', 'Code.gs'));
const W = await import(path.join(__dirname, '..', 'worker', 'index.mjs'));
let ok = true; const check = (n, c) => { console.log((c ? 'PASS ' : 'FAIL ') + n); ok = ok && c; };
const raw = o => g.ctx.handleApiRequest_(JSON.stringify(o));

check('tanpa token ditolak', raw({ action: 'pushJobs', slot: 'malam' }).unauthorized === true);
const token = g.ctx.pasangNotifikasi();
check('pasangNotifikasi membuat token panjang', /^[a-f0-9]{64}$/.test(token) && g.ctx.pasangNotifikasi() === token);
check('token salah ditolak, tidak menambah hitungan PIN salah', raw({ action: 'pushJobs', token: 'x'.repeat(64) }).unauthorized === true && g.call({ action: 'getAppData' }).ok);

// HP pasangan mendaftar (pakai PIN seperti aplikasi)
const ecdh = nodeCrypto.createECDH('prime256v1'); ecdh.generateKeys();
const auth = nodeCrypto.randomBytes(16);
const sub = { endpoint: 'https://fcm.googleapis.com/fcm/send/abc123', keys: { p256dh: W.b64u(ecdh.getPublicKey()), auth: W.b64u(auth) } };
let r = g.call({ action: 'savePushSub', requestId: 'push-0001', payload: { sub, peran: 'Istri' } });
check('HP terdaftar', r.ok && r.terdaftar === 1);
check('alamat bukan https ditolak', !g.call({ action: 'savePushSub', requestId: 'push-0002', payload: { sub: { endpoint: 'http://x/y', keys: sub.keys } } }).ok);
const gone = { endpoint: 'https://updates.push.services.mozilla.com/wpush/v2/gone', keys: sub.keys };
g.call({ action: 'savePushSub', requestId: 'push-0003', payload: { sub: gone, peran: 'Suami' } });

// Data: tagihan & cicilan & rutin jatuh tempo besok; belum ada catatan hari ini
const t = new Date(); const tom = new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1);
const besok = tom.getDate();
g.call({ action: 'saveReminder', requestId: 'rem-1', payload: { pos: 'Jajan', hari: besok } });
g.call({ action: 'saveUtang', requestId: 'ut-1', payload: { id: 'motor0000001', nama: 'Cicilan Motor', total: 9000000, cicilan: 900000, hari: besok, mulai: '2026-01-01' } });
g.call({ action: 'saveBerulang', requestId: 'br-1', payload: { id: 'sppKakak0001', hari: besok, template: { tipe: 'Pengeluaran', kantong: 'Dapur & Rumah', pos: 'Belanja Dapur', deskripsi: 'SPP Kakak', akunSumber: 'BCA', nominal: 450000, dicatatOleh: 'Istri' } } });
const job = raw({ action: 'pushJobs', token, slot: 'malam' });
console.log('   pesan malam:', job.messages.map(m => m.title + ' — ' + m.body).join(' | '));
check('pengingat malam lengkap', job.ok && job.subs.length === 2 && ['catat', 'tagihan', 'cicilan', 'rutin'].every(tag => job.messages.some(m => m.tag === tag)));
const pagi = raw({ action: 'pushJobs', token, slot: 'pagi' });
check('pagi: tidak ada yang jatuh tempo hari ini', pagi.ok && !pagi.messages.some(m => /tagihan|cicilan|rutin/.test(m.tag)));

// Worker: GAS & layanan push tiruan
const sent = [];
globalThis.fetch = async (url, opt) => {
  if (url === 'https://gas.test/exec') return new Response(JSON.stringify(raw(JSON.parse(opt.body))));
  sent.push({ url, opt });
  return new Response('', { status: url.includes('/gone') ? 410 : 201 });
};
const env = { GAS_URL: 'https://gas.test/exec', PUSH_TOKEN: token };
const res = await W.runReminders(env, 'malam');
console.log('   hasil:', JSON.stringify(res));
check('terkirim ke HP aktif, HP lama dibuang', res.sent === job.messages.length && res.removed === 1 && JSON.parse(g.ctx.props.PUSH_SUBS).length === 1);
check('kunci VAPID dibuat sekali & disimpan', !!JSON.parse(g.ctx.props.PUSH_VAPID).publicKey && (await W.getVapid(env)).publicKey === JSON.parse(g.ctx.props.PUSH_VAPID).publicKey);
const one = sent.find(s => s.url === sub.endpoint);
const plain = ece.decrypt(Buffer.from(one.opt.body), { version: 'aes128gcm', privateKey: ecdh, authSecret: W.b64u(auth) }).toString();
const msg = JSON.parse(plain);
console.log('   dibuka http_ece:', plain.slice(0, 90));
check('isi terenkripsi benar (dibuka pustaka lain)', msg.title && msg.url === 'https://mencatat-uang.rahmatisnaini55.workers.dev/');
const authz = one.opt.headers.Authorization;
const [, jwt, k] = authz.match(/^vapid t=([^,]+), k=(.+)$/);
const [h, c, s] = jwt.split('.');
const pub = await crypto.subtle.importKey('raw', W.unb64u(k), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
const valid = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pub, W.unb64u(s), new TextEncoder().encode(h + '.' + c));
const claims = JSON.parse(Buffer.from(W.unb64u(c)).toString());
check('tanda tangan VAPID sah, aud benar, tanpa email', valid && claims.aud === 'https://fcm.googleapis.com' && claims.sub.startsWith('https://') && one.opt.headers['Content-Encoding'] === 'aes128gcm');
// endpoint /api/push/key & tes & aset
const keyRes = await (await W.default.fetch(new Request('https://x.dev/api/push/key'), env)).json();
check('/api/push/key memberi kunci publik', keyRes.ok && keyRes.publicKey === k);
const testRes = await (await W.default.fetch(new Request('https://x.dev/api/push/test', { method: 'POST', body: JSON.stringify({ endpoint: sub.endpoint }) }), env)).json();
check('/api/push/test hanya untuk HP terdaftar', testRes.ok && !(await (await W.default.fetch(new Request('https://x.dev/api/push/test', { method: 'POST', body: JSON.stringify({ endpoint: 'https://evil/x' }) }), env)).json()).ok);
const asset = await W.default.fetch(new Request('https://x.dev/index.html'), { ...env, ASSETS: { fetch: () => new Response('halaman') } });
check('file tampilan tetap dari ASSETS', (await asset.text()) === 'halaman');
const noTok = await W.default.fetch(new Request('https://x.dev/api/push/key'), { GAS_URL: env.GAS_URL });
check('tanpa PUSH_TOKEN: pesan jelas', noTok.status === 503);
const fromGh = await W.default.fetch(new Request('https://x.dev/api/push/key', { headers: { Origin: 'https://metoezz.github.io' } }), env);
const fromEvil = await W.default.fetch(new Request('https://x.dev/api/push/key', { headers: { Origin: 'https://evil.example' } }), env);
const pre = await W.default.fetch(new Request('https://x.dev/api/push/test', { method: 'OPTIONS', headers: { Origin: 'https://metoezz.github.io' } }), env);
check('GitHub Pages boleh memanggil (CORS), alamat lain tidak', fromGh.headers.get('Access-Control-Allow-Origin') === 'https://metoezz.github.io' && !fromEvil.headers.get('Access-Control-Allow-Origin') && pre.status === 204 && pre.headers.get('Access-Control-Allow-Origin') === 'https://metoezz.github.io');
check('pratinjau cabang Cloudflare juga diizinkan', W.allowedOrigin('https://abc123-mencatat-uang.rahmatisnaini55.workers.dev') !== '' && W.allowedOrigin('https://mencatat-uang.rahmatisnaini55.workers.dev.evil.com') === '');
process.exit(ok ? 0 : 1);
