// Logika hitung Mencatat Uang, dipindahkan dari apps-script/Code.gs supaya Worker (D1)
// menghasilkan angka yang SAMA PERSIS dengan spreadsheet. Uji kesetaraan:
// tests/backend-d1-setara.mjs membandingkan hasil fungsi ini dengan Code.gs asli.
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
export const KANTONG_ORDER = ['Tabungan Awal', 'Tagihan Tetap', 'Dapur & Rumah', 'Operasional & Jajan', 'Keluarga & Sosial', 'Sinking Fund'];
export const LOAD_PERIODS = 13;
export const REKENING_ROWS = [6, 17];
export const ANGGARAN_ROWS = [7, 27];
export const CATATAN_CAPACITY = 3000 - 6 + 1;

export function toNumber(val) {
  if (typeof val === 'number') return isNaN(val) ? 0 : val;
  if (val === null || val === undefined || val === '') return 0;
  const str = String(val).trim();
  const neg = str.indexOf('-') !== -1 || (str.startsWith('(') && str.endsWith(')'));
  let c = str.replace(/Rp/gi, '').replace(/\s+/g, '').replace(/[()-]/g, '');
  if (c.indexOf(',') !== -1 && c.indexOf('.') !== -1) c = c.replace(/\./g, '').replace(',', '.');
  else if (c.indexOf('.') !== -1) { const parts = c.split('.'); if (parts[parts.length - 1].length === 3) c = c.replace(/\./g, ''); }
  else if (c.indexOf(',') !== -1) c = c.replace(',', '.');
  const n = parseFloat(c);
  if (isNaN(n)) return 0;
  return neg ? -Math.abs(n) : n;
}

// Tanggal disimpan sebagai teks 'YYYY-MM-DD' (tanpa zona waktu).
export function parseIso(val) {
  if (val === null || val === undefined) return '';
  const s = String(val).trim();
  let m = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (m) return isoOf(+m[1], +m[2], +m[3]);
  m = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (m) return isoOf(+m[3], +m[2], +m[1]);
  return '';
}
export function isoOf(y, m, d) {
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() + '-' + String(dt.getUTCMonth() + 1).padStart(2, '0') + '-' + String(dt.getUTCDate()).padStart(2, '0');
}
export function isoParts(iso) { const [y, m, d] = iso.split('-').map(Number); return { y, m, d }; }
export function displayDate(iso) { const { y, m, d } = isoParts(iso); return String(d).padStart(2, '0') + '/' + String(m).padStart(2, '0') + '/' + y; }
// Hari ini di WIB (Asia/Jakarta, UTC+7).
// Jam bisa disetel di tes (jam.now) supaya hasil tidak bergantung tanggal hari ini.
export const jam = { now: () => Date.now() };
export function todayIso(now) { const t = new Date((now || jam.now()) + 7 * 3600 * 1000); return isoOf(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()); }

export function periodeBuku(iso) {
  if (!iso) return '';
  let { y, m, d } = isoParts(iso);
  let mi = m - 1;
  if (d >= 26) { mi += 1; if (mi > 11) { mi = 0; y += 1; } }
  return MONTHS[mi] + ' ' + y;
}
export function periodeIndex(p) {
  const parts = String(p || '').trim().split(/\s+/);
  if (parts.length !== 2) return 0;
  const idx = MONTHS.indexOf(parts[0]); const yr = parseInt(parts[1], 10);
  return idx === -1 || isNaN(yr) ? 0 : yr * 12 + idx;
}
export function periodeSortKey(p) {
  const parts = String(p || '').trim().split(/\s+/);
  if (parts.length !== 2) return 0;
  const idx = MONTHS.indexOf(parts[0]); const yr = parseInt(parts[1], 10);
  return idx === -1 || isNaN(yr) ? 0 : yr * 100 + (idx + 1);
}

// Sidik jari transaksi: sama dengan txFingerprint_ di Code.gs.
export function fingerprint(t) {
  const raw = [t.tanggal || String(t.tanggalRaw || '').trim(), String(t.pos || '').trim(), String(t.deskripsi || '').trim(),
    String(t.akunSumber || '').trim(), String(t.akunTujuan || '').trim(), toNumber(t.nominal), String(t.dicatatOleh || '').trim()].join('|');
  let h = 0x811c9dc5;
  for (let i = 0; i < raw.length; i++) { h ^= raw.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36) + '-' + raw.length.toString(36);
}

