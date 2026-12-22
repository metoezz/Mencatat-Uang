// Notifikasi pintar dari D1: pengingat pagi/malam (sama dengan versi Apps Script),
// rekap mingguan (Minggu malam), amplop minggu ini 80%/habis, dan pengeluaran besar ke HP pasangan.
import * as L from './logic.mjs';
import { getAppData, kvGet } from './api.mjs';

const DAILY_KANTONG = ['Dapur & Rumah', 'Operasional & Jajan'];
const DARURAT = 'Pakai Dana Darurat';
const DAY = 86400000;
const short = n => { const v = Math.abs(n); return v >= 1e6 ? 'Rp' + (Math.round(v / 1e5) / 10).toString().replace('.', ',') + ' jt' : v >= 1e3 ? 'Rp' + Math.round(v / 1e3) + 'rb' : 'Rp' + v; };
const ms = iso => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
const iso = t => new Date(t).toISOString().slice(0, 10);
const addDays = (s, n) => iso(ms(s) + n * DAY);

export async function prefNotif(db) { return Object.assign({ besar: 500000, amplop: true, rekap: true }, await kvGet(db, 'notif_pref', {})); }

function periodeRange(label) {
  const [mon, yr] = String(label).split(' ');
  const i = L.MONTHS.indexOf(mon);
  if (i < 0) return null;
  return { start: L.isoOf(+yr, i, 26), end: L.isoOf(+yr, i + 1, 25) };
}

// Sama dengan amplopData() di aplikasi.
export function amplop(data, today) {
  const range = periodeRange(L.periodeBuku(today));
  if (!range) return null;
  const ks = ((data.dashboard && data.dashboard.kantongSummary) || []).filter(k => DAILY_KANTONG.indexOf(k.kantong) !== -1 && k.anggaran > 0);
  const budget = ks.reduce((a, k) => a + k.anggaran, 0);
  if (!(budget > 0)) return null;
  const totalDays = Math.round((ms(range.end) - ms(range.start)) / DAY) + 1;
  const spentOn = (from, to) => (data.transactions || []).filter(t => t.tipe === 'Pengeluaran' && DAILY_KANTONG.indexOf(t.kantong) !== -1 && t.tanggal && t.tanggal >= from && t.tanggal <= to)
    .reduce((a, t) => a + (Number(t.nominal) || 0), 0);
  const weeks = [];
  for (let i = 0; i * 7 < totalDays; i++) {
    const s = addDays(range.start, i * 7);
    const e = addDays(s, 6) > range.end ? range.end : addDays(s, 6);
    const days = Math.round((ms(e) - ms(s)) / DAY) + 1;
    weeks.push({ n: i + 1, s, e, days, amplop: Math.round(budget * days / totalDays), spent: spentOn(s, e) });
  }
  const cur = weeks.find(w => today >= w.s && today <= w.e);
  if (!cur) return null;
  const before = weeks.filter(w => w.e < cur.s).reduce((a, w) => a + w.spent, 0);
  const daysLeft = Math.round((ms(range.end) - ms(cur.s)) / DAY) + 1;
  return { cur, target: Math.max(0, Math.round((budget - before) * cur.days / daysLeft)), sisaHari: Math.round((ms(cur.e) - ms(today)) / DAY) + 1 };
}

