/**
 * Backend REST API — Aplikasi Pencatatan Keuangan Rumah Tangga
 * Terhubung ke spreadsheet "KITA KAYA RAYA MASUK SURGA AAMIIN"
 * Siklus Buku: Tanggal 26 s/d Tanggal 25 Bulan Berikutnya
 *
 * PIN TIDAK disimpan di kode ini. Atur di:
 *   Editor Apps Script → Project Settings (ikon gerigi) → Script Properties
 *   → Add script property → Property: APP_PIN, Value: <PIN keluarga>
 */

const CONFIG = {
  SPREADSHEET_ID: '1mwYqRyJ4aghj_LuX4EPzvqRDFS0o2gArjhxt4Cqtm_c',
  TIMEZONE: 'Asia/Jakarta',
  SHEETS: {
    DASHBOARD: 'DASHBOARD_RINGKASAN',
    REKENING: 'SALDO_REKENING',
    ANGGARAN: 'ANGGARAN_GAJIAN',
    CATATAN: 'CATATAN_HARIAN',
    // Sheet tambahan, dibuat otomatis saat pertama kali dipakai:
    TARGET: 'TARGET_TABUNGAN',
    TAGIHAN: 'PENGINGAT_TAGIHAN',
    JATAH: 'JATAH_POS',
    TALANGAN: 'TALANGAN',
    ASET: 'ASET',
    UTANG: 'UTANG',
    LOG: 'LOG_AKTIVITAS'
  },
  CATATAN_START_ROW: 6,
  CATATAN_MAX_ROW: 3000,
  // Hanya periode sebanyak ini (dihitung mundur dari periode berjalan) yang dikirim ke aplikasi,
  // supaya ukuran data tetap kecil walau catatan bertahun-tahun. Periode lama tetap bisa dipilih.
  LOAD_PERIODS: 13,
  REKENING_START_ROW: 6,
  REKENING_END_ROW: 17,
  ANGGARAN_START_ROW: 7,
  ANGGARAN_END_ROW: 27,
  KANTONG_ORDER: [
    'Tabungan Awal',
    'Tagihan Tetap',
    'Dapur & Rumah',
    'Operasional & Jajan',
    'Keluarga & Sosial',
    'Sinking Fund'
  ],
  MONTH_NAMES_ID: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
  // Aksi yang mengubah data: dijalankan satu per satu (lock) dan dilindungi dari pengiriman ganda.
  WRITE_ACTIONS: ['addTransaction', 'updateTransaction', 'deleteTransaction', 'saveAccount', 'saveBudgetItem', 'setSheetActivePeriode',
    'saveTarget', 'deleteTarget', 'saveReminder', 'saveJatah',
    'saveTalangan', 'settleTalangan', 'deleteTalangan', 'saveZakat', 'saveRapat', 'saveAset', 'deleteAset', 'saveHarga', 'saveUtang', 'deleteUtang', 'bayarUtang',
    'saveBerulang', 'deleteBerulang', 'tandaiBerulang', 'savePushSub', 'deletePushSub', 'catatRencana'],
  // Batas percobaan PIN salah (untuk semua perangkat sekaligus).
  PIN_MAX_FAILS: 10,
  PIN_LOCK_SECONDS: 15 * 60,
  // Alamat utama aplikasi (Cloudflare). Cadangan: https://metoezz.github.io/Mencatat-Uang/
  APP_URL: 'https://mencatat-uang.rahmatisnaini55.workers.dev/',
  SESSION_DAYS: 180,
  // Catat lama tiap langkah server ke sheet LOG_KINERJA sampai tanggal ini (lalu berhenti sendiri).
  PERF_LOG_UNTIL: '2026-12-24',
  // Berapa lama (detik) requestId diingat untuk mencegah transaksi tercatat ganda.
  REQUEST_ID_TTL: 6 * 60 * 60
};

/**
 * Helper output JSON untuk komunikasi dengan GitHub Pages
 */
function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function getAppPin_() {
  const pin = props_().getProperty('APP_PIN');
  if (!pin || !String(pin).trim()) {
    throw new Error('PIN server belum diatur. Tambahkan Script Property "APP_PIN" di Project Settings Apps Script.');
  }
  return String(pin).trim();
}

function sanitizeRequestId_(id) {
  const s = String(id || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64);
  return s.length >= 8 ? s : '';
}

/**
 * Error khusus: transaksi yang mau diedit/dihapus sudah berubah atau dihapus orang lain.
 */
function staleError_(msg) {
  const err = new Error(msg || 'Transaksi ini sudah diubah atau dihapus dari perangkat lain. Data terbaru sudah dimuat ulang, silakan cek lalu coba lagi.');
  err.stale = true;
  return err;
}

/**
 * Pemroses utama request API (dipakai bersama oleh doGet dan doPost)
 */
// ---------- Pengukur waktu per langkah (untuk mencari bagian yang lambat) ----------
var PERF_ = null;
var PROPS_CACHE_ = null;
// Balasan ringkas: untuk catat/edit/hapus transaksi, aplikasi cukup tahu "tersimpan";
// data lengkap dimuat ulang aplikasi di latar belakang, jadi pengguna tidak menunggu.
var LEAN_REPLY_ = false;
// Isi baris transaksi sebelum diedit/dihapus, untuk dicatat lengkap di LOG_AKTIVITAS.
var LOG_OLD_ = null;
// Sedang memutar ulang perubahan dari Cloudflare (D1) ke sheet: jawaban tidak perlu data lengkap.
var MIRROR_MODE_ = false;
const LEAN_ACTIONS_ = ['addTransaction', 'updateTransaction', 'deleteTransaction'];
function writeReply_(periode) {
  if (LEAN_REPLY_) return { ok: true, lean: true };
  return getAppData(periode);
}
function perfStart_() { PERF_ = { t0: Date.now(), last: Date.now(), steps: [] }; PROPS_CACHE_ = null; }
function perf_(label) {
  if (!PERF_) return;
  const now = Date.now();
  PERF_.steps.push(label + ' ' + (now - PERF_.last));
  PERF_.last = now;
}
function perfSummary_() { return PERF_ ? PERF_.steps.join(' | ') : ''; }

function handleApiRequest_(rawBody) {
  perfStart_();
  const startedAt = Date.now();
  const result = handleApiRequestInner_(rawBody);
  const total = Date.now() - startedAt;
  if (result && typeof result === 'object') {
    result.serverMs = total;
    result.serverTiming = perfSummary_();
  }
  try { perfLog_(rawBody, result, total); } catch (e) {}
  PERF_ = null;
  PROPS_CACHE_ = null;
  LEAN_REPLY_ = false;
  LOG_OLD_ = null;
  MIRROR_MODE_ = false;
  return result;
}

function perfLog_(rawBody, result, total) {
  if (!CONFIG.PERF_LOG_UNTIL || formatIsoDate_(new Date()) > CONFIG.PERF_LOG_UNTIL) return;
  let action = '';
  try { action = String(JSON.parse(rawBody || '{}').action || ''); } catch (e) {}
  if (action === 'authConfig') return;
  const sh = ensureSheet_(getSpreadsheet_(), 'LOG_KINERJA', ['Waktu', 'Aksi', 'Total (ms)', 'Rincian langkah (ms)', 'Baris catatan']);
  const info = result && result.transaksiInfo;
  sh.appendRow([new Date(), action, total, perfSummary_(), info ? info.terpakai : '']);
}

function handleApiRequestInner_(rawBody) {
  let req = {};
  try {
    req = JSON.parse(rawBody || '{}');

    perf_('mulai');
    const earlyAction = String(req.action || '').trim();
    if (earlyAction === 'authConfig') return authConfig_();
    if (earlyAction === 'login') return loginGoogle_(req.idToken);
    // Permintaan dari Cloudflare Worker (notifikasi): pakai token, bukan PIN.
    if (PUSH_TOKEN_ACTIONS_.indexOf(earlyAction) !== -1) return handlePushToken_(earlyAction, req);

    // Sesi akun Google (Suami/Istri)
    let user = null;
    if (req.session) {
      user = sessionUser_(req.session);
      if (!user) {
        return { ok: false, unauthorized: true, sessionExpired: true, message: 'Sesi berakhir. Silakan masuk lagi dengan akun Google.' };
      }
      req.user = user;
      if (earlyAction === 'logout') { endSession_(req.session); return { ok: true }; }
    } else if (googleMode_() && !pinFallback_()) {
      return { ok: false, unauthorized: true, needGoogle: true, message: 'Silakan masuk dengan akun Google yang terdaftar.' };
    }

    if (!user) {
    // Validasi PIN keamanan + batas percobaan salah
    const pinCache = CacheService.getScriptCache();
    const fails = parseInt(pinCache.get('pin_fails') || '0', 10);
    if (fails >= CONFIG.PIN_MAX_FAILS) {
      return {
        ok: false,
        unauthorized: true,
        locked: true,
        message: 'Terlalu banyak PIN salah. Aplikasi dikunci sementara, coba lagi sekitar 15 menit lagi.'
      };
    }
    const inputPin = String(req.pin || '').trim();
    if (!inputPin || inputPin !== getAppPin_()) {
      pinCache.put('pin_fails', String(fails + 1), CONFIG.PIN_LOCK_SECONDS);
      Utilities.sleep(800);  // memperlambat tebakan beruntun
      const left = CONFIG.PIN_MAX_FAILS - fails - 1;
      return {
        ok: false,
        unauthorized: true,
        message: left > 0
          ? 'PIN salah. Sisa ' + left + ' percobaan sebelum dikunci sementara.'
          : 'Terlalu banyak PIN salah. Aplikasi dikunci sementara, coba lagi sekitar 15 menit lagi.'
      };
    }
    if (fails > 0) pinCache.remove('pin_fails');
    }

    const action = String(req.action || '').trim();
    perf_('cek_akses');

    // Setelah pindah ke Cloudflare: HP yang masih memakai alamat lama diarahkan ke server baru
    // (aplikasi mengulang permintaan yang sama ke alamat baru, jadi tidak ada data yang hilang).
    const backendUrl = props_().getProperty('BACKEND_URL');
    if (backendUrl) return { ok: false, pindah: true, apiUrl: backendUrl, message: 'Aplikasi sudah pindah ke server Cloudflare.' };

    if (action === 'getAppData') {
      const data = getAppData(req.selectedPeriode || null);
      if (data && data.ok) data.me = user;
      return data;
    }
    if (CONFIG.WRITE_ACTIONS.indexOf(action) === -1) {
      return { ok: false, message: 'Aksi tidak dikenali: ' + action };
    }

    return runWriteAction_(action, req);
  } catch (err) {
    const res = {
      ok: false,
      message: err && err.message ? err.message : String(err)
    };
    if (err && err.stale) {
      res.stale = true;
      res.data = getAppData(requestedPeriode_(req));
    }
    return res;
  }
}

function requestedPeriode_(req) {
  if (!req) return null;
  if (req.selectedPeriode) return req.selectedPeriode;
  if (req.payload && req.payload.selectedPeriode) return req.payload.selectedPeriode;
  return null;
}

/**
 * Menjalankan aksi tulis:
 * - Satu per satu (LockService) agar Suami & Istri tidak saling menimpa.
 * - Dengan requestId: jika aplikasi mengirim ulang permintaan yang sama
 *   (misalnya POST sudah tersimpan tapi balasannya gagal sampai, lalu dicoba lagi via GET/JSONP),
 *   permintaan ulang tidak dijalankan lagi sehingga data tidak tercatat ganda.
 */
function runWriteAction_(action, req) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) {
    throw new Error('Server sedang sibuk memproses data lain. Silakan coba lagi sebentar.');
  }
  perf_('kunci');
  try {
    const cache = CacheService.getScriptCache();
    const requestId = sanitizeRequestId_(req.requestId);
    const cacheKey = requestId ? 'req_' + requestId : '';

    LEAN_REPLY_ = req.lean === true && LEAN_ACTIONS_.indexOf(action) !== -1;
    if (cacheKey && cache.get(cacheKey)) {
      const again = writeReply_(requestedPeriode_(req));
      again.duplicateIgnored = true;
      return again;
    }

    const user = req.user || null;
    if (user && req.payload) {
      if (action === 'addTransaction' || action === 'saveTalangan') req.payload.dicatatOleh = user.peran;
    }

    let result;
    switch (action) {
      case 'setSheetActivePeriode':
        result = setSheetActivePeriode(req.periode);
        break;
      case 'addTransaction':
        result = addTransaction(req.payload);
        break;
      case 'updateTransaction':
        result = updateTransaction(req.payload, user);
        break;
      case 'deleteTransaction':
        result = deleteTransaction(req.rowNum, req.fp, req.selectedPeriode);
        break;
      case 'saveAccount':
        result = saveAccount(req.payload);
        break;
      case 'saveBudgetItem':
        result = saveBudgetItem(req.payload);
        break;
      case 'saveTarget':
        result = saveTarget(req.payload);
        break;
      case 'deleteTarget':
        result = deleteTarget(req.payload);
        break;
      case 'saveReminder':
        result = saveReminder(req.payload);
        break;
      case 'saveJatah':
        result = saveJatah(req.payload);
        break;
      case 'saveTalangan':
        result = saveTalangan(req.payload);
        break;
      case 'settleTalangan':
        result = settleTalangan(req.payload);
        break;
      case 'deleteTalangan':
        result = deleteTalangan(req.payload);
        break;
      case 'saveZakat':
        result = saveZakat(req.payload);
        break;
      case 'saveRapat':
        result = saveRapat(req.payload);
        break;
      case 'catatRencana':
        result = catatRencana_(req.payload);
        break;
      case 'saveAset':
        result = saveAset(req.payload);
        break;
      case 'deleteAset':
        result = deleteAset(req.payload);
        break;
      case 'saveHarga':
        result = saveHarga(req.payload);
        break;
      case 'saveUtang':
        result = saveUtang(req.payload);
        break;
      case 'deleteUtang':
        result = deleteUtang(req.payload);
        break;
      case 'bayarUtang':
        result = bayarUtang(req.payload);
        break;
      case 'saveBerulang':
        result = saveBerulang(req.payload);
        break;
      case 'deleteBerulang':
        result = deleteBerulang(req.payload);
        break;
      case 'tandaiBerulang':
        result = tandaiBerulang(req.payload);
        break;
      case 'savePushSub':
        result = savePushSub(req.payload, user);
        break;
      case 'deletePushSub':
        result = deletePushSub(req.payload);
        break;
    }

    if (result && result.ok) {
      try { logActivity_(user, action, req); } catch (e) {}
      perf_('log');
      if (user) result.me = user;
    }
    if (cacheKey && result && result.ok) {
      cache.put(cacheKey, '1', CONFIG.REQUEST_ID_TTL);
    }
    return result;
  } finally {
    lock.releaseLock();
  }
}

/**
 * Endpoint GET (menangani request dari GitHub Pages via GET / JSONP maupun cek status)
 */
function doGet(e) {
  if (e && e.parameter && e.parameter.data) {
    const result = handleApiRequest_(e.parameter.data);
    if (e.parameter.callback) {
      const cb = String(e.parameter.callback).replace(/[^a-zA-Z0-9_$.]/g, '');
      return ContentService
        .createTextOutput(cb + '(' + JSON.stringify(result) + ');')
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }
    return jsonResponse_(result);
  }

  return jsonResponse_({
    ok: true,
    service: 'Mencatat Uang API',
    message: 'Server API aktif. Silakan buka aplikasi melalui link GitHub Pages Anda.'
  });
}

/**
 * Endpoint POST utama untuk semua aksi dari GitHub Pages (index.html)
 */
function doPost(e) {
  const rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
  return jsonResponse_(handleApiRequest_(rawBody));
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('💰 Aplikasi Keuangan')
    .addItem('Info Endpoint API', 'showWebAppInfo_')
    .addToUi();
}

function showWebAppInfo_() {
  const url = ScriptApp.getService().getUrl();
  const msg = url
    ? 'URL Endpoint API (/exec):\n' + url + '\n\nTempel URL ini ke variabel DEFAULT_API_URL di file index.html pada GitHub Pages Anda.'
    : 'Web App belum di-deploy.\nKlik Deploy > New deployment > Web app untuk mendapatkan URL API.';
  SpreadsheetApp.getUi().alert('Mencatat Uang — API Backend', msg, SpreadsheetApp.getUi().ButtonSet.OK);
}