// Kolom Tipe & Kantong di sheet berupa rumus dari Pos (kecuali diisi manual).
export function formulaTipe(pos, posSet) {
  if (!pos) return '';
  if (pos === 'Gaji Tgl 26' || pos === 'Gaji Tgl 1') return 'Pemasukan';
  if (pos === 'Tabungan Dana Darurat' || pos === 'Tabungan Tujuan / Investasi') return 'Transfer';
  return posSet.has(pos) ? 'Pengeluaran' : '';
}
export function formulaKantong(pos, posKantong) {
  if (!pos) return '';
  if (pos === 'Gaji Tgl 26' || pos === 'Gaji Tgl 1') return 'Pemasukan Rutin';
  return Object.prototype.hasOwnProperty.call(posKantong, pos) ? (posKantong[pos] || '') : '';
}
export function writeMode(pos, tipe, kantong, posToKantongMap) {
  let ft = '', fk = '';
  if (pos === 'Gaji Tgl 26' || pos === 'Gaji Tgl 1') { ft = 'Pemasukan'; fk = 'Pemasukan Rutin'; }
  else if (pos === 'Tabungan Dana Darurat' || pos === 'Tabungan Tujuan / Investasi') { ft = 'Transfer'; fk = posToKantongMap[pos] || 'Tabungan Awal'; }
  else if (pos && Object.prototype.hasOwnProperty.call(posToKantongMap, pos)) { ft = 'Pengeluaran'; fk = posToKantongMap[pos] || ''; }
  return { useFormulaTipe: Boolean(pos && ft === tipe), useFormulaKantong: Boolean(pos && fk === kantong) };
}
export function statusValidasi(t) {
  if (!t.tanggal && !t.tanggalRaw) return '';
  const d = t.tipe, e = t.kantong, f = t.pos, h = t.akunSumber, i = t.akunTujuan, j = t.nominal;
  const ok = d !== '' && j !== '' && j > 0 && (d === 'Transfer' ? (h !== '' && i !== '') : d === 'Pemasukan' ? (h !== '' || i !== '') : (h !== '' && (f !== '' || e !== '')));
  return ok ? 'LENGKAP' : 'CEK DATA';
}

export function validateTx(p) {
  if (!p) throw new Error('Data transaksi kosong.');
  if (!parseIso(p.tanggal)) throw new Error('Tanggal transaksi tidak valid.');
  const tipe = String(p.tipe || '').trim();
  if (['Pemasukan', 'Pengeluaran', 'Transfer'].indexOf(tipe) === -1) throw new Error('Tipe transaksi harus Pemasukan, Pengeluaran, atau Transfer.');
  if (toNumber(p.nominal) <= 0) throw new Error('Nominal harus lebih besar dari 0.');
  const a = String(p.akunSumber || '').trim(), b = String(p.akunTujuan || '').trim();
  if (tipe === 'Transfer') {
    if (!a || !b) throw new Error('Akun Sumber dan Akun Tujuan wajib diisi.');
    if (a === b) throw new Error('Akun Sumber dan Akun Tujuan tidak boleh sama.');
  } else if (!a && !b) throw new Error('Akun / Dompet Sumber wajib dipilih.');
  if (!String(p.dicatatOleh || '').trim()) throw new Error('Profil pencatat (Suami / Istri) wajib dipilih.');
}

export function kantongStatus(k, anggaran, realisasi, persen) {
  const by = { 'Tabungan Awal': ['Tercapai', 'On Track', 'Belum Ada'], 'Tagihan Tetap': ['Lunas', 'Sebagian', 'Belum Bayar'],
    'Keluarga & Sosial': ['Tersalurkan', 'Sebagian', 'Belum Salur'], 'Sinking Fund': ['Tercapai', 'Sebagian', 'Aman'] }[k];
  if (by) {
    if (realisasi > anggaran) return 'Over Budget';
    if (realisasi === anggaran && anggaran > 0) return by[0];
    if (realisasi > 0) return by[1];
    return by[2];
  }
  if (realisasi > anggaran) return 'Over Budget';
  if (persen >= 80) return 'Perhatian';
  return 'Aman';
}

