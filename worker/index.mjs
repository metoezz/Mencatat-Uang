// Cloudflare Worker Mencatat Uang.
// - Menyajikan file tampilan (dist/) seperti biasa lewat ASSETS.
// - /api/push/key  : kunci publik VAPID untuk mendaftarkan notifikasi di HP.
// - /api/push/test : kirim notifikasi uji ke HP yang sudah terdaftar.
// - Terjadwal 06.30 & 19.30 WIB: pengingat dihitung dari D1 (atau Apps Script bila belum pindah), lalu kirim Web Push.
// Rahasia di Cloudflare: PUSH_TOKEN (sama dengan Script Property PUSH_TOKEN di Apps Script).
// Kunci VAPID dibuat otomatis sekali dan disimpan di Apps Script (Script Property PUSH_VAPID).

import { handleApi, flushMirror, setSetelahTulis, kvGet, kvSet, ensureSchema, terapkanRencanaTerjadwal, setTelegramAdmin, majukanPeriodeAktif } from './api.mjs';
import { pesanSetelahCatat, pesanTerjadwal } from './pintar.mjs';
import { handleTelegram, telegramAdmin } from './telegram.mjs';

const enc = new TextEncoder();
const SUBJECT = 'https://mencatat-uang.rahmatisnaini55.workers.dev';

export function b64u(buf) {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function unb64u(str) {
  const s = atob(String(str).replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((String(str).length + 3) % 4));
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}
function concat(...arrs) {
  const len = arrs.reduce((a, x) => a + x.length, 0);
  const out = new Uint8Array(len);
  let o = 0;
  arrs.forEach(x => { out.set(x, o); o += x.length; });
  return out;
}
async function hmac(key, data) {
  const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, data));
}

// Enkripsi isi pesan untuk satu HP (RFC 8291, content-encoding aes128gcm).
export async function encryptPayload(sub, payload, opts) {
  const uaPublic = unb64u(sub.keys.p256dh);
  const authSecret = unb64u(sub.keys.auth);
  const local = (opts && opts.localKeys) || await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPublic = new Uint8Array(await crypto.subtle.exportKey('raw', local.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', uaPublic, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, local.privateKey, 256));
  const prkKey = await hmac(authSecret, shared);
  const ikm = (await hmac(prkKey, concat(enc.encode('WebPush: info\0'), uaPublic, asPublic, new Uint8Array([1])))).slice(0, 32);
  const salt = (opts && opts.salt) || crypto.getRandomValues(new Uint8Array(16));
  const prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, concat(enc.encode('Content-Encoding: aes128gcm\0'), new Uint8Array([1])))).slice(0, 16);
  const nonce = (await hmac(prk, concat(enc.encode('Content-Encoding: nonce\0'), new Uint8Array([1])))).slice(0, 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const plain = concat(enc.encode(payload), new Uint8Array([2]));
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, plain));
  const header = new Uint8Array(21);
  header.set(salt, 0);
  new DataView(header.buffer).setUint32(16, 4096);
  header[20] = 65;
  return concat(header, asPublic, cipher);
}

export async function vapidAuth(endpoint, vapid, now) {
  const aud = new URL(endpoint).origin;
  const head = b64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const claims = b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor((now || Date.now()) / 1000) + 12 * 3600, sub: SUBJECT })));
  const key = await crypto.subtle.importKey('jwk', vapid.privateJwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(head + '.' + claims)));
  return `vapid t=${head}.${claims}.${b64u(sig)}, k=${vapid.publicKey}`;
}

export async function sendPush(sub, message, vapid) {
  const body = await encryptPayload(sub, JSON.stringify(message));
  const res = await fetch(sub.endpoint, {
    method: 'POST',
    headers: {
      'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '43200', Urgency: 'normal',
      Authorization: await vapidAuth(sub.endpoint, vapid)
    },
    body
  });
  return res.status;
}

async function gas(env, body) {
  const res = await fetch(env.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ token: env.PUSH_TOKEN }, body)), redirect: 'follow' });
  const data = await res.json();
  if (!data || !data.ok) throw new Error((data && data.message) || 'Apps Script menolak permintaan.');
  return data;
}