function getSpreadsheet_() {
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  return SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
}

function toNumber_(val) {
  if (typeof val === 'number') return isNaN(val) ? 0 : val;
  if (val === null || val === undefined || val === '') return 0;
  const str = String(val).trim();
  const isNegative = str.indexOf('-') !== -1 || (str.startsWith('(') && str.endsWith(')'));
  let cleaned = str.replace(/Rp/gi, '').replace(/\s+/g, '').replace(/[()-]/g, '');
  if (cleaned.indexOf(',') !== -1 && cleaned.indexOf('.') !== -1) {
    cleaned = cleaned.replace(/\./g, '').replace(',', '.');
  } else if (cleaned.indexOf('.') !== -1) {
    const parts = cleaned.split('.');
    if (parts[parts.length - 1].length === 3) {
      cleaned = cleaned.replace(/\./g, '');
    }
  } else if (cleaned.indexOf(',') !== -1) {
    cleaned = cleaned.replace(',', '.');
  }
  const num = parseFloat(cleaned);
  if (isNaN(num)) return 0;
  return isNegative ? -Math.abs(num) : num;
}

function parseDateValue_(val) {
  if (Object.prototype.toString.call(val) === '[object Date]' && !isNaN(val.getTime())) {
    return new Date(val.getFullYear(), val.getMonth(), val.getDate());
  }
  if (typeof val === 'number' && val > 20000) {
    const utcMs = Math.round((val - 25569) * 86400 * 1000);
    const d = new Date(utcMs);
    return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  }
  if (typeof val === 'string' && val.trim() !== '') {
    const s = val.trim();
    let m = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
    if (m) {
      return new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10));
    }
    m = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
    if (m) {
      return new Date(parseInt(m[3], 10), parseInt(m[2], 10) - 1, parseInt(m[1], 10));
    }
  }
  return null;
}

function formatIsoDate_(d) {
  if (!d) return '';
  const yyyy = d.getFullYear();
  const mm = ('0' + (d.getMonth() + 1)).slice(-2);
  const dd = ('0' + d.getDate()).slice(-2);
  return yyyy + '-' + mm + '-' + dd;
}

function formatDisplayDate_(d) {
  if (!d) return '';
  const dd = ('0' + d.getDate()).slice(-2);
  const mm = ('0' + (d.getMonth() + 1)).slice(-2);
  const yyyy = d.getFullYear();
  return dd + '/' + mm + '/' + yyyy;
}

function computePeriodeBuku_(d) {
  if (!d) return '';
  let month = d.getMonth();
  let year = d.getFullYear();
  if (d.getDate() >= 26) {
    month += 1;
    if (month > 11) {
      month = 0;
      year += 1;
    }
  }
  return CONFIG.MONTH_NAMES_ID[month] + ' ' + year;
}

function periodeToDate_(periodeStr) {
  if (!periodeStr) return null;
  const parts = String(periodeStr).trim().split(/\s+/);
  if (parts.length !== 2) return null;
  const idx = CONFIG.MONTH_NAMES_ID.indexOf(parts[0]);
  const yr = parseInt(parts[1], 10);
  if (idx === -1 || isNaN(yr)) return null;
  return new Date(yr, idx, 1);
}

// "Des 2026" -> 2026*12 + 11 (0 bila tidak dikenali); dipakai untuk menghitung jarak antarperiode.
function periodeIndex_(periodeStr) {
  const parts = String(periodeStr || '').trim().split(/\s+/);
  if (parts.length !== 2) return 0;
  const idx = CONFIG.MONTH_NAMES_ID.indexOf(parts[0]);
  const yr = parseInt(parts[1], 10);
  if (idx === -1 || isNaN(yr)) return 0;
  return yr * 12 + idx;
}

function periodeSortKey_(periodeStr) {
  const parts = String(periodeStr || '').trim().split(/\s+/);
  if (parts.length !== 2) return 0;
  const idx = CONFIG.MONTH_NAMES_ID.indexOf(parts[0]);
  const yr = parseInt(parts[1], 10);
  if (idx === -1 || isNaN(yr)) return 0;
  return yr * 100 + (idx + 1);
}

/**
 * Sidik jari (fingerprint) isi satu baris CATATAN_HARIAN.
 * r = nilai kolom A..L dari satu baris.
 * Dipakai untuk memastikan baris yang diedit/dihapus masih transaksi yang sama
 * dengan yang dilihat pengguna (bukan baris lain yang bergeser karena ada penghapusan).
 */
function txFingerprint_(r) {
  const d = parseDateValue_(r[1]);
  const raw = [
    d ? formatIsoDate_(d) : String(r[1] || '').trim(),
    String(r[5] || '').trim(),   // F Pos
    String(r[6] || '').trim(),   // G Deskripsi
    String(r[7] || '').trim(),   // H Akun Sumber
    String(r[8] || '').trim(),   // I Akun Tujuan
    toNumber_(r[9]),             // J Nominal
    String(r[10] || '').trim()   // K Dicatat Oleh
  ].join('|');
  // FNV-1a 32-bit: jauh lebih cepat daripada MD5 untuk ratusan baris, dan cukup
  // untuk membedakan transaksi (baris yang ditunjuk selalu dicek lebih dulu).
  let h = 0x811c9dc5;
  for (let i = 0; i < raw.length; i++) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36) + '-' + raw.length.toString(36);
}

/**
 * Menentukan baris yang benar untuk transaksi yang mau diedit/dihapus.
 * - Jika baris rowNum masih berisi transaksi yang sama (fingerprint cocok) → pakai baris itu.
 * - Jika baris sudah bergeser (ada transaksi lain yang dihapus) → cari baris dengan fingerprint sama.
 * - Jika tidak ketemu, atau ada lebih dari satu yang identik → tolak (stale).
 */
function resolveTransactionRow_(catSheet, rowNum, fp, knownLastRow) {
  if (!fp) {
    throw new Error('Halaman aplikasi masih versi lama. Muat ulang halaman (refresh), lalu coba lagi.');
  }
  const lastRow = knownLastRow || lastCatatanRow_(catSheet);
  if (lastRow < CONFIG.CATATAN_START_ROW) throw staleError_();

  const row = parseInt(rowNum, 10);
  if (!isNaN(row) && row >= CONFIG.CATATAN_START_ROW && row <= lastRow) {
    // Sidik jari hanya memakai kolom data (B, F-K), jadi kolom rumus (A, C-E, L) tidak perlu dibaca.
    const one = [''].concat(catSheet.getRange(row, 2, 1, 10).getValues()[0]);
    if (txFingerprint_(one) === fp) { LOG_OLD_ = { row: row, r: one }; return row; }
  }

  const vals = catSheet.getRange(CONFIG.CATATAN_START_ROW, 2, lastRow - CONFIG.CATATAN_START_ROW + 1, 10).getValues()
    .map(function (r) { return [''].concat(r); });

  const matches = [];
  for (let i = 0; i < vals.length; i++) {
    if (txFingerprint_(vals[i]) === fp) matches.push(CONFIG.CATATAN_START_ROW + i);
  }
  if (matches.length === 1) {
    LOG_OLD_ = { row: matches[0], r: vals[matches[0] - CONFIG.CATATAN_START_ROW] };
    return matches[0];
  }
  throw staleError_();
}

/**
 * Formula standar di CATATAN_HARIAN (pemisah titik koma ';' untuk lokal Indonesia)
 */
function formulaPeriodeBuku_(row) {
  return '=IF(B' + row + '="";"";CHOOSE(MONTH(DATE(YEAR(B' + row + ');MONTH(B' + row + ')+IF(DAY(B' + row + ')>=26;1;0);1));"Jan";"Feb";"Mar";"Apr";"Mei";"Jun";"Jul";"Agu";"Sep";"Okt";"Nov";"Des")&" "&YEAR(DATE(YEAR(B' + row + ');MONTH(B' + row + ')+IF(DAY(B' + row + ')>=26;1;0);1)))';
}

function formulaTipeTransaksi_(row) {
  return '=IF(F' + row + '="";"";IF(OR(F' + row + '="Gaji Tgl 26";F' + row + '="Gaji Tgl 1");"Pemasukan";IF(OR(F' + row + '="Tabungan Dana Darurat";F' + row + '="Tabungan Tujuan / Investasi");"Transfer";IF(COUNTIF(ANGGARAN_GAJIAN!$B$7:$B$27;F' + row + ')>0;"Pengeluaran";""))))';
}

function formulaKantongDigital_(row) {
  return '=IF(F' + row + '="";"";IF(OR(F' + row + '="Gaji Tgl 26";F' + row + '="Gaji Tgl 1");"Pemasukan Rutin";IFERROR(INDEX(ANGGARAN_GAJIAN!$C$7:$C$27;MATCH(F' + row + ';ANGGARAN_GAJIAN!$B$7:$B$27;0));"")))';
}

function getAppData(selectedPeriodeParam) {
  if (MIRROR_MODE_) return { ok: true, mirrored: true };
  try {
    const ss = getSpreadsheet_();
    const dashSheet = ss.getSheetByName(CONFIG.SHEETS.DASHBOARD);
    const rekSheet = ss.getSheetByName(CONFIG.SHEETS.REKENING);
    const angSheet = ss.getSheetByName(CONFIG.SHEETS.ANGGARAN);
    const catSheet = ss.getSheetByName(CONFIG.SHEETS.CATATAN);

    if (!dashSheet || !rekSheet || !angSheet || !catSheet) {
      throw new Error('Struktur sheet tidak lengkap. Pastikan sheet DASHBOARD_RINGKASAN, SALDO_REKENING, ANGGARAN_GAJIAN, dan CATATAN_HARIAN tersedia.');
    }

    perf_('buka_sheet');
    const i3Range = dashSheet.getRange('I3');
    const i3Raw = i3Range.getValue();
    const i3Disp = i3Range.getDisplayValue().trim();
    perf_('baca_periode_aktif');
    const i3Date = parseDateValue_(i3Raw);
    const activePeriodeSheet = i3Date
      ? (CONFIG.MONTH_NAMES_ID[i3Date.getMonth()] + ' ' + i3Date.getFullYear())
      : (i3Disp || computePeriodeBuku_(new Date()));

    const rekRowsCount = CONFIG.REKENING_END_ROW - CONFIG.REKENING_START_ROW + 1;
    const rekValues = rekSheet.getRange(CONFIG.REKENING_START_ROW, 2, rekRowsCount, 9).getValues();
    const accounts = [];
    const emptyAccountSlots = [];
    let totalAkumulasiTabungan = 0;
    let totalSeluruhRekening = 0;

    rekValues.forEach(function (r, idx) {
      const rowNum = CONFIG.REKENING_START_ROW + idx;
      const nama = String(r[1] || '').trim();
      if (!nama) {
        emptyAccountSlots.push(rowNum);
        return;
      }
      const kategori = String(r[2] || '').trim();
      const pemilik = String(r[3] || '').trim();
      const saldoAwal = toNumber_(r[4]);
      const mutasiMasuk = toNumber_(r[5]);
      const mutasiKeluar = toNumber_(r[6]);
      const saldoAkhir = toNumber_(r[7]);
      const keterangan = String(r[8] || '').trim();

      totalSeluruhRekening += saldoAkhir;
      if (kategori.toLowerCase() === 'tabungan') {
        totalAkumulasiTabungan += saldoAkhir;
      }

      accounts.push({
        rowNum: rowNum,
        no: toNumber_(r[0]) || (idx + 1),
        nama: nama,
        kategori: kategori,
        pemilik: pemilik,
        saldoAwal: saldoAwal,
        mutasiMasuk: mutasiMasuk,
        mutasiKeluar: mutasiKeluar,
        saldoAkhir: saldoAkhir,
        keterangan: keterangan
      });
    });

    const angRowsCount = CONFIG.ANGGARAN_END_ROW - CONFIG.ANGGARAN_START_ROW + 1;
    const angValues = angSheet.getRange(CONFIG.ANGGARAN_START_ROW, 2, angRowsCount, 7).getValues();
    const budgetItems = [];
    const emptyBudgetSlots = [];
    const posToKantongMap = {};

    angValues.forEach(function (r, idx) {
      const rowNum = CONFIG.ANGGARAN_START_ROW + idx;
      const pos = String(r[0] || '').trim();
      const kantong = String(r[1] || '').trim();
      if (!pos) {
        emptyBudgetSlots.push(rowNum);
        return;
      }
      if (pos.toUpperCase().indexOf('TOTAL') === 0) {
        return;
      }
      const alokasi26 = toNumber_(r[2]);
      const alokasi1 = toNumber_(r[3]);
      const anggaran = toNumber_(r[4]) || (alokasi26 + alokasi1);
      const realisasiSheet = toNumber_(r[5]);
      const sisaSheet = toNumber_(r[6]);

      posToKantongMap[pos] = kantong;
      budgetItems.push({
        rowNum: rowNum,
        pos: pos,
        kantong: kantong,
        alokasi26: alokasi26,
        alokasi1: alokasi1,
        anggaran: anggaran,
        realisasiSheet: realisasiSheet,
        sisaSheet: sisaSheet
      });
    });

    perf_('baca_rekening_anggaran');
    const lastRow = lastCatatanRow_(catSheet);
    perf_('cari_baris_terakhir');
    const numRows = lastRow - CONFIG.CATATAN_START_ROW + 1;
    const transactions = [];
    const periodeSet = {};
    periodeSet[activePeriodeSheet] = true;
    const currentCyclePeriode = computePeriodeBuku_(new Date());
    periodeSet[currentCyclePeriode] = true;

    if (numRows > 0) {
      const catVals = catSheet.getRange(CONFIG.CATATAN_START_ROW, 1, numRows, 12).getValues();

      for (let i = 0; i < catVals.length; i++) {
        const rowNum = CONFIG.CATATAN_START_ROW + i;
        const r = catVals[i];

        const hasDate = r[1] !== '' && r[1] !== null;
        const hasAmount = r[9] !== '' && r[9] !== null && toNumber_(r[9]) !== 0;
        const hasDesc = String(r[6] || '').trim() !== '';
        if (!hasDate && !hasAmount && !hasDesc) continue;

        const parsedDate = parseDateValue_(r[1]);
        const periode = periodeLabel_(r[2]) || (parsedDate ? computePeriodeBuku_(parsedDate) : '');
        if (periode) periodeSet[periode] = true;

        transactions.push({
          rowNum: rowNum,
          fp: txFingerprint_(r),
          no: toNumber_(r[0]) || (transactions.length + 1),
          tanggal: parsedDate ? formatIsoDate_(parsedDate) : '',
          tanggalDisplay: parsedDate ? formatDisplayDate_(parsedDate) : String(r[1] || '').trim(),
          periode: periode,
          tipe: String(r[3] || '').trim(),
          kantong: String(r[4] || '').trim(),
          pos: String(r[5] || '').trim(),
          deskripsi: String(r[6] || '').trim(),
          akunSumber: String(r[7] || '').trim(),
          akunTujuan: String(r[8] || '').trim(),
          nominal: toNumber_(r[9]),
          dicatatOleh: String(r[10] || '').trim(),
          statusValidasi: String(r[11] || '').trim()
        });
      }
    }

    perf_('baca_catatan');
    try {
      // Daftar periode di dropdown I3 jarang berubah: simpan 6 jam di cache.
      const cache = CacheService.getScriptCache();
      const cachedDv = cache.get('i3_periodes');
      if (cachedDv) {
        JSON.parse(cachedDv).forEach(function (label) { periodeSet[label] = true; });
        throw 'cached';
      }
      const dvLabels = [];
      const dv = i3Range.getDataValidation();
      if (dv) {
        const vals = dv.getCriteriaValues()[0];
        if (Array.isArray(vals)) {
          vals.forEach(function (v) {
            // Isi dropdown bisa berupa tanggal (Date): ubah ke format "Des 2025",
            // sama seperti cara sel I3 dibaca. Teks lain hanya dipakai jika formatnya periode.
            const d = parseDateValue_(v);
            const label = d
              ? CONFIG.MONTH_NAMES_ID[d.getMonth()] + ' ' + d.getFullYear()
              : String(v || '').trim();
            if (label && periodeSortKey_(label) > 0) { periodeSet[label] = true; dvLabels.push(label); }
          });
        }
      }
      cache.put('i3_periodes', JSON.stringify(dvLabels), 21600);
    } catch (e) {}
    perf_('baca_dropdown');

    const periodes = Object.keys(periodeSet)
      .filter(function (p) { return p !== '' && periodeSortKey_(p) > 0; })
      .sort(function (a, b) { return periodeSortKey_(b) - periodeSortKey_(a); });

    const selectedPeriode = (selectedPeriodeParam && periodeSet[selectedPeriodeParam])
      ? selectedPeriodeParam
      : activePeriodeSheet;

    const dashboard = computeDashboard_(selectedPeriode, transactions, budgetItems, totalAkumulasiTabungan, totalSeluruhRekening);
    perf_('hitung');
    const posOptions = buildPosOptions_(budgetItems);

    // Kirim hanya jendela periode terbaru + periode yang dipilih + transaksi bertanggal aneh
    // (supaya "Periksa data" tetap menemukannya). Sisanya tetap aman di sheet.
    const nowIdx = periodeIndex_(currentCyclePeriode);
    const thisYear = new Date().getFullYear();
    const sentTransactions = transactions.filter(function (t) {
      if (t.periode === selectedPeriode) return true;
      const idx = periodeIndex_(t.periode);
      if (!idx) return true;
      const yr = Math.floor(idx / 12);
      if (yr < 2000 || yr > thisYear + 1) return true;
      return idx > nowIdx - CONFIG.LOAD_PERIODS && idx <= nowIdx + 1;
    });
    const capacity = CONFIG.CATATAN_MAX_ROW - CONFIG.CATATAN_START_ROW + 1;

    return {
      ok: true,
      spreadsheetName: ss.getName(),
      activePeriodeSheet: activePeriodeSheet,
      selectedPeriode: selectedPeriode,
      periodes: periodes,
      accounts: accounts,
      emptyAccountSlots: emptyAccountSlots,
      budgetItems: budgetItems,
      emptyBudgetSlots: emptyBudgetSlots,
      posToKantongMap: posToKantongMap,
      kantongList: CONFIG.KANTONG_ORDER.slice(),
      posOptions: posOptions,
      transactions: sentTransactions,
      transaksiInfo: {
        total: transactions.length,
        dikirim: sentTransactions.length,
        periodeDimuat: CONFIG.LOAD_PERIODS,
        kapasitas: capacity,
        terpakai: transactions.length,
        persenTerpakai: Math.round(transactions.length / capacity * 1000) / 10
      },
      dashboard: dashboard,
      targets: (function () { const v = readTargets_(ss); perf_('baca_target'); return v; })(),
      reminders: (function () { const v = readReminders_(ss); perf_('baca_pengingat'); return v; })(),
      jatah: (function () { const v = readJatah_(ss); perf_('baca_jatah'); return v; })(),
      talangan: (function () { const v = readTalangan_(ss); perf_('baca_talangan'); return v; })(),
      cadangan: backupInfo_(),
      zakat: readZakat_(),
      rapat: readRapat_(),
      aset: (function () { const v = readAset_(ss); perf_('baca_aset'); return v; })(),
      harga: readHarga_(),
      utang: (function () { const v = readUtang_(ss); perf_('baca_utang'); return v; })(),
      berulang: readBerulang_()
    };
  } catch (err) {
    return {
      ok: false,
      message: err && err.message ? err.message : String(err)
    };
  }
}

