// Bot Telegram: pasang webhook, sambung akun dengan kode, catat dari kalimat (tanpa dobel), batalkan, pilih pos,
// /saldo /sisa /hariini /batal; akun yang belum tersambung & secret salah ditolak. Telegram & Apps Script tiruan.
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { D1 } = await import('./d1shim.mjs');
const API = await import('../worker/api.mjs');
const W = await import('../worker/index.mjs');
const T = await import('../worker/telegram.mjs');
let ok = true; const check = (n, c) => { console.log((c ? 'PASS ' : 'FAIL ') + n); ok = ok && c; };
const gas = require('./realmock.js')();
const raw = o => gas.ctx.handleApiRequest_(JSON.stringify(o));
const env = { DB: new D1(), APP_PIN: '1234', GAS_URL: 'https://gas.test/exec', PUSH_TOKEN: gas.ctx.pasangNotifikasi(), ASSETS: { fetch: () => new Response('') } };
const sent = [];
globalThis.fetch = async (url, opt) => {
  if (url === env.GAS_URL) return new Response(JSON.stringify(raw(JSON.parse(opt.body))));
  const m = String(url).match(/api\.telegram\.org\/bot[^/]+\/(\w+)/);
  if (m) { const body = JSON.parse(opt.body || '{}'); sent.push({ method: m[1], body });
    const res = m[1] === 'getMe' ? { ok: true, result: { username: 'uang_kita_bot' } } : m[1] === 'getWebhookInfo' ? { ok: true, result: { url: hookUrl } } : { ok: true, result: true };
    return new Response(JSON.stringify(res)); }
  return new Response('', { status: 201 });
};
let hookUrl = '';
let waits = []; const ctx = { waitUntil: x => waits.push(x) };
const settle = async () => { while (waits.length) { const w = waits; waits = []; await Promise.all(w); } };
const A = async o => { const r = await API.handleApi(Object.assign({ pin: '1234' }, o), env, ctx); await settle(); return r; };
await A({ action: 'imporDariSheet' });
await A({ action: 'aktifkanCloudflare', apiUrl: 'https://mencatat-uang.rahmatisnaini55.workers.dev/api' });

let r = await A({ action: 'telegramStatus' });
check('tanpa token: status jelas', r.ok && r.token === false);
check('tanpa token: pasang ditolak', /TELEGRAM_TOKEN/.test((await A({ action: 'telegramPasang' })).message));
env.TELEGRAM_TOKEN = '123456:ABC-uji';
r = await A({ action: 'telegramPasang' });
const hook = sent.find(s => s.method === 'setWebhook');
hookUrl = hook.body.url;
check('webhook dipasang dengan secret', r.ok && /\/api\/telegram$/.test(hook.body.url) && hook.body.secret_token === await T.webhookSecret(env));
check('tanpa PIN tidak bisa', (await API.handleApi({ action: 'telegramKode', pin: '0000', payload: { peran: 'Istri' } }, env, ctx)).unauthorized === true);
const kode = (await A({ action: 'telegramKode', payload: { peran: 'Istri' } })).kode;
check('kode 6 digit', /^\d{6}$/.test(kode));