// Kunci VAPID: ambil dari Apps Script; kalau belum ada, buat sekali lalu simpan.
export async function getVapid(env) {
  const got = await gas(env, { action: 'pushVapid' });
  if (got.vapid) return got.vapid;
  const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const publicKey = b64u(await crypto.subtle.exportKey('raw', kp.publicKey));
  const privateJwk = await crypto.subtle.exportKey('jwk', kp.privateKey);
  const saved = await gas(env, { action: 'pushVapidSave', vapid: { publicKey, privateJwk: { kty: 'EC', crv: 'P-256', x: privateJwk.x, y: privateJwk.y, d: privateJwk.d } } });
  return saved.vapid;
}

// Kirim pesan ke daftar HP; HP yang sudah tidak berlaku (404/410) dibuang dari D1 & sheet.
export async function kirimKe(env, subs, msgs) {
  if (!subs.length || !msgs.length) return { sent: 0, removed: 0 };
  const vapid = await getVapid(env);
  const gone = new Set();
  let sent = 0;
  for (const m of msgs) for (const sub of subs) {
    if (gone.has(sub.endpoint)) continue;
    try {
      const status = await sendPush(sub, Object.assign({ url: SUBJECT + '/' }, m), vapid);
      if (status === 404 || status === 410) gone.add(sub.endpoint); else if (status < 300) sent++;
    } catch (e) {}
  }
  if (gone.size) {
    if (env.DB) await kvSet(env.DB, 'push_subs', (await kvGet(env.DB, 'push_subs', [])).filter(x => !gone.has(x.endpoint))).run();
    await gas(env, { action: 'pushPrune', endpoints: [...gone] }).catch(() => {});
  }
  return { sent, removed: gone.size };
}
async function d1Aktif(env) {
  if (!env.DB) return false;
  try { await ensureSchema(env.DB); return Boolean(await kvGet(env.DB, 'aktif', false)); } catch (e) { return false; }
}

// Setelah transaksi dicatat (D1): pengeluaran besar → HP pasangan, amplop 80%/habis → semua HP.
setTelegramAdmin((env, action, p) => telegramAdmin(env, action, p, SUBJECT));

setSetelahTulis(async (env, action, payload, notif) => {
  if (!env.PUSH_TOKEN || !env.DB) return;
  const subs = await kvGet(env.DB, 'push_subs', []);
  if (!subs.length) return;
  const list = (notif || []).concat(action === 'addTransaction' ? await pesanSetelahCatat(env.DB, payload) : []);
  for (const e of list) {
    await kirimKe(env, subs.filter(s => !e.untuk || s.peran === e.untuk), [e.pesan]);
  }
});

export async function runReminders(env, slot, nowMs) {
  if (await d1Aktif(env)) {
    const messages = await pesanTerjadwal(env.DB, slot, nowMs);
    const subs = await kvGet(env.DB, 'push_subs', []);
    const r = await kirimKe(env, subs, messages);
    return Object.assign({ sumber: 'd1', messages: messages.length, subs: subs.length }, r);
  }
  const job = await gas(env, { action: 'pushJobs', slot });
  if (!job.messages.length || !job.subs.length) return { sent: 0, messages: job.messages.length, subs: job.subs.length };
  const vapid = await getVapid(env);
  const gone = new Set();
  let sent = 0;
  for (const m of job.messages) {
    for (const sub of job.subs) {
      if (gone.has(sub.endpoint)) continue;
      try {
        const status = await sendPush(sub, Object.assign({ url: job.url }, m), vapid);
        if (status === 404 || status === 410) gone.add(sub.endpoint);
        else if (status < 300) sent++;
      } catch (e) {}
    }
  }
  if (gone.size) await gas(env, { action: 'pushPrune', endpoints: [...gone] });
  return { sent, messages: job.messages.length, subs: job.subs.length, removed: gone.size };
}