function computeDashboard_(selectedPeriode, transactions, budgetItems, totalAkumulasiTabungan, totalSeluruhRekening) {
  const periodTx = transactions.filter(function (t) {
    return t.periode === selectedPeriode;
  });

  let pemasukanPeriode = 0;
  let pengeluaranKonsumsi = 0;
  let tabunganPeriode = 0;
  let transferPeriode = 0;

  const realisasiByKantong = {};
  const realisasiByPos = {};
  const pengeluaranSuamiIstri = { Suami: 0, Istri: 0, Lainnya: 0 };
  const countSuamiIstri = { Suami: 0, Istri: 0, Lainnya: 0 };
  const dailySpendMap = {};

  periodTx.forEach(function (t) {
    const nom = t.nominal || 0;
    if (t.tipe === 'Pemasukan') {
      pemasukanPeriode += nom;
    } else if (t.tipe === 'Pengeluaran' && t.kantong !== 'Tabungan Awal') {
      pengeluaranKonsumsi += nom;
      if (t.tanggal) {
        dailySpendMap[t.tanggal] = (dailySpendMap[t.tanggal] || 0) + nom;
      }
      const oleh = t.dicatatOleh === 'Suami' ? 'Suami' : (t.dicatatOleh === 'Istri' ? 'Istri' : 'Lainnya');
      pengeluaranSuamiIstri[oleh] += nom;
      countSuamiIstri[oleh] += 1;
    } else if (t.tipe === 'Transfer') {
      transferPeriode += nom;
    }

    if (t.kantong === 'Tabungan Awal') {
      tabunganPeriode += nom;
    }
    if (t.kantong) {
      realisasiByKantong[t.kantong] = (realisasiByKantong[t.kantong] || 0) + nom;
    }
    if (t.pos) {
      realisasiByPos[t.pos] = (realisasiByPos[t.pos] || 0) + nom;
    }
  });

  const kantongAnggaranMap = {};
  budgetItems.forEach(function (b) {
    if (CONFIG.KANTONG_ORDER.indexOf(b.kantong) !== -1) {
      kantongAnggaranMap[b.kantong] = (kantongAnggaranMap[b.kantong] || 0) + b.anggaran;
    }
  });

  let totalAlokasiGaji = 0;
  let totalRealisasiGaji = 0;

  const kantongSummary = CONFIG.KANTONG_ORDER.map(function (k) {
    const anggaran = kantongAnggaranMap[k] || 0;
    const realisasi = realisasiByKantong[k] || 0;
    const sisa = anggaran - realisasi;
    const persen = anggaran > 0 ? (realisasi / anggaran) * 100 : 0;

    totalAlokasiGaji += anggaran;
    totalRealisasiGaji += realisasi;

    const status = resolveKantongStatus_(k, anggaran, realisasi, persen);
    return {
      kantong: k,
      anggaran: anggaran,
      realisasi: realisasi,
      sisa: sisa,
      persen: Math.round(persen * 10) / 10,
      status: status
    };
  });

  const posSummary = budgetItems
    .filter(function (b) {
      return CONFIG.KANTONG_ORDER.indexOf(b.kantong) !== -1;
    })
    .map(function (b) {
      const realisasi = realisasiByPos[b.pos] || 0;
      const sisa = b.anggaran - realisasi;
      const persen = b.anggaran > 0 ? (realisasi / b.anggaran) * 100 : 0;
      const status = resolveKantongStatus_(b.kantong, b.anggaran, realisasi, persen);
      return {
        rowNum: b.rowNum,
        pos: b.pos,
        kantong: b.kantong,
        alokasi26: b.alokasi26,
        alokasi1: b.alokasi1,
        anggaran: b.anggaran,
        realisasi: realisasi,
        sisa: sisa,
        persen: Math.round(persen * 10) / 10,
        status: status
      };
    });

  const targetTabungan = kantongAnggaranMap['Tabungan Awal'] || 0;
  const sisaTargetTabungan = Math.max(0, targetTabungan - tabunganPeriode);

  const dailyTrend = Object.keys(dailySpendMap)
    .sort()
    .map(function (iso) {
      const parts = iso.split('-');
      return {
        iso: iso,
        label: parts[2] + '/' + parts[1],
        total: dailySpendMap[iso]
      };
    });

  return {
    kpi: {
      pemasukanPeriode: pemasukanPeriode,
      pengeluaranKonsumsi: pengeluaranKonsumsi,
      tabunganPeriode: tabunganPeriode,
      targetTabungan: targetTabungan,
      sisaTargetTabungan: sisaTargetTabungan,
      totalAkumulasiTabungan: totalAkumulasiTabungan,
      totalSeluruhRekening: totalSeluruhRekening,
      totalAlokasiGaji: totalAlokasiGaji,
      totalRealisasiGaji: totalRealisasiGaji,
      sisaAlokasiGaji: totalAlokasiGaji - totalRealisasiGaji,
      persenAlokasi: totalAlokasiGaji > 0 ? Math.round((totalRealisasiGaji / totalAlokasiGaji) * 1000) / 10 : 0,
      jumlahTransaksi: periodTx.length,
      transferPeriode: transferPeriode
    },
    kantongSummary: kantongSummary,
    posSummary: posSummary,
    suamiIstri: {
      pengeluaran: pengeluaranSuamiIstri,
      count: countSuamiIstri
    },
    dailyTrend: dailyTrend
  };
}

function resolveKantongStatus_(kantong, anggaran, realisasi, persen) {
  if (kantong === 'Tabungan Awal') {
    if (realisasi > anggaran) return 'Over Budget';
    if (realisasi === anggaran && anggaran > 0) return 'Tercapai';
    if (realisasi > 0) return 'On Track';
    return 'Belum Ada';
  }
  if (kantong === 'Tagihan Tetap') {
    if (realisasi > anggaran) return 'Over Budget';
    if (realisasi === anggaran && anggaran > 0) return 'Lunas';
    if (realisasi > 0) return 'Sebagian';
    return 'Belum Bayar';
  }
  if (kantong === 'Keluarga & Sosial') {
    if (realisasi > anggaran) return 'Over Budget';
    if (realisasi === anggaran && anggaran > 0) return 'Tersalurkan';
    if (realisasi > 0) return 'Sebagian';
    return 'Belum Salur';
  }
  if (kantong === 'Sinking Fund') {
    if (realisasi > anggaran) return 'Over Budget';
    if (realisasi === anggaran && anggaran > 0) return 'Tercapai';
    if (realisasi > 0) return 'Sebagian';
    return 'Aman';
  }
  if (realisasi > anggaran) return 'Over Budget';
  if (persen >= 80) return 'Perhatian';
  return 'Aman';
}

function buildPosOptions_(budgetItems) {
  const options = [];
  const seen = {};
  budgetItems.forEach(function (b) {
    if (!b.pos || seen[b.pos]) return;
    seen[b.pos] = true;
    let defaultTipe = 'Pengeluaran';
    let defaultKantong = b.kantong;
    if (b.pos === 'Gaji Tgl 26' || b.pos === 'Gaji Tgl 1') {
      defaultTipe = 'Pemasukan';
      defaultKantong = 'Pemasukan Rutin';
    } else if (b.pos === 'Tabungan Dana Darurat' || b.pos === 'Tabungan Tujuan / Investasi') {
      defaultTipe = 'Transfer';
    } else if (b.pos === 'Gaji') {
      defaultTipe = 'Pemasukan';
      defaultKantong = 'Pemasukan Rutin';
    }
    options.push({ pos: b.pos, kantong: defaultKantong, tipe: defaultTipe });
  });

  if (!seen['Pemasukan Tambahan']) {
    options.push({ pos: 'Pemasukan Tambahan', kantong: 'Pemasukan Tambahan', tipe: 'Pemasukan' });
  }
  if (!seen['Transfer Antar Akun']) {
    options.push({ pos: 'Transfer Antar Akun', kantong: 'Transfer Antar Akun', tipe: 'Transfer' });
  }
  // Dana darurat: di luar anggaran bulanan (kantong "Dana Darurat" tidak masuk hitungan anggaran).
  if (!seen['Pakai Dana Darurat']) options.push({ pos: 'Pakai Dana Darurat', kantong: 'Dana Darurat', tipe: 'Pengeluaran' });
  if (!seen['Isi Ulang Dana Darurat']) options.push({ pos: 'Isi Ulang Dana Darurat', kantong: 'Dana Darurat', tipe: 'Transfer' });
  return options;
}

function resolveTipeAndKantongWriteMode_(pos, tipe, kantong, posToKantongMap) {
  let formulaTipe = '';
  let formulaKantong = '';

  if (pos === 'Gaji Tgl 26' || pos === 'Gaji Tgl 1') {
    formulaTipe = 'Pemasukan';
    formulaKantong = 'Pemasukan Rutin';
  } else if (pos === 'Tabungan Dana Darurat' || pos === 'Tabungan Tujuan / Investasi') {
    formulaTipe = 'Transfer';
    formulaKantong = posToKantongMap[pos] || 'Tabungan Awal';
  } else if (pos && posToKantongMap.hasOwnProperty(pos)) {
    formulaTipe = 'Pengeluaran';
    formulaKantong = posToKantongMap[pos] || '';
  }

  return {
    useFormulaTipe: Boolean(pos && formulaTipe === tipe),
    useFormulaKantong: Boolean(pos && formulaKantong === kantong)
  };
}

// Kolom C, D, E, L di CATATAN_HARIAN berisi rumus sampai ribuan baris, jadi getLastRow()
// selalu besar. Baris terakhir yang benar-benar berisi data dicari dari kolom B (tanggal)
// dan J (nominal), yang tidak berisi rumus. Supaya tidak membaca ribuan sel kosong,
// sheet sendiri yang diminta "lompat ke atas" (seperti Ctrl+panah atas) dari baris batas,
// lalu hanya baris 6 sampai baris itu yang dibaca.
function lastFilledInColumn_(catSheet, col, bottomRow, bottomValue) {
  if (bottomValue !== '' && bottomValue !== null) return bottomRow;
  return catSheet.getRange(bottomRow, col).getNextDataCell(SpreadsheetApp.Direction.UP).getRow();
}

function catatanBJ_(catSheet) {
  const start = CONFIG.CATATAN_START_ROW;
  const maxCheck = Math.min(catSheet.getMaxRows(), CONFIG.CATATAN_MAX_ROW);
  if (maxCheck < start) return { b: [], j: [], last: start - 1, maxCheck: maxCheck };
  const bottom = catSheet.getRange(maxCheck, 2, 1, 9).getValues()[0];  // B..J baris batas
  const upper = Math.max(
    lastFilledInColumn_(catSheet, 2, maxCheck, bottom[0]),
    lastFilledInColumn_(catSheet, 10, maxCheck, bottom[8])
  );
  const count = Math.max(0, Math.min(upper, maxCheck) - start + 1);
  const rows = count ? catSheet.getRange(start, 2, count, 9).getValues() : [];
  const b = rows.map(function (r) { return [r[0]]; });
  const j = rows.map(function (r) { return [r[8]]; });
  let last = start - 1;
  for (let i = count - 1; i >= 0; i--) {
    const hasB = b[i][0] !== '' && b[i][0] !== null;
    const hasJ = j[i][0] !== '' && j[i][0] !== null && toNumber_(j[i][0]) !== 0;
    if (hasB || hasJ) { last = start + i; break; }
  }
  return { b: b, j: j, last: last, maxCheck: maxCheck };
}

function lastCatatanRow_(catSheet) { return catatanBJ_(catSheet).last; }

function findFirstEmptyCatatanRow_(catSheet) {
  const bj = catatanBJ_(catSheet);
  // Isi celah (baris kosong di tengah) dulu, kalau ada.
  for (let i = 0; i <= bj.last - CONFIG.CATATAN_START_ROW; i++) {
    const bEmpty = bj.b[i][0] === '' || bj.b[i][0] === null;
    const jEmpty = bj.j[i][0] === '' || bj.j[i][0] === null;
    if (bEmpty && jEmpty) return CONFIG.CATATAN_START_ROW + i;
  }
  if (bj.last < bj.maxCheck) return bj.last + 1;
  throw new Error('Tidak ditemukan baris kosong di CATATAN_HARIAN (maksimal ' + CONFIG.CATATAN_MAX_ROW + ' baris).');
}

function getPosToKantongMap_(angSheet) {
  const count = CONFIG.ANGGARAN_END_ROW - CONFIG.ANGGARAN_START_ROW + 1;
  const vals = angSheet.getRange(CONFIG.ANGGARAN_START_ROW, 2, count, 2).getValues();
  const map = {};
  vals.forEach(function (r) {
    const pos = String(r[0] || '').trim();
    const kantong = String(r[1] || '').trim();
    if (pos && pos.toUpperCase().indexOf('TOTAL') !== 0) map[pos] = kantong;
  });
  return map;
}

// Catatan: fungsi-fungsi tulis di bawah dipanggil lewat runWriteAction_, yang sudah memegang lock.

