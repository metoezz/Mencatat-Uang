// Bot Telegram: catat transaksi cukup dengan mengetik ("cilok 8rb cash istri"), plus /saldo /sisa /hariini /batal.
// Hanya akun Telegram yang sudah disambungkan lewat kode dari aplikasi (Lainnya → Sambungkan Telegram) yang dilayani.
// Rahasia di Cloudflare: TELEGRAM_TOKEN (dari @BotFather). Data ditulis lewat API yang sama dengan aplikasi
// (requestId = update Telegram, jadi pesan yang terkirim ulang tidak tercatat dobel) dan tersalin ke Google Sheet.
import * as L from './logic.mjs';
import { handleApi, getAppData, kvGet, kvSet, txRef, ensureSchema } from './api.mjs';
import { parseKetik, akunBiasa } from './ketik.mjs';

const DAILY = ['Dapur & Rumah', 'Operasional & Jajan'];
const rp = n => L.rp(n);
const esc = s => String(s == null ? '' : s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

export async function webhookSecret(env) {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('mencatat-uang-tg:' + (env.TELEGRAM_TOKEN || ''))));
  return [...h].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 48);
}
export async function tg(env, method, body) {
  const r = await fetch('https://api.telegram.org/bot' + env.TELEGRAM_TOKEN + '/' + method, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
  try { return await r.json(); } catch (e) { return { ok: false }; }
}
const send = (env, chat, text, extra) => tg(env, 'sendMessage', Object.assign({ chat_id: chat, text, parse_mode: 'HTML', disable_web_page_preview: true }, extra || {}));

const HELP = `<b>Mencatat Uang</b> 📒
Ketik saja transaksinya, contoh:
• <code>cilok es teh 8rb cash istri</code>
• <code>bensin 20rb</code>  • <code>sayur 35rb kemarin</code>

Perintah:
/sisa — sisa anggaran & boleh belanja per hari
/saldo — saldo semua dompet
/hariini — catatan hari ini
/batal — batalkan catatan terakhir saya
/bantuan — pesan ini`;

async function data(env, nowMs) {
  return getAppData(env.DB, L.periodeBuku(L.todayIso(nowMs)), null, nowMs);
}
async function api(env, ctx, body) { return handleApi(Object.assign({ pin: env.APP_PIN }, body), env, ctx); }

function sisaPos(d, pos) { const b = ((d.dashboard && d.dashboard.posSummary) || []).find(x => x.pos === pos); return b ? b.sisa : null; }

export async function handleTelegram(request, env, ctx) {
  if (!env.TELEGRAM_TOKEN || !env.DB) return new Response('off', { status: 404 });
  if (request.headers.get('X-Telegram-Bot-Api-Secret-Token') !== await webhookSecret(env)) return new Response('forbidden', { status: 403 });
  let up; try { up = await request.json(); } catch (e) { return new Response('ok'); }
  try { await ensureSchema(env.DB); await onUpdate(up, env, ctx || { waitUntil() {} }); } catch (e) { /* jangan sampai Telegram mengirim ulang terus */ }
  return new Response('ok');
}

export async function onUpdate(up, env, ctx) {
  const db = env.DB;
  const users = await kvGet(db, 'tg_users', {});
  if (up.callback_query) return onCallback(up.callback_query, users, env, ctx);
  const m = up.message || up.edited_message;
  if (!m || !m.text || !m.from) return;
  const chat = m.chat.id, uid = String(m.from.id);
  const text = m.text.trim().replace(/@\w+/, '');
  const cmd = (text.match(/^\/(\w+)/) || [])[1];
  if (cmd === 'sambung' || (cmd === 'start' && /\b\d{6}\b/.test(text))) return sambung(text, m, users, env);
  const me = users[uid];
  if (!me) {
    if (m.chat.type === 'private' || cmd) await send(env, chat, 'Halo! Akun Telegram ini belum tersambung.\nBuka aplikasi Mencatat Uang → <b>Lainnya → Sambungkan Telegram</b>, lalu kirim <code>/sambung KODE</code> ke sini.');
    return;
  }
  if (!(await kvGet(db, 'aktif', false))) return send(env, chat, 'Aplikasi sedang memakai Google Sheet, bot belum bisa mencatat.');
  if (cmd === 'start' || cmd === 'bantuan' || cmd === 'help') return send(env, chat, HELP);
  if (cmd === 'saldo') return cmdSaldo(env, chat);
  if (cmd === 'sisa') return cmdSisa(env, chat);
  if (cmd === 'hariini') return cmdHariIni(env, chat);
  if (cmd === 'batal') return cmdBatal(env, ctx, chat, uid, me);
  if (cmd) return send(env, chat, 'Perintah tidak dikenal. Ketik /bantuan.');
  return catat(text, m, me, env, ctx, up.update_id);
}

async function sambung(text, m, users, env) {
  const kode = (text.match(/\b(\d{6})\b/) || [])[1];
  const k = await kvGet(env.DB, 'tg_kode', null);
  if (!kode || !k || k.kode !== kode || Date.now() > k.sampai) return send(env, m.chat.id, 'Kode salah atau sudah kedaluwarsa. Buat kode baru di aplikasi (berlaku 10 menit).');
  users[String(m.from.id)] = { peran: k.peran, nama: [m.from.first_name, m.from.last_name].filter(Boolean).join(' ').slice(0, 40), sejak: L.todayIso() };
  await env.DB.batch([kvSet(env.DB, 'tg_users', users), kvSet(env.DB, 'tg_kode', null)]);
  return send(env, m.chat.id, `✅ Tersambung sebagai <b>${esc(k.peran)}</b>.\n\n` + HELP);
}

async function catat(text, m, me, env, ctx, updateId) {
  const chat = m.chat.id;
  const nowMs = Date.now();
  const d = await data(env, nowMs);
  const r = parseKetik(text, d, me.peran, L.todayIso(nowMs));
  if (!r || !r.nominal) {
    if (m.chat.type === 'private') await send(env, chat, 'Nominalnya belum terbaca. Contoh: <code>cilok 8rb cash istri</code>. Ketik /bantuan untuk perintah lain.');
    return;
  }
  if (!r.pos) {
    // Pos belum bisa ditebak: tawarkan pos tersering, simpan sementara.
    const n = {}; (d.transactions || []).forEach(t => { if (t.tipe === 'Pengeluaran') n[t.pos] = (n[t.pos] || 0) + 1; });
    const opts = (d.posOptions || []).filter(o => o.tipe === 'Pengeluaran').map(o => o.pos).sort((a, b) => (n[b] || 0) - (n[a] || 0)).slice(0, 8);
    await kvSet(env.DB, 'tg_tunda_' + m.from.id, { r, opts, updateId, sampai: nowMs + 15 * 60000 }).run();
    return send(env, chat, `Rp${L.rp(r.nominal).slice(2)} untuk <b>${esc(r.deskripsi || '-')}</b> masuk pos apa?`, {
      reply_markup: { inline_keyboard: opts.map((p, i) => [{ text: p, callback_data: 'pos:' + i }]).concat([[{ text: '✖ Batal', callback_data: 'pos:x' }]]) } });
  }
  return simpan(r, me, m.from.id, chat, env, ctx, 'tg' + updateId, d);
}

async function simpan(r, me, uid, chat, env, ctx, requestId, d) {
  const o = (d.posOptions || []).find(x => x.pos === r.pos) || {};
  const payload = { tanggal: r.tanggal, tipe: o.tipe || 'Pengeluaran', kantong: o.kantong || '', pos: r.pos, deskripsi: r.deskripsi || r.pos,
    akunSumber: r.akun || akunBiasa(d, me.peran, r.pos), akunTujuan: '', nominal: r.nominal, dicatatOleh: me.peran };
  const res = await api(env, ctx, { action: 'addTransaction', requestId, lean: true, payload });
  if (!res || !res.ok) return send(env, chat, '⚠️ Gagal mencatat: ' + esc((res && res.message) || 'coba lagi.'));
  if (res.txId) await kvSet(env.DB, 'tg_last_' + uid, res.txId).run();
  const fresh = await data(env, Date.now());
  const sisa = sisaPos(fresh, r.pos);
  const lines = [`✅ <b>Tercatat</b> · ${esc(me.peran)}`, `${esc(payload.deskripsi)} — <b>${rp(payload.nominal)}</b>`,
    `${esc(payload.pos)} · ${esc(payload.akunSumber)}${r.akunGuess ? ' <i>(biasanya)</i>' : ''}${payload.tanggal !== L.todayIso() ? ' · ' + L.displayDate(payload.tanggal) : ''}`];
  if (sisa !== null) lines.push(sisa < 0 ? `⚠️ Pos ini lewat ${rp(-sisa)}` : `Sisa pos ini ${rp(sisa)}`);
  return send(env, chat, lines.join('\n'), res.txId ? { reply_markup: { inline_keyboard: [[{ text: '↩️ Batalkan', callback_data: 'del:' + res.txId }]] } } : undefined);
}

async function onCallback(q, users, env, ctx) {
  const me = users[String(q.from.id)];
  const chat = q.message && q.message.chat.id, mid = q.message && q.message.message_id;
  const ack = text => tg(env, 'answerCallbackQuery', { callback_query_id: q.id, text: text || '' });
  if (!me) return ack('Akun ini belum tersambung.');
  const [kind, arg] = String(q.data || '').split(':');
  if (kind === 'del') {
    const ref = await txRef(env.DB, parseInt(arg, 10));
    if (!ref) { await ack('Sudah dibatalkan.'); return; }
    const res = await api(env, ctx, { action: 'deleteTransaction', requestId: 'tgdel' + q.id.slice(-24), lean: true, rowNum: ref.rowNum, fp: ref.fp });
    await ack(res && res.ok ? 'Dibatalkan' : 'Gagal membatalkan');
    if (res && res.ok) await tg(env, 'editMessageText', { chat_id: chat, message_id: mid, parse_mode: 'HTML', text: `❌ <s>${esc(ref.view.deskripsi || ref.view.pos)} — ${rp(ref.view.nominal)}</s>\nDibatalkan oleh ${esc(me.peran)}.` });
    return;
  }
  if (kind === 'pos') {
    const key = 'tg_tunda_' + q.from.id;
    const t = await kvGet(env.DB, key, null);
    await kvSet(env.DB, key, null).run();
    if (!t || Date.now() > t.sampai) { await ack('Sudah kedaluwarsa, kirim ulang.'); return; }
    if (arg === 'x') { await ack('Tidak dicatat'); await tg(env, 'editMessageText', { chat_id: chat, message_id: mid, text: 'Tidak dicatat.' }); return; }
    t.r.pos = t.opts[+arg];
    await ack(t.r.pos);
    await tg(env, 'deleteMessage', { chat_id: chat, message_id: mid });
    const d = await data(env, Date.now());
    if (t.r.akunGuess) t.r.akun = akunBiasa(d, me.peran, t.r.pos);
    return simpan(t.r, me, q.from.id, chat, env, ctx, 'tg' + t.updateId, d);
  }
  return ack();
}

async function cmdSaldo(env, chat) {
  const d = await data(env, Date.now());
  const accs = d.accounts || [];
  const tot = accs.reduce((a, x) => a + (x.saldoAkhir || 0), 0);
  return send(env, chat, `💳 <b>Saldo</b>\n` + accs.map(a => `${/tabungan/i.test(a.kategori) ? '🛟' : /tunai/i.test(a.kategori) ? '💵' : '🏦'} ${esc(a.nama)}: <b>${rp(a.saldoAkhir)}</b>`).join('\n') + `\n\nTotal: <b>${rp(tot)}</b>`);
}
async function cmdSisa(env, chat) {
  const now = Date.now(), today = L.todayIso(now);
  const d = await data(env, now);
  const k = (d.dashboard && d.dashboard.kpi) || {};
  const ks = ((d.dashboard && d.dashboard.kantongSummary) || []).filter(x => DAILY.indexOf(x.kantong) !== -1 && x.anggaran > 0);
  const sisaHarian = ks.reduce((a, x) => a + x.anggaran - x.realisasi, 0);
  const r = L.periodeRangeIso(L.periodeBuku(today));
  const hari = r ? Math.round((Date.parse(r.end) - Date.parse(today)) / 86400000) + 1 : 1;
  const over = ((d.dashboard && d.dashboard.posSummary) || []).filter(b => b.sisa < 0).sort((a, b) => a.sisa - b.sisa).slice(0, 3);
  const lines = [`🎯 <b>Anggaran ${esc(d.selectedPeriode)}</b>`,
    `Sisa semua pos: <b>${rp(k.sisaAlokasiGaji || 0)}</b>${k.sisaAlokasiGaji < 0 ? ' (lewat)' : ''}`,
    sisaHarian >= 0 ? `Boleh belanja harian: <b>${rp(Math.floor(sisaHarian / hari))}/hari</b> (${hari} hari lagi)` : `⚠️ Belanja harian lewat <b>${rp(-sisaHarian)}</b> — rem dulu sampai gajian.`];
  if (over.length) lines.push('Lewat: ' + over.map(b => `${esc(b.pos)} +${rp(-b.sisa)}`).join(', '));
  return send(env, chat, lines.join('\n'));
}
async function cmdHariIni(env, chat) {
  const today = L.todayIso();
  const d = await data(env, Date.now());
  const list = (d.transactions || []).filter(t => t.tanggal === today);
  if (!list.length) return send(env, chat, 'Belum ada catatan hari ini.');
  const keluar = list.filter(t => t.tipe === 'Pengeluaran').reduce((a, t) => a + (t.nominal || 0), 0);
  return send(env, chat, `📅 <b>Hari ini</b> (${list.length} catatan · keluar ${rp(keluar)})\n` +
    list.slice(-15).map(t => `${t.tipe === 'Pemasukan' ? '➕' : t.tipe === 'Transfer' ? '🔁' : '➖'} ${esc(t.deskripsi || t.pos)} — ${rp(t.nominal)} · ${esc(t.dicatatOleh)}`).join('\n'));
}
async function cmdBatal(env, ctx, chat, uid, me) {
  const id = await kvGet(env.DB, 'tg_last_' + uid, null);
  const ref = id ? await txRef(env.DB, id) : null;
  if (!ref) return send(env, chat, 'Tidak ada catatan terakhir dari Telegram yang bisa dibatalkan.');
  const res = await api(env, ctx, { action: 'deleteTransaction', requestId: 'tgbatal' + id + '_' + Date.now().toString(36), lean: true, rowNum: ref.rowNum, fp: ref.fp });
  if (res && res.ok) await kvSet(env.DB, 'tg_last_' + uid, null).run();
  return send(env, chat, res && res.ok ? `❌ Dibatalkan: ${esc(ref.view.deskripsi || ref.view.pos)} — ${rp(ref.view.nominal)}` : '⚠️ Gagal membatalkan: ' + esc((res && res.message) || ''));
}

// ---------- Dari aplikasi (dengan PIN): pasang bot, buat kode sambung, lihat & putuskan akun ----------
export async function telegramAdmin(env, action, p, origin) {
  const db = env.DB;
  if (action === 'telegramStatus') {
    const users = await kvGet(db, 'tg_users', {});
    let bot = null, hook = null;
    if (env.TELEGRAM_TOKEN) {
      const me = await tg(env, 'getMe'); bot = me && me.ok ? me.result.username : null;
      const w = await tg(env, 'getWebhookInfo'); hook = w && w.ok ? w.result : null;
    }
    return { ok: true, token: Boolean(env.TELEGRAM_TOKEN), bot, terpasang: Boolean(hook && hook.url && /\/api\/telegram$/.test(hook.url)),
      galat: hook && hook.last_error_message ? hook.last_error_message : '', users: Object.keys(users).map(id => Object.assign({ id }, users[id])) };
  }
  if (!env.TELEGRAM_TOKEN) return { ok: false, message: 'Token bot belum diisi di Cloudflare (Secret TELEGRAM_TOKEN).' };
  if (action === 'telegramPasang') {
    const url = (origin || 'https://mencatat-uang.rahmatisnaini55.workers.dev') + '/api/telegram';
    const r = await tg(env, 'setWebhook', { url, secret_token: await webhookSecret(env), allowed_updates: ['message', 'edited_message', 'callback_query'], drop_pending_updates: true });
    await tg(env, 'setMyCommands', { commands: [
      { command: 'sisa', description: 'Sisa anggaran & boleh belanja per hari' }, { command: 'saldo', description: 'Saldo semua dompet' },
      { command: 'hariini', description: 'Catatan hari ini' }, { command: 'batal', description: 'Batalkan catatan terakhir saya' }, { command: 'bantuan', description: 'Cara pakai' }] });
    return r && r.ok ? { ok: true } : { ok: false, message: 'Gagal memasang bot: ' + ((r && r.description) || 'cek token') };
  }
  if (action === 'telegramKode') {
    const peran = p.peran === 'Suami' ? 'Suami' : 'Istri';
    const b = new Uint32Array(1); crypto.getRandomValues(b);
    const kode = String(100000 + (b[0] % 900000));
    await kvSet(db, 'tg_kode', { kode, peran, sampai: Date.now() + 10 * 60000 }).run();
    return { ok: true, kode, peran, berlaku: 10 };
  }
  if (action === 'telegramPutus') {
    const users = await kvGet(db, 'tg_users', {});
    delete users[String(p.id)];
    await kvSet(db, 'tg_users', users).run();
    return { ok: true };
  }
  return { ok: false, message: 'Aksi tidak dikenal.' };
}