// Setelah satu transaksi dicatat: [{ untuk: 'Suami'|'Istri'|null (semua), pesan }]
export async function pesanSetelahCatat(db, tx, nowMs) {
  const out = [];
  if (!tx || tx.tipe !== 'Pengeluaran') return out;
  const pref = await prefNotif(db);
  const n = Number(tx.nominal) || 0;
  const oleh = String(tx.dicatatOleh || '');
  if (pref.besar > 0 && n >= pref.besar) {
    out.push({ untuk: oleh === 'Suami' ? 'Istri' : oleh === 'Istri' ? 'Suami' : null, pesan: { tag: 'besar', title: `Pengeluaran besar ${short(n)}${oleh ? ' dicatat ' + oleh : ''}`,
      body: [tx.pos === DARURAT ? '🛟 Dari dana darurat' : tx.pos, tx.deskripsi, tx.akunSumber].filter(Boolean).join(' · ') } });
  }
  const today = L.todayIso(nowMs);
  if (pref.amplop && DAILY_KANTONG.indexOf(tx.kantong) !== -1) {
    const data = await getAppData(db, L.periodeBuku(today), null, nowMs);
    const A = amplop(data, today);
    if (A && A.target > 0 && tx.tanggal >= A.cur.s && tx.tanggal <= A.cur.e) {
      const after = A.cur.spent, before = after - n;
      const pct = x => x / A.target * 100;
      const sisa = A.target - after;
      if (pct(before) < 100 && pct(after) >= 100) {
        out.push({ untuk: null, pesan: { tag: 'amplop', title: 'Amplop belanja minggu ini habis', body: `Terpakai ${short(after)} dari ${short(A.target)}${sisa < 0 ? ' (lewat ' + short(-sisa) + ')' : ''}. Rem dulu sampai ${A.cur.e.slice(8)}/${A.cur.e.slice(5, 7)} ya.` } });
      } else if (pct(before) < 80 && pct(after) >= 80) {
        out.push({ untuk: null, pesan: { tag: 'amplop', title: `Amplop minggu ini sudah ${Math.floor(pct(after))}%`, body: `Sisa ${short(sisa)} untuk ${A.sisaHari} hari (±${short(sisa / A.sisaHari)}/hari).` } });
      }
    }
  }
  return out;
}