export function computeDashboard(selectedPeriode, transactions, budgetItems, totalAkumulasiTabungan, totalSeluruhRekening) {
  const periodTx = transactions.filter(t => t.periode === selectedPeriode);
  let pemasukanPeriode = 0, pengeluaranKonsumsi = 0, tabunganPeriode = 0, transferPeriode = 0;
  const byK = {}, byPos = {}, pSI = { Suami: 0, Istri: 0, Lainnya: 0 }, cSI = { Suami: 0, Istri: 0, Lainnya: 0 }, daily = {};
  periodTx.forEach(t => {
    const nom = t.nominal || 0;
    if (t.tipe === 'Pemasukan') pemasukanPeriode += nom;
    else if (t.tipe === 'Pengeluaran' && t.kantong !== 'Tabungan Awal') {
      pengeluaranKonsumsi += nom;
      if (t.tanggal) daily[t.tanggal] = (daily[t.tanggal] || 0) + nom;
      const o = t.dicatatOleh === 'Suami' ? 'Suami' : (t.dicatatOleh === 'Istri' ? 'Istri' : 'Lainnya');
      pSI[o] += nom; cSI[o] += 1;
    } else if (t.tipe === 'Transfer') transferPeriode += nom;
    if (t.kantong === 'Tabungan Awal') tabunganPeriode += nom;
    if (t.kantong) byK[t.kantong] = (byK[t.kantong] || 0) + nom;
    if (t.pos) byPos[t.pos] = (byPos[t.pos] || 0) + nom;
  });
  const kAng = {};
  budgetItems.forEach(b => { if (KANTONG_ORDER.indexOf(b.kantong) !== -1) kAng[b.kantong] = (kAng[b.kantong] || 0) + b.anggaran; });
  let totalAlokasiGaji = 0, totalRealisasiGaji = 0;
  const kantongSummary = KANTONG_ORDER.map(k => {
    const anggaran = kAng[k] || 0, realisasi = byK[k] || 0, persen = anggaran > 0 ? realisasi / anggaran * 100 : 0;
    totalAlokasiGaji += anggaran; totalRealisasiGaji += realisasi;
    return { kantong: k, anggaran, realisasi, sisa: anggaran - realisasi, persen: Math.round(persen * 10) / 10, status: kantongStatus(k, anggaran, realisasi, persen) };
  });
  const posSummary = budgetItems.filter(b => KANTONG_ORDER.indexOf(b.kantong) !== -1).map(b => {
    const realisasi = byPos[b.pos] || 0, persen = b.anggaran > 0 ? realisasi / b.anggaran * 100 : 0;
    return { rowNum: b.rowNum, pos: b.pos, kantong: b.kantong, alokasi26: b.alokasi26, alokasi1: b.alokasi1, anggaran: b.anggaran,
      realisasi, sisa: b.anggaran - realisasi, persen: Math.round(persen * 10) / 10, status: kantongStatus(b.kantong, b.anggaran, realisasi, persen) };
  });
  const targetTabungan = kAng['Tabungan Awal'] || 0;
  const dailyTrend = Object.keys(daily).sort().map(iso => { const p = iso.split('-'); return { iso, label: p[2] + '/' + p[1], total: daily[iso] }; });
  return {
    kpi: { pemasukanPeriode, pengeluaranKonsumsi, tabunganPeriode, targetTabungan, sisaTargetTabungan: Math.max(0, targetTabungan - tabunganPeriode),
      totalAkumulasiTabungan, totalSeluruhRekening, totalAlokasiGaji, totalRealisasiGaji, sisaAlokasiGaji: totalAlokasiGaji - totalRealisasiGaji,
      persenAlokasi: totalAlokasiGaji > 0 ? Math.round(totalRealisasiGaji / totalAlokasiGaji * 1000) / 10 : 0, jumlahTransaksi: periodTx.length, transferPeriode },
    kantongSummary, posSummary, suamiIstri: { pengeluaran: pSI, count: cSI }, dailyTrend
  };
}