function addTransaction(payload) {
  validateTransactionPayload_(payload);

  const ss = getSpreadsheet_();
  const catSheet = ss.getSheetByName(CONFIG.SHEETS.CATATAN);
  const angSheet = ss.getSheetByName(CONFIG.SHEETS.ANGGARAN);
  const posToKantongMap = getPosToKantongMap_(angSheet);

  perf_('siapkan');
  const row = findFirstEmptyCatatanRow_(catSheet);
  perf_('cari_baris_kosong');
  writeTransactionRow_(catSheet, row, payload, posToKantongMap);
  perf_('tulis');

  SpreadsheetApp.flush();
  perf_('simpan_dan_hitung_rumus');
  const dateObj = parseDateValue_(payload.tanggal);
  const targetPeriode = payload.selectedPeriode || computePeriodeBuku_(dateObj);
  return writeReply_(targetPeriode);
}

function updateTransaction(payload, user) {
  validateTransactionPayload_(payload);

  const ss = getSpreadsheet_();
  const catSheet = ss.getSheetByName(CONFIG.SHEETS.CATATAN);
  const angSheet = ss.getSheetByName(CONFIG.SHEETS.ANGGARAN);
  const posToKantongMap = getPosToKantongMap_(angSheet);

  const row = resolveTransactionRow_(catSheet, payload.rowNum, payload.fp);
  // Dengan akun: pencatat asli transaksi tidak berubah walau diedit pasangan.
  if (user) payload.dicatatOleh = String(catSheet.getRange(row, 11).getValue() || payload.dicatatOleh || user.peran);
  writeTransactionRow_(catSheet, row, payload, posToKantongMap);

  SpreadsheetApp.flush();
  perf_('simpan_dan_hitung_rumus');
  const dateObj = parseDateValue_(payload.tanggal);
  const targetPeriode = payload.selectedPeriode || computePeriodeBuku_(dateObj);
  return writeReply_(targetPeriode);
}

function validateTransactionPayload_(p) {
  if (!p) throw new Error('Data transaksi kosong.');
  const d = parseDateValue_(p.tanggal);
  if (!d) throw new Error('Tanggal transaksi tidak valid.');
  const tipe = String(p.tipe || '').trim();
  if (['Pemasukan', 'Pengeluaran', 'Transfer'].indexOf(tipe) === -1) {
    throw new Error('Tipe transaksi harus Pemasukan, Pengeluaran, atau Transfer.');
  }
  const nominal = toNumber_(p.nominal);
  if (nominal <= 0) throw new Error('Nominal harus lebih besar dari 0.');
  const akunSumber = String(p.akunSumber || '').trim();
  const akunTujuan = String(p.akunTujuan || '').trim();
  if (tipe === 'Transfer') {
    if (!akunSumber || !akunTujuan) throw new Error('Akun Sumber dan Akun Tujuan wajib diisi.');
    if (akunSumber === akunTujuan) throw new Error('Akun Sumber dan Akun Tujuan tidak boleh sama.');
  } else {
    if (!akunSumber && !akunTujuan) throw new Error('Akun / Dompet Sumber wajib dipilih.');
  }
  const oleh = String(p.dicatatOleh || '').trim();
  if (!oleh) throw new Error('Profil pencatat (Suami / Istri) wajib dipilih.');
}

function writeTransactionRow_(catSheet, row, p, posToKantongMap) {
  const dateObj = parseDateValue_(p.tanggal);
  const tipe = String(p.tipe || '').trim();
  const kantong = String(p.kantong || '').trim();
  const pos = String(p.pos || '').trim();
  const deskripsi = String(p.deskripsi || '').trim();
  const akunSumber = String(p.akunSumber || '').trim();
  const akunTujuan = tipe === 'Transfer' ? String(p.akunTujuan || '').trim() : '';
  const nominal = toNumber_(p.nominal);
  const dicatatOleh = String(p.dicatatOleh || '').trim();

  catSheet.getRange(row, 2).setValue(dateObj).setNumberFormat('dd/MM/yyyy');
  catSheet.getRange(row, 3).setFormula(formulaPeriodeBuku_(row));

  const mode = resolveTipeAndKantongWriteMode_(pos, tipe, kantong, posToKantongMap);
  if (mode.useFormulaTipe) {
    catSheet.getRange(row, 4).setFormula(formulaTipeTransaksi_(row));
  } else {
    catSheet.getRange(row, 4).setValue(tipe);
  }

  if (mode.useFormulaKantong) {
    catSheet.getRange(row, 5).setFormula(formulaKantongDigital_(row));
  } else {
    catSheet.getRange(row, 5).setValue(kantong);
  }

  catSheet.getRange(row, 6, 1, 6).setValues([[
    pos,
    deskripsi,
    akunSumber,
    akunTujuan,
    nominal,
    dicatatOleh
  ]]);
  catSheet.getRange(row, 10).setNumberFormat('"Rp"#,##0');
}

function deleteTransaction(rowNum, fp, selectedPeriode) {
  const ss = getSpreadsheet_();
  const catSheet = ss.getSheetByName(CONFIG.SHEETS.CATATAN);

  perf_('buka_sheet_hapus');
  const lastDataRow = lastCatatanRow_(catSheet);
  perf_('cari_baris_terakhir_hapus');
  const row = resolveTransactionRow_(catSheet, rowNum, fp, lastDataRow);
  perf_('cari_transaksi');

  if (row > lastDataRow) throw staleError_();

  if (row < lastDataRow) {
    // Geser semua baris di bawahnya naik satu baris (kolom B..K) dalam SATU operasi.
    // copyTo ikut menyesuaikan rumus relatif (C, D, E) ke baris barunya, persis seperti
    // menulis ulang formulaPeriodeBuku_/formulaTipeTransaksi_/formulaKantongDigital_ per baris,
    // tetapi jauh lebih cepat untuk data yang banyak.
    const shiftCount = lastDataRow - row;
    catSheet.getRange(row + 1, 2, shiftCount, 10).copyTo(catSheet.getRange(row, 2, shiftCount, 10));
  }

  catSheet.getRange(lastDataRow, 2).clearContent();
  catSheet.getRange(lastDataRow, 3).setFormula(formulaPeriodeBuku_(lastDataRow));
  catSheet.getRange(lastDataRow, 4).setFormula(formulaTipeTransaksi_(lastDataRow));
  catSheet.getRange(lastDataRow, 5).setFormula(formulaKantongDigital_(lastDataRow));
  catSheet.getRange(lastDataRow, 6, 1, 6).clearContent();
  perf_('geser_baris');

  SpreadsheetApp.flush();
  perf_('simpan_dan_hitung_rumus');
  return writeReply_(selectedPeriode);
}

function saveAccount(payload) {
  const nama = String(payload.nama || '').trim();
  const kategori = String(payload.kategori || '').trim();
  const pemilik = String(payload.pemilik || '').trim();
  const saldoAwal = toNumber_(payload.saldoAwal);
  const keterangan = String(payload.keterangan || '').trim();

  if (!nama) throw new Error('Nama Rekening / Dompet wajib diisi.');
  if (!kategori) throw new Error('Kategori Akun wajib dipilih.');
  if (!pemilik) throw new Error('Pemilik Akun wajib dipilih.');

  const ss = getSpreadsheet_();
  const rekSheet = ss.getSheetByName(CONFIG.SHEETS.REKENING);
  let targetRow = parseInt(payload.rowNum, 10);

  if (isNaN(targetRow) || targetRow < CONFIG.REKENING_START_ROW || targetRow > CONFIG.REKENING_END_ROW) {
    const count = CONFIG.REKENING_END_ROW - CONFIG.REKENING_START_ROW + 1;
    const names = rekSheet.getRange(CONFIG.REKENING_START_ROW, 3, count, 1).getValues();
    targetRow = -1;
    for (let i = 0; i < names.length; i++) {
      if (String(names[i][0] || '').trim() === '') {
        targetRow = CONFIG.REKENING_START_ROW + i;
        break;
      }
    }
    if (targetRow === -1) throw new Error('Slot rekening maksimal 12 akun sudah penuh.');
  }

  rekSheet.getRange(targetRow, 3, 1, 4).setValues([[nama, kategori, pemilik, saldoAwal]]);
  rekSheet.getRange(targetRow, 6).setNumberFormat('"Rp"#,##0');
  rekSheet.getRange(targetRow, 10).setValue(keterangan);

  syncAccountDropdownValidation_(ss, rekSheet);

  SpreadsheetApp.flush();
  return getAppData(payload.selectedPeriode);
}

function syncAccountDropdownValidation_(ss, rekSheet) {
  try {
    const catSheet = ss.getSheetByName(CONFIG.SHEETS.CATATAN);
    const count = CONFIG.REKENING_END_ROW - CONFIG.REKENING_START_ROW + 1;
    const names = rekSheet.getRange(CONFIG.REKENING_START_ROW, 3, count, 1).getValues()
      .map(function (r) { return String(r[0] || '').trim(); })
      .filter(function (s) { return s !== ''; });
    if (names.length === 0) return;

    const rule = SpreadsheetApp.newDataValidation()
      .requireValueInList(names, true)
      .setAllowInvalid(true)
      .build();
    const rowSpan = CONFIG.CATATAN_MAX_ROW - CONFIG.CATATAN_START_ROW + 1;
    catSheet.getRange(CONFIG.CATATAN_START_ROW, 8, rowSpan, 2).setDataValidation(rule);
  } catch (e) {}
}

function saveBudgetItem(payload) {
  const pos = String(payload.pos || '').trim();
  const kantong = String(payload.kantong || '').trim();
  const alokasi26 = toNumber_(payload.alokasi26);
  const alokasi1 = toNumber_(payload.alokasi1);

  if (!pos) throw new Error('Nama Pos Anggaran wajib diisi.');
  if (!kantong) throw new Error('Kantong Digital wajib dipilih.');
  if (alokasi26 < 0 || alokasi1 < 0) throw new Error('Nominal alokasi tidak boleh negatif.');

  const ss = getSpreadsheet_();
  const angSheet = ss.getSheetByName(CONFIG.SHEETS.ANGGARAN);
  let targetRow = parseInt(payload.rowNum, 10);

  if (isNaN(targetRow) || targetRow < CONFIG.ANGGARAN_START_ROW || targetRow > CONFIG.ANGGARAN_END_ROW) {
    const count = CONFIG.ANGGARAN_END_ROW - CONFIG.ANGGARAN_START_ROW + 1;
    const posVals = angSheet.getRange(CONFIG.ANGGARAN_START_ROW, 2, count, 1).getValues();
    targetRow = -1;
    for (let i = 0; i < posVals.length; i++) {
      if (String(posVals[i][0] || '').trim() === '') {
        targetRow = CONFIG.ANGGARAN_START_ROW + i;
        break;
      }
    }
    if (targetRow === -1) throw new Error('Slot Pos Anggaran di ANGGARAN_GAJIAN sudah penuh.');
  }

  angSheet.getRange(targetRow, 2, 1, 4).setValues([[pos, kantong, alokasi26, alokasi1]]);
  angSheet.getRange(targetRow, 4, 1, 2).setNumberFormat('"Rp"#,##0');

  syncPosDropdownValidation_(ss, angSheet);

  SpreadsheetApp.flush();
  return getAppData(payload.selectedPeriode);
}

function syncPosDropdownValidation_(ss, angSheet) {
  try {
    const catSheet = ss.getSheetByName(CONFIG.SHEETS.CATATAN);
    const count = CONFIG.ANGGARAN_END_ROW - CONFIG.ANGGARAN_START_ROW + 1;
    const posList = angSheet.getRange(CONFIG.ANGGARAN_START_ROW, 2, count, 1).getValues()
      .map(function (r) { return String(r[0] || '').trim(); })
      .filter(function (s) { return s !== '' && s.toUpperCase().indexOf('TOTAL') !== 0; });
    if (posList.indexOf('Pemasukan Tambahan') === -1) posList.push('Pemasukan Tambahan');
    if (posList.indexOf('Transfer Antar Akun') === -1) posList.push('Transfer Antar Akun');

    const rule = SpreadsheetApp.newDataValidation()
      .requireValueInList(posList, true)
      .setAllowInvalid(true)
      .build();
    const rowSpan = CONFIG.CATATAN_MAX_ROW - CONFIG.CATATAN_START_ROW + 1;
    catSheet.getRange(CONFIG.CATATAN_START_ROW, 6, rowSpan, 1).setDataValidation(rule);
  } catch (e) {}
}

// =====================================================================
// TARGET TABUNGAN (sheet TARGET_TABUNGAN, dibuat otomatis)
// Kolom: A Nama | B Target (Rp) | C Tenggat (YYYY-MM, boleh kosong) | D Rekening | E Dibuat
// =====================================================================
function ensureSheet_(ss, name, headers) {
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function readTargets_(ss) {
  const sh = ss.getSheetByName(CONFIG.SHEETS.TARGET);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, 4).getValues()
    .map(function (r, i) {
      const tenggat = r[2] instanceof Date || Object.prototype.toString.call(r[2]) === '[object Date]'
        ? r[2].getFullYear() + '-' + ('0' + (r[2].getMonth() + 1)).slice(-2)
        : String(r[2] || '').trim();
      return { row: i + 2, nama: String(r[0] || '').trim(), nominal: toNumber_(r[1]), tenggat: tenggat, rekening: String(r[3] || '').trim() };
    })
    .filter(function (t) { return t.nama; });
}

function saveTarget(p) {
  if (!p) throw new Error('Data target kosong.');
  const nama = String(p.nama || '').trim();
  const nominal = toNumber_(p.nominal);
  const tenggat = String(p.tenggat || '').trim();
  const rekening = String(p.rekening || '').trim();
  if (!nama) throw new Error('Nama target wajib diisi.');
  if (nominal <= 0) throw new Error('Nominal target harus lebih dari 0.');
  if (tenggat && !/^\d{4}-\d{2}$/.test(tenggat)) throw new Error('Format tenggat tidak valid.');
  if (!rekening) throw new Error('Pilih rekening tempat target ini ditabung.');

  const ss = getSpreadsheet_();
  const sh = ensureSheet_(ss, CONFIG.SHEETS.TARGET, ['Nama Target', 'Target (Rp)', 'Tenggat (YYYY-MM)', 'Rekening', 'Dibuat']);
  let row = parseInt(p.row, 10);
  if (isNaN(row) || row < 2 || row > sh.getLastRow()) row = sh.getLastRow() + 1;
  sh.getRange(row, 1, 1, 4).setValues([[nama, nominal, tenggat, rekening]]);
  sh.getRange(row, 3).setNumberFormat('@');
  sh.getRange(row, 2).setNumberFormat('"Rp"#,##0');
  if (!sh.getRange(row, 5).getValue()) sh.getRange(row, 5).setValue(new Date());
  SpreadsheetApp.flush();
  return getAppData(p.selectedPeriode);
}

function deleteTarget(p) {
  const ss = getSpreadsheet_();
  const sh = ss.getSheetByName(CONFIG.SHEETS.TARGET);
  const row = parseInt(p && p.row, 10);
  if (!sh || isNaN(row) || row < 2 || row > sh.getLastRow()) throw new Error('Target tidak ditemukan.');
  if (String(sh.getRange(row, 1).getValue()).trim() !== String(p.nama || '').trim()) {
    throw staleError_('Target ini sudah berubah dari perangkat lain. Data terbaru sudah dimuat ulang.');
  }
  sh.deleteRow(row);
  SpreadsheetApp.flush();
  return getAppData(p.selectedPeriode);
}

// =====================================================================
// PENGINGAT TAGIHAN (sheet PENGINGAT_TAGIHAN, dibuat otomatis)
// Kolom: A Pos Anggaran | B Tanggal jatuh tempo (1–31)
// =====================================================================
function readReminders_(ss) {
  const sh = ss.getSheetByName(CONFIG.SHEETS.TAGIHAN);
  const out = {};
  if (!sh || sh.getLastRow() < 2) return out;
  sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues().forEach(function (r) {
    const pos = String(r[0] || '').trim();
    const day = parseInt(r[1], 10);
    if (pos && day >= 1 && day <= 31) out[pos] = day;
  });
  return out;
}