// Pengingat terjadwal (sama dengan pushMessages_ di Apps Script) + rekap mingguan.
export async function pesanTerjadwal(db, slot, nowMs) {
  const today = L.todayIso(nowMs);
  const target = slot === 'pagi' ? today : addDays(today, 1);
  const when = slot === 'pagi' ? 'hari ini' : 'besok';
  const t = L.isoParts(target);
  const lastDay = new Date(Date.UTC(t.y, t.m, 0)).getUTCDate();
  const isDue = day => day && Math.min(day, lastDay) === t.d;
  const ym = target.slice(0, 7);
  const data = await getAppData(db, L.periodeBuku(target), null, nowMs);
  const msgs = [];
  if (!data || !data.ok) return msgs;
  const txs = data.transactions || [];
  if (slot === 'malam' && !txs.some(x => x.tanggal === today)) msgs.push({ tag: 'catat', title: 'Belum ada catatan hari ini', body: 'Ada belanja atau pemasukan hari ini? Yuk dicatat sebelum lupa 🌻' });
  const rem = data.reminders || {};
  const bills = ((data.dashboard && data.dashboard.posSummary) || []).filter(b => rem[b.pos] && b.realisasi < b.anggaran && isDue(rem[b.pos]));
  if (bills.length) msgs.push({ tag: 'tagihan', title: 'Tagihan jatuh tempo ' + when, body: bills.slice(0, 4).map(b => b.pos + ' (' + short(b.anggaran - b.realisasi) + ')').join(', ') });
  const debts = (data.utang || []).filter(u => u.total > u.dibayar && isDue(u.hari));
  if (debts.length) msgs.push({ tag: 'cicilan', title: 'Cicilan jatuh tempo ' + when, body: debts.map(u => u.nama + (u.cicilan ? ' ' + short(u.cicilan) : '')).join(', ') });
  const rutin = (data.berulang || []).filter(x => x.aktif !== false && (!x.terakhir || x.terakhir < ym) && isDue(x.hari));
  if (rutin.length) msgs.push({ tag: 'rutin', title: 'Transaksi rutin ' + when, body: rutin.map(x => (x.template.deskripsi || x.template.pos) + ' ' + short(x.template.nominal)).join(', ') + '. Catat dengan sekali ketuk di Beranda.' });
  const gaji = (data.posOptions || []).map(o => o.pos);
  if ((t.d === 26 && gaji.indexOf('Gaji Tgl 26') !== -1) || (t.d === 1 && gaji.indexOf('Gaji Tgl 1') !== -1)) {
    msgs.push({ tag: 'gajian', title: slot === 'pagi' ? 'Hari ini gajian! 🎉' : 'Besok gajian 🎉', body: 'Catat gaji dan langsung setor tabungan sebelum uangnya terpakai belanja.' });
  }
  if (slot === 'malam' && data.zakat && data.zakat.orang) {
    ['Suami', 'Istri'].forEach(peran => {
      const o = data.zakat.orang[peran];
      if (!o || !o.haulMulai) return;
      const jatuh = addDays(o.haulMulai, 354);
      const days = Math.round((ms(jatuh) - ms(today)) / DAY);
      if (days >= 0 && days <= 3 && !(o.dibayar && o.dibayar >= jatuh)) msgs.push({ tag: 'zakat-' + peran, title: 'Haul zakat maal ' + peran + (days ? ' ' + days + ' hari lagi' : ' hari ini'), body: 'Cek di tab Zakat apakah harta sudah mencapai nishab, lalu tunaikan zakatnya 🤲' });
    });
  }
  // Rencana anggaran: susun sebelum gajian, evaluasi periode yang baru selesai.
  const R = data.rencana;
  if (slot === 'pagi' && R) {
    const day = +today.slice(8, 10);
    const next = R.data[R.berikut];
    if ((day === 21 || day === 25) && !(next && next.status === 'disepakati')) {
      msgs.push({ tag: 'rencana', title: day === 21 ? 'Waktunya susun anggaran ' + R.berikut + ' 📋' : 'Besok gajian, rencana ' + R.berikut + ' belum disepakati',
        body: next ? 'Draf sudah ada, tinggal dicek & disetujui berdua di tab Anggaran.' : 'Tetapkan target tiap pos sebelum gajian di tab Anggaran → Susun rencana.' });
    }
    const lalu = R.data[R.lalu];
    if (day >= 26 && day <= 28 && lalu && ['disepakati', 'arsip'].indexOf(lalu.status) !== -1) {
      msgs.push({ tag: 'evaluasi', title: 'Evaluasi anggaran ' + R.lalu, body: 'Lihat rencana vs realisasi, lalu pilih sisa tiap pos: dibawa ke bulan ini atau ditabung.' });
    }
  }
  // Rekap mingguan: Minggu malam (WIB).
  const pref = await prefNotif(db);
  if (slot === 'malam' && pref.rekap && new Date(ms(today)).getUTCDay() === 0) {
    const spend = (a, b) => txs.filter(x => x.tipe === 'Pengeluaran' && x.kantong !== 'Tabungan Awal' && x.pos !== DARURAT && x.tanggal >= a && x.tanggal <= b);
    const week = spend(addDays(today, -6), today), prev = spend(addDays(today, -13), addDays(today, -7));
    const sum = l => l.reduce((a, x) => a + (x.nominal || 0), 0);
    const w = sum(week), p = sum(prev);
    const byPos = {};
    week.forEach(x => { byPos[x.pos] = (byPos[x.pos] || 0) + (x.nominal || 0); });
    const top = Object.entries(byPos).sort((a, b) => b[1] - a[1])[0];
    const cur = await getAppData(db, L.periodeBuku(today), null, nowMs);
    const sisa = cur.dashboard && cur.dashboard.kpi ? cur.dashboard.kpi.sisaAlokasiGaji : 0;
    const end = periodeRange(L.periodeBuku(today)).end;
    const hari = Math.max(1, Math.round((ms(end) - ms(today)) / DAY));
    const parts = [`Keluar ${short(w)}` + (p ? ` (${w <= p ? '▼' : '▲'}${Math.abs(Math.round((w - p) / p * 100))}% dari minggu lalu)` : ''), top ? `terbesar ${top[0]} ${short(top[1])}` : ''];
    if (sisa > 0) parts.push(`aman ${short(sisa / hari)}/hari sampai gajian`);
    else parts.push('anggaran bulan ini sudah habis, rem dulu ya');
    msgs.push({ tag: 'rekap', title: 'Rekap minggu ini 📊', body: parts.filter(Boolean).join(' · ') + '.' });
  }
  return msgs.slice(0, 4);
}