export function buildPosOptions(budgetItems) {
  const out = [], seen = {};
  budgetItems.forEach(b => {
    if (!b.pos || seen[b.pos]) return;
    seen[b.pos] = true;
    let tipe = 'Pengeluaran', kantong = b.kantong;
    if (b.pos === 'Gaji Tgl 26' || b.pos === 'Gaji Tgl 1' || b.pos === 'Gaji') { tipe = 'Pemasukan'; kantong = 'Pemasukan Rutin'; }
    else if (b.pos === 'Tabungan Dana Darurat' || b.pos === 'Tabungan Tujuan / Investasi') tipe = 'Transfer';
    out.push({ pos: b.pos, kantong, tipe });
  });
  if (!seen['Pemasukan Tambahan']) out.push({ pos: 'Pemasukan Tambahan', kantong: 'Pemasukan Tambahan', tipe: 'Pemasukan' });
  if (!seen['Transfer Antar Akun']) out.push({ pos: 'Transfer Antar Akun', kantong: 'Transfer Antar Akun', tipe: 'Transfer' });
  // Dana darurat: di luar anggaran bulanan (kantong "Dana Darurat" tidak masuk hitungan anggaran).
  if (!seen['Pakai Dana Darurat']) out.push({ pos: 'Pakai Dana Darurat', kantong: 'Dana Darurat', tipe: 'Pengeluaran' });
  if (!seen['Isi Ulang Dana Darurat']) out.push({ pos: 'Isi Ulang Dana Darurat', kantong: 'Dana Darurat', tipe: 'Transfer' });
  return out;
}

export function rp(n) {
  const v = Math.round(Number(n) || 0);
  return (v < 0 ? '-' : '') + 'Rp' + Math.abs(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// =====================================================================
// RENCANA ANGGARAN PER PERIODE
// Rencana { periode, status: draf|disepakati|arsip|ditutup, pos:[{pos,kantong,a26,a1}], setuju:{Suami,Istri},
//           geser:[{waktu,dari,ke,nominal,alasan,oleh}], evaluasi:{ditutup,oleh,pilihan:[{pos,sisa,tujuan}]} }
// Anggaran efektif = rencana + sisa yang dibawa dari periode lalu + geseran.
// =====================================================================
export const PLAN_BERLAKU = ['disepakati', 'arsip', 'ditutup'];
export function shiftPeriode(label, delta) {
  const [m, y] = String(label || '').split(' ');
  const i = MONTHS.indexOf(m);
  if (i < 0 || !+y) return '';
  const t = +y * 12 + i + delta;
  return MONTHS[((t % 12) + 12) % 12] + ' ' + Math.floor(t / 12);
}
export function periodeRangeIso(label) {
  const [m, y] = String(label || '').split(' ');
  const i = MONTHS.indexOf(m);
  if (i < 0 || !+y) return null;
  return { start: isoOf(+y, i, 26), end: isoOf(+y, i + 1, 25) };
}
export function planDelta(plan, prev) {
  const d = {};
  const add = (pos, n) => { d[pos] = (d[pos] || 0) + n; };
  if (prev && prev.evaluasi && prev.status === 'ditutup') (prev.evaluasi.pilihan || []).forEach(x => { if (x.tujuan === 'bawa' && x.sisa > 0) add(x.pos, x.sisa); });
  (plan.geser || []).forEach(g => { add(g.dari, -g.nominal); add(g.ke, g.nominal); });
  return d;
}
export function bawaDari(prev) {
  const b = {};
  if (prev && prev.status === 'ditutup' && prev.evaluasi) (prev.evaluasi.pilihan || []).forEach(x => { if (x.tujuan === 'bawa' && x.sisa > 0) b[x.pos] = (b[x.pos] || 0) + x.sisa; });
  return b;
}
// Pos efektif: geseran & sisa dibawa masuk ke alokasi gaji tgl 1 (atau tgl 26 bila pos itu hanya dari tgl 26).
export function planItems(plan, prev) {
  const delta = planDelta(plan, prev);
  return (plan.pos || []).map(p => {
    let a26 = toNumber(p.a26), a1 = toNumber(p.a1);
    const n = delta[p.pos] || 0;
    if (n >= 0) { if (a1 > 0 || a26 === 0) a1 += n; else a26 += n; }
    else { let k = -n; const t1 = Math.min(a1, k); a1 -= t1; k -= t1; a26 = Math.max(0, a26 - k); }
    return { pos: p.pos, kantong: p.kantong, alokasi26: a26, alokasi1: a1, anggaran: a26 + a1, rencana: toNumber(p.a26) + toNumber(p.a1), ubah: n };
  });
}