function saveReminder(p) {
  const pos = String((p && p.pos) || '').trim();
  const day = parseInt(p && p.hari, 10);
  if (!pos) throw new Error('Pos tagihan wajib diisi.');
  if (!isNaN(day) && (day < 1 || day > 31)) throw new Error('Tanggal jatuh tempo harus 1–31.');

  const ss = getSpreadsheet_();
  const sh = ensureSheet_(ss, CONFIG.SHEETS.TAGIHAN, ['Pos Anggaran', 'Tanggal Jatuh Tempo']);
  const last = sh.getLastRow();
  let row = -1;
  if (last >= 2) {
    const names = sh.getRange(2, 1, last - 1, 1).getValues();
    for (let i = 0; i < names.length; i++) {
      if (String(names[i][0]).trim() === pos) { row = i + 2; break; }
    }
  }
  if (isNaN(day)) {
    if (row !== -1) sh.deleteRow(row);               // kosong = hapus pengingat
  } else if (row !== -1) {
    sh.getRange(row, 2).setValue(day);
  } else {
    sh.getRange(last + 1, 1, 1, 2).setValues([[pos, day]]);
  }
  SpreadsheetApp.flush();
  return getAppData(p.selectedPeriode);
}

// =====================================================================
// JATAH SUAMI / ISTRI PER POS (sheet JATAH_POS, dibuat otomatis)
// Kolom: A Pos Anggaran | B Jatah Suami (Rp) | C Jatah Istri (Rp)
// Berlaku untuk setiap periode buku, seperti anggaran.
// =====================================================================
function readJatah_(ss) {
  const sh = ss.getSheetByName(CONFIG.SHEETS.JATAH);
  const out = {};
  if (!sh || sh.getLastRow() < 2) return out;
  sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues().forEach(function (r) {
    const pos = String(r[0] || '').trim();
    const suami = toNumber_(r[1]);
    const istri = toNumber_(r[2]);
    if (pos && (suami > 0 || istri > 0)) out[pos] = { suami: suami, istri: istri };
  });
  return out;
}

function saveJatah(p) {
  const pos = String((p && p.pos) || '').trim();
  const suami = toNumber_(p && p.suami);
  const istri = toNumber_(p && p.istri);
  if (!pos) throw new Error('Pos anggaran wajib diisi.');
  if (suami < 0 || istri < 0) throw new Error('Jatah tidak boleh negatif.');

  const ss = getSpreadsheet_();
  const sh = ensureSheet_(ss, CONFIG.SHEETS.JATAH, ['Pos Anggaran', 'Jatah Suami (Rp)', 'Jatah Istri (Rp)']);
  const last = sh.getLastRow();
  let row = -1;
  if (last >= 2) {
    const names = sh.getRange(2, 1, last - 1, 1).getValues();
    for (let i = 0; i < names.length; i++) {
      if (String(names[i][0]).trim() === pos) { row = i + 2; break; }
    }
  }
  if (suami === 0 && istri === 0) {
    if (row !== -1) sh.deleteRow(row);               // keduanya 0 = hapus pembagian
  } else {
    if (row === -1) row = last + 1;
    sh.getRange(row, 1, 1, 3).setValues([[pos, suami, istri]]);
    sh.getRange(row, 2, 1, 2).setNumberFormat('"Rp"#,##0');
  }
  SpreadsheetApp.flush();
  return getAppData(p.selectedPeriode);
}

// =====================================================================
// TALANGAN & GANTI UANG (sheet TALANGAN, dibuat otomatis)
// Kolom: A ID | B Tanggal | C Untuk | D Keterangan | E Nominal | F Status | G Tanggal Diganti | H Dicatat Oleh
// ID dibuat aplikasi (tetap), jadi aman walau baris bergeser atau permintaan dikirim ulang.
// =====================================================================
const TALANGAN_HEADERS = ['ID', 'Tanggal', 'Untuk', 'Keterangan', 'Nominal (Rp)', 'Status', 'Tanggal Diganti', 'Dicatat Oleh'];

function isoText_(v) {
  const d = parseDateValue_(v);
  return d ? formatIsoDate_(d) : String(v || '').trim();
}

function readTalangan_(ss) {
  const sh = ss.getSheetByName(CONFIG.SHEETS.TALANGAN);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, 8).getValues()
    .map(function (r) {
      return {
        id: String(r[0] || '').trim(),
        tanggal: isoText_(r[1]),
        untuk: String(r[2] || '').trim(),
        keterangan: String(r[3] || '').trim(),
        nominal: toNumber_(r[4]),
        status: String(r[5] || '').trim() === 'Lunas' ? 'Lunas' : 'Belum',
        tanggalLunas: isoText_(r[6]),
        dicatatOleh: String(r[7] || '').trim()
      };
    })
    .filter(function (t) { return t.id && t.untuk; });
}

function findTalanganRow_(sh, id) {
  if (!sh || sh.getLastRow() < 2) return -1;
  const ids = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0]).trim() === id) return i + 2;
  }
  return -1;
}

function saveTalangan(p) {
  const id = String((p && p.id) || '').trim();
  const untuk = String(p.untuk || '').trim();
  const nominal = toNumber_(p.nominal);
  const tanggal = parseDateValue_(p.tanggal);
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(id)) throw new Error('ID talangan tidak valid.');
  if (!untuk) throw new Error('Isi nama orang yang ditalangi.');
  if (nominal <= 0) throw new Error('Nominal talangan harus lebih dari 0.');
  if (!tanggal) throw new Error('Tanggal talangan tidak valid.');

  const ss = getSpreadsheet_();
  const sh = ensureSheet_(ss, CONFIG.SHEETS.TALANGAN, TALANGAN_HEADERS);
  let row = findTalanganRow_(sh, id);
  const status = row === -1 ? 'Belum' : String(sh.getRange(row, 6).getValue() || 'Belum');
  const lunas = row === -1 ? '' : sh.getRange(row, 7).getValue();
  if (row === -1) row = sh.getLastRow() + 1;
  sh.getRange(row, 1, 1, 8).setNumberFormat('@');
  sh.getRange(row, 5).setNumberFormat('"Rp"#,##0');
  sh.getRange(row, 1, 1, 8).setValues([[id, formatIsoDate_(tanggal), untuk, String(p.keterangan || '').trim(), nominal, status, lunas, String(p.dicatatOleh || '').trim()]]);
  SpreadsheetApp.flush();
  return getAppData(p.selectedPeriode);
}

function settleTalangan(p) {
  const ss = getSpreadsheet_();
  const sh = ss.getSheetByName(CONFIG.SHEETS.TALANGAN);
  const row = findTalanganRow_(sh, String((p && p.id) || '').trim());
  if (row === -1) throw staleError_('Talangan ini sudah dihapus dari perangkat lain. Data terbaru sudah dimuat ulang.');
  const tgl = parseDateValue_(p.tanggal) || new Date();
  sh.getRange(row, 6, 1, 2).setNumberFormat('@').setValues([['Lunas', formatIsoDate_(tgl)]]);
  SpreadsheetApp.flush();
  return getAppData(p.selectedPeriode);
}

function deleteTalangan(p) {
  const ss = getSpreadsheet_();
  const sh = ss.getSheetByName(CONFIG.SHEETS.TALANGAN);
  const row = findTalanganRow_(sh, String((p && p.id) || '').trim());
  if (row !== -1) sh.deleteRow(row);   // sudah tidak ada = dianggap berhasil
  SpreadsheetApp.flush();
  return getAppData(p.selectedPeriode);
}

// =====================================================================
// AKUN GOOGLE UNTUK SUAMI & ISTRI
// Script Properties:
//   GOOGLE_CLIENT_ID = OAuth Client ID (jenis "Web application")
//   AKUN             = email1@gmail.com:Suami, email2@gmail.com:Istri
//   PIN_CADANGAN     = 1   (opsional: PIN keluarga tetap boleh dipakai)
// Setelah Code.gs ini terpasang, jalankan sekali fungsi izinkanLoginGoogle
// dari editor untuk memberi izin akses verifikasi Google.
// =====================================================================
function props_() {
  const real = PropertiesService.getScriptProperties();
  // Cache hanya selama satu permintaan aplikasi (PERF_ aktif). Pemicu & fungsi editor membaca langsung.
  if (!PERF_) return real;
  if (!PROPS_CACHE_) PROPS_CACHE_ = real.getProperties();
  const cache = PROPS_CACHE_;
  return {
    getProperty: function (k) { return Object.prototype.hasOwnProperty.call(cache, k) ? cache[k] : null; },
    getProperties: function () { return Object.assign({}, cache); },
    setProperty: function (k, v) { real.setProperty(k, v); cache[k] = String(v); return this; },
    deleteProperty: function (k) { real.deleteProperty(k); delete cache[k]; return this; }
  };
}

function accountMap_() {
  const raw = String(props_().getProperty('AKUN') || '');
  const map = {};
  raw.split(/[,;\n]+/).forEach(function (part) {
    const m = part.trim().match(/^([^:\s]+@[^:\s]+)\s*:\s*(Suami|Istri)$/i);
    if (m) map[m[1].toLowerCase()] = m[2].charAt(0).toUpperCase() + m[2].slice(1).toLowerCase();
  });
  return map;
}

function googleClientId_() { return String(props_().getProperty('GOOGLE_CLIENT_ID') || '').trim(); }
function googleMode_() { return Boolean(googleClientId_() && Object.keys(accountMap_()).length); }
function pinFallback_() { return String(props_().getProperty('PIN_CADANGAN') || '') === '1'; }

function authConfig_() {
  return { ok: true, google: googleMode_(), clientId: googleMode_() ? googleClientId_() : '', pinAllowed: !googleMode_() || pinFallback_() };
}

function sha256Hex_(text) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, text, Utilities.Charset.UTF_8)
    .map(function (b) { return ('0' + ((b + 256) % 256).toString(16)).slice(-2); }).join('');
}

function sessionKey_(token) { return 'sess_' + sha256Hex_(String(token)).slice(0, 40); }

function sessionUser_(token) {
  if (!/^[A-Za-z0-9-]{40,100}$/.test(String(token || ''))) return null;
  const raw = props_().getProperty(sessionKey_(token));
  if (!raw) return null;
  let s;
  try { s = JSON.parse(raw); } catch (e) { return null; }
  if (!s || Date.now() > s.exp) { props_().deleteProperty(sessionKey_(token)); return null; }
  // Akun yang dihapus dari daftar AKUN langsung tidak bisa masuk lagi.
  const peran = accountMap_()[s.email];
  if (!peran) return null;
  return { email: s.email, peran: peran };
}

function endSession_(token) { props_().deleteProperty(sessionKey_(token)); }

function loginGoogle_(idToken) {
  if (!googleMode_()) return { ok: false, message: 'Login Google belum diatur di Apps Script.' };
  if (!idToken) return { ok: false, unauthorized: true, message: 'Token Google kosong.' };
  const res = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken), { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) return { ok: false, unauthorized: true, message: 'Login Google tidak valid. Coba lagi.' };
  const info = JSON.parse(res.getContentText());
  const email = String(info.email || '').toLowerCase();
  if (info.aud !== googleClientId_()) return { ok: false, unauthorized: true, message: 'Login Google bukan untuk aplikasi ini.' };
  if (String(info.email_verified) !== 'true') return { ok: false, unauthorized: true, message: 'Email Google belum terverifikasi.' };
  if (Number(info.exp) * 1000 < Date.now()) return { ok: false, unauthorized: true, message: 'Login Google kedaluwarsa. Coba lagi.' };
  const peran = accountMap_()[email];
  if (!peran) return { ok: false, unauthorized: true, message: 'Akun ' + email + ' tidak terdaftar untuk aplikasi ini.' };

  const token = Utilities.getUuid() + '-' + Utilities.getUuid();
  props_().setProperty(sessionKey_(token), JSON.stringify({ email: email, exp: Date.now() + CONFIG.SESSION_DAYS * 86400000, dibuat: new Date().toISOString() }));
  logActivity_({ email: email, peran: peran }, 'login', {});
  return { ok: true, session: token, me: { email: email, peran: peran } };
}

// Jalankan sekali dari editor setelah memasang Code.gs ini (memberi izin UrlFetchApp).
function izinkanLoginGoogle() {
  UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=cek', { muteHttpExceptions: true });
  const cfg = authConfig_();
  Logger.log(cfg.google
    ? 'Login Google aktif untuk: ' + JSON.stringify(accountMap_())
    : 'Izin sudah diberikan. Isi Script Property GOOGLE_CLIENT_ID dan AKUN untuk mengaktifkan login Google.');
}

// =====================================================================
// CADANGAN OTOMATIS KE CLOUDFLARE R2
// Script Properties:
//   R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET
// Pasang sekali: jalankan pasangCadanganMingguan dari editor (langsung
// membuat cadangan pertama, lalu tiap Minggu pukul 02.00 WIB).
// Isi file ZIP: satu CSV per sheet (nilai yang tampil) + rumus.json (semua
// rumus beserta posisinya) supaya spreadsheet bisa dibangun ulang.
// =====================================================================
function r2Config_() {
  const p = props_();
  const cfg = {
    account: String(p.getProperty('R2_ACCOUNT_ID') || '').trim(),
    accessKey: String(p.getProperty('R2_ACCESS_KEY_ID') || '').trim(),
    secret: String(p.getProperty('R2_SECRET_ACCESS_KEY') || '').trim(),
    bucket: String(p.getProperty('R2_BUCKET') || '').trim()
  };
  const names = { account: 'R2_ACCOUNT_ID', accessKey: 'R2_ACCESS_KEY_ID', secret: 'R2_SECRET_ACCESS_KEY', bucket: 'R2_BUCKET' };
  const missing = Object.keys(cfg).filter(function (k) { return !cfg[k]; }).map(function (k) { return names[k]; });
  if (missing.length) throw new Error('Script Property belum diisi: ' + missing.join(', '));
  return cfg;
}

function hex_(bytes) {
  return bytes.map(function (b) { return ('0' + ((b + 256) % 256).toString(16)).slice(-2); }).join('');
}

function strBytes_(str) { return Utilities.newBlob(String(str)).getBytes(); }

function hmacBytes_(keyBytes, msg) { return Utilities.computeHmacSha256Signature(strBytes_(msg), keyBytes); }

// Tanda tangan AWS Signature V4 (dipakai R2 karena kompatibel S3).
function r2SignedRequest_(cfg, method, key, bytes, contentType, now) {
  const host = cfg.account + '.r2.cloudflarestorage.com';
  const path = '/' + cfg.bucket + '/' + key.split('/').map(encodeURIComponent).join('/');
  const amzDate = Utilities.formatDate(now || new Date(), 'UTC', "yyyyMMdd'T'HHmmss'Z'");
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, bytes));
  const canonicalHeaders = 'content-type:' + contentType + '\n' + 'host:' + host + '\n' +
    'x-amz-content-sha256:' + payloadHash + '\n' + 'x-amz-date:' + amzDate + '\n';
  const signedHeaders = 'content-type;host;x-amz-content-sha256;x-amz-date';
  const canonicalRequest = [method, path, '', canonicalHeaders, signedHeaders, payloadHash].join('\n');
  const scope = dateStamp + '/auto/s3/aws4_request';
  const stringToSign = ['AWS4-HMAC-SHA256', amzDate, scope,
    hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, canonicalRequest, Utilities.Charset.UTF_8))].join('\n');
  let k = hmacBytes_(strBytes_('AWS4' + cfg.secret), dateStamp);
  k = hmacBytes_(k, 'auto');
  k = hmacBytes_(k, 's3');
  k = hmacBytes_(k, 'aws4_request');
  const signature = hex_(hmacBytes_(k, stringToSign));
  return {
    url: 'https://' + host + path,
    headers: {
      'Authorization': 'AWS4-HMAC-SHA256 Credential=' + cfg.accessKey + '/' + scope + ', SignedHeaders=' + signedHeaders + ', Signature=' + signature,
      'x-amz-date': amzDate,
      'x-amz-content-sha256': payloadHash
    }
  };
}

function r2Put_(cfg, key, bytes, contentType) {
  const req = r2SignedRequest_(cfg, 'PUT', key, bytes, contentType);
  const res = UrlFetchApp.fetch(req.url, { method: 'put', contentType: contentType, payload: bytes, headers: req.headers, muteHttpExceptions: true });
  const code = res.getResponseCode();
  if (code < 200 || code >= 300) throw new Error('Upload ke R2 gagal (' + code + '): ' + res.getContentText().slice(0, 300));
}

