// API Mencatat Uang di Cloudflare (D1). Protokolnya SAMA dengan Apps Script (aksi & bentuk
// jawaban), jadi aplikasi cukup mengganti alamat server. Setiap perubahan juga dikirim ke
// Apps Script di belakang layar (antrean) supaya Google Sheet tetap terisi sebagai cadangan.
import * as L from './logic.mjs';

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS transaksi (id INTEGER PRIMARY KEY AUTOINCREMENT, urut INTEGER, tanggal TEXT, tanggal_raw TEXT,
    tipe TEXT, tipe_rumus INTEGER DEFAULT 0, kantong TEXT, kantong_rumus INTEGER DEFAULT 0, pos TEXT, deskripsi TEXT,
    akun_sumber TEXT, akun_tujuan TEXT, nominal REAL, dicatat_oleh TEXT, dihapus INTEGER DEFAULT 0, dibuat TEXT, diubah TEXT)`,
  `CREATE INDEX IF NOT EXISTS transaksi_tgl ON transaksi (dihapus, tanggal)`,
  `CREATE TABLE IF NOT EXISTS rekening (baris INTEGER PRIMARY KEY, no INTEGER, nama TEXT, kategori TEXT, pemilik TEXT, saldo_awal REAL, keterangan TEXT)`,
  `CREATE TABLE IF NOT EXISTS anggaran (baris INTEGER PRIMARY KEY, pos TEXT, kantong TEXT, alokasi26 REAL, alokasi1 REAL, anggaran_tetap REAL)`,
  `CREATE TABLE IF NOT EXISTS daftar (jenis TEXT, kunci TEXT, urut INTEGER, data TEXT, PRIMARY KEY (jenis, kunci))`,
  `CREATE TABLE IF NOT EXISTS kv (kunci TEXT PRIMARY KEY, nilai TEXT)`,
  `CREATE TABLE IF NOT EXISTS permintaan (id TEXT PRIMARY KEY, waktu INTEGER)`,
  `CREATE TABLE IF NOT EXISTS antrean (id INTEGER PRIMARY KEY AUTOINCREMENT, aksi TEXT, isi TEXT, dibuat INTEGER, coba INTEGER DEFAULT 0, galat TEXT)`,
  `CREATE TABLE IF NOT EXISTS log (id INTEGER PRIMARY KEY AUTOINCREMENT, waktu TEXT, akun TEXT, peran TEXT, aksi TEXT, rincian TEXT, sebelumnya TEXT)`
];
// Kolom tambahan untuk tabel yang sudah ada (ALTER gagal bila kolom sudah ada: diabaikan).
const UPGRADES = ['ALTER TABLE transaksi ADD COLUMN periode_tetap TEXT', 'ALTER TABLE log ADD COLUMN tx_id INTEGER'];
let schemaReady = false;
export async function ensureSchema(db) {
  if (schemaReady) return;
  await db.batch(SCHEMA.map(s => db.prepare(s)));
  for (const u of UPGRADES) { try { await db.prepare(u).run(); } catch (e) {} }
  schemaReady = true;
}
export function resetSchemaFlag() { schemaReady = false; }

const WRITE_ACTIONS = ['addTransaction', 'updateTransaction', 'deleteTransaction', 'saveAccount', 'saveBudgetItem', 'setSheetActivePeriode',
  'saveTarget', 'deleteTarget', 'saveReminder', 'saveJatah', 'saveTalangan', 'settleTalangan', 'deleteTalangan', 'saveZakat', 'saveRapat',
  'saveAset', 'deleteAset', 'saveHarga', 'saveUtang', 'deleteUtang', 'bayarUtang', 'saveBerulang', 'deleteBerulang', 'tandaiBerulang',
  'savePushSub', 'deletePushSub', 'pulihkanTransaksi', 'simpanPrefNotif', 'simpanRencana', 'setujuiRencana', 'geserAnggaran', 'tutupPeriode'];
const LEAN_ACTIONS = ['addTransaction', 'updateTransaction', 'deleteTransaction'];
// Aksi yang disalin ke Google Sheet (sisanya hanya pengaturan aplikasi).
const MIRROR_ACTIONS = WRITE_ACTIONS.slice();

function staleError(msg) { const e = new Error(msg || 'Transaksi ini sudah diubah atau dihapus dari perangkat lain. Data terbaru sudah dimuat ulang, silakan cek lalu coba lagi.'); e.stale = true; return e; }
const now = () => new Date().toISOString();
const text = (v, n) => String(v === undefined || v === null ? '' : v).trim().slice(0, n || 200);
const ID_RE = /^[A-Za-z0-9_-]{8,64}$/;

// ---------- Penyimpanan ----------
export async function kvGet(db, k, fallback) {
  const r = await db.prepare('SELECT nilai FROM kv WHERE kunci = ?').bind(k).first();
  if (!r) return fallback;
  try { return JSON.parse(r.nilai); } catch (e) { return fallback; }
}
export function kvSet(db, k, v) { return db.prepare('INSERT INTO kv (kunci, nilai) VALUES (?, ?) ON CONFLICT(kunci) DO UPDATE SET nilai = excluded.nilai').bind(k, JSON.stringify(v)); }
async function listGet(db, jenis) {
  const r = await db.prepare('SELECT kunci, urut, data FROM daftar WHERE jenis = ? ORDER BY urut, kunci').bind(jenis).all();
  return (r.results || []).map(x => Object.assign(JSON.parse(x.data), { _kunci: x.kunci, _urut: x.urut }));
}
function listPut(db, jenis, kunci, urut, data) {
  const clean = Object.assign({}, data); delete clean._kunci; delete clean._urut;
  return db.prepare('INSERT INTO daftar (jenis, kunci, urut, data) VALUES (?, ?, ?, ?) ON CONFLICT(jenis, kunci) DO UPDATE SET urut = excluded.urut, data = excluded.data')
    .bind(jenis, String(kunci), urut, JSON.stringify(clean));
}
function listDel(db, jenis, kunci) { return db.prepare('DELETE FROM daftar WHERE jenis = ? AND kunci = ?').bind(jenis, String(kunci)); }

// Seluruh data mentah dalam satu kali baca (batch).
async function loadState(db) {
  const [tx, rek, ang, dft, kv] = await db.batch([
    db.prepare('SELECT * FROM transaksi WHERE dihapus = 0 ORDER BY urut, id'),
    db.prepare('SELECT * FROM rekening ORDER BY baris'),
    db.prepare('SELECT * FROM anggaran ORDER BY baris'),
    db.prepare('SELECT jenis, kunci, urut, data FROM daftar ORDER BY jenis, urut, kunci'),
    db.prepare('SELECT kunci, nilai FROM kv')
  ]);
  const lists = {};
  (dft.results || []).forEach(x => { (lists[x.jenis] = lists[x.jenis] || []).push(Object.assign(JSON.parse(x.data), { _kunci: x.kunci, _urut: x.urut })); });
  const kvm = {};
  (kv.results || []).forEach(x => { try { kvm[x.kunci] = JSON.parse(x.nilai); } catch (e) {} });
  return { tx: tx.results || [], rek: rek.results || [], ang: ang.results || [], lists, kv: kvm };
}

function budgetFrom(state) {
  const budgetItems = [], emptyBudgetSlots = [], posToKantongMap = {}, posAll = new Set(), posKantongAll = {};
  const byRow = {};
  state.ang.forEach(a => { byRow[a.baris] = a; });
  for (let row = L.ANGGARAN_ROWS[0]; row <= L.ANGGARAN_ROWS[1]; row++) {
    const a = byRow[row];
    const pos = a ? String(a.pos || '').trim() : '';
    if (!pos) { emptyBudgetSlots.push(row); continue; }
    posAll.add(pos);
    if (!Object.prototype.hasOwnProperty.call(posKantongAll, pos)) posKantongAll[pos] = String(a.kantong || '').trim();
    if (pos.toUpperCase().indexOf('TOTAL') === 0) continue;
    const alokasi26 = a.alokasi26 || 0, alokasi1 = a.alokasi1 || 0;
    const anggaran = (a.anggaran_tetap === null || a.anggaran_tetap === undefined ? alokasi26 + alokasi1 : a.anggaran_tetap) || (alokasi26 + alokasi1);
    const kantong = String(a.kantong || '').trim();
    posToKantongMap[pos] = kantong;
    budgetItems.push({ rowNum: row, pos, kantong, alokasi26, alokasi1, anggaran, realisasiSheet: 0, sisaSheet: 0 });
  }
  return { budgetItems, emptyBudgetSlots, posToKantongMap, posAll, posKantongAll };
}

// Baris transaksi D1 → bentuk yang sama dengan Code.gs.
function txView(r, B) {
  const t = {
    tanggal: r.tanggal || '', tanggalRaw: r.tanggal_raw || '', pos: r.pos || '', deskripsi: r.deskripsi || '',
    akunSumber: r.akun_sumber || '', akunTujuan: r.akun_tujuan || '', nominal: r.nominal || 0, dicatatOleh: r.dicatat_oleh || ''
  };
  t.tipe = r.tipe_rumus ? L.formulaTipe(t.pos, B.posAll) : (r.tipe || '');
  t.kantong = r.kantong_rumus ? L.formulaKantong(t.pos, B.posKantongAll) : (r.kantong || '');
  // Periode yang diisi manual di sheet (bukan rumus) dipakai apa adanya, sama seperti di sheet.
  t.periode = r.periode_tetap || (t.tanggal ? L.periodeBuku(t.tanggal) : '');
  return t;
}

export async function getAppData(db, selectedParam, extra, nowMs, preState) {
  const state = preState || await loadState(db);
  const B = budgetFrom(state);
  const all = state.tx.map(r => Object.assign({ _id: r.id }, txView(r, B)));
  // Saldo rekening: rumus SALDO_REKENING (masuk = pemasukan + transfer masuk; keluar = pengeluaran + transfer keluar).
  const masuk = {}, keluar = {};
  all.forEach(t => {
    const n = t.nominal || 0;
    if (t.tipe === 'Pemasukan') masuk[t.akunSumber] = (masuk[t.akunSumber] || 0) + n;
    if (t.tipe === 'Transfer') { masuk[t.akunTujuan] = (masuk[t.akunTujuan] || 0) + n; keluar[t.akunSumber] = (keluar[t.akunSumber] || 0) + n; }
    if (t.tipe === 'Pengeluaran') keluar[t.akunSumber] = (keluar[t.akunSumber] || 0) + n;
  });
  const accounts = [], emptyAccountSlots = [];
  let totalAkumulasiTabungan = 0, totalSeluruhRekening = 0;
  const rekByRow = {};
  state.rek.forEach(a => { rekByRow[a.baris] = a; });
  for (let row = L.REKENING_ROWS[0]; row <= L.REKENING_ROWS[1]; row++) {
    const a = rekByRow[row];
    const nama = a ? String(a.nama || '').trim() : '';
    if (!nama) { emptyAccountSlots.push(row); continue; }
    const mm = masuk[nama] || 0, mk = keluar[nama] || 0, saldoAkhir = (a.saldo_awal || 0) + mm - mk;
    totalSeluruhRekening += saldoAkhir;
    if (String(a.kategori || '').toLowerCase() === 'tabungan') totalAkumulasiTabungan += saldoAkhir;
    accounts.push({ rowNum: row, no: a.no || (row - L.REKENING_ROWS[0] + 1), nama, kategori: a.kategori || '', pemilik: a.pemilik || '',
      saldoAwal: a.saldo_awal || 0, mutasiMasuk: mm, mutasiKeluar: mk, saldoAkhir, keterangan: a.keterangan || '' });
  }

  const today = L.todayIso(nowMs);
  const currentCycle = L.periodeBuku(today);
  const active = state.kv.periode_aktif || currentCycle;
  const periodeSet = { [active]: true, [currentCycle]: true };
  (state.kv.periode_daftar || []).forEach(p => { periodeSet[p] = true; });
  const transactions = all.map((t, i) => {
    if (t.periode) periodeSet[t.periode] = true;
    const v = Object.assign({ rowNum: t._id, fp: L.fingerprint(t), no: i + 1 }, t);
    v.tanggalDisplay = t.tanggal ? L.displayDate(t.tanggal) : t.tanggalRaw;
    v.statusValidasi = L.statusValidasi(t);
    delete v._id; delete v.tanggalRaw;
    return v;
  });
  const periodes = Object.keys(periodeSet).filter(p => p && L.periodeSortKey(p) > 0).sort((a, b) => L.periodeSortKey(b) - L.periodeSortKey(a));
  // Tanpa pilihan: selalu periode berjalan sesuai tanggal hari ini (bukan periode aktif di sheet yang bisa tertinggal).
  const selectedPeriode = selectedParam && periodeSet[selectedParam] ? selectedParam : currentCycle;
  const plans = plansOf(state);
  const EB = effectiveBudget(B, plans, selectedPeriode);
  const dashboard = L.computeDashboard(selectedPeriode, transactions, EB, totalAkumulasiTabungan, totalSeluruhRekening);
  const nowIdx = L.periodeIndex(currentCycle);
  const thisYear = +today.slice(0, 4);
  const sent = transactions.filter(t => {
    if (t.periode === selectedPeriode) return true;
    const idx = L.periodeIndex(t.periode);
    if (!idx) return true;
    const yr = Math.floor(idx / 12);
    if (yr < 2000 || yr > thisYear + 1) return true;
    return idx > nowIdx - L.LOAD_PERIODS && idx <= nowIdx + 1;
  });
  const lists = state.lists;
  const targets = (lists.target || []).map((t, i) => ({ row: i + 2, nama: t.nama, nominal: t.nominal, tenggat: t.tenggat || '', rekening: t.rekening || '' }));
  const reminders = {};
  (lists.tagihan || []).forEach(t => { reminders[t._kunci] = t.hari; });
  const jatah = {};
  (lists.jatah || []).forEach(t => { if (t.suami > 0 || t.istri > 0) jatah[t._kunci] = { suami: t.suami, istri: t.istri }; });
  const strip = x => { const o = Object.assign({}, x); delete o._kunci; delete o._urut; return o; };
  return Object.assign({
    ok: true, backend: 'cloudflare', spreadsheetName: state.kv.nama_spreadsheet || 'Mencatat Uang', activePeriodeSheet: active, selectedPeriode, periodes,
    accounts, emptyAccountSlots, budgetItems: EB, emptyBudgetSlots: B.emptyBudgetSlots, posToKantongMap: B.posToKantongMap,
    kantongList: L.KANTONG_ORDER.slice(), posOptions: L.buildPosOptions(EB.concat(B.budgetItems)), transactions: sent,
    rencana: rencanaInfo(plans, today, selectedPeriode),
    transaksiInfo: { total: transactions.length, dikirim: sent.length, periodeDimuat: L.LOAD_PERIODS, kapasitas: L.CATATAN_CAPACITY,
      terpakai: transactions.length, persenTerpakai: Math.round(transactions.length / L.CATATAN_CAPACITY * 1000) / 10 },
    dashboard, targets, reminders, jatah,
    talangan: (lists.talangan || []).map(strip), cadangan: state.kv.cadangan_terakhir || null, zakat: state.kv.zakat || null,
    rapat: state.kv.rapat || {}, aset: (lists.aset || []).map(strip), harga: state.kv.harga || null, utang: (lists.utang || []).map(strip),
    berulang: state.kv.berulang || []
  }, extra || {});
}

// ---------- Transaksi ----------
async function findTx(db, rowNum, fp) {
  if (!fp) throw new Error('Halaman aplikasi masih versi lama. Muat ulang halaman (refresh), lalu coba lagi.');
  const state = await loadState(db);
  const B = budgetFrom(state);
  const id = parseInt(rowNum, 10);
  const pick = state.tx.find(r => r.id === id);
  if (pick && L.fingerprint(txView(pick, B)) === fp) return { row: pick, view: txView(pick, B), B };
  const matches = state.tx.filter(r => L.fingerprint(txView(r, B)) === fp);
  if (matches.length === 1) return { row: matches[0], view: txView(matches[0], B), B };
  throw staleError();
}
function txColumns(p, B) {
  const tipe = text(p.tipe), kantong = text(p.kantong), pos = text(p.pos);
  const mode = L.writeMode(pos, tipe, kantong, B.posToKantongMap);
  return { tanggal: L.parseIso(p.tanggal), tipe, tipe_rumus: mode.useFormulaTipe ? 1 : 0, kantong, kantong_rumus: mode.useFormulaKantong ? 1 : 0, pos,
    deskripsi: text(p.deskripsi, 500), akun_sumber: text(p.akunSumber), akun_tujuan: tipe === 'Transfer' ? text(p.akunTujuan) : '',
    nominal: L.toNumber(p.nominal), dicatat_oleh: text(p.dicatatOleh, 40) };
}
function txLogText(v) {
  return [v.tanggal || v.tanggalRaw, v.pos, v.deskripsi, L.rp(v.nominal), v.akunSumber + (v.akunTujuan ? ' → ' + v.akunTujuan : ''), v.dicatatOleh].filter(String).join(' · ');
}

// ---------- Aksi tulis ----------
const handlers = {
  async addTransaction(db, req, ctx) {
    const p = req.payload; L.validateTx(p);
    const B = budgetFrom(await loadState(db));
    const c = txColumns(p, B);
    const dibuat = now();
    // Disimpan bersama log & salinan dalam satu batch (satu kali bolak-balik ke D1).
    ctx.preStmts = [db.prepare(`INSERT INTO transaksi (urut, tanggal, tanggal_raw, tipe, tipe_rumus, kantong, kantong_rumus, pos, deskripsi, akun_sumber, akun_tujuan, nominal, dicatat_oleh, dibuat, diubah)
      VALUES ((SELECT COALESCE(MAX(urut), 0) + 1 FROM transaksi), ?, '', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(c.tanggal, c.tipe, c.tipe_rumus, c.kantong, c.kantong_rumus, c.pos, c.deskripsi,
      c.akun_sumber, c.akun_tujuan, c.nominal, c.dicatat_oleh, dibuat, dibuat)];
    ctx.txIdSql = { dibuat, nominal: c.nominal };
    ctx.log = { rincian: [p.tanggal, p.tipe, p.pos, p.deskripsi, L.rp(p.nominal), text(p.akunSumber) + (p.akunTujuan ? ' → ' + p.akunTujuan : ''), p.dicatatOleh].filter(String).join(' · ') };
    ctx.mirror = { action: 'addTransaction', payload: p };
    return p.selectedPeriode || L.periodeBuku(c.tanggal);
  },
  async updateTransaction(db, req, ctx) {
    const p = req.payload; L.validateTx(p);
    const found = await findTx(db, p.rowNum, p.fp);
    const c = txColumns(p, found.B);
    await db.prepare(`UPDATE transaksi SET tanggal = ?, tanggal_raw = '', periode_tetap = NULL, tipe = ?, tipe_rumus = ?, kantong = ?, kantong_rumus = ?, pos = ?, deskripsi = ?, akun_sumber = ?,
      akun_tujuan = ?, nominal = ?, dicatat_oleh = ?, diubah = ? WHERE id = ?`).bind(c.tanggal, c.tipe, c.tipe_rumus, c.kantong, c.kantong_rumus, c.pos, c.deskripsi,
      c.akun_sumber, c.akun_tujuan, c.nominal, c.dicatat_oleh, now(), found.row.id).run();
    ctx.txId = found.row.id;
    ctx.log = { rincian: [p.tanggal, p.tipe, p.pos, p.deskripsi, L.rp(p.nominal), text(p.akunSumber) + (p.akunTujuan ? ' → ' + p.akunTujuan : ''), p.dicatatOleh].filter(String).join(' · '),
      sebelumnya: txLogText(found.view) };
    ctx.mirror = { action: 'updateTransaction', payload: Object.assign({}, p, { rowNum: 0, fp: L.fingerprint(found.view) }) };
    return p.selectedPeriode || L.periodeBuku(c.tanggal);
  },
  async deleteTransaction(db, req, ctx) {
    const found = await findTx(db, req.rowNum, req.fp);
    await db.prepare('UPDATE transaksi SET dihapus = 1, diubah = ? WHERE id = ?').bind(now(), found.row.id).run();
    ctx.txId = found.row.id;
    ctx.log = { rincian: 'dihapus', sebelumnya: txLogText(found.view) };
    ctx.mirror = { action: 'deleteTransaction', rowNum: 0, fp: L.fingerprint(found.view), selectedPeriode: req.selectedPeriode };
    return req.selectedPeriode;
  },
  // Kembalikan transaksi dari tempat sampah (juga dikembalikan ke Google Sheet).
  async pulihkanTransaksi(db, req, ctx) {
    const id = parseInt(req.payload && req.payload.id, 10);
    const r = await db.prepare('SELECT * FROM transaksi WHERE id = ? AND dihapus = 1').bind(id).first();
    if (!r) throw staleError('Transaksi ini sudah dikembalikan atau tidak ada lagi.');
    await db.prepare('UPDATE transaksi SET dihapus = 0, diubah = ? WHERE id = ?').bind(now(), id).run();
    const B = budgetFrom(await loadState(db));
    const v = txView(r, B);
    ctx.txId = id;
    ctx.log = { rincian: 'dikembalikan: ' + txLogText(v) };
    ctx.mirror = { action: 'addTransaction', payload: { tanggal: v.tanggal, tipe: v.tipe, kantong: v.kantong, pos: v.pos, deskripsi: v.deskripsi,
      akunSumber: v.akunSumber, akunTujuan: v.akunTujuan, nominal: v.nominal, dicatatOleh: v.dicatatOleh } };
    return (req.payload && req.payload.selectedPeriode) || v.periode;
  },
  async saveAccount(db, req, ctx) {
    const p = req.payload;
    const nama = text(p.nama), kategori = text(p.kategori), pemilik = text(p.pemilik);
    if (!nama) throw new Error('Nama Rekening / Dompet wajib diisi.');
    if (!kategori) throw new Error('Kategori Akun wajib dipilih.');
    if (!pemilik) throw new Error('Pemilik Akun wajib dipilih.');
    let row = parseInt(p.rowNum, 10);
    if (isNaN(row) || row < L.REKENING_ROWS[0] || row > L.REKENING_ROWS[1]) {
      const used = new Set(((await db.prepare("SELECT baris FROM rekening WHERE TRIM(COALESCE(nama, '')) <> ''").all()).results || []).map(r => r.baris));
      row = -1;
      for (let r = L.REKENING_ROWS[0]; r <= L.REKENING_ROWS[1]; r++) if (!used.has(r)) { row = r; break; }
      if (row === -1) throw new Error('Slot rekening maksimal 12 akun sudah penuh.');
    }
    const old = await db.prepare('SELECT no FROM rekening WHERE baris = ?').bind(row).first();
    await db.prepare('INSERT INTO rekening (baris, no, nama, kategori, pemilik, saldo_awal, keterangan) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(baris) DO UPDATE SET nama = excluded.nama, kategori = excluded.kategori, pemilik = excluded.pemilik, saldo_awal = excluded.saldo_awal, keterangan = excluded.keterangan')
      .bind(row, old && old.no ? old.no : row - L.REKENING_ROWS[0] + 1, nama, kategori, pemilik, L.toNumber(p.saldoAwal), text(p.keterangan)).run();
    ctx.mirror = { action: 'saveAccount', payload: Object.assign({}, p, { rowNum: row }) };
    return p.selectedPeriode;
  },
  async saveBudgetItem(db, req, ctx) {
    const p = req.payload;
    const pos = text(p.pos), kantong = text(p.kantong), a26 = L.toNumber(p.alokasi26), a1 = L.toNumber(p.alokasi1);
    if (!pos) throw new Error('Nama Pos Anggaran wajib diisi.');
    if (!kantong) throw new Error('Kantong Digital wajib dipilih.');
    if (a26 < 0 || a1 < 0) throw new Error('Nominal alokasi tidak boleh negatif.');
    const kini = L.periodeBuku(L.todayIso());
    const planKini = (await listGet(db, 'rencana')).find(x => x._kunci === kini);
    if (planKini && L.PLAN_BERLAKU.indexOf(planKini.status) !== -1) throw new Error('Anggaran ' + kini + ' sudah terkunci oleh rencana. Pakai "Geser anggaran", atau ubah lewat rencana periode berikutnya.');
    let row = parseInt(p.rowNum, 10);
    if (isNaN(row) || row < L.ANGGARAN_ROWS[0] || row > L.ANGGARAN_ROWS[1]) {
      const used = new Set(((await db.prepare("SELECT baris FROM anggaran WHERE TRIM(COALESCE(pos, '')) <> ''").all()).results || []).map(r => r.baris));
      row = -1;
      for (let r = L.ANGGARAN_ROWS[0]; r <= L.ANGGARAN_ROWS[1]; r++) if (!used.has(r)) { row = r; break; }
      if (row === -1) throw new Error('Slot Pos Anggaran di ANGGARAN_GAJIAN sudah penuh.');
    }
    await db.prepare('INSERT INTO anggaran (baris, pos, kantong, alokasi26, alokasi1, anggaran_tetap) VALUES (?, ?, ?, ?, ?, NULL) ON CONFLICT(baris) DO UPDATE SET pos = excluded.pos, kantong = excluded.kantong, alokasi26 = excluded.alokasi26, alokasi1 = excluded.alokasi1')
      .bind(row, pos, kantong, a26, a1).run();
    ctx.mirror = { action: 'saveBudgetItem', payload: Object.assign({}, p, { rowNum: row }) };
    return p.selectedPeriode;
  },
  async setSheetActivePeriode(db, req, ctx) {
    if (!L.periodeSortKey(req.periode)) throw new Error('Format periode tidak valid: ' + req.periode);
    await kvSet(db, 'periode_aktif', req.periode).run();
    ctx.mirror = { action: 'setSheetActivePeriode', periode: req.periode };
    return req.periode;
  },
  async saveTarget(db, req, ctx) {
    const p = req.payload || {};
    const nama = text(p.nama), nominal = L.toNumber(p.nominal), tenggat = text(p.tenggat), rekening = text(p.rekening);
    if (!nama) throw new Error('Nama target wajib diisi.');
    if (nominal <= 0) throw new Error('Nominal target harus lebih dari 0.');
    if (tenggat && !/^\d{4}-\d{2}$/.test(tenggat)) throw new Error('Format tenggat tidak valid.');
    if (!rekening) throw new Error('Pilih rekening tempat target ini ditabung.');
    const list = await listGet(db, 'target');
    const row = parseInt(p.row, 10);
    const at = !isNaN(row) && row >= 2 && row - 2 < list.length ? list[row - 2] : null;
    const kunci = at ? at._kunci : 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const urut = at ? at._urut : (list.length ? list[list.length - 1]._urut + 1 : 1);
    await listPut(db, 'target', kunci, urut, { nama, nominal, tenggat, rekening, dibuat: at ? at.dibuat : now() }).run();
    ctx.mirror = { action: 'saveTarget', payload: Object.assign({}, p, { row: at ? row : list.length + 2 }) };
    return p.selectedPeriode;
  },
  async deleteTarget(db, req, ctx) {
    const p = req.payload || {};
    const list = await listGet(db, 'target');
    const row = parseInt(p.row, 10);
    const at = !isNaN(row) && row >= 2 ? list[row - 2] : null;
    if (!at) throw new Error('Target tidak ditemukan.');
    if (at.nama !== text(p.nama)) throw staleError('Target ini sudah berubah dari perangkat lain. Data terbaru sudah dimuat ulang.');
    await listDel(db, 'target', at._kunci).run();
    ctx.mirror = { action: 'deleteTarget', payload: p };
    return p.selectedPeriode;
  },
  async saveReminder(db, req, ctx) {
    const p = req.payload || {};
    const pos = text(p.pos), day = parseInt(p.hari, 10);
    if (!pos) throw new Error('Pos tagihan wajib diisi.');
    if (!isNaN(day) && (day < 1 || day > 31)) throw new Error('Tanggal jatuh tempo harus 1–31.');
    if (isNaN(day)) await listDel(db, 'tagihan', pos).run();
    else {
      const ex = (await listGet(db, 'tagihan')).find(x => x._kunci === pos);
      await listPut(db, 'tagihan', pos, ex ? ex._urut : Date.now(), { hari: day }).run();
    }
    ctx.mirror = { action: 'saveReminder', payload: p };
    return p.selectedPeriode;
  },
  async saveJatah(db, req, ctx) {
    const p = req.payload || {};
    const pos = text(p.pos), suami = L.toNumber(p.suami), istri = L.toNumber(p.istri);
    if (!pos) throw new Error('Pos anggaran wajib diisi.');
    if (suami < 0 || istri < 0) throw new Error('Jatah tidak boleh negatif.');
    if (suami === 0 && istri === 0) await listDel(db, 'jatah', pos).run();
    else {
      const ex = (await listGet(db, 'jatah')).find(x => x._kunci === pos);
      await listPut(db, 'jatah', pos, ex ? ex._urut : Date.now(), { suami, istri }).run();
    }
    ctx.mirror = { action: 'saveJatah', payload: p };
    return p.selectedPeriode;
  },
  async saveTalangan(db, req, ctx) {
    const p = req.payload || {};
    const id = text(p.id), untuk = text(p.untuk), nominal = L.toNumber(p.nominal), tanggal = L.parseIso(p.tanggal);
    if (!ID_RE.test(id)) throw new Error('ID talangan tidak valid.');
    if (!untuk) throw new Error('Isi nama orang yang ditalangi.');
    if (nominal <= 0) throw new Error('Nominal talangan harus lebih dari 0.');
    if (!tanggal) throw new Error('Tanggal talangan tidak valid.');
    const ex = (await listGet(db, 'talangan')).find(x => x._kunci === id);
    await listPut(db, 'talangan', id, ex ? ex._urut : Date.now(), { id, tanggal, untuk, keterangan: text(p.keterangan), nominal,
      status: ex ? ex.status : 'Belum', tanggalLunas: ex ? ex.tanggalLunas : '', dicatatOleh: text(p.dicatatOleh) }).run();
    ctx.mirror = { action: 'saveTalangan', payload: p };
    return p.selectedPeriode;
  },
  async settleTalangan(db, req, ctx) {
    const p = req.payload || {};
    const ex = (await listGet(db, 'talangan')).find(x => x._kunci === text(p.id));
    if (!ex) throw staleError('Talangan ini sudah dihapus dari perangkat lain. Data terbaru sudah dimuat ulang.');
    ex.status = 'Lunas'; ex.tanggalLunas = L.parseIso(p.tanggal) || L.todayIso();
    await listPut(db, 'talangan', ex._kunci, ex._urut, ex).run();
    ctx.mirror = { action: 'settleTalangan', payload: p };
    return p.selectedPeriode;
  },
  async deleteTalangan(db, req, ctx) {
    const p = req.payload || {};
    await listDel(db, 'talangan', text(p.id)).run();
    ctx.mirror = { action: 'deleteTalangan', payload: p };
    return p.selectedPeriode;
  },
  async saveZakat(db, req, ctx) {
    const p = req.payload;
    if (!p) throw new Error('Data zakat kosong.');
    const num = (v, label) => { const n = L.toNumber(v); if (n < 0 || !isFinite(n)) throw new Error(label + ' tidak boleh negatif.'); return n; };
    const out = { hargaEmas: num(p.hargaEmas, 'Harga emas'), bagiBersama: Math.max(0, Math.min(100, Math.round(L.toNumber(p.bagiBersama === undefined ? 50 : p.bagiBersama)))),
      piutang: p.piutang !== false, orang: {}, diubah: L.todayIso() };
    ['Suami', 'Istri'].forEach(peran => {
      const o = (p.orang && p.orang[peran]) || {};
      const haul = text(o.haulMulai);
      if (haul && !/^\d{4}-\d{2}-\d{2}$/.test(haul)) throw new Error('Tanggal awal haul ' + peran + ' tidak valid.');
      out.orang[peran] = { emasGram: num(o.emasGram, 'Emas ' + peran), hartaLain: num(o.hartaLain, 'Harta lain ' + peran), utang: num(o.utang, 'Utang ' + peran),
        haulMulai: haul, dibayar: /^\d{4}-\d{2}-\d{2}$/.test(String(o.dibayar || '')) ? String(o.dibayar) : '' };
    });
    await kvSet(db, 'zakat', out).run();
    ctx.mirror = { action: 'saveZakat', payload: p };
    return p.selectedPeriode;
  },
  async saveRapat(db, req, ctx) {
    const p = req.payload || {};
    const periode = text(p.periode);
    if (!L.periodeIndex(periode)) throw new Error('Periode rapat tidak valid.');
    const d = p.data || {};
    const pair = (o, fn) => { o = o || {}; return { Suami: fn(o.Suami), Istri: fn(o.Istri) }; };
    const rec = { tanggal: L.todayIso(), mood: pair(d.mood, v => ['lega', 'cukup', 'biasa', 'cemas'].indexOf(v) === -1 ? '' : v),
      tebak: pair(d.tebak, v => { const n = L.toNumber(v); return isFinite(n) ? n : 0; }), apresiasi: pair(d.apresiasi, v => text(v, 300)),
      rencana: (Array.isArray(d.rencana) ? d.rencana : []).map(v => text(v, 300)).filter(String).slice(0, 5),
      evaluasi: (Array.isArray(d.evaluasi) ? d.evaluasi : []).slice(0, 5).map(v => v === true) };
    const all = await kvGet(db, 'rapat', {});
    all[periode] = rec;
    const kept = {};
    Object.keys(all).sort((a, b) => L.periodeIndex(b) - L.periodeIndex(a)).slice(0, 12).forEach(k => { kept[k] = all[k]; });
    await kvSet(db, 'rapat', kept).run();
    ctx.mirror = { action: 'saveRapat', payload: p };
    return p.selectedPeriode || periode;
  },
  async saveAset(db, req, ctx) {
    const p = req.payload || {};
    const id = text(p.id), jenis = text(p.jenis).toLowerCase(), nama = text(p.nama, 120);
    const jumlah = L.toNumber(p.jumlah), modal = L.toNumber(p.modal), nilai = L.toNumber(p.nilai);
    const kadar = jenis === 'emas' ? (L.toNumber(p.kadar) || 24) : '';
    const tanggal = L.parseIso(p.tanggal);
    if (!ID_RE.test(id)) throw new Error('ID aset tidak valid.');
    if (['investasi', 'emas', 'valas'].indexOf(jenis) === -1) throw new Error('Jenis aset tidak dikenal.');
    if (!nama) throw new Error('Isi nama aset.');
    if (modal < 0 || nilai < 0 || jumlah < 0) throw new Error('Angka tidak boleh negatif.');
    if (jenis !== 'investasi' && !(jumlah > 0)) throw new Error(jenis === 'emas' ? 'Isi berat emas (gram).' : 'Isi jumlah mata uang asing.');
    if (jenis === 'emas' && (kadar < 1 || kadar > 24)) throw new Error('Kadar emas 1–24 karat.');
    if (!tanggal) throw new Error('Tanggal tidak valid.');
    const ex = (await listGet(db, 'aset')).find(x => x._kunci === id);
    await listPut(db, 'aset', id, ex ? ex._urut : Date.now(), { id, jenis, nama, rincian: text(p.rincian, 60), jumlah, kadar: jenis === 'emas' ? kadar : 24, modal,
      nilai: jenis === 'investasi' ? (nilai || modal) : 0, tanggal, tujuan: text(p.tujuan, 120), dicatatOleh: text(p.dicatatOleh) }).run();
    ctx.mirror = { action: 'saveAset', payload: p };
    return p.selectedPeriode;
  },
  async deleteAset(db, req, ctx) {
    const p = req.payload || {};
    await listDel(db, 'aset', text(p.id)).run();
    ctx.mirror = { action: 'deleteAset', payload: p };
    return p.selectedPeriode;
  },
  async saveHarga(db, req, ctx) {
    const p = req.payload || {};
    const clean = (o, re) => { const out = {}; Object.keys(o || {}).slice(0, 20).forEach(k => { const key = String(k).trim().slice(0, 30); const n = L.toNumber(o[k]); if (key && re.test(key) && n > 0) out[key] = n; }); return out; };
    const sel = L.toNumber(p.selisihJual);
    await kvSet(db, 'harga', { emas: clean(p.emas, /^[A-Za-z0-9 .&'-]+$/), kurs: clean(p.kurs, /^[A-Z]{3}$/), selisihJual: sel >= 0 && sel <= 20 ? sel : 1.5, diubah: L.todayIso() }).run();
    ctx.mirror = { action: 'saveHarga', payload: p };
    return p.selectedPeriode;
  },
  async saveUtang(db, req, ctx) {
    const p = req.payload || {};
    const id = text(p.id), nama = text(p.nama, 120), total = L.toNumber(p.total), cicilan = L.toNumber(p.cicilan), dibayar = L.toNumber(p.dibayar);
    const hari = Math.round(L.toNumber(p.hari)), mulai = L.parseIso(p.mulai);
    if (!ID_RE.test(id)) throw new Error('ID utang tidak valid.');
    if (!nama) throw new Error('Isi nama utang.');
    if (!(total > 0)) throw new Error('Isi total yang harus dibayar.');
    if (cicilan < 0 || dibayar < 0) throw new Error('Angka tidak boleh negatif.');
    if (dibayar > total) throw new Error('Yang sudah dibayar melebihi total utang.');
    if (hari && (hari < 1 || hari > 31)) throw new Error('Tanggal jatuh tempo 1–31.');
    if (!mulai) throw new Error('Tanggal mulai tidak valid.');
    const ex = (await listGet(db, 'utang')).find(x => x._kunci === id);
    await listPut(db, 'utang', id, ex ? ex._urut : Date.now(), { id, nama, pemberi: text(p.pemberi, 80), total, cicilan, hari: hari || 0, mulai, dibayar,
      bunga: L.toNumber(p.bunga) || 0, jenisBunga: text(p.jenisBunga, 20), pokok: L.toNumber(p.pokok) || 0, dicatatOleh: text(p.dicatatOleh) }).run();
    ctx.mirror = { action: 'saveUtang', payload: p };
    return p.selectedPeriode;
  },
  async deleteUtang(db, req, ctx) {
    const p = req.payload || {};
    await listDel(db, 'utang', text(p.id)).run();
    ctx.mirror = { action: 'deleteUtang', payload: p };
    return p.selectedPeriode;
  },
  async bayarUtang(db, req, ctx) {
    const p = req.payload || {};
    const ex = (await listGet(db, 'utang')).find(x => x._kunci === text(p.id));
    if (!ex) throw staleError('Utang ini sudah dihapus dari perangkat lain. Data terbaru sudah dimuat ulang.');
    const nominal = L.toNumber(p.nominal);
    if (!(nominal > 0)) throw new Error('Isi jumlah pembayaran.');
    ex.dibayar = Math.min(ex.total, ex.dibayar + nominal);
    await listPut(db, 'utang', ex._kunci, ex._urut, ex).run();
    ctx.mirror = { action: 'bayarUtang', payload: p };
    return p.selectedPeriode;
  },
  async saveBerulang(db, req, ctx) {
    const p = req.payload || {};
    const id = text(p.id), t = p.template || {}, hari = Math.round(L.toNumber(p.hari)), nominal = L.toNumber(t.nominal);
    if (!ID_RE.test(id)) throw new Error('ID transaksi rutin tidak valid.');
    if (['Pemasukan', 'Pengeluaran', 'Transfer'].indexOf(String(t.tipe || '')) === -1) throw new Error('Jenis transaksi tidak valid.');
    if (!text(t.pos)) throw new Error('Pilih pos anggaran.');
    if (!(nominal > 0)) throw new Error('Nominal harus lebih dari 0.');
    if (!(hari >= 1 && hari <= 31)) throw new Error('Tanggal rutin 1–31.');
    const item = { id, hari, aktif: p.aktif !== false, terakhir: /^\d{4}-\d{2}$/.test(String(p.terakhir || '')) ? String(p.terakhir) : '',
      template: { tipe: t.tipe, kantong: text(t.kantong, 120), pos: text(t.pos, 120), deskripsi: text(t.deskripsi, 120), akunSumber: text(t.akunSumber, 120),
        akunTujuan: text(t.akunTujuan, 120), nominal, dicatatOleh: text(t.dicatatOleh, 20) } };
    const list = (await kvGet(db, 'berulang', [])).filter(x => x.id !== id);
    if (list.length >= 25) throw new Error('Maksimal 25 transaksi rutin.');
    list.push(item); list.sort((a, b) => a.hari - b.hari);
    await kvSet(db, 'berulang', list).run();
    ctx.mirror = { action: 'saveBerulang', payload: p };
    return p.selectedPeriode;
  },
  async deleteBerulang(db, req, ctx) {
    const p = req.payload || {};
    await kvSet(db, 'berulang', (await kvGet(db, 'berulang', [])).filter(x => x.id !== text(p.id))).run();
    ctx.mirror = { action: 'deleteBerulang', payload: p };
    return p.selectedPeriode;
  },
  async tandaiBerulang(db, req, ctx) {
    const p = req.payload || {};
    const bulan = String(p.bulan || '');
    if (!/^\d{4}-\d{2}$/.test(bulan)) throw new Error('Bulan tidak valid.');
    const list = await kvGet(db, 'berulang', []);
    const item = list.find(x => x.id === text(p.id));
    if (!item) throw staleError('Transaksi rutin ini sudah dihapus dari perangkat lain.');
    if (!item.terakhir || item.terakhir < bulan) item.terakhir = bulan;
    await kvSet(db, 'berulang', list).run();
    ctx.mirror = { action: 'tandaiBerulang', payload: p };
    return p.selectedPeriode;
  },
  async savePushSub(db, req, ctx) {
    const p = req.payload || {}, sub = p.sub || {}, keys = sub.keys || {}, endpoint = String(sub.endpoint || '');
    if (!/^https:\/\/[A-Za-z0-9.-]+\//.test(endpoint) || endpoint.length > 600) throw new Error('Alamat notifikasi tidak valid.');
    if (!/^[A-Za-z0-9_-]{80,100}$/.test(String(keys.p256dh || '')) || !/^[A-Za-z0-9_-]{16,30}$/.test(String(keys.auth || ''))) throw new Error('Kunci notifikasi tidak valid.');
    const subs = (await kvGet(db, 'push_subs', [])).filter(x => x.endpoint !== endpoint);
    subs.push({ endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth }, peran: text(p.peran, 20), dibuat: L.todayIso() });
    await kvSet(db, 'push_subs', subs.slice(-10)).run();
    ctx.reply = { ok: true, terdaftar: subs.slice(-10).length };
    ctx.mirror = { action: 'savePushSub', payload: p };
  },
  async simpanPrefNotif(db, req, ctx) {
    const p = req.payload || {};
    const pref = { besar: Math.max(0, Math.min(100000000, Math.round(Number(p.besar) || 0))), amplop: p.amplop !== false, rekap: p.rekap !== false };
    await kvSet(db, 'notif_pref', pref).run();
    ctx.reply = { ok: true, pref };
  },
  async deletePushSub(db, req, ctx) {
    const p = req.payload || {};
    const subs = (await kvGet(db, 'push_subs', [])).filter(x => x.endpoint !== String(p.endpoint || ''));
    await kvSet(db, 'push_subs', subs).run();
    ctx.reply = { ok: true, terdaftar: subs.length };
    ctx.mirror = { action: 'deletePushSub', payload: p };
  }
};

// ---------- PIN ----------
async function checkPin(db, env, pin, known) {
  const f = (known && known.pin_gagal) || (known ? { n: 0, sampai: 0 } : await kvGet(db, 'pin_gagal', { n: 0, sampai: 0 }));
  if (f.n >= 10 && Date.now() < f.sampai) return { ok: false, unauthorized: true, locked: true, message: 'Terlalu banyak PIN salah. Aplikasi dikunci sementara, coba lagi sekitar 15 menit lagi.' };
  if (!env.APP_PIN) return { ok: false, message: 'PIN aplikasi belum diatur di Cloudflare (Secret APP_PIN).' };
  if (String(pin || '').trim() !== String(env.APP_PIN).trim()) {
    const n = (Date.now() < f.sampai ? f.n : 0) + 1;
    await kvSet(db, 'pin_gagal', { n, sampai: Date.now() + 15 * 60 * 1000 }).run();
    const left = 10 - n;
    return { ok: false, unauthorized: true, message: left > 0 ? 'PIN salah. Sisa ' + left + ' percobaan sebelum dikunci sementara.' : 'Terlalu banyak PIN salah. Aplikasi dikunci sementara, coba lagi sekitar 15 menit lagi.' };
  }
  if (f.n) await kvSet(db, 'pin_gagal', { n: 0, sampai: 0 }).run();
  return null;
}

// ---------- Antrean salinan ke Google Sheet ----------
export async function flushMirror(env) {
  if (!env.GAS_URL || !env.PUSH_TOKEN) return { sent: 0 };
  const db = env.DB;
  const jobs = (await db.prepare('SELECT id, aksi, isi FROM antrean ORDER BY id LIMIT 25').all()).results || [];
  if (!jobs.length) return { sent: 0 };
  let res;
  try {
    const r = await fetch(env.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow',
      body: JSON.stringify({ action: 'mirrorBatch', token: env.PUSH_TOKEN, jobs: jobs.map(j => Object.assign({ id: j.id, action: j.aksi }, JSON.parse(j.isi))) }) });
    res = await r.json();
  } catch (e) {
    await db.prepare('UPDATE antrean SET coba = coba + 1, galat = ? WHERE id = ?').bind(String(e.message || e).slice(0, 300), jobs[0].id).run();
    return { sent: 0, error: String(e.message || e) };
  }
  if (!res || !res.ok) {
    await db.prepare('UPDATE antrean SET coba = coba + 1, galat = ? WHERE id = ?').bind(String((res && res.message) || 'gagal').slice(0, 300), jobs[0].id).run();
    return { sent: 0, error: res && res.message };
  }
  const done = (res.hasil || []).filter(h => h.selesai).map(h => h.id);
  const stmts = done.map(id => db.prepare('DELETE FROM antrean WHERE id = ?').bind(id));
  (res.hasil || []).filter(h => h.catatan).forEach(h => stmts.push(db.prepare('INSERT INTO log (waktu, akun, peran, aksi, rincian, sebelumnya) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(now(), '(salinan sheet)', '-', 'mirror#' + h.id, String(h.catatan).slice(0, 500), '')));
  const stuck = (res.hasil || []).find(h => !h.selesai);
  if (stuck) stmts.push(db.prepare('UPDATE antrean SET coba = coba + 1, galat = ? WHERE id = ?').bind(String(stuck.catatan || 'gagal').slice(0, 300), stuck.id));
  if (res.cadangan) stmts.push(kvSet(db, 'cadangan_terakhir', res.cadangan));
  if (stmts.length) await db.batch(stmts);
  return { sent: done.length };
}

// ---------- Impor sekali dari Google Sheet ----------
async function importFromSheet(env) {
  const r = await fetch(env.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow',
    body: JSON.stringify({ action: 'exportAll', token: env.PUSH_TOKEN }) });
  const x = await r.json();
  if (!x || !x.ok) throw new Error((x && x.message) || 'Gagal mengambil data dari Google Sheet.');
  return importData(env.DB, x.data);
}
export async function importData(db, d) {
  const stmts = ['DELETE FROM transaksi', 'DELETE FROM rekening', 'DELETE FROM anggaran', 'DELETE FROM daftar', 'DELETE FROM antrean',
    "DELETE FROM kv WHERE kunci NOT IN ('pin_gagal')"].map(s => db.prepare(s));
  (d.catatan || []).forEach(c => stmts.push(db.prepare(`INSERT INTO transaksi (urut, tanggal, tanggal_raw, periode_tetap, tipe, tipe_rumus, kantong, kantong_rumus, pos, deskripsi, akun_sumber, akun_tujuan, nominal, dicatat_oleh, dibuat, diubah)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(c.baris, L.parseIso(c.tanggal), L.parseIso(c.tanggal) ? '' : text(c.tanggal), L.periodeSortKey(c.periodeTetap) ? c.periodeTetap : null, text(c.tipe), c.tipeRumus ? 1 : 0,
    text(c.kantong), c.kantongRumus ? 1 : 0, text(c.pos), text(c.deskripsi, 500), text(c.akunSumber), text(c.akunTujuan), L.toNumber(c.nominal), text(c.dicatatOleh, 40), now(), now())));
  (d.rekening || []).forEach(a => stmts.push(db.prepare('INSERT INTO rekening (baris, no, nama, kategori, pemilik, saldo_awal, keterangan) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(a.baris, L.toNumber(a.no) || null, text(a.nama), text(a.kategori), text(a.pemilik), L.toNumber(a.saldoAwal), text(a.keterangan))));
  (d.anggaran || []).forEach(a => stmts.push(db.prepare('INSERT INTO anggaran (baris, pos, kantong, alokasi26, alokasi1, anggaran_tetap) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(a.baris, text(a.pos), text(a.kantong), L.toNumber(a.alokasi26), L.toNumber(a.alokasi1), a.anggaranRumus ? null : L.toNumber(a.anggaran))));
  (d.targets || []).forEach((t, i) => stmts.push(listPut(db, 'target', 'imp' + (i + 1), i + 1, { nama: t.nama, nominal: t.nominal, tenggat: t.tenggat, rekening: t.rekening, dibuat: '' })));
  Object.keys(d.reminders || {}).forEach((pos, i) => stmts.push(listPut(db, 'tagihan', pos, i + 1, { hari: d.reminders[pos] })));
  Object.keys(d.jatah || {}).forEach((pos, i) => stmts.push(listPut(db, 'jatah', pos, i + 1, d.jatah[pos])));
  (d.talangan || []).forEach((t, i) => stmts.push(listPut(db, 'talangan', t.id, i + 1, t)));
  (d.aset || []).forEach((t, i) => stmts.push(listPut(db, 'aset', t.id, i + 1, t)));
  (d.utang || []).forEach((t, i) => stmts.push(listPut(db, 'utang', t.id, i + 1, t)));
  const kvs = { periode_aktif: d.periodeAktif, periode_daftar: d.periodeDaftar || [], nama_spreadsheet: d.namaSpreadsheet, zakat: d.zakat, rapat: d.rapat || {},
    harga: d.harga, berulang: d.berulang || [], push_subs: d.pushSubs || [], cadangan_terakhir: d.cadangan, diimpor: now() };
  Object.keys(kvs).forEach(k => { if (kvs[k] !== undefined && kvs[k] !== null) stmts.push(kvSet(db, k, kvs[k])); });
  await db.batch(stmts);
  return { transaksi: (d.catatan || []).length, rekening: (d.rekening || []).length, anggaran: (d.anggaran || []).length };
}

// ---------- Pintu masuk API ----------
// ---------- Rencana anggaran per periode ----------
function plansOf(state) {
  const m = {};
  (state.lists.rencana || []).forEach(x => { const o = Object.assign({}, x); delete o._kunci; delete o._urut; m[x._kunci] = o; });
  return m;
}
function effectiveBudget(B, plans, per) {
  const plan = plans[per];
  if (!plan || L.PLAN_BERLAKU.indexOf(plan.status) === -1) return B.budgetItems;
  const rowOf = {};
  B.budgetItems.forEach(b => { rowOf[b.pos] = b.rowNum; });
  return L.planItems(plan, plans[L.shiftPeriode(per, -1)]).map(x => Object.assign({ rowNum: rowOf[x.pos] || null, realisasiSheet: 0, sisaSheet: 0 }, x));
}
function rencanaInfo(plans, today, selected) {
  const kini = L.periodeBuku(today);
  const want = [L.shiftPeriode(kini, -1), kini, L.shiftPeriode(kini, 1), selected, L.shiftPeriode(selected, -1)];
  const data = {};
  want.forEach(p => { if (p && plans[p]) data[p] = plans[p]; });
  return { kini, berikut: L.shiftPeriode(kini, 1), lalu: L.shiftPeriode(kini, -1), hariIni: today, data,
    daftar: Object.keys(plans).map(p => ({ periode: p, status: plans[p].status })).sort((a, b) => L.periodeIndex(b.periode) - L.periodeIndex(a.periode)) };
}
const PERAN = ['Suami', 'Istri'];
const POS_KANTONG = L.KANTONG_ORDER.concat(['Pemasukan Rutin']);
function cleanPlanPos(list) {
  if (!Array.isArray(list) || !list.length) throw new Error('Rencana belum berisi pos.');
  const seen = {};
  return list.slice(0, 40).map(x => {
    const pos = text(x.pos, 80), kantong = text(x.kantong, 60);
    const a26 = Math.round(L.toNumber(x.a26)), a1 = Math.round(L.toNumber(x.a1));
    if (!pos) throw new Error('Nama pos tidak boleh kosong.');
    if (seen[pos.toLowerCase()]) throw new Error('Pos "' + pos + '" tertulis dua kali.');
    seen[pos.toLowerCase()] = true;
    if (POS_KANTONG.indexOf(kantong) === -1) throw new Error('Kantong untuk pos "' + pos + '" tidak valid.');
    if (a26 < 0 || a1 < 0) throw new Error('Nominal pos "' + pos + '" tidak boleh negatif.');
    return { pos, kantong, a26, a1 };
  });
}
function planSum(plan) {
  const inc = { a26: 0, a1: 0 }, out = { a26: 0, a1: 0 };
  (plan.pos || []).forEach(p => { const t = p.kantong === 'Pemasukan Rutin' ? inc : out; t.a26 += p.a26 || 0; t.a1 += p.a1 || 0; });
  return { inc, out };
}
function oneLine(plan) {
  const s = planSum(plan);
  return (plan.pos || []).length + ' pos · gaji tgl 26 ' + L.rp(s.inc.a26) + ' → ' + L.rp(s.out.a26) + ' · gaji tgl 1 ' + L.rp(s.inc.a1) + ' → ' + L.rp(s.out.a1);
}
function started(per, today) { const r = L.periodeRangeIso(per); return r && today >= r.start; }
function ended(per, today) { const r = L.periodeRangeIso(per); return r && today > r.end; }
async function savePlan(db, per, plan) { await listPut(db, 'rencana', per, 0, plan).run(); }
function catat(ctx, per, aksi, oleh, rincian) {
  ctx.mirror = { action: 'catatRencana', payload: { periode: per, aksi, oleh: oleh || '', rincian } };
  ctx.log = { rincian: per + ' · ' + aksi + (oleh ? ' (' + oleh + ')' : '') + ' · ' + rincian };
}
// Terapkan anggaran efektif periode berjalan ke tabel ANGGARAN (D1) & salin ke sheet: hanya baris yang berubah.
async function terapkan(db, plans, per, B) {
  const plan = plans[per];
  const items = L.planItems(plan, plans[L.shiftPeriode(per, -1)]);
  const rows = (await db.prepare('SELECT * FROM anggaran ORDER BY baris').all()).results || [];
  const byPos = {}, used = new Set();
  rows.forEach(r => { const p = String(r.pos || '').trim(); if (p) { byPos[p] = r; used.add(r.baris); } });
  const jobs = [], stmts = [];
  const put = (baris, pos, kantong, a26, a1) => {
    stmts.push(db.prepare('INSERT INTO anggaran (baris, pos, kantong, alokasi26, alokasi1, anggaran_tetap) VALUES (?, ?, ?, ?, ?, NULL) ON CONFLICT(baris) DO UPDATE SET pos = excluded.pos, kantong = excluded.kantong, alokasi26 = excluded.alokasi26, alokasi1 = excluded.alokasi1, anggaran_tetap = NULL')
      .bind(baris, pos, kantong, a26, a1));
    jobs.push({ rowNum: baris, pos, kantong, alokasi26: a26, alokasi1: a1 });
  };
  const inPlan = new Set(items.map(x => x.pos));
  items.forEach(x => {
    const r = byPos[x.pos];
    if (r) { if (r.kantong !== x.kantong || L.toNumber(r.alokasi26) !== x.alokasi26 || L.toNumber(r.alokasi1) !== x.alokasi1) put(r.baris, x.pos, x.kantong, x.alokasi26, x.alokasi1); }
    else {
      let row = -1;
      for (let i = L.ANGGARAN_ROWS[0]; i <= L.ANGGARAN_ROWS[1]; i++) if (!used.has(i)) { row = i; break; }
      if (row === -1) throw new Error('Slot pos di ANGGARAN_GAJIAN sudah penuh (maks ' + (L.ANGGARAN_ROWS[1] - L.ANGGARAN_ROWS[0] + 1) + ' pos).');
      used.add(row); put(row, x.pos, x.kantong, x.alokasi26, x.alokasi1);
    }
  });
  Object.keys(byPos).forEach(p => { const r = byPos[p]; if (!inPlan.has(p) && (L.toNumber(r.alokasi26) || L.toNumber(r.alokasi1))) put(r.baris, p, r.kantong, 0, 0); });
  plan.diterapkan = now();
  stmts.push(listPut(db, 'rencana', per, 0, plan));
  const t = Date.now().toString(36);
  jobs.forEach((j, i) => stmts.push(db.prepare('INSERT INTO antrean (aksi, isi, dibuat) VALUES (?, ?, ?)')
    .bind('saveBudgetItem', JSON.stringify({ requestId: 'mjr' + t + i, payload: j }), Date.now())));
  await db.batch(stmts);
  return jobs.length;
}
// Dari jadwal: periode aktif di sheet ikut maju ke periode berjalan (tgl 26), lalu disalin ke Google Sheet.
export async function majukanPeriodeAktif(env) {
  const db = env.DB;
  if (!(await kvGet(db, 'aktif', false))) return { maju: false };
  const kini = L.periodeBuku(L.todayIso());
  const lama = await kvGet(db, 'periode_aktif', '');
  if (lama === kini || (lama && L.periodeIndex(lama) > L.periodeIndex(kini))) return { maju: false };
  const t = Date.now().toString(36);
  await db.batch([kvSet(db, 'periode_aktif', kini),
    db.prepare('INSERT INTO antrean (aksi, isi, dibuat) VALUES (?, ?, ?)').bind('setSheetActivePeriode', JSON.stringify({ requestId: 'mjp' + t + kini.replace(/\W/g, ''), periode: kini }), Date.now()),
    db.prepare('INSERT INTO log (waktu, akun, peran, aksi, rincian, sebelumnya) VALUES (?, ?, ?, ?, ?, ?)').bind(now(), '(otomatis)', '-', 'setSheetActivePeriode', (lama || '-') + ' → ' + kini, '')]);
  return { maju: true, dari: lama, ke: kini };
}
// Dari jadwal: rencana yang sudah disepakati diterapkan saat periodenya dimulai (26).
export async function terapkanRencanaTerjadwal(env) {
  const db = env.DB;
  if (!(await kvGet(db, 'aktif', false))) return { diterapkan: 0 };
  const state = await loadState(db);
  const plans = plansOf(state);
  const per = L.periodeBuku(L.todayIso());
  const plan = plans[per];
  if (!plan || plan.status !== 'disepakati' || plan.diterapkan) return { diterapkan: 0 };
  const n = await terapkan(db, plans, per, budgetFrom(state));
  return { diterapkan: n };
}
function realisasiPos(state, B, per) {
  const m = {};
  state.tx.forEach(r => { const t = txView(r, B); if (t.periode === per && t.tipe !== 'Pemasukan') m[t.pos] = (m[t.pos] || 0) + (t.nominal || 0); });
  return m;
}
const rencanaHandlers = {
  async simpanRencana(db, req, ctx) {
    const p = req.payload || {};
    const per = text(p.periode, 20), today = L.todayIso();
    if (!L.periodeRangeIso(per)) throw new Error('Periode rencana tidak valid.');
    if (L.periodeIndex(per) < L.periodeIndex(L.periodeBuku(today))) throw new Error('Periode ' + per + ' sudah lewat.');
    const state = await loadState(db);
    const plans = plansOf(state);
    const old = plans[per];
    if (old && L.PLAN_BERLAKU.indexOf(old.status) !== -1 && started(per, today)) throw new Error('Anggaran ' + per + ' sudah berjalan & terkunci. Pakai "Geser anggaran" untuk memindahkan antar pos.');
    const plan = Object.assign({ periode: per, dibuat: now(), geser: [] }, old || {}, { pos: cleanPlanPos(p.pos), status: 'draf', setuju: {}, diubah: now(), diubahOleh: text(p.oleh, 10) });
    if (old && old.status === 'arsip') plan.geser = old.geser || [];
    await savePlan(db, per, plan);
    catat(ctx, per, old && old.status === 'disepakati' ? 'Diubah (perlu disetujui ulang)' : (old ? 'Draf diubah' : 'Disusun'), plan.diubahOleh, oneLine(plan));
    ctx.notif = [{ untuk: lawan(plan.diubahOleh), pesan: { tag: 'rencana', title: 'Rencana anggaran ' + per + ' ' + (old ? 'diubah' : 'disusun') + (plan.diubahOleh ? ' oleh ' + plan.diubahOleh : ''), body: 'Cek di tab Anggaran lalu ketuk Setuju bila sudah cocok.' } }];
    return p.selectedPeriode;
  },
  async setujuiRencana(db, req, ctx) {
    const p = req.payload || {};
    const per = text(p.periode, 20), peran = text(p.peran, 10), today = L.todayIso();
    if (PERAN.indexOf(peran) === -1) throw new Error('Pilih Suami atau Istri.');
    const state = await loadState(db);
    const plans = plansOf(state);
    const plan = plans[per];
    if (!plan) throw staleError('Rencana ' + per + ' tidak ditemukan.');
    if (plan.status !== 'draf') throw staleError('Rencana ' + per + ' sudah disepakati.');
    if (p.diubah && plan.diubah !== p.diubah) throw staleError('Rencana ' + per + ' baru saja diubah. Cek lagi sebelum menyetujui.');
    plan.setuju = Object.assign({}, plan.setuju, { [peran]: now() });
    const both = PERAN.every(x => plan.setuju[x]);
    const stmts = [];
    if (both) {
      plan.status = 'disepakati'; plan.disepakati = now();
      // Bekukan anggaran periode sebelumnya yang belum punya rencana, supaya sejarah tidak berubah.
      const B = budgetFrom(state);
      const pers = new Set((state.kv.periode_daftar || []).concat(state.tx.map(r => txView(r, B).periode)).concat([L.periodeBuku(today)]));
      pers.forEach(x => {
        if (!x || plans[x] || !L.periodeIndex(x) || L.periodeIndex(x) >= L.periodeIndex(per)) return;
        const arsip = { periode: x, status: 'arsip', dibuat: now(), geser: [], setuju: {}, pos: B.budgetItems.map(b => ({ pos: b.pos, kantong: b.kantong, a26: b.alokasi26, a1: b.alokasi1 })) };
        plans[x] = arsip; stmts.push(listPut(db, 'rencana', x, 0, arsip));
      });
    }
    plans[per] = plan;
    stmts.push(listPut(db, 'rencana', per, 0, plan));
    await db.batch(stmts);
    if (both && started(per, today)) await terapkan(db, plans, per);
    catat(ctx, per, both ? 'Disepakati berdua' : 'Disetujui', peran, oneLine(plan));
    ctx.notif = [{ untuk: lawan(peran), pesan: both
      ? { tag: 'rencana', title: 'Rencana anggaran ' + per + ' disepakati ✓', body: 'Berlaku mulai ' + L.displayDate(L.periodeRangeIso(per).start) + '. Bismillah, semoga istiqamah 🤲' }
      : { tag: 'rencana', title: peran + ' sudah setuju rencana ' + per, body: 'Giliranmu mengecek & menyetujui di tab Anggaran.' } }];
    return p.selectedPeriode;
  },
  async geserAnggaran(db, req, ctx) {
    const p = req.payload || {};
    const per = text(p.periode, 20), today = L.todayIso();
    const dari = text(p.dari, 80), ke = text(p.ke, 80), alasan = text(p.alasan, 200), oleh = text(p.oleh, 10);
    const nominal = Math.round(L.toNumber(p.nominal));
    const state = await loadState(db);
    const plans = plansOf(state);
    const plan = plans[per];
    if (!plan || ['disepakati', 'arsip'].indexOf(plan.status) === -1) throw new Error('Periode ' + per + ' belum punya rencana yang disepakati.');
    if (!started(per, today) || ended(per, today)) throw new Error('Geser anggaran hanya untuk periode yang sedang berjalan.');
    if (!dari || !ke || dari === ke) throw new Error('Pilih pos asal dan pos tujuan yang berbeda.');
    if (!(nominal > 0)) throw new Error('Isi nominal yang digeser.');
    if (alasan.length < 3) throw new Error('Tulis alasan menggeser anggaran.');
    const items = L.planItems(plan, plans[L.shiftPeriode(per, -1)]);
    const a = items.find(x => x.pos === dari), b = items.find(x => x.pos === ke);
    if (!a || !b) throw staleError('Pos tidak ada di rencana ' + per + '.');
    if (a.kantong === 'Pemasukan Rutin' || b.kantong === 'Pemasukan Rutin') throw new Error('Pos pemasukan tidak bisa digeser.');
    if (nominal > a.anggaran) throw new Error('Anggaran ' + dari + ' hanya ' + L.rp(a.anggaran) + '.');
    plan.geser = (plan.geser || []).concat([{ waktu: now(), dari, ke, nominal, alasan, oleh }]);
    plans[per] = plan;
    await savePlan(db, per, plan);
    if (per === L.periodeBuku(today)) await terapkan(db, plans, per);
    catat(ctx, per, 'Geser anggaran', oleh, L.rp(nominal) + ' dari ' + dari + ' ke ' + ke + ' — ' + alasan);
    ctx.notif = [{ untuk: lawan(oleh), pesan: { tag: 'geser', title: 'Anggaran digeser ' + L.rp(nominal) + (oleh ? ' oleh ' + oleh : ''), body: dari + ' → ' + ke + ': ' + alasan } }];
    return p.selectedPeriode || per;
  },
  async tutupPeriode(db, req, ctx) {
    const p = req.payload || {};
    const per = text(p.periode, 20), oleh = text(p.oleh, 10), today = L.todayIso();
    const state = await loadState(db);
    const plans = plansOf(state);
    const plan = plans[per];
    if (!plan || ['disepakati', 'arsip'].indexOf(plan.status) === -1) throw staleError('Periode ' + per + ' sudah ditutup atau belum punya rencana.');
    if (!ended(per, today)) throw new Error('Periode ' + per + ' belum selesai.');
    const B = budgetFrom(state);
    const real = realisasiPos(state, B, per);
    const pick = {};
    (Array.isArray(p.pilihan) ? p.pilihan : []).forEach(x => { pick[text(x.pos, 80)] = x.tujuan === 'bawa' ? 'bawa' : 'tabung'; });
    const items = L.planItems(plan, plans[L.shiftPeriode(per, -1)]);
    const pilihan = items.filter(x => x.kantong !== 'Pemasukan Rutin' && x.kantong !== 'Tabungan Awal').map(x => {
      const sisa = x.anggaran - (real[x.pos] || 0);
      return { pos: x.pos, anggaran: x.anggaran, terpakai: real[x.pos] || 0, sisa, tujuan: sisa > 0 ? (pick[x.pos] || 'tabung') : '' };
    });
    plan.status = 'ditutup';
    plan.evaluasi = { ditutup: now(), oleh, pilihan };
    plans[per] = plan;
    await savePlan(db, per, plan);
    const kini = L.periodeBuku(today), next = plans[kini];
    if (next && next.status === 'disepakati' && L.shiftPeriode(kini, -1) === per && started(kini, today)) await terapkan(db, plans, kini);
    const bawa = pilihan.filter(x => x.tujuan === 'bawa').reduce((s, x) => s + x.sisa, 0), tabung = pilihan.filter(x => x.tujuan === 'tabung').reduce((s, x) => s + x.sisa, 0);
    const lewat = pilihan.filter(x => x.sisa < 0);
    catat(ctx, per, 'Ditutup & dievaluasi', oleh, 'dibawa ' + L.rp(bawa) + ' · ditabung ' + L.rp(tabung) + (lewat.length ? ' · lewat: ' + lewat.map(x => x.pos + ' ' + L.rp(-x.sisa)).join(', ') : ''));
    ctx.reply = Object.assign(await getAppData(db, p.selectedPeriode || null), { evaluasi: { bawa, tabung } });
  }
};
function lawan(peran) { return peran === 'Suami' ? 'Istri' : peran === 'Istri' ? 'Suami' : null; }

// Untuk bot Telegram: rujukan transaksi (id + sidik jari) supaya bisa dibatalkan.
export async function txRef(db, id) {
  const r = await db.prepare('SELECT * FROM transaksi WHERE id = ? AND dihapus = 0').bind(id).first();
  if (!r) return null;
  const B = budgetFrom(await loadState(db));
  const v = txView(r, B);
  return { rowNum: r.id, fp: L.fingerprint(v), view: v };
}
// Dipasang index.mjs: pengaturan bot Telegram dari aplikasi (butuh PIN).
let TELEGRAM_ADMIN = null;
export function setTelegramAdmin(fn) { TELEGRAM_ADMIN = fn; }

// Dipasang index.mjs: notifikasi pintar setelah transaksi dicatat (pengeluaran besar, amplop 80%).
let SETELAH_TULIS = null;
export function setSetelahTulis(fn) { SETELAH_TULIS = fn; }

// Tabel dibuat/ditambah kolom hanya bila memang belum ada (bukan di setiap permintaan): hemat 3 kali bolak-balik ke D1.
export async function handleApi(req, env, ctx) {
  const action = String(req.action || '').trim();
  if (action === 'authConfig') return { ok: true, google: false, clientId: '', pinAllowed: true, backend: 'cloudflare' };
  // Kolom baru setelah pembaruan dipasang di belakang layar sekali per isolate (tidak menunda jawaban).
  if (!schemaReady && ctx && ctx.waitUntil) ctx.waitUntil(ensureSchema(env.DB).catch(() => {}));
  let out;
  try { out = await handleApiInner(req, env, ctx, action); }
  catch (e) { out = { ok: false, message: e && e.message ? e.message : String(e) }; }
  // Database baru (tabel belum ada) → buat lalu ulangi. Kolom hilang hanya diulang untuk permintaan baca, supaya tulis tidak dobel.
  const msg = (out && out.ok === false && out.message) || '';
  if (/no such table/i.test(msg) || (/no such column|has no column/i.test(msg) && WRITE_ACTIONS.indexOf(action) === -1)) {
    resetSchemaFlag();
    await ensureSchema(env.DB);
    out = await handleApiInner(req, env, ctx, action);
  }
  return out;
}
async function handleApiInner(req, env, ctx, action) {
  const started = Date.now();
  const db = env.DB;
  const reqCtx = {};
  try {
    // Buka aplikasi: satu kali baca D1 (data + PIN salah + status aktif sekaligus).
    let state = null, known, dupe = false;
    const rid0 = String(req.requestId || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64);
    if (action === 'getAppData') { state = await loadState(db); known = state.kv; }
    else {
      // Satu kali bolak-balik: status PIN & aktif, plus cek permintaan dobel.
      const [kvr, dup] = await db.batch([db.prepare("SELECT kunci, nilai FROM kv WHERE kunci IN ('pin_gagal', 'aktif')"),
        db.prepare('SELECT id FROM permintaan WHERE id = ?').bind(rid0.length >= 8 ? rid0 : '-')]);
      known = {}; (kvr.results || []).forEach(x => { try { known[x.kunci] = JSON.parse(x.nilai); } catch (e) {} });
      dupe = rid0.length >= 8 && (dup.results || []).length > 0;
    }
    const denied = await checkPin(db, env, req.pin, known);
    if (denied) return denied;
    // Belum/tidak lagi dialihkan: HP yang masih memakai alamat Cloudflare diarahkan kembali ke Google Sheet,
    // supaya data tidak bercabang. (izinkanNonaktif dipakai layar pindah untuk mengecek angka.)
    const guarded = action === 'getAppData' || WRITE_ACTIONS.indexOf(action) !== -1;
    if (guarded && !req.izinkanNonaktif && !known.aktif) {
      return { ok: false, kembali: true, message: 'Aplikasi sedang memakai Google Sheet.' };
    }
    if (action === 'getAppData') return await getAppData(db, req.selectedPeriode || null, { serverMs: Date.now() - started }, undefined, state);
    if (action === 'statusCloudflare') {
      const q = await db.prepare('SELECT COUNT(*) AS n, MIN(dibuat) AS lama FROM antrean').first();
      return { ok: true, aktif: Boolean(await kvGet(db, 'aktif', false)), diimpor: await kvGet(db, 'diimpor', ''), antrean: q ? q.n : 0, antreanSejak: q ? q.lama : null };
    }
    if (/^telegram[A-Z]/.test(action)) return TELEGRAM_ADMIN ? await TELEGRAM_ADMIN(env, action, req.payload || {}) : { ok: false, message: 'Bot Telegram belum tersedia.' };
    if (action === 'tempatSampah') return await trash(db);
    if (action === 'ringkasanTag') return await tagSummary(db);
    if (action === 'prefNotif') return { ok: true, pref: Object.assign({ besar: 500000, amplop: true, rekap: true }, await kvGet(db, 'notif_pref', {})) };
    if (action === 'riwayatTransaksi') return await txHistory(db, req.payload || {});
    if (action === 'cariTransaksi') return await searchTx(db, req.payload || {});
    if (action === 'laporanTahunan') return await yearly(db, req.payload || {});
    if (action === 'imporDariSheet') {
      if ((await kvGet(db, 'aktif', false)) && !(req.payload && req.payload.paksa)) throw new Error('Aplikasi sudah memakai Cloudflare. Impor ulang akan menimpa data yang lebih baru.');
      const info = await importFromSheet(env);
      return await getAppData(db, req.selectedPeriode || null, { impor: info });
    }
    if (action === 'aktifkanCloudflare' || action === 'kembaliKeSheet') {
      const on = action === 'aktifkanCloudflare';
      const r = await fetch(env.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow',
        body: JSON.stringify({ action: 'setBackend', token: env.PUSH_TOKEN, url: on ? (req.apiUrl || '') : '' }) });
      const x = await r.json();
      if (!x || !x.ok) throw new Error((x && x.message) || 'Apps Script menolak.');
      await kvSet(db, 'aktif', on).run();
      return { ok: true, aktif: on };
    }
    if (WRITE_ACTIONS.indexOf(action) === -1) return { ok: false, message: 'Aksi tidak dikenali: ' + action };

    const lean = req.lean === true && LEAN_ACTIONS.indexOf(action) !== -1;
    const reply = async per => lean ? { ok: true, lean: true } : await getAppData(db, per || null);
    const rid = String(req.requestId || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64);
    if (dupe) {
      return Object.assign(await reply(req.selectedPeriode || (req.payload && req.payload.selectedPeriode)), { duplicateIgnored: true });
    }
    const per = await (handlers[action] || rencanaHandlers[action])(db, req, reqCtx);
    const stmts = (reqCtx.preStmts || []).slice();
    const preN = stmts.length;
    if (rid.length >= 8) stmts.push(db.prepare('INSERT OR IGNORE INTO permintaan (id, waktu) VALUES (?, ?)').bind(rid, Date.now()));
    stmts.push(db.prepare('DELETE FROM permintaan WHERE waktu < ?').bind(Date.now() - 6 * 3600 * 1000));
    // Transaksi baru (dimasukkan di batch yang sama): id-nya dibaca dengan subkueri supaya log tetap tertaut.
    stmts.push(reqCtx.txIdSql
      ? db.prepare("INSERT INTO log (waktu, akun, peran, aksi, rincian, sebelumnya, tx_id) VALUES (?, ?, ?, ?, ?, ?, (SELECT MAX(id) FROM transaksi WHERE dibuat = ? AND nominal = ?))")
        .bind(now(), '(PIN keluarga)', '-', action, (reqCtx.log && reqCtx.log.rincian) || summarize(req), (reqCtx.log && reqCtx.log.sebelumnya) || '', reqCtx.txIdSql.dibuat, reqCtx.txIdSql.nominal)
      : db.prepare('INSERT INTO log (waktu, akun, peran, aksi, rincian, sebelumnya, tx_id) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .bind(now(), '(PIN keluarga)', '-', action, (reqCtx.log && reqCtx.log.rincian) || summarize(req), (reqCtx.log && reqCtx.log.sebelumnya) || '', reqCtx.txId || null));
    if (reqCtx.mirror && MIRROR_ACTIONS.indexOf(action) !== -1) {
      stmts.push(db.prepare('INSERT INTO antrean (aksi, isi, dibuat) VALUES (?, ?, ?)').bind(reqCtx.mirror.action || action,
        JSON.stringify(Object.assign({ requestId: 'mj' + (rid || Date.now().toString(36)) }, reqCtx.mirror, { action: undefined })), Date.now()));
    }
    const res = await db.batch(stmts);
    if (preN && reqCtx.txIdSql && res[0] && res[0].meta) reqCtx.txId = res[0].meta.last_row_id;
    if (reqCtx.mirror && ctx && ctx.waitUntil) ctx.waitUntil(flushMirror(env).catch(() => {}));
    if (SETELAH_TULIS && (action === 'addTransaction' || reqCtx.notif) && ctx && ctx.waitUntil) ctx.waitUntil(SETELAH_TULIS(env, action, req.payload, reqCtx.notif).catch(() => {}));
    const out = reqCtx.reply || await reply(per);
    if (action === 'addTransaction' && reqCtx.txId) out.txId = reqCtx.txId;
    out.serverMs = Date.now() - started;
    return out;
  } catch (err) {
    const res = { ok: false, message: err && err.message ? err.message : String(err) };
    if (err && err.stale) { res.stale = true; res.data = await getAppData(db, req.selectedPeriode || (req.payload && req.payload.selectedPeriode) || null); }
    return res;
  }
}
function summarize(req) {
  const p = req.payload || {};
  if (p && Object.keys(p).length) return [p.nama || p.pos || p.untuk || '', p.nominal ? L.rp(p.nominal) : '', p.id || ''].filter(String).join(' · ');
  return req.periode || '';
}


// ---------- Fitur D1: tempat sampah, riwayat, pencarian, laporan tahunan ----------
function viewOut(r, B) {
  const v = txView(r, B);
  return { id: r.id, tanggal: v.tanggal, tanggalDisplay: v.tanggal ? L.displayDate(v.tanggal) : v.tanggalRaw, periode: v.periode, tipe: v.tipe, kantong: v.kantong,
    pos: v.pos, deskripsi: v.deskripsi, akunSumber: v.akunSumber, akunTujuan: v.akunTujuan, nominal: v.nominal, dicatatOleh: v.dicatatOleh, diubah: r.diubah, dibuat: r.dibuat };
}
async function trash(db) {
  const B = budgetFrom(await loadState(db));
  const since = new Date(Date.now() - 30 * 86400000).toISOString();
  const rows = (await db.prepare('SELECT * FROM transaksi WHERE dihapus = 1 AND diubah >= ? ORDER BY diubah DESC LIMIT 100').bind(since).all()).results || [];
  return { ok: true, items: rows.map(r => viewOut(r, B)) };
}
async function txHistory(db, p) {
  const id = parseInt(p.id, 10);
  const r = await db.prepare('SELECT * FROM transaksi WHERE id = ?').bind(id).first();
  if (!r) return { ok: false, message: 'Transaksi tidak ditemukan.' };
  const logs = (await db.prepare('SELECT waktu, aksi, rincian, sebelumnya FROM log WHERE tx_id = ? ORDER BY id').bind(id).all()).results || [];
  return { ok: true, dibuat: r.dibuat, diubah: r.diubah, dihapus: Boolean(r.dihapus), diimpor: !logs.some(l => l.aksi === 'addTransaction'), log: logs };
}
async function searchTx(db, p) {
  const state = await loadState(db);
  const B = budgetFrom(state);
  const q = String(p.q || '').trim().toLowerCase();
  const words = q.split(/\s+/).filter(Boolean);
  const dari = L.parseIso(p.dari), sampai = L.parseIso(p.sampai);
  let rows = state.tx.map(r => Object.assign(viewOut(r, B), { _v: txView(r, B) }));
  rows = rows.filter(t => {
    if (dari && (!t.tanggal || t.tanggal < dari)) return false;
    if (sampai && (!t.tanggal || t.tanggal > sampai)) return false;
    if (p.akun && t.akunSumber !== p.akun && t.akunTujuan !== p.akun) return false;
    if (p.pos && t.pos !== p.pos) return false;
    if (p.oleh && t.dicatatOleh !== p.oleh) return false;
    if (p.tipe && t.tipe !== p.tipe) return false;
    if (words.length) {
      const hay = [t.deskripsi, t.pos, t.kantong, t.akunSumber, t.akunTujuan].join(' ').toLowerCase();
      if (!words.every(w => hay.indexOf(w) !== -1)) return false;
    }
    return true;
  });
  rows.sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || '') || b.id - a.id);
  const sum = tipe => rows.filter(t => t.tipe === tipe).reduce((x, t) => x + (t.nominal || 0), 0);
  const perPeriode = {};
  rows.forEach(t => { if (t.periode && t.tipe === 'Pengeluaran') perPeriode[t.periode] = (perPeriode[t.periode] || 0) + (t.nominal || 0); });
  const items = rows.slice(0, 200).map(t => { const o = Object.assign({ rowNum: t.id, fp: L.fingerprint(t._v) }, t); delete o._v; return o; });
  return { ok: true, jumlah: rows.length, items, total: { pengeluaran: sum('Pengeluaran'), pemasukan: sum('Pemasukan'), transfer: sum('Transfer') },
    perPeriode: Object.keys(perPeriode).sort((a, b) => L.periodeIndex(a) - L.periodeIndex(b)).map(k => ({ periode: k, total: perPeriode[k] })) };
}
async function yearly(db, p) {
  const state = await loadState(db);
  const B = budgetFrom(state);
  const all = state.tx.map(r => txView(r, B)).filter(t => t.periode && L.periodeIndex(t.periode));
  const years = Array.from(new Set(all.map(t => +t.periode.split(' ')[1]))).filter(y => y >= 2000).sort((a, b) => b - a);
  const isTab = t => t.kantong === 'Tabungan Awal' || t.pos === 'Isi Ulang Dana Darurat';
  const bucket = () => ({ masuk: 0, keluar: 0, tabung: 0, darurat: 0, n: 0 });
  const byPer = {}, byPosYear = {}, byKantongYear = {};
  all.forEach(t => {
    const b = byPer[t.periode] = byPer[t.periode] || bucket();
    const y = t.periode.split(' ')[1];
    const n = t.nominal || 0;
    b.n++;
    if (t.tipe === 'Pemasukan') b.masuk += n;
    else if (isTab(t)) b.tabung += n;
    else if (t.tipe === 'Pengeluaran') {
      b.keluar += n;
      if (t.pos === 'Pakai Dana Darurat') b.darurat += n;
      else {
        (byPosYear[y] = byPosYear[y] || {})[t.pos] = (byPosYear[y][t.pos] || 0) + n;
        (byKantongYear[y] = byKantongYear[y] || {})[t.kantong || 'Lainnya'] = (byKantongYear[y][t.kantong || 'Lainnya'] || 0) + n;
      }
    }
  });
  // Saldo semua rekening di akhir tiap periode (akurat: saldo awal + semua arus sampai tanggal itu).
  const names = new Set(state.rek.filter(a => String(a.nama || '').trim()).map(a => String(a.nama).trim()));
  const awal = state.rek.reduce((x, a) => x + (String(a.nama || '').trim() ? (a.saldo_awal || 0) : 0), 0);
  const eff = t => {
    const n = t.nominal || 0;
    if (t.tipe === 'Pemasukan') return names.has(t.akunSumber) ? n : 0;
    if (t.tipe === 'Pengeluaran') return names.has(t.akunSumber) ? -n : 0;
    if (t.tipe === 'Transfer') return (names.has(t.akunTujuan) ? n : 0) - (names.has(t.akunSumber) ? n : 0);
    return 0;
  };
  const dated = all.filter(t => t.tanggal).sort((a, b) => a.tanggal.localeCompare(b.tanggal));
  const kas = {};
  years.forEach(y => L.MONTHS.forEach((m, i) => {
    const end = L.isoOf(y, i + 1, 25);
    kas[m + ' ' + y] = awal + dated.filter(t => t.tanggal <= end).reduce((x, t) => x + eff(t), 0);
  }));
  return { ok: true, tahun: years, periode: byPer, posPerTahun: byPosYear, kantongPerTahun: byKantongYear, kasAkhir: kas, hariIni: L.todayIso() };
}

async function tagSummary(db) {
  const state = await loadState(db);
  const B = budgetFrom(state);
  const m = {};
  state.tx.forEach(r => {
    const t = txView(r, B);
    const tags = Array.from(new Set((String(t.deskripsi || '').match(/#[A-Za-z0-9_\-]{2,30}/g) || []).map(x => x.toLowerCase())));
    tags.forEach(g => {
      const o = m[g] = m[g] || { tag: g, keluar: 0, masuk: 0, n: 0, dari: t.tanggal, sampai: t.tanggal };
      if (t.tipe === 'Pemasukan') o.masuk += t.nominal || 0; else if (t.tipe === 'Pengeluaran') o.keluar += t.nominal || 0;
      o.n++;
      if (t.tanggal && (!o.dari || t.tanggal < o.dari)) o.dari = t.tanggal;
      if (t.tanggal && (!o.sampai || t.tanggal > o.sampai)) o.sampai = t.tanggal;
    });
  });
  return { ok: true, items: Object.values(m).sort((a, b) => (b.sampai || '').localeCompare(a.sampai || '')) };
}