// Aplikasi juga dibuka dari GitHub Pages & pratinjau cabang: izinkan alamat itu memanggil /api/push/*.
export function allowedOrigin(origin) {
  return /^https:\/\/metoezz\.github\.io$/.test(origin) || /^https:\/\/([a-z0-9-]+-)?mencatat-uang\.rahmatisnaini55\.workers\.dev$/.test(origin) ? origin : '';
}
let CORS_ORIGIN = '';
const json = (obj, status) => new Response(JSON.stringify(obj), {
  status: status || 200,
  headers: Object.assign({ 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    CORS_ORIGIN ? { 'Access-Control-Allow-Origin': CORS_ORIGIN, Vary: 'Origin' } : {})
});

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const isApi = url.pathname === '/api' || url.pathname.startsWith('/api/');
    CORS_ORIGIN = isApi ? allowedOrigin(request.headers.get('Origin') || '') : '';
    if (isApi && request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_ORIGIN ? { 'Access-Control-Allow-Origin': CORS_ORIGIN, 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' } : {} });
    }
    // API data aplikasi (D1): POST JSON, atau GET ?data=...(&callback=... untuk JSONP).
    if (url.pathname === '/api') {
      if (!env.DB) return json({ ok: false, message: 'Database D1 belum terhubung.' }, 503);
      let body = {};
      try { body = request.method === 'POST' ? JSON.parse(await request.text() || '{}') : JSON.parse(url.searchParams.get('data') || '{}'); }
      catch (e) { return json({ ok: false, message: 'Permintaan tidak valid.' }, 400); }
      const out = await handleApi(body, env, ctx);
      const cb = (url.searchParams.get('callback') || '').replace(/[^a-zA-Z0-9_$.]/g, '');
      if (cb) return new Response(cb + '(' + JSON.stringify(out) + ');', { headers: { 'Content-Type': 'application/javascript', 'Cache-Control': 'no-store' } });
      return json(out);
    }
    // Bot Telegram (webhook, dicek dengan secret token dari TELEGRAM_TOKEN).
    if (url.pathname === '/api/telegram' && request.method === 'POST') return handleTelegram(request, env, ctx);
    if (url.pathname === '/api/push/key') {
      if (!env.PUSH_TOKEN) return json({ ok: false, message: 'Notifikasi belum dipasang (PUSH_TOKEN belum diisi di Cloudflare).' }, 503);
      try { const v = await getVapid(env); return json({ ok: true, publicKey: v.publicKey }); }
      catch (e) { return json({ ok: false, message: e.message }, 502); }
    }
    if (url.pathname === '/api/push/test' && request.method === 'POST') {
      if (!env.PUSH_TOKEN) return json({ ok: false, message: 'Notifikasi belum dipasang.' }, 503);
      try {
        const { endpoint } = await request.json();
        const subs = (await d1Aktif(env)) ? await kvGet(env.DB, 'push_subs', []) : (await gas(env, { action: 'pushSubs' })).subs;
        const sub = subs.find(s => s.endpoint === endpoint);
        if (!sub) return json({ ok: false, message: 'HP ini belum terdaftar.' }, 404);
        const status = await sendPush(sub, { tag: 'tes', title: 'Notifikasi aktif ✓', body: 'Pengingat tagihan, gajian, dan catatan harian akan muncul di sini.', url: SUBJECT }, await getVapid(env));
        return json({ ok: status < 300, status });
      } catch (e) { return json({ ok: false, message: e.message }, 502); }
    }
    return env.ASSETS.fetch(request);
  },
  async scheduled(event, env, ctx) {
    if (!env.PUSH_TOKEN) return;
    // Salinan ke Google Sheet yang tertunda (mis. Apps Script sempat sibuk) dicoba lagi.
    // Rencana anggaran yang disepakati diterapkan begitu periodenya dimulai (tgl 26), lalu disalin ke sheet.
    if (env.DB) ctx.waitUntil(majukanPeriodeAktif(env).catch(() => {}).then(() => terapkanRencanaTerjadwal(env)).catch(() => {}).then(() => flushMirror(env)).catch(() => {}));
    if (event.cron !== '30 23 * * *' && event.cron !== '30 12 * * *') return;
    const slot = event.cron === '30 23 * * *' ? 'pagi' : 'malam';
    ctx.waitUntil(runReminders(env, slot).catch(() => {}));
  }
};