function csvCell_(v) {
  const s = String(v == null ? '' : v);
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function cadangkanKeR2() {
  const cfg = r2Config_();
  const ss = getSpreadsheet_();
  const now = new Date();
  const stamp = Utilities.formatDate(now, CONFIG.TIMEZONE, 'yyyy-MM-dd_HHmm');
  const blobs = [];
  const rumus = {};
  ss.getSheets().forEach(function (sh) {
    const rng = sh.getDataRange();
    const vals = rng.getDisplayValues();
    const csv = vals.map(function (r) { return r.map(csvCell_).join(','); }).join('\r\n');
    const name = sh.getName().replace(/[^A-Za-z0-9_-]+/g, '_');
    blobs.push(Utilities.newBlob('\uFEFF' + csv, 'text/csv', name + '.csv'));
    const f = rng.getFormulas();
    const list = [];
    f.forEach(function (row, i) { row.forEach(function (x, j) { if (x) list.push([i + 1, j + 1, x]); }); });
    if (list.length) rumus[sh.getName()] = list;
  });
  blobs.push(Utilities.newBlob(JSON.stringify({
    dibuat: now.toISOString(), spreadsheet: ss.getName(), id: ss.getId(),
    catatan: 'Format rumus: [baris, kolom, rumus]. CSV berisi nilai yang tampil di sheet.', rumus: rumus
  }), 'application/json', 'rumus.json'));
  // Data aplikasi yang tidak ada di sheet (tanpa rahasia: PIN, sesi, kunci R2 tidak ikut).
  const pengaturan = {};
  ['ZAKAT_JSON', 'RAPAT_JSON', 'HARGA_JSON'].forEach(function (k) {
    const v = props_().getProperty(k);
    if (v) { try { pengaturan[k] = JSON.parse(v); } catch (e) { pengaturan[k] = v; } }
  });
  blobs.push(Utilities.newBlob(JSON.stringify(pengaturan), 'application/json', 'pengaturan-aplikasi.json'));
  const zip = Utilities.zip(blobs, 'cadangan-' + stamp + '.zip');
  const key = 'cadangan/' + stamp.slice(0, 4) + '/cadangan-' + stamp + '.zip';
  const bytes = zip.getBytes();
  r2Put_(cfg, key, bytes, 'application/zip');
  props_().setProperty('CADANGAN_TERAKHIR', JSON.stringify({ waktu: now.toISOString(), key: key, ukuran: bytes.length }));
  try { logActivity_(null, 'cadanganR2', { periode: key + ' (' + Math.round(bytes.length / 1024) + ' KB)' }); } catch (e) {}
  return key;
}

// Dijalankan pemicu mingguan: kalau gagal, kirim email ke pemilik.
function cadanganTerjadwal() {
  try {
    cadangkanKeR2();
  } catch (err) {
    const to = Session.getEffectiveUser().getEmail();
    if (to) MailApp.sendEmail(to, 'Cadangan Mencatat Uang ke R2 gagal', 'Cadangan mingguan gagal: ' + (err && err.message ? err.message : err) +
      '\n\nPeriksa Script Property R2_* di Apps Script, lalu jalankan cadangkanKeR2 untuk mencoba lagi.');
    throw err;
  }
}

function pasangCadanganMingguan() {
  hentikanCadanganMingguan();
  ScriptApp.newTrigger('cadanganTerjadwal').timeBased().onWeekDay(ScriptApp.WeekDay.SUNDAY).atHour(2).inTimezone(CONFIG.TIMEZONE).create();
  const key = cadangkanKeR2();
  Logger.log('Cadangan pertama tersimpan: ' + key + '. Berikutnya tiap Minggu pukul 02.00.');
}

function hentikanCadanganMingguan() {
  ScriptApp.getProjectTriggers()
    .filter(function (t) { return t.getHandlerFunction() === 'cadanganTerjadwal'; })
    .forEach(function (t) { ScriptApp.deleteTrigger(t); });
}

function backupInfo_() {
  try { return JSON.parse(props_().getProperty('CADANGAN_TERAKHIR') || 'null'); } catch (e) { return null; }
}

// Keluarkan semua perangkat (mis. HP hilang). Setelah ini semua harus masuk lagi.
function keluarkanSemuaPerangkat() {
  const all = props_().getProperties();
  Object.keys(all).filter(function (k) { return k.indexOf('sess_') === 0; }).forEach(function (k) { props_().deleteProperty(k); });
}

// =====================================================================
// LOG AKTIVITAS (sheet LOG_AKTIVITAS): siapa melakukan apa, kapan.
// =====================================================================
// Isi transaksi dari baris sheet (kolom A-K) untuk log: tanggal · pos · deskripsi · nominal · rekening · pencatat.
function txLogText_(r) {
  const d = parseDateValue_(r[1]);
  const tujuan = String(r[8] || '').trim();
  return [d ? formatIsoDate_(d) : String(r[1] || ''), String(r[5] || '').trim(), String(r[6] || '').trim(), rp_(r[9]),
    String(r[7] || '').trim() + (tujuan ? ' → ' + tujuan : ''), String(r[10] || '').trim()].filter(String).join(' · ');
}

function logActivity_(user, action, req) {
  const p = (req && req.payload) || {};
  let detail = '';
  let before = '';
  if (action === 'addTransaction' || action === 'updateTransaction') {
    detail = [p.tanggal, p.tipe, p.pos, p.deskripsi, rp_(p.nominal), p.akunSumber + (p.akunTujuan ? ' → ' + p.akunTujuan : ''), p.dicatatOleh].filter(String).join(' · ');
    if (action === 'updateTransaction' && LOG_OLD_) before = 'baris ' + LOG_OLD_.row + ': ' + txLogText_(LOG_OLD_.r);
  } else if (action === 'deleteTransaction') {
    detail = 'dihapus';
    before = LOG_OLD_ ? 'baris ' + LOG_OLD_.row + ': ' + txLogText_(LOG_OLD_.r) : 'baris ' + req.rowNum;
  } else if (p && Object.keys(p).length) {
    detail = [p.nama || p.pos || p.untuk || '', p.nominal ? rp_(p.nominal) : '', p.id || ''].filter(String).join(' · ');
  } else if (req && req.periode) {
    detail = req.periode;
  }
  const sh = ensureSheet_(getSpreadsheet_(), CONFIG.SHEETS.LOG, ['Waktu', 'Akun', 'Sebagai', 'Aksi', 'Rincian', 'Sebelumnya']);
  // Sheet log lama belum punya kolom "Sebelumnya": tambahkan judulnya sekali.
  if (before && String(sh.getRange(1, 6).getValue() || '') === '') sh.getRange(1, 6).setValue('Sebelumnya').setFontWeight('bold');
  const akun = req && req.mirrorPeran !== undefined ? '(aplikasi · Cloudflare)' : (user ? user.email : '(PIN keluarga)');
  sh.appendRow([new Date(), akun, user ? user.peran : (req && req.mirrorPeran) || '-', action, detail, before]);
}

// =====================================================================
// RINGKASAN EMAIL BULANAN
// Pasang sekali: di editor Apps Script pilih fungsi "pasangRingkasanEmail" lalu Run.
// Penerima: Script Property EMAIL_RINGKASAN (pisahkan dengan koma), atau email pemilik.
// =====================================================================
function pasangRingkasanEmail() {
  ScriptApp.getProjectTriggers()
    .filter(function (t) { return t.getHandlerFunction() === 'kirimRingkasanBulanan'; })
    .forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('kirimRingkasanBulanan')
    .timeBased().onMonthDay(25).atHour(20).inTimezone(CONFIG.TIMEZONE)
    .create();
  kirimRingkasanBulanan();  // kirim contoh sekarang supaya langsung terlihat hasilnya
}

function hentikanRingkasanEmail() {
  ScriptApp.getProjectTriggers()
    .filter(function (t) { return t.getHandlerFunction() === 'kirimRingkasanBulanan'; })
    .forEach(function (t) { ScriptApp.deleteTrigger(t); });
}

function rp_(n) {
  const v = Math.round(Number(n) || 0);
  return (v < 0 ? '-' : '') + 'Rp' + Math.abs(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function esc_(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function kirimRingkasanBulanan() {
  const periode = computePeriodeBuku_(new Date());
  const data = getAppData(periode);
  if (!data.ok) throw new Error(data.message);
  const kpi = data.dashboard.kpi;
  const prop = PropertiesService.getScriptProperties().getProperty('EMAIL_RINGKASAN');
  const to = String(prop || Session.getEffectiveUser().getEmail() || '').trim();
  if (!to) throw new Error('Penerima email belum diatur (Script Property EMAIL_RINGKASAN).');

  const rows = data.dashboard.kantongSummary.map(function (k) {
    const over = k.sisa < 0;
    return '<tr><td style="padding:6px 8px">' + esc_(k.kantong) + '</td>' +
      '<td style="padding:6px 8px;text-align:right">' + rp_(k.realisasi) + '</td>' +
      '<td style="padding:6px 8px;text-align:right">' + rp_(k.anggaran) + '</td>' +
      '<td style="padding:6px 8px;text-align:right;color:' + (over ? '#e11d48' : '#059669') + '">' + rp_(k.sisa) + '</td>' +
      '<td style="padding:6px 8px">' + esc_(k.status) + '</td></tr>';
  }).join('');

  const top = data.transactions
    .filter(function (t) { return t.periode === periode && t.tipe === 'Pengeluaran'; })
    .sort(function (a, b) { return b.nominal - a.nominal; })
    .slice(0, 5)
    .map(function (t) { return '<li>' + esc_(t.deskripsi || t.pos) + ' · ' + rp_(t.nominal) + ' <span style="color:#6b7280">(' + esc_(t.tanggalDisplay) + ', ' + esc_(t.dicatatOleh) + ')</span></li>'; })
    .join('');

  const over = data.dashboard.kantongSummary.filter(function (k) { return k.sisa < 0; });
  const html =
    '<div style="font-family:Arial,sans-serif;max-width:560px;color:#13221b">' +
    '<h2 style="margin:0 0 4px">Ringkasan Keuangan ' + esc_(periode) + '</h2>' +
    '<p style="margin:0 0 16px;color:#5c6f65">Siklus buku tgl 26–25 · ' + esc_(data.spreadsheetName) + '</p>' +
    '<table style="border-collapse:collapse;width:100%;margin-bottom:16px">' +
    '<tr><td>Pemasukan</td><td style="text-align:right"><b>' + rp_(kpi.pemasukanPeriode) + '</b></td></tr>' +
    '<tr><td>Pengeluaran</td><td style="text-align:right"><b>' + rp_(kpi.pengeluaranKonsumsi) + '</b></td></tr>' +
    '<tr><td>Ditabung</td><td style="text-align:right"><b>' + rp_(kpi.tabunganPeriode) + '</b> dari target ' + rp_(kpi.targetTabungan) + '</td></tr>' +
    '<tr><td>Sisa anggaran</td><td style="text-align:right"><b>' + rp_(kpi.sisaAlokasiGaji) + '</b></td></tr>' +
    '<tr><td>Total semua rekening</td><td style="text-align:right"><b>' + rp_(kpi.totalSeluruhRekening) + '</b></td></tr>' +
    '</table>' +
    (over.length ? '<p style="background:#ffe4e6;padding:10px;border-radius:8px">Melebihi anggaran: <b>' +
      over.map(function (k) { return esc_(k.kantong) + ' (' + rp_(-k.sisa) + ')'; }).join(', ') + '</b></p>' : '') +
    '<h3 style="margin:16px 0 6px">Per kantong</h3>' +
    '<table style="border-collapse:collapse;width:100%;font-size:13px">' +
    '<tr style="background:#f4f6f5"><th style="padding:6px 8px;text-align:left">Kantong</th><th style="padding:6px 8px;text-align:right">Terpakai</th>' +
    '<th style="padding:6px 8px;text-align:right">Anggaran</th><th style="padding:6px 8px;text-align:right">Sisa</th><th style="padding:6px 8px;text-align:left">Status</th></tr>' +
    rows + '</table>' +
    (top ? '<h3 style="margin:16px 0 6px">5 pengeluaran terbesar</h3><ol style="padding-left:18px;font-size:13px">' + top + '</ol>' : '') +
    '<p style="margin-top:20px"><a href="' + CONFIG.APP_URL + '" style="background:#0f766e;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none">Buka Mencatat Uang</a></p>' +
    '</div>';

  MailApp.sendEmail({ to: to, subject: 'Ringkasan Keuangan ' + periode, htmlBody: html });
}

function setSheetActivePeriode(periodeStr) {
  try { CacheService.getScriptCache().remove('i3_periodes'); } catch (e) {}
  const d = periodeToDate_(periodeStr);
  if (!d) throw new Error('Format periode tidak valid: ' + periodeStr);

  const ss = getSpreadsheet_();
  const dashSheet = ss.getSheetByName(CONFIG.SHEETS.DASHBOARD);
  const cell = dashSheet.getRange('I3');

  try {
    cell.setValue(d);
  } catch (e) {
    try {
      cell.setValue(periodeStr);
    } catch (e2) {
      throw new Error('Periode "' + periodeStr + '" belum ada di daftar dropdown DASHBOARD_RINGKASAN!I3.');
    }
  }

  SpreadsheetApp.flush();
  return getAppData(periodeStr);
}


// =====================================================================
// ZAKAT MAAL: pengaturan bersama Suami & Istri (harga emas, emas, harta lain,
// utang, awal haul). Disimpan di Script Properties (sudah dibaca di setiap
// permintaan), jadi tidak menambah waktu muat. Saldo rekening & talangan
// diambil dari data aplikasi; perhitungannya di aplikasi.
// =====================================================================
const ZAKAT_KEY_ = 'ZAKAT_JSON';
const ZAKAT_PERAN_ = ['Suami', 'Istri'];

function readZakat_() {
  try {
    const raw = props_().getProperty(ZAKAT_KEY_);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function saveZakat(p) {
  if (!p) throw new Error('Data zakat kosong.');
  const num = function (v, label) {
    const n = toNumber_(v);
    if (n < 0 || !isFinite(n)) throw new Error(label + ' tidak boleh negatif.');
    return n;
  };
  const out = {
    hargaEmas: num(p.hargaEmas, 'Harga emas'),
    bagiBersama: Math.max(0, Math.min(100, Math.round(toNumber_(p.bagiBersama === undefined ? 50 : p.bagiBersama)))),
    piutang: p.piutang !== false,
    orang: {},
    diubah: formatIsoDate_(new Date())
  };
  ZAKAT_PERAN_.forEach(function (peran) {
    const o = (p.orang && p.orang[peran]) || {};
    let haul = String(o.haulMulai || '').trim();
    if (haul && !/^\d{4}-\d{2}-\d{2}$/.test(haul)) throw new Error('Tanggal awal haul ' + peran + ' tidak valid.');
    out.orang[peran] = {
      emasGram: num(o.emasGram, 'Emas ' + peran),
      hartaLain: num(o.hartaLain, 'Harta lain ' + peran),
      utang: num(o.utang, 'Utang ' + peran),
      haulMulai: haul,
      dibayar: /^\d{4}-\d{2}-\d{2}$/.test(String(o.dibayar || '')) ? String(o.dibayar) : ''
    };
  });
  props_().setProperty(ZAKAT_KEY_, JSON.stringify(out));
  return getAppData(p.selectedPeriode);
}


// =====================================================================
// RAPAT BULANAN BERDUA: hasil rapat per periode (mood, tebakan, apresiasi,
// rencana bulan depan, evaluasi rencana bulan lalu). Disimpan di Script
// Properties (12 periode terakhir), jadi tidak menambah waktu muat.
// =====================================================================
const RAPAT_KEY_ = 'RAPAT_JSON';
const RAPAT_MAX_ = 12;
const RAPAT_MOODS_ = ['lega', 'cukup', 'biasa', 'cemas'];

function readRapat_() {
  try { return JSON.parse(props_().getProperty(RAPAT_KEY_) || '{}'); } catch (e) { return {}; }
}

function periodeKey_(label) {
  const parts = String(label || '').trim().split(/\s+/);
  const idx = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'].indexOf(parts[0]);
  const yr = parseInt(parts[1], 10);
  return idx === -1 || isNaN(yr) ? -1 : yr * 12 + idx;
}

function saveRapat(p) {
  const periode = String((p && p.periode) || '').trim();
  if (periodeKey_(periode) === -1) throw new Error('Periode rapat tidak valid.');
  const d = (p && p.data) || {};
  const text = function (v) { return String(v || '').trim().slice(0, 300); };
  const pair = function (o, fn) { o = o || {}; return { Suami: fn(o.Suami), Istri: fn(o.Istri) }; };
  const rec = {
    tanggal: formatIsoDate_(new Date()),
    mood: pair(d.mood, function (v) { return RAPAT_MOODS_.indexOf(v) === -1 ? '' : v; }),
    tebak: pair(d.tebak, function (v) { const n = toNumber_(v); return isFinite(n) ? n : 0; }),
    apresiasi: pair(d.apresiasi, text),
    rencana: (Array.isArray(d.rencana) ? d.rencana : []).map(text).filter(String).slice(0, 5),
    evaluasi: (Array.isArray(d.evaluasi) ? d.evaluasi : []).slice(0, 5).map(function (v) { return v === true; })
  };
  const all = readRapat_();
  all[periode] = rec;
  const keys = Object.keys(all).sort(function (a, b) { return periodeKey_(b) - periodeKey_(a); });
  const kept = {};
  keys.slice(0, RAPAT_MAX_).forEach(function (k) { kept[k] = all[k]; });
  props_().setProperty(RAPAT_KEY_, JSON.stringify(kept));
  return getAppData(p.selectedPeriode || periode);
}


// =====================================================================
// TABUNGAN & ASET: investasi, emas, valas (sheet ASET, dibuat otomatis).
// Kolom: A ID | B Jenis | C Nama | D Rincian | E Jumlah | F Kadar | G Modal | H Nilai kini
//        I Tanggal | J Tujuan | K Dicatat Oleh
// Isinya disimpan sementara di cache (10 menit) supaya membuka aplikasi tidak
// bertambah lambat; setiap simpan/hapus dari aplikasi langsung memperbarui cache.
// Harga emas per merek & kurs valas: Script Property HARGA_JSON.
// =====================================================================
const ASET_HEADERS = ['ID', 'Jenis', 'Nama', 'Rincian', 'Jumlah', 'Kadar (karat)', 'Modal (Rp)', 'Nilai kini (Rp)', 'Tanggal', 'Tujuan', 'Dicatat Oleh'];
const ASET_JENIS_ = ['investasi', 'emas', 'valas'];
const ASET_CACHE_ = 'aset_rows_v1';

function readAset_(ss) {
  const cache = CacheService.getScriptCache();
  try {
    const hit = cache.get(ASET_CACHE_);
    if (hit) return JSON.parse(hit);
  } catch (e) {}
  const sh = ss.getSheetByName(CONFIG.SHEETS.ASET);
  const rows = (!sh || sh.getLastRow() < 2) ? [] : sh.getRange(2, 1, sh.getLastRow() - 1, 11).getValues()
    .map(function (r) {
      return {
        id: String(r[0] || '').trim(),
        jenis: String(r[1] || '').trim().toLowerCase(),
        nama: String(r[2] || '').trim(),
        rincian: String(r[3] || '').trim(),
        jumlah: toNumber_(r[4]),
        kadar: toNumber_(r[5]) || 24,
        modal: toNumber_(r[6]),
        nilai: toNumber_(r[7]),
        tanggal: isoText_(r[8]),
        tujuan: String(r[9] || '').trim(),
        dicatatOleh: String(r[10] || '').trim()
      };
    })
    .filter(function (a) { return a.id && ASET_JENIS_.indexOf(a.jenis) !== -1; });
  try { cache.put(ASET_CACHE_, JSON.stringify(rows), 600); } catch (e) {}
  return rows;
}

function findAsetRow_(sh, id) {
  if (!sh || sh.getLastRow() < 2) return -1;
  const ids = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) if (String(ids[i][0]).trim() === id) return i + 2;
  return -1;
}

function saveAset(p) {
  const id = String((p && p.id) || '').trim();
  const jenis = String(p.jenis || '').trim().toLowerCase();
  const nama = String(p.nama || '').trim().slice(0, 120);
  const jumlah = toNumber_(p.jumlah);
  const modal = toNumber_(p.modal);
  const nilai = toNumber_(p.nilai);
  const kadar = jenis === 'emas' ? (toNumber_(p.kadar) || 24) : '';
  const tanggal = parseDateValue_(p.tanggal);
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(id)) throw new Error('ID aset tidak valid.');
  if (ASET_JENIS_.indexOf(jenis) === -1) throw new Error('Jenis aset tidak dikenal.');
  if (!nama) throw new Error('Isi nama aset.');
  if (modal < 0 || nilai < 0 || jumlah < 0) throw new Error('Angka tidak boleh negatif.');
  if (jenis !== 'investasi' && !(jumlah > 0)) throw new Error(jenis === 'emas' ? 'Isi berat emas (gram).' : 'Isi jumlah mata uang asing.');
  if (jenis === 'emas' && (kadar < 1 || kadar > 24)) throw new Error('Kadar emas 1–24 karat.');
  if (!tanggal) throw new Error('Tanggal tidak valid.');

  const ss = getSpreadsheet_();
  const sh = ensureSheet_(ss, CONFIG.SHEETS.ASET, ASET_HEADERS);
  let row = findAsetRow_(sh, id);
  if (row === -1) row = sh.getLastRow() + 1;
  sh.getRange(row, 1, 1, 4).setNumberFormat('@');
  sh.getRange(row, 9, 1, 3).setNumberFormat('@');
  sh.getRange(row, 7, 1, 2).setNumberFormat('"Rp"#,##0');
  sh.getRange(row, 1, 1, 11).setValues([[id, jenis, nama, String(p.rincian || '').trim().slice(0, 60), jumlah, kadar, modal,
    jenis === 'investasi' ? (nilai || modal) : '', formatIsoDate_(tanggal), String(p.tujuan || '').trim().slice(0, 120), String(p.dicatatOleh || '').trim()]]);
  SpreadsheetApp.flush();
  CacheService.getScriptCache().remove(ASET_CACHE_);
  return getAppData(p.selectedPeriode);
}

function deleteAset(p) {
  const ss = getSpreadsheet_();
  const sh = ss.getSheetByName(CONFIG.SHEETS.ASET);
  const row = findAsetRow_(sh, String((p && p.id) || '').trim());
  if (row !== -1) sh.deleteRow(row);   // sudah tidak ada = dianggap berhasil
  SpreadsheetApp.flush();
  CacheService.getScriptCache().remove(ASET_CACHE_);
  return getAppData(p.selectedPeriode);
}

const HARGA_KEY_ = 'HARGA_JSON';
function readHarga_() {
  try { return JSON.parse(props_().getProperty(HARGA_KEY_) || 'null'); } catch (e) { return null; }
}

function saveHarga(p) {
  const clean = function (o, keyRe) {
    const out = {};
    Object.keys(o || {}).slice(0, 20).forEach(function (k) {
      const key = String(k).trim().slice(0, 30);
      const n = toNumber_(o[k]);
      if (key && keyRe.test(key) && n > 0) out[key] = n;
    });
    return out;
  };
  const sel = toNumber_(p && p.selisihJual);
  const out = {
    emas: clean(p && p.emas, /^[A-Za-z0-9 .&'-]+$/),
    kurs: clean(p && p.kurs, /^[A-Z]{3}$/),
    selisihJual: sel >= 0 && sel <= 20 ? sel : 1.5,
    diubah: formatIsoDate_(new Date())
  };
  props_().setProperty(HARGA_KEY_, JSON.stringify(out));
  return getAppData(p && p.selectedPeriode);
}


// =====================================================================
// UTANG & CICILAN (sheet UTANG, dibuat otomatis; dibaca lewat cache 10 menit).
// Kolom: A ID | B Nama | C Pemberi | D Total (Rp) | E Cicilan (Rp) | F Tgl jatuh tempo
//        G Mulai | H Dibayar (Rp) | I Bunga (% th) | J Jenis bunga | K Pokok (Rp) | L Dicatat Oleh
// Piutang memakai TALANGAN.
// =====================================================================
const UTANG_HEADERS = ['ID', 'Nama', 'Pemberi', 'Total (Rp)', 'Cicilan (Rp)', 'Tgl jatuh tempo', 'Mulai', 'Dibayar (Rp)', 'Bunga (% th)', 'Jenis bunga', 'Pokok (Rp)', 'Dicatat Oleh'];
const UTANG_CACHE_ = 'utang_rows_v1';

function readUtang_(ss) {
  const cache = CacheService.getScriptCache();
  try { const hit = cache.get(UTANG_CACHE_); if (hit) return JSON.parse(hit); } catch (e) {}
  const sh = ss.getSheetByName(CONFIG.SHEETS.UTANG);
  const rows = (!sh || sh.getLastRow() < 2) ? [] : sh.getRange(2, 1, sh.getLastRow() - 1, 12).getValues()
    .map(function (r) {
      return {
        id: String(r[0] || '').trim(), nama: String(r[1] || '').trim(), pemberi: String(r[2] || '').trim(),
        total: toNumber_(r[3]), cicilan: toNumber_(r[4]), hari: toNumber_(r[5]), mulai: isoText_(r[6]),
        dibayar: toNumber_(r[7]), bunga: toNumber_(r[8]), jenisBunga: String(r[9] || '').trim(), pokok: toNumber_(r[10]),
        dicatatOleh: String(r[11] || '').trim()
      };
    })
    .filter(function (u) { return u.id && u.nama; });
  try { cache.put(UTANG_CACHE_, JSON.stringify(rows), 600); } catch (e) {}
  return rows;
}

function utangSheet_() { return ensureSheet_(getSpreadsheet_(), CONFIG.SHEETS.UTANG, UTANG_HEADERS); }

function saveUtang(p) {
  const id = String((p && p.id) || '').trim();
  const nama = String(p.nama || '').trim().slice(0, 120);
  const total = toNumber_(p.total), cicilan = toNumber_(p.cicilan), dibayar = toNumber_(p.dibayar);
  const hari = Math.round(toNumber_(p.hari));
  const mulai = parseDateValue_(p.mulai);
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(id)) throw new Error('ID utang tidak valid.');
  if (!nama) throw new Error('Isi nama utang.');
  if (!(total > 0)) throw new Error('Isi total yang harus dibayar.');
  if (cicilan < 0 || dibayar < 0) throw new Error('Angka tidak boleh negatif.');
  if (dibayar > total) throw new Error('Yang sudah dibayar melebihi total utang.');
  if (hari && (hari < 1 || hari > 31)) throw new Error('Tanggal jatuh tempo 1–31.');
  if (!mulai) throw new Error('Tanggal mulai tidak valid.');
  const sh = utangSheet_();
  let row = findAsetRow_(sh, id);
  if (row === -1) row = sh.getLastRow() + 1;
  sh.getRange(row, 1, 1, 3).setNumberFormat('@');
  sh.getRange(row, 7, 1, 1).setNumberFormat('@');
  sh.getRange(row, 10, 1, 1).setNumberFormat('@');
  sh.getRange(row, 12, 1, 1).setNumberFormat('@');
  sh.getRange(row, 4, 1, 2).setNumberFormat('"Rp"#,##0');
  sh.getRange(row, 8, 1, 1).setNumberFormat('"Rp"#,##0');
  sh.getRange(row, 1, 1, 12).setValues([[id, nama, String(p.pemberi || '').trim().slice(0, 80), total, cicilan, hari || '',
    formatIsoDate_(mulai), dibayar, toNumber_(p.bunga) || '', String(p.jenisBunga || '').trim().slice(0, 20), toNumber_(p.pokok) || '', String(p.dicatatOleh || '').trim()]]);
  SpreadsheetApp.flush();
  CacheService.getScriptCache().remove(UTANG_CACHE_);
  return getAppData(p.selectedPeriode);
}

function deleteUtang(p) {
  const sh = getSpreadsheet_().getSheetByName(CONFIG.SHEETS.UTANG);
  const row = findAsetRow_(sh, String((p && p.id) || '').trim());
  if (row !== -1) sh.deleteRow(row);
  SpreadsheetApp.flush();
  CacheService.getScriptCache().remove(UTANG_CACHE_);
  return getAppData(p && p.selectedPeriode);
}

// Tambah pembayaran (requestId mencegah tercatat dua kali saat dikirim ulang).
function bayarUtang(p) {
  const sh = getSpreadsheet_().getSheetByName(CONFIG.SHEETS.UTANG);
  const row = findAsetRow_(sh, String((p && p.id) || '').trim());
  if (row === -1) throw staleError_('Utang ini sudah dihapus dari perangkat lain. Data terbaru sudah dimuat ulang.');
  const nominal = toNumber_(p.nominal);
  if (!(nominal > 0)) throw new Error('Isi jumlah pembayaran.');
  const total = toNumber_(sh.getRange(row, 4).getValue());
  const dibayar = toNumber_(sh.getRange(row, 8).getValue());
  sh.getRange(row, 8).setValue(Math.min(total, dibayar + nominal));
  SpreadsheetApp.flush();
  CacheService.getScriptCache().remove(UTANG_CACHE_);
  return getAppData(p.selectedPeriode);
}


// =====================================================================
// TRANSAKSI BERULANG (SPP, langganan, arisan, cicilan): templat bulanan.
// Disimpan di Script Property BERULANG_JSON (maks 25). "terakhir" = bulan
// (YYYY-MM) terakhir dicatat atau dilewati, supaya tidak muncul dua kali.
// =====================================================================
const BERULANG_KEY_ = 'BERULANG_JSON';
const BERULANG_MAX_ = 25;

function readBerulang_() {
  try { const v = JSON.parse(props_().getProperty(BERULANG_KEY_) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
}
function writeBerulang_(list) { props_().setProperty(BERULANG_KEY_, JSON.stringify(list)); }

function saveBerulang(p) {
  const id = String((p && p.id) || '').trim();
  const t = (p && p.template) || {};
  const hari = Math.round(toNumber_(p.hari));
  const nominal = toNumber_(t.nominal);
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(id)) throw new Error('ID transaksi rutin tidak valid.');
  if (['Pemasukan', 'Pengeluaran', 'Transfer'].indexOf(String(t.tipe || '')) === -1) throw new Error('Jenis transaksi tidak valid.');
  if (!String(t.pos || '').trim()) throw new Error('Pilih pos anggaran.');
  if (!(nominal > 0)) throw new Error('Nominal harus lebih dari 0.');
  if (!(hari >= 1 && hari <= 31)) throw new Error('Tanggal rutin 1–31.');
  const text = function (v, n) { return String(v || '').trim().slice(0, n || 120); };
  const item = {
    id: id, hari: hari, aktif: p.aktif !== false, terakhir: /^\d{4}-\d{2}$/.test(String(p.terakhir || '')) ? String(p.terakhir) : '',
    template: { tipe: t.tipe, kantong: text(t.kantong), pos: text(t.pos), deskripsi: text(t.deskripsi), akunSumber: text(t.akunSumber),
      akunTujuan: text(t.akunTujuan), nominal: nominal, dicatatOleh: text(t.dicatatOleh, 20) }
  };
  const list = readBerulang_().filter(function (x) { return x.id !== id; });
  if (list.length >= BERULANG_MAX_) throw new Error('Maksimal ' + BERULANG_MAX_ + ' transaksi rutin.');
  list.push(item);
  list.sort(function (a, b) { return a.hari - b.hari; });
  writeBerulang_(list);
  return getAppData(p.selectedPeriode);
}

function deleteBerulang(p) {
  const id = String((p && p.id) || '').trim();
  writeBerulang_(readBerulang_().filter(function (x) { return x.id !== id; }));
  return getAppData(p && p.selectedPeriode);
}

function tandaiBerulang(p) {
  const id = String((p && p.id) || '').trim();
  const bulan = String((p && p.bulan) || '');
  if (!/^\d{4}-\d{2}$/.test(bulan)) throw new Error('Bulan tidak valid.');
  const list = readBerulang_();
  const item = list.find(function (x) { return x.id === id; });
  if (!item) throw staleError_('Transaksi rutin ini sudah dihapus dari perangkat lain.');
  if (!item.terakhir || item.terakhir < bulan) item.terakhir = bulan;
  writeBerulang_(list);
  return getAppData(p.selectedPeriode);
}


// =====================================================================
// NOTIFIKASI PENGINGAT (Web Push lewat Cloudflare Worker)
// - Aplikasi mendaftarkan HP (savePushSub) → Script Property PUSH_SUBS.
// - Worker terjadwal (06.30 & 19.30 WIB) memanggil pushJobs dengan PUSH_TOKEN,
//   lalu mengirim pesan ke setiap HP. Kunci VAPID disimpan di PUSH_VAPID.
// Jalankan pasangNotifikasi() sekali dari editor untuk membuat PUSH_TOKEN,
// lalu salin token itu ke Cloudflare (Variables and Secrets → PUSH_TOKEN).
// =====================================================================
const PUSH_TOKEN_ACTIONS_ = ['pushJobs', 'pushVapid', 'pushVapidSave', 'pushPrune', 'pushSubs', 'exportAll', 'mirrorBatch', 'setBackend'];
const PUSH_SUBS_MAX_ = 10;

function pushSubs_() { try { const v = JSON.parse(props_().getProperty('PUSH_SUBS') || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }

function pasangNotifikasi() {
  const pr = PropertiesService.getScriptProperties();
  let token = pr.getProperty('PUSH_TOKEN');
  if (!token) {
    token = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
    pr.setProperty('PUSH_TOKEN', token);
  }
  Logger.log('Salin token ini ke Cloudflare → Workers & Pages → mencatat-uang → Settings → Variables and Secrets → Add → Secret, nama PUSH_TOKEN:\n' + token);
  return token;
}

function handlePushToken_(action, req) {
  const expected = PropertiesService.getScriptProperties().getProperty('PUSH_TOKEN') || '';
  const given = String(req.token || '');
  const digest = function (x) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, x)); };
  if (expected.length < 24 || digest(given) !== digest(expected)) {
    Utilities.sleep(500);
    return { ok: false, unauthorized: true, message: 'Token notifikasi tidak cocok.' };
  }
  const pr = PropertiesService.getScriptProperties();
  if (action === 'pushVapid') {
    const v = pr.getProperty('PUSH_VAPID');
    return { ok: true, vapid: v ? JSON.parse(v) : null };
  }
  if (action === 'pushVapidSave') {
    const cur = pr.getProperty('PUSH_VAPID');
    if (!cur) {
      const k = req.vapid || {};
      if (!/^[A-Za-z0-9_-]{80,100}$/.test(String(k.publicKey || '')) || !k.privateJwk || !k.privateJwk.d) throw new Error('Kunci VAPID tidak valid.');
      pr.setProperty('PUSH_VAPID', JSON.stringify({ publicKey: k.publicKey, privateJwk: k.privateJwk }));
    }
    return { ok: true, vapid: JSON.parse(pr.getProperty('PUSH_VAPID')) };
  }
  if (action === 'pushPrune') {
    const gone = Array.isArray(req.endpoints) ? req.endpoints.map(String) : [];
    const subs = pushSubs_().filter(function (x) { return gone.indexOf(x.endpoint) === -1; });
    pr.setProperty('PUSH_SUBS', JSON.stringify(subs));
    return { ok: true, sisa: subs.length };
  }
  if (action === 'pushSubs') return { ok: true, subs: pushSubs_() };
  if (action === 'exportAll') return { ok: true, data: exportAll_() };
  if (action === 'mirrorBatch') return mirrorBatch_(req.jobs || []);
  if (action === 'setBackend') {
    const url = String(req.url || '').trim();
    if (url && !/^https:\/\/[A-Za-z0-9.-]+\.workers\.dev\/api$/.test(url)) throw new Error('Alamat server Cloudflare tidak valid.');
    if (url) pr.setProperty('BACKEND_URL', url); else pr.deleteProperty('BACKEND_URL');
    return { ok: true, backend: url || 'sheet' };
  }
  const slot = req.slot === 'pagi' ? 'pagi' : 'malam';
  return { ok: true, subs: pushSubs_(), messages: pushMessages_(slot, new Date()), url: CONFIG.APP_URL };
}

function savePushSub(p, user) {
  const sub = (p && p.sub) || {};
  const endpoint = String(sub.endpoint || '');
  const keys = sub.keys || {};
  if (!/^https:\/\/[A-Za-z0-9.-]+\//.test(endpoint) || endpoint.length > 600) throw new Error('Alamat notifikasi tidak valid.');
  if (!/^[A-Za-z0-9_-]{80,100}$/.test(String(keys.p256dh || '')) || !/^[A-Za-z0-9_-]{16,30}$/.test(String(keys.auth || ''))) throw new Error('Kunci notifikasi tidak valid.');
  const peran = user ? user.peran : String(p.peran || '').trim().slice(0, 20);
  const subs = pushSubs_().filter(function (x) { return x.endpoint !== endpoint; });
  subs.push({ endpoint: endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth }, peran: peran, dibuat: formatIsoDate_(new Date()) });
  props_().setProperty('PUSH_SUBS', JSON.stringify(subs.slice(-PUSH_SUBS_MAX_)));
  return { ok: true, terdaftar: subs.slice(-PUSH_SUBS_MAX_).length };
}

function deletePushSub(p) {
  const endpoint = String((p && p.endpoint) || '');
  const subs = pushSubs_().filter(function (x) { return x.endpoint !== endpoint; });
  props_().setProperty('PUSH_SUBS', JSON.stringify(subs));
  return { ok: true, terdaftar: subs.length };
}

function rpShort_(n) {
  n = Math.round(Number(n) || 0);
  if (n >= 1e6) return 'Rp' + (Math.round(n / 1e5) / 10).toString().replace('.', ',') + 'jt';
  if (n >= 1e3) return 'Rp' + Math.round(n / 1e3) + 'rb';
  return 'Rp' + n;
}

// Isi pengingat: pagi = yang jatuh tempo hari ini; malam = belum mencatat hari ini + besok.
function pushMessages_(slot, now) {
  const todayIso = formatIsoDate_(now);
  const parts = todayIso.split('-').map(Number);
  const today = new Date(parts[0], parts[1] - 1, parts[2]);
  const target = slot === 'pagi' ? today : new Date(parts[0], parts[1] - 1, parts[2] + 1);
  const when = slot === 'pagi' ? 'hari ini' : 'besok';
  const lastDay = function (d) { return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); };
  const isDue = function (day) { return day && Math.min(day, lastDay(target)) === target.getDate(); };
  const ym = target.getFullYear() + '-' + ('0' + (target.getMonth() + 1)).slice(-2);
  const data = getAppData(computePeriodeBuku_(target));
  const msgs = [];
  if (!data || !data.ok) return msgs;

  if (slot === 'malam' && !(data.transactions || []).some(function (t) { return t.tanggal === todayIso; })) {
    msgs.push({ tag: 'catat', title: 'Belum ada catatan hari ini', body: 'Ada belanja atau pemasukan hari ini? Yuk dicatat sebelum lupa 🌻' });
  }
  const rem = data.reminders || {};
  const bills = ((data.dashboard && data.dashboard.posSummary) || []).filter(function (b) { return rem[b.pos] && b.realisasi < b.anggaran && isDue(rem[b.pos]); });
  if (bills.length) {
    msgs.push({ tag: 'tagihan', title: 'Tagihan jatuh tempo ' + when, body: bills.slice(0, 4).map(function (b) { return b.pos + ' (' + rpShort_(b.anggaran - b.realisasi) + ')'; }).join(', ') });
  }
  const debts = (data.utang || []).filter(function (u) { return u.total > u.dibayar && isDue(u.hari); });
  if (debts.length) {
    msgs.push({ tag: 'cicilan', title: 'Cicilan jatuh tempo ' + when, body: debts.map(function (u) { return u.nama + (u.cicilan ? ' ' + rpShort_(u.cicilan) : ''); }).join(', ') });
  }
  const rutin = (data.berulang || []).filter(function (x) { return x.aktif !== false && (!x.terakhir || x.terakhir < ym) && isDue(x.hari); });
  if (rutin.length) {
    msgs.push({ tag: 'rutin', title: 'Transaksi rutin ' + when, body: rutin.map(function (x) { return (x.template.deskripsi || x.template.pos) + ' ' + rpShort_(x.template.nominal); }).join(', ') + '. Catat dengan sekali ketuk di Beranda.' });
  }
  const gaji = (data.posOptions || []).map(function (o) { return o.pos; });
  const payday = (target.getDate() === 26 && gaji.indexOf('Gaji Tgl 26') !== -1) || (target.getDate() === 1 && gaji.indexOf('Gaji Tgl 1') !== -1);
  if (payday) msgs.push({ tag: 'gajian', title: slot === 'pagi' ? 'Hari ini gajian! 🎉' : 'Besok gajian 🎉', body: 'Catat gaji dan langsung setor tabungan sebelum uangnya terpakai belanja.' });
  if (slot === 'malam' && data.zakat && data.zakat.orang) {
    ['Suami', 'Istri'].forEach(function (peran) {
      const o = data.zakat.orang[peran];
      if (!o || !o.haulMulai) return;
      const hp = o.haulMulai.split('-').map(Number);
      const jatuh = new Date(hp[0], hp[1] - 1, hp[2] + 354);
      const days = Math.round((jatuh - today) / 86400000);
      if (days >= 0 && days <= 3 && !(o.dibayar && o.dibayar >= formatIsoDate_(jatuh))) {
        msgs.push({ tag: 'zakat-' + peran, title: 'Haul zakat maal ' + peran + (days ? ' ' + days + ' hari lagi' : ' hari ini'), body: 'Cek di tab Zakat apakah harta sudah mencapai nishab, lalu tunaikan zakatnya 🤲' });
      }
    });
  }
  return msgs.slice(0, 4);
}


// =====================================================================
// PINDAH KE CLOUDFLARE (D1): ekspor sekali & salinan perubahan ke sheet.
// - exportAll  : seluruh isi spreadsheet untuk diimpor Worker ke D1.
// - mirrorBatch: perubahan dari aplikasi (D1) diputar ulang di sheet memakai fungsi yang
//                sama (runWriteAction_), termasuk LOG_AKTIVITAS. requestId mencegah dobel.
// Keduanya hanya bisa dipanggil Worker dengan PUSH_TOKEN.
// =====================================================================
function exportAll_() {
  CacheService.getScriptCache().removeAll([ASET_CACHE_, UTANG_CACHE_, 'i3_periodes']);
  const app = getAppData(null);
  if (!app || !app.ok) throw new Error((app && app.message) || 'Gagal membaca spreadsheet.');
  const ss = getSpreadsheet_();
  const cat = ss.getSheetByName(CONFIG.SHEETS.CATATAN);
  const last = lastCatatanRow_(cat);
  const n = last - CONFIG.CATATAN_START_ROW + 1;
  const catatan = [];
  if (n > 0) {
    const vals = cat.getRange(CONFIG.CATATAN_START_ROW, 2, n, 10).getValues();
    const forms = cat.getRange(CONFIG.CATATAN_START_ROW, 3, n, 3).getFormulas();
    vals.forEach(function (r, i) {
      const hasDate = r[0] !== '' && r[0] !== null;
      const hasAmount = r[8] !== '' && r[8] !== null && toNumber_(r[8]) !== 0;
      const hasDesc = String(r[5] || '').trim() !== '';
      if (!hasDate && !hasAmount && !hasDesc) return;
      const d = parseDateValue_(r[0]);
      catatan.push({ baris: CONFIG.CATATAN_START_ROW + i, tanggal: d ? formatIsoDate_(d) : String(r[0] || '').trim(),
        periodeTetap: forms[i][0] ? '' : periodeLabel_(r[1]),
        tipe: String(r[2] || '').trim(), tipeRumus: Boolean(forms[i][1]), kantong: String(r[3] || '').trim(), kantongRumus: Boolean(forms[i][2]),
        pos: String(r[4] || '').trim(), deskripsi: String(r[5] || '').trim(), akunSumber: String(r[6] || '').trim(), akunTujuan: String(r[7] || '').trim(),
        nominal: toNumber_(r[8]), dicatatOleh: String(r[9] || '').trim() });
    });
  }
  const ang = ss.getSheetByName(CONFIG.SHEETS.ANGGARAN);
  const angN = CONFIG.ANGGARAN_END_ROW - CONFIG.ANGGARAN_START_ROW + 1;
  const angVals = ang.getRange(CONFIG.ANGGARAN_START_ROW, 2, angN, 5).getValues();
  const angForms = ang.getRange(CONFIG.ANGGARAN_START_ROW, 6, angN, 1).getFormulas();
  const anggaran = [];
  angVals.forEach(function (r, i) {
    if (!String(r[0] || '').trim()) return;
    anggaran.push({ baris: CONFIG.ANGGARAN_START_ROW + i, pos: String(r[0]).trim(), kantong: String(r[1] || '').trim(), alokasi26: toNumber_(r[2]),
      alokasi1: toNumber_(r[3]), anggaran: toNumber_(r[4]), anggaranRumus: Boolean(angForms[i][0]) });
  });
  return {
    namaSpreadsheet: ss.getName(), periodeAktif: app.activePeriodeSheet, periodeDaftar: app.periodes, catatan: catatan,
    rekening: app.accounts.map(function (a) { return { baris: a.rowNum, no: a.no, nama: a.nama, kategori: a.kategori, pemilik: a.pemilik, saldoAwal: a.saldoAwal, keterangan: a.keterangan }; }),
    anggaran: anggaran, targets: app.targets, reminders: app.reminders, jatah: app.jatah, talangan: app.talangan, aset: app.aset, utang: app.utang,
    zakat: app.zakat, rapat: app.rapat, harga: app.harga, berulang: app.berulang, pushSubs: pushSubs_(), cadangan: app.cadangan
  };
}

function mirrorBatch_(jobs) {
  const hasil = [];
  MIRROR_MODE_ = true;
  try {
    for (let i = 0; i < jobs.length; i++) {
      const j = jobs[i] || {};
      if (CONFIG.WRITE_ACTIONS.indexOf(j.action) === -1) { hasil.push({ id: j.id, selesai: true, catatan: 'Aksi tidak dikenal: ' + j.action }); continue; }
      try {
        const r = runWriteAction_(j.action, { action: j.action, payload: j.payload, rowNum: j.rowNum, fp: j.fp, periode: j.periode,
          selectedPeriode: j.selectedPeriode, requestId: j.requestId, lean: true, mirrorPeran: '-' });
        if (r && r.ok) { hasil.push({ id: j.id, selesai: true }); continue; }
        hasil.push({ id: j.id, selesai: false, catatan: (r && r.message) || 'gagal' });
        break;
      } catch (e) {
        if (e && e.stale) { hasil.push({ id: j.id, selesai: true, catatan: 'Tidak ditemukan di sheet (dilewati): ' + j.action }); continue; }
        hasil.push({ id: j.id, selesai: false, catatan: e && e.message ? e.message : String(e) });
        break;
      }
    }
  } finally {
    MIRROR_MODE_ = false;
  }
  return { ok: true, hasil: hasil, cadangan: backupInfo_() };
}


// Kolom "Periode Buku" biasanya rumus (teks "Des 2026"), tetapi bisa juga berisi TANGGAL yang
// hanya tampil sebagai "Des 2026". Keduanya dibaca sebagai label periode yang sama.
function periodeLabel_(v) {
  if (Object.prototype.toString.call(v) === '[object Date]' && !isNaN(v.getTime())) {
    return CONFIG.MONTH_NAMES_ID[v.getMonth()] + ' ' + v.getFullYear();
  }
  return String(v === null || v === undefined ? '' : v).trim();
}


// =====================================================================
// RENCANA ANGGARAN (dari aplikasi Cloudflare): riwayat disusun / disetujui / geser / ditutup
// dicatat di sheet RENCANA_ANGGARAN sebagai cadangan. Sheet baru: rumus lain tidak disentuh.
// =====================================================================
function catatRencana_(p) {
  const ss = getSpreadsheet_();
  let sh = ss.getSheetByName('RENCANA_ANGGARAN');
  if (!sh) {
    sh = ss.insertSheet('RENCANA_ANGGARAN');
    sh.getRange(1, 1, 1, 5).setValues([['Waktu', 'Periode', 'Aksi', 'Oleh', 'Rincian']]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  const t = function (v, n) { return String(v || '').trim().slice(0, n); };
  sh.appendRow([Utilities.formatDate(new Date(), 'Asia/Jakarta', 'dd/MM/yyyy HH:mm'), t(p && p.periode, 20), t(p && p.aksi, 60), t(p && p.oleh, 10), t(p && p.rincian, 500)]);
  return { ok: true };
}