let uid = 1000;
const upd = (text, from = 555, chat = 555, type = 'private') => ({ update_id: ++uid, message: { message_id: uid, text, from: { id: from, first_name: 'Ani' }, chat: { id: chat, type } } });
const hit = async (body, secret) => { const res = await W.default.fetch(new Request('https://x.workers.dev/api/telegram', { method: 'POST', headers: { 'X-Telegram-Bot-Api-Secret-Token': secret === undefined ? await T.webhookSecret(env) : secret, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }), env, ctx); await settle(); return res; };
const last = () => sent.filter(s => s.method === 'sendMessage' || s.method === 'editMessageText').slice(-1)[0] || { body: {} };

check('secret salah ditolak', (await hit(upd('cilok 8rb'), 'salah')).status === 403);
sent.length = 0; await hit(upd('cilok 8rb'));
check('belum tersambung: diarahkan ke aplikasi', /belum tersambung/.test(last().body.text));
await hit(upd('/sambung 000000'));
check('kode salah ditolak', /salah atau sudah kedaluwarsa/.test(last().body.text));
await hit(upd('/sambung ' + kode));
check('tersambung sebagai Istri', /Tersambung sebagai <b>Istri<\/b>/.test(last().body.text));
check('kode sekali pakai', /kedaluwarsa/.test((await hit(upd('/sambung ' + kode, 777, 777)), last().body.text)));

const cnt = () => Object.values(gas.sheets.CATATAN_HARIAN.cells).filter(c => c.v === 'cilok es teh').length;
const u1 = upd('cilok es teh 8rb cash istri');
await hit(u1);
const msg = last().body;
console.log('   balasan:', msg.text.replace(/\n/g, ' | '));
check('tercatat & dibalas', /Tercatat/.test(msg.text) && /Rp8\.000/.test(msg.text) && /Jajan dan refreshing · Cash Istri/.test(msg.text) && /Sisa pos ini|lewat/.test(msg.text));
check('masuk D1 & tersalin ke sheet', cnt() === 1);
await hit(u1);
check('pesan terkirim ulang tidak dobel', cnt() === 1);
const del = msg.reply_markup.inline_keyboard[0][0].callback_data;
await hit({ update_id: ++uid, callback_query: { id: 'cb1234567890', data: del, from: { id: 555 }, message: { message_id: 9, chat: { id: 555 } } } });
check('Batalkan menghapus & menandai pesan', cnt() === 0 && /Dibatalkan oleh Istri/.test(last().body.text));

await hit(upd('beli hadiah ulang tahun 75rb'));
const ask = last().body;
console.log('   pos ditanya:', ask.text, '|', ask.reply_markup.inline_keyboard.slice(0, 3).map(x => x[0].text).join(', '));
check('pos tak tertebak: ditanya dengan tombol', /masuk pos apa/.test(ask.text) && ask.reply_markup.inline_keyboard.length >= 3);
const pick = ask.reply_markup.inline_keyboard[1][0];
await hit({ update_id: ++uid, callback_query: { id: 'cb2234567890', data: pick.callback_data, from: { id: 555 }, message: { message_id: 10, chat: { id: 555 } } } });
const C = gas.sheets.CATATAN_HARIAN.cells; const hr = Object.keys(C).find(k => k.endsWith(',7') && C[k].v === 'beli hadiah ulang tahun');
check('setelah memilih pos: tercatat di pos itu', /Tercatat/.test(last().body.text) && last().body.text.includes(pick.text.replace(/&/g, '&amp;')) && hr && C[hr.split(',')[0] + ',6'].v === pick.text);

await hit(upd('/saldo')); console.log('   /saldo:', last().body.text.split('\n').slice(0, 3).join(' | '));
check('/saldo', /Saldo/.test(last().body.text) && /Total: <b>-?Rp/.test(last().body.text));
await hit(upd('/sisa')); console.log('   /sisa:', last().body.text.replace(/\n/g, ' | '));
check('/sisa', /Anggaran Des 2026/.test(last().body.text) && /(Boleh belanja harian|Belanja harian lewat)/.test(last().body.text));
await hit(upd('/hariini'));
check('/hariini', /Hari ini/.test(last().body.text) && /beli hadiah ulang tahun/.test(last().body.text));
await hit(upd('/batal'));
check('/batal membatalkan catatan terakhir', /Dibatalkan: beli hadiah ulang tahun/.test(last().body.text) && !Object.values(gas.sheets.CATATAN_HARIAN.cells).some(c => c.v === 'beli hadiah ulang tahun'));

sent.length = 0; await hit(upd('kopi 5rb', 888, -100, 'group'));
check('orang lain di grup diabaikan', sent.length === 0);
r = await A({ action: 'telegramStatus' });
check('status: bot, terpasang, akun', r.bot === 'uang_kita_bot' && r.terpasang && r.users.length === 1 && r.users[0].peran === 'Istri');
await A({ action: 'telegramPutus', payload: { id: '555' } });
await hit(upd('kopi 5rb'));
check('setelah diputus: ditolak', /belum tersambung/.test(last().body.text));
console.log(ok ? 'SEMUA LOLOS' : 'ADA YANG GAGAL');
process.exit(ok ? 0 : 1);
