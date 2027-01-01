// Logika aplikasi Mencatat Uang. Setelah mengubah file ini, naikkan ?v= di index.html.
const ICONS = {
  'house': "<path d='M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8'/><path d='M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'/>",
  'list-ordered': "<path d='M11 5h10'/><path d='M11 12h10'/><path d='M11 19h10'/><path d='M4 4h1v5'/><path d='M4 9h2'/><path d='M6.5 20H3.4c0-1 2.6-1.925 2.6-3.5a1.5 1.5 0 0 0-2.6-1.02'/>",
  'plus': "<path d='M5 12h14'/><path d='M12 5v14'/>",
  'target': "<circle cx='12' cy='12' r='10'/><circle cx='12' cy='12' r='6'/><circle cx='12' cy='12' r='2'/>",
  'credit-card': "<rect width='20' height='14' x='2' y='5' rx='2'/><line x1='2' x2='22' y1='10' y2='10'/><path d='M6 14h2'/>",
  'wallet': "<path d='M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1'/><path d='M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4'/>",
  'calendar': "<path d='M8 2v3'/><path d='M16 2v3'/><rect x='3' y='3' width='18' height='18' rx='2'/><path d='M3 9h18'/>",
  'ellipsis-vertical': "<circle cx='12' cy='12' r='1'/><circle cx='12' cy='5' r='1'/><circle cx='12' cy='19' r='1'/>",
  'refresh-cw': "<path d='M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8'/><path d='M21 3v5h-5'/><path d='M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16'/><path d='M8 16H3v5'/>",
  'settings': "<path d='M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915'/><circle cx='12' cy='12' r='3'/>",
  'lock': "<rect width='18' height='11' x='3' y='11' rx='2' ry='2'/><path d='M7 11V7a5 5 0 0 1 10 0v4'/>",
  'pin': "<path d='M12 17v5'/><path d='M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z'/>",
  'piggy-bank': "<path d='M11 17h3v2a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3a3.16 3.16 0 0 0 2-2h1a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1h-1a5 5 0 0 0-2-4V3a4 4 0 0 0-3.2 1.6l-.3.4H11a6 6 0 0 0-6 6v1a5 5 0 0 0 2 4v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1z'/><path d='M16 10h.01'/><path d='M2 8v1a2 2 0 0 0 2 2h1'/>",
  'receipt': "<path d='M12 17V7'/><path d='M16 8h-6a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4H8'/><path d='M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z'/>",
  'shopping-basket': "<path d='m15 11-1 9'/><path d='m19 11-4-7'/><path d='M2 11h20'/><path d='m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4'/><path d='M4.5 15.5h15'/><path d='m5 11 4-7'/><path d='m9 11 1 9'/>",
  'coffee': "<path d='M10 2v2'/><path d='M14 2v2'/><path d='M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1'/><path d='M6 2v2'/>",
  'heart-handshake': "<path d='M19.414 14.414C21 12.828 22 11.5 22 9.5a5.5 5.5 0 0 0-9.591-3.676.6.6 0 0 1-.818.001A5.5 5.5 0 0 0 2 9.5c0 2.3 1.5 4 3 5.5l5.535 5.362a2 2 0 0 0 2.879.052 2.12 2.12 0 0 0-.004-3 2.124 2.124 0 1 0 3-3 2.124 2.124 0 0 0 3.004 0 2 2 0 0 0 0-2.828l-1.881-1.882a2.41 2.41 0 0 0-3.409 0l-1.71 1.71a2 2 0 0 1-2.828 0 2 2 0 0 1 0-2.828l2.823-2.762'/>",
  'umbrella': "<path d='M12 13v7a2 2 0 0 0 4 0'/><path d='M12 2v2'/><path d='M20.992 13a1 1 0 0 0 .97-1.274 10.284 10.284 0 0 0-19.923 0A1 1 0 0 0 3 13z'/>",
  'arrow-down-left': "<path d='M17 7 7 17'/><path d='M17 17H7V7'/>",
  'arrow-left-right': "<path d='M8 3 4 7l4 4'/><path d='M4 7h16'/><path d='m16 21 4-4-4-4'/><path d='M20 17H4'/>",
  'search': "<path d='m21 21-4.34-4.34'/><circle cx='11' cy='11' r='8'/>",
  'chevron-down': "<path d='m6 9 6 6 6-6'/>",
  'trash-2': "<path d='M10 11v6'/><path d='M14 11v6'/><path d='M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6'/><path d='M3 6h18'/><path d='M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2'/>",
  'x': "<path d='M18 6 6 18'/><path d='m6 6 12 12'/>",
  'circle-dollar-sign': "<circle cx='12' cy='12' r='10'/><path d='M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8'/><path d='M12 18V6'/>",
  'trending-up': "<path d='M16 7h6v6'/><path d='m22 7-8.5 8.5-5-5L2 17'/>",
  'trending-down': "<path d='M16 17h6v-6'/><path d='m22 17-8.5-8.5-5 5L2 7'/>",
  'banknote': "<rect width='20' height='12' x='2' y='6' rx='2'/><circle cx='12' cy='12' r='2'/><path d='M6 12h.01M18 12h.01'/>",
  'eye': "<path d='M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0'/><circle cx='12' cy='12' r='3'/>",
  'eye-off': "<path d='M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.8 10.8 0 0 1-1.444 2.49'/><path d='M14.084 14.158a3 3 0 0 1-4.242-4.242'/><path d='M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143'/><path d='m2 2 20 20'/>",
  'sparkles': "<path d='M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z'/><path d='M20 2v4'/><path d='M22 4h-4'/><circle cx='4' cy='20' r='2'/>",
  'download': "<path d='M12 15V3'/><path d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4'/><path d='m7 10 5 5 5-5'/>",
  'hand-coins': "<path d='M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17'/><path d='m7 21 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9'/><path d='m2 16 6 6'/><circle cx='16' cy='9' r='2.9'/><circle cx='6' cy='5' r='3'/>",
  'share-2': "<circle cx='18' cy='5' r='3'/><circle cx='6' cy='12' r='3'/><circle cx='18' cy='19' r='3'/><line x1='8.59' x2='15.42' y1='13.51' y2='17.49'/><line x1='15.41' x2='8.59' y1='6.51' y2='10.49'/>",
  'users': "<path d='M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2'/><path d='M16 3.128a4 4 0 0 1 0 7.744'/><path d='M22 21v-2a4 4 0 0 0-3-3.87'/><circle cx='9' cy='7' r='4'/>",
  'mic': "<path d='M12 19v3'/><path d='M19 10v2a7 7 0 0 1-14 0v-2'/><rect x='9' y='2' width='6' height='13' rx='3'/>",
  'shield-check': "<path d='M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z'/><path d='m9 12 2 2 4-4'/>",
  'handshake': "<path d='m11 17 2 2a1 1 0 1 0 3-3'/><path d='m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4'/><path d='m21 3 1 11h-2'/><path d='M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3'/><path d='M3 4h8'/>",
  'smile': "<circle cx='12' cy='12' r='10'/><path d='M8 14s1.5 2 4 2 4-2 4-2'/><line x1='9' x2='9.01' y1='9' y2='9'/><line x1='15' x2='15.01' y1='9' y2='9'/>",
  'meh': "<circle cx='12' cy='12' r='10'/><line x1='8' x2='16' y1='15' y2='15'/><line x1='9' x2='9.01' y1='9' y2='9'/><line x1='15' x2='15.01' y1='9' y2='9'/>",
  'frown': "<circle cx='12' cy='12' r='10'/><path d='M16 16s-1.5-2-4-2-4 2-4 2'/><line x1='9' x2='9.01' y1='9' y2='9'/><line x1='15' x2='15.01' y1='9' y2='9'/>",
  'calculator': "<rect width='16' height='20' x='4' y='2' rx='2'/><line x1='8' x2='16' y1='6' y2='6'/><line x1='16' x2='16' y1='14' y2='18'/><path d='M16 10h.01'/><path d='M12 10h.01'/><path d='M8 10h.01'/><path d='M12 14h.01'/><path d='M8 14h.01'/><path d='M12 18h.01'/><path d='M8 18h.01'/>",
  'message-circle': "<path d='M7.9 20A9 9 0 1 0 4 16.1L2 22Z'/>",
  'moon': "<path d='M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z'/>",
  'bar-chart-3': "<path d='M3 3v16a2 2 0 0 0 2 2h16'/><path d='M18 17V9'/><path d='M13 17V5'/><path d='M8 17v-3'/>",
  'flame': "<path d='M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z'/>",
  'hourglass': "<path d='M5 22h14'/><path d='M5 2h14'/><path d='M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22'/><path d='M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2'/>",
  'chevron-right': "<path d='m9 18 6-6-6-6'/>",
  'chevron-left': "<path d='m15 18-6-6 6-6'/>",
  'layout-grid': "<rect width='7' height='7' x='3' y='3' rx='1'/><rect width='7' height='7' x='14' y='3' rx='1'/><rect width='7' height='7' x='14' y='14' rx='1'/><rect width='7' height='7' x='3' y='14' rx='1'/>",
  'landmark': "<path d='M10 18v-7'/><path d='M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z'/><path d='M14 18v-7'/><path d='M18 18v-7'/><path d='M3 22h18'/><path d='M6 18v-7'/>",
};

function icon(name, extraClass) {
  return `<svg class="ico${extraClass ? ' ' + extraClass : ''}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

function hydrateIcons(root) {
  (root || document).querySelectorAll('i[data-icon]').forEach(el => {
    el.outerHTML = icon(el.dataset.icon);
  });
}

const KANTONG_STYLE = {
  'Tabungan Awal': { icon: 'piggy-bank', fg: '#0f766e', bg: '#ccfbf1' },
  'Tagihan Tetap': { icon: 'receipt', fg: '#2563eb', bg: '#dbeafe' },
  'Dapur & Rumah': { icon: 'shopping-basket', fg: '#ea580c', bg: '#ffedd5' },
  'Operasional & Jajan': { icon: 'coffee', fg: '#9333ea', bg: '#f3e8ff' },
  'Keluarga & Sosial': { icon: 'heart-handshake', fg: '#e11d48', bg: '#ffe4e6' },
  'Sinking Fund': { icon: 'umbrella', fg: '#0891b2', bg: '#cffafe' }
};

function kantongStyle(kantong) {
  return KANTONG_STYLE[kantong] || { icon: 'circle-dollar-sign', fg: '#475569', bg: '#e2e8f0' };
}

function txStyle(t) {
  if (t.tipe === 'Pemasukan') return { icon: 'arrow-down-left', fg: '#059669', bg: '#d1fae5' };
  if (t.tipe === 'Transfer' && !KANTONG_STYLE[t.kantong]) return { icon: 'arrow-left-right', fg: '#475569', bg: '#e2e8f0' };
  return kantongStyle(t.kantong);
}

function catIcon(style) {
  return `<div class="cat-ico" style="color:${style.fg}; background:color-mix(in srgb, ${style.fg} 15%, transparent);">${icon(style.icon)}</div>`;
}

function formatRpShort(num) {
  if (privacyOn) return 'Rp•••';
  const val = Number(num) || 0;
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  const fmt = n => (Math.round(n * 10) / 10).toLocaleString('id-ID', { maximumFractionDigits: 1 });
  if (abs >= 1e9) return sign + 'Rp' + fmt(abs / 1e9) + 'M';
  if (abs >= 1e6) return sign + 'Rp' + fmt(abs / 1e6) + 'jt';
  if (abs >= 1e3) return sign + 'Rp' + Math.round(abs / 1e3) + 'rb';
  return sign + 'Rp' + abs;
}

function isoLocal(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function dayLabel(iso) {
  if (!iso) return 'Tanpa tanggal';
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (iso === isoLocal(today)) return 'Hari ini';
  if (iso === isoLocal(yesterday)) return 'Kemarin';
  const [y, m, d] = iso.split('-').map(Number);
  const label = new Date(y, m - 1, d).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' });
  return y !== today.getFullYear() ? label + ' ' + y : label;
}

// ---------- Input uang berformat (Rp 150.000) ----------
function parseMoney(str) {
  const raw = String(str || '').trim();
  const neg = raw.startsWith('-');
  const digits = raw.replace(/[^\d]/g, '');
  const n = digits ? parseInt(digits, 10) : 0;
  return neg ? -n : n;
}

function formatMoneyInput(n) {
  const val = Number(n) || 0;
  return (val < 0 ? '-' : '') + Math.abs(Math.round(val)).toLocaleString('id-ID');
}

function getMoney(id) { return parseMoney(document.getElementById(id).value); }

function setMoney(id, n) {
  // Kosong (bukan "0") supaya ketikan tidak tersambung di belakang/depan angka 0.
  document.getElementById(id).value = n ? formatMoneyInput(n) : '';
}

const ACCOUNT_STYLE = {
  'operasional': { icon: 'credit-card', fg: '#2563eb' },
  'tabungan': { icon: 'piggy-bank', fg: '#0f766e' },
  'e-wallet': { icon: 'wallet', fg: '#9333ea' },
  'tunai': { icon: 'banknote', fg: '#16a34a' },
  'investasi': { icon: 'trending-up', fg: '#ea580c' }
};

function accountStyle(kategori) {
  return ACCOUNT_STYLE[String(kategori || '').toLowerCase()] || { icon: 'landmark', fg: '#475569' };
}

// Opsional: isi URL Web App /exec di bawah jika ingin tertanam permanen di file HTML
const DEFAULT_API_URL = 'https://script.google.com/macros/s/AKfycbwcG-B4JP81vfo7X8aw1XOBZTodImZ1XD7BDflcz57nvCzWVAa6TP4LpQy-1-4wVW4iIw/exec';

const STORAGE_KEYS = {
  API_URL: 'mencatat_uang_api_url',
  PIN: 'mencatat_uang_pin',
  LAST_OLEH: 'mencatat_uang_last_oleh',
  SESSION: 'mencatat_uang_session',
  ME: 'mencatat_uang_me',
  BACKEND: 'mencatat_uang_backend'
};

let appState = null;
let selectedPeriode = null;

// Server data: Cloudflare (D1) bila sudah dialihkan, selain itu Apps Script (Google Sheet).
function getSheetApiUrl() {
  return (localStorage.getItem(STORAGE_KEYS.API_URL) || DEFAULT_API_URL || '').trim();
}
function getApiUrl() {
  return (localStorage.getItem(STORAGE_KEYS.BACKEND) || getSheetApiUrl()).trim();
}
function onCloudflare() { return Boolean(localStorage.getItem(STORAGE_KEYS.BACKEND)); }

function getPin() {
  return (sessionStorage.getItem(STORAGE_KEYS.PIN) || '').trim();
}

function formatRp(num) {
  if (privacyOn) return 'Rp•••••';
  const val = Number(num) || 0;
  const sign = val < 0 ? '-' : '';
  return sign + 'Rp' + Math.abs(Math.round(val)).toLocaleString('id-ID');
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(msg, isError) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = 'toast show' + (isError ? ' error' : '');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => { el.className = 'toast'; }, 3600);
}

function setLoading(show, text) {
  const el = document.getElementById('loader');
  if (text) document.getElementById('loaderText').textContent = text;
  el.classList.toggle('show', Boolean(show));
}

function callApiJsonp(apiUrl, payloadObj) {
  return new Promise((resolve, reject) => {
    const cbName = '__gasCb_' + Date.now() + '_' + Math.floor(Math.random() * 100000);
    const script = document.createElement('script');
    const timeout = setTimeout(() => {
      cleanup();
      reject(new Error('Koneksi ke server Apps Script timeout. Periksa URL /exec dan status deployment.'));
    }, 18000);

    function cleanup() {
      clearTimeout(timeout);
      try { delete window[cbName]; } catch (e) { window[cbName] = undefined; }
      if (script.parentNode) script.parentNode.removeChild(script);
    }

    window[cbName] = function (data) {
      cleanup();
      resolve(data);
    };

    script.onerror = function () {
      cleanup();
      reject(new Error('Gagal memuat script API. Pastikan deployment Apps Script berstatus "Anyone" dan memakai Code.gs terbaru.'));
    };

    const sep = apiUrl.indexOf('?') === -1 ? '?' : '&';
    script.src = apiUrl + sep + 'data=' + encodeURIComponent(JSON.stringify(payloadObj)) + '&callback=' + encodeURIComponent(cbName);
    document.body.appendChild(script);
  });
}

function newRequestId() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
}

// Jika server menolak karena transaksi sudah berubah/dihapus dari perangkat lain,
// server menyertakan data terbaru: tampilkan supaya pengguna melihat kondisi sebenarnya.
function applyStaleData(res) {
  if (res && res.stale && res.data && res.data.ok) {
    setServerState(res.data);
    return true;
  }
  return false;
}

async function callApi(action, extraBody = {}, url) {
  const apiUrl = url || getApiUrl();
  const pin = getPin();

  if (!apiUrl) {
    throw new Error('URL Web App Apps Script (/exec) belum diisi.');
  }

  // requestId yang SAMA dipakai di semua percobaan ulang (POST → GET → JSONP),
  // sehingga server tahu itu permintaan yang sama dan tidak mencatatnya dua kali.
  const session = getSession();
  const bodyObj = Object.assign({ pin: session ? undefined : pin, session: session || undefined, action, requestId: newRequestId() }, extraBody);
  const res = await sendApi(apiUrl, bodyObj);
  // Server Apps Script memberi tahu aplikasi sudah pindah ke Cloudflare: ulangi permintaan
  // yang SAMA (requestId sama) ke alamat baru, lalu pakai alamat itu seterusnya.
  if (!url && res && res.pindah && /^https:\/\/[A-Za-z0-9.-]+\.workers\.dev\/api$/.test(res.apiUrl || '')) {
    localStorage.setItem(STORAGE_KEYS.BACKEND, res.apiUrl);
    return sendApi(res.apiUrl, bodyObj);
  }
  // Cloudflare memberi tahu aplikasi kembali ke Google Sheet: ulangi permintaan ke Apps Script.
  if (!url && res && res.kembali && onCloudflare()) {
    localStorage.removeItem(STORAGE_KEYS.BACKEND);
    return sendApi(getSheetApiUrl(), bodyObj);
  }
  return res;
}

async function sendApi(apiUrl, bodyObj) {
  const serialized = JSON.stringify(bodyObj);
  const t0 = performance.now();
  const sentAt = Date.now();
  const done = (obj, via) => {
    if (obj && typeof obj === 'object') {
      obj._clientMs = Math.round(performance.now() - t0);
      obj._via = via;
      // Waktu permintaan dikirim: data server yang dikirim SETELAH sebuah perubahan
      // dikonfirmasi pasti sudah memuat perubahan itu (lihat confirmedOps).
      obj._sentAt = sentAt;
      if (obj.data && typeof obj.data === 'object') obj.data._sentAt = sentAt;
    }
    return obj;
  };

  try {
    const resp = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: serialized,
      redirect: 'follow'
    });
    if (resp.ok) {
      const text = await resp.text();
      return done(JSON.parse(text), 'post');
    }
  } catch (e) {}

  try {
    const sep = apiUrl.indexOf('?') === -1 ? '?' : '&';
    const respGet = await fetch(apiUrl + sep + 'data=' + encodeURIComponent(serialized), {
      method: 'GET',
      redirect: 'follow'
    });
    if (respGet.ok) {
      const textGet = await respGet.text();
      return done(JSON.parse(textGet), 'get');
    }
  } catch (e2) {}

  return done(await callApiJsonp(apiUrl, bodyObj), 'jsonp');
}

// =====================================================================
// Simpan & hapus "instan": perubahan langsung tampil, lalu dikirim ke
// Google Sheet di belakang layar satu per satu (berurutan). Jika server
// menolak/gagal, perubahan itu dibatalkan dari tampilan dan muncul pesan.
// =====================================================================
let serverState = null;          // data terakhir yang sudah dikonfirmasi server
const pendingOps = [];           // perubahan yang belum dikonfirmasi
// Perubahan yang sudah dikonfirmasi server ("tersimpan") tetapi data lengkapnya belum
// dimuat ulang. Tetap ditampilkan di atas serverState sampai data baru tiba.
const confirmedOps = [];
let refreshTimer = null;
let refreshRunning = false;
let syncRunning = false;
let tempSeq = 0;
const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function cloneState(st) {
  return typeof structuredClone === 'function' ? structuredClone(st) : JSON.parse(JSON.stringify(st));
}

function periodeBuku(iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  let mo = m - 1, yr = y;
  if (d >= 26) { mo += 1; if (mo > 11) { mo = 0; yr += 1; } }
  return MONTHS_ID[mo] + ' ' + yr;
}

function txFromPayload(p, extra) {
  const [y, m, d] = String(p.tanggal).split('-').map(Number);
  return Object.assign({
    tanggal: p.tanggal,
    tanggalDisplay: String(d).padStart(2, '0') + '/' + String(m).padStart(2, '0') + '/' + y,
    periode: periodeBuku(p.tanggal),
    tipe: p.tipe, kantong: p.kantong, pos: p.pos, deskripsi: p.deskripsi,
    akunSumber: p.akunSumber, akunTujuan: p.akunTujuan,
    nominal: p.nominal, dicatatOleh: p.dicatatOleh
  }, extra);
}

function findTxIndex(list, ref) {
  if (ref.fp) {
    const i = list.findIndex(t => t.fp === ref.fp);
    if (i !== -1) return i;
  }
  return list.findIndex(t => t.rowNum === ref.rowNum);
}

function anyModalOpen() {
  return Boolean(document.querySelector('.modal-backdrop.open'));
}

// =====================================================================
// FITUR: Jatah harian & prediksi, Catat cepat, Dibanding bulan lalu
// =====================================================================
const DAILY_KANTONG = ['Dapur & Rumah', 'Operasional & Jajan'];
const FAV_KEY = 'mencatat_uang_favs_v1';
const DAY_MS = 24 * 60 * 60 * 1000;

function dateFromIso(iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  return new Date(y, m - 1, d);
}

function startOfToday() {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate());
}

// Periode "Des 2026" = 26 Nov 2026 s.d. 25 Des 2026
function periodeRange(label) {
  const parts = String(label || '').trim().split(/\s+/);
  const idx = MONTHS_ID.indexOf(parts[0]);
  const yr = parseInt(parts[1], 10);
  if (idx === -1 || isNaN(yr)) return null;
  return { start: new Date(yr, idx - 1, 26), end: new Date(yr, idx, 25) };
}

function shiftPeriode(label, delta) {
  const parts = String(label || '').trim().split(/\s+/);
  let idx = MONTHS_ID.indexOf(parts[0]);
  let yr = parseInt(parts[1], 10);
  if (idx === -1 || isNaN(yr)) return null;
  idx += delta;
  while (idx < 0) { idx += 12; yr -= 1; }
  while (idx > 11) { idx -= 12; yr += 1; }
  return MONTHS_ID[idx] + ' ' + yr;
}

function fmtTgl(d) {
  return d.getDate() + ' ' + MONTHS_ID[d.getMonth()];
}

// ---------- 1. Jatah harian & prediksi ----------
function renderInsights() {
  const box = document.getElementById('insightBox');
  const range = periodeRange(selectedPeriode);
  const today = startOfToday();
  if (!range || today < range.start || today > range.end) { box.innerHTML = ''; return; }

  const ks = (appState.dashboard && appState.dashboard.kantongSummary) || [];
  const daily = ks.filter(k => DAILY_KANTONG.indexOf(k.kantong) !== -1 && k.anggaran > 0);
  if (daily.length === 0) { box.innerHTML = ''; return; }

  const daysLeft = Math.round((range.end - today) / DAY_MS) + 1;          // termasuk hari ini
  const daysGone = Math.round((today - range.start) / DAY_MS) + 1;
  const sisa = daily.reduce((a, k) => a + Math.max(0, k.anggaran - k.realisasi), 0);
  const perDay = Math.floor(sisa / daysLeft / 500) * 500;

  const items = daily.map(k => {
    const st = kantongStyle(k.kantong);
    if (k.realisasi > k.anggaran) {
      return `<div class="insight-item up">${icon('trending-up')}<span><strong>${escapeHtml(k.kantong)}</strong> sudah lebih ${formatRp(k.realisasi - k.anggaran)} dari anggaran.</span></div>`;
    }
    if (daysGone < 3) return '';
    const rate = k.realisasi / daysGone;
    if (rate <= 0) {
      return `<div class="insight-item down">${icon('target')}<span><strong>${escapeHtml(k.kantong)}</strong> belum terpakai periode ini.</span></div>`;
    }
    const emptyDay = new Date(today.getTime() + Math.floor((k.anggaran - k.realisasi) / rate) * DAY_MS);
    if (emptyDay < range.end) {
      const perDayK = Math.floor((k.anggaran - k.realisasi) / daysLeft / 500) * 500;
      return `<div class="insight-item" style="color:#d97706;">${icon('trending-down')}<span>Dengan pola sekarang, <strong>${escapeHtml(k.kantong)}</strong> habis sekitar <strong>${fmtTgl(emptyDay)}</strong>. Supaya cukup, maksimal ${formatRpShort(perDayK)}/hari.</span></div>`;
    }
    return `<div class="insight-item down">${icon('target')}<span><strong>${escapeHtml(k.kantong)}</strong> diperkirakan cukup sampai ${fmtTgl(range.end)}.</span></div>`;
  }).join('');

  box.innerHTML = `
    <div class="insight">
      <div class="insight-top">
        ${catIcon({ icon: 'calendar', fg: '#0f766e' })}
        <div>
          <div class="insight-label">Aman dipakai untuk belanja harian</div>
          <div class="insight-value num">${formatRp(perDay)} <small>/hari</small></div>
          <div class="insight-sub">${daysLeft} hari lagi s.d. ${fmtTgl(range.end)} · sisa ${formatRpShort(sisa)} (Dapur + Jajan)</div>
        </div>
      </div>
      ${items ? `<div class="insight-list">${items}</div>` : (daysGone < 3 ? `<div class="insight-list"><div class="insight-item flat">${icon('calendar')}<span>Prediksi muncul setelah 3 hari pertama periode.</span></div></div>` : '')}
    </div>`;
}

// ---------- 2. Catat cepat ----------
function loadFavs() {
  try { const v = JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
}
function saveFavs(list) { try { localStorage.setItem(FAV_KEY, JSON.stringify(list.slice(0, 12))); } catch (e) {} }
function favKey(f) {
  return [String(f.deskripsi || '').trim().toLowerCase(), f.pos, f.tipe, f.akunSumber, f.akunTujuan || '', Number(f.nominal)].join('|');
}
// Kunci longgar: transaksi yang sama walau nominalnya pernah berbeda.
function favLooseKey(f) {
  return [String(f.deskripsi || '').trim().toLowerCase(), f.pos, f.tipe, f.akunSumber].join('|');
}
function toFav(p) {
  return { tipe: p.tipe, kantong: p.kantong, pos: p.pos, deskripsi: p.deskripsi, akunSumber: p.akunSumber, akunTujuan: p.akunTujuan || '', nominal: Number(p.nominal), dicatatOleh: p.dicatatOleh };
}
function addFav(p) {
  const f = toFav(p);
  const list = loadFavs().filter(x => favKey(x) !== favKey(f));
  list.unshift(f);
  saveFavs(list);
}
function removeFav(key) {
  saveFavs(loadFavs().filter(x => favKey(x) !== key));
  renderQuickAdd();
}

// Saran otomatis: transaksi yang dicatat >= 2 kali dalam 90 hari terakhir.
function suggestedFavs() {
  const since = startOfToday().getTime() - 90 * DAY_MS;
  const groups = {};
  ((serverState && serverState.transactions) || []).forEach(t => {
    if (!t.tanggal || t.pending || dateFromIso(t.tanggal).getTime() < since) return;
    if (!t.pos || !t.akunSumber || !(t.nominal > 0)) return;
    const f = toFav(t);
    const k = favLooseKey(f);
    if (!groups[k]) groups[k] = { fav: f, count: 0, last: '' };
    groups[k].count += 1;
    if (t.tanggal >= groups[k].last) { groups[k].last = t.tanggal; groups[k].fav = f; }  // pakai nominal terakhir
  });
  return Object.values(groups)
    .filter(g => g.count >= 2)
    .sort((a, b) => b.count - a.count || b.last.localeCompare(a.last))
    .map(g => g.fav);
}

let quickItems = [];
function renderQuickAdd() {
  const box = document.getElementById('quickBox');
  const pinned = loadFavs();
  const pinnedKeys = pinned.map(favLooseKey);
  const auto = suggestedFavs().filter(f => pinnedKeys.indexOf(favLooseKey(f)) === -1);
  quickItems = pinned.map(f => ({ fav: f, pinned: true })).concat(auto.map(f => ({ fav: f, pinned: false }))).slice(0, 10);

  const chips = quickItems.map((q, i) => {
    const f = q.fav;
    return `
      <div class="quick-chip${q.pinned ? ' pinned' : ''}" data-q="${i}" role="button" tabindex="0" title="Ketuk: catat langsung · Tahan: ubah dulu">
        ${catIcon(txStyle(f))}
        <div>
          <div class="q-name">${escapeHtml(f.deskripsi || f.pos)}</div>
          <div class="q-amt num">${formatRpShort(f.nominal)} · ${escapeHtml(f.akunSumber)}</div>
        </div>
        ${q.pinned ? `<button type="button" class="q-del" data-del="${i}" aria-label="Hapus dari catat cepat">${icon('x')}</button>` : ''}
      </div>`;
  }).join('');

  box.innerHTML = `
    <div class="quick-head"><h3>Catat cepat</h3><span>${quickItems.length ? 'Ketuk = catat · tahan = ubah dulu' : ''}</span></div>
    ${quickItems.length
      ? `<div class="quick-row">${chips}</div>`
      : `<div class="quick-empty">Belum ada. Centang <strong>“Jadikan tombol Catat cepat”</strong> saat mencatat transaksi, atau tombol akan muncul sendiri untuk transaksi yang sering Anda catat.</div>`}`;
}

function quickPayload(f) {
  return {
    tanggal: isoLocal(new Date()), tipe: f.tipe, kantong: f.kantong, pos: f.pos, deskripsi: f.deskripsi,
    akunSumber: f.akunSumber, akunTujuan: f.tipe === 'Transfer' ? f.akunTujuan : '', nominal: f.nominal,
    dicatatOleh: localStorage.getItem(STORAGE_KEYS.LAST_OLEH) || f.dicatatOleh || 'Suami',
    selectedPeriode
  };
}

function quickIsValid(f) {
  const posOk = (appState.posOptions || []).some(o => o.pos === f.pos);
  const accs = (appState.accounts || []).map(a => a.nama);
  const akunOk = accs.indexOf(f.akunSumber) !== -1 && (f.tipe !== 'Transfer' || accs.indexOf(f.akunTujuan) !== -1);
  return posOk && akunOk;
}

function quickEdit(q) {
  fillTxForm(quickPayload(q.fav));
  document.getElementById('txFav').checked = q.pinned;
}

function quickRecord(q) {
  const f = q.fav;
  if (!quickIsValid(f)) {
    showToast('Pos atau rekening ini sudah berubah. Periksa dulu, lalu simpan.', true);
    quickEdit(q);
    return;
  }
  const payload = quickPayload(f);
  if (!confirmWarnings(payload, null)) return;
  queueWrite({ kind: 'add', tempRow: -(++tempSeq), body: { payload } });
  showToast(`Dicatat: ${f.deskripsi || f.pos} · ${formatRp(f.nominal)}`);
}

(function setupQuickChips() {
  const box = document.getElementById('quickBox');
  let timer = null, longPressed = false, startX = 0, startY = 0;
  box.addEventListener('pointerdown', (e) => {
    const chip = e.target.closest('.quick-chip');
    if (!chip || e.target.closest('.q-del')) return;
    longPressed = false; startX = e.clientX; startY = e.clientY;
    timer = setTimeout(() => {
      longPressed = true;
      const q = quickItems[+chip.dataset.q];
      if (q) quickEdit(q);
    }, 550);
  });
  const cancel = () => { clearTimeout(timer); timer = null; };
  box.addEventListener('pointermove', (e) => { if (Math.abs(e.clientX - startX) > 8 || Math.abs(e.clientY - startY) > 8) cancel(); });
  box.addEventListener('pointerup', cancel);
  box.addEventListener('pointercancel', cancel);
  box.addEventListener('contextmenu', (e) => { if (e.target.closest('.quick-chip')) e.preventDefault(); });
  box.addEventListener('click', (e) => {
    const del = e.target.closest('.q-del');
    if (del) {
      e.stopPropagation();
      const q = quickItems[+del.dataset.del];
      if (q && confirm(`Hapus "${q.fav.deskripsi || q.fav.pos}" dari Catat cepat?`)) removeFav(favKey(q.fav));
      return;
    }
    const chip = e.target.closest('.quick-chip');
    if (!chip) return;
    if (longPressed) { longPressed = false; return; }
    const q = quickItems[+chip.dataset.q];
    if (q) quickRecord(q);
  });
})();

// ---------- 3. Dibanding bulan lalu ----------
function spendBy(periode, kantong, maxDays) {
  const range = periodeRange(periode);
  return ((appState && appState.transactions) || []).reduce((sum, t) => {
    if (t.periode !== periode || t.kantong !== kantong) return sum;
    if (maxDays && range && t.tanggal) {
      const day = Math.round((dateFromIso(t.tanggal) - range.start) / DAY_MS) + 1;
      if (day > maxDays) return sum;
    }
    return sum + (Number(t.nominal) || 0);
  }, 0);
}

function sparkline(values, highlightLast) {
  const w = 48, h = 22, n = values.length, gap = 2;
  const bw = (w - gap * (n - 1)) / n;
  const max = Math.max(...values, 1);
  const bars = values.map((v, i) => {
    const bh = Math.max(2, Math.round((v / max) * h));
    const isLast = i === n - 1;
    const color = isLast && highlightLast ? 'var(--primary)' : 'color-mix(in srgb, var(--text-muted) 40%, transparent)';
    return `<rect x="${(i * (bw + gap)).toFixed(1)}" y="${h - bh}" width="${bw.toFixed(1)}" height="${bh}" rx="1.5" fill="${color}"/>`;
  }).join('');
  return `<svg class="spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${bars}</svg>`;
}

function renderCompare() {
  const box = document.getElementById('cmpBox');
  const sub = document.getElementById('cmpSub');
  const prev = shiftPeriode(selectedPeriode, -1);
  const range = periodeRange(selectedPeriode);
  if (!prev || !range) { box.innerHTML = ''; return; }

  const today = startOfToday();
  const isCurrent = today >= range.start && today <= range.end;
  const dayN = isCurrent ? Math.round((today - range.start) / DAY_MS) + 1 : null;
  const kantongs = (appState.kantongList || []).filter(k => k !== 'Tabungan Awal');
  const periods = [5, 4, 3, 2, 1, 0].map(d => shiftPeriode(selectedPeriode, -d));
  const prevHasData = ((appState && appState.transactions) || []).some(t => t.periode === prev);

  sub.textContent = isCurrent
    ? `${selectedPeriode} vs ${prev}, sama-sama sampai hari ke-${dayN} · grafik: 6 periode`
    : `${selectedPeriode} vs ${prev} · grafik: 6 periode`;

  if (!prevHasData) {
    box.innerHTML = `<div class="empty-state">Belum ada catatan di periode ${escapeHtml(prev)} untuk dibandingkan.</div>`;
    return;
  }

  let totNow = 0, totPrev = 0;
  const rows = kantongs.map(k => {
    const now = spendBy(selectedPeriode, k, dayN);
    const before = spendBy(prev, k, dayN);
    totNow += now; totPrev += before;
    const series = periods.map((p, i) => spendBy(p, k, null));
    return { k, now, before, diff: now - before, series };
  }).sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff));

  const deltaHtml = (now, before) => {
    const diff = now - before;
    if (Math.abs(diff) < 1000) return `<div class="cmp-delta flat">Sama<small>${formatRpShort(now)}</small></div>`;
    const cls = diff > 0 ? 'up' : 'down';
    const arrow = diff > 0 ? '▲' : '▼';
    const pct = before > 0 ? `${arrow} ${Math.abs(Math.round(diff / before * 100))}%` : `${arrow} baru`;
    return `<div class="cmp-delta ${cls}">${pct}<small>${diff > 0 ? '+' : '-'}${formatRpShort(Math.abs(diff))}</small></div>`;
  };

  box.innerHTML = rows.map(r => `
    <div class="cmp-row">
      ${catIcon(kantongStyle(r.k))}
      <div class="cmp-name">${escapeHtml(r.k)}<small class="num">${formatRpShort(r.now)} vs ${formatRpShort(r.before)}</small></div>
      ${sparkline(r.series, true)}
      ${deltaHtml(r.now, r.before)}
    </div>`).join('') + `
    <div class="cmp-row" style="background:var(--surface-2);">
      <div class="cmp-name">Total pengeluaran<small class="num">${formatRpShort(totNow)} vs ${formatRpShort(totPrev)}</small></div>
      ${deltaHtml(totNow, totPrev)}
    </div>`;
}

// =====================================================================
// MODE PRIVASI
// =====================================================================
var privacyOn = localStorage.getItem('mencatat_uang_privacy') === '1';
function togglePrivacy() {
  privacyOn = !privacyOn;
  try { localStorage.setItem('mencatat_uang_privacy', privacyOn ? '1' : '0'); } catch (e) {}
  renderData();
  showToast(privacyOn ? 'Nominal disembunyikan' : 'Nominal ditampilkan');
}

// =====================================================================
// MODE GAJIAN: catat gaji + setoran tabungan sekali jalan
// =====================================================================
let payWhich = '26';

function paydayWindow() {
  const t = startOfToday();
  const d = t.getDate();
  if (d >= 26 && d <= 28) return { which: '26', day: new Date(t.getFullYear(), t.getMonth(), 26) };
  if (d >= 1 && d <= 3) return { which: '1', day: new Date(t.getFullYear(), t.getMonth(), 1) };
  return null;
}

function gajiPos(which) {
  const opts = appState.posOptions || [];
  const exact = opts.find(o => o.pos === 'Gaji Tgl ' + which);
  if (exact) return exact;
  return opts.find(o => o.tipe === 'Pemasukan' && /gaji/i.test(o.pos)) || opts.find(o => o.tipe === 'Pemasukan') || null;
}

function lastGaji(which) {
  const g = gajiPos(which);
  if (!g) return null;
  return ((serverState && serverState.transactions) || [])
    .filter(t => t.tipe === 'Pemasukan' && t.pos === g.pos && t.tanggal)
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal))[0] || null;
}

function paydayRecorded(win) {
  const g = gajiPos(win.which);
  if (!g) return true;
  const from = isoLocal(new Date(win.day.getTime() - 2 * DAY_MS));
  return (appState.transactions || []).some(t => t.tipe === 'Pemasukan' && t.pos === g.pos && (t.tanggal || '') >= from);
}

function tabunganItems(which) {
  return (appState.budgetItems || []).filter(b => b.kantong === 'Tabungan Awal' && (which === '26' ? b.alokasi26 : b.alokasi1) > 0);
}

function renderPayday() {
  const box = document.getElementById('paydayBox');
  const win = paydayWindow();
  if (!win || !gajiPos(win.which) || paydayRecorded(win)) { box.innerHTML = ''; return; }
  const n = tabunganItems(win.which).length;
  box.innerHTML = `
    <button type="button" class="promo pay-promo" onclick="openPaydayModal('${win.which}')">
      ${icon('hand-coins')}
      <div>
        <div class="promo-title">Gaji tgl ${win.which} sudah masuk?</div>
        <div class="promo-sub">Catat gaji${n ? ` + ${n} setoran tabungan` : ''} sekali ketuk</div>
      </div>
      <span class="go">Catat</span>
    </button>`;
}

function accountOptions(selected) {
  return (appState.accounts || []).map(a =>
    `<option value="${escapeHtml(a.nama)}" ${a.nama === selected ? 'selected' : ''}>${escapeHtml(a.nama)} (${escapeHtml(a.pemilik)})</option>`).join('');
}

function fillPaydayForm() {
  document.querySelectorAll('[data-pay]').forEach(b => b.classList.toggle('active', b.dataset.pay === payWhich));
  const last = lastGaji(payWhich);
  const items = tabunganItems(payWhich);
  const allocTotal = (appState.budgetItems || []).reduce((a, b) => a + ((payWhich === '26' ? b.alokasi26 : b.alokasi1) || 0), 0);
  setMoney('payNominal', last ? last.nominal : allocTotal);

  const accs = appState.accounts || [];
  const defAkun = (last && last.akunSumber) || ((accs.find(a => /operasional/i.test(a.kategori)) || accs[0] || {}).nama) || '';
  document.getElementById('payAkun').innerHTML = accountOptions(defAkun);

  const lastTransfer = ((serverState && serverState.transactions) || [])
    .filter(t => t.tipe === 'Transfer' && t.kantong === 'Tabungan Awal' && t.akunTujuan)
    .sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''))[0];
  const defTab = (lastTransfer && lastTransfer.akunTujuan) || ((accs.find(a => /tabungan/i.test(a.kategori)) || accs[1] || {}).nama) || '';
  document.getElementById('payTabAkun').innerHTML = accountOptions(defTab);

  document.getElementById('payTabGroup').classList.toggle('hidden', items.length === 0);
  document.getElementById('payTabAkunGroup').classList.toggle('hidden', items.length === 0);
  document.getElementById('payTabList').innerHTML = items.map((b, i) => {
    const val = payWhich === '26' ? b.alokasi26 : b.alokasi1;
    return `
      <label class="pay-item">
        <input type="checkbox" data-tab-i="${i}" checked />
        <span class="pi-name">${escapeHtml(b.pos)}<small>${escapeHtml(b.kantong)}</small></span>
        <input type="text" class="input num money-input" data-tab-amt="${i}" inputmode="numeric" value="${formatMoneyInput(val)}" />
      </label>`;
  }).join('');
  document.querySelectorAll('#payTabList .money-input').forEach(el => {
    el.addEventListener('input', () => { el.value = el.value.trim() === '' ? '' : formatMoneyInput(parseMoney(el.value)); });
  });

  const g = gajiPos(payWhich);
  document.getElementById('payNote').innerHTML =
    `Akan dicatat: <strong>Pemasukan "${escapeHtml(g ? g.pos : '-')}"</strong>${items.length ? ' dan <strong>transfer ke tabungan</strong> yang dicentang' : ''}. ` +
    `Anggaran kantong lain (Dapur, Jajan, dll.) sudah otomatis dari sheet Anggaran, jadi tidak perlu dicatat.`;
}

function openPaydayModal(which) {
  const win = paydayWindow();
  payWhich = which || (win ? win.which : (startOfToday().getDate() >= 15 ? '26' : '1'));
  document.getElementById('paydayForm').reset();
  document.getElementById('payTanggal').value = isoLocal(new Date());
  fillPaydayForm();
  document.getElementById('paydayModal').classList.add('open');
}

document.querySelectorAll('[data-pay]').forEach(b => b.addEventListener('click', () => { payWhich = b.dataset.pay; fillPaydayForm(); }));
document.getElementById('btnPayday').addEventListener('click', () => openPaydayModal());

document.getElementById('paydayForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const g = gajiPos(payWhich);
  const nominal = getMoney('payNominal');
  const akun = document.getElementById('payAkun').value;
  const tanggal = document.getElementById('payTanggal').value;
  const oleh = localStorage.getItem(STORAGE_KEYS.LAST_OLEH) || 'Suami';
  if (!g) { showToast('Pos gaji belum ada di sheet Anggaran.', true); return; }
  if (!(nominal > 0)) { showToast('Isi nominal gaji terlebih dahulu.', true); return; }
  if (!akun) { showToast('Pilih rekening penerima gaji.', true); return; }

  const items = tabunganItems(payWhich);
  const tabAkun = document.getElementById('payTabAkun').value;
  const transfers = [];
  items.forEach((b, i) => {
    if (!document.querySelector(`[data-tab-i="${i}"]`).checked) return;
    const amt = parseMoney(document.querySelector(`[data-tab-amt="${i}"]`).value);
    if (amt > 0) transfers.push({ b, amt });
  });
  if (transfers.length && (!tabAkun || tabAkun === akun)) {
    showToast('Rekening tabungan harus berbeda dari rekening gaji.', true);
    return;
  }

  closeModal('paydayModal');
  queueWrite({ kind: 'add', tempRow: -(++tempSeq), body: { payload: {
    tanggal, tipe: 'Pemasukan', kantong: g.kantong || 'Pemasukan Rutin', pos: g.pos, deskripsi: 'Gaji tgl ' + payWhich,
    akunSumber: akun, akunTujuan: '', nominal, dicatatOleh: oleh, selectedPeriode
  } } });
  transfers.forEach(({ b, amt }) => {
    queueWrite({ kind: 'add', tempRow: -(++tempSeq), body: { payload: {
      tanggal, tipe: 'Transfer', kantong: b.kantong, pos: b.pos, deskripsi: 'Setor ' + b.pos,
      akunSumber: akun, akunTujuan: tabAkun, nominal: amt, dicatatOleh: oleh, selectedPeriode
    } } });
  });
  showToast(`Mencatat gaji${transfers.length ? ' + ' + transfers.length + ' setoran tabungan' : ''}…`);
});

// =====================================================================
// KILAS BALIK (rangkuman setahun)
// =====================================================================
function recapYear() {
  const t = startOfToday();
  // Januari awal: tampilkan tahun sebelumnya; selain itu tahun periode yang dipilih.
  if (t.getMonth() === 0 && t.getDate() <= 20) return t.getFullYear() - 1;
  const y = parseInt(String(selectedPeriode || '').split(' ')[1], 10);
  return isNaN(y) ? t.getFullYear() : y;
}

function computeRecap(year) {
  const txs = ((serverState && serverState.transactions) || []).filter(t => String(t.periode || '').endsWith(' ' + year));
  if (txs.length === 0) return null;
  const isSpend = t => t.tipe === 'Pengeluaran' && t.kantong !== 'Tabungan Awal';
  const sum = (arr) => arr.reduce((a, t) => a + (Number(t.nominal) || 0), 0);
  const spend = txs.filter(isSpend);
  const r = { year, count: txs.length };
  r.periodes = Array.from(new Set(txs.map(t => t.periode)));
  r.pemasukan = sum(txs.filter(t => t.tipe === 'Pemasukan'));
  r.pengeluaran = sum(spend);
  r.tabungan = sum(txs.filter(t => t.kantong === 'Tabungan Awal'));

  const byK = {};
  spend.forEach(t => { byK[t.kantong || 'Lainnya'] = (byK[t.kantong || 'Lainnya'] || 0) + (Number(t.nominal) || 0); });
  r.kantong = Object.entries(byK).sort((a, b) => b[1] - a[1]);

  r.months = MONTHS_ID.map(m => {
    const per = m + ' ' + year;
    return { m, per, total: sum(spend.filter(t => t.periode === per)), has: txs.some(t => t.periode === per) };
  });
  const withData = r.months.filter(x => x.has);
  r.maxMonth = withData.slice().sort((a, b) => b.total - a.total)[0];
  r.minMonth = withData.slice().sort((a, b) => a.total - b.total)[0];

  const habits = {};
  spend.forEach(t => {
    const k = String(t.deskripsi || t.pos || '').trim();
    if (!k) return;
    const key = k.toLowerCase();
    if (!habits[key]) habits[key] = { name: k, count: 0, total: 0 };
    habits[key].count += 1;
    habits[key].total += Number(t.nominal) || 0;
  });
  r.habits = Object.values(habits).filter(h => h.count >= 2).sort((a, b) => b.count - a.count || b.total - a.total).slice(0, 3);

  const byDay = {};
  spend.forEach(t => { if (t.tanggal) byDay[t.tanggal] = (byDay[t.tanggal] || 0) + (Number(t.nominal) || 0); });
  const top = Object.entries(byDay).sort((a, b) => b[1] - a[1])[0];
  r.topDay = top ? { iso: top[0], total: top[1] } : null;
  const days = Object.keys(byDay).sort();
  if (days.length) {
    const span = Math.max(1, Math.round((dateFromIso(days[days.length - 1]) - dateFromIso(days[0])) / DAY_MS) + 1);
    r.perDay = r.pengeluaran / span;
  }

  r.people = ['Suami', 'Istri'].map(o => ({
    o, n: txs.filter(t => t.dicatatOleh === o).length, total: sum(spend.filter(t => t.dicatatOleh === o))
  }));
  return r;
}

function fmtDateLong(iso) {
  return dateFromIso(iso).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
}

let recapData = null;
function openRecap() {
  const year = recapYear();
  const r = computeRecap(year);
  if (!r) { showToast('Belum ada catatan untuk tahun ' + year + '.', true); return; }
  recapData = r;
  const maxK = r.kantong.length ? r.kantong[0][1] : 1;
  const maxM = Math.max(...r.months.map(x => x.total), 1);
  const lead = r.people.slice().sort((a, b) => b.n - a.n)[0];
  const slides = [
    `<div class="slide s1">
       <div class="kicker">Mencatat Uang</div>
       <h2>Kilas Balik ${year}</h2>
       <p>Setahun mencatat keuangan rumah tangga bersama.</p>
       <div class="big num">${r.count.toLocaleString('id-ID')}</div>
       <p>transaksi dicatat dalam ${r.periodes.length} periode buku.</p>
     </div>`,
    `<div class="slide s2">
       <div class="kicker">Uang masuk & keluar</div>
       <p>Pemasukan</p><div class="big num">${formatRp(r.pemasukan)}</div>
       <p>Pengeluaran</p><div class="big num">${formatRp(r.pengeluaran)}</div>
       <p>Ditabung</p><div class="big num">${formatRp(r.tabungan)}</div>
     </div>`,
    `<div class="slide s3">
       <div class="kicker">Ke mana uangnya pergi</div>
       <h2>${r.kantong.length ? escapeHtml(r.kantong[0][0]) + ' paling besar' : 'Belum ada pengeluaran'}</h2>
       ${r.kantong.map(([k, v]) => `
         <div class="rk"><span class="lbl">${escapeHtml(k)}</span>
           <span class="bar" style="width:${Math.max(4, Math.round(v / maxK * 100))}px"></span>
           <span class="val num">${formatRpShort(v)}</span></div>`).join('')}
     </div>`,
    `<div class="slide s4">
       <div class="kicker">Bulan demi bulan</div>
       <h2>Paling hemat: ${r.minMonth ? r.minMonth.m : '-'}<br>Paling boros: ${r.maxMonth ? r.maxMonth.m : '-'}</h2>
       <div class="months">${r.months.map(x => `
         <div class="${r.maxMonth && x.per === r.maxMonth.per ? 'hi' : (r.minMonth && x.per === r.minMonth.per ? 'lo' : '')}">
           <i style="height:${x.has ? Math.max(4, Math.round(x.total / maxM * 100)) : 0}px"></i>${x.m}</div>`).join('')}</div>
       ${r.perDay ? `<p>Rata-rata belanja <strong class="num">${formatRp(Math.round(r.perDay))}</strong> per hari.</p>` : ''}
     </div>`,
    `<div class="slide s5">
       <div class="kicker">Kebiasaan</div>
       ${r.habits.length ? `<h2>${escapeHtml(r.habits[0].name)} dicatat ${r.habits[0].count} kali</h2>
         <p>Totalnya <strong class="num">${formatRp(r.habits[0].total)}</strong> setahun.</p>
         ${r.habits.slice(1).map(h => `<span class="pill">${escapeHtml(h.name)} · ${h.count}× · <span class="num">${formatRpShort(h.total)}</span></span>`).join(' ')}`
         : `<h2>Belum ada kebiasaan berulang</h2>`}
       ${r.topDay ? `<p>Hari paling boros: <strong>${fmtDateLong(r.topDay.iso)}</strong> · <span class="num">${formatRp(r.topDay.total)}</span></p>` : ''}
     </div>`,
    `<div class="slide s6">
       <div class="kicker">Kalian berdua</div>
       <h2>${lead && lead.n ? lead.o + ' paling rajin mencatat' : 'Tim yang kompak'}</h2>
       ${r.people.map(x => `<div class="rk"><span class="lbl">${x.o}</span><span class="val">${x.n} transaksi · <span class="num">${formatRpShort(x.total)}</span> belanja</span></div>`).join('')}
       <p>Terima kasih sudah saling menjaga keuangan keluarga.</p>
     </div>`,
    `<div class="slide s7">
       <div class="kicker">Sampai jumpa</div>
       <h2>Semoga ${year + 1} makin berkah dan tabungan makin tebal.</h2>
       <p>Simpan ringkasan ini sebagai gambar dengan tombol di bawah.</p>
     </div>`
  ];
  document.getElementById('recapSlides').innerHTML = slides.join('');
  document.getElementById('recapDots').innerHTML = slides.map((_, i) => `<span class="${i === 0 ? 'on' : ''}"></span>`).join('');
  document.getElementById('recapSlides').scrollLeft = 0;
  document.getElementById('recapOverlay').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeRecap() {
  document.getElementById('recapOverlay').classList.add('hidden');
  document.body.style.overflow = '';
}

function renderRecapBanner() {
  const box = document.getElementById('recapBanner');
  const t = startOfToday();
  const year = recapYear();
  document.getElementById('lblRecapMenu').textContent = 'Kilas Balik ' + year;
  const inSeason = t.getMonth() === 11 || (t.getMonth() === 0 && t.getDate() <= 20);
  if (!inSeason || !computeRecap(year)) { box.innerHTML = ''; return; }
  box.innerHTML = `
    <button type="button" class="promo recap-promo" onclick="openRecap()">
      ${icon('sparkles')}
      <div>
        <div class="promo-title">Kilas Balik ${year} sudah siap</div>
        <div class="promo-sub">Setahun keuangan keluarga dalam beberapa geseran</div>
      </div>
      <span class="go">Lihat</span>
    </button>`;
}

document.getElementById('recapSlides').addEventListener('scroll', (e) => {
  const el = e.target;
  const i = Math.round(el.scrollLeft / el.clientWidth);
  document.querySelectorAll('#recapDots span').forEach((d, j) => d.classList.toggle('on', j <= i));
});
document.getElementById('btnRecapClose').addEventListener('click', closeRecap);
document.getElementById('btnRecap').addEventListener('click', openRecap);

// Gambar ringkasan untuk disimpan/dibagikan (digambar langsung di canvas).
async function recapImage(r) {
  const W = 1080, H = 1350;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#4c1d95'); bg.addColorStop(0.55, '#831843'); bg.addColorStop(1, '#0f766e');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,0.08)';
  g.beginPath(); g.arc(W - 80, 120, 260, 0, Math.PI * 2); g.fill();
  try { await document.fonts.ready; } catch (e) {}
  const F = "'Plus Jakarta Sans', -apple-system, sans-serif";
  const text = (t, x, y, size, weight, alpha) => {
    g.font = `${weight} ${size}px ${F}`; g.fillStyle = `rgba(255,255,255,${alpha || 1})`; g.fillText(t, x, y);
  };
  text('MENCATAT UANG', 90, 150, 30, 700, 0.75);
  text('Kilas Balik ' + r.year, 90, 240, 84, 800);
  text(`${r.count.toLocaleString('id-ID')} transaksi · ${r.periodes.length} periode buku`, 90, 300, 34, 600, 0.85);
  const rows = [
    ['Pemasukan', formatRp(r.pemasukan)],
    ['Pengeluaran', formatRp(r.pengeluaran)],
    ['Ditabung', formatRp(r.tabungan)],
    ['Kantong terbesar', r.kantong.length ? r.kantong[0][0] : '-'],
    ['Bulan paling hemat', r.minMonth ? r.minMonth.per : '-'],
    ['Kebiasaan', r.habits.length ? `${r.habits[0].name} · ${r.habits[0].count}×` : '-']
  ];
  let y = 430;
  rows.forEach(([k, v]) => {
    text(k, 90, y, 32, 600, 0.75);
    text(v, 90, y + 58, 52, 800);
    y += 140;
  });
  text('Dibuat dengan Mencatat Uang', 90, H - 80, 28, 600, 0.6);
  return new Promise(res => c.toBlob(res, 'image/png'));
}

document.getElementById('btnRecapShare').addEventListener('click', async () => {
  if (!recapData) return;
  const blob = await recapImage(recapData);
  if (!blob) { showToast('Gagal membuat gambar.', true); return; }
  const file = new File([blob], `kilas-balik-${recapData.year}.png`, { type: 'image/png' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: 'Kilas Balik ' + recapData.year });
      return;
    }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = file.name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  showToast('Gambar disimpan.');
});

// =====================================================================
// KALENDER PENGELUARAN (per periode buku 26 – 25)
// =====================================================================
const isConsumption = t => t.tipe === 'Pengeluaran' && t.kantong !== 'Tabungan Awal';

function renderCalendar() {
  const box = document.getElementById('dailyChartBox');
  const range = periodeRange(selectedPeriode);
  if (!range) { box.innerHTML = ''; return; }

  const txs = (appState.transactions || []).filter(t => t.periode === selectedPeriode && t.tanggal);
  const byDay = {};
  txs.filter(isConsumption).forEach(t => { byDay[t.tanggal] = (byDay[t.tanggal] || 0) + (Number(t.nominal) || 0); });

  const nDays = Math.round((range.end - range.start) / DAY_MS) + 1;
  const ks = (appState.dashboard && appState.dashboard.kantongSummary) || [];
  const budget = ks.filter(k => k.kantong !== 'Tabungan Awal').reduce((a, k) => a + (k.anggaran || 0), 0);
  const spentDays = Object.values(byDay);
  const target = budget > 0 ? budget / nDays
    : (spentDays.length ? spentDays.reduce((a, b) => a + b, 0) / spentDays.length : 0);
  const today = startOfToday();

  const level = v => {
    if (!v) return 'l0';
    if (!target) return 'l2';
    if (v <= target * 0.7) return 'l1';
    if (v <= target * 1.3) return 'l2';
    if (v <= target * 2) return 'l3';
    return 'l4';
  };

  const wd = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(d => `<div class="cal-wd">${d}</div>`).join('');
  const lead = (range.start.getDay() + 6) % 7;   // Senin = 0
  let cells = '';
  for (let i = 0; i < lead; i++) cells += '<div class="cal-cell empty"></div>';

  let noSpend = 0, pastDays = 0, worst = null;
  for (let i = 0; i < nDays; i++) {
    const d = new Date(range.start.getFullYear(), range.start.getMonth(), range.start.getDate() + i);
    const iso = isoLocal(d);
    const v = byDay[iso] || 0;
    const isFuture = d > today;
    const isToday = d.getTime() === today.getTime();
    if (!isFuture) {
      pastDays += 1;
      if (!v && !isToday) noSpend += 1;
      if (v && (!worst || v > worst.v)) worst = { iso, v };
    }
    const monthTag = (d.getDate() === 1 || i === 0) ? `<span class="m">${MONTHS_ID[d.getMonth()]}</span>` : '<span class="m">&nbsp;</span>';
    const cls = isFuture && !v ? 'future' : level(v);
    cells += `
      <button type="button" class="cal-cell ${cls}${isToday ? ' today' : ''}" data-day="${iso}" ${isFuture && !v ? 'disabled' : ''}
        aria-label="${d.getDate()} ${MONTHS_ID[d.getMonth()]}: ${v ? formatRp(v) : 'tidak ada pengeluaran'}">
        ${monthTag}<span class="d">${d.getDate()}</span><span class="v num">${v ? formatRpShort(v).replace('Rp', '') : ''}</span>
      </button>`;
  }

  const stats = [];
  if (pastDays) stats.push(`<span>${noSpend} hari tanpa belanja</span>`);
  if (target) stats.push(`<span class="num">Patokan ${formatRpShort(target)}/hari</span>`);
  if (worst) stats.push(`<span>Terboros: ${fmtTgl(dateFromIso(worst.iso))} · <span class="num">${formatRpShort(worst.v)}</span></span>`);

  box.innerHTML = `
    <div class="cal-stats">${stats.join('')}</div>
    <div class="cal-grid">${wd}${cells}</div>
    <div class="cal-legend">
      <span><i style="background:var(--surface-2); border:1px solid var(--border)"></i>Tidak ada</span>
      <span><i style="background:color-mix(in srgb, #10b981 40%, transparent)"></i>Hemat</span>
      <span><i style="background:color-mix(in srgb, #f59e0b 45%, transparent)"></i>Wajar</span>
      <span><i style="background:color-mix(in srgb, #f97316 55%, transparent)"></i>Tinggi</span>
      <span><i style="background:color-mix(in srgb, #e11d48 60%, transparent)"></i>Boros</span>
    </div>`;
}

let dayModalIso = '';
function openDay(iso) {
  dayModalIso = iso;
  const list = (appState.transactions || []).filter(t => t.tanggal === iso)
    .sort((a, b) => txOrder(b) - txOrder(a));
  const keluar = list.filter(isConsumption).reduce((a, t) => a + (Number(t.nominal) || 0), 0);
  document.getElementById('dayModalTitle').textContent =
    dateFromIso(iso).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  document.getElementById('dayModalTotal').innerHTML = list.length
    ? `${list.length} transaksi · pengeluaran <strong class="num">${formatRp(keluar)}</strong>`
    : 'Tidak ada transaksi di tanggal ini.';
  document.getElementById('dayModalList').innerHTML = list.length ? list.map(t => {
    let amtClass = 'text-rose', prefix = '-';
    if (t.tipe === 'Pemasukan') { amtClass = 'text-emerald'; prefix = '+'; }
    else if (t.tipe === 'Transfer') { amtClass = 'text-primary'; prefix = ''; }
    const meta = [escapeHtml(t.pos || t.kantong), escapeHtml(t.akunSumber)].filter(Boolean).join(' · ');
    return `
      <div class="tx-row${t.pending && !t.confirmed ? ' pending' : ''}" data-row="${t.rowNum}" role="button" tabindex="0">
        ${catIcon(txStyle(t))}
        <div class="tx-main"><div class="tx-name">${txNameHtml(t)}</div><div class="tx-meta">${meta}</div></div>
        <div><div class="tx-amt num ${amtClass}">${prefix}${formatRp(t.nominal)}</div><div class="tx-who">${t.pending ? (t.confirmed ? 'tersimpan ✓' : 'menyimpan…') : escapeHtml(t.dicatatOleh)}</div></div>
      </div>`;
  }).join('') : '<div class="empty-state">Hari yang hemat!</div>';
  document.getElementById('dayModal').classList.add('open');
}

document.getElementById('dailyChartBox').addEventListener('click', (e) => {
  const cell = e.target.closest('.cal-cell[data-day]');
  if (cell && !cell.disabled) openDay(cell.dataset.day);
});
document.getElementById('dayModalList').addEventListener('click', (e) => {
  const row = e.target.closest('.tx-row[data-row]');
  if (!row) return;
  closeModal('dayModal');
  openTxModal(parseInt(row.dataset.row, 10));
});
document.getElementById('btnDayAdd').addEventListener('click', () => {
  closeModal('dayModal');
  openTxModal();
  document.getElementById('txTanggal').value = dayModalIso;
});

// =====================================================================
// Aksi tulis "biasa" (target, pengingat): tunggu antrean, lalu kirim.
// =====================================================================
async function simpleWrite(action, payload, loadingMsg, okMsg, modalId) {
  setLoading(true, loadingMsg);
  try {
    await waitForSyncIdle();
    const res = await callApi(action, { payload: Object.assign({ selectedPeriode }, payload) });
    if (!res || !res.ok) {
      if (res && res.stale && res.data && res.data.ok) setServerState(res.data);
      throw new Error((res && res.message) || 'Gagal menyimpan.');
    }
    if (modalId) closeModal(modalId);
    setServerState(res);
    showToast(okMsg + timingText(res));
    return true;
  } catch (err) {
    showToast(err.message || String(err), true);
    return false;
  } finally {
    setLoading(false);
  }
}

function ymLabel(ym) {
  const [y, m] = String(ym).split('-').map(Number);
  return MONTHS_ID[m - 1] + ' ' + y;
}

// =====================================================================
// TARGET TABUNGAN
// =====================================================================
function monthlyDeposit(rekening) {
  const periods = [0, 1, 2].map(d => shiftPeriode(periodeBuku(isoLocal(new Date())), -d));
  const total = ((serverState && serverState.transactions) || []).reduce((sum, t) => {
    if (periods.indexOf(t.periode) === -1) return sum;
    const masuk = (t.tipe === 'Transfer' && t.akunTujuan === rekening) || (t.tipe === 'Pemasukan' && t.akunSumber === rekening);
    const keluar = (t.tipe === 'Transfer' || t.tipe === 'Pengeluaran') && t.akunSumber === rekening;
    return sum + (masuk ? Number(t.nominal) || 0 : 0) - (keluar ? Number(t.nominal) || 0 : 0);
  }, 0);
  return total / 3;
}

function renderTargets() {
  const box = document.getElementById('targetList');
  const targets = appState.targets || [];
  if (!targets.length) {
    box.innerHTML = `<div class="quick-empty">Belum ada target. Contoh: <strong>Dana Mudik Rp5jt</strong> di rekening tabungan, tenggat Mar 2027. Ketuk <strong>+ Target</strong> untuk mulai.</div>`;
    return;
  }
  const now = new Date();
  box.innerHTML = targets.map(t => {
    const acc = (appState.accounts || []).find(a => a.nama === t.rekening);
    const saved = (acc ? Math.max(0, acc.saldoAkhir) : 0) + asetForTarget(t.nama);
    const pct = t.nominal > 0 ? Math.min(100, Math.round(saved / t.nominal * 100)) : 0;
    const remaining = Math.max(0, t.nominal - saved);
    const avg = monthlyDeposit(t.rekening);
    let info, color = 'var(--text-muted)';
    if (!acc) {
      info = `Rekening "${escapeHtml(t.rekening)}" tidak ditemukan. Ketuk untuk memilih ulang.`;
      color = '#d97706';
    } else if (remaining <= 0) {
      info = 'Target tercapai. Selamat!';
      color = 'var(--emerald)';
    } else if (t.tenggat) {
      const [ty, tm] = t.tenggat.split('-').map(Number);
      const months = Math.max(1, (ty - now.getFullYear()) * 12 + (tm - 1 - now.getMonth()) + 1);
      const need = remaining / months;
      const onTrack = avg >= need;
      info = `Perlu ${formatRpShort(need)}/bln sampai ${ymLabel(t.tenggat)}` +
        (avg > 0 ? ` · setoran rata-rata ${formatRpShort(avg)}/bln ${onTrack ? '(sesuai jalur)' : '(kurang)'}` : '');
      color = onTrack ? 'var(--emerald)' : '#d97706';
    } else if (avg > 0) {
      const months = Math.ceil(remaining / avg);
      const eta = new Date(now.getFullYear(), now.getMonth() + months, 1);
      info = `Dengan setoran rata-rata ${formatRpShort(avg)}/bln, tercapai sekitar ${MONTHS_ID[eta.getMonth()]} ${eta.getFullYear()}`;
    } else {
      info = 'Belum ada setoran rutin ke rekening ini dalam 3 periode terakhir.';
    }
    return `
      <div class="target-card" onclick="openTargetModal(${t.row})" role="button" tabindex="0">
        <div class="target-top">
          ${catIcon({ icon: 'piggy-bank', fg: '#0f766e' })}
          <div style="min-width:0">
            <div class="target-name">${escapeHtml(t.nama)}</div>
            <div class="target-sub num">${formatRpShort(saved)} dari ${formatRpShort(t.nominal)} · ${escapeHtml(t.rekening)}</div>
          </div>
          <div class="target-pct num">${pct}%</div>
        </div>
        <div class="k-track"><div style="width:${pct}%; background:${remaining <= 0 ? 'var(--emerald)' : 'var(--primary)'};"></div></div>
        <div class="target-info" style="color:${color};">${info}</div>
      </div>`;
  }).join('');
}

function openTargetModal(row) {
  document.getElementById('targetForm').reset();
  const t = (appState.targets || []).find(x => x.row === row);
  const accs = appState.accounts || [];
  const defRek = t ? t.rekening : ((accs.find(a => /tabungan/i.test(a.kategori)) || accs[0] || {}).nama || '');
  document.getElementById('tgRekening').innerHTML = accountOptions(defRek);
  document.getElementById('targetModalTitle').textContent = t ? 'Edit Target' : 'Target Baru';
  document.getElementById('tgRow').value = t ? t.row : '';
  document.getElementById('tgOrigName').value = t ? t.nama : '';
  document.getElementById('tgNama').value = t ? t.nama : '';
  setMoney('tgNominal', t ? t.nominal : 0);
  document.getElementById('tgTenggat').value = t ? t.tenggat : '';
  document.getElementById('btnTargetDelete').classList.toggle('hidden', !t);
  document.getElementById('targetModal').classList.add('open');
}

document.getElementById('targetForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const nominal = getMoney('tgNominal');
  if (!(nominal > 0)) { showToast('Isi jumlah target terlebih dahulu.', true); return; }
  simpleWrite('saveTarget', {
    row: document.getElementById('tgRow').value || undefined,
    nama: document.getElementById('tgNama').value.trim(),
    nominal,
    rekening: document.getElementById('tgRekening').value,
    tenggat: document.getElementById('tgTenggat').value
  }, 'Menyimpan target...', 'Target tersimpan', 'targetModal');
});

document.getElementById('btnTargetDelete').addEventListener('click', () => {
  const nama = document.getElementById('tgOrigName').value;
  if (!confirm(`Hapus target "${nama}"? Saldo rekeningnya tidak berubah.`)) return;
  simpleWrite('deleteTarget', { row: document.getElementById('tgRow').value, nama },
    'Menghapus target...', 'Target dihapus', 'targetModal');
});

// =====================================================================
// PENGINGAT TAGIHAN
// =====================================================================
let reminderPos = '';
const dueChipPos = [];

function dueChip(pos) {
  const day = (appState.reminders || {})[pos];
  const i = dueChipPos.push(pos) - 1;
  return `<span class="due-chip${day ? ' set' : ''}" onclick="event.stopPropagation(); openReminder(${i})">${icon('calendar')} ${day ? 'Jatuh tempo tgl ' + day : 'Atur jatuh tempo'}</span>`;
}

function openReminder(i) {
  reminderPos = dueChipPos[i];
  const day = (appState.reminders || {})[reminderPos];
  document.getElementById('reminderTitle').textContent = 'Pengingat: ' + reminderPos;
  document.getElementById('remDay').value = day || '';
  document.getElementById('btnReminderDelete').classList.toggle('hidden', !day);
  document.getElementById('reminderModal').classList.add('open');
}

document.getElementById('reminderForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const day = parseInt(document.getElementById('remDay').value, 10);
  if (!(day >= 1 && day <= 31)) { showToast('Isi tanggal 1–31.', true); return; }
  simpleWrite('saveReminder', { pos: reminderPos, hari: day }, 'Menyimpan pengingat...', 'Pengingat tersimpan', 'reminderModal');
});
document.getElementById('btnReminderDelete').addEventListener('click', () => {
  simpleWrite('saveReminder', { pos: reminderPos, hari: '' }, 'Menghapus pengingat...', 'Pengingat dihapus', 'reminderModal');
});

function dueDateInPeriode(range, day) {
  // Periode 26 → 25: tanggal 26–31 jatuh di bulan awal, 1–25 di bulan akhir.
  const base = day >= 26 ? range.start : range.end;
  const last = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
  return new Date(base.getFullYear(), base.getMonth(), Math.min(day, last));
}

let billItems = [];
function renderBills() {
  const box = document.getElementById('billBox');
  const range = periodeRange(selectedPeriode);
  const today = startOfToday();
  const reminders = appState.reminders || {};
  if (!range || today < range.start || today > range.end || !Object.keys(reminders).length) { box.innerHTML = ''; return; }
  billItems = ((appState.dashboard && appState.dashboard.posSummary) || [])
    .filter(b => reminders[b.pos] && b.realisasi < b.anggaran)
    .map(b => {
      const due = dueDateInPeriode(range, reminders[b.pos]);
      return { b, due, diff: Math.round((due - today) / DAY_MS) };
    })
    .filter(x => x.diff <= 5)
    .sort((a, b) => a.diff - b.diff);
  if (!billItems.length) { box.innerHTML = ''; return; }
  box.innerHTML = `
    <div class="bill-card">
      <div class="bill-head">${icon('receipt')} Tagihan yang perlu dibayar</div>
      ${billItems.map((x, i) => {
        const when = x.diff < 0 ? `terlambat ${-x.diff} hari` : (x.diff === 0 ? 'jatuh tempo hari ini' : `${x.diff} hari lagi`);
        const col = x.diff < 0 ? 'var(--rose)' : (x.diff <= 1 ? '#d97706' : 'var(--text-muted)');
        return `
          <div class="bill-row" onclick="payBill(${i})" role="button" tabindex="0">
            ${catIcon(kantongStyle(x.b.kantong))}
            <div style="min-width:0">
              <div class="tx-name">${escapeHtml(x.b.pos)}</div>
              <div class="bill-when" style="color:${col};">${fmtTgl(x.due)} · ${when}</div>
            </div>
            <div class="bill-pay num">Bayar ${formatRpShort(x.b.anggaran - x.b.realisasi)}</div>
          </div>`;
      }).join('')}
    </div>`;
}

function payBill(i) {
  const x = billItems[i];
  if (!x) return;
  const last = ((serverState && serverState.transactions) || [])
    .filter(t => t.pos === x.b.pos && t.akunSumber)
    .sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''))[0];
  fillTxForm({
    tanggal: isoLocal(new Date()), tipe: 'Pengeluaran', kantong: x.b.kantong, pos: x.b.pos,
    deskripsi: x.b.pos, akunSumber: last ? last.akunSumber : ((appState.accounts || [])[0] || {}).nama,
    akunTujuan: '', nominal: x.b.anggaran - x.b.realisasi,
    dicatatOleh: localStorage.getItem(STORAGE_KEYS.LAST_OLEH) || 'Suami'
  });
}

// =====================================================================
// JATAH SUAMI / ISTRI PER POS
// - Jatah tiap orang per pos (sheet JATAH_POS), berlaku setiap periode.
// - Pengeluaran memotong jatah orang yang mencatat ("Dicatat Oleh").
// - Melebihi sisa jatah (atau sisa anggaran pos bila belum dibagi):
//   muncul peringatan, tetap bisa disimpan setelah dikonfirmasi.
// =====================================================================
const PEOPLE = ['Suami', 'Istri'];
let jatahView = null;
let jatahPos = '';
const jatahChipPos = [];

function rpRaw(n) { return 'Rp' + Math.round(Number(n) || 0).toLocaleString('id-ID'); }

function jatahFor(pos) {
  const j = (appState && appState.jatah || {})[pos];
  return j ? { Suami: Number(j.suami) || 0, Istri: Number(j.istri) || 0 } : null;
}

function usedBy(pos, oleh, periode, excludeRow) {
  return ((appState && appState.transactions) || []).reduce((sum, t) => {
    if (t.pos !== pos || t.periode !== periode || t.tipe === 'Pemasukan') return sum;
    if (oleh && t.dicatatOleh !== oleh) return sum;
    if (excludeRow != null && t.rowNum === excludeRow) return sum;
    return sum + (Number(t.nominal) || 0);
  }, 0);
}

function budgetFor(pos) {
  const b = (appState.budgetItems || []).find(x => x.pos === pos);
  return b ? b.anggaran : 0;
}

// Sisa yang boleh dipakai orang ini di pos ini (null = tidak ada batas yang diketahui)
function remainingFor(pos, oleh, periode, excludeRow) {
  const j = jatahFor(pos);
  if (j && PEOPLE.indexOf(oleh) !== -1) {
    return { kind: 'jatah', limit: j[oleh], used: usedBy(pos, oleh, periode, excludeRow) };
  }
  const anggaran = budgetFor(pos);
  if (anggaran > 0) return { kind: 'pos', limit: anggaran, used: usedBy(pos, null, periode, excludeRow) };
  return null;
}

function overspendWarning(p, excludeRow) {
  if (!p || p.tipe === 'Pemasukan' || !p.pos || !p.tanggal) return '';
  const per = periodeBuku(p.tanggal);
  const r = remainingFor(p.pos, p.dicatatOleh, per, excludeRow);
  if (!r) return '';
  const sisa = r.limit - r.used;
  const n = Number(p.nominal) || 0;
  if (n <= sisa) return '';
  const lebih = n - Math.max(0, sisa);
  const siapa = r.kind === 'jatah' ? `jatah ${p.dicatatOleh}` : 'anggaran';
  return `Transaksi ini melebihi sisa ${siapa} di pos "${p.pos}" (${per}).\n\n` +
    `Sisa ${siapa}: ${rpRaw(Math.max(0, sisa))}\n` +
    `Transaksi: ${rpRaw(n)}\n` +
    `Kelebihan: ${rpRaw(lebih)}\n\n` +
    `Kelebihannya berarti memakai uang ${r.kind === 'jatah' ? 'jatah pasangan atau pos lain' : 'pos lain'}. Tetap simpan?`;
}

function updateJatahHint() {
  const el = document.getElementById('txJatahHint');
  if (!el || !appState) return;
  const tipe = document.getElementById('txTipe').value;
  const pos = document.getElementById('txPos').value;
  const tanggal = document.getElementById('txTanggal').value;
  const oleh = document.getElementById('txOleh').value;
  if (tipe === 'Pemasukan' || !pos || !tanggal) { el.innerHTML = ''; return; }
  const rowNum = document.getElementById('txRowNum').value;
  const per = periodeBuku(tanggal);
  const r = remainingFor(pos, oleh, per, rowNum ? parseInt(rowNum, 10) : null);
  if (!r) { el.innerHTML = ''; return; }
  const sisa = r.limit - r.used;
  const n = Math.max(0, getMoney('txNominal') - (typeof splitRows !== 'undefined' ? splitRows.reduce((a, r) => a + (r.nominal || 0), 0) : 0));
  const label = r.kind === 'jatah' ? `Sisa jatah ${escapeHtml(oleh)} di pos ini` : 'Sisa anggaran pos ini';
  if (n > sisa) {
    el.style.color = 'var(--rose)';
    el.innerHTML = `${label} (${escapeHtml(per)}): <span class="num">${formatRp(Math.max(0, sisa))}</span> · melebihi <span class="num">${formatRp(n - Math.max(0, sisa))}</span>`;
  } else {
    el.style.color = sisa - n < r.limit * 0.2 ? '#d97706' : 'var(--emerald)';
    el.innerHTML = `${label} (${escapeHtml(per)}): <span class="num">${formatRp(sisa)}</span>${n ? ` → setelah ini <span class="num">${formatRp(sisa - n)}</span>` : ''}`;
  }
}
['txPos', 'txTipe', 'txTanggal'].forEach(id => document.getElementById(id).addEventListener('change', updateJatahHint));
document.getElementById('txNominal').addEventListener('input', updateJatahHint);
document.querySelectorAll('.chip[data-add]').forEach(c => c.addEventListener('click', () => setTimeout(updateJatahHint, 0)));

function jatahRowsHtml(pos, j, periode) {
  return PEOPLE.map(o => {
    const used = usedBy(pos, o, periode, null);
    const sisa = j[o] - used;
    const pct = j[o] > 0 ? Math.min(100, Math.round(used / j[o] * 100)) : (used > 0 ? 100 : 0);
    const col = sisa < 0 ? 'var(--rose)' : (pct >= 80 ? '#d97706' : 'var(--emerald)');
    return `
      <div class="jt-row">
        <span class="jt-who">${o}</span>
        <div class="k-track"><div style="width:${pct}%; background:${col};"></div></div>
        <span class="jt-sisa num" style="color:${sisa < 0 ? 'var(--rose)' : 'inherit'};">${sisa < 0 ? 'Lebih ' + formatRpShort(-sisa) : 'Sisa ' + formatRpShort(sisa)}</span>
      </div>`;
  }).join('');
}

function jatahBlock(b) {
  const i = jatahChipPos.push(b.pos) - 1;
  const j = jatahFor(b.pos);
  if (!j) {
    return `<span class="due-chip" onclick="event.stopPropagation(); openJatah(${i})">${icon('users')} Bagi jatah Suami/Istri</span>`;
  }
  const total = j.Suami + j.Istri;
  return `
    <div class="jatah-box" onclick="event.stopPropagation(); openJatah(${i})" role="button" tabindex="0">
      ${jatahRowsHtml(b.pos, j, selectedPeriode)}
      ${Math.round(total) !== Math.round(b.anggaran) ? `<div class="jt-warn num">Jumlah jatah ${formatRpShort(total)} ≠ anggaran ${formatRpShort(b.anggaran)}</div>` : ''}
    </div>`;
}

function renderJatahCard() {
  const box = document.getElementById('jatahBox');
  const jatah = (appState && appState.jatah) || {};
  const posList = ((appState.dashboard && appState.dashboard.posSummary) || []).filter(b => jatah[b.pos]);
  if (!posList.length) { box.innerHTML = ''; return; }
  if (!jatahView) jatahView = localStorage.getItem(STORAGE_KEYS.LAST_OLEH) || 'Suami';
  let totalSisa = 0;
  const rows = posList.map(b => {
    const j = jatahFor(b.pos);
    const used = usedBy(b.pos, jatahView, selectedPeriode, null);
    const sisa = j[jatahView] - used;
    totalSisa += Math.max(0, sisa);
    const pct = j[jatahView] > 0 ? Math.min(100, Math.round(used / j[jatahView] * 100)) : (used > 0 ? 100 : 0);
    const col = sisa < 0 ? 'var(--rose)' : (pct >= 80 ? '#d97706' : 'var(--emerald)');
    return `
      <div class="jt-item">
        <div class="k-top">
          <span class="k-name">${escapeHtml(b.pos)}</span>
          <span class="k-sisa num" style="color:${sisa < 0 ? 'var(--rose)' : 'inherit'};">${sisa < 0 ? 'Lebih ' + formatRp(-sisa) : 'Sisa ' + formatRp(sisa)}</span>
        </div>
        <div class="k-track"><div style="width:${pct}%; background:${col};"></div></div>
        <div class="k-sub num"><span>${formatRpShort(used)} dari jatah ${formatRpShort(j[jatahView])}</span><span>${escapeHtml(b.kantong)}</span></div>
      </div>`;
  }).join('');
  box.innerHTML = `
    <div class="insight">
      <div class="quick-head" style="padding:0 0 4px;">
        <h3>Sisa jatah per pos</h3>
        <div class="seg-mini">${PEOPLE.map(o => `<button type="button" class="${o === jatahView ? 'on' : ''}" onclick="setJatahView('${o}')">${o}</button>`).join('')}</div>
      </div>
      <div class="jt-sum">Total sisa jatah ${jatahView}: <strong class="num">${formatRp(totalSisa)}</strong> · uang tiap pos tidak untuk pos lain</div>
      <div class="jt-list">${rows}</div>
    </div>`;
}

function setJatahView(o) { jatahView = o; renderJatahCard(); }

function updateJatahSum() {
  const total = getMoney('jtSuami') + getMoney('jtIstri');
  const anggaran = budgetFor(jatahPos);
  const el = document.getElementById('jatahSum');
  const diff = anggaran - total;
  if (!anggaran) { el.innerHTML = ''; return; }
  el.style.color = diff === 0 ? 'var(--emerald)' : '#d97706';
  el.innerHTML = diff === 0
    ? `Pas: total jatah = anggaran pos <span class="num">${formatRp(anggaran)}</span>`
    : `Total jatah <span class="num">${formatRp(total)}</span> · anggaran <span class="num">${formatRp(anggaran)}</span> (${diff > 0 ? 'kurang' : 'lebih'} <span class="num">${formatRp(Math.abs(diff))}</span>)`;
}

function openJatah(i) {
  jatahPos = jatahChipPos[i];
  const j = jatahFor(jatahPos);
  const anggaran = budgetFor(jatahPos);
  document.getElementById('jatahTitle').textContent = 'Jatah: ' + jatahPos;
  document.getElementById('jatahInfo').innerHTML =
    `Anggaran pos ini <strong class="num">${formatRp(anggaran)}</strong> per periode. Pengeluaran memotong jatah orang yang mencatatnya. Kalau melebihi sisa jatah, aplikasi memberi peringatan sebelum menyimpan.`;
  setMoney('jtSuami', j ? j.Suami : 0);
  setMoney('jtIstri', j ? j.Istri : 0);
  document.getElementById('btnJatahDelete').classList.toggle('hidden', !j);
  updateJatahSum();
  document.getElementById('jatahModal').classList.add('open');
}

['jtSuami', 'jtIstri'].forEach(id => document.getElementById(id).addEventListener('input', updateJatahSum));
document.getElementById('jtHalf').addEventListener('click', () => {
  const a = budgetFor(jatahPos);
  const half = Math.round(a / 2);
  setMoney('jtSuami', half); setMoney('jtIstri', a - half); updateJatahSum();
});
document.getElementById('jtRest').addEventListener('click', () => {
  setMoney('jtIstri', Math.max(0, budgetFor(jatahPos) - getMoney('jtSuami'))); updateJatahSum();
});
document.getElementById('jatahForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const suami = getMoney('jtSuami'), istri = getMoney('jtIstri');
  if (suami + istri <= 0) { showToast('Isi jatah minimal salah satu.', true); return; }
  simpleWrite('saveJatah', { pos: jatahPos, suami, istri }, 'Menyimpan jatah...', 'Jatah tersimpan', 'jatahModal');
});
document.getElementById('btnJatahDelete').addEventListener('click', () => {
  if (!confirm(`Hapus pembagian jatah di pos "${jatahPos}"?`)) return;
  simpleWrite('saveJatah', { pos: jatahPos, suami: 0, istri: 0 }, 'Menghapus pembagian...', 'Pembagian dihapus', 'jatahModal');
});

// =====================================================================
// 1. KETIK CEPAT / SUARA
//    "cilok es teh 8rb cash istri" -> nominal, pos, rekening, deskripsi
// =====================================================================
const POS_HINTS = [
  [/\b(bensin|pertalite|pertamax|parkir|ojek|ojol|grab|gojek|tol|bus|kereta|krl|angkot)\b/, 'transport'],
  [/\b(sarapan|makan|maksi|lauk|sayur|beras|galon|telur|minyak|bumbu|nasi|mie|ayam|ikan|dapur|belanja)\b/, 'dapur'],
  [/\b(jajan|es|kopi|teh|cilok|cimol|syilok|seblak|boba|snack|camilan|gorengan|martabak|yogurt)\b/, 'jajan'],
  [/\b(skincare|sabun|sampo|shampo|pembalut|odol|deterjen|tisu|sabun|pel|sapu)\b/, 'bulanan'],
  [/\b(listrik|token|kuota|internet|pulsa|wifi|pdam|air)\b/, 'listrik'],
  [/\b(infaq|infak|sedekah|zakat)\b/, 'infaq'],
  [/\b(ortu|ibu|ibuk|bapak|mamah|papah)\b/, 'ortu'],
  [/\b(servis|service|oli|ban|bengkel)\b/, 'servis'],
  [/\b(jagong|kondangan|nikahan|takziah|kado|amplop)\b/, 'sosial'],
  [/\b(kos|kost|sewa|kontrakan)\b/, 'sewa']
];
const GENERIC_ACC_WORDS = ['rekening', 'utama', 'gaji', 'cash', 'tunai', 'tabungan', 'dompet', 'suami', 'istri', 'bersama', 'darurat', 'sinking', 'fund', 'dan'];

function wordsOf(str) {
  return String(str || '').toLowerCase().replace(/[^a-z0-9à-ÿ\s]/g, ' ').split(/\s+/).filter(w => w.length >= 3);
}

let posIndexFor = null, posIndex = {};
function buildPosIndex() {
  if (posIndexFor === serverState) return posIndex;
  posIndex = {};
  ((serverState && serverState.transactions) || []).forEach(t => {
    if (!t.pos || t.tipe === 'Pemasukan') return;
    new Set(wordsOf(t.deskripsi)).forEach(w => {
      posIndex[w] = posIndex[w] || {};
      posIndex[w][t.pos] = (posIndex[w][t.pos] || 0) + 1;
    });
  });
  posIndexFor = serverState;
  return posIndex;
}

function guessPos(words) {
  const options = (appState.posOptions || []).filter(o => o.tipe !== 'Pemasukan');
  const names = options.map(o => o.pos);
  const score = {};
  const idx = buildPosIndex();
  words.forEach(w => {
    const hits = idx[w];
    if (!hits) return;
    const total = Object.values(hits).reduce((a, b) => a + b, 0);
    Object.entries(hits).forEach(([pos, n]) => {
      if (names.indexOf(pos) !== -1) score[pos] = (score[pos] || 0) + n / total;
    });
  });
  const text = ' ' + words.join(' ') + ' ';
  POS_HINTS.forEach(([re, key]) => {
    if (!re.test(text)) return;
    const pos = names.find(n => n.toLowerCase().indexOf(key) !== -1);
    if (pos) score[pos] = (score[pos] || 0) + 0.8;
  });
  const best = Object.entries(score).sort((a, b) => b[1] - a[1])[0];
  return best ? best[0] : null;
}

function parseAmount(text) {
  const re = /(\d+(?:[.,]\d+)*)\s*(rb|ribu|k|jt|juta)?(?![a-z])/gi;
  let m, best = null;
  while ((m = re.exec(text))) {
    let numStr = m[1], suffix = (m[2] || '').toLowerCase(), value;
    if (suffix) {
      const lastSep = Math.max(numStr.lastIndexOf('.'), numStr.lastIndexOf(','));
      const frac = lastSep !== -1 && numStr.length - lastSep - 1 !== 3;
      value = frac ? parseFloat(numStr.replace(/[.,](?=.*[.,])/g, '').replace(',', '.'))
                   : parseFloat(numStr.replace(/[.,]/g, ''));
      value *= (suffix === 'jt' || suffix === 'juta') ? 1e6 : 1e3;
    } else {
      value = parseInt(numStr.replace(/[.,]/g, ''), 10);
      if (value < 1000) value *= 1000;   // "bensin 20" = 20rb
    }
    const cand = { value: Math.round(value), span: m[0], hasSuffix: Boolean(suffix) };
    if (!best || (cand.hasSuffix && !best.hasSuffix) || (cand.hasSuffix === best.hasSuffix && cand.value > best.value)) best = cand;
  }
  return best;
}

function guessAccount(text, oleh) {
  const accs = appState.accounts || [];
  const wantCash = /\b(cash|tunai|kas)\b/.test(text);
  const wantBank = /\b(rek|rekening|bank|tf|transfer|qris|mbanking|m-banking|debit)\b/.test(text);
  const ownerWord = (text.match(/\b(cash|tunai|rek|rekening|bank)\s+(suami|istri)\b/) || [])[2];
  const owner = ownerWord ? ownerWord[0].toUpperCase() + ownerWord.slice(1) : oleh;
  let best = null, bestScore = 0;
  accs.forEach(a => {
    let sc = 0;
    wordsOf(a.nama).filter(w => GENERIC_ACC_WORDS.indexOf(w) === -1).forEach(w => { if (text.indexOf(w) !== -1) sc += 3; });
    if (wantCash && /tunai/i.test(a.kategori)) sc += 2;
    if (wantBank && /bank|operasional/i.test(a.kategori)) sc += 2;
    if ((wantCash || wantBank) && a.pemilik === owner) sc += 1;
    if (sc > bestScore) { bestScore = sc; best = a; }
  });
  return bestScore >= 2 ? best : null;
}

// "dua puluh lima ribu" -> "25000" (hasil suara kadang berupa kata)
function numWordsToDigits(str) {
  const U = { nol: 0, satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9,
    sepuluh: 10, sebelas: 11, seratus: 100, seribu: 1000, setengah: 0.5 };
  const M = { belas: 'belas', puluh: 10, ratus: 100, ribu: 1000, juta: 1e6 };
  const toks = str.split(/(\s+)/);
  const out = [];
  let total = 0, cur = 0, active = false;
  const flush = () => { if (active) { out.push(String(Math.round(total + cur))); } total = 0; cur = 0; active = false; };
  toks.forEach(tok => {
    const w = tok.trim();
    if (!w) { if (!active) out.push(tok); return; }
    if (w in U) {
      const v = U[w];
      if (v >= 1000) { total += (cur || 1) * v; cur = 0; } else if (v === 100) { cur = (cur || 1) * 100; } else { cur += v; }
      active = true; return;
    }
    if (active && w in M) {
      if (w === 'belas') cur += 10;
      else if (M[w] >= 1000) { total += (cur || 1) * M[w]; cur = 0; }
      else cur = (cur || 1) * M[w];
      return;
    }
    flush(); out.push(' ' + tok + ' ');
  });
  flush();
  return out.join(' ').replace(/\s+/g, ' ');
}

function parseSmart(raw) {
  const text = ' ' + numWordsToDigits(String(raw || '').toLowerCase()) + ' ';
  if (!text.trim()) return null;
  const out = {};
  let rest = text;
  const amt = parseAmount(text);
  if (amt) { out.nominal = amt.value; rest = rest.replace(amt.span.toLowerCase(), ' '); }

  const olehM = text.match(/\boleh\s+(suami|istri)\b/);
  const meNow = getMe();
  out.oleh = meNow ? meNow.peran : (olehM ? (olehM[1] === 'suami' ? 'Suami' : 'Istri') : document.getElementById('txOleh').value);
  rest = rest.replace(/\boleh\s+(suami|istri)\b/, ' ');

  const acc = guessAccount(text, out.oleh);
  if (acc) {
    out.akun = acc.nama;
    rest = rest.replace(/\b(pakai|pake|dari|via|lewat)?\s*(cash|tunai|kas|rek|rekening|bank|tf|transfer|qris|mbanking|m-banking|debit)(\s+(suami|istri))?\b/g, ' ');
    wordsOf(acc.nama).filter(w => GENERIC_ACC_WORDS.indexOf(w) === -1).forEach(w => { rest = rest.replace(new RegExp('\\b' + w + '\\b', 'g'), ' '); });
  }

  const now = new Date();
  if (/\bkemarin\b/.test(text)) out.tanggal = isoLocal(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
  else out.tanggal = isoLocal(now);
  rest = rest.replace(/\b(kemarin|tadi|hari ini|barusan|rp\.?)\b/g, ' ');

  out.deskripsi = rest.replace(/\s+/g, ' ').trim();
  out.pos = guessPos(wordsOf(out.deskripsi));
  return out;
}

function applySmart() {
  const r = parseSmart(document.getElementById('txSmart').value);
  const prev = document.getElementById('smartPreview');
  if (!r) { prev.innerHTML = ''; return; }
  // Rekening tidak disebut: pakai yang biasa dipakai orang ini (untuk pos ini, kalau ada).
  if (!r.akun) {
    const hist = ((serverState && serverState.transactions) || [])
      .filter(t => t.akunSumber && t.dicatatOleh === r.oleh && t.tipe !== 'Pemasukan')
      .sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''));
    const usual = (r.pos && hist.find(t => t.pos === r.pos)) || hist[0];
    if (usual && (appState.accounts || []).some(a => a.nama === usual.akunSumber)) { r.akun = usual.akunSumber; r.akunGuess = true; }
  }
  if (r.pos) { document.getElementById('txPos').value = r.pos; onPosChange(); }
  if (r.nominal) setMoney('txNominal', r.nominal);
  if (getMe()) r.oleh = getMe().peran;
  if (r.oleh) selectOleh(r.oleh);
  if (r.akun) document.getElementById('txAkunSumber').value = r.akun;
  document.getElementById('txTanggal').value = r.tanggal;
  if (r.deskripsi) document.getElementById('txDeskripsi').value = r.deskripsi;
  syncTxTypeVisibility();
  updateJatahHint();
  const chip = (ok, label, miss) => `<span class="${ok ? '' : 'miss'}">${ok ? escapeHtml(label) : miss}</span>`;
  prev.innerHTML =
    chip(r.nominal, rpRaw(r.nominal), 'nominal?') +
    chip(r.pos, r.pos, 'pos?') +
    chip(r.akun, r.akun + (r.akunGuess ? ' (biasanya)' : ''), 'rekening?') +
    chip(true, r.tanggal === isoLocal(new Date()) ? 'hari ini' : fmtTgl(dateFromIso(r.tanggal))) +
    chip(true, r.oleh);
}

let smartTimer = null;
document.getElementById('txSmart').addEventListener('input', () => { clearTimeout(smartTimer); smartTimer = setTimeout(applySmart, 250); });
document.getElementById('txSmart').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { e.preventDefault(); clearTimeout(smartTimer); applySmart(); e.target.blur(); }
});

(function setupMic() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const btn = document.getElementById('btnMic');
  if (!SR) return;
  btn.classList.remove('hidden');
  let rec = null;
  btn.addEventListener('click', () => {
    if (rec) { rec.stop(); return; }
    rec = new SR();
    rec.lang = 'id-ID';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    btn.classList.add('on');
    document.getElementById('smartHelp').textContent = 'Mendengarkan… ucapkan misalnya "bensin dua puluh ribu cash".';
    rec.onresult = (ev) => {
      document.getElementById('txSmart').value = ev.results[0][0].transcript;
      applySmart();
    };
    rec.onerror = (ev) => { showToast(ev.error === 'not-allowed' ? 'Izin mikrofon ditolak.' : 'Suara tidak tertangkap. Coba lagi atau ketik saja.', true); };
    rec.onend = () => {
      btn.classList.remove('on'); rec = null;
      document.getElementById('smartHelp').textContent = 'Isian di bawah terisi otomatis. Periksa sebentar, lalu Simpan.';
    };
    try { rec.start(); } catch (e) { btn.classList.remove('on'); rec = null; }
  });
})();

function prepareTxExtras(isEdit) {
  document.getElementById('smartBox').classList.toggle('hidden', isEdit);
  document.getElementById('talGroup').classList.toggle('hidden', isEdit);
  document.getElementById('txSmart').value = '';
  document.getElementById('smartPreview').innerHTML = '';
  document.getElementById('txTal').checked = false;
  document.getElementById('talFields').classList.add('hidden');
  document.getElementById('txTalUntuk').value = '';
  setMoney('txTalNominal', 0);
  const names = Array.from(new Set(((appState && appState.talangan) || []).map(t => t.untuk))).sort();
  document.getElementById('talNames').innerHTML = names.map(n => `<option value="${escapeHtml(n)}"></option>`).join('');
}
document.getElementById('txTal').addEventListener('change', (e) => {
  document.getElementById('talFields').classList.toggle('hidden', !e.target.checked);
  if (e.target.checked) {
    if (!getMoney('txTalNominal')) setMoney('txTalNominal', getMoney('txNominal'));
    document.getElementById('txTalUntuk').focus();
  }
});

// =====================================================================
// 2. PEMERIKSA DATA
// =====================================================================
const normText = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');

function posMedian(pos, excludeRow) {
  const vals = ((serverState && serverState.transactions) || [])
    .filter(t => t.pos === pos && t.tipe === 'Pengeluaran' && t.rowNum !== excludeRow && t.nominal > 0)
    .map(t => Number(t.nominal)).sort((a, b) => a - b);
  if (vals.length < 5) return 0;
  return vals[Math.floor(vals.length / 2)];
}

function sanityWarnings(p, excludeRow) {
  const w = [];
  if (!p || !p.tanggal) return w;
  const d = dateFromIso(p.tanggal), today = startOfToday();
  const y = d.getFullYear();
  const tgl = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  if (y < today.getFullYear() - 1 || y > today.getFullYear() + 1) w.push(`Tanggal ${tgl} terlihat salah ketik (tahun ${y}).`);
  else if (d - today > DAY_MS) w.push(`Tanggal ${tgl} ada di masa depan.`);
  const dup = ((appState && appState.transactions) || []).find(t =>
    t.rowNum !== excludeRow && t.tanggal === p.tanggal && Number(t.nominal) === Number(p.nominal) &&
    t.pos === p.pos && normText(t.deskripsi) === normText(p.deskripsi));
  if (dup) w.push(`Sudah ada transaksi yang sama persis hari itu ("${dup.deskripsi || dup.pos}" ${rpRaw(dup.nominal)}). Mungkin tercatat dua kali.`);
  const med = p.tipe === 'Pengeluaran' ? posMedian(p.pos, excludeRow) : 0;
  if (med && p.nominal >= 100000 && p.nominal > med * 5) {
    w.push(`Nominal ${rpRaw(p.nominal)} jauh di atas kebiasaan pos "${p.pos}" (biasanya sekitar ${rpRaw(med)}). Cek jumlah nol-nya.`);
  }
  return w;
}

// Satu konfirmasi berisi semua peringatan (data + jatah/anggaran).
function confirmWarnings(p, excludeRow) {
  const warns = sanityWarnings(p, excludeRow);
  const ow = overspendWarning(p, excludeRow);
  if (ow) warns.push(ow.replace(/\s*Tetap simpan\?\s*$/, ''));
  if (p.tipe === 'Pengeluaran' && isTabunganAkun(p.akunSumber) && p.pos !== 'Pakai Dana Darurat')
    warns.push(`Uangnya diambil dari ${p.akunSumber} (rekening tabungan/dana darurat). Kalau salah pilih, ubah rekeningnya. Kalau memang keadaan darurat, pakai "Pakai dana darurat" supaya anggaran bulanan tidak terganggu.`);
  if (!warns.length) return true;
  return confirm('Periksa dulu:\n\n• ' + warns.join('\n\n• ') + '\n\nTetap simpan?');
}

// Rekening tabungan/dana darurat (bukan sinking fund, yang memang untuk dibelanjakan sesuai pos-nya).
function isTabunganAkun(nama) { return !/sinking/i.test(nama || '') && ((appState && appState.accounts) || []).some(a => a.nama === nama && /tabungan/i.test(a.kategori)); }
function dataIssues() {
  const txs = ((serverState && serverState.transactions) || []).filter(t => !t.pending);
  const today = startOfToday();
  const thisYear = today.getFullYear();
  const issues = [];
  const add = (t, tag, detail, bad) => issues.push({ t, tag, detail, bad });
  const seen = {};
  txs.forEach(t => {
    if (!t.tanggal) { add(t, 'Tanggal tidak terbaca', 'Tanggal kosong atau formatnya tidak dikenali.', true); return; }
    const d = dateFromIso(t.tanggal), y = d.getFullYear();
    if (y < 2000 || y > thisYear + 1) add(t, 'Tahun salah', `Tercatat tahun ${y} (periode ${t.periode || '-'}).`, true);
    else if (d - today > DAY_MS) add(t, 'Tanggal di masa depan', `Tanggal ${fmtTgl(d)} ${y} belum terjadi.`, false);
    if (t.tipe === 'Pengeluaran' && !t.pos) add(t, 'Tanpa pos', 'Pengeluaran ini belum punya pos anggaran.', false);
    if (t.tipe === 'Transfer' && (!t.akunTujuan || t.akunTujuan === t.akunSumber)) add(t, 'Transfer tidak lengkap', 'Rekening tujuan kosong atau sama dengan sumber.', false);
    if (t.tipe === 'Pengeluaran' && isTabunganAkun(t.akunSumber) && t.pos !== 'Pakai Dana Darurat')
      add(t, 'Diambil dari rekening tabungan', `Pengeluaran harian dicatat dari ${t.akunSumber}. Salah pilih rekening? Ubah ke rekening/dompet yang benar.`, false);
    const key = [t.tanggal, Number(t.nominal), t.pos, normText(t.deskripsi), t.dicatatOleh].join('|');
    if (seen[key]) add(t, 'Kemungkinan dobel', `Sama persis dengan transaksi lain di tanggal yang sama.`, false);
    seen[key] = true;
    if (t.tipe === 'Pengeluaran' && t.nominal >= 100000) {
      const med = posMedian(t.pos, t.rowNum);
      if (med && t.nominal > med * 5) add(t, 'Nominal tidak biasa', `Biasanya sekitar ${formatRp(med)} di pos ini.`, false);
    }
  });
  return issues;
}

function renderCek() {
  const issues = dataIssues();
  const badge = document.getElementById('cekBadge');
  badge.textContent = issues.length;
  badge.classList.toggle('hidden', !issues.length);
  const box = document.getElementById('cekBox');
  const bad = issues.filter(i => i.bad).length;
  const info = appState && appState.transaksiInfo;
  if (info && info.persenTerpakai >= 80) {
    box.innerHTML = `
      <button type="button" class="promo" style="background:linear-gradient(120deg,#be123c,#e11d48);" onclick="openCek()">
        ${icon('shield-check')}
        <div><div class="promo-title">Sheet catatan ${info.persenTerpakai}% penuh</div>
        <div class="promo-sub num">${info.terpakai.toLocaleString('id-ID')} dari ${info.kapasitas.toLocaleString('id-ID')} baris. Saatnya mengarsipkan catatan lama.</div></div>
        <span class="go">Cek</span>
      </button>`;
    return;
  }
  if (!issues.length) { box.innerHTML = ''; return; }
  box.innerHTML = `
    <button type="button" class="promo" style="background:${bad ? 'linear-gradient(120deg,#be123c,#e11d48)' : 'linear-gradient(120deg,#b45309,#f59e0b)'};" onclick="openCek()">
      ${icon('shield-check')}
      <div><div class="promo-title">${issues.length} data perlu dicek</div>
      <div class="promo-sub">${bad ? bad + ' tanggal salah ketik · ' : ''}ketuk untuk melihat dan memperbaiki</div></div>
      <span class="go">Cek</span>
    </button>`;
}

function openCek() {
  const issues = dataIssues();
  const info = appState && appState.transaksiInfo;
  document.getElementById('cekSum').textContent = (issues.length
    ? `${issues.length} hal perlu dicek. Ketuk untuk membuka dan memperbaikinya.`
    : 'Semua data terlihat rapi.') +
    (info ? ` Kapasitas sheet catatan: ${info.persenTerpakai}% (${info.terpakai.toLocaleString('id-ID')} dari ${info.kapasitas.toLocaleString('id-ID')} baris; ${info.dikirim.toLocaleString('id-ID')} dimuat di aplikasi).` : '');
  document.getElementById('cekList').innerHTML = issues.length ? issues.map(i => `
    <div class="tx-row" data-row="${i.t.rowNum}" role="button" tabindex="0">
      ${catIcon(txStyle(i.t))}
      <div class="tx-main">
        <span class="issue-tag${i.bad ? ' bad' : ''}">${escapeHtml(i.tag)}</span>
        <div class="tx-name">${escapeHtml(i.t.deskripsi || i.t.pos || 'Transaksi')}</div>
        <div class="tx-meta">${escapeHtml(i.detail)}</div>
      </div>
      <div><div class="tx-amt num">${formatRp(i.t.nominal)}</div><div class="tx-who">${escapeHtml(i.t.tanggalDisplay || i.t.tanggal || '-')}</div></div>
    </div>`).join('') : '<div class="empty-state">Tidak ada yang perlu diperbaiki.</div>';
  document.getElementById('cekModal').classList.add('open');
}
document.getElementById('btnCek').addEventListener('click', openCek);
document.getElementById('cekList').addEventListener('click', (e) => {
  const row = e.target.closest('.tx-row[data-row]');
  if (!row) return;
  closeModal('cekModal');
  openTxModal(parseInt(row.dataset.row, 10));
});

// =====================================================================
// 3. TALANGAN & GANTI UANG
// =====================================================================
function buildTalOp(d, meta) {
  const p = d.body.payload;
  let apply;
  if (d.kind === 'tal') {
    apply = st => {
      const list = st.talangan = st.talangan || [];
      const i = list.findIndex(x => x.id === p.id);
      const item = { id: p.id, tanggal: p.tanggal, untuk: p.untuk, keterangan: p.keterangan, nominal: Number(p.nominal),
        status: i !== -1 ? list[i].status : 'Belum', tanggalLunas: i !== -1 ? list[i].tanggalLunas : '', dicatatOleh: p.dicatatOleh, pending: true };
      if (i !== -1) list[i] = item; else list.push(item);
      return st;
    };
  } else if (d.kind === 'talset') {
    apply = st => {
      const x = (st.talangan || []).find(y => y.id === p.id);
      if (x) { x.status = 'Lunas'; x.tanggalLunas = p.tanggal; x.pending = true; }
      return st;
    };
  } else {
    apply = st => { st.talangan = (st.talangan || []).filter(y => y.id !== p.id); return st; };
  }
  return { data: d, action: meta.action, body: Object.assign({}, d.body, { requestId: d.requestId }), apply, okMsg: meta.ok, failMsg: meta.fail, onFail: null };
}

function talGroups() {
  const open = ((appState && appState.talangan) || []).filter(t => t.status !== 'Lunas');
  const groups = {};
  open.forEach(t => { (groups[t.untuk] = groups[t.untuk] || []).push(t); });
  return Object.entries(groups)
    .map(([untuk, items]) => ({ untuk, items: items.sort((a, b) => (a.tanggal || '').localeCompare(b.tanggal || '')), total: items.reduce((a, t) => a + t.nominal, 0) }))
    .sort((a, b) => b.total - a.total);
}

function renderTalCard() {
  const groups = talGroups();
  const total = groups.reduce((a, g) => a + g.total, 0);
  const badge = document.getElementById('talBadge');
  badge.textContent = groups.length;
  badge.classList.toggle('hidden', !groups.length);
  const box = document.getElementById('talBox');
  if (document.getElementById('talModal').classList.contains('open')) renderTalList();
  if (!groups.length) { box.innerHTML = ''; return; }
  box.innerHTML = `
    <div class="insight" style="cursor:pointer;" onclick="openTalangan()">
      <div class="insight-top">
        ${catIcon({ icon: 'handshake', fg: '#7c3aed' })}
        <div>
          <div class="insight-label">Uang yang belum diganti</div>
          <div class="insight-value num">${formatRp(total)}</div>
          <div class="insight-sub">${groups.slice(0, 3).map(g => `${escapeHtml(g.untuk)} <span class="num">${formatRpShort(g.total)}</span>`).join(' · ')}${groups.length > 3 ? ` · +${groups.length - 3} lainnya` : ''}</div>
        </div>
      </div>
    </div>`;
}

function openTalangan() {
  renderTalList();
  document.getElementById('talNewForm').reset();
  document.getElementById('tnTanggal').value = isoLocal(new Date());
  document.getElementById('talModal').classList.add('open');
}

// Isi daftar saja (tidak menyentuh form), supaya bisa disegarkan saat sinkronisasi selesai.
function renderTalList() {
  const groups = talGroups();
  const total = groups.reduce((a, g) => a + g.total, 0);
  const done = ((appState && appState.talangan) || []).filter(t => t.status === 'Lunas')
    .sort((a, b) => (b.tanggalLunas || '').localeCompare(a.tanggalLunas || '')).slice(0, 15);
  document.getElementById('talSum').innerHTML = groups.length
    ? `Belum diganti <strong class="num">${formatRp(total)}</strong> dari ${groups.length} orang. Ketuk <strong>Diganti</strong> saat uangnya sudah kembali.`
    : 'Tidak ada talangan yang belum diganti.';
  const row = t => `
    <div class="tal-row">
      <div class="tx-main">
        <div class="tx-name">${escapeHtml(t.keterangan || 'Talangan')}</div>
        <div class="tx-meta">${t.tanggal ? fmtTgl(dateFromIso(t.tanggal)) : '-'}${t.status === 'Lunas' && t.tanggalLunas ? ' · diganti ' + fmtTgl(dateFromIso(t.tanggalLunas)) : ''}${t.pending ? ' · menyimpan…' : ''}</div>
      </div>
      <div class="tx-amt num">${formatRp(t.nominal)}</div>
      ${t.status !== 'Lunas' ? `<button type="button" class="btn btn-primary" onclick="openSettle('${escapeHtml(t.id)}')"${t.pending ? ' disabled' : ''}>Diganti</button>` : ''}
    </div>`;
  document.getElementById('talList').innerHTML =
    groups.map(g => `
      <div class="tal-person">
        <div class="tal-person-head"><span>${escapeHtml(g.untuk)}</span><span class="num">${formatRp(g.total)}</span></div>
        <div class="list-card">${g.items.map(row).join('')}</div>
      </div>`).join('') +
    (done.length ? `<details class="tal-history"><summary>Riwayat sudah diganti (${done.length})</summary><div class="list-card">${done.map(t => row(Object.assign({}, t, { keterangan: t.untuk + ' · ' + (t.keterangan || '') }))).join('')}</div></details>` : '');
  const names = Array.from(new Set(((appState && appState.talangan) || []).map(t => t.untuk))).sort();
  document.getElementById('talNames').innerHTML = names.map(n => `<option value="${escapeHtml(n)}"></option>`).join('');
}
document.getElementById('btnTalangan').addEventListener('click', openTalangan);

document.getElementById('talNewForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const nominal = getMoney('tnNominal');
  const untuk = document.getElementById('tnUntuk').value.trim();
  if (!untuk || !(nominal > 0)) { showToast('Isi nama dan jumlah talangan.', true); return; }
  queueWrite({ kind: 'tal', body: { payload: {
    id: newRequestId(), tanggal: document.getElementById('tnTanggal').value, untuk,
    keterangan: document.getElementById('tnKet').value.trim(), nominal,
    dicatatOleh: localStorage.getItem(STORAGE_KEYS.LAST_OLEH) || 'Suami', selectedPeriode
  } } });
  document.getElementById('talNewForm').reset();
  document.getElementById('tnTanggal').value = isoLocal(new Date());
  renderTalList();
});

let settleId = '';
function incomePos() {
  const opts = appState.posOptions || [];
  return opts.find(o => o.pos === 'Pemasukan Tambahan') || opts.find(o => o.tipe === 'Pemasukan' && !/gaji/i.test(o.pos)) || { pos: 'Pemasukan Tambahan', kantong: 'Pemasukan Tambahan' };
}
function openSettle(id) {
  const t = ((appState && appState.talangan) || []).find(x => x.id === id);
  if (!t) return;
  settleId = id;
  document.getElementById('tsTitle').textContent = `${t.untuk} sudah mengganti?`;
  document.getElementById('tsInfo').innerHTML = `Talangan <strong>${escapeHtml(t.keterangan || '-')}</strong> sebesar <strong class="num">${formatRp(t.nominal)}</strong>.`;
  setMoney('tsNominal', t.nominal);
  document.getElementById('tsTanggal').value = isoLocal(new Date());
  const me = localStorage.getItem(STORAGE_KEYS.LAST_OLEH) || t.dicatatOleh || 'Suami';
  const accs = appState.accounts || [];
  const def = (accs.find(a => a.pemilik === me && /tunai/i.test(a.kategori)) || accs.find(a => a.pemilik === me) || accs[0] || {}).nama;
  document.getElementById('tsAkun').innerHTML = accountOptions(def);
  document.getElementById('tsCatat').checked = true;
  document.getElementById('talSettleModal').classList.add('open');
}
document.getElementById('talSettleForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const t = ((appState && appState.talangan) || []).find(x => x.id === settleId);
  if (!t) return;
  const tanggal = document.getElementById('tsTanggal').value;
  const nominal = getMoney('tsNominal');
  closeModal('talSettleModal');
  queueWrite({ kind: 'talset', body: { payload: { id: t.id, tanggal, selectedPeriode } } });
  if (document.getElementById('tsCatat').checked && nominal > 0) {
    const ip = incomePos();
    queueWrite({ kind: 'add', tempRow: -(++tempSeq), body: { payload: {
      tanggal, tipe: 'Pemasukan', kantong: ip.kantong || 'Pemasukan Tambahan', pos: ip.pos,
      deskripsi: `Ganti uang ${t.untuk}: ${t.keterangan || 'talangan'}`,
      akunSumber: document.getElementById('tsAkun').value, akunTujuan: '', nominal,
      dicatatOleh: localStorage.getItem(STORAGE_KEYS.LAST_OLEH) || 'Suami', selectedPeriode
    } } });
  }
  renderTalList();
});
document.getElementById('btnTalDelete').addEventListener('click', () => {
  const t = ((appState && appState.talangan) || []).find(x => x.id === settleId);
  if (!t || !confirm(`Hapus catatan talangan "${t.keterangan || t.untuk}"? Transaksinya tidak ikut terhapus.`)) return;
  closeModal('talSettleModal');
  queueWrite({ kind: 'taldel', body: { payload: { id: t.id, selectedPeriode } } });
  renderTalList();
});

// =====================================================================
// AKUN GOOGLE (Suami & Istri)
// =====================================================================
function getSession() { return localStorage.getItem(STORAGE_KEYS.SESSION) || ''; }
function getMe() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.ME) || 'null'); } catch (e) { return null; }
}
function hasAuth() { return Boolean(getSession() || getPin()); }
function clearAuth() {
  sessionStorage.removeItem(STORAGE_KEYS.PIN);
  localStorage.removeItem(STORAGE_KEYS.SESSION);
  localStorage.removeItem(STORAGE_KEYS.ME);
  applyIdentity();
}
function setMe(me) {
  if (!me || !me.peran) return;
  localStorage.setItem(STORAGE_KEYS.ME, JSON.stringify(me));
  localStorage.setItem(STORAGE_KEYS.LAST_OLEH, me.peran);
  applyIdentity();
}

function applyIdentity() {
  const me = getMe();
  const box = document.getElementById('menuMe');
  box.classList.toggle('hidden', !me);
  box.innerHTML = me ? `Masuk sebagai <strong>${escapeHtml(me.peran)}</strong>${escapeHtml(me.email)}` : '';
  document.getElementById('lblLogout').textContent = me ? 'Keluar dari akun' : 'Kunci aplikasi';
  if (me) jatahView = me.peran;
}

function applyOlehLabel(isEdit) {
  const me = getMe();
  const label = document.getElementById('olehLabel');
  document.getElementById('olehSeg').classList.toggle('hidden', Boolean(me));
  label.classList.toggle('hidden', !me);
  if (!me) return;
  const oleh = document.getElementById('txOleh').value;
  label.innerHTML = isEdit
    ? `${escapeHtml(oleh)}<small>Pencatat asli tidak berubah walau diedit</small>`
    : `${escapeHtml(me.peran)}<small>Otomatis dari akun ${escapeHtml(me.email)}</small>`;
}

let gisLoaded = null;
function loadGis() {
  if (gisLoaded) return gisLoaded;
  gisLoaded = new Promise((resolve, reject) => {
    const sc = document.createElement('script');
    sc.src = 'https://accounts.google.com/gsi/client';
    sc.async = true;
    sc.onload = () => resolve();
    sc.onerror = () => { gisLoaded = null; reject(new Error('Tidak bisa memuat tombol Google. Periksa koneksi.')); };
    document.head.appendChild(sc);
  });
  return gisLoaded;
}

async function onGoogleCredential(resp) {
  setLoading(true, 'Memeriksa akun Google...');
  try {
    const res = await callApi('login', { idToken: resp.credential });
    if (!res || !res.ok || !res.session) throw new Error((res && res.message) || 'Gagal masuk.');
    sessionStorage.removeItem(STORAGE_KEYS.PIN);
    localStorage.setItem(STORAGE_KEYS.SESSION, res.session);
    setMe(res.me);
    showToast('Halo, ' + res.me.peran + '!');
  } catch (err) {
    showToast(err.message || String(err), true);
    return;
  } finally {
    setLoading(false);
  }
  loadAppData(null, 'Memuat buku keuangan...');
}

let authCfg = null;
async function setupLoginOptions() {
  const gBox = document.getElementById('googleBox');
  const form = document.getElementById('loginForm');
  if (!getApiUrl()) return;
  try {
    authCfg = await callApi('authConfig', {});
  } catch (e) { authCfg = null; }
  const google = Boolean(authCfg && authCfg.ok && authCfg.google);
  gBox.classList.toggle('hidden', !google);
  form.classList.toggle('hidden', google && !authCfg.pinAllowed);
  document.getElementById('authOr').classList.toggle('hidden', !(google && authCfg.pinAllowed));
  if (!google) return;
  try {
    await loadGis();
    window.google.accounts.id.initialize({ client_id: authCfg.clientId, callback: onGoogleCredential, auto_select: true, cancel_on_tap_outside: true });
    const holder = document.getElementById('gsiButton');
    holder.innerHTML = '';
    window.google.accounts.id.renderButton(holder, { theme: 'filled_blue', size: 'large', shape: 'pill', text: 'signin_with', locale: 'id', width: 280 });
  } catch (err) {
    document.getElementById('googleNote').textContent = err.message || String(err);
  }
}

// Info cadangan R2 terakhir (dari Apps Script) di menu.
function renderBackupNote() {
  const el = document.getElementById('backupNote');
  const c = appState && appState.cadangan;
  if (!c || !c.waktu) { el.innerHTML = 'Cadangan R2: <strong style="display:inline">belum aktif</strong>'; return; }
  const d = new Date(c.waktu);
  const hari = Math.floor((Date.now() - d.getTime()) / DAY_MS);
  const label = d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' }) + ' ' +
    d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  el.innerHTML = `Cadangan R2 terakhir<strong style="color:${hari > 8 ? 'var(--rose)' : 'inherit'}">${label} · ${Math.max(1, Math.round((c.ukuran || 0) / 1024))} KB${hari > 8 ? ' (sudah lama)' : ''}</strong>`;
}

function renderData() {
  if (!appState) return;
  document.getElementById('sheetSub').textContent = 'Siklus buku tgl 26–25';
  document.getElementById('lblSheetActive').textContent = 'Sekarang aktif di Sheet: ' + (appState.activePeriodeSheet || '-');
  renderPeriodeSelector();
  renderDashboard();
  dueChipPos.length = 0;
  jatahChipPos.length = 0;
  renderPayday();
  renderBills();
  renderJatahCard();
  renderTalCard();
  renderCek();
  renderBackupNote();
  renderRecapBanner();
  renderStatus();
  renderRutinBox();
  renderAmplop();
  renderZakatBox();
  renderRapatBanner();
  renderUtangPage();
  renderLaporanPage();
  renderTabunganPage();
  renderDarurat();
  renderTabunganBulan();
  document.getElementById('d1Tools').classList.toggle('hidden', !onCloudflare());
  renderTahunan();
  renderTagRingkas();
  renderZakatPage();
  renderAturPage();
  renderInsights();
  renderQuickAdd();
  renderCompare();
  renderCalendar();
  renderTransactions();
  renderBudgets();
  renderAccounts();
  renderTargets();
  updateTodo();
  // Jangan mengganggu form yang sedang diisi.
  if (!anyModalOpen()) populateFormOptions();
}
// "Perlu tindakan" di Beranda hanya tampil bila ada kotak yang terisi.
function updateTodo() {
  const wrap = document.getElementById('todoWrap');
  if (!wrap) return;
  const any = [...wrap.children].some(c => c.id !== 'todoHead' && c.innerHTML.trim());
  wrap.classList.toggle('empty', !any);
}

function recomputeState() {
  if (!serverState) return;
  let st = cloneState(serverState);
  confirmedOps.forEach(op => { st = op.apply(st) || st; });
  pendingOps.forEach(op => { st = op.apply(st) || st; });
  appState = st;
  renderData();
  updateSyncBadge();
}

function setServerState(res) {
  if (res && res.me) setMe(res.me);
  if (res && res.ok && res.transactions && !res.fromCache) saveDataCache(res);
  serverState = res;
  selectedPeriode = res.selectedPeriode;
  if (res._sentAt) {
    for (let i = confirmedOps.length - 1; i >= 0; i--) {
      if (confirmedOps[i].confirmedAt <= res._sentAt) confirmedOps.splice(i, 1);
    }
  }
  recomputeState();
  if (confirmedOps.length) refreshAfterSync(0);
}

// Muat ulang data lengkap diam-diam setelah antrean kosong (tanpa layar "Memuat").
function refreshAfterSync(delay) {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(async () => {
    if (refreshRunning || !confirmedOps.length || !hasAuth()) return;
    if (syncRunning || pendingOps.length) return; // dipanggil lagi saat antrean selesai
    refreshRunning = true;
    let res = null;
    try { res = await callApi('getAppData', { selectedPeriode: selectedPeriode || null }); } catch (e) {}
    refreshRunning = false;
    if (res && res.ok) setServerState(res);
    else if (confirmedOps.length) refreshAfterSync(15000);
  }, delay || 0);
}

function updateSyncBadge() {
  const n = pendingOps.length;
  document.getElementById('syncBadge').classList.toggle('hidden', n === 0);
  const suffix = n > 1 ? ` ${n} perubahan` : '';
  document.getElementById('syncText').textContent = syncOffline
    ? `Menunggu koneksi…${suffix ? ' (' + n + ' perubahan)' : ''}`
    : (n > 1 ? `Menyinkronkan ${n} perubahan…` : 'Menyinkronkan…');
}

function timingText(res) {
  if (!res || !res._clientMs) return '';
  const sec = ms => (ms / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
  let t = ` · ${sec(res._clientMs)} dtk`;
  if (typeof res.serverMs === 'number') t += ` (server ${sec(res.serverMs)} dtk)`;
  if (res._via && res._via !== 'post') t += ` · via ${res._via.toUpperCase()}`;
  return t;
}

// Antrean disimpan di perangkat (localStorage) supaya perubahan yang belum
// terkirim tidak hilang saat aplikasi ditutup, HP terkunci, atau sinyal putus.
// Setiap perubahan membawa requestId tetap, jadi mengirim ulang tidak membuat
// transaksi tercatat ganda (server mengenali requestId yang sama).
const PENDING_KEY = 'mencatat_uang_pending_v1';
const OP_META = {
  add: { action: 'addTransaction', ok: 'Transaksi tercatat', fail: 'Gagal mencatat' },
  update: { action: 'updateTransaction', ok: 'Transaksi diperbarui', fail: 'Gagal memperbarui' },
  del: { action: 'deleteTransaction', ok: 'Transaksi dihapus', fail: 'Gagal menghapus' },
  tal: { action: 'saveTalangan', ok: 'Talangan dicatat', fail: 'Gagal mencatat talangan' },
  talset: { action: 'settleTalangan', ok: 'Talangan ditandai lunas', fail: 'Gagal menandai lunas' },
  taldel: { action: 'deleteTalangan', ok: 'Talangan dihapus', fail: 'Gagal menghapus talangan' },
  rutin: { action: 'tandaiBerulang', ok: 'Transaksi rutin bulan ini beres', fail: 'Gagal menandai transaksi rutin' }
};
let syncOffline = false;
let retryTimer = null;
let retryDelay = 0;

function buildOp(d) {
  const meta = OP_META[d.kind];
  if (d.kind === 'tal' || d.kind === 'talset' || d.kind === 'taldel') return buildTalOp(d, meta);
  if (d.kind === 'rutin') {
    const p = d.body.payload;
    return { data: d, action: meta.action, body: Object.assign({}, d.body, { requestId: d.requestId }), okMsg: meta.ok, failMsg: meta.fail, onFail: null,
      apply: st => { const x = (st.berulang || []).find(y => y.id === p.id); if (x) x.terakhir = p.bulan; return st; } };
  }
  const p = d.body.payload;
  let apply;
  if (d.kind === 'add') {
    apply = st => {
      (st.transactions = st.transactions || []).push(txFromPayload(p, { rowNum: d.tempRow, fp: '', pending: true, confirmed: Boolean(d.confirmed) }));
      return st;
    };
  } else if (d.kind === 'update') {
    apply = st => {
      const list = st.transactions || [];
      const i = findTxIndex(list, d.ref);
      if (i !== -1) list[i] = txFromPayload(p, { rowNum: list[i].rowNum, fp: list[i].fp, pending: true, confirmed: Boolean(d.confirmed) });
      return st;
    };
  } else {
    apply = st => {
      const list = st.transactions || [];
      // Setelah dikonfirmasi, baris bisa sudah bergeser di data baru: cocokkan sidik jari saja.
      const i = d.confirmed ? (d.ref.fp ? list.findIndex(t => t.fp === d.ref.fp) : -1) : findTxIndex(list, d.ref);
      if (i !== -1) list.splice(i, 1);
      return st;
    };
  }
  return {
    data: d,
    action: meta.action,
    body: Object.assign({}, d.body, { requestId: d.requestId }, d.kind === 'add' || d.kind === 'update' || d.kind === 'del' ? { lean: true } : {}),
    apply,
    okMsg: meta.ok,
    failMsg: meta.fail,
    onFail: d.kind === 'del' ? null : () => { if (!anyModalOpen()) fillTxForm(p); }
  };
}

function savePending() {
  try {
    if (pendingOps.length) localStorage.setItem(PENDING_KEY, JSON.stringify(pendingOps.map(o => o.data)));
    else localStorage.removeItem(PENDING_KEY);
  } catch (e) {}
}

function alreadySaved(p) {
  return ((serverState && serverState.transactions) || []).some(t =>
    t.tanggal === p.tanggal && t.pos === p.pos && t.deskripsi === p.deskripsi &&
    Number(t.nominal) === Number(p.nominal) && t.akunSumber === p.akunSumber && t.dicatatOleh === p.dicatatOleh);
}

// Dipanggil setelah data pertama berhasil dimuat (setelah login).
function restorePending() {
  if (pendingOps.length) return;
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem(PENDING_KEY) || '[]'); } catch (e) {}
  if (!Array.isArray(saved) || saved.length === 0) return;
  // Server mengingat requestId maksimal 6 jam. Untuk transaksi baru yang lebih lama
  // dari itu, cek dulu apakah sebenarnya sudah tersimpan supaya tidak dobel.
  const OLD_MS = 5 * 60 * 60 * 1000;
  saved
    .filter(d => d && OP_META[d.kind] && d.body)
    .filter(d => !(d.kind === 'add' && Date.now() - (d.createdAt || 0) > OLD_MS && alreadySaved(d.body.payload)))
    .forEach(d => {
      if (d.tempRow) tempSeq = Math.max(tempSeq, -d.tempRow);
      pendingOps.push(buildOp(d));
    });
  savePending();
  if (pendingOps.length) {
    recomputeState();
    showToast(`Melanjutkan ${pendingOps.length} perubahan yang belum tersimpan…`);
    runSyncQueue();
  }
}

function waitForSyncIdle() {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const check = () => {
      if (!syncRunning && pendingOps.length === 0) return resolve();
      if (syncOffline || Date.now() - started > 30000) {
        return reject(new Error('Masih ada transaksi yang belum tersinkron. Periksa koneksi, lalu coba lagi.'));
      }
      setTimeout(check, 150);
    };
    check();
  });
}

function queueWrite(d) {
  d.requestId = newRequestId();
  d.createdAt = Date.now();
  pendingOps.push(buildOp(d));
  savePending();
  recomputeState();
  runSyncQueue();
}

function scheduleRetry() {
  clearTimeout(retryTimer);
  retryDelay = Math.min(retryDelay ? retryDelay * 2 : 5000, 60000);
  retryTimer = setTimeout(runSyncQueue, retryDelay);
}

async function runSyncQueue() {
  if (syncRunning || !hasAuth()) return;
  clearTimeout(retryTimer);
  syncRunning = true;
  try {
    while (pendingOps.length) {
      const op = pendingOps[0];
      let res = null, err = null;
      syncOffline = false;
      updateSyncBadge();
      try { res = await callApi(op.action, op.body); } catch (e) { err = e; }

      // Gangguan jaringan: perubahan TIDAK dibatalkan, tetapi dicoba lagi nanti.
      if (!res) {
        syncOffline = true;
        scheduleRetry();
        return;
      }
      retryDelay = 0;

      // PIN/sesi tidak berlaku: antrean tetap tersimpan di perangkat,
      // dan dilanjutkan otomatis setelah login lagi.
      if (res.unauthorized) {
        pendingOps.length = 0;
        confirmedOps.length = 0;
        appState = null;
        serverState = null;
        clearAuth();
        showToast(res.message || 'Sesi berakhir. Silakan masuk lagi untuk melanjutkan sinkronisasi.', true);
        showAuthScreen();
        return;
      }

      pendingOps.shift();
      savePending();

      if (res.ok && res.lean) {
        // Tersimpan di Sheet. Tampilan tetap memakai perubahan ini sampai data lengkap dimuat ulang.
        op.data.confirmed = true;
        op.confirmedAt = Date.now();
        confirmedOps.push(op);
        recomputeState();
        showToast(op.okMsg + timingText(res));
        continue;
      }
      if (res.ok) {
        setServerState(res);
        showToast(op.okMsg + timingText(res));
        continue;
      }

      // Hapus yang sebenarnya sudah berhasil sebelumnya (balasan sempat hilang).
      if (op.data.kind === 'del' && res.stale && res.data && res.data.ok &&
          !(res.data.transactions || []).some(t => t.fp === op.data.ref.fp)) {
        setServerState(res.data);
        showToast(op.okMsg);
        continue;
      }

      if (res.stale && res.data && res.data.ok) setServerState(res.data);
      else recomputeState();
      showToast(op.failMsg + ': ' + (res.message || 'Server menolak perubahan.'), true);
      if (op.onFail && !res.stale) op.onFail();
    }
  } finally {
    syncRunning = false;
    updateSyncBadge();
    if (!pendingOps.length && confirmedOps.length) refreshAfterSync(0);
  }
}

// Lanjutkan sinkronisasi saat sinyal kembali atau aplikasi dibuka lagi dari latar belakang.
window.addEventListener('online', () => { if (pendingOps.length) { retryDelay = 0; runSyncQueue(); } });
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && pendingOps.length && !syncRunning) { retryDelay = 0; runSyncQueue(); }
});

window.addEventListener('beforeunload', (e) => {
  if (pendingOps.length) {
    e.preventDefault();
    e.returnValue = '';
  }
});

function fillTxForm(p) {
  openTxModal();
  const isEdit = Boolean(p.rowNum);
  document.getElementById('txModalTitle').textContent = isEdit ? 'Edit Transaksi' : 'Catat Transaksi Baru';
  document.getElementById('txRowNum').value = isEdit ? p.rowNum : '';
  document.getElementById('txFp').value = isEdit ? (p.fp || '') : '';
  document.getElementById('btnDeleteTx').classList.toggle('hidden', !isEdit);
  document.getElementById('btnShareTx').classList.add('hidden');
  document.getElementById('rutinGroup').classList.toggle('hidden', isEdit);
  document.getElementById('txTanggal').value = p.tanggal;
  setMoney('txNominal', p.nominal);
  document.getElementById('txPos').value = p.pos;
  document.getElementById('txTipe').value = p.tipe;
  document.getElementById('txKantong').value = p.kantong;
  document.getElementById('txAkunSumber').value = p.akunSumber;
  if (p.akunTujuan) document.getElementById('txAkunTujuan').value = p.akunTujuan;
  document.getElementById('txDeskripsi').value = p.deskripsi;
  selectOleh(p.dicatatOleh || 'Suami');
  if (getMe() && !p.rowNum) selectOleh(getMe().peran);
  syncTxTypeVisibility();
  updateJatahHint();
  applyOlehLabel(Boolean(p.rowNum));
}

async function loadAppData(targetPeriode, loadingMsg) {
  // Buka aplikasi: tampilkan data terakhir (terenkripsi PIN di HP ini) seketika, lalu perbarui di belakang.
  if (!appState && !targetPeriode && await showCachedData()) return refreshAfterCache();
  setLoading(true, loadingMsg || 'Memuat data keuangan...');
  try {
    const res = await callApi('getAppData', {
      selectedPeriode: targetPeriode || selectedPeriode || null
    });

    if (!res || !res.ok) {
      if (res && res.unauthorized) {
        clearAuth();
        showAuthScreen();
      }
      throw new Error((res && res.message) || 'Gagal mengambil data dari server.');
    }

    showMainApp();
    setServerState(res);
    restorePending();
  } catch (err) {
    showToast(err.message || String(err), true);
    if (!appState) showAuthScreen();
  } finally {
    setLoading(false);
  }
}

function showAuthScreen() {
  document.getElementById('authScreen').classList.remove('hidden');
  document.getElementById('mainApp').classList.add('hidden');
  document.getElementById('apiUrlInput').value = getApiUrl();
  setupLoginOptions();
}

function showMainApp() {
  document.getElementById('authScreen').classList.add('hidden');
  document.getElementById('mainApp').classList.remove('hidden');
}

function renderAll() {
  if (!appState) return;
  renderData();
  if (anyModalOpen()) populateFormOptions();
}

function renderPeriodeSelector() {
  const sel = document.getElementById('periodeSelect');
  sel.innerHTML = (appState.periodes || []).map(p => {
    const isSelected = p === selectedPeriode ? 'selected' : '';
    const isSheetActive = '';
    return `<option value="${escapeHtml(p)}" ${isSelected}>${escapeHtml(p)}${isSheetActive}</option>`;
  }).join('');
}

function getStatusBadgeClass(status) {
  const s = String(status || '').toLowerCase();
  if (['tercapai', 'lunas', 'tersalurkan', 'aman'].includes(s)) return 'badge-emerald';
  if (['on track', 'sebagian'].includes(s)) return 'badge-blue';
  if (['perhatian'].includes(s)) return 'badge-amber';
  if (['over budget'].includes(s)) return 'badge-rose';
  return 'badge-slate';
}

function getProgressColor(status) {
  const s = String(status || '').toLowerCase();
  if (s === 'over budget') return '#e11d48';
  if (s === 'perhatian') return '#d97706';
  if (['on track', 'sebagian'].includes(s)) return '#2563eb';
  return '#059669';
}

function renderDashboard() {
  const d = appState.dashboard;
  const kpi = d.kpi;

  const tabPct = kpi.targetTabungan > 0
    ? Math.min(100, Math.round((kpi.tabunganPeriode / kpi.targetTabungan) * 100))
    : 0;

  renderHome(d, kpi, tabPct);

  if (!document.getElementById('kantongList')) return;
  document.getElementById('lblPeriodeKantong').textContent = selectedPeriode;
  document.getElementById('kantongList').innerHTML = (d.kantongSummary || []).map(k => {
    const barWidth = Math.min(100, Math.max(0, k.persen));
    const barColor = getProgressColor(k.status);
    const st = kantongStyle(k.kantong);
    return `
      <div class="k-row">
        ${catIcon(st)}
        <div class="k-main">
          <div class="k-top">
            <span class="k-name">${escapeHtml(k.kantong)}</span>
            <span class="k-sisa num ${k.sisa < 0 ? 'text-rose' : ''}">${k.sisa < 0 ? 'Lebih ' + formatRp(-k.sisa) : 'Sisa ' + formatRp(k.sisa)}</span>
          </div>
          <div class="k-track"><div style="width:${barWidth}%; background:${barColor};"></div></div>
          <div class="k-sub">
            <span class="num">${formatRpShort(k.realisasi)} dari ${formatRpShort(k.anggaran)}</span>
            <span class="k-status" style="color:${barColor};">${escapeHtml(k.status)} · ${k.persen}%</span>
          </div>
        </div>
      </div>
    `;
  }).join('');

  const si = d.suamiIstri || { pengeluaran: {}, count: {} };
  const totSuami = si.pengeluaran.Suami || 0;
  const totIstri = si.pengeluaran.Istri || 0;
  const totAll = totSuami + totIstri;
  const pctSuami = totAll > 0 ? Math.round((totSuami / totAll) * 100) : 50;
  const pctIstri = totAll > 0 ? (100 - pctSuami) : 50;

  document.getElementById('suamiIstriBox').innerHTML = `
    <div class="split-bar">
      <div style="width:${pctSuami}%; background:#0f766e;" title="Suami ${pctSuami}%"></div>
      <div style="width:${pctIstri}%; background:#f59e0b;" title="Istri ${pctIstri}%"></div>
    </div>
    <div style="display:flex; justify-content:space-between; gap:12px; font-size:13px;">
      <div>
        <div style="color:var(--text-muted); font-size:13px;"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#0f766e;margin-right:5px;"></span>Suami · ${si.count.Suami || 0} transaksi</div>
        <strong class="num" style="font-size:16px;">${formatRp(totSuami)}</strong>
        <span style="font-size:13px; color:var(--text-muted);">(${pctSuami}%)</span>
      </div>
      <div style="text-align:right;">
        <div style="color:var(--text-muted); font-size:13px;"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#f59e0b;margin-right:5px;"></span>Istri · ${si.count.Istri || 0} transaksi</div>
        <strong class="num" style="font-size:16px;">${formatRp(totIstri)}</strong>
        <span style="font-size:13px; color:var(--text-muted);">(${pctIstri}%)</span>
      </div>
    </div>
  `;

  const trend = d.dailyTrend || [];
  if (trend.length === 0) {
    document.getElementById('dailyChartBox').innerHTML =
      `<p style="font-size:13px; color:var(--text-muted); padding:24px 0;">Belum ada pengeluaran konsumsi pada periode ini.</p>`;
  } else {
    const maxVal = Math.max(...trend.map(t => t.total), 1);
    document.getElementById('dailyChartBox').innerHTML = `
      <div class="daily-chart">
        ${trend.map(t => {
          const h = Math.max(6, Math.round((t.total / maxVal) * 95));
          return `
            <div class="daily-bar-col" title="${t.label}: ${formatRp(t.total)}">
              <div class="daily-bar" style="height:${h}px;"></div>
              <div class="daily-lbl">${escapeHtml(t.label)}</div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }
}

// Transaksi yang masih disimpan (rowNum negatif) tampil paling atas di harinya.
function txOrder(t) { return t.pending && t.rowNum < 0 ? 1e9 - t.rowNum : t.rowNum; }

function renderTransactions() {
  const search = document.getElementById('filterSearch').value.trim().toLowerCase();
  const fTipe = document.getElementById('filterTipe').value;
  const fKantong = document.getElementById('filterKantong').value;
  const fOleh = document.getElementById('filterOleh').value;

  const list = (appState.transactions || [])
    .filter(t => t.periode === selectedPeriode)
    .filter(t => !fTipe || t.tipe === fTipe)
    .filter(t => !fKantong || t.kantong === fKantong)
    .filter(t => !fOleh || t.dicatatOleh === fOleh)
    .filter(t => {
      if (!search) return true;
      const hay = `${t.deskripsi} ${t.pos} ${t.kantong} ${t.akunSumber} ${t.akunTujuan}`.toLowerCase();
      return hay.includes(search);
    })
    .slice()
    .sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || '') || txOrder(b) - txOrder(a));

  document.getElementById('txCountInfo').textContent =
    `Menampilkan ${list.length} transaksi pada periode ${selectedPeriode}`;

  const container = document.getElementById('txList');
  if (list.length === 0) {
    container.innerHTML = `<div class="list-card empty-state">Tidak ada transaksi yang sesuai filter pada periode ini.</div>`;
    return;
  }

  const groups = [];
  list.forEach(t => {
    const last = groups[groups.length - 1];
    if (last && last.tanggal === t.tanggal) last.items.push(t);
    else groups.push({ tanggal: t.tanggal, items: [t] });
  });

  container.innerHTML = groups.map(g => {
    const keluar = g.items.filter(t => t.tipe === 'Pengeluaran').reduce((sum, t) => sum + (t.nominal || 0), 0);
    const rows = g.items.map(t => {
      let amtClass = 'text-rose';
      let prefix = '-';
      if (t.tipe === 'Pemasukan') { amtClass = 'text-emerald'; prefix = '+'; }
      else if (t.tipe === 'Transfer') { amtClass = 'text-primary'; prefix = ''; }

      const akunText = t.tipe === 'Transfer' && t.akunTujuan
        ? `${escapeHtml(t.akunSumber)} → ${escapeHtml(t.akunTujuan)}`
        : escapeHtml(t.akunSumber);
      const meta = [escapeHtml(t.pos || t.kantong), akunText].filter(Boolean).join(' · ');

      return `
        <div class="tx-row${t.pending && !t.confirmed ? ' pending' : ''}" onclick="openTxModal(${t.rowNum})" role="button" tabindex="0">
          ${catIcon(txStyle(t))}
          <div class="tx-main">
            <div class="tx-name">${txNameHtml(t)}</div>
            <div class="tx-meta">${meta}</div>
          </div>
          <div>
            <div class="tx-amt num ${amtClass}">${prefix}${formatRp(t.nominal)}</div>
            <div class="tx-who">${t.pending ? (t.confirmed ? 'tersimpan ✓' : 'menyimpan…') : escapeHtml(t.dicatatOleh)}</div>
          </div>
        </div>`;
    }).join('');
    return `
      <div class="day-group">
        <div class="day-head">
          <span>${escapeHtml(dayLabel(g.tanggal))}</span>
          ${keluar > 0 ? `<span class="num">-${formatRp(keluar)}</span>` : ''}
        </div>
        <div class="list-card">${rows}</div>
      </div>`;
  }).join('');
}

function renderBudgets() {
  renderRencana();
  const posSummary = (appState.dashboard && appState.dashboard.posSummary) || [];
  const items = appState.budgetItems || [];
  const totA = posSummary.reduce((a, b) => a + b.anggaran, 0), totR = posSummary.reduce((a, b) => a + b.realisasi, 0);
  void items;
  document.getElementById('budgetSummary').innerHTML = `
    <div><div class="lbl">Terpakai</div><div class="val num">${formatRpShort(totR)}</div></div>
    <div><div class="lbl">Anggaran</div><div class="val num">${formatRpShort(totA)}</div></div>
    <div><div class="lbl">${totA - totR < 0 ? 'Lebih' : 'Sisa'}</div><div class="val num ${totA - totR < 0 ? 'text-rose' : ''}">${formatRpShort(Math.abs(totA - totR))}</div></div>`;

  const list = document.getElementById('budgetList');
  if (posSummary.length === 0) {
    list.innerHTML = `<div class="list-card empty-state">Belum ada pos anggaran. Ketuk "+ Pos Baru" untuk menambah.</div>`;
    return;
  }

  const order = (appState.kantongList || []).slice();
  posSummary.forEach(b => { if (order.indexOf(b.kantong) === -1) order.push(b.kantong); });
  const lipat = lipatSet();
  const rem = appState.reminders || {};
  if (pmPos && document.getElementById('posModal').classList.contains('open')) setTimeout(() => openPosDetail(pmPos), 0);

  list.innerHTML = order.map(k => {
    const rows = posSummary.filter(b => b.kantong === k);
    if (rows.length === 0) return '';
    const gA = rows.reduce((a, b) => a + b.anggaran, 0);
    const gR = rows.reduce((a, b) => a + b.realisasi, 0);
    const over = rows.filter(b => b.sisa < 0).length;
    const closed = lipat.has(k);
    const body = closed ? '' : rows.map(b => {
      const barWidth = Math.min(100, Math.max(0, b.persen));
      const barColor = getProgressColor(b.status);
      return `
        <div class="b-row slim" onclick='openPosDetail(${JSON.stringify(b.pos).replace(/'/g, "&#39;")})' role="button" tabindex="0">
          <div class="k-top">
            <span class="k-name">${escapeHtml(b.pos)}${rem[b.pos] ? ` <small class="b-due">${icon('calendar')} tgl ${rem[b.pos]}</small>` : ''}</span>
            <span class="k-sisa num ${b.sisa < 0 ? 'text-rose' : ''}">${b.sisa < 0 ? 'Lebih ' + formatRpShort(-b.sisa) : 'Sisa ' + formatRpShort(b.sisa)}</span>
          </div>
          <div class="k-track"><div style="width:${barWidth}%; background:${barColor};"></div></div>
          <div class="k-sub"><span class="num">${formatRpShort(b.realisasi)} dari ${formatRpShort(b.anggaran)}</span><span class="k-status" style="color:${barColor};">${b.persen}%</span></div>
          ${jatahFor(b.pos) ? jatahBlock(b) : ''}
        </div>`;
    }).join('');
    return `
      <div class="day-group${closed ? ' closed' : ''}">
        <button type="button" class="group-head g-toggle" onclick='toggleLipat(${JSON.stringify(k).replace(/'/g, "&#39;")})'>
          ${catIcon(kantongStyle(k))}
          <span class="g-name">${escapeHtml(k)}${over ? ` <small class="g-over">${over} lebih</small>` : ''}</span>
          <span class="g-total num">${formatRpShort(gR)} / ${formatRpShort(gA)}</span>
          ${icon('chevron-down')}
        </button>
        ${closed ? '' : `<div class="list-card">${body}</div>`}
      </div>`;
  }).join('');
}

function renderAccounts() {
  const kpi = appState.dashboard.kpi;
  const accounts = appState.accounts || [];
  document.getElementById('accountSub').innerHTML = `Total <b class="num">${formatRp(kpi.totalSeluruhRekening)}</b> · tabungan ${formatRpShort(kpi.totalAkumulasiTabungan)} · ${accounts.length} rekening`;

  const list = document.getElementById('accountList');
  if (accounts.length === 0) {
    list.innerHTML = `<div class="empty-state">Belum ada rekening. Ketuk "+ Rekening" untuk menambah.</div>`;
    return;
  }

  list.innerHTML = accounts.map(a => `
    <div class="tx-row" onclick="openAccountModal(${a.rowNum})" role="button" tabindex="0">
      ${catIcon(accountStyle(a.kategori))}
      <div class="tx-main">
        <div class="tx-name">${escapeHtml(a.nama)}</div>
        <div class="tx-meta">${[a.kategori, a.pemilik, a.keterangan].filter(Boolean).map(escapeHtml).join(' · ')}</div>
      </div>
      <div>
        <div class="tx-amt num ${a.saldoAkhir < 0 ? 'text-rose' : ''}">${formatRp(a.saldoAkhir)}</div>
        <div class="acc-flow num"><span class="text-emerald">+${formatRpShort(a.mutasiMasuk)}</span> · <span class="text-rose">-${formatRpShort(a.mutasiKeluar)}</span></div>
      </div>
    </div>
  `).join('');
}

function populateFormOptions() {
  const filterKantong = document.getElementById('filterKantong');
  const prevFK = filterKantong.value;
  const kantongList = appState.kantongList || [];
  filterKantong.innerHTML = `<option value="">Kantong</option>` +
    kantongList.map(k => `<option value="${escapeHtml(k)}">${escapeHtml(k)}</option>`).join('');
  filterKantong.value = prevFK;

  document.getElementById('kantongDatalist').innerHTML =
    kantongList.map(k => `<option value="${escapeHtml(k)}">`).join('');
  document.getElementById('budKantong').innerHTML =
    kantongList.map(k => `<option value="${escapeHtml(k)}">${escapeHtml(k)}</option>`).join('');

  const posOptions = appState.posOptions || [];
  document.getElementById('txPos').innerHTML = posOptions.map(o =>
    `<option value="${escapeHtml(o.pos)}" data-kantong="${escapeHtml(o.kantong)}" data-tipe="${escapeHtml(o.tipe)}">${escapeHtml(o.pos)} (${escapeHtml(o.kantong)})</option>`
  ).join('');

  const accHtml = (appState.accounts || []).map(a =>
    `<option value="${escapeHtml(a.nama)}">${escapeHtml(a.nama)} (${escapeHtml(a.pemilik)})</option>`
  ).join('');
  document.getElementById('txAkunSumber').innerHTML = accHtml;
  document.getElementById('txAkunTujuan').innerHTML = accHtml;
}

function selectOleh(val) {
  document.getElementById('txOleh').value = val;
  localStorage.setItem(STORAGE_KEYS.LAST_OLEH, val);
  if (typeof updateJatahHint === 'function') updateJatahHint();
  document.querySelectorAll('.seg-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.oleh === val);
  });
}

function syncTxTypeVisibility() {
  const tipe = document.getElementById('txTipe').value;
  const isTransfer = tipe === 'Transfer';
  document.getElementById('groupAkunTujuan').classList.toggle('hidden', !isTransfer);
  document.getElementById('txAkunTujuan').required = isTransfer;
  document.getElementById('lblAkunSumber').textContent =
    isTransfer ? 'Rekening / Dompet Sumber' : (tipe === 'Pemasukan' ? 'Rekening / Dompet Penerima' : 'Rekening / Dompet Sumber');
  document.querySelectorAll('#tipeSeg [data-tipe]').forEach(b => b.classList.toggle('active', b.dataset.tipe === tipe));
  const tl = document.getElementById('tbLink'); if (tl) tl.classList.toggle('hidden', tipe !== 'Pemasukan' || Boolean(document.getElementById('txRowNum').value));
  renderPosGrid();
  renderTxMoreSum();
}

function openTxModal(rowNum) {
  const form = document.getElementById('txForm');
  form.reset();
  populateFormOptions();

  if (rowNum) {
    const tx = (appState.transactions || []).find(t => t.rowNum === rowNum);
    if (!tx) return;
    if (tx.pending) { showToast(tx.confirmed ? 'Transaksi sudah tersimpan, data sedang diperbarui. Coba lagi sebentar.' : 'Transaksi ini masih disimpan. Tunggu sebentar.', true); return; }
    document.getElementById('txModalTitle').textContent = 'Edit Transaksi';
    document.getElementById('txRowNum').value = tx.rowNum;
    document.getElementById('txFp').value = tx.fp || '';
    document.getElementById('btnDeleteTx').classList.remove('hidden');
    document.getElementById('btnShareTx').classList.remove('hidden');
    document.getElementById('rutinGroup').classList.add('hidden');
    resetSplit(false);
    document.getElementById('btnRiwayatTx').classList.toggle('hidden', !onCloudflare() || tx.rowNum < 0);
    document.getElementById('btnRiwayatTx').onclick = () => openRiwayat(tx.rowNum, tx.deskripsi || tx.pos);
    document.getElementById('btnShareTx').onclick = () => openWa(waText(tx, false));
    document.getElementById('txTanggal').value = tx.tanggal;
    setMoney('txNominal', tx.nominal);
    document.getElementById('txPos').value = tx.pos;
    document.getElementById('txTipe').value = tx.tipe;
    document.getElementById('txKantong').value = tx.kantong;
    document.getElementById('txAkunSumber').value = tx.akunSumber;
    if (tx.akunTujuan) document.getElementById('txAkunTujuan').value = tx.akunTujuan;
    document.getElementById('txDeskripsi').value = tx.deskripsi;
    selectOleh(tx.dicatatOleh || 'Suami');
  } else {
    document.getElementById('txModalTitle').textContent = 'Catat Transaksi Baru';
    document.getElementById('txRowNum').value = '';
    document.getElementById('txFp').value = '';
    document.getElementById('btnDeleteTx').classList.add('hidden');
    document.getElementById('btnShareTx').classList.add('hidden');
    document.getElementById('rutinGroup').classList.remove('hidden');
    document.getElementById('btnRiwayatTx').classList.add('hidden');
    resetSplit(true);
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    document.getElementById('txTanggal').value = `${yyyy}-${mm}-${dd}`;
    selectOleh(localStorage.getItem(STORAGE_KEYS.LAST_OLEH) || 'Suami');
    const fav = frequentPos('Pengeluaran')[0];
    if (fav) document.getElementById('txPos').value = fav;
    onPosChange();
    suggestAkun();
  }

  akunManual = Boolean(rowNum);
  document.getElementById('txMore').open = false;
  syncTxTypeVisibility();
  renderDateChips();
  document.getElementById('txModal').classList.add('open');
  if (typeof updateJatahHint === 'function') updateJatahHint();
  if (typeof prepareTxExtras === 'function') prepareTxExtras(Boolean(rowNum));
  if (getMe() && !rowNum) selectOleh(getMe().peran);
  if (typeof applyOlehLabel === 'function') applyOlehLabel(Boolean(rowNum));
}

function onPosChange() {
  const sel = document.getElementById('txPos');
  const opt = sel.options[sel.selectedIndex];
  if (!opt) return;
  if (opt.dataset.tipe) document.getElementById('txTipe').value = opt.dataset.tipe;
  if (opt.dataset.kantong) document.getElementById('txKantong').value = opt.dataset.kantong;
  syncTxTypeVisibility();
}

function openAccountModal(rowNum) {
  document.getElementById('accountForm').reset();
  if (rowNum) {
    const acc = (appState.accounts || []).find(a => a.rowNum === rowNum);
    if (!acc) return;
    document.getElementById('accountModalTitle').textContent = 'Edit Rekening / Dompet';
    document.getElementById('accRowNum').value = acc.rowNum;
    document.getElementById('accNama').value = acc.nama;
    document.getElementById('accKategori').value = acc.kategori;
    document.getElementById('accPemilik').value = acc.pemilik;
    setMoney('accSaldoAwal', acc.saldoAwal);
    document.getElementById('accKeterangan').value = acc.keterangan;
  } else {
    document.getElementById('accountModalTitle').textContent = 'Tambah Rekening / Dompet';
    document.getElementById('accRowNum').value = '';
  }
  document.getElementById('accountModal').classList.add('open');
}

function openBudgetModal(rowNum) {
  const lock = rencanaKunci();
  if (lock) { showToast(lock, true); if (rencanaBerlaku(rencanaR().kini)) openGeser(); return; }
  document.getElementById('budgetForm').reset();
  populateFormOptions();
  if (rowNum) {
    const bud = (appState.budgetItems || []).find(b => b.rowNum === rowNum);
    if (!bud) return;
    document.getElementById('budgetModalTitle').textContent = 'Edit Pos Anggaran';
    document.getElementById('budRowNum').value = bud.rowNum;
    document.getElementById('budPos').value = bud.pos;
    document.getElementById('budKantong').value = bud.kantong;
    setMoney('budAlokasi26', bud.alokasi26);
    setMoney('budAlokasi1', bud.alokasi1);
  } else {
    document.getElementById('budgetModalTitle').textContent = 'Tambah Pos Anggaran';
    document.getElementById('budRowNum').value = '';
  }
  document.getElementById('budgetModal').classList.add('open');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

function confirmDeleteTx(rowNum) {
  const tx = (appState.transactions || []).find(t => t.rowNum === rowNum);
  if (!tx) return;
  if (tx.pending) { showToast(tx.confirmed ? 'Transaksi sudah tersimpan, data sedang diperbarui. Coba lagi sebentar.' : 'Transaksi ini masih disimpan. Tunggu sebentar.', true); return; }
  const label = `${tx.deskripsi || tx.pos} (${formatRp(tx.nominal)})`;
  if (!confirm(`Hapus transaksi "${label}"?`)) return;

  queueWrite({
    kind: 'del',
    ref: { fp: tx.fp, rowNum: tx.rowNum },
    body: { rowNum: tx.rowNum, fp: tx.fp, selectedPeriode }
  });
}

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const pin = document.getElementById('pinInput').value.trim();
  const url = document.getElementById('apiUrlInput').value.trim();
  if (!pin || !url) return;
  localStorage.setItem(STORAGE_KEYS.API_URL, url);
  sessionStorage.setItem(STORAGE_KEYS.PIN, pin);
  await loadAppData(null, 'Memverifikasi PIN & memuat data...');
});

// Periode yang dipilih manual berlaku selama aplikasi terbuka; saat dibuka lagi kembali ke periode berjalan.
let periodeDipilih = false;
document.getElementById('periodeSelect').addEventListener('change', (e) => {
  selectedPeriode = e.target.value;
  periodeDipilih = true;
  loadAppData(selectedPeriode, 'Memuat periode ' + selectedPeriode + '...');
});

document.getElementById('btnSyncPeriode').addEventListener('click', async () => {
  if (!selectedPeriode) return;
  setLoading(true, 'Mengatur periode aktif di Google Sheet...');
  try {
    await waitForSyncIdle();
    const res = await callApi('setSheetActivePeriode', { periode: selectedPeriode });
    if (!res || !res.ok) throw new Error((res && res.message) || 'Gagal memperbarui periode sheet.');
    setServerState(res);
    showToast(`Periode "${selectedPeriode}" aktif di Google Sheet.` + timingText(res));
  } catch (err) {
    showToast(err.message || String(err), true);
  } finally {
    setLoading(false);
  }
});

document.getElementById('btnRefresh').addEventListener('click', () => {
  loadAppData(selectedPeriode, 'Menyegarkan data...');
});

document.getElementById('btnSettings').addEventListener('click', () => {
  document.getElementById('settingsApiUrl').value = getApiUrl();
  document.getElementById('settingsModal').classList.add('open');
});

document.getElementById('settingsForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const url = document.getElementById('settingsApiUrl').value.trim();
  if (!url) return;
  localStorage.setItem(STORAGE_KEYS.API_URL, url);
  closeModal('settingsModal');
  loadAppData(selectedPeriode, 'Menghubungkan ke URL baru...');
});

document.getElementById('btnLogout').addEventListener('click', () => {
  if (pendingOps.length) {
    showToast('Masih ada transaksi yang disinkronkan. Tunggu sampai selesai, lalu kunci lagi.', true);
    return;
  }
  if (getSession()) { callApi('logout', {}).catch(() => {}); }
  if (window.google && google.accounts && google.accounts.id) google.accounts.id.disableAutoSelect();
  clearAuth();
  appState = null;
  serverState = null;
  confirmedOps.length = 0;
  updateSyncBadge();
  document.getElementById('pinInput').value = '';
  showAuthScreen();
});

document.querySelectorAll('.nav-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    if (tab.dataset.parent) { const par = document.querySelector('.nav-tab[data-tab="' + tab.dataset.parent + '"]'); if (par) par.classList.add('active'); }
    const target = tab.dataset.tab;
    document.querySelectorAll('main > section[id^="tab-"]').forEach(sec => {
      sec.classList.toggle('hidden', sec.id !== 'tab-' + target);
    });
    window.scrollTo({ top: 0 });
  });
});

hydrateIcons();

const menuPanel = document.getElementById('menuPanel');
document.getElementById('btnMenu').addEventListener('click', (e) => {
  e.stopPropagation();
  menuPanel.classList.toggle('hidden');
});
document.addEventListener('click', (e) => {
  if (!menuPanel.contains(e.target)) menuPanel.classList.add('hidden');
});
menuPanel.querySelectorAll('.menu-item').forEach(item => {
  item.addEventListener('click', () => menuPanel.classList.add('hidden'));
});

document.querySelectorAll('.money-input').forEach(el => {
  el.addEventListener('input', () => {
    const n = parseMoney(el.value);
    el.value = el.value.trim() === '' ? '' : (n === 0 && el.value.trim() === '-' ? '-' : formatMoneyInput(n));
  });
  el.addEventListener('focus', () => { if (parseMoney(el.value) === 0) el.value = ''; });
});

document.querySelectorAll('.chip[data-add]').forEach(chip => {
  chip.addEventListener('click', () => {
    const add = parseInt(chip.dataset.add, 10);
    setMoney('txNominal', add === 0 ? 0 : getMoney('txNominal') + add);
  });
});

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}

document.getElementById('btnDeleteTx').addEventListener('click', () => {
  const rowNum = parseInt(document.getElementById('txRowNum').value, 10);
  if (!rowNum) return;
  closeModal('txModal');
  confirmDeleteTx(rowNum);
});

['filterSearch', 'filterTipe', 'filterKantong', 'filterOleh'].forEach(id => {
  document.getElementById(id).addEventListener('input', renderTransactions);
  document.getElementById(id).addEventListener('change', renderTransactions);
});

document.getElementById('txPos').addEventListener('change', onPosChange);
document.getElementById('txTipe').addEventListener('change', syncTxTypeVisibility);

document.getElementById('txForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const rowNum = document.getElementById('txRowNum').value;
  const payload = {
    rowNum: rowNum ? parseInt(rowNum, 10) : undefined,
    fp: rowNum ? document.getElementById('txFp').value : undefined,
    tanggal: document.getElementById('txTanggal').value,
    tipe: document.getElementById('txTipe').value,
    kantong: document.getElementById('txKantong').value.trim(),
    pos: document.getElementById('txPos').value,
    deskripsi: document.getElementById('txDeskripsi').value.trim(),
    akunSumber: document.getElementById('txAkunSumber').value,
    akunTujuan: document.getElementById('txTipe').value === 'Transfer'
      ? document.getElementById('txAkunTujuan').value
      : '',
    nominal: getMoney('txNominal'),
    dicatatOleh: document.getElementById('txOleh').value,
    selectedPeriode
  };

  if (!(payload.nominal > 0)) {
    showToast('Isi nominal transaksi terlebih dahulu.', true);
    document.getElementById('txNominal').focus();
    return;
  }

  const exRow = rowNum ? parseInt(rowNum, 10) : null;
  const parts = !rowNum ? splitParts() : [];
  if (parts.length) {
    const rest = payload.nominal - parts.reduce((a, x) => a + x.nominal, 0);
    if (parts.some(x => !(x.nominal > 0))) { showToast('Isi nominal setiap pecahan.', true); return; }
    if (!(rest > 0)) { showToast('Jumlah pecahan melebihi total struk.', true); return; }
    payload.nominal = rest;
  }
  if (!confirmWarnings(payload, exRow)) return;

  const talOn = !rowNum && document.getElementById('txTal').checked;
  const talUntuk = document.getElementById('txTalUntuk').value.trim();
  const talNominal = getMoney('txTalNominal') || payload.nominal;
  if (talOn && !talUntuk) { showToast('Isi nama orang yang ditalangi.', true); document.getElementById('txTalUntuk').focus(); return; }

  if (document.getElementById('txFav').checked) {
    addFav(payload);
    renderQuickAdd();
  }

  closeModal('txModal');
  if (rowNum) {
    queueWrite({ kind: 'update', ref: { fp: payload.fp, rowNum: payload.rowNum }, body: { payload } });
  } else {
    queueWrite({ kind: 'add', tempRow: -(++tempSeq), body: { payload } });
    parts.forEach(x => {
      const o = (appState.posOptions || []).find(z => z.pos === x.pos) || {};
      queueWrite({ kind: 'add', tempRow: -(++tempSeq), body: { payload: Object.assign({}, payload, { pos: x.pos, kantong: o.kantong || payload.kantong, tipe: o.tipe || payload.tipe, nominal: x.nominal }) } });
    });
    if (parts.length) showToast(`✂️ Struk dipecah jadi ${parts.length + 1} catatan`);
    rememberTags(payload.deskripsi);
    if (document.getElementById('txRutin').checked) saveRutinFrom(payload);
    offerShare(payload);
    if (talOn) {
      queueWrite({ kind: 'tal', body: { payload: {
        id: newRequestId(), tanggal: payload.tanggal, untuk: talUntuk,
        keterangan: payload.deskripsi || payload.pos, nominal: Math.min(talNominal, payload.nominal) || talNominal,
        dicatatOleh: payload.dicatatOleh, selectedPeriode
      } } });
    }
  }
});

document.getElementById('accountForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const rowNum = document.getElementById('accRowNum').value;
  const payload = {
    rowNum: rowNum ? parseInt(rowNum, 10) : undefined,
    nama: document.getElementById('accNama').value.trim(),
    kategori: document.getElementById('accKategori').value,
    pemilik: document.getElementById('accPemilik').value,
    saldoAwal: getMoney('accSaldoAwal'),
    keterangan: document.getElementById('accKeterangan').value.trim(),
    selectedPeriode
  };

  setLoading(true, 'Menyimpan data rekening...');
  try {
    await waitForSyncIdle();
    const res = await callApi('saveAccount', { payload });
    if (!res || !res.ok) throw new Error((res && res.message) || 'Gagal menyimpan rekening.');
    closeModal('accountModal');
    setServerState(res);
    showToast('Data rekening tersimpan!' + timingText(res));
  } catch (err) {
    showToast(err.message || String(err), true);
  } finally {
    setLoading(false);
  }
});

document.getElementById('budgetForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const rowNum = document.getElementById('budRowNum').value;
  const payload = {
    rowNum: rowNum ? parseInt(rowNum, 10) : undefined,
    pos: document.getElementById('budPos').value.trim(),
    kantong: document.getElementById('budKantong').value,
    alokasi26: getMoney('budAlokasi26'),
    alokasi1: getMoney('budAlokasi1'),
    selectedPeriode
  };

  setLoading(true, 'Menyimpan pos anggaran...');
  try {
    await waitForSyncIdle();
    const res = await callApi('saveBudgetItem', { payload });
    if (!res || !res.ok) throw new Error((res && res.message) || 'Gagal menyimpan pos anggaran.');
    closeModal('budgetModal');
    setServerState(res);
    showToast('Pos anggaran tersimpan!');
  } catch (err) {
    showToast(err.message || String(err), true);
  } finally {
    setLoading(false);
  }
});

window.addEventListener('DOMContentLoaded', () => {
  applyIdentity();
  if (hasAuth() && getApiUrl()) {
    loadAppData(null, 'Memuat buku keuangan...');
  } else {
    showAuthScreen();
  }
});


// =====================================================================
// INOVASI: Status bulan ini · Kabari pasangan lewat WA · Kalkulator target
// =====================================================================

// ---------- Status bulan ini (Aman / Mulai mepet / Harus ngerem) ----------
// Membandingkan laju belanja harian (Dapur + Jajan) dengan laju waktu periode,
// ditambah pos yang sudah lewat anggaran. Tabungan & tagihan tetap tidak dihitung
// karena memang dibayar di awal periode.
function monthStatus() {
  const d = appState && appState.dashboard;
  const range = periodeRange(selectedPeriode);
  const today = startOfToday();
  if (!d || !range || today < range.start || today > range.end) return null;
  const totalDays = Math.round((range.end - range.start) / DAY_MS) + 1;
  const day = Math.round((today - range.start) / DAY_MS) + 1;
  const daily = (d.kantongSummary || []).filter(k => DAILY_KANTONG.indexOf(k.kantong) !== -1 && k.anggaran > 0);
  const budget = daily.reduce((a, k) => a + k.anggaran, 0);
  const spent = daily.reduce((a, k) => a + k.realisasi, 0);
  if (!(budget > 0)) return null;
  const usedPct = spent / budget * 100;
  const timePct = day / totalDays * 100;
  const overPos = (d.posSummary || []).filter(b => b.anggaran > 0 && b.realisasi > b.anggaran && b.kantong !== 'Tabungan Awal');
  let level = 'aman';
  if (usedPct >= 100 || usedPct > timePct + 20) level = 'rem';
  else if (usedPct > timePct + 5 || overPos.length) level = 'mepet';
  return { level, usedPct, timePct, day, totalDays, overPos };
}

const STATUS_LOOK = {
  aman: { icon: 'smile', label: 'Lagi aman', sub: 'Belanja harian masih sejalan dengan waktu.' },
  mepet: { icon: 'meh', label: 'Mulai mepet', sub: 'Saatnya pelan-pelan dulu.' },
  rem: { icon: 'frown', label: 'Harus ngerem', sub: 'Belanja harian sudah melewati jatahnya.' }
};

function renderStatus() {
  const box = document.getElementById('statusBox');
  if (!box) return;
  const st = monthStatus();
  if (!st) { box.innerHTML = ''; return; }
  const look = STATUS_LOOK[st.level];
  const over = st.overPos.length
    ? ` · ${st.overPos.length} pos lewat: ${st.overPos.slice(0, 2).map(b => escapeHtml(b.pos)).join(', ')}${st.overPos.length > 2 ? '…' : ''}`
    : '';
  box.innerHTML = `
    <button type="button" class="status-card ${st.level}" onclick="goTab('anggaran')">
      <span class="status-face">${icon(look.icon)}</span>
      <span class="status-text">
        <span class="status-label">${look.label}</span>
        <span class="status-sub">${look.sub} Terpakai <strong class="num">${Math.round(st.usedPct)}%</strong> · hari ke-${st.day} dari ${st.totalDays} (<span class="num">${Math.round(st.timePct)}%</span>)${over}</span>
      </span>
    </button>`;
}

function goTab(name) {
  const el = [...document.querySelectorAll('[data-tab]')].find(e => e.dataset.tab === name);
  if (el) el.click();
}

// ---------- Kabari pasangan lewat WhatsApp ----------
const WA_KEY = 'mencatat_uang_wa_v1';
function waSettings() {
  try { return Object.assign({ nomor: '', tawarkan: true }, JSON.parse(localStorage.getItem(WA_KEY) || '{}')); }
  catch (e) { return { nomor: '', tawarkan: true }; }
}
function waNumber(raw) {
  let n = String(raw || '').replace(/[^0-9]/g, '');
  if (n.startsWith('0')) n = '62' + n.slice(1);
  return n.length >= 9 ? n : '';
}
function waUrl(text) {
  const n = waNumber(waSettings().nomor);
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
}
function openWa(text) {
  window.open(waUrl(text), '_blank', 'noopener');
}

// isNew: transaksi baru yang belum masuk hitungan server, jadi sisa pos dikurangi dulu.
function waText(p, isNew) {
  const nom = formatRp(p.nominal);
  const tgl = p.tanggal ? (() => { const d = dateFromIso(p.tanggal); return ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'][d.getDay()] + ', ' + fmtTgl(d); })() : '';
  const desc = String(p.deskripsi || '').trim();
  let line;
  if (p.tipe === 'Pemasukan') line = `Alhamdulillah, ada pemasukan *${nom}* (${p.pos}) masuk ke ${p.akunSumber}.`;
  else if (p.tipe === 'Transfer') line = `Aku pindahkan *${nom}* dari ${p.akunSumber} ke ${p.akunTujuan || '-'}${desc ? ` (${desc})` : ''}.`;
  else line = `Aku baru catat pengeluaran *${nom}* untuk ${desc || p.pos} (${p.pos}), dari ${p.akunSumber}.`;
  const lines = [line];
  if (p.tipe === 'Pengeluaran') {
    const b = ((appState && appState.dashboard && appState.dashboard.posSummary) || []).find(x => x.pos === p.pos);
    if (b && b.anggaran > 0) {
      const sisa = b.sisa - (isNew ? Number(p.nominal) || 0 : 0);
      lines.push(sisa >= 0 ? `Sisa anggaran pos ini: ${formatRp(sisa)}.` : `Pos ini sudah lebih ${formatRp(-sisa)} dari anggaran.`);
    }
  }
  lines.push(`📅 ${tgl}${p.dicatatOleh ? ' · dicatat ' + p.dicatatOleh : ''}`);
  lines.push('_— Mencatat Uang_');
  return lines.join('\n');
}

let shareTimer = null;
function offerShare(payload) {
  if (!waSettings().tawarkan) return;
  const bar = document.getElementById('shareBar');
  if (!bar) return;
  const text = waText(payload, true);
  bar.querySelector('.share-go').onclick = () => { hideShare(); openWa(text); };
  bar.classList.add('show');
  clearTimeout(shareTimer);
  shareTimer = setTimeout(hideShare, 7000);
}
function hideShare() {
  clearTimeout(shareTimer);
  const bar = document.getElementById('shareBar');
  if (bar) bar.classList.remove('show');
}

function openWaSettings() {
  const s = waSettings();
  document.getElementById('waNomor').value = s.nomor;
  document.getElementById('waTawarkan').checked = s.tawarkan;
  document.getElementById('menuPanel').classList.add('hidden');
  document.getElementById('waModal').classList.add('open');
}
document.getElementById('btnWa').addEventListener('click', openWaSettings);
document.getElementById('waForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const raw = document.getElementById('waNomor').value.trim();
  if (raw && !waNumber(raw)) { showToast('Nomor WA belum benar. Contoh: 0812xxxxxxx', true); return; }
  localStorage.setItem(WA_KEY, JSON.stringify({ nomor: raw, tawarkan: document.getElementById('waTawarkan').checked }));
  closeModal('waModal');
  showToast('Pengaturan WA tersimpan');
});

// ---------- Kalkulator target ----------
const CALC_TYPES = {
  darurat: { nama: 'Dana Darurat', note: 'Keluarga dengan satu penghasilan atau punya anak umumnya disarankan 6–12 bulan pengeluaran.' },
  sekolah: { nama: 'Dana Pendidikan Anak', note: 'Biaya pendidikan biasanya naik lebih cepat dari harga lain. Isi kenaikan sesuai perkiraan Anda.' },
  haji: { nama: 'Haji / Umroh', note: 'Isi biaya per orang saat ini dari travel atau info resmi yang Anda pakai.' },
  bebas: { nama: '', note: 'Untuk tujuan lain: rumah, kendaraan, mudik, gadget, dan sebagainya.' }
};
let calcType = 'darurat';

// Rata-rata pengeluaran per periode dari 3 periode terakhir yang sudah selesai.
function avgMonthlySpend() {
  const txs = (serverState && serverState.transactions) || [];
  const cur = periodeBuku(new Date().toISOString().slice(0, 10));
  let total = 0, n = 0;
  for (let i = 1; i <= 3; i++) {
    const per = shiftPeriode(cur, -i);
    const sum = txs.filter(t => t.periode === per && t.tipe === 'Pengeluaran').reduce((a, t) => a + Number(t.nominal || 0), 0);
    if (sum > 0) { total += sum; n++; }
  }
  return n ? Math.round(total / n / 1000) * 1000 : 0;
}

function calcField(id, label, value, opts) {
  opts = opts || {};
  if (opts.money) {
    return `<div class="form-group${opts.full ? ' full' : ''}"><label for="${id}">${label}</label>
      <div class="amount-wrap"><span>Rp</span><input type="text" id="${id}" class="num money-input" inputmode="numeric" autocomplete="off" placeholder="${opts.placeholder || '0'}" value="${value ? formatMoneyInput(value) : ''}" /></div></div>`;
  }
  return `<div class="form-group${opts.full ? ' full' : ''}"><label for="${id}">${label}</label>
    <input type="${opts.type || 'number'}" id="${id}" class="input num" inputmode="${opts.type === 'text' ? 'text' : 'decimal'}" value="${value === undefined ? '' : value}" ${opts.min !== undefined ? `min="${opts.min}"` : ''} ${opts.step ? `step="${opts.step}"` : ''} placeholder="${opts.placeholder || ''}" /></div>`;
}

function renderCalcFields() {
  document.querySelectorAll('[data-calc]').forEach(b => b.classList.toggle('active', b.dataset.calc === calcType));
  let html = calcField('clNama', 'Nama target', CALC_TYPES[calcType].nama, { type: 'text', full: true, placeholder: 'Contoh: Dana Mudik 2027' });
  if (calcType === 'darurat') {
    html += calcField('clBiaya', 'Pengeluaran per bulan', avgMonthlySpend(), { money: true, full: true }) +
      calcField('clKali', 'Cukup untuk berapa bulan', 6, { min: 1 }) +
      calcField('clBulan', 'Ingin terkumpul dalam (bulan)', 24, { min: 1 });
  } else if (calcType === 'sekolah') {
    html += calcField('clBiaya', 'Biaya saat ini (uang pangkal + biaya tahun pertama)', 0, { money: true, full: true, placeholder: 'contoh 15.000.000' }) +
      calcField('clTahun', 'Dibutuhkan berapa tahun lagi', 5, { min: 0, step: '0.5' }) +
      calcField('clNaik', 'Kenaikan biaya per tahun (%)', 10, { min: 0, step: '0.5' });
  } else if (calcType === 'haji') {
    html += calcField('clBiaya', 'Biaya per orang saat ini', 0, { money: true, full: true, placeholder: 'contoh 35.000.000' }) +
      calcField('clOrang', 'Jumlah orang', 2, { min: 1 }) +
      calcField('clTahun', 'Berangkat berapa tahun lagi', 3, { min: 0, step: '0.5' }) +
      calcField('clNaik', 'Kenaikan biaya per tahun (%)', 5, { min: 0, step: '0.5' });
  } else {
    html += calcField('clBiaya', 'Jumlah yang dibutuhkan (harga sekarang)', 0, { money: true, full: true }) +
      calcField('clBulan', 'Dibutuhkan berapa bulan lagi', 12, { min: 1 }) +
      calcField('clNaik', 'Kenaikan harga per tahun (%)', 0, { min: 0, step: '0.5' });
  }
  html += calcField('clPunya', 'Sudah terkumpul', 0, { money: true, full: true });
  document.getElementById('calcFields').innerHTML = html;
  document.getElementById('calcNote').textContent = CALC_TYPES[calcType].note;
  document.querySelectorAll('#calcFields .money-input').forEach(el => {
    el.addEventListener('input', () => { el.value = el.value.trim() === '' ? '' : formatMoneyInput(parseMoney(el.value)); });
  });
  document.querySelectorAll('#calcFields input').forEach(el => el.addEventListener('input', updateCalc));
  updateCalc();
}

function calcNum(id) {
  const el = document.getElementById(id);
  if (!el) return 0;
  return el.classList.contains('money-input') ? parseMoney(el.value) : (parseFloat(String(el.value).replace(',', '.')) || 0);
}

// Hasil: dana yang dibutuhkan nanti (dengan kenaikan harga), kekurangan, dan setoran per bulan.
function calcResult() {
  const biaya = calcNum('clBiaya');
  const punya = calcNum('clPunya');
  const naik = calcNum('clNaik') / 100;
  let months, sekarang;
  if (calcType === 'darurat') { sekarang = biaya * Math.max(1, calcNum('clKali')); months = Math.max(1, Math.round(calcNum('clBulan'))); }
  else if (calcType === 'sekolah') { sekarang = biaya; months = Math.max(1, Math.round(calcNum('clTahun') * 12)); }
  else if (calcType === 'haji') { sekarang = biaya * Math.max(1, Math.round(calcNum('clOrang'))); months = Math.max(1, Math.round(calcNum('clTahun') * 12)); }
  else { sekarang = biaya; months = Math.max(1, Math.round(calcNum('clBulan'))); }
  if (!(sekarang > 0)) return null;
  const nanti = calcType === 'darurat' ? sekarang : sekarang * Math.pow(1 + naik, months / 12);
  const target = Math.ceil(nanti / 50000) * 50000;
  const kurang = Math.max(0, target - punya);
  const perBulan = Math.ceil(kurang / months / 1000) * 1000;
  const now = new Date();
  const ym = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  const butuh = ym(new Date(now.getFullYear(), now.getMonth() + months, 1));
  // Tenggat target = bulan setoran terakhir, supaya hitungan "perlu per bulan" di kartu target sama.
  const tenggat = ym(new Date(now.getFullYear(), now.getMonth() + months - 1, 1));
  return { sekarang, target, kurang, perBulan, months, tenggat, butuh };
}

function updateCalc() {
  const r = calcResult();
  const box = document.getElementById('calcResult');
  document.getElementById('btnCalcUse').disabled = !r;
  if (!r) { box.innerHTML = '<div class="calc-empty">Isi biaya untuk melihat hasil.</div>'; return; }
  const naikNote = r.target > r.sekarang + 50000 ? `<div class="calc-row"><span>Harga sekarang</span><strong class="num">${formatRp(r.sekarang)}</strong></div>` : '';
  box.innerHTML = `
    ${naikNote}
    <div class="calc-row"><span>Dana yang dibutuhkan ${ymLabel(r.butuh)}</span><strong class="num">${formatRp(r.target)}</strong></div>
    <div class="calc-row"><span>Masih kurang</span><strong class="num">${formatRp(r.kurang)}</strong></div>
    <div class="calc-big"><span>Sisihkan per bulan</span><strong class="num">${formatRp(r.perBulan)}</strong><small>selama ${r.months} bulan</small></div>`;
}

function openCalc() {
  calcType = 'darurat';
  renderCalcFields();
  document.getElementById('calcModal').classList.add('open');
}
document.querySelectorAll('[data-calc]').forEach(b => b.addEventListener('click', () => { calcType = b.dataset.calc; renderCalcFields(); }));
document.getElementById('btnCalcUse').addEventListener('click', () => {
  const r = calcResult();
  if (!r) return;
  const nama = document.getElementById('clNama').value.trim() || CALC_TYPES[calcType].nama || 'Target Baru';
  closeModal('calcModal');
  if (!document.getElementById('targetModal').classList.contains('open')) openTargetModal();
  document.getElementById('tgNama').value = nama;
  setMoney('tgNominal', r.target);
  document.getElementById('tgTenggat').value = r.tenggat;
  showToast(`Sisihkan ${formatRp(r.perBulan)}/bulan. Pilih rekeningnya, lalu Simpan.`);
});


// =====================================================================
// ZAKAT MAAL (Suami & Istri dihitung terpisah)
// Nishab 85 gram emas, kadar 2,5%, haul 1 tahun hijriah (354 hari).
// Harta: saldo rekening milik masing-masing + bagian rekening Bersama +
// talangan yang belum diganti (piutang) + emas + harta lain − utang jatuh tempo.
// =====================================================================
const ZAKAT_NISHAB_GRAM = 85;
const ZAKAT_RATE = 0.025;
const HAUL_DAYS = 354;
const ZAKAT_PERAN = ['Suami', 'Istri'];
let zakatDraft = null;
let zakatPeran = 'Istri';

function zakatDefaults() {
  const o = () => ({ emasGram: 0, hartaLain: 0, utang: 0, haulMulai: '', dibayar: '' });
  return { hargaEmas: 0, bagiBersama: 50, piutang: true, orang: { Suami: o(), Istri: o() } };
}
function zakatSettings() {
  const base = zakatDefaults();
  const z = appState && appState.zakat;
  if (!z) return base;
  const out = Object.assign(base, JSON.parse(JSON.stringify(z)));
  ZAKAT_PERAN.forEach(p => { out.orang[p] = Object.assign(zakatDefaults().orang[p], (z.orang || {})[p] || {}); });
  return out;
}
function isoOf(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function addDaysIso(iso, n) { const d = dateFromIso(iso); d.setDate(d.getDate() + n); return isoOf(d); }

function zakatFor(peran, z) {
  const accs = (appState && appState.accounts) || [];
  const own = accs.filter(a => a.pemilik === peran);
  const shared = accs.filter(a => /bersama/i.test(a.pemilik || ''));
  const share = (peran === 'Suami' ? z.bagiBersama : 100 - z.bagiBersama) / 100;
  const kas = own.reduce((t, a) => t + Math.max(0, a.saldoAkhir || 0), 0);
  const bersama = Math.round(shared.reduce((t, a) => t + Math.max(0, a.saldoAkhir || 0), 0) * share);
  const piutang = z.piutang ? ((appState && appState.talangan) || [])
    .filter(t => t.status !== 'Lunas' && t.dicatatOleh === peran).reduce((t, x) => t + (x.nominal || 0), 0) : 0;
  const o = z.orang[peran];
  const emas = Math.round((o.emasGram || 0) * (z.hargaEmas || 0));
  const bersih = kas + bersama + piutang + emas + (o.hartaLain || 0) - (o.utang || 0);
  const nishab = ZAKAT_NISHAB_GRAM * (z.hargaEmas || 0);
  const capai = nishab > 0 && bersih >= nishab;
  const today = isoOf(startOfToday());
  const jatuh = o.haulMulai ? addDaysIso(o.haulMulai, HAUL_DAYS) : '';
  const sisaHari = jatuh ? Math.round((dateFromIso(jatuh) - startOfToday()) / DAY_MS) : null;
  const sudahBayar = Boolean(o.dibayar && jatuh && o.dibayar >= jatuh);
  return {
    peran, own, shared, share, kas, bersama, piutang, emas, bersih, nishab, capai,
    zakat: capai ? Math.round(bersih * ZAKAT_RATE) : 0,
    haulMulai: o.haulMulai, jatuh, sisaHari, wajib: capai && jatuh && today >= jatuh && !sudahBayar
  };
}

// Pengingat di Beranda: 30 hari menjelang haul, atau sudah jatuh tempo.
function renderZakatBox() {
  const box = document.getElementById('zakatBox');
  if (!box) return;
  const z = zakatSettings();
  if (!(z.hargaEmas > 0)) { box.innerHTML = ''; return; }
  const items = ZAKAT_PERAN.map(p => zakatFor(p, z)).filter(r => r.capai && r.jatuh && r.sisaHari !== null && r.sisaHari <= 30);
  if (!items.length) { box.innerHTML = ''; return; }
  const r = items[0];
  const kapan = r.sisaHari <= 0 ? 'sudah jatuh tempo' : `jatuh tempo ${fmtTgl(dateFromIso(r.jatuh))} (${r.sisaHari} hari lagi)`;
  box.innerHTML = `
    <button type="button" class="promo zakat-promo" onclick="openZakat('${r.peran}')">
      ${icon('moon')}
      <div>
        <div class="promo-title">Zakat maal ${r.peran} ${kapan}</div>
        <div class="promo-sub num">Perkiraan ${formatRp(r.zakat)}${items.length > 1 ? ` · juga ${items[1].peran}` : ''}</div>
      </div>
      <span class="go">Lihat</span>
    </button>`;
}

function openZakat(peran) {
  zakatDraft = zakatSettings();
  if (peran) zakatPeran = peran;
  else if (getMe() && getMe().peran) zakatPeran = getMe().peran;
  document.getElementById('menuPanel').classList.add('hidden');
  setMoney('zkHarga', zakatDraft.hargaEmas);
  document.getElementById('zkBagi').value = zakatDraft.bagiBersama;
  document.getElementById('zkPiutang').checked = zakatDraft.piutang;
  renderZakatPerson();
  document.getElementById('zakatModal').classList.add('open');
}

function zkReadCommon() {
  zakatDraft.hargaEmas = getMoney('zkHarga');
  zakatDraft.bagiBersama = Math.max(0, Math.min(100, parseInt(document.getElementById('zkBagi').value, 10) || 0));
  zakatDraft.piutang = document.getElementById('zkPiutang').checked;
}
function zkReadPerson() {
  const o = zakatDraft.orang[zakatPeran];
  if (!document.getElementById('zkEmas')) return;
  o.emasGram = parseFloat(String(document.getElementById('zkEmas').value).replace(',', '.')) || 0;
  o.hartaLain = getMoney('zkLain');
  o.utang = getMoney('zkUtang');
  o.haulMulai = document.getElementById('zkHaul').value || '';
}

function renderZakatPerson() {
  document.querySelectorAll('[data-zk]').forEach(b => b.classList.toggle('active', b.dataset.zk === zakatPeran));
  const o = zakatDraft.orang[zakatPeran];
  document.getElementById('zkPerson').innerHTML = `
    <div class="form-grid">
      <div class="form-group"><label for="zkEmas">Emas (gram)</label>
        <input type="number" id="zkEmas" class="input num" inputmode="decimal" min="0" step="0.01" value="${o.emasGram || ''}" placeholder="0" /></div>
      <div class="form-group"><label for="zkHaul">Awal haul</label>
        <input type="date" id="zkHaul" class="input" value="${o.haulMulai || ''}" /></div>
      <div class="form-group full"><label for="zkLain">Harta lain (investasi, piutang lain, uang di luar aplikasi)</label>
        <div class="amount-wrap"><span>Rp</span><input type="text" id="zkLain" class="num money-input" inputmode="numeric" autocomplete="off" placeholder="0" value="${o.hartaLain ? formatMoneyInput(o.hartaLain) : ''}" /></div></div>
      <div class="form-group full"><label for="zkUtang">Utang yang jatuh tempo (dikurangkan)</label>
        <div class="amount-wrap"><span>Rp</span><input type="text" id="zkUtang" class="num money-input" inputmode="numeric" autocomplete="off" placeholder="0" value="${o.utang ? formatMoneyInput(o.utang) : ''}" /></div></div>
    </div>
    <div id="zkSum" class="calc-result"></div>`;
  document.querySelectorAll('#zkPerson .money-input').forEach(el => {
    el.addEventListener('input', () => { el.value = el.value.trim() === '' ? '' : formatMoneyInput(parseMoney(el.value)); });
  });
  document.querySelectorAll('#zkPerson input').forEach(el => el.addEventListener('input', updateZakatSum));
  document.getElementById('zkHaul').addEventListener('change', updateZakatSum);
  updateZakatSum();
}

function updateZakatSum() {
  zkReadCommon();
  zkReadPerson();
  const r = zakatFor(zakatPeran, zakatDraft);
  const row = (label, val, cls) => `<div class="calc-row${cls ? ' ' + cls : ''}"><span>${label}</span><strong class="num">${val}</strong></div>`;
  let html =
    row(`Rekening milik ${r.peran} (${r.own.length})`, formatRp(r.kas)) +
    (r.shared.length ? row(`Bagian rekening Bersama (${Math.round(r.share * 100)}%)`, formatRp(r.bersama)) : '') +
    (zakatDraft.piutang ? row('Talangan belum diganti', formatRp(r.piutang)) : '') +
    (r.emas ? row('Emas', formatRp(r.emas)) : '') +
    (zakatDraft.orang[zakatPeran].hartaLain ? row('Harta lain', formatRp(zakatDraft.orang[zakatPeran].hartaLain)) : '') +
    (zakatDraft.orang[zakatPeran].utang ? row('Utang jatuh tempo', '−' + formatRp(zakatDraft.orang[zakatPeran].utang)) : '') +
    `<div class="calc-big"><span>Harta bersih ${r.peran}</span><strong class="num">${formatRp(r.bersih)}</strong></div>`;
  let st = '', action = '';
  if (!(zakatDraft.hargaEmas > 0)) {
    st = 'Isi harga emas per gram dulu untuk menghitung nishab.';
  } else if (!r.capai) {
    st = `<strong>Belum mencapai nishab</strong> (${formatRp(r.nishab)}). Kurang ${formatRp(r.nishab - r.bersih)}. Belum wajib zakat maal.`;
    if (r.haulMulai) st += '<br>Awal haul sudah diisi, tetapi harta sedang di bawah nishab. Ulama berbeda pendapat apakah haul terputus; ikuti pendapat yang Anda pegang (kosongkan tanggal bila dihitung ulang).';
  } else if (!r.haulMulai) {
    st = `<strong>Sudah mencapai nishab</strong> (${formatRp(r.nishab)}). Isi <em>Awal haul</em>: tanggal harta pertama kali mencapai nishab.`;
    action = `<button type="button" class="btn btn-secondary btn-sm" onclick="zkHaulToday()">Mulai haul hari ini</button>`;
  } else if (r.wajib) {
    st = `<strong>Sudah haul</strong> sejak ${fmtTglLong(r.jatuh)}. Zakat maal ${r.peran}: <strong class="num">${formatRp(r.zakat)}</strong> (2,5% dari harta bersih).`;
    action = `<button type="button" class="btn btn-primary btn-sm" onclick="zkPaid()">Tandai sudah dibayar &amp; catat</button>`;
  } else {
    const paid = zakatDraft.orang[zakatPeran].dibayar;
    st = `<strong>Sudah mencapai nishab.</strong> Haul jatuh tempo <strong>${fmtTglLong(r.jatuh)}</strong> (${r.sisaHari} hari lagi). Perkiraan zakat saat itu: <strong class="num">${formatRp(r.zakat)}</strong>.` +
      (paid ? `<br>Pembayaran terakhir dicatat ${fmtTglLong(paid)}.` : '');
  }
  html += `<div class="zk-status ${r.wajib ? 'due' : (r.capai ? 'ok' : '')}">${st}${action ? `<div class="zk-act">${action}</div>` : ''}</div>`;
  document.getElementById('zkSum').innerHTML = html;
  document.getElementById('zkNishab').textContent = zakatDraft.hargaEmas > 0
    ? `Nishab = 85 gram × ${formatRp(zakatDraft.hargaEmas)} = ${formatRp(ZAKAT_NISHAB_GRAM * zakatDraft.hargaEmas)}`
    : 'Nishab = 85 gram emas';
}

function fmtTglLong(iso) { const d = dateFromIso(iso); return d.getDate() + ' ' + MONTHS_ID[d.getMonth()] + ' ' + d.getFullYear(); }

function zkHaulToday() {
  document.getElementById('zkHaul').value = isoOf(startOfToday());
  updateZakatSum();
}

// Setelah dibayar: haul berikutnya dimulai dari tanggal jatuh tempo, lalu buka form catat.
async function zkPaid() {
  zkReadCommon(); zkReadPerson();
  const r = zakatFor(zakatPeran, zakatDraft);
  const o = zakatDraft.orang[zakatPeran];
  o.dibayar = isoOf(startOfToday());
  o.haulMulai = r.jatuh;
  const ok = await simpleWrite('saveZakat', zakatDraft, 'Menyimpan zakat...', 'Zakat ditandai sudah dibayar', 'zakatModal');
  if (!ok) return;
  openTxModal();
  const pos = ((appState.budgetItems || []).find(b => /zakat|sosial|sedekah/i.test(b.pos)) || {}).pos;
  if (pos) { document.getElementById('txPos').value = pos; document.getElementById('txPos').dispatchEvent(new Event('change')); }
  setMoney('txNominal', r.zakat);
  document.getElementById('txDeskripsi').value = 'Zakat maal ' + r.peran;
  selectOleh(r.peran);
}

document.getElementById('btnZakat').addEventListener('click', () => openZakat());
document.querySelectorAll('[data-zk]').forEach(b => b.addEventListener('click', () => {
  zkReadPerson();
  zakatPeran = b.dataset.zk;
  renderZakatPerson();
}));
['zkHarga', 'zkBagi'].forEach(id => document.getElementById(id).addEventListener('input', updateZakatSum));
document.getElementById('zkPiutang').addEventListener('change', updateZakatSum);
document.getElementById('zakatForm').addEventListener('submit', (e) => {
  e.preventDefault();
  zkReadCommon(); zkReadPerson();
  simpleWrite('saveZakat', zakatDraft, 'Menyimpan zakat...', 'Pengaturan zakat tersimpan', 'zakatModal');
});


// =====================================================================
// RAPAT BULANAN BERDUA
// Layar geser: pembuka (+ janji bulan lalu), mood, tebak sisa, angka bulan ini,
// anggaran, kompak berdua (+ apresiasi), rencana bulan depan, selesai.
// =====================================================================
const RAPAT_MOODS = [
  { k: 'lega', e: '😄', t: 'Lega' }, { k: 'cukup', e: '🙂', t: 'Cukup' },
  { k: 'biasa', e: '😐', t: 'Biasa' }, { k: 'cemas', e: '😟', t: 'Cemas' }
];
let rapatPer = '';
let rapatDraft = null;
let rapatInfo = null;

function rapatRecords() { return (appState && appState.rapat) || {}; }

// Periode yang pantas dirapatkan hari ini: 10 hari pertama periode → periode lalu;
// 3 hari terakhir periode → periode ini.
function rapatDuePeriode() {
  const today = startOfToday();
  const cur = periodeBuku(isoOf(today));
  const range = periodeRange(cur);
  if (!range) return null;
  const day = Math.round((today - range.start) / DAY_MS) + 1;
  const left = Math.round((range.end - today) / DAY_MS);
  if (day <= 10) return shiftPeriode(cur, -1);
  if (left <= 2) return cur;
  return null;
}

function renderRapatBanner() {
  const box = document.getElementById('rapatBanner');
  if (!box) return;
  const per = rapatDuePeriode();
  const txs = (serverState && serverState.transactions) || [];
  if (!per || rapatRecords()[per] || !txs.some(t => t.periode === per)) { box.innerHTML = ''; return; }
  box.innerHTML = `
    <button type="button" class="promo rapat-promo" onclick="openRapat('${per}')">
      ${icon('users')}
      <div>
        <div class="promo-title">Waktunya rapat bulanan berdua</div>
        <div class="promo-sub">Keuangan ${escapeHtml(per)} · 5 menit, sambil ngeteh</div>
      </div>
      <span class="go">Mulai</span>
    </button>`;
}

function rapatCompute(per) {
  const txs = (serverState && serverState.transactions) || [];
  const isSpend = t => t.tipe === 'Pengeluaran' && t.kantong !== 'Tabungan Awal';
  const sum = a => a.reduce((x, t) => x + (Number(t.nominal) || 0), 0);
  const prevPer = shiftPeriode(per, -1);
  const f = list => ({
    masuk: sum(list.filter(t => t.tipe === 'Pemasukan')),
    keluar: sum(list.filter(isSpend)),
    tabung: sum(list.filter(t => t.kantong === 'Tabungan Awal')),
    n: list.length
  });
  const cur = txs.filter(t => t.periode === per);
  const d = (appState && appState.dashboard) || {};
  const pos = (d.posSummary || []).filter(b => b.kantong !== 'Tabungan Awal' && b.anggaran > 0);
  const over = pos.filter(b => b.realisasi > b.anggaran).sort((a, b) => (b.realisasi - b.anggaran) - (a.realisasi - a.anggaran));
  const hemat = pos.filter(b => b.realisasi <= b.anggaran && DAILY_KANTONG.indexOf(b.kantong) !== -1)
    .sort((a, b) => (a.realisasi / a.anggaran) - (b.realisasi / b.anggaran)).slice(0, 2);
  const people = ['Suami', 'Istri'].map(o => ({ o, n: cur.filter(t => t.dicatatOleh === o).length, keluar: sum(cur.filter(t => isSpend(t) && t.dicatatOleh === o)) }));
  return {
    per, prevPer, range: periodeRange(per), now: f(cur), lalu: f(txs.filter(t => t.periode === prevPer)),
    sisa: d.kpi ? d.kpi.sisaAlokasiGaji : null, over, hemat, people,
    prevRec: rapatRecords()[prevPer] || null
  };
}

function rapatSuggestions(r) {
  const out = r.over.slice(0, 2).map(b => `Jaga ${b.pos} maksimal ${formatRpShort(b.anggaran)}`);
  if (r.now.tabung === 0) out.push('Setor tabungan begitu gajian masuk');
  out.push('Catat belanja di hari yang sama');
  return out.slice(0, 3);
}

function trendTxt(now, lalu, goodIfDown) {
  if (!lalu) return now ? '<span class="tr">bulan lalu Rp0</span>' : '';
  const pct = Math.round((now - lalu) / lalu * 100);
  if (pct === 0) return '<span class="tr">sama dengan bulan lalu</span>';
  const up = pct > 0;
  const good = goodIfDown ? !up : up;
  return `<span class="tr ${good ? 'good' : 'bad'}">${up ? '▲' : '▼'} ${Math.abs(pct)}% dari bulan lalu</span>`;
}

async function openRapat(per) {
  per = per || selectedPeriode;
  document.getElementById('menuPanel').classList.add('hidden');
  if (per !== selectedPeriode) await loadAppData(per, 'Menyiapkan rapat ' + per + '...');
  rapatPer = per;
  const r = rapatInfo = rapatCompute(per);
  const old = rapatRecords()[per];
  rapatDraft = old ? JSON.parse(JSON.stringify(old)) : {
    mood: { Suami: '', Istri: '' }, tebak: { Suami: 0, Istri: 0 }, apresiasi: { Suami: '', Istri: '' },
    rencana: rapatSuggestions(r), evaluasi: []
  };
  const rangeTxt = r.range ? `${fmtTgl(r.range.start)} – ${fmtTgl(r.range.end)} ${r.range.end.getFullYear()}` : '';
  const janji = r.prevRec && r.prevRec.rencana && r.prevRec.rencana.length
    ? `<div class="rp-box"><div class="rp-lbl">Janji bulan lalu (${escapeHtml(r.prevPer)}) — tercapai?</div>
        ${r.prevRec.rencana.map((t, i) => `<label class="rp-check"><input type="checkbox" data-eval="${i}" ${rapatDraft.evaluasi[i] ? 'checked' : ''}/> <span>${escapeHtml(t)}</span></label>`).join('')}</div>`
    : '';
  const moodRow = who => `<div class="rp-mood"><div class="rp-who">${who}</div><div class="rp-faces">${RAPAT_MOODS.map(m =>
    `<button type="button" class="rp-face${rapatDraft.mood[who] === m.k ? ' on' : ''}" data-mood="${who}" data-k="${m.k}"><span>${m.e}</span>${m.t}</button>`).join('')}</div></div>`;
  const money = (id, v) => `<div class="rp-money"><span>Rp</span><input type="text" id="${id}" class="num money-input" inputmode="numeric" autocomplete="off" placeholder="0" value="${v ? formatMoneyInput(v) : ''}"/></div>`;
  const lead = r.people.slice().sort((a, b) => b.n - a.n)[0];
  const totalN = r.people[0].n + r.people[1].n || 1;
  const slides = [
    `<div class="slide s1">
       <div class="kicker">Rapat bulanan berdua</div>
       <h2>Keuangan ${escapeHtml(per)}</h2>
       <p>${rangeTxt} · ${r.now.n} transaksi dicatat.</p>
       <p>Duduk berdua sebentar, 5 menit saja. Ini rapat keluarga, bukan sidang. Geser untuk mulai.</p>
       ${janji}
     </div>`,
    `<div class="slide s6">
       <div class="kicker">Satu · Perasaan</div>
       <h2>Bagaimana perasaan kalian soal uang bulan ini?</h2>
       ${moodRow('Suami')}${moodRow('Istri')}
     </div>`,
    `<div class="slide s4">
       <div class="kicker">Dua · Tebak-tebakan</div>
       <h2>Menurut kalian, sisa anggaran ${escapeHtml(per)} berapa?</h2>
       <div class="rp-lbl">Tebakan Suami</div>${money('rpTebakSuami', rapatDraft.tebak.Suami)}
       <div class="rp-lbl">Tebakan Istri</div>${money('rpTebakIstri', rapatDraft.tebak.Istri)}
       <button type="button" class="btn rp-btn" id="btnRpReveal">Buka jawaban</button>
       <div id="rpReveal" class="rp-reveal"></div>
     </div>`,
    `<div class="slide s2">
       <div class="kicker">Tiga · Angka bulan ini</div>
       <p>Pemasukan</p><div class="big num">${formatRp(r.now.masuk)}</div>${trendTxt(r.now.masuk, r.lalu.masuk, false)}
       <p>Pengeluaran</p><div class="big num">${formatRp(r.now.keluar)}</div>${trendTxt(r.now.keluar, r.lalu.keluar, true)}
       <p>Ditabung</p><div class="big num">${formatRp(r.now.tabung)}</div>${trendTxt(r.now.tabung, r.lalu.tabung, false)}
     </div>`,
    `<div class="slide s3">
       <div class="kicker">Empat · Anggaran</div>
       <h2>${r.over.length ? `${r.over.length} pos lewat anggaran` : 'Tidak ada pos yang lewat anggaran 🎉'}</h2>
       ${r.over.slice(0, 4).map(b => `<div class="rk"><span class="lbl">${escapeHtml(b.pos)}</span><span class="val num">+${formatRpShort(b.realisasi - b.anggaran)}</span></div>`).join('')}
       ${r.hemat.length ? `<p>Paling terjaga: ${r.hemat.map(b => `<strong>${escapeHtml(b.pos)}</strong> (${Math.round(b.realisasi / b.anggaran * 100)}%)`).join(', ')}.</p>` : ''}
     </div>`,
    `<div class="slide s5">
       <div class="kicker">Lima · Kompak berdua</div>
       <h2>${lead && lead.n ? `${lead.o} paling rajin mencatat` : 'Tim yang kompak'}</h2>
       <div class="rp-share"><i style="width:${Math.round(r.people[0].n / totalN * 100)}%"></i></div>
       ${r.people.map(x => `<div class="rk"><span class="lbl">${x.o}</span><span class="val">${x.n} catatan · <span class="num">${formatRpShort(x.keluar)}</span></span></div>`).join('')}
       <div class="rp-lbl">Pesan apresiasi dari Suami untuk Istri</div>
       <textarea id="rpApSuami" class="rp-text" rows="2" maxlength="300" placeholder="Makasih sudah…">${escapeHtml(rapatDraft.apresiasi.Suami)}</textarea>
       <div class="rp-lbl">Pesan apresiasi dari Istri untuk Suami</div>
       <textarea id="rpApIstri" class="rp-text" rows="2" maxlength="300" placeholder="Makasih sudah…">${escapeHtml(rapatDraft.apresiasi.Istri)}</textarea>
     </div>`,
    `<div class="slide s1">
       <div class="kicker">Enam · Bulan depan</div>
       <h2>Tiga janji untuk ${escapeHtml(shiftPeriode(per, 1))}</h2>
       ${[0, 1, 2].map(i => `<input type="text" class="rp-plan" data-plan="${i}" maxlength="300" placeholder="Janji ${i + 1}" value="${escapeHtml(rapatDraft.rencana[i] || '')}"/>`).join('')}
       <p>Bulan depan janji ini muncul lagi untuk dicentang bersama.</p>
     </div>`,
    `<div class="slide s7">
       <div class="kicker">Selesai</div>
       <h2>Alhamdulillah, rapat selesai. Semoga makin berkah.</h2>
       <p>Simpan hasilnya supaya bisa dilihat dari HP pasangan, lalu kirim ringkasannya lewat WA.</p>
       <button type="button" class="btn rp-btn" id="btnRpSave">Simpan hasil rapat</button>
       <button type="button" class="btn rp-btn ghost" id="btnRpWa">Kirim ringkasan ke WA</button>
     </div>`
  ];
  document.getElementById('rapatSlides').innerHTML = slides.join('');
  document.getElementById('rapatDots').innerHTML = slides.map((_, i) => `<span class="${i === 0 ? 'on' : ''}"></span>`).join('');
  document.getElementById('rapatSlides').scrollLeft = 0;
  document.querySelectorAll('#rapatSlides .money-input').forEach(el => {
    el.addEventListener('input', () => { el.value = el.value.trim() === '' ? '' : formatMoneyInput(parseMoney(el.value)); });
  });
  document.querySelectorAll('#rapatSlides [data-mood]').forEach(b => b.addEventListener('click', () => {
    rapatDraft.mood[b.dataset.mood] = b.dataset.k;
    document.querySelectorAll(`#rapatSlides [data-mood="${b.dataset.mood}"]`).forEach(x => x.classList.toggle('on', x === b));
  }));
  document.getElementById('btnRpReveal').addEventListener('click', rapatReveal);
  document.getElementById('btnRpSave').addEventListener('click', rapatSave);
  document.getElementById('btnRpWa').addEventListener('click', () => { rapatRead(); openWa(rapatWaText()); });
  rapatNav(0);
  document.getElementById('rapatOverlay').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function rapatRead() {
  rapatDraft.tebak = { Suami: getMoney('rpTebakSuami'), Istri: getMoney('rpTebakIstri') };
  rapatDraft.apresiasi = { Suami: document.getElementById('rpApSuami').value.trim(), Istri: document.getElementById('rpApIstri').value.trim() };
  rapatDraft.rencana = [...document.querySelectorAll('#rapatSlides [data-plan]')].map(el => el.value.trim()).filter(Boolean);
  rapatDraft.evaluasi = [...document.querySelectorAll('#rapatSlides [data-eval]')].map(el => el.checked);
}

function rapatReveal() {
  rapatRead();
  const box = document.getElementById('rpReveal');
  const sisa = rapatInfo.sisa;
  if (sisa === null) { box.innerHTML = 'Data anggaran periode ini belum ada.'; return; }
  const g = rapatDraft.tebak;
  const diff = who => Math.abs((g[who] || 0) - sisa);
  let who = '';
  if (g.Suami || g.Istri) {
    if (!g.Istri || (g.Suami && diff('Suami') < diff('Istri'))) who = 'Suami';
    else if (!g.Suami || diff('Istri') < diff('Suami')) who = 'Istri';
    else who = 'seri';
  }
  box.innerHTML = `<div class="rp-lbl">${sisa < 0 ? 'Ternyata lewat anggaran' : 'Sisa anggaran sebenarnya'}</div>
    <div class="big num">${formatRp(Math.abs(sisa))}</div>
    ${who ? `<p>${who === 'seri' ? 'Tebakan kalian sama dekatnya!' : `Tebakan <strong>${who}</strong> paling dekat 👏`}</p>` : ''}`;
}

function rapatWaText() {
  const r = rapatInfo, d = rapatDraft;
  const mood = who => { const m = RAPAT_MOODS.find(x => x.k === d.mood[who]); return m ? `${m.e} ${m.t}` : '-'; };
  const lines = [`*Rapat keuangan ${r.per}* 🤝`, `Perasaan: Suami ${mood('Suami')} · Istri ${mood('Istri')}`,
    `Pemasukan ${formatRp(r.now.masuk)} · Pengeluaran ${formatRp(r.now.keluar)} · Ditabung ${formatRp(r.now.tabung)}`];
  if (r.over.length) lines.push('Pos lewat: ' + r.over.slice(0, 3).map(b => `${b.pos} (+${formatRpShort(b.realisasi - b.anggaran)})`).join(', '));
  if (d.rencana.length) lines.push(`Janji untuk ${shiftPeriode(r.per, 1)}:`, ...d.rencana.map((t, i) => `${i + 1}. ${t}`));
  if (d.apresiasi.Suami) lines.push(`💌 Suami: "${d.apresiasi.Suami}"`);
  if (d.apresiasi.Istri) lines.push(`💌 Istri: "${d.apresiasi.Istri}"`);
  lines.push('_— Mencatat Uang_');
  return lines.join('\n');
}

async function rapatSave() {
  rapatRead();
  const ok = await simpleWrite('saveRapat', { periode: rapatPer, data: rapatDraft }, 'Menyimpan hasil rapat...', 'Hasil rapat tersimpan', null);
  if (ok) document.getElementById('btnRpSave').textContent = 'Tersimpan ✓';
}

function rapatNav(i) {
  const el = document.getElementById('rapatSlides');
  const n = el.children.length;
  i = Math.max(0, Math.min(n - 1, i));
  if (el.clientWidth) el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' });
  document.querySelectorAll('#rapatDots span').forEach((d, j) => d.classList.toggle('on', j <= i));
  document.getElementById('btnRpPrev').disabled = i === 0;
  document.getElementById('btnRpNext').classList.toggle('hidden', i === n - 1);
}
function rapatIndex() {
  const el = document.getElementById('rapatSlides');
  return el.clientWidth ? Math.round(el.scrollLeft / el.clientWidth) : 0;
}
function closeRapat() {
  document.getElementById('rapatOverlay').classList.add('hidden');
  document.body.style.overflow = '';
}
document.getElementById('rapatSlides').addEventListener('scroll', () => {
  const i = rapatIndex();
  document.querySelectorAll('#rapatDots span').forEach((d, j) => d.classList.toggle('on', j <= i));
  document.getElementById('btnRpPrev').disabled = i === 0;
  document.getElementById('btnRpNext').classList.toggle('hidden', i === document.getElementById('rapatSlides').children.length - 1);
});
document.getElementById('btnRpPrev').addEventListener('click', () => rapatNav(rapatIndex() - 1));
document.getElementById('btnRpNext').addEventListener('click', () => rapatNav(rapatIndex() + 1));
document.getElementById('btnRapatClose').addEventListener('click', closeRapat);
document.getElementById('btnRapat').addEventListener('click', () => openRapat());


// =====================================================================
// LAPORAN: unduh CSV (Excel/Sheets) atau PDF (dibuat langsung di HP,
// tanpa layanan luar), per periode buku atau per tahun.
// =====================================================================
let lapMode = 'periode';

function lapPeriodes() {
  const set = new Set(((serverState && serverState.transactions) || []).map(t => t.periode).filter(Boolean));
  if (selectedPeriode) set.add(selectedPeriode);
  const key = p => { const r = periodeRange(p); return r ? r.end.getTime() : 0; };
  return [...set].filter(p => periodeRange(p)).sort((a, b) => key(b) - key(a));
}

function openLaporan() {
  document.getElementById('menuPanel').classList.add('hidden');
  const pers = lapPeriodes();
  document.getElementById('lapPeriode').innerHTML = pers.map(p => `<option ${p === selectedPeriode ? 'selected' : ''}>${escapeHtml(p)}</option>`).join('');
  const years = [...new Set(pers.map(p => p.split(' ')[1]))];
  document.getElementById('lapTahun').innerHTML = years.map(y => `<option>${y}</option>`).join('');
  setLapMode(lapMode);
  document.getElementById('laporanModal').classList.add('open');
}
function setLapMode(m) {
  lapMode = m;
  document.querySelectorAll('[data-lap]').forEach(b => b.classList.toggle('active', b.dataset.lap === m));
  document.getElementById('lapPeriodeGroup').classList.toggle('hidden', m !== 'periode');
  document.getElementById('lapTahunGroup').classList.toggle('hidden', m !== 'tahun');
}

function lapSelection() {
  if (lapMode === 'tahun') {
    const y = document.getElementById('lapTahun').value;
    return { label: 'Tahun ' + y, file: y, year: y, match: t => String(t.periode || '').endsWith(' ' + y) };
  }
  const per = document.getElementById('lapPeriode').value;
  return { label: per, file: per.toLowerCase().replace(' ', '-'), periode: per, match: t => t.periode === per };
}

function lapTransactions(sel) {
  return ((serverState && serverState.transactions) || []).filter(sel.match)
    .sort((a, b) => (a.tanggal || '').localeCompare(b.tanggal || '') || a.rowNum - b.rowNum);
}

function csvCell(v) {
  const s = String(v === undefined || v === null ? '' : v);
  return /[";\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
function buildCsv(txs) {
  const head = ['Tanggal', 'Periode', 'Tipe', 'Kantong', 'Pos', 'Deskripsi', 'Rekening Sumber', 'Rekening Tujuan', 'Nominal', 'Dicatat Oleh'];
  const rows = txs.map(t => [t.tanggal || t.tanggalDisplay, t.periode, t.tipe, t.kantong, t.pos, t.deskripsi, t.akunSumber, t.akunTujuan || '', Math.round(Number(t.nominal) || 0), t.dicatatOleh]);
  // Titik koma: pemisah yang dipakai Excel berbahasa Indonesia; BOM supaya huruf terbaca benar.
  return '\uFEFF' + [head, ...rows].map(r => r.map(csvCell).join(';')).join('\r\n') + '\r\n';
}

async function shareOrDownload(blob, name, title) {
  const file = new File([blob], name, { type: blob.type });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title });
      return 'shared';
    }
  } catch (e) { if (e && e.name === 'AbortError') return 'cancel'; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return 'downloaded';
}

async function downloadLaporan(kind) {
  const sel = lapSelection();
  // Laporan per periode memakai anggaran periode itu: muat dulu bila berbeda dengan yang tampil.
  if (sel.periode && sel.periode !== selectedPeriode) await loadAppData(sel.periode, 'Menyiapkan laporan ' + sel.periode + '...');
  const txs = lapTransactions(sel);
  if (!txs.length) { showToast('Belum ada transaksi untuk ' + sel.label + '.', true); return; }
  let blob, name;
  if (kind === 'csv') {
    blob = new Blob([buildCsv(txs)], { type: 'text/csv;charset=utf-8' });
    name = `laporan-${sel.file}.csv`;
  } else {
    blob = buildReportPdf(sel, txs);
    name = `laporan-${sel.file}.pdf`;
  }
  window.__lastReport = { name, blob };
  const how = await shareOrDownload(blob, name, 'Laporan ' + sel.label);
  if (how !== 'cancel') showToast(how === 'shared' ? 'Laporan siap dibagikan' : 'Laporan diunduh: ' + name);
}

// ---------- Penulis PDF sederhana (A4, huruf Helvetica bawaan PDF) ----------
const HELV_W = (() => {
  const w = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015,
    667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333,
    556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];
  const m = {}; w.forEach((v, i) => { m[String.fromCharCode(32 + i)] = v; }); return m;
})();
function pdfAscii(s) {
  return String(s === undefined || s === null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[–—]/g, '-').replace(/[·•]/g, '-').replace(/…/g, '...').replace(/[“”]/g, '"').replace(/[‘’]/g, "'")
    .replace(/[^\x20-\x7e]/g, '');
}
function pdfWidth(s, size, bold) {
  let w = 0; for (const ch of pdfAscii(s)) w += (HELV_W[ch] || 556) * (bold && !/[0-9]/.test(ch) ? 1.06 : 1);
  return w * size / 1000;
}
function pdfFit(s, size, bold, max) {
  s = pdfAscii(s);
  if (pdfWidth(s, size, bold) <= max) return s;
  while (s.length > 1 && pdfWidth(s + '...', size, bold) > max) s = s.slice(0, -1);
  return s.trimEnd() + '...';
}

class MiniPdf {
  constructor() { this.pages = []; this.W = 595; this.H = 842; this.addPage(); }
  addPage() { this.cur = []; this.pages.push(this.cur); }
  col(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255].map(v => v.toFixed(3)).join(' '); }
  text(x, y, str, o) {
    o = o || {};
    const size = o.size || 10, bold = !!o.bold;
    let s = o.max ? pdfFit(str, size, bold, o.max) : pdfAscii(str);
    if (o.align === 'right') x -= pdfWidth(s, size, bold);
    if (o.align === 'center') x -= pdfWidth(s, size, bold) / 2;
    s = s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
    this.cur.push(`BT ${this.col(o.color || '#13221b')} rg /${bold ? 'F2' : 'F1'} ${size} Tf ${x.toFixed(2)} ${(this.H - y).toFixed(2)} Td (${s}) Tj ET`);
  }
  rect(x, y, w, h, color) { this.cur.push(`${this.col(color)} rg ${x.toFixed(2)} ${(this.H - y - h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`); }
  line(x1, y1, x2, y2, color, width) { this.cur.push(`${this.col(color || '#e2e8e4')} RG ${width || 0.6} w ${x1} ${this.H - y1} m ${x2} ${this.H - y2} l S`); }
  build() {
    const objs = [];
    const n = this.pages.length;
    objs[1] = '<< /Type /Catalog /Pages 2 0 R >>';
    objs[2] = `<< /Type /Pages /Count ${n} /Kids [${this.pages.map((_, i) => (5 + i * 2) + ' 0 R').join(' ')}] >>`;
    objs[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
    objs[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
    this.pages.forEach((ops, i) => {
      const stream = ops.join('\n');
      objs[5 + i * 2] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${this.W} ${this.H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6 + i * 2} 0 R >>`;
      objs[6 + i * 2] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
    });
    let out = '%PDF-1.4\n';
    const offs = [];
    for (let i = 1; i < objs.length; i++) { offs[i] = out.length; out += `${i} 0 obj\n${objs[i]}\nendobj\n`; }
    const xref = out.length;
    out += `xref\n0 ${objs.length}\n0000000000 65535 f \n` + offs.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
    out += `trailer\n<< /Size ${objs.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
    return new Blob([out], { type: 'application/pdf' });
  }
}

// Laporan selalu berisi angka asli, walau Mode Privasi sedang menyala di layar.
function rpFull(num) {
  const val = Number(num) || 0;
  return (val < 0 ? '-' : '') + 'Rp' + Math.abs(Math.round(val)).toLocaleString('id-ID');
}

function buildReportPdf(sel, txs) {
  const pdf = new MiniPdf();
  const L = 42, R = 553, BOTTOM = 790;
  let y = 48;
  const green = '#0f766e', muted = '#5b6b63', border = '#e2e8e4';
  const need = h => { if (y + h > BOTTOM) { pdf.addPage(); y = 48; } };
  const heading = t => { need(40); y += 14; pdf.text(L, y, t, { size: 12, bold: true, color: green }); y += 8; pdf.line(L, y, R, y, border); y += 14; };
  const sum = a => a.reduce((x, t) => x + (Number(t.nominal) || 0), 0);
  const isSpend = t => t.tipe === 'Pengeluaran' && t.kantong !== 'Tabungan Awal';
  const masuk = sum(txs.filter(t => t.tipe === 'Pemasukan'));
  const keluar = sum(txs.filter(isSpend));
  const tabung = sum(txs.filter(t => t.kantong === 'Tabungan Awal'));

  // Kepala
  pdf.rect(0, 0, pdf.W, 96, green);
  pdf.text(L, 40, 'Laporan Keuangan ' + sel.label, { size: 20, bold: true, color: '#ffffff' });
  const range = sel.periode ? periodeRange(sel.periode) : null;
  const sub = (range ? `${fmtTgl(range.start)} ${range.start.getFullYear()} - ${fmtTgl(range.end)} ${range.end.getFullYear()} - ` : '') +
    `${txs.length} transaksi - dibuat ${fmtTglLong(isoOf(startOfToday()))}`;
  pdf.text(L, 62, sub, { size: 10, color: '#d1fae5' });
  pdf.text(L, 80, 'Mencatat Uang - keuangan keluarga Suami & Istri', { size: 9, color: '#a7f3d0' });
  y = 124;

  // Ringkasan: 4 kotak
  const boxes = [['Pemasukan', masuk, '#059669'], ['Pengeluaran', keluar, '#e11d48'], ['Ditabung', tabung, '#0f766e'],
    sel.periode && appState.dashboard && appState.dashboard.kpi ? ['Sisa anggaran', appState.dashboard.kpi.sisaAlokasiGaji, '#2563eb'] : ['Selisih masuk-keluar', masuk - keluar - tabung, '#2563eb']];
  const bw = (R - L - 18) / 4;
  boxes.forEach(([lbl, val, c], i) => {
    const x = L + i * (bw + 6);
    pdf.rect(x, y, bw, 52, '#f3f7f5');
    pdf.rect(x, y, 3, 52, c);
    pdf.text(x + 10, y + 18, lbl, { size: 8.5, color: muted });
    pdf.text(x + 10, y + 38, rpFull(val), { size: 11.5, bold: true, color: c, max: bw - 14 });
  });
  y += 72;

  // Pengeluaran per kantong
  const byK = {};
  txs.filter(isSpend).forEach(t => { byK[t.kantong || 'Lainnya'] = (byK[t.kantong || 'Lainnya'] || 0) + (Number(t.nominal) || 0); });
  const kant = Object.entries(byK).sort((a, b) => b[1] - a[1]);
  if (kant.length) {
    heading('Pengeluaran per kantong');
    const max = kant[0][1] || 1;
    kant.forEach(([k, v]) => {
      need(20);
      pdf.text(L, y, k, { size: 10, max: 150 });
      pdf.rect(L + 158, y - 8, Math.max(2, (R - L - 158 - 110) * v / max), 9, '#34d399');
      pdf.text(R, y, `${rpFull(v)}  (${Math.round(v / (keluar || 1) * 100)}%)`, { size: 10, bold: true, align: 'right' });
      y += 19;
    });
  }

  // Anggaran vs realisasi (laporan per periode)
  const posS = sel.periode && appState.dashboard ? (appState.dashboard.posSummary || []).filter(b => b.anggaran > 0 || b.realisasi > 0) : [];
  if (posS.length) {
    heading('Anggaran vs realisasi');
    const cols = [L, L + 190, L + 290, L + 390, R];
    pdf.text(cols[0], y, 'Pos', { size: 8.5, bold: true, color: muted });
    pdf.text(cols[2], y, 'Anggaran', { size: 8.5, bold: true, color: muted, align: 'right' });
    pdf.text(cols[3], y, 'Realisasi', { size: 8.5, bold: true, color: muted, align: 'right' });
    pdf.text(cols[4], y, 'Sisa', { size: 8.5, bold: true, color: muted, align: 'right' });
    y += 14;
    posS.forEach(b => {
      need(17);
      const sisa = b.anggaran - b.realisasi;
      pdf.text(cols[0], y, b.pos, { size: 9.5, max: 240 });
      pdf.text(cols[2], y, rpFull(b.anggaran), { size: 9.5, align: 'right' });
      pdf.text(cols[3], y, rpFull(b.realisasi), { size: 9.5, align: 'right' });
      pdf.text(cols[4], y, (sisa < 0 ? '-' : '') + rpFull(Math.abs(sisa)), { size: 9.5, bold: true, align: 'right', color: sisa < 0 ? '#e11d48' : '#059669' });
      y += 6; pdf.line(L, y, R, y, '#eef2ef'); y += 11;
    });
  }

  // Per bulan (laporan tahunan)
  if (sel.year) {
    heading('Per periode');
    const cols = [L, L + 250, L + 380, R];
    ['Periode', 'Pemasukan', 'Pengeluaran', 'Ditabung'].forEach((h, i) => pdf.text(cols[i], y, h, { size: 8.5, bold: true, color: muted, align: i ? 'right' : 'left' }));
    y += 14;
    MONTHS_ID.forEach(m => {
      const per = m + ' ' + sel.year;
      const list = txs.filter(t => t.periode === per);
      if (!list.length) return;
      need(17);
      pdf.text(cols[0], y, per, { size: 9.5 });
      pdf.text(cols[1], y, rpFull(sum(list.filter(t => t.tipe === 'Pemasukan'))), { size: 9.5, align: 'right' });
      pdf.text(cols[2], y, rpFull(sum(list.filter(isSpend))), { size: 9.5, align: 'right' });
      pdf.text(cols[3], y, rpFull(sum(list.filter(t => t.kantong === 'Tabungan Awal'))), { size: 9.5, align: 'right' });
      y += 6; pdf.line(L, y, R, y, '#eef2ef'); y += 11;
    });
  }

  // Suami & Istri
  heading('Suami & Istri');
  ['Suami', 'Istri'].forEach(o => {
    need(17);
    const mine = txs.filter(t => t.dicatatOleh === o);
    pdf.text(L, y, o, { size: 10, bold: true });
    pdf.text(L + 80, y, `${mine.length} transaksi dicatat`, { size: 10, color: muted });
    pdf.text(R, y, 'Belanja ' + rpFull(sum(mine.filter(isSpend))), { size: 10, bold: true, align: 'right' });
    y += 17;
  });

  // Daftar transaksi
  heading('Daftar transaksi');
  const tc = [L, L + 52, L + 170, L + 330, L + 420, R];
  const th = () => {
    ['Tanggal', 'Pos', 'Deskripsi', 'Rekening', 'Oleh', 'Nominal'].forEach((h, i) => pdf.text(tc[i], y, h, { size: 8, bold: true, color: muted, align: i === 5 ? 'right' : 'left' }));
    y += 15;
  };
  th();
  txs.forEach(t => {
    if (y + 14 > BOTTOM) { pdf.addPage(); y = 48; th(); }
    const d = t.tanggal ? dateFromIso(t.tanggal) : null;
    const sign = t.tipe === 'Pemasukan' ? '+' : (t.tipe === 'Transfer' ? '' : '-');
    pdf.text(tc[0], y, d ? `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}` : (t.tanggalDisplay || ''), { size: 8.5 });
    pdf.text(tc[1], y, t.pos, { size: 8.5, max: 112 });
    pdf.text(tc[2], y, t.deskripsi || '-', { size: 8.5, max: 154 });
    pdf.text(tc[3], y, t.tipe === 'Transfer' ? `${t.akunSumber} > ${t.akunTujuan}` : t.akunSumber, { size: 8.5, max: 86, color: muted });
    pdf.text(tc[4], y, t.dicatatOleh, { size: 8.5, max: 40, color: muted });
    pdf.text(tc[5], y, sign + rpFull(t.nominal), { size: 8.5, bold: true, align: 'right', color: t.tipe === 'Pemasukan' ? '#059669' : (t.tipe === 'Transfer' ? '#2563eb' : '#13221b') });
    y += 5; pdf.line(L, y, R, y, '#f0f3f1'); y += 9;
  });

  // Nomor halaman
  const total = pdf.pages.length;
  pdf.pages.forEach((ops, i) => {
    pdf.cur = ops;
    pdf.text(L, 818, 'Mencatat Uang - ' + sel.label, { size: 8, color: '#9aa8a0' });
    pdf.text(R, 818, `Halaman ${i + 1} dari ${total}`, { size: 8, color: '#9aa8a0', align: 'right' });
  });
  return pdf.build();
}

document.getElementById('btnLaporan').addEventListener('click', openLaporan);
document.querySelectorAll('[data-lap]').forEach(b => b.addEventListener('click', () => setLapMode(b.dataset.lap)));
document.getElementById('btnLapCsv').addEventListener('click', () => downloadLaporan('csv'));
document.getElementById('btnLapPdf').addEventListener('click', () => downloadLaporan('pdf'));


// =====================================================================
// TAMPILAN BARU (Tahap 1): Beranda, halaman Utang, Zakat, Atur
// =====================================================================
function greetWord() {
  const h = new Date().getHours();
  return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam';
}

// Hari berturut-turut ada catatan, dihitung mundur dari hari ini (atau kemarin bila hari ini belum).
function recordStreak() {
  const days = new Set(((serverState && serverState.transactions) || []).map(t => t.tanggal).filter(Boolean));
  const d = startOfToday();
  if (!days.has(isoOf(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.has(isoOf(d)) && n < 400) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

// Gajian berikutnya (tgl 26 / tgl 1, sesuai pos gaji yang ada).
function nextPayday() {
  const t = startOfToday();
  const opts = (appState && appState.posOptions) || [];
  const has26 = opts.some(o => o.pos === 'Gaji Tgl 26'), has1 = opts.some(o => o.pos === 'Gaji Tgl 1');
  const days = (has26 || has1) ? [has26 && 26, has1 && 1].filter(Boolean) : [26];
  let best = null;
  for (let m = 0; m <= 2; m++) {
    days.forEach(day => {
      const c = new Date(t.getFullYear(), t.getMonth() + m, day);
      if (c >= t && (!best || c < best)) best = c;
    });
  }
  return best ? { date: best, days: Math.round((best - t) / DAY_MS) } : null;
}

// Sisa uang harian aman (Dapur + Jajan) sampai akhir periode berjalan.
function dailySafe() {
  const range = periodeRange(selectedPeriode);
  const today = startOfToday();
  if (!range || today < range.start || today > range.end) return null;
  const ks = ((appState.dashboard && appState.dashboard.kantongSummary) || []).filter(k => DAILY_KANTONG.indexOf(k.kantong) !== -1 && k.anggaran > 0);
  if (!ks.length) return null;
  const left = Math.round((range.end - today) / DAY_MS) + 1;
  const sisa = ks.reduce((a, k) => a + (k.anggaran - k.realisasi), 0);
  return { perDay: sisa / left, sisa };
}

function gaugeSvg(pct, color) {
  const p = Math.max(0, Math.min(100, pct)) / 100;
  const r = 40, c = Math.PI * r;
  return `<svg viewBox="0 0 100 56" class="gauge" aria-hidden="true">
    <path d="M10 50 A40 40 0 0 1 90 50" fill="none" stroke="var(--track)" stroke-width="11" stroke-linecap="round"/>
    <path d="M10 50 A40 40 0 0 1 90 50" fill="none" stroke="${color}" stroke-width="11" stroke-linecap="round" stroke-dasharray="${(c * p).toFixed(1)} ${c.toFixed(1)}"/>
  </svg>`;
}

function donutSvg(parts, size) {
  const total = parts.reduce((a, x) => a + x.v, 0) || 1;
  const r = 15.915, segs = [];
  let off = 25;
  parts.forEach(x => {
    const len = x.v / total * 100;
    segs.push(`<circle cx="21" cy="21" r="${r}" fill="none" stroke="${x.c}" stroke-width="6" stroke-dasharray="${len.toFixed(2)} ${(100 - len).toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}"/>`);
    off -= len;
  });
  return `<svg viewBox="0 0 42 42" width="${size}" height="${size}" class="donut" aria-hidden="true">
    <circle cx="21" cy="21" r="${r}" fill="none" stroke="var(--track)" stroke-width="6"/>${segs.join('')}</svg>`;
}

const WALLET_COLORS = ['#1d4ed8', '#2f6b4a', '#0e7490', '#7c3aed', '#b45309', '#be123c', '#475569'];

// Angka di kotak kecil: lengkap bila muat, disingkat (jt) bila terlalu panjang.
function fmtMini(v) { const f = formatRp(v); return f.length > (document.body.classList.contains('teks-besar') ? 7 : 11) ? formatRpShort(v) : f; }
// Kotak kecil di kartu Beranda: angka jutaan diringkas supaya tidak terpotong di layar HP.
function fmtHero(v) { const f = formatRp(v); return f.length > (document.body.classList.contains('teks-besar') ? 7 : 10) ? formatRpShort(v) : f; }

function renderHome(d, kpi) {
  const me = getMe();
  const sisa = kpi.sisaAlokasiGaji;
  const pct = Math.max(0, kpi.persenAlokasi || 0);
  const streak = recordStreak();
  const pay = nextPayday();
  const safe = dailySafe();
  const st = monthStatus();
  // Pos belanja harian yang paling lewat (untuk kartu saat jatah harian sudah habis).
  const overDaily = (d.posSummary || []).filter(b => DAILY_KANTONG.indexOf(b.kantong) !== -1 && b.sisa < 0).sort((a, b) => a.sisa - b.sisa).slice(0, 2);
  const look = st ? STATUS_LOOK[st.level] : null;
  const txs = ((serverState && serverState.transactions) || []);
  const ks = (d.kantongSummary || []).filter(k => k.realisasi > 0);
  const spentAll = ks.reduce((a, k) => a + k.realisasi, 0);
  // Satu pertanyaan: bulan ini aman? → status + satu angka "boleh belanja per hari".
  document.getElementById('heroBox').innerHTML = `
    <div class="hero home-hero${sisa < 0 ? ' over' : ''}${st ? ' lv-' + st.level : ''}">
      <button type="button" class="hero-eye" onclick="togglePrivacy()" aria-label="${privacyOn ? 'Tampilkan nominal' : 'Sembunyikan nominal'}" title="${privacyOn ? 'Tampilkan nominal' : 'Sembunyikan nominal'}">${icon(privacyOn ? 'eye-off' : 'eye')}</button>
      <div class="hero-greet">${greetWord()}${me && me.peran ? ', ' + escapeHtml(me.peran) : ''}! 🌻</div>
      ${look ? `<button type="button" class="hero-status" onclick="goTab('anggaran')">${icon(look.icon)} ${look.label}</button>` : ''}
      ${safe && safe.sisa < 0 ? `<div class="hero-label">BELANJA HARIAN LEWAT ANGGARAN</div>
        <div class="hero-value num">${formatRp(-safe.sisa)}</div>
        <div class="hero-sub">Rem dulu sampai gajian${pay ? ` (${pay.days === 0 ? 'hari ini' : pay.days + ' hari lagi'})` : ''}.${overDaily.length ? ' Paling lewat: ' + overDaily.map(b => `${escapeHtml(b.pos)} <b class="num">+${formatRpShort(-b.sisa)}</b>`).join(', ') + '.' : ''}</div>`
      : safe ? `<div class="hero-label">BOLEH BELANJA HARIAN</div>
        <div class="hero-value num">${formatRp(safe.perDay)}<small>/hari</small></div>
        <div class="hero-sub">sisa belanja harian ${formatRpShort(safe.sisa)}${pay ? ` · ${pay.days === 0 ? 'gajian hari ini' : pay.days + ' hari lagi gajian'}` : ''}</div>`
      : `<div class="hero-label">${sisa < 0 ? 'LEWAT ANGGARAN' : 'SISA ANGGARAN'} · ${escapeHtml(selectedPeriode)}</div>
        <div class="hero-value num">${formatRp(Math.abs(sisa))}</div>`}
      <div class="hero-badges">
        <span class="hb">${icon('target')} ${sisa < 0 ? 'lewat' : 'sisa'} anggaran ${formatRpShort(Math.abs(sisa))} · ${Math.round(pct)}%</span>
        <span class="hb">${icon('flame')} ${streak} hari nyatet</span>
      </div>
      <div class="hero-minis">
        <div class="hm in"><span>Pemasukan</span><strong class="num">${fmtHero(kpi.pemasukanPeriode)}</strong></div>
        <div class="hm out"><span>Pengeluaran</span><strong class="num">${fmtHero(kpi.pengeluaranKonsumsi)}</strong></div>
        <div class="hm all" onclick="goTab('rekening')" role="button" tabindex="0"><span>Total saldo</span><strong class="num">${fmtHero(kpi.totalSeluruhRekening)}</strong></div>
      </div>
    </div>`;

  // Transaksi terakhir & pengeluaran terbesar
  const recent = txs.filter(t => !t.pending).slice().sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || '') || b.rowNum - a.rowNum).slice(0, 5);
  document.getElementById('recentBox').innerHTML = !recent.length ? '' : `
    <div class="panel wide">
      <div class="panel-row"><div class="panel-title">Transaksi terakhir</div><button type="button" class="pill-link" onclick="goTab('transaksi')">Lihat semua →</button></div>
      ${recent.map(t => `
        <div class="mini-tx" onclick="openTxModal(${t.rowNum})" role="button" tabindex="0">
          ${catIcon(txStyle(t))}
          <div class="mt-main"><div class="tx-name">${txNameHtml(t)}</div>
            <div class="tx-meta">${t.tanggal ? fmtTgl(dateFromIso(t.tanggal)) : ''} · ${escapeHtml(t.akunSumber || '')} · ${escapeHtml(t.dicatatOleh || '')}</div></div>
          <div class="mt-amt num ${t.tipe === 'Pemasukan' ? 'text-emerald' : (t.tipe === 'Transfer' ? '' : 'text-rose')}">${t.tipe === 'Pemasukan' ? '+' : (t.tipe === 'Transfer' ? '' : '-')}${formatRp(t.nominal)}</div>
        </div>`).join('')}
    </div>`;
  const top = (d.posSummary || []).filter(b => b.kantong !== 'Tabungan Awal' && b.realisasi > 0).sort((a, b) => b.realisasi - a.realisasi).slice(0, 3);
  const medals = ['🥇', '🥈', '🥉'];
  document.getElementById('topSpendBox').innerHTML = !top.length ? '' : `
    <div class="panel wide">
      <div class="panel-row"><div class="panel-title">Pengeluaran terbesar</div><button type="button" class="pill-link" onclick="goTab('anggaran')">Lihat semua →</button></div>
      ${top.map((b, i) => `
        <div class="top-row">
          <span class="medal">${medals[i]}</span>${catIcon(kantongStyle(b.kantong))}
          <div class="mt-main"><div class="top-line"><span class="tx-name">${escapeHtml(b.pos)}</span><strong class="num">${formatRp(b.realisasi)}</strong></div>
            <div class="k-track"><div style="width:${Math.round(b.realisasi / top[0].realisasi * 100)}%;background:${kantongStyle(b.kantong).fg}"></div></div>
            <div class="tx-meta">${Math.round(b.realisasi / (spentAll || 1) * 100)}% dari pengeluaran</div></div>
        </div>`).join('')}
    </div>`;
}

// ---------- Halaman Zakat (ringkas; perhitungan lengkap di jendela Zakat maal) ----------
function renderZakatPage() {
  const box = document.getElementById('zakatPage');
  if (!box) return;
  const z = zakatSettings();
  const nishab = ZAKAT_NISHAB_GRAM * (z.hargaEmas || 0);
  box.innerHTML = `
    <div class="hero home-hero">
      <div class="hero-label">NISHAB ZAKAT MAAL</div>
      <div class="hero-value num">${nishab ? formatRp(nishab) : 'Isi harga emas'}</div>
      <div class="hero-badges"><span class="hb">${icon('moon')} 85 gr × ${z.hargaEmas ? formatRp(z.hargaEmas) + '/gr' : '-'}</span></div>
    </div>
    <div class="zk-cards">${ZAKAT_PERAN.map(p => {
      const r = zakatFor(p, z);
      const pctN = nishab ? Math.min(100, Math.round(r.bersih / nishab * 100)) : 0;
      const st = !nishab ? 'Isi harga emas dulu' : !r.capai ? `Belum nishab · ${pctN}%` : r.wajib ? `Wajib zakat ${formatRpShort(r.zakat)}` : r.jatuh ? `Haul ${fmtTgl(dateFromIso(r.jatuh))} · ${formatRpShort(r.zakat)}` : 'Sudah nishab · isi awal haul';
      return `<button type="button" class="zk-card ${r.wajib ? 'due' : r.capai ? 'ok' : ''}" onclick="openZakat('${p}')">
        <span class="zk-who">${p}</span><strong class="num">${formatRpShort(r.bersih)}</strong>
        <div class="k-track"><div style="width:${pctN}%"></div></div><small>${st}</small></button>`;
    }).join('')}</div>
    <button type="button" class="btn btn-primary w-full" style="margin-top:14px" onclick="openZakat()">${icon('moon')} Hitung &amp; atur zakat maal</button>
    <p class="pay-note" style="margin-top:10px">Harta dihitung dari rekening milik masing-masing, bagian rekening Bersama, talangan, emas, dan harta lain dikurangi utang jatuh tempo.</p>`;
}

// ---------- Halaman Atur ----------
const ATUR_ITEMS = [
  ['btnPayday', 'hand-coins', 'Catat gajian', 'Gaji + setoran tabungan sekali ketuk'],
  ['btnSyncPeriode', 'pin', 'Jadikan periode aktif di Sheet', ''],
  ['btnTeksBesar', 'eye', 'Teks besar', ''],
  ['btnWa', 'message-circle', 'Kirim ke WA pasangan', 'Nomor & tawaran setelah mencatat'],
  ['btnNotif', 'calendar', 'Notifikasi pengingat', 'Tagihan, gajian, catatan harian'],
  ['btnTambahan', 'hand-coins', 'Pemasukan tambahan', 'Bonus, THR, freelance → dana darurat / tabungan'],
  ['btnTelegram', 'message-circle', 'Catat lewat Telegram', 'Ketik "cilok 8rb" di Telegram, langsung tercatat'],
  ['btnTambahSaldo', 'piggy-bank', 'Tambah saldo dana darurat', 'Setor, uang tambahan, atau sesuaikan saldo'],
  ['btnDarurat', 'umbrella', 'Pakai dana darurat', 'Di luar anggaran bulanan, dengan rencana isi ulang'],
  ['btnRutin', 'refresh-cw', 'Transaksi rutin', 'SPP, langganan, arisan tiap bulan'],
  ['btnTalangan', 'handshake', 'Talangan & ganti uang', ''],
  ['btnRefresh', 'refresh-cw', 'Muat ulang data', ''],
  ['btnPindah', 'refresh-cw', 'Pindah ke Cloudflare', 'Lebih cepat; Google Sheet tetap jadi cadangan'],
  ['btnSettings', 'settings', 'Pengaturan URL API', ''],
  ['btnLogout', 'lock', 'Kunci aplikasi', '']
];
const HUB_TILES = [
  ['rekening', 'piggy-bank', 'Tabungan & Aset', '#2f6b4a', '#dcefe3'],
  ['laporan', 'bar-chart-3', 'Laporan', '#b7791f', '#fbefd2'],
  ['utang', 'handshake', 'Utang & Cicilan', '#c2410c', '#fde3d3'],
  ['zakat', 'moon', 'Zakat', '#6d28d9', '#ece4fb']
];
function renderHubTiles() {
  const box = document.getElementById('hubTiles');
  if (!box || !appState) return;
  const k = appState.dashboard && appState.dashboard.kpi || {};
  const utang = (appState.utang || []).filter(u => u.total > u.dibayar);
  const sub = {
    rekening: formatRpShort(k.totalSeluruhRekening || 0) + ' total saldo',
    laporan: 'Rekap ' + selectedPeriode + ' & tahunan',
    utang: utang.length ? utang.length + ' masih berjalan' : 'Tidak ada utang',
    zakat: 'Nishab & haul'
  };
  box.innerHTML = HUB_TILES.map(([tab, ic, label, fg, bg]) => `
    <button type="button" class="hub-tile" onclick="goTab('${tab}')">
      <span class="hub-ico" style="background:${bg};color:${fg}">${icon(ic)}</span>
      <b>${label}</b><small>${escapeHtml(sub[tab])}</small>
    </button>`).join('');
}
function renderAturPage() {
  renderHubTiles();
  const box = document.getElementById('aturList');
  if (!box) return;
  const me = getMe();
  document.getElementById('aturSub').textContent = me && me.peran ? `Masuk sebagai ${me.peran}` : 'Pengaturan aplikasi & data';
  box.innerHTML = ATUR_ITEMS.map(([id, ic, label, sub]) => `
    <button type="button" class="set-row${id === 'btnLogout' ? ' danger' : ''}" onclick="document.getElementById('${id}').click()">
      ${catIcon({ icon: ic, fg: id === 'btnLogout' ? '#e11d48' : '#2f6b4a' })}
      <span><b>${label}</b>${id === 'btnTeksBesar' ? `<small>${teksBesarOn() ? 'Aktif · tampilan diperbesar' : 'Mati · ketuk untuk memperbesar tampilan'}</small>` : (sub ? `<small>${sub}</small>` : '')}</span>${id === 'btnTeksBesar' ? `<span class="switch${teksBesarOn() ? ' on' : ''}" aria-hidden="true"></span>` : icon('chevron-right')}
    </button>`).join('') + `<div class="set-note">${document.getElementById('backupNote').innerHTML}</div>`;
}


// =====================================================================
// TAHAP 2: TAB LAPORAN
// Status surplus/defisit, saving rate, pemasukan per sumber, pengeluaran per
// kelompok, target vs realisasi, anggaran per kantong, rekap & tips otomatis,
// dan gambar laporan bulanan untuk dibagikan.
// =====================================================================
const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const INCOME_COLORS = ['#2f6b4a', '#e0a12b', '#c2410c', '#7c3aed', '#0e7490', '#be123c'];

function periodFlows(per) {
  const list = ((serverState && serverState.transactions) || []).filter(t => t.periode === per);
  const sum = a => a.reduce((x, t) => x + (Number(t.nominal) || 0), 0);
  // Isi ulang dana darurat = menabung; pemakaian dana darurat = pengeluaran (dicatat terpisah, di luar anggaran).
  const isTab = t => t.kantong === 'Tabungan Awal' || t.pos === DARURAT_ISI;
  // Pemasukan tambahan yang langsung masuk rekening Tabungan, dan transfer biasa dari rekening harian ke rekening
  // Tabungan, juga dihitung "ditabung" (bukan sisa uang).
  const tabAcc = new Set(((appState && appState.accounts) || []).filter(a => /tabungan/i.test(a.kategori)).map(a => a.nama));
  const langsung = list.filter(t => t.tipe === 'Pemasukan' && tabAcc.has(t.akunSumber));
  const pindah = list.filter(t => t.tipe === 'Transfer' && !isTab(t) && tabAcc.has(t.akunTujuan) && !tabAcc.has(t.akunSumber));
  const masuk = sum(list.filter(t => t.tipe === 'Pemasukan'));
  const konsumsi = sum(list.filter(t => t.tipe === 'Pengeluaran' && !isTab(t)));
  const tabungLangsung = sum(langsung) + sum(pindah);
  const tabung = sum(list.filter(isTab)) + tabungLangsung;
  const darurat = sum(list.filter(t => t.pos === DARURAT_PAKAI));
  const byPos = {};
  list.filter(t => t.tipe === 'Pengeluaran' && !isTab(t) && t.pos !== DARURAT_PAKAI).forEach(t => { byPos[t.pos] = (byPos[t.pos] || 0) + (Number(t.nominal) || 0); });
  const inc = {};
  list.filter(t => t.tipe === 'Pemasukan').forEach(t => { inc[t.pos] = (inc[t.pos] || 0) + (Number(t.nominal) || 0); });
  return { per, list, masuk, konsumsi, tabung, tabungLangsung, darurat, keluar: konsumsi + tabung, sisa: masuk - konsumsi - tabung, byPos, inc, has: list.length > 0 };
}

function savingLabel(r) {
  if (r >= 30) return { t: 'Sangat baik', c: '#2f6b4a' };
  if (r >= 20) return { t: 'Baik', c: '#4d8a5f' };
  if (r >= 10) return { t: 'Lumayan', c: '#e0a12b' };
  return { t: 'Perlu ditingkatkan', c: '#c2410c' };
}

function vsTxt(now, prev, goodUp) {
  if (!prev) return '<small class="vs">bulan lalu belum ada</small>';
  const pct = Math.round((now - prev) / Math.abs(prev) * 100);
  if (!pct) return '<small class="vs">sama dgn bulan lalu</small>';
  const good = goodUp ? pct > 0 : pct < 0;
  return `<small class="vs ${good ? 'good' : 'bad'}">${pct > 0 ? '▲' : '▼'} ${Math.abs(pct)}% vs bulan lalu</small>`;
}

function laporanData() {
  const d = (appState && appState.dashboard) || {};
  const now = periodFlows(selectedPeriode);
  const prev = periodFlows(shiftPeriode(selectedPeriode, -1));
  const save = now.masuk > 0 ? now.tabung / now.masuk * 100 : 0;
  const savePrev = prev.masuk > 0 ? prev.tabung / prev.masuk * 100 : null;
  const ks = (d.kantongSummary || []).filter(k => k.realisasi > 0).sort((a, b) => b.realisasi - a.realisasi);
  const incomeTarget = (appState.budgetItems || []).filter(b => /pemasukan/i.test(b.kantong) || /^gaji/i.test(b.pos)).reduce((a, b) => a + (b.anggaran || 0), 0);
  return { d, now, prev, save, savePrev, ks, incomeTarget };
}

function laporanRekap(L) {
  const { now, prev, ks, save } = L;
  const out = { pola: [], kebiasaan: [], tips: [] };
  if (now.masuk > 0 && ks.length) {
    const parts = ks.map(k => `<strong>${formatRp(Math.round(k.realisasi / now.masuk * 100000 / 1000) * 1000)}</strong> untuk ${escapeHtml(k.kantong)}`);
    const sisa100 = Math.max(0, Math.round(now.sisa / now.masuk * 100000 / 1000) * 1000);
    out.pola.push(`Dari setiap <strong>Rp100.000</strong> yang masuk, ${parts.join(', ')}, dan <strong>${formatRp(sisa100)}</strong> masih tersisa.`);
  }
  const pos = Object.entries(now.byPos).sort((a, b) => b[1] - a[1]);
  if (pos.length) {
    out.pola.push(`Pos paling besar: <strong>${escapeHtml(pos[0][0])}</strong> ${formatRp(pos[0][1])} (${Math.round(pos[0][1] / (now.konsumsi || 1) * 100)}% dari belanja)` +
      (pos[1] ? `, disusul <strong>${escapeHtml(pos[1][0])}</strong> ${formatRp(pos[1][1])}.` : '.'));
  }
  let up = null, down = null;
  if (prev.has) {
    const names = new Set([...Object.keys(now.byPos), ...Object.keys(prev.byPos)]);
    names.forEach(n => {
      const diff = (now.byPos[n] || 0) - (prev.byPos[n] || 0);
      if (diff > 0 && (!up || diff > up.diff)) up = { n, diff, pct: prev.byPos[n] ? Math.round(diff / prev.byPos[n] * 100) : null };
      if (diff < 0 && (!down || diff < down.diff)) down = { n, diff };
    });
    if (up) out.pola.push(`Dibanding bulan lalu, yang naik paling tajam <strong>${escapeHtml(up.n)}</strong> (+${formatRp(up.diff)}${up.pct !== null ? `, naik ${up.pct}%` : ''}).`);
    if (down) out.pola.push(`Yang berhasil direm: <strong>${escapeHtml(down.n)}</strong>, turun ${formatRp(-down.diff)} 👏`);
  }
  // Hari paling ramai belanja harian
  const daily = now.list.filter(t => t.tipe === 'Pengeluaran' && DAILY_KANTONG.indexOf(t.kantong) !== -1 && t.tanggal);
  const byDay = [0, 0, 0, 0, 0, 0, 0];
  daily.forEach(t => { byDay[dateFromIso(t.tanggal).getDay()] += Number(t.nominal) || 0; });
  const dTot = byDay.reduce((a, b) => a + b, 0);
  let topDay = -1;
  if (dTot > 0) {
    topDay = byDay.indexOf(Math.max(...byDay));
    out.kebiasaan.push(`Hari belanja paling ramai: <strong>${DAY_NAMES[topDay]}</strong>. ${Math.round(byDay[topDay] / dTot * 100)}% uang belanja & jajan keluar di hari itu.`);
  }
  // Setoran tabungan dekat gajian
  const gaji = now.list.filter(t => t.tipe === 'Pemasukan' && /gaji/i.test(t.pos) && t.tanggal).map(t => dateFromIso(t.tanggal));
  const setor = now.list.filter(t => t.kantong === 'Tabungan Awal' && t.tanggal);
  if (setor.length && gaji.length) {
    const near = setor.filter(t => { const d = dateFromIso(t.tanggal); return gaji.some(g => d >= g && (d - g) / DAY_MS <= 5); }).length;
    const pct = Math.round(near / setor.length * 100);
    out.kebiasaan.push(pct >= 80 ? `Kebiasaan bagus: <strong>${pct}%</strong> setoran tabungan dilakukan dalam 5 hari setelah gajian. Bayar diri sendiri dulu ✅`
      : `Baru <strong>${pct}%</strong> setoran tabungan dilakukan dalam 5 hari setelah gajian.`);
  }
  // Tips
  if (topDay !== -1 && byDay[topDay] / dTot >= 0.3) out.tips.push(`Sebelum belanja di hari ${DAY_NAMES[topDay]}, tulis daftar dulu dan bawa uang secukupnya.`);
  if (up && up.diff >= 100000) out.tips.push(`Cek lagi pos ${escapeHtml(up.n)}: naiknya karena kebutuhan atau keinginan? Kalau memang kebutuhan, naikkan anggarannya supaya realistis.`);
  const over = ((L.d.posSummary) || []).filter(b => b.kantong !== 'Tabungan Awal' && b.anggaran > 0 && b.realisasi > b.anggaran);
  if (over.length) out.tips.push(`${over.length} pos lewat anggaran (${over.slice(0, 2).map(b => escapeHtml(b.pos)).join(', ')}${over.length > 2 ? ', …' : ''}). Bahas di rapat bulanan berdua.`);
  if (now.masuk > 0 && save < 20) out.tips.push('Saving rate masih di bawah 20%. Coba setor tabungan begitu gajian masuk, sebelum uangnya terpakai belanja.');
  if (now.sisa > 0) out.tips.push(`Ada sisa ${formatRp(now.sisa)}. Pindahkan ke dana darurat atau target tabungan supaya tidak ikut terpakai.`);
  out.tips = out.tips.slice(0, 3);
  return out;
}

function renderLaporanPage() {
  const box = document.getElementById('lapStatus');
  if (!box || !appState) return;
  const L = laporanData();
  const { now, prev, save, savePrev, ks, incomeTarget, d } = L;
  document.getElementById('lapSub').textContent = `Periode ${selectedPeriode} · ${now.list.length} transaksi`;
  const surplus = now.sisa >= 0;
  box.innerHTML = `
    <div class="panel wide lap-status ${surplus ? 'plus' : 'minus'}">
      <div class="panel-title center">Status periode ini</div>
      <span class="badge-st">${surplus ? 'Surplus' : 'Defisit'}</span>
      <div class="st-big num">${surplus ? '+' : '-'}${formatRp(Math.abs(now.sisa))}</div>
      <div class="st-sub">${prev.has ? `Bulan lalu ${prev.sisa >= 0 ? 'surplus' : 'defisit'} ${formatRp(Math.abs(prev.sisa))}` : 'Belum ada data bulan lalu'}</div>
      ${now.tabungLangsung ? `<div class="st-tambah">💰 Ditabung termasuk <b class="num">${formatRp(now.tabungLangsung)}</b> pemasukan tambahan / setoran di luar anggaran</div>` : ''}
      ${now.darurat ? `<div class="st-darurat">🛟 Pengeluaran termasuk <b class="num">${formatRp(now.darurat)}</b> dari dana darurat (di luar anggaran bulanan)</div>` : ''}
      <div class="st-minis">
        <div><span>Pemasukan</span><strong class="num text-emerald">${formatRpShort(now.masuk)}</strong>${vsTxt(now.masuk, prev.masuk, true)}</div>
        <div><span>Pengeluaran</span><strong class="num text-rose">${formatRpShort(now.keluar)}</strong>${vsTxt(now.keluar, prev.keluar, false)}</div>
        <div><span>Sisa uang</span><strong class="num">${formatRpShort(now.sisa)}</strong>${vsTxt(now.sisa, prev.sisa, true)}</div>
      </div>
    </div>`;

  const lab = savingLabel(save);
  const withSisa = now.masuk > 0 && now.sisa > 0 ? (now.tabung + now.sisa) / now.masuk * 100 : null;
  document.getElementById('lapSaving').innerHTML = `
    <div class="panel wide">
      <div class="panel-row"><div class="panel-title">Saving rate</div><span class="sr-tag" style="background:${lab.c}">${lab.t}</span></div>
      <div class="sr-big num">${(Math.round(save * 10) / 10).toLocaleString('id-ID')}%</div>
      <div class="sr-scale"><i></i><i></i><i></i><i></i><i></i><b style="left:${Math.min(100, save / 50 * 100)}%"></b></div>
      <div class="sr-ticks"><span>0%</span><span>10%</span><span>20%</span><span>30%</span><span>40%</span><span>50%+</span></div>
      <p class="sr-txt">${now.masuk > 0 ? `${formatRp(now.tabung)} ditabung dari ${formatRp(now.masuk)} pemasukan. Patokan sehat minimal 20%.` : 'Belum ada pemasukan di periode ini.'}
        ${withSisa !== null ? ` Kalau sisa ${formatRp(now.sisa)} ikut ditabung, saving rate jadi ${(Math.round(withSisa * 10) / 10).toLocaleString('id-ID')}%.` : ''}
        ${savePrev !== null ? ` Bulan lalu ${(Math.round(savePrev * 10) / 10).toLocaleString('id-ID')}%.` : ''}</p>
    </div>`;

  const inc = Object.entries(now.inc).sort((a, b) => b[1] - a[1]);
  const incTot = inc.reduce((a, x) => a + x[1], 0);
  const ksTot = ks.reduce((a, k) => a + k.realisasi, 0);
  document.getElementById('lapDonuts').innerHTML = `
    <div class="panel">
      <div class="panel-title center">Pemasukan per sumber</div>
      <div class="donut-wrap">${donutSvg(inc.map(([, v], i) => ({ v, c: INCOME_COLORS[i % INCOME_COLORS.length] })), 118)}
        <div class="donut-mid"><strong class="num">${formatRpShort(incTot)}</strong><span>pemasukan</span></div></div>
      ${inc.slice(0, 4).map(([n, v], i) => `<div class="inc-row"><span class="dot" style="background:${INCOME_COLORS[i % INCOME_COLORS.length]}"></span><span class="nm">${escapeHtml(n)}</span><em>${Math.round(v / (incTot || 1) * 100)}%</em></div>`).join('') || '<div class="panel-empty">Belum ada pemasukan.</div>'}
    </div>
    <div class="panel">
      <div class="panel-title center">Pengeluaran per kelompok</div>
      <div class="donut-wrap">${donutSvg(ks.map(k => ({ v: k.realisasi, c: kantongStyle(k.kantong).fg })), 118)}
        <div class="donut-mid"><strong class="num">${formatRpShort(ksTot)}</strong><span>pengeluaran</span></div></div>
      ${ks.slice(0, 4).map(k => `<div class="inc-row"><span class="dot" style="background:${kantongStyle(k.kantong).fg}"></span><span class="nm">${escapeHtml(k.kantong)}</span><em>${Math.round(k.realisasi / (ksTot || 1) * 100)}%</em></div>`).join('') || '<div class="panel-empty">Belum ada pengeluaran.</div>'}
    </div>`;

  const kpi = d.kpi || {};
  const ring = (pct, color) => `<div class="ring" style="--p:${Math.max(0, Math.min(100, pct))};--c:${color}"><span class="num">${pct > 100 ? '100%+' : Math.round(pct) + '%'}</span></div>`;
  const tSisa = incomeTarget - (kpi.totalAlokasiGaji || 0);
  const pIn = incomeTarget > 0 ? now.masuk / incomeTarget * 100 : 0;
  const pOut = kpi.totalAlokasiGaji > 0 ? (kpi.totalRealisasiGaji || 0) / kpi.totalAlokasiGaji * 100 : 0;
  document.getElementById('lapTarget').innerHTML = `
    <div class="panel wide">
      <div class="panel-row"><div class="panel-title">Target vs realisasi</div><button type="button" class="pill-link" onclick="goTab('anggaran')">Ubah anggaran →</button></div>
      <div class="tv-grid">
        <div class="tv">${ring(pIn, '#2f6b4a')}<b>Pemasukan</b><span class="tag ${pIn >= 100 ? 'ok' : ''}">${incomeTarget ? (pIn >= 100 ? 'tercapai 🎉' : 'belum tercapai') : 'target belum ada'}</span>
          <strong class="num">${fmtMini(now.masuk)}</strong><small>target ${incomeTarget ? fmtMini(incomeTarget) : '-'}</small></div>
        <div class="tv">${ring(pOut, pOut > 100 ? '#be123c' : '#e0a12b')}<b>Anggaran</b><span class="tag ${pOut <= 100 ? 'ok' : 'bad'}">${pOut <= 100 ? 'terjaga' : 'lewat'}</span>
          <strong class="num">${fmtMini(kpi.totalRealisasiGaji || 0)}</strong><small>dari ${fmtMini(kpi.totalAlokasiGaji || 0)}</small></div>
        <div class="tv">${ring(tSisa > 0 ? Math.max(0, now.sisa) / tSisa * 100 : (now.sisa >= 0 ? 100 : 0), '#0e7490')}<b>Sisa uang</b><span class="tag ${now.sisa >= tSisa ? 'ok' : ''}">${now.sisa >= tSisa ? 'di atas target' : 'di bawah target'}</span>
          <strong class="num">${fmtMini(now.sisa)}</strong><small>target ${incomeTarget ? fmtMini(tSisa) : '-'}</small></div>
      </div>
    </div>`;

  const kGroups = (d.kantongSummary || []).filter(k => k.anggaran > 0 || k.realisasi > 0);
  const posS = d.posSummary || [];
  document.getElementById('lapBudget').innerHTML = !kGroups.length ? '' : `
    <div class="panel wide">
      <div class="panel-title">Anggaran vs realisasi</div>
      <div class="bv-total"><div><span>Total terpakai</span><strong class="num">${formatRp(kpi.totalRealisasiGaji || 0)}</strong><small>anggaran ${formatRp(kpi.totalAlokasiGaji || 0)}</small></div>
        <em class="num" style="color:${pOut > 100 ? 'var(--rose)' : 'var(--mustard)'}">${Math.round(pOut)}%</em></div>
      <div class="k-track big"><div style="width:${Math.min(100, pOut)}%;background:${pOut > 100 ? 'var(--rose)' : 'var(--mustard)'}"></div></div>
      <div class="bv-grid">${kGroups.map(k => {
        const p = k.anggaran > 0 ? k.realisasi / k.anggaran * 100 : 100;
        const col = p > 100 ? 'var(--rose)' : p >= 90 ? 'var(--mustard)' : 'var(--primary)';
        const nOver = posS.filter(b => b.kantong === k.kantong && b.anggaran > 0 && b.realisasi > b.anggaran).length;
        return `<div class="bv" onclick="goTab('anggaran')" role="button" tabindex="0">
          <div class="bv-top"><span class="dot" style="background:${kantongStyle(k.kantong).fg}"></span><b>${escapeHtml(k.kantong)}</b><em style="color:${col}">${Math.round(p)}%</em></div>
          <strong class="num" style="color:${col}">${formatRpShort(k.realisasi)}</strong><small>dari ${formatRpShort(k.anggaran)}${nOver ? ` · ${nOver} pos lewat` : ''}</small>
          <div class="k-track"><div style="width:${Math.min(100, p)}%;background:${col}"></div></div></div>`;
      }).join('')}</div>
    </div>`;

  const R = laporanRekap(L);
  const sec = (title, items) => items.length ? `<div class="rk-sec"><b>${title}</b>${items.map(t => `<p>${t}</p>`).join('')}</div>` : '';
  document.getElementById('lapRekap').innerHTML = (!R.pola.length && !R.kebiasaan.length) ? '' : `
    <div class="panel wide rekap">
      <div class="panel-title">📝 Rekap ${escapeHtml(selectedPeriode)}</div>
      ${sec('🔍 Pola pengeluaran', R.pola)}${sec('🛒 Kebiasaan belanja', R.kebiasaan)}
      ${R.tips.length ? `<div class="rk-sec tips"><b>💡 Tips</b>${R.tips.map(t => `<p>✅ ${t}</p>`).join('')}</div>` : ''}
    </div>`;
}

// ---------- Gambar laporan bulanan (bisa sembunyikan nominal) ----------
async function monthlyReportImage(hide) {
  const L = laporanData();
  const { now, save, ks } = L;
  const W = 1080, H = 1500;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  try { await document.fonts.ready; } catch (e) {}
  const F = "'Plus Jakarta Sans', -apple-system, sans-serif";
  const T = (t, x, y, size, weight, color, align) => { g.font = `${weight} ${size}px ${F}`; g.fillStyle = color; g.textAlign = align || 'left'; g.fillText(t, x, y); };
  const rr = (x, y, w, h, r, fill) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); };
  const money = v => hide ? '' : rpFull(v);
  g.fillStyle = '#24543a'; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(224,161,43,0.18)'; g.beginPath(); g.arc(W - 60, 80, 220, 0, Math.PI * 2); g.fill();
  T('MENCATAT UANG', 80, 110, 30, 800, '#f6c75a');
  rr(60, 150, W - 120, H - 260, 48, '#fffdf7');
  T('LAPORAN BULANAN', 120, 240, 28, 800, '#e0a12b');
  T(selectedPeriode, 120, 320, 72, 800, '#24543a');
  const plus = now.sisa >= 0;
  rr(120, 350, plus ? 210 : 200, 56, 28, plus ? '#e1eee3' : '#fde4e4');
  T(plus ? 'Surplus 🎉' : 'Defisit', 150, 389, 28, 800, plus ? '#2f6b4a' : '#be123c');
  // cincin saving rate
  const cx = 250, cy = 560, r = 110;
  g.lineWidth = 34; g.strokeStyle = '#efe6d0'; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#e0a12b'; g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, save / 100)); g.stroke();
  T(Math.round(save) + '%', cx, cy + 14, 52, 800, '#2a2a22', 'center');
  T('ditabung', cx, cy + 56, 24, 600, '#7a725f', 'center');
  const sisaPct = now.masuk > 0 ? Math.round(now.sisa / now.masuk * 100) : 0;
  T('SISA UANG', 440, 480, 26, 800, '#7a725f');
  T(hide ? `${sisaPct}% dari masuk` : rpFull(now.sisa), 440, 540, 50, 800, '#24543a');
  const bar = (y, label, val, max, color) => {
    T(label, 440, y, 26, 700, '#2a2a22');
    T(hide ? Math.round(val / (max || 1) * 100) + '%' : rpFull(val), W - 120, y, 26, 800, '#2a2a22', 'right');
    rr(440, y + 14, W - 560, 18, 9, '#efe6d0');
    rr(440, y + 14, Math.max(10, (W - 560) * Math.min(1, val / (max || 1))), 18, 9, color);
  };
  const mx = Math.max(now.masuk, now.keluar, 1);
  bar(610, 'Masuk', now.masuk, hide ? now.masuk || 1 : mx, '#2f6b4a');
  bar(680, 'Keluar', now.keluar, hide ? now.masuk || 1 : mx, '#e0a12b');
  // ke mana uangnya
  T('Ke mana uangnya?', 120, 820, 34, 800, '#2a2a22');
  const ksTot = ks.reduce((a, k) => a + k.realisasi, 0) || 1;
  let y = 880;
  ks.slice(0, 5).forEach(k => {
    g.fillStyle = kantongStyle(k.kantong).fg; g.beginPath(); g.arc(132, y - 9, 11, 0, Math.PI * 2); g.fill();
    T(k.kantong, 160, y, 28, 600, '#2a2a22');
    T(`${Math.round(k.realisasi / ksTot * 100)}%${hide ? '' : '  ·  ' + rpFull(k.realisasi)}`, W - 120, y, 28, 800, '#2a2a22', 'right');
    y += 54;
  });
  // kompak berdua
  const people = ['Istri', 'Suami'].map(o => now.list.filter(t => t.dicatatOleh === o).length);
  const tot = people[0] + people[1] || 1;
  y = Math.max(y + 30, 1180);
  T('👫 Kompak berdua', 120, y, 30, 800, '#2a2a22');
  T(`${now.list.length} catatan`, W - 120, y, 26, 700, '#7a725f', 'right');
  rr(120, y + 24, W - 240, 30, 15, '#2f6b4a');
  rr(120, y + 24, Math.max(30, (W - 240) * people[0] / tot), 30, 15, '#e0a12b');
  T(`Istri ${Math.round(people[0] / tot * 100)}%`, 140, y + 47, 22, 800, '#2a2a22');
  T(`Suami ${Math.round(people[1] / tot * 100)}%`, W - 140, y + 47, 22, 800, '#ffffff', 'right');
  T('Dicatat pakai Mencatat Uang 🌻', W / 2, H - 50, 28, 700, '#f6c75a', 'center');
  return await new Promise(res => c.toBlob(res, 'image/png'));
}

let repBlob = null;
async function refreshRepPreview() {
  repBlob = await monthlyReportImage(document.getElementById('repHide').checked);
  const img = document.getElementById('repImg');
  if (img.src) URL.revokeObjectURL(img.src);
  img.src = repBlob ? URL.createObjectURL(repBlob) : '';
}
async function openShareReport() {
  document.getElementById('shareRepModal').classList.add('open');
  await refreshRepPreview();
}
document.getElementById('repHide').addEventListener('change', refreshRepPreview);
document.getElementById('btnRepSave').addEventListener('click', () => {
  if (!repBlob) return;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(repBlob); a.download = `laporan-${selectedPeriode.toLowerCase().replace(' ', '-')}.png`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  showToast('Gambar disimpan');
});
document.getElementById('btnRepWa').addEventListener('click', async () => {
  if (!repBlob) return;
  const how = await shareOrDownload(repBlob, `laporan-${selectedPeriode.toLowerCase().replace(' ', '-')}.png`, 'Laporan ' + selectedPeriode);
  if (how === 'downloaded') showToast('Gambar diunduh. Kirim lewat WhatsApp dari galeri.');
});


// =====================================================================
// TAHAP 3: TABUNGAN & ASET
// =====================================================================
const EMAS_MEREK = ['Antam', 'Galeri 24', 'UBS', 'Perhiasan', 'Emas digital', 'Lainnya'];
const VALAS_LIST = ['SAR', 'USD', 'SGD', 'MYR', 'EUR', 'JPY', 'AUD', 'CNY'];
const VALAS_NAMA = { SAR: 'Riyal Saudi', USD: 'Dolar Amerika', SGD: 'Dolar Singapura', MYR: 'Ringgit Malaysia', EUR: 'Euro', JPY: 'Yen Jepang', AUD: 'Dolar Australia', CNY: 'Yuan Tiongkok' };
const INVEST_JENIS = ['Deposito', 'Reksa Dana Pasar Uang', 'Reksa Dana lainnya', 'SBN', 'Saham', 'Lainnya'];
const INVEST_COLORS = ['#2f6b4a', '#7a5c2e', '#c2410c', '#6aa27b', '#0e7490', '#7c3aed'];
let asetJenis = 'emas';

function hargaData() {
  const h = (appState && appState.harga) || {};
  return { emas: h.emas || {}, kurs: h.kurs || {}, selisihJual: h.selisihJual === undefined ? 1.5 : h.selisihJual, diubah: h.diubah || '' };
}
function asetList(jenis) { return ((appState && appState.aset) || []).filter(a => !jenis || a.jenis === jenis); }

// Nilai satu aset hari ini; tanpa harga/kurs → pakai modal (dan ditandai).
function asetValue(a) {
  const h = hargaData();
  if (a.jenis === 'investasi') return { v: a.nilai || a.modal, priced: true };
  if (a.jenis === 'emas') {
    const price = h.emas[a.rincian] || null;
    const murni = a.jumlah * (a.kadar || 24) / 24;
    return price ? { v: Math.round(murni * price), priced: true, murni } : { v: a.modal, priced: false, murni };
  }
  const kurs = h.kurs[a.rincian] || null;
  return kurs ? { v: Math.round(a.jumlah * kurs * (1 - h.selisihJual / 100)), priced: true } : { v: a.modal, priced: false };
}
function asetTotals(jenis) {
  const list = asetList(jenis);
  const nilai = list.reduce((x, a) => x + asetValue(a).v, 0);
  const modal = list.reduce((x, a) => x + (a.modal || 0), 0);
  return { list, nilai, modal, untung: nilai - modal };
}
function asetForTarget(nama) {
  const key = String(nama || '').trim().toLowerCase();
  if (!key) return 0;
  return asetList().filter(a => String(a.tujuan || '').trim().toLowerCase() === key).reduce((x, a) => x + asetValue(a).v, 0);
}

// Kekayaan bersih per periode (perkiraan): saldo rekening dihitung mundur dari saldo
// sekarang dengan arus transaksi; aset lama memakai modal, periode ini memakai nilai kini.
function netWorthHistory() {
  const txs = (serverState && serverState.transactions) || [];
  const accNames = new Set((appState.accounts || []).map(a => a.nama));
  const kas = (appState.dashboard && appState.dashboard.kpi && appState.dashboard.kpi.totalSeluruhRekening) || 0;
  const effect = t => {
    const n = Number(t.nominal) || 0;
    if (t.tipe === 'Pemasukan') return n;
    if (t.tipe === 'Transfer' && accNames.has(t.akunTujuan)) return 0;
    return -n;
  };
  const cur = periodeBuku(isoOf(startOfToday()));
  const out = [];
  for (let i = 11; i >= 0; i--) {
    const per = shiftPeriode(cur, -i);
    const range = periodeRange(per);
    if (!range) continue;
    const endIso = isoOf(range.end);
    const later = txs.filter(t => t.tanggal && t.tanggal > endIso).reduce((x, t) => x + effect(t), 0);
    const assets = asetList().filter(a => !a.tanggal || a.tanggal <= endIso).reduce((x, a) => x + (i === 0 ? asetValue(a).v : (a.modal || 0)), 0);
    const hasData = i === 0 || txs.some(t => t.periode === per) || asetList().some(a => a.tanggal && a.tanggal <= endIso);
    out.push({ per, total: kas - (i === 0 ? 0 : later) + assets - utangTotals().sisa, hasData });
  }
  return out.filter((x, i, arr) => x.hasData || arr.slice(0, i).some(y => y.hasData));
}

function targetEmoji(nama) {
  const n = String(nama || '').toLowerCase();
  const map = [[/darurat/, '🛟'], [/sekolah|pendidikan|kuliah|sd|smp|sma|pondok/, '🎓'], [/pensiun/, '🌅'], [/umroh|umrah|haji/, '🕋'],
    [/qurban|kurban/, '🐑'], [/liburan|wisata/, '🏖️'], [/ramadhan|lebaran|mudik/, '🌙'], [/rumah|renovasi/, '🏠'], [/motor|mobil|kendaraan/, '🚗'], [/nikah|walimah/, '💍']];
  const hit = map.find(([re]) => re.test(n));
  return hit ? hit[1] : '🎯';
}

function renderTabunganPage() {
  const hero = document.getElementById('tbHero');
  if (!hero || !appState || !appState.dashboard) return;
  const kpi = appState.dashboard.kpi || {};
  const accs = appState.accounts || [];
  const inv = asetTotals('investasi'), emas = asetTotals('emas'), valas = asetTotals('valas');
  const accSum = re => accs.filter(a => re.test(String(a.kategori || ''))).reduce((x, a) => x + Math.max(0, a.saldoAkhir || 0), 0);
  const tabungan = accSum(/tabungan/i), invRek = accSum(/investasi/i);
  const siap = accs.reduce((x, a) => x + Math.max(0, a.saldoAkhir || 0), 0) - tabungan - invRek;
  const harta = siap + tabungan + invRek + inv.nilai + emas.nilai + valas.nilai;
  const targets = appState.targets || [];
  const full = targets.filter(t => { const acc = accs.find(a => a.nama === t.rekening); return t.nominal > 0 && ((acc ? Math.max(0, acc.saldoAkhir) : 0) + asetForTarget(t.nama)) >= t.nominal; }).length;
  hero.innerHTML = `
    <div class="hero home-hero">
      <div class="hero-greet">💛 Harta keluarga</div>
      <div class="hero-label">PER ${escapeHtml(selectedPeriode)}</div>
      <div class="hero-value num">${formatRp(harta)}</div>
      <div class="hero-badges">
        <span class="hb">${icon('target')} ${full}/${targets.length} tujuan penuh</span>
        <span class="hb">${icon('piggy-bank')} ${formatRpShort(kpi.tabunganPeriode || 0)} ditabung</span>
        ${inv.list.length ? `<span class="hb">${icon('trending-up')} ${inv.untung >= 0 ? '+' : ''}${formatRpShort(inv.untung)} investasi</span>` : ''}
      </div>
    </div>`;

  const parts = [
    { k: 'Siap pakai', v: siap, c: '#6aa27b' }, { k: 'Tabungan', v: tabungan, c: '#e0a12b' },
    { k: 'Investasi', v: invRek + inv.nilai, c: '#2f6b4a' }, { k: 'Emas', v: emas.nilai, c: '#c9a227' }, { k: 'Valas', v: valas.nilai, c: '#0e7490' }
  ].filter(x => x.v > 0);
  document.getElementById('tbWhere').innerHTML = !parts.length ? '' : `
    <div class="panel wide">
      <div class="panel-title center">Uang keluarga disimpan di mana?</div>
      <div class="donut-wrap">${donutSvg(parts.map(x => ({ v: x.v, c: x.c })), 150)}
        <div class="donut-mid"><span>total</span><strong class="num">${formatRpShort(harta)}</strong></div></div>
      <div class="where-grid">${parts.map(x => `<div class="where"><span class="dot" style="background:${x.c}"></span><b>${x.k}</b><em>${Math.round(x.v / (harta || 1) * 100)}%</em><small class="num">${formatRpShort(x.v)}</small></div>`).join('')}</div>
    </div>`;

  const hist = netWorthHistory();
  const hmax = Math.max(1, ...hist.map(h => h.total));
  const first = hist.find(h => h.hasData) || hist[0];
  const delta = hist.length ? hist[hist.length - 1].total - first.total : 0;
  document.getElementById('tbNet').innerHTML = hist.length < 2 ? '' : `
    <div class="panel wide">
      <div class="panel-title center">Kekayaan bersih</div>
      <div class="nw-big num">${formatRp(hist[hist.length - 1].total)}</div>
      <div class="nw-delta ${delta >= 0 ? 'good' : 'bad'}">${delta >= 0 ? '▲' : '▼'} ${formatRp(Math.abs(delta))} sejak ${escapeHtml(first.per)}</div>
      <div class="nw-bars">${hist.map((h, i) => `<div class="nw-b${i === hist.length - 1 ? ' now' : ''}"><i style="height:${Math.max(3, Math.round(Math.max(0, h.total) / hmax * 100))}%"></i><span>${h.per.split(' ')[0]}</span></div>`).join('')}</div>
      <p class="pay-note">Perkiraan: saldo rekening dihitung mundur dari transaksi; aset bulan lalu memakai harga beli. Sisa utang saat ini dikurangkan dari setiap periode.</p>
    </div>`;

  // Investasi
  const byJenis = {};
  inv.list.forEach(a => { const k = a.rincian || 'Lainnya'; byJenis[k] = (byJenis[k] || 0) + asetValue(a).v; });
  const jenisList = Object.entries(byJenis).sort((a, b) => b[1] - a[1]);
  const pct = (x, y) => y ? (Math.round(x / y * 1000) / 10).toLocaleString('id-ID') : '0';
  document.getElementById('tbInvest').innerHTML = `
    <div class="panel wide aset-sec">
      <div class="panel-row"><div class="panel-title">📈 Investasi</div><button type="button" class="pill-link" onclick="openAset('investasi')">+ Catat</button></div>
      ${inv.list.length ? `
        <div class="as-big num">${formatRp(inv.nilai)}</div>
        <div class="as-gain ${inv.untung >= 0 ? 'good' : 'bad'}">${inv.untung >= 0 ? '▲' : '▼'} ${formatRp(Math.abs(inv.untung))} (${inv.untung >= 0 ? '+' : '-'}${pct(Math.abs(inv.untung), inv.modal)}%)</div>
        <div class="stackbar">${jenisList.map(([, v], i) => `<i style="width:${v / inv.nilai * 100}%;background:${INVEST_COLORS[i % INVEST_COLORS.length]}"></i>`).join('')}</div>
        <div class="where-grid">${jenisList.map(([k, v], i) => `<div class="where"><span class="dot" style="background:${INVEST_COLORS[i % INVEST_COLORS.length]}"></span><b>${escapeHtml(k)}</b><em>${Math.round(v / inv.nilai * 100)}%</em></div>`).join('')}</div>
        <div class="mv"><span>Modal</span><div class="k-track"><div style="width:${Math.min(100, inv.modal / Math.max(inv.modal, inv.nilai) * 100)}%;background:#b9a98a"></div></div><b class="num">${formatRpShort(inv.modal)}</b></div>
        <div class="mv"><span>Nilai</span><div class="k-track"><div style="width:${Math.min(100, inv.nilai / Math.max(inv.modal, inv.nilai) * 100)}%;background:#2f6b4a"></div></div><b class="num">${formatRpShort(inv.nilai)}</b></div>
        ${asetRows(inv.list)}`
      : `<div class="panel-empty">Catat deposito, reksa dana, SBN, atau saham. Perbarui nilainya sesekali supaya untung/ruginya kelihatan.</div>`}
    </div>`;

  // Emas
  const h = hargaData();
  const gram = emas.list.reduce((x, a) => x + asetValue(a).murni, 0);
  document.getElementById('tbEmas').innerHTML = `
    <div class="panel wide aset-sec">
      <div class="panel-row"><div class="panel-title">🪙 Emas</div><button type="button" class="pill-link" onclick="openAset('emas')">+ Catat beli</button></div>
      ${emas.list.length ? `
        <div class="as-sub">Nilai kalau dijual hari ini</div>
        <div class="as-big num">${formatRp(emas.nilai)}</div>
        ${emas.list.some(a => !asetValue(a).priced) ? `<div class="as-gain">Isi harga buyback untuk melihat nilai jual</div>`
          : `<div class="as-gain ${emas.untung >= 0 ? 'good' : 'bad'}">${emas.untung >= 0 ? '▲ Untung' : '▼ Rugi'} ${formatRp(Math.abs(emas.untung))} · ${pct(Math.abs(emas.untung), emas.modal)}%</div>`}
        <div class="as-pair"><div><span>Total emas murni</span><b class="num">${(Math.round(gram * 100) / 100).toLocaleString('id-ID')} gr</b></div><div><span>Modal beli</span><b class="num">${formatRp(emas.modal)}</b></div></div>
        ${asetRows(emas.list)}` : `<div class="panel-empty">Catat emas batangan, perhiasan, atau emas digital.</div>`}
      <div class="price-row">${EMAS_MEREK.filter(m => m !== 'Lainnya').map(m => `<button type="button" class="price-chip${h.emas[m] ? '' : ' empty'}" onclick="openHarga()"><b>${m}</b><span class="num">${h.emas[m] ? formatRpShort(h.emas[m]) + '/gr' : 'belum diisi'}</span></button>`).join('')}</div>
    </div>`;

  // Valas
  const byCur = {};
  valas.list.forEach(a => { (byCur[a.rincian] = byCur[a.rincian] || { jumlah: 0, nilai: 0, modal: 0, n: 0 }); const b = byCur[a.rincian]; b.jumlah += a.jumlah; b.nilai += asetValue(a).v; b.modal += a.modal; b.n++; });
  const noKurs = Object.keys(byCur).filter(k => !h.kurs[k]);
  document.getElementById('tbValas').innerHTML = `
    <div class="panel wide aset-sec">
      <div class="panel-row"><div class="panel-title">💱 Valas</div><button type="button" class="pill-link" onclick="openAset('valas')">+ Catat beli</button></div>
      ${valas.list.length ? `
        <div class="as-sub">Nilai kalau ditukar hari ini</div>
        <div class="as-big num">${noKurs.length ? '—' : formatRp(valas.nilai)}</div>
        ${noKurs.length ? `<div class="as-gain">Kurs ${noKurs.join(', ')} belum diisi</div>` : `<div class="as-gain ${valas.untung >= 0 ? 'good' : 'bad'}">${valas.untung >= 0 ? '▲ Untung' : '▼ Rugi'} kurs ${formatRp(Math.abs(valas.untung))}</div>`}
        <div class="as-pair"><div><span>Modal beli</span><b class="num">${formatRp(valas.modal)}</b></div><div><span>Selisih tukar</span><b class="num">${String(h.selisihJual).replace('.', ',')}%</b></div></div>
        ${Object.entries(byCur).map(([k, b]) => `
          <div class="mini-tx" onclick="openHarga()" role="button" tabindex="0">
            <div class="cur">${k}</div>
            <div class="mt-main"><div class="tx-name num">${k} ${b.jumlah.toLocaleString('id-ID')}</div><div class="tx-meta">${VALAS_NAMA[k] || k} · ${b.n} catatan</div></div>
            <div class="mt-amt num">${h.kurs[k] ? formatRp(b.nilai) : '<small>kurs belum ada</small>'}</div>
          </div>`).join('')}
        ${asetRows(valas.list)}` : `<div class="panel-empty">Catat riyal untuk umroh, dolar untuk sekolah, dan lainnya.</div>`}
      <button type="button" class="btn btn-secondary btn-sm" style="margin-top:10px" onclick="openHarga()">${icon('refresh-cw')} Perbarui harga emas &amp; kurs</button>
      ${h.diubah ? `<div class="as-sub" style="margin-top:6px">Harga terakhir diperbarui ${fmtTglLong(h.diubah)}</div>` : ''}
    </div>`;
}

function asetRows(list) {
  return `<div class="as-list">${list.slice().sort((a, b) => asetValue(b).v - asetValue(a).v).map(a => {
    const v = asetValue(a);
    const g = v.v - (a.modal || 0);
    const detail = a.jenis === 'emas' ? `${a.rincian} · ${a.jumlah.toLocaleString('id-ID')} gr${a.kadar && a.kadar < 24 ? ` ${a.kadar}K` : ''}`
      : a.jenis === 'valas' ? `${a.rincian} ${a.jumlah.toLocaleString('id-ID')}` : a.rincian;
    return `<div class="as-row" onclick="openAset('${a.jenis}','${escapeHtml(a.id)}')" role="button" tabindex="0">
      <div class="mt-main"><div class="tx-name">${escapeHtml(a.nama)}</div><div class="tx-meta">${escapeHtml(detail)}${a.tujuan ? ' · 🎯 ' + escapeHtml(a.tujuan) : ''}</div></div>
      <div class="as-val"><b class="num">${formatRp(v.v)}</b>${v.priced ? `<small class="num ${g >= 0 ? 'text-emerald' : 'text-rose'}">${g >= 0 ? '+' : '-'}${formatRpShort(Math.abs(g))}</small>` : '<small>harga belum ada</small>'}</div>
    </div>`;
  }).join('')}</div>`;
}

function openAset(jenis, id) {
  const a = id ? asetList().find(x => x.id === id) : null;
  asetJenis = a ? a.jenis : (jenis || 'emas');
  document.getElementById('asId').value = a ? a.id : '';
  document.getElementById('asetTitle').textContent = a ? 'Ubah aset' : 'Catat aset';
  document.getElementById('btnAsetDelete').classList.toggle('hidden', !a);
  document.querySelectorAll('[data-aset]').forEach(b => { b.disabled = Boolean(a); });
  renderAsetFields(a);
  document.getElementById('asetModal').classList.add('open');
}

function renderAsetFields(a) {
  document.querySelectorAll('[data-aset]').forEach(b => b.classList.toggle('active', b.dataset.aset === asetJenis));
  const opt = (list, sel, label) => list.map(x => `<option value="${x}" ${x === sel ? 'selected' : ''}>${label ? label(x) : x}</option>`).join('');
  const money = (id, lbl, v, full) => `<div class="form-group${full ? ' full' : ''}"><label for="${id}">${lbl}</label><div class="amount-wrap"><span>Rp</span><input type="text" id="${id}" class="num money-input" inputmode="numeric" autocomplete="off" placeholder="0" value="${v ? formatMoneyInput(v) : ''}"/></div></div>`;
  const targets = (appState.targets || []).map(t => t.nama);
  const me = getMe();
  let html = '';
  if (asetJenis === 'investasi') {
    html += `<div class="form-group full"><label for="asNama">Nama</label><input type="text" id="asNama" class="input" placeholder="Contoh: Deposito BSI 12 bln" value="${a ? escapeHtml(a.nama) : ''}"/></div>
      <div class="form-group full"><label for="asRincian">Jenis</label><select id="asRincian" class="select">${opt(INVEST_JENIS, a ? a.rincian : 'Deposito')}</select></div>
      ${money('asModal', 'Modal (uang yang dimasukkan)', a && a.modal, true)}${money('asNilai', 'Nilai sekarang', a && a.nilai, true)}`;
  } else if (asetJenis === 'emas') {
    html += `<div class="form-group full"><label for="asNama">Nama</label><input type="text" id="asNama" class="input" placeholder="Contoh: Antam 10 gr" value="${a ? escapeHtml(a.nama) : ''}"/></div>
      <div class="form-group"><label for="asRincian">Merek / jenis</label><select id="asRincian" class="select">${opt(EMAS_MEREK, a ? a.rincian : 'Antam')}</select></div>
      <div class="form-group"><label for="asKadar">Kadar (karat)</label><input type="number" id="asKadar" class="input num" min="1" max="24" value="${a ? a.kadar : 24}"/></div>
      <div class="form-group full"><label for="asJumlah">Berat (gram)</label><input type="number" id="asJumlah" class="input num" inputmode="decimal" min="0" step="0.01" value="${a ? a.jumlah : ''}" placeholder="0"/></div>
      ${money('asModal', 'Harga beli (total)', a && a.modal, true)}`;
  } else {
    html += `<div class="form-group"><label for="asRincian">Mata uang</label><select id="asRincian" class="select">${opt(VALAS_LIST, a ? a.rincian : 'SAR', x => `${x} · ${VALAS_NAMA[x]}`)}</select></div>
      <div class="form-group"><label for="asJumlah">Jumlah</label><input type="number" id="asJumlah" class="input num" inputmode="decimal" min="0" step="0.01" value="${a ? a.jumlah : ''}" placeholder="0"/></div>
      <div class="form-group full"><label for="asNama">Keterangan</label><input type="text" id="asNama" class="input" placeholder="Contoh: Beli riyal untuk umroh" value="${a ? escapeHtml(a.nama) : ''}"/></div>
      ${money('asModal', 'Rupiah yang dipakai', a && a.modal, true)}`;
  }
  html += `<div class="form-group"><label for="asTanggal">Tanggal</label><input type="date" id="asTanggal" class="input" value="${a ? a.tanggal : isoOf(startOfToday())}"/></div>
    <div class="form-group"><label for="asOleh">Milik</label><select id="asOleh" class="select">${opt(['Suami', 'Istri', 'Bersama'], a ? (a.dicatatOleh || 'Bersama') : (me && me.peran) || 'Bersama')}</select></div>
    <div class="form-group full"><label for="asTujuan">Untuk impian (opsional)</label><select id="asTujuan" class="select"><option value="">— tidak ditandai —</option>${opt(targets, a ? a.tujuan : '')}</select></div>`;
  document.getElementById('asFields').innerHTML = html;
  document.querySelectorAll('#asFields .money-input').forEach(el => {
    el.addEventListener('input', () => { el.value = el.value.trim() === '' ? '' : formatMoneyInput(parseMoney(el.value)); });
  });
}

document.querySelectorAll('[data-aset]').forEach(b => b.addEventListener('click', () => { asetJenis = b.dataset.aset; renderAsetFields(null); }));
document.getElementById('asetForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const val = id => { const el = document.getElementById(id); return el ? el.value : ''; };
  const payload = {
    id: val('asId') || newRequestId().replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32),
    jenis: asetJenis, nama: val('asNama').trim(), rincian: val('asRincian'),
    jumlah: parseFloat(String(val('asJumlah')).replace(',', '.')) || 0, kadar: parseFloat(val('asKadar')) || 24,
    modal: document.getElementById('asModal') ? getMoney('asModal') : 0,
    nilai: document.getElementById('asNilai') ? getMoney('asNilai') : 0,
    tanggal: val('asTanggal'), tujuan: val('asTujuan'), dicatatOleh: val('asOleh')
  };
  if (asetJenis === 'valas' && !payload.nama) payload.nama = `${payload.rincian} ${payload.jumlah}`;
  if (!payload.nama) { showToast('Isi nama aset dulu.', true); return; }
  simpleWrite('saveAset', payload, 'Menyimpan aset...', 'Aset tersimpan', 'asetModal');
});
document.getElementById('btnAsetDelete').addEventListener('click', () => {
  const id = document.getElementById('asId').value;
  const a = asetList().find(x => x.id === id);
  if (!a || !confirm(`Hapus "${a.nama}"?`)) return;
  simpleWrite('deleteAset', { id }, 'Menghapus aset...', 'Aset dihapus', 'asetModal');
});

function openHarga() {
  const h = hargaData();
  const cur = Array.from(new Set(['SAR', 'USD', ...asetList('valas').map(a => a.rincian)]));
  const field = (key, lbl, v) => `<div class="form-group"><label>${lbl}</label><div class="amount-wrap sm"><span>Rp</span><input type="text" data-hk="${key}" class="num money-input" inputmode="numeric" autocomplete="off" placeholder="0" value="${v ? formatMoneyInput(v) : ''}"/></div></div>`;
  document.getElementById('hgEmas').innerHTML = EMAS_MEREK.filter(m => m !== 'Lainnya').map(m => field('emas:' + m, m === 'Perhiasan' ? 'Perhiasan (per gr murni)' : m, h.emas[m])).join('') + field('emas:Lainnya', 'Lainnya', h.emas.Lainnya);
  document.getElementById('hgKurs').innerHTML = cur.map(k => field('kurs:' + k, `${k} · ${VALAS_NAMA[k] || ''}`, h.kurs[k])).join('');
  document.getElementById('hgSelisih').value = h.selisihJual;
  document.querySelectorAll('#hargaForm .money-input').forEach(el => {
    el.addEventListener('input', () => { el.value = el.value.trim() === '' ? '' : formatMoneyInput(parseMoney(el.value)); });
  });
  document.getElementById('hargaModal').classList.add('open');
}
document.getElementById('hargaForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const emas = {}, kurs = {};
  document.querySelectorAll('#hargaForm [data-hk]').forEach(el => {
    const [grp, key] = el.dataset.hk.split(':');
    const v = parseMoney(el.value);
    if (v > 0) (grp === 'emas' ? emas : kurs)[key] = v;
  });
  simpleWrite('saveHarga', { emas, kurs, selisihJual: parseFloat(String(document.getElementById('hgSelisih').value).replace(',', '.')) || 0 },
    'Menyimpan harga...', 'Harga emas & kurs tersimpan', 'hargaModal');
});


// =====================================================================
// TAHAP 4: UTANG & PIUTANG
// =====================================================================
let calcTab = 'cicilan';
let calcLast = null;

function utangList() { return (appState && appState.utang) || []; }
function utangInfo(u) {
  const sisa = Math.max(0, u.total - u.dibayar);
  const pct = u.total > 0 ? Math.min(100, Math.round(u.dibayar / u.total * 100)) : 0;
  const bulan = u.cicilan > 0 ? Math.ceil(sisa / u.cicilan) : null;
  const t = startOfToday();
  const lunas = bulan !== null && sisa > 0 ? new Date(t.getFullYear(), t.getMonth() + bulan - (u.hari && t.getDate() <= u.hari ? 1 : 0), 1) : null;
  let next = null;
  if (u.hari && sisa > 0) {
    next = new Date(t.getFullYear(), t.getMonth(), Math.min(u.hari, 28));
    if (next < t) next = new Date(t.getFullYear(), t.getMonth() + 1, Math.min(u.hari, 28));
  }
  return { sisa, pct, bulan, lunas, next };
}
function utangTotals() {
  const list = utangList();
  const aktif = list.filter(u => u.total > u.dibayar);
  return {
    list, aktif,
    sisa: aktif.reduce((x, u) => x + (u.total - u.dibayar), 0),
    cicilan: aktif.reduce((x, u) => x + (u.cicilan || 0), 0),
    total: list.reduce((x, u) => x + u.total, 0),
    dibayar: list.reduce((x, u) => x + Math.min(u.total, u.dibayar), 0)
  };
}
function familyAssets() {
  const accs = (appState && appState.accounts) || [];
  return accs.reduce((x, a) => x + Math.max(0, a.saldoAkhir || 0), 0) + asetTotals('investasi').nilai + asetTotals('emas').nilai + asetTotals('valas').nilai;
}

function renderUtangPage() {
  const box = document.getElementById('utangBox');
  if (!box || !appState || !appState.dashboard) return;
  const T = utangTotals();
  const groups = talGroups();
  const piutang = groups.reduce((a, g) => a + g.total, 0);
  const aset = familyAssets();
  const ratio = aset > 0 ? T.sisa / aset * 100 : (T.sisa > 0 ? 100 : 0);
  const lvl = ratio < 30 ? { t: 'Sehat', c: 'var(--primary)', m: 'Utangnya masih aman. Pertahankan ya 🌻' } : ratio < 50 ? { t: 'Waspada', c: 'var(--mustard)', m: 'Mulai berat. Hindari utang baru dulu.' } : { t: 'Berbahaya', c: 'var(--rose)', m: 'Utang terlalu besar dibanding aset. Fokus melunasi.' };
  const masuk = (appState.dashboard.kpi || {}).pemasukanPeriode || 0;
  const dti = masuk > 0 ? T.cicilan / masuk * 100 : null;
  const paidPct = T.total > 0 ? Math.round(T.dibayar / T.total * 100) : 0;
  const kpi = appState.dashboard.kpi || {};
  box.innerHTML = `
    <div class="hero home-hero">
      <div class="hero-label">SISA UTANG SAYA</div>
      <div class="hero-value num">${formatRp(T.sisa)}</div>
      <div class="hero-badges">${T.cicilan ? `<span class="hb">${icon('calendar')} cicilan ${formatRp(T.cicilan)}/bln</span>` : `<span class="hb">${icon('shield-check')} tidak ada cicilan aktif</span>`}</div>
      <div class="hero-minis two">
        <div class="hm in" onclick="openTalangan()" role="button" tabindex="0"><span>Piutang belum kembali</span><strong class="num">${fmtMini(piutang)}</strong></div>
        <div class="hm all"><span>Uang siap pakai</span><strong class="num">${fmtMini(kpi.totalSeluruhRekening || 0)}</strong></div>
      </div>
    </div>
    <div class="panel wide ratio">
      <div class="ring" style="--p:${Math.min(100, ratio)};--c:${lvl.c}"><span class="num">${Math.round(ratio)}%</span></div>
      <div class="ratio-txt">
        <div class="panel-title">Rasio utang terhadap aset</div>
        <span class="sr-tag" style="background:${lvl.c}">${lvl.t}</span>
        <p>Patokan sehat di bawah 30%.${T.total ? ` Dari semua utang, ${paidPct}% sudah dibayar.` : ''}${dti !== null && T.cicilan ? ` Cicilan = ${Math.round(dti)}% dari pemasukan periode ini (aman ≤ 30%).` : ''}</p>
      </div>
      <div class="ratio-msg" style="border-color:${lvl.c}">${lvl.m}</div>
    </div>
    <div class="panel-row" style="margin:6px 2px 10px"><div class="panel-title">💳 Utang &amp; cicilan · yang harus dibayar</div><button type="button" class="pill-link" onclick="openUtang()">+ Tambah</button></div>
    ${T.list.length ? T.list.map(u => {
      const I = utangInfo(u);
      return `<div class="panel wide debt" onclick="this.classList.toggle('open')" role="button" tabindex="0">
        <div class="debt-top">
          <div class="ring sm" style="--p:${I.pct};--c:${I.sisa ? 'var(--rose)' : 'var(--primary)'}"><span class="num">${I.pct}%</span></div>
          <div class="mt-main"><div class="tx-name">${escapeHtml(u.nama)}</div>
            <div class="tx-meta">${I.sisa ? `sisa ${formatRpShort(I.sisa)}${I.lunas ? ` · 🏁 ${MONTHS_ID[I.lunas.getMonth()]} ${I.lunas.getFullYear()}` : ''}` : 'Lunas 🎉'}</div></div>
          <div class="as-val"><b class="num">${I.pct}%</b><small>lunas</small></div>
        </div>
        <div class="debt-more">
          <div class="as-pair"><div><span>Total</span><b class="num">${formatRp(u.total)}</b></div><div><span>Sudah dibayar</span><b class="num">${formatRp(u.dibayar)}</b></div></div>
          <div class="as-pair"><div><span>Cicilan</span><b class="num">${u.cicilan ? formatRp(u.cicilan) + '/bln' : '-'}</b></div><div><span>Jatuh tempo</span><b>${I.next ? fmtTgl(I.next) : (u.hari ? 'tgl ' + u.hari : '-')}</b></div></div>
          ${u.pemberi ? `<div class="tx-meta">Pemberi: ${escapeHtml(u.pemberi)}${u.bunga ? ` · bunga ${String(u.bunga).replace('.', ',')}% ${escapeHtml(u.jenisBunga || '')}` : ''}</div>` : ''}
          <div class="debt-act">
            <button type="button" class="btn btn-secondary btn-sm" onclick="event.stopPropagation();openUtang('${escapeHtml(u.id)}')">Ubah</button>
            ${I.sisa ? `<button type="button" class="btn btn-primary btn-sm" onclick="event.stopPropagation();openBayar('${escapeHtml(u.id)}')">Bayar cicilan</button>` : ''}
          </div>
        </div>
      </div>`;
    }).join('') : `<div class="quick-empty">Belum ada utang yang dicatat. Alhamdulillah 🌻</div>`}
    <div class="panel-row" style="margin:16px 2px 10px"><div class="panel-title">🤲 Piutang · orang lain berutang ke saya</div><button type="button" class="pill-link" onclick="openTalangan()">Kelola →</button></div>
    ${groups.length ? `<div class="list-card">${groups.map(g => `
      <div class="mini-tx" onclick="openTalangan()" role="button" tabindex="0">
        ${catIcon({ icon: 'handshake', fg: '#7c3aed' })}
        <div class="mt-main"><div class="tx-name">${escapeHtml(g.untuk)}</div><div class="tx-meta">${g.items.length} catatan · sejak ${g.items[0].tanggal ? fmtTgl(dateFromIso(g.items[0].tanggal)) : '-'}</div></div>
        <div class="mt-amt num">${formatRp(g.total)}</div>
      </div>`).join('')}</div>`
      : `<div class="quick-empty">Tidak ada piutang. Saat membayarkan sesuatu untuk orang lain, centang <strong>Talangan</strong> di form catat.</div>`}`;
  if (!document.getElementById('utangCalc').innerHTML) renderUtangCalc();
}

function openUtang(id) {
  const u = id ? utangList().find(x => x.id === id) : null;
  document.getElementById('utTitle').textContent = u ? 'Ubah utang' : 'Tambah utang / cicilan';
  document.getElementById('utId').value = u ? u.id : '';
  document.getElementById('utNama').value = u ? u.nama : '';
  document.getElementById('utPemberi').value = u ? u.pemberi : '';
  setMoney('utTotal', u ? u.total : 0); setMoney('utCicilan', u ? u.cicilan : 0); setMoney('utDibayar', u ? u.dibayar : 0);
  document.getElementById('utHari').value = u && u.hari ? u.hari : '';
  document.getElementById('utMulai').value = u ? u.mulai : isoOf(startOfToday());
  document.getElementById('utOleh').value = u ? (u.dicatatOleh || 'Bersama') : ((getMe() && getMe().peran) || 'Bersama');
  document.getElementById('utBunga').value = u ? (u.bunga || '') : '';
  document.getElementById('utJenis').value = u ? (u.jenisBunga || '') : '';
  document.getElementById('utPokok').value = u ? (u.pokok || '') : '';
  document.getElementById('btnUtangDelete').classList.toggle('hidden', !u);
  document.getElementById('utangModal').classList.add('open');
}
document.getElementById('utangForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const total = getMoney('utTotal');
  if (!(total > 0)) { showToast('Isi total yang harus dibayar.', true); return; }
  simpleWrite('saveUtang', {
    id: document.getElementById('utId').value || newRequestId().replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32),
    nama: document.getElementById('utNama').value.trim(), pemberi: document.getElementById('utPemberi').value.trim(),
    total, cicilan: getMoney('utCicilan'), dibayar: getMoney('utDibayar'),
    hari: parseInt(document.getElementById('utHari').value, 10) || '', mulai: document.getElementById('utMulai').value,
    bunga: parseFloat(document.getElementById('utBunga').value) || '', jenisBunga: document.getElementById('utJenis').value,
    pokok: parseFloat(document.getElementById('utPokok').value) || '', dicatatOleh: document.getElementById('utOleh').value
  }, 'Menyimpan utang...', 'Utang tersimpan', 'utangModal');
});
document.getElementById('btnUtangDelete').addEventListener('click', () => {
  const id = document.getElementById('utId').value;
  const u = utangList().find(x => x.id === id);
  if (!u || !confirm(`Hapus "${u.nama}"? Transaksi yang sudah dicatat tidak ikut terhapus.`)) return;
  simpleWrite('deleteUtang', { id }, 'Menghapus utang...', 'Utang dihapus', 'utangModal');
});

function openBayar(id) {
  const u = utangList().find(x => x.id === id);
  if (!u) return;
  document.getElementById('byId').value = id;
  document.getElementById('byTitle').textContent = 'Bayar: ' + u.nama;
  setMoney('byNominal', Math.min(u.cicilan || 0, u.total - u.dibayar) || (u.total - u.dibayar));
  document.getElementById('bayarModal').classList.add('open');
}
document.getElementById('bayarForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('byId').value;
  const u = utangList().find(x => x.id === id);
  const nominal = getMoney('byNominal');
  if (!(nominal > 0)) { showToast('Isi jumlah pembayaran.', true); return; }
  const catat = document.getElementById('byCatat').checked;
  const ok = await simpleWrite('bayarUtang', { id, nominal }, 'Menyimpan pembayaran...', 'Pembayaran tercatat', 'bayarModal');
  if (!ok || !catat || !u) return;
  openTxModal();
  const pos = ((appState.budgetItems || []).find(b => /cicil|utang|kredit/i.test(b.pos)) || {}).pos;
  if (pos) { document.getElementById('txPos').value = pos; document.getElementById('txPos').dispatchEvent(new Event('change')); }
  setMoney('txNominal', nominal);
  document.getElementById('txDeskripsi').value = 'Bayar ' + u.nama;
});

// ---------- Kalkulator utang ----------
function annuity(P, rMonth, n) { return rMonth > 0 ? P * rMonth / (1 - Math.pow(1 + rMonth, -n)) : P / n; }
// Bunga efektif per tahun yang setara dengan cicilan tertentu (dicari dengan bagi dua).
function effectiveRate(P, pay, n) {
  if (!(pay * n > P)) return 0;
  let lo = 0, hi = 1;
  for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (annuity(P, mid, n) > pay) hi = mid; else lo = mid; }
  return lo * 12 * 100;
}
function loanCalc(P, rate, per, n, jenis, admin) {
  const rYear = per === 'bulan' ? rate * 12 : rate;
  let cicilan, bunga, schedule = [];
  if (jenis === 'flat') {
    bunga = P * rYear / 100 * n / 12;
    cicilan = (P + bunga) / n;
    for (let i = 1; i <= n; i++) schedule.push({ i, pokok: P / n, bunga: bunga / n, sisa: P - P / n * i });
  } else {
    const r = rYear / 100 / 12;
    cicilan = annuity(P, r, n);
    let bal = P;
    for (let i = 1; i <= n; i++) { const b = bal * r; const pk = cicilan - b; bal -= pk; schedule.push({ i, pokok: pk, bunga: b, sisa: Math.max(0, bal) }); }
    bunga = cicilan * n - P;
  }
  return { P, n, rYear, jenis, cicilan, bunga, total: P + bunga, admin: admin || 0, eff: jenis === 'flat' ? effectiveRate(P, cicilan, n) : rYear, schedule };
}

function renderUtangCalc() {
  const box = document.getElementById('utangCalc');
  box.innerHTML = `
    <div class="panel wide calc-debt">
      <div class="panel-title">🧮 Kalkulator utang</div>
      <div class="segmented three" style="margin:10px 0 12px">
        <button type="button" class="seg-btn" data-ct="cicilan">Cicilan berbunga</button>
        <button type="button" class="seg-btn" data-ct="strategi">Banyak utang</button>
        <button type="button" class="seg-btn" data-ct="langkah">Langkah melunasi</button>
      </div>
      <div id="ctBody"></div>
    </div>`;
  box.querySelectorAll('[data-ct]').forEach(b => b.addEventListener('click', () => { calcTab = b.dataset.ct; renderCalcTab(); }));
  renderCalcTab();
}

function renderCalcTab() {
  document.querySelectorAll('[data-ct]').forEach(b => b.classList.toggle('active', b.dataset.ct === calcTab));
  const body = document.getElementById('ctBody');
  if (calcTab === 'cicilan') {
    body.innerHTML = `
      <div class="form-grid">
        <div class="form-group"><label for="lcP">Jumlah pinjaman</label><div class="amount-wrap sm"><span>Rp</span><input type="text" id="lcP" class="num money-input" inputmode="numeric" value="${formatMoneyInput(20000000)}"/></div></div>
        <div class="form-group"><label for="lcN">Lama cicilan (bulan)</label><input type="number" id="lcN" class="input num" min="1" value="24"/></div>
        <div class="form-group"><label for="lcR">Bunga (%)</label><input type="number" id="lcR" class="input num" min="0" step="0.01" value="12"/></div>
        <div class="form-group"><label for="lcPer">Per</label><select id="lcPer" class="select"><option value="tahun">% per tahun</option><option value="bulan">% per bulan</option></select></div>
        <div class="form-group full"><label>Jenis bunga</label><div class="segmented"><button type="button" class="seg-btn active" data-lj="flat">Flat</button><button type="button" class="seg-btn" data-lj="efektif">Efektif / anuitas</button></div></div>
        <div class="form-group full"><label for="lcA">Biaya admin / provisi (opsional)</label><div class="amount-wrap sm"><span>Rp</span><input type="text" id="lcA" class="num money-input" inputmode="numeric" placeholder="0"/></div></div>
      </div>
      <div id="lcOut"></div>`;
    body.querySelectorAll('.money-input').forEach(el => el.addEventListener('input', () => { el.value = el.value.trim() === '' ? '' : formatMoneyInput(parseMoney(el.value)); }));
    body.querySelectorAll('input,select').forEach(el => el.addEventListener('input', updateLoanCalc));
    body.querySelectorAll('[data-lj]').forEach(b => b.addEventListener('click', () => { body.querySelectorAll('[data-lj]').forEach(x => x.classList.toggle('active', x === b)); updateLoanCalc(); }));
    updateLoanCalc();
  } else if (calcTab === 'strategi') {
    renderStrategy();
  } else {
    body.innerHTML = `<div class="steps">
      ${[['Catat semua utang', 'Termasuk paylater, kartu kredit, dan pinjaman keluarga. Yang tidak dicatat sering terlupa.'],
        ['Bayar semua cicilan minimum', 'Telat bayar menambah denda dan merusak riwayat kredit.'],
        ['Pilih satu utang untuk dilunasi lebih cepat', 'Bunga tertinggi dulu (paling hemat), atau sisa terkecil dulu (paling cepat terasa). Lihat tab "Banyak utang".'],
        ['Tambah setoran dari sisa uang', 'Sisa uang di akhir periode atau bonus langsung ke utang pilihan.'],
        ['Jangan tambah utang baru', 'Kecuali benar-benar darurat. Siapkan dana darurat supaya tidak berutang lagi.'],
        ['Rayakan tiap utang lunas', 'Cicilan yang selesai digulirkan ke utang berikutnya.']].map((x, i) => `<div class="step"><span>${i + 1}</span><div><b>${x[0]}</b><p>${x[1]}</p></div></div>`).join('')}
    </div>`;
  }
}

function updateLoanCalc() {
  const P = getMoney('lcP'), n = Math.max(1, parseInt(document.getElementById('lcN').value, 10) || 1);
  const rate = parseFloat(String(document.getElementById('lcR').value).replace(',', '.')) || 0;
  const per = document.getElementById('lcPer').value;
  const jenis = (document.querySelector('[data-lj].active') || {}).dataset ? document.querySelector('[data-lj].active').dataset.lj : 'flat';
  const out = document.getElementById('lcOut');
  if (!(P > 0)) { out.innerHTML = ''; calcLast = null; return; }
  const r = calcLast = loanCalc(P, rate, per, n, jenis, getMoney('lcA'));
  const pokokPct = Math.round(P / r.total * 100);
  const fmt1 = x => (Math.round(x * 10) / 10).toLocaleString('id-ID');
  out.innerHTML = `
    <div class="lc-grid">
      <div><span>Cicilan per bulan</span><b class="num">${rpFull(Math.round(r.cicilan))}</b><small>${n} bulan</small></div>
      <div><span>Total bunga</span><b class="num text-rose">${rpFull(Math.round(r.bunga))}</b><small>${Math.round(r.bunga / P * 100)}% dari pinjaman</small></div>
      <div><span>Total dibayar</span><b class="num">${rpFull(Math.round(r.total + r.admin))}</b><small>pokok + bunga${r.admin ? ' + admin' : ''}</small></div>
    </div>
    <div class="pb-bar"><i style="width:${pokokPct}%">Pokok ${pokokPct}%</i><em>Bunga ${100 - pokokPct}%</em></div>
    ${jenis === 'flat' && rate > 0 ? `<div class="lc-warn">⚠️ Bunga flat ${fmt1(r.rYear)}% per tahun setara bunga efektif sekitar <b>${fmt1(r.eff)}% per tahun</b>. Bunga flat terlihat kecil karena dihitung dari pinjaman awal, padahal pokoknya berkurang tiap bulan. Bandingkan penawaran memakai angka efektif.</div>` : ''}
    <button type="button" class="btn btn-primary w-full" style="margin-top:10px" onclick="loanToDebt()">${icon('download')} Simpan ke catatan utang</button>
    <details class="lc-sched"><summary>Lihat jadwal cicilan</summary>
      <table><tr><th>Bln</th><th>Pokok</th><th>Bunga</th><th>Sisa pokok</th></tr>
      ${r.schedule.map(x => `<tr><td>${x.i}</td><td class="num">${formatRpShort(x.pokok)}</td><td class="num">${formatRpShort(x.bunga)}</td><td class="num">${formatRpShort(x.sisa)}</td></tr>`).join('')}</table>
    </details>`;
}

function loanToDebt() {
  if (!calcLast) return;
  openUtang();
  setMoney('utTotal', Math.round(calcLast.total + calcLast.admin));
  setMoney('utCicilan', Math.round(calcLast.cicilan));
  document.getElementById('utBunga').value = Math.round(calcLast.rYear * 100) / 100;
  document.getElementById('utJenis').value = calcLast.jenis;
  document.getElementById('utPokok').value = calcLast.P;
  document.getElementById('utNama').focus();
  showToast('Total dan cicilan sudah terisi. Beri nama lalu simpan.');
}

// Urutan melunasi: sisa terkecil dulu (bola salju) vs bunga tertinggi dulu (longsoran).
function payoffMonths(debts, extra) {
  const ds = debts.map(d => ({ ...d, bal: d.sisa }));
  let m = 0;
  const done = [];
  while (ds.some(d => d.bal > 0) && m < 600) {
    m++;
    let pool = extra;
    ds.forEach(d => { if (d.bal > 0) { const pay = Math.min(d.bal, d.cicilan || 0); d.bal -= pay; pool += (d.cicilan || 0) - pay; } else pool += d.cicilan || 0; });
    for (const d of ds) { if (pool <= 0) break; if (d.bal > 0) { const pay = Math.min(d.bal, pool); d.bal -= pay; pool -= pay; } }
    ds.forEach(d => { if (d.bal <= 0 && !done.find(x => x.id === d.id)) done.push({ id: d.id, nama: d.nama, m }); });
  }
  return { months: m, done };
}

function renderStrategy() {
  const body = document.getElementById('ctBody');
  const debts = utangTotals().aktif.map(u => ({ id: u.id, nama: u.nama, sisa: u.total - u.dibayar, cicilan: u.cicilan || 0, bunga: u.bunga || 0 }));
  if (debts.length < 1) { body.innerHTML = '<div class="panel-empty">Catat utang dulu (tombol + Tambah) untuk membandingkan urutan melunasi.</div>'; return; }
  body.innerHTML = `<div class="form-group"><label for="stExtra">Tambahan setoran per bulan</label><div class="amount-wrap sm"><span>Rp</span><input type="text" id="stExtra" class="num money-input" inputmode="numeric" value="${formatMoneyInput(500000)}"/></div></div><div id="stOut"></div>`;
  const el = document.getElementById('stExtra');
  const run = () => {
    const extra = parseMoney(el.value) || 0;
    const snow = debts.slice().sort((a, b) => a.sisa - b.sisa);
    const aval = debts.slice().sort((a, b) => b.bunga - a.bunga || a.sisa - b.sisa);
    const base = payoffMonths(snow, 0), s = payoffMonths(snow, extra), a = payoffMonths(aval, extra);
    const card = (title, sub, r) => `<div class="st-card"><b>${title}</b><small>${sub}</small><div class="st-m num">${r.months} bulan</div>
      <ol>${r.done.map(x => `<li>${escapeHtml(x.nama)} <span>lunas bulan ke-${x.m}</span></li>`).join('')}</ol></div>`;
    document.getElementById('stOut').innerHTML = `
      <p class="pay-note">Tanpa tambahan: semua lunas dalam <b>${base.months} bulan</b>. Perkiraan dari sisa utang dan cicilan; cicilan yang selesai digulirkan ke utang berikutnya.</p>
      <div class="st-grid">${card('❄️ Bola salju', 'sisa terkecil dulu, cepat terasa', s)}${card('🏔️ Longsoran', 'bunga tertinggi dulu, paling hemat', a)}</div>`;
  };
  el.addEventListener('input', () => { el.value = el.value.trim() === '' ? '' : formatMoneyInput(parseMoney(el.value)); run(); });
  run();
}

// =====================================================================
// AMPLOP BELANJA MINGGUAN
// Anggaran Dapur + Jajan periode ini dibagi per minggu (7 hari sejak tgl 26),
// sebanding jumlah hari. Amplop minggu berjalan dihitung ulang dari sisa.
// =====================================================================
function amplopData() {
  const range = periodeRange(selectedPeriode);
  const today = startOfToday();
  if (!appState || !range || today < range.start || today > range.end) return null;
  const ks = ((appState.dashboard && appState.dashboard.kantongSummary) || []).filter(k => DAILY_KANTONG.indexOf(k.kantong) !== -1 && k.anggaran > 0);
  const budget = ks.reduce((a, k) => a + k.anggaran, 0);
  if (!(budget > 0)) return null;
  const totalDays = Math.round((range.end - range.start) / DAY_MS) + 1;
  const spentOn = (from, to) => (appState.transactions || [])
    .filter(t => t.tipe === 'Pengeluaran' && DAILY_KANTONG.indexOf(t.kantong) !== -1 && t.tanggal && t.tanggal >= isoOf(from) && t.tanggal <= isoOf(to))
    .reduce((a, t) => a + (Number(t.nominal) || 0), 0);
  const weeks = [];
  for (let i = 0; i * 7 < totalDays; i++) {
    const s = new Date(range.start.getFullYear(), range.start.getMonth(), range.start.getDate() + i * 7);
    const e0 = new Date(s.getFullYear(), s.getMonth(), s.getDate() + 6);
    const e = e0 > range.end ? range.end : e0;
    const days = Math.round((e - s) / DAY_MS) + 1;
    weeks.push({ n: i + 1, s, e, days, amplop: Math.round(budget * days / totalDays), spent: spentOn(s, e) });
  }
  const cur = weeks.find(w => today >= w.s && today <= w.e);
  const before = weeks.filter(w => w.e < cur.s).reduce((a, w) => a + w.spent, 0);
  const daysLeft = Math.round((range.end - cur.s) / DAY_MS) + 1;
  const adjusted = Math.max(0, Math.round((budget - before) * cur.days / daysLeft));
  return { budget, weeks, cur, adjusted };
}

function renderAmplop() {
  const box = document.getElementById('amplopBox');
  if (!box) return;
  const A = amplopData();
  if (!A) { box.innerHTML = ''; return; }
  const c = A.cur;
  const target = A.adjusted;
  const sisa = target - c.spent;
  const pct = target > 0 ? Math.min(100, c.spent / target * 100) : 100;
  const col = sisa < 0 ? 'var(--rose)' : pct >= 80 ? 'var(--mustard)' : 'var(--primary)';
  const left = Math.round((c.e - startOfToday()) / DAY_MS) + 1;
  box.innerHTML = `
    <div class="panel wide amplop">
      <div class="panel-row"><div class="panel-title">✉️ Amplop belanja minggu ini</div><span class="amp-wk">Mg ${c.n} · ${fmtTgl(c.s)}–${fmtTgl(c.e)}</span></div>
      <div class="amp-main">
        <div><span>Isi amplop</span><b class="num">${formatRp(target)}</b></div>
        <div><span>Terpakai</span><b class="num">${formatRp(c.spent)}</b></div>
        <div><span>${sisa < 0 ? 'Lewat' : 'Sisa'}</span><b class="num" style="color:${col}">${formatRp(Math.abs(sisa))}</b></div>
      </div>
      <div class="k-track big"><div style="width:${pct}%;background:${col}"></div></div>
      <div class="amp-note">${sisa < 0 ? `Amplop minggu ini sudah lewat. Rem dulu sampai ${fmtTgl(c.e)}.` : `Aman ${formatRpShort(Math.max(0, sisa) / left)}/hari untuk ${left} hari tersisa minggu ini.`}${target !== c.amplop ? ` Isinya disesuaikan dari sisa minggu sebelumnya (awalnya ${formatRpShort(c.amplop)}).` : ''}</div>
      <div class="amp-weeks">${A.weeks.map(w => {
        const done = w.e < c.s, now = w === c;
        const st = done ? (w.spent <= w.amplop ? 'ok' : 'over') : now ? 'now' : '';
        return `<div class="amp-w ${st}"><b>Mg ${w.n}</b><span class="num">${done || now ? formatRpShort(w.spent) : formatRpShort(w.amplop)}</span><small>${done ? (w.spent <= w.amplop ? 'hemat ✓' : 'lewat') : now ? 'berjalan' : 'amplop'}</small></div>`;
      }).join('')}</div>
    </div>`;
}

// =====================================================================
// TRANSAKSI RUTIN (berulang tiap bulan)
// =====================================================================
function ymOf(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
function rutinDueDay(item, ref) {
  const last = new Date(ref.getFullYear(), ref.getMonth() + 1, 0).getDate();
  return new Date(ref.getFullYear(), ref.getMonth(), Math.min(item.hari, last));
}
function rutinStatus() {
  const today = startOfToday();
  const bulan = ymOf(today);
  const sisaDarurat = daruratInfo().sisa;
  const list = ((appState && appState.berulang) || []).filter(x => x.aktif !== false && !(x.template.pos === DARURAT_ISI && sisaDarurat <= 0));
  const open = list.filter(x => !x.terakhir || x.terakhir < bulan);
  return {
    bulan,
    due: open.filter(x => rutinDueDay(x, today) <= today),
    soon: open.filter(x => { const d = rutinDueDay(x, today); return d > today && (d - today) / DAY_MS <= 3; })
  };
}

function renderRutinBox() {
  const box = document.getElementById('rutinBox');
  if (!box) return;
  const R = rutinStatus();
  if (!R.due.length && !R.soon.length) { box.innerHTML = ''; return; }
  const row = (x, due) => {
    const t = x.template;
    return `<div class="rutin-row">
      ${catIcon(txStyle(t))}
      <div class="mt-main"><div class="tx-name">${txNameHtml(t)}</div>
        <div class="tx-meta">tgl ${x.hari} · ${escapeHtml(t.akunSumber || '')}${due ? '' : ` · ${Math.round((rutinDueDay(x, startOfToday()) - startOfToday()) / DAY_MS)} hari lagi`}</div></div>
      <div class="rutin-act"><b class="num">${formatRpShort(t.nominal)}</b>
        ${due ? `<span><button type="button" class="btn btn-ghost btn-sm" onclick="rutinSkip('${x.id}')">Lewati</button><button type="button" class="btn btn-primary btn-sm" onclick="rutinRecord('${x.id}')">Catat</button></span>` : ''}</div>
    </div>`;
  };
  box.innerHTML = `
    <div class="panel wide rutin">
      <div class="panel-row"><div class="panel-title">🔁 Transaksi rutin</div><button type="button" class="pill-link" onclick="openRutin()">Kelola</button></div>
      ${R.due.map(x => row(x, true)).join('')}${R.soon.map(x => row(x, false)).join('')}
    </div>`;
}

function rutinRecord(id) {
  const x = ((appState && appState.berulang) || []).find(y => y.id === id);
  if (!x) return;
  const payload = Object.assign({}, x.template, { tanggal: isoOf(startOfToday()), selectedPeriode });
  if (!confirmWarnings(payload, null)) return;
  queueWrite({ kind: 'add', tempRow: -(++tempSeq), body: { payload } });
  queueWrite({ kind: 'rutin', body: { payload: { id, bulan: ymOf(startOfToday()), selectedPeriode } } });
  showToast(`Dicatat: ${x.template.deskripsi || x.template.pos} · ${formatRp(x.template.nominal)}`);
}
function rutinSkip(id) {
  queueWrite({ kind: 'rutin', body: { payload: { id, bulan: ymOf(startOfToday()), selectedPeriode } } });
}

// Simpan di belakang layar setelah antrean selesai (tanpa layar "Memuat").
async function bgWrite(action, payload, okMsg) {
  try {
    await waitForSyncIdle();
    const res = await callApi(action, { payload: Object.assign({ selectedPeriode }, payload) });
    if (res && res.ok) { setServerState(res); if (okMsg) showToast(okMsg); }
    else showToast((res && res.message) || 'Gagal menyimpan.', true);
  } catch (e) { showToast(e.message || String(e), true); }
}

function saveRutinFrom(p) {
  const d = dateFromIso(p.tanggal);
  const today = startOfToday();
  const template = { tipe: p.tipe, kantong: p.kantong, pos: p.pos, deskripsi: p.deskripsi, akunSumber: p.akunSumber, akunTujuan: p.akunTujuan || '', nominal: p.nominal, dicatatOleh: p.dicatatOleh };
  // Bulan transaksi ini sudah tercatat, jadi tandai supaya tidak muncul lagi bulan ini.
  bgWrite('saveBerulang', { id: newRequestId().replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32), hari: d.getDate(), template, terakhir: ymOf(d <= today ? d : today) },
    `Disimpan sebagai transaksi rutin tiap tgl ${d.getDate()}`);
}

function openRutin() {
  document.getElementById('menuPanel').classList.add('hidden');
  renderRutinList();
  document.getElementById('rutinModal').classList.add('open');
}
function renderRutinList() {
  const list = (appState && appState.berulang) || [];
  const bulan = ymOf(startOfToday());
  document.getElementById('rutinList').innerHTML = list.length ? `<div class="list-card">${list.map(x => `
    <div class="mini-tx">
      ${catIcon(txStyle(x.template))}
      <div class="mt-main"><div class="tx-name">${escapeHtml(x.template.deskripsi || x.template.pos)}</div>
        <div class="tx-meta">tiap tgl ${x.hari} · ${escapeHtml(x.template.pos)} · ${x.terakhir === bulan ? 'bulan ini sudah ✓' : 'bulan ini belum'}</div></div>
      <div class="rutin-act"><b class="num">${formatRpShort(x.template.nominal)}</b>
        <button type="button" class="btn btn-ghost btn-sm" onclick="rutinDelete('${x.id}')">Hapus</button></div>
    </div>`).join('')}</div>` : '<div class="quick-empty">Belum ada transaksi rutin.</div>';
}
async function rutinDelete(id) {
  const x = ((appState && appState.berulang) || []).find(y => y.id === id);
  if (!x || !confirm(`Hapus transaksi rutin "${x.template.deskripsi || x.template.pos}"? Transaksi yang sudah dicatat tidak ikut terhapus.`)) return;
  await simpleWrite('deleteBerulang', { id }, 'Menghapus...', 'Transaksi rutin dihapus', null);
  renderRutinList();
}


// =====================================================================
// NOTIFIKASI PENGINGAT (Web Push lewat Cloudflare Worker di alamat utama)
// =====================================================================
// Server notifikasi ada di Cloudflare. Dari alamat lain (mis. GitHub Pages) dihubungi langsung.
const PUSH_API = 'https://mencatat-uang.rahmatisnaini55.workers.dev';
function pushBase() {
  if (window.__pushBase) return window.__pushBase;
  return location.hostname === new URL(PUSH_API).hostname ? '' : PUSH_API;
}
async function pushFetch(path, opts) {
  let r;
  try { r = await fetch(pushBase() + path, opts); } catch (e) { throw new Error('Server notifikasi tidak bisa dihubungi. Periksa sinyal, lalu coba lagi.'); }
  const text = await r.text();
  try { return JSON.parse(text); } catch (e) { throw new Error('Server notifikasi belum siap (' + r.status + '). Coba lagi sebentar.'); }
}
function pushSupported() {
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}
function isIos() { return /iphone|ipad|ipod/i.test(navigator.userAgent); }
function isStandalone() { return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; }
async function currentPushSub() {
  if (!pushSupported()) return null;
  const reg = await navigator.serviceWorker.ready;
  return reg.pushManager.getSubscription();
}

async function openNotif() {
  document.getElementById('menuPanel').classList.add('hidden');
  document.getElementById('notifModal').classList.add('open');
  loadNotifPref();
  await renderNotifStatus();
}
async function loadNotifPref() {
  const box = document.getElementById('notifPintar');
  box.classList.toggle('hidden', !onCloudflare());
  if (!onCloudflare()) return;
  try {
    const r = await callApi('prefNotif', {});
    if (!r || !r.ok) return;
    const sel = document.getElementById('npBesar');
    if (![...sel.options].some(o => +o.value === r.pref.besar)) sel.insertAdjacentHTML('beforeend', `<option value="${r.pref.besar}">${formatRpShort(r.pref.besar)}</option>`);
    sel.value = String(r.pref.besar);
    document.getElementById('npAmplop').checked = r.pref.amplop;
    document.getElementById('npRekap').checked = r.pref.rekap;
  } catch (e) {}
}
function saveNotifPref() {
  callApi('simpanPrefNotif', { requestId: newRequestId(), payload: { besar: +document.getElementById('npBesar').value, amplop: document.getElementById('npAmplop').checked, rekap: document.getElementById('npRekap').checked } })
    .then(r => showToast(r && r.ok ? 'Pengaturan notifikasi tersimpan' : ((r && r.message) || 'Gagal menyimpan.'), !(r && r.ok)))
    .catch(e => showToast(e.message || String(e), true));
}
['npBesar', 'npAmplop', 'npRekap'].forEach(id => document.getElementById(id).addEventListener('change', saveNotifPref));

async function renderNotifStatus(msg) {
  const box = document.getElementById('notifStatus');
  const on = document.getElementById('btnNotifOn'), off = document.getElementById('btnNotifOff'), test = document.getElementById('btnNotifTest');
  let text, active = false;
  if (!pushSupported()) {
    text = isIos() && !isStandalone()
      ? 'Di iPhone: ketuk <b>Bagikan → Tambahkan ke Layar Utama</b>, buka aplikasi dari ikon itu, lalu aktifkan di sini (iOS 16.4 ke atas).'
      : 'Browser ini belum mendukung notifikasi. Coba Chrome di Android.';
  } else if (Notification.permission === 'denied') {
    text = 'Izin notifikasi ditolak. Buka pengaturan browser/HP → Notifikasi → izinkan untuk aplikasi ini.';
  } else {
    let sub = null;
    try { sub = await currentPushSub(); } catch (e) {}
    active = Boolean(sub);
    text = active ? '✅ Notifikasi aktif di HP ini.' : 'Notifikasi belum aktif di HP ini. Suami &amp; Istri perlu mengaktifkan di HP masing-masing.';
  }
  box.innerHTML = (msg ? `<div class="notif-msg">${msg}</div>` : '') + text;
  on.classList.toggle('hidden', active);
  off.classList.toggle('hidden', !active);
  test.classList.toggle('hidden', !active);
}

async function enablePush() {
  try {
    if (!pushSupported()) { await renderNotifStatus(); return; }
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') { await renderNotifStatus('Izin notifikasi belum diberikan.'); return; }
    const key = await pushFetch('/api/push/key');
    if (!key || !key.ok) throw new Error((key && key.message) || 'Server notifikasi belum siap.');
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlB64ToUint8(key.publicKey) });
    const res = await callApi('savePushSub', { payload: { sub: sub.toJSON ? sub.toJSON() : sub, peran: (getMe() && getMe().peran) || '' } });
    if (!res || !res.ok) throw new Error((res && res.message) || 'Gagal mendaftarkan HP.');
    await renderNotifStatus('HP ini terdaftar. Coba <b>Kirim tes</b>.');
  } catch (e) {
    await renderNotifStatus('Gagal mengaktifkan: ' + escapeHtml(e.message || String(e)));
  }
}

async function testPush() {
  try {
    const sub = await currentPushSub();
    if (!sub) return renderNotifStatus();
    const r = await pushFetch('/api/push/test', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ endpoint: sub.endpoint }) });
    await renderNotifStatus(r && r.ok ? 'Notifikasi tes terkirim. Cek bilah notifikasi HP.' : 'Tes gagal: ' + escapeHtml((r && r.message) || 'tidak diketahui'));
  } catch (e) { await renderNotifStatus('Tes gagal: ' + escapeHtml(e.message || String(e))); }
}

async function disablePush() {
  try {
    const sub = await currentPushSub();
    if (sub) {
      await callApi('deletePushSub', { payload: { endpoint: sub.endpoint } }).catch(() => {});
      await sub.unsubscribe();
    }
    await renderNotifStatus('Notifikasi dimatikan di HP ini.');
  } catch (e) { await renderNotifStatus('Gagal mematikan: ' + escapeHtml(e.message || String(e))); }
}

function urlB64ToUint8(b64) {
  const s = atob(b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4));
  return Uint8Array.from(s, c => c.charCodeAt(0));
}

document.getElementById('btnNotif').addEventListener('click', openNotif);
document.getElementById('btnNotifOn').addEventListener('click', enablePush);
document.getElementById('btnNotifTest').addEventListener('click', testPush);
document.getElementById('btnNotifOff').addEventListener('click', disablePush);


// =====================================================================
// PINDAH KE CLOUDFLARE (D1)
// 1) Worker menyalin seluruh isi Google Sheet ke D1.
// 2) Angka penting dibandingkan: Google Sheet vs Cloudflare harus sama.
// 3) Dialihkan: aplikasi memakai Cloudflare; Apps Script mengarahkan HP lain ke sana.
// =====================================================================
const WORKER_API = 'https://mencatat-uang.rahmatisnaini55.workers.dev/api';
function workerApi() { return window.__workerApi || WORKER_API; }

async function openPindah() {
  document.getElementById('menuPanel').classList.add('hidden');
  document.getElementById('pindahModal').classList.add('open');
  document.getElementById('pindahCek').innerHTML = '';
  await renderPindahStatus();
}

async function renderPindahStatus(msg) {
  const box = document.getElementById('pindahStatus');
  const on = onCloudflare();
  let st = null;
  try { st = await callApi('statusCloudflare', {}, workerApi()); } catch (e) {}
  const info = !st ? 'Server Cloudflare tidak bisa dihubungi.'
    : !st.ok ? escapeHtml(st.message || 'Server Cloudflare menolak.')
    : `${on ? '✅ Aplikasi di HP ini memakai <b>Cloudflare</b>.' : 'Aplikasi di HP ini masih memakai <b>Google Sheet</b>.'}`
      + (st.diimpor ? ` Data terakhir disalin ${new Date(st.diimpor).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}.` : '')
      + (st.antrean ? ` · ${st.antrean} perubahan menunggu disalin ke Google Sheet.` : (on ? ' · Salinan ke Google Sheet lancar.' : ''));
  box.innerHTML = (msg ? `<div class="notif-msg">${msg}</div>` : '') + info;
  document.getElementById('btnPindahSalin').classList.toggle('hidden', on);
  document.getElementById('btnPindahAlih').classList.toggle('hidden', on);
  document.getElementById('btnPindahBalik').classList.toggle('hidden', !on);
}

// Bandingkan angka-angka penting dari kedua server untuk periode yang sama.
function pindahCompare(a, b) {
  const rows = [];
  const add = (label, x, y, fmt) => rows.push({ label, x, y, ok: JSON.stringify(x) === JSON.stringify(y), fmt: fmt || (v => escapeHtml(String(v))) });
  const money = v => rpFull(v);
  add('Jumlah transaksi', a.transaksiInfo.total, b.transaksiInfo.total);
  (a.accounts || []).forEach(acc => {
    const o = (b.accounts || []).find(x => x.nama === acc.nama);
    add('Saldo ' + acc.nama, acc.saldoAkhir, o ? o.saldoAkhir : null, money);
  });
  if ((b.accounts || []).length !== (a.accounts || []).length) add('Jumlah rekening', a.accounts.length, b.accounts.length);
  const ka = a.dashboard.kpi, kb = b.dashboard.kpi;
  [['Pemasukan periode', 'pemasukanPeriode'], ['Pengeluaran periode', 'pengeluaranKonsumsi'], ['Ditabung periode', 'tabunganPeriode'], ['Sisa anggaran', 'sisaAlokasiGaji']]
    .forEach(([l, k]) => add(l, ka[k], kb[k], money));
  const pos = o => (o.dashboard.posSummary || []).map(p => p.pos + '=' + p.realisasi).sort();
  add('Realisasi per pos anggaran', pos(a).length + ' pos', pos(b).length + ' pos');
  rows[rows.length - 1].ok = JSON.stringify(pos(a)) === JSON.stringify(pos(b));
  const fps = o => (o.transactions || []).map(t => t.fp).sort();
  add('Isi transaksi (sidik jari)', fps(a).length + ' cocok', fps(b).length + ' cocok');
  rows[rows.length - 1].ok = JSON.stringify(fps(a)) === JSON.stringify(fps(b));
  [['Target tabungan', 'targets'], ['Talangan', 'talangan'], ['Aset', 'aset'], ['Utang', 'utang']].forEach(([l, k]) => add(l, (a[k] || []).length, (b[k] || []).length));
  return rows;
}

async function pindahSalin() {
  const btn = document.getElementById('btnPindahSalin');
  btn.disabled = true;
  const cek = document.getElementById('pindahCek');
  cek.innerHTML = '<div class="pay-note">Menyalin data… (bisa sampai 30 detik)</div>';
  document.getElementById('btnPindahAlih').disabled = true;
  try {
    await waitForSyncIdle();
    const per = selectedPeriode || null;
    const imp = await callApi('imporDariSheet', { selectedPeriode: per }, workerApi());
    if (!imp || !imp.ok) throw new Error((imp && imp.message) || 'Gagal menyalin.');
    const [sheet, cf] = await Promise.all([callApi('getAppData', { selectedPeriode: per }, getSheetApiUrl()), callApi('getAppData', { selectedPeriode: per, izinkanNonaktif: true }, workerApi())]);
    if (!sheet || !sheet.ok) throw new Error('Google Sheet: ' + ((sheet && sheet.message) || 'gagal dibaca'));
    if (!cf || !cf.ok) throw new Error('Cloudflare: ' + ((cf && cf.message) || 'gagal dibaca'));
    const rows = pindahCompare(sheet, cf);
    const allOk = rows.every(r => r.ok);
    cek.innerHTML = `<div class="pindah-sum ${allOk ? 'ok' : 'bad'}">${allOk ? '✅ Semua angka sama' : '⚠️ Ada angka yang berbeda — jangan dialihkan dulu'} · ${imp.impor.transaksi} transaksi, ${imp.impor.rekening} rekening disalin · periode ${escapeHtml(cf.selectedPeriode)}</div>
      <div class="list-card">${rows.map(r => `<div class="pindah-row"><span>${r.ok ? '✅' : '❌'}</span><b>${escapeHtml(r.label)}</b><em class="num">${r.fmt(r.x)}${r.ok ? '' : ' ≠ ' + r.fmt(r.y)}</em></div>`).join('')}</div>`;
    document.getElementById('btnPindahAlih').disabled = !allOk;
  } catch (e) {
    cek.innerHTML = `<div class="notif-msg">Gagal: ${escapeHtml(e.message || String(e))}</div>`;
  } finally {
    btn.disabled = false;
  }
}

async function pindahAlih() {
  if (!confirm('Alihkan aplikasi ke Cloudflare? Google Sheet tetap menerima salinan setiap perubahan.')) return;
  try {
    await waitForSyncIdle();
    const r = await callApi('aktifkanCloudflare', { apiUrl: WORKER_API }, workerApi());
    if (!r || !r.ok) throw new Error((r && r.message) || 'Gagal mengalihkan.');
    localStorage.setItem(STORAGE_KEYS.BACKEND, workerApi());
    closeModal('pindahModal');
    await loadAppData(selectedPeriode, 'Memuat data dari Cloudflare...');
    showToast('Aplikasi sekarang memakai Cloudflare 🚀');
  } catch (e) { await renderPindahStatus('Gagal: ' + escapeHtml(e.message || String(e))); }
}

async function pindahBalik() {
  if (!confirm('Kembali memakai Google Sheet? Data Cloudflare tetap tersimpan; semua perubahan sudah ikut tersalin ke sheet.')) return;
  try {
    await waitForSyncIdle();
    const r = await callApi('kembaliKeSheet', {}, workerApi());
    if (!r || !r.ok) throw new Error((r && r.message) || 'Gagal.');
    localStorage.removeItem(STORAGE_KEYS.BACKEND);
    closeModal('pindahModal');
    await loadAppData(selectedPeriode, 'Memuat data dari Google Sheet...');
    showToast('Aplikasi kembali memakai Google Sheet');
  } catch (e) { await renderPindahStatus('Gagal: ' + escapeHtml(e.message || String(e))); }
}

document.getElementById('btnPindahSalin').addEventListener('click', pindahSalin);
document.getElementById('btnPindahAlih').addEventListener('click', pindahAlih);
document.getElementById('btnPindahBalik').addEventListener('click', pindahBalik);


// =====================================================================
// DANA DARURAT: pakai saat darurat (di luar anggaran bulanan) + rencana isi ulang
// Transaksi khusus: Pos "Pakai Dana Darurat" (Pengeluaran) & "Isi Ulang Dana Darurat"
// (Transfer), kantong "Dana Darurat" → tidak masuk hitungan anggaran, saldo tetap benar.
// =====================================================================
const DARURAT_PAKAI = 'Pakai Dana Darurat';
const DARURAT_ISI = 'Isi Ulang Dana Darurat';
const DARURAT_KANTONG = 'Dana Darurat';
const DARURAT_KATEGORI = [['Kesehatan', '🏥'], ['Kendaraan', '🛵'], ['Rumah', '🏠'], ['Keluarga', '👨‍👩‍👧'], ['Pekerjaan', '💼'], ['Lainnya', '🛟']];
let daruratKat = 'Kesehatan';
let daruratRencana = 'cicil';

function daruratAccount() {
  const accs = (appState && appState.accounts) || [];
  const t = (appState && appState.targets || []).find(x => /darurat/i.test(x.nama) && x.rekening);
  return (t && accs.find(a => a.nama === t.rekening)) || accs.find(a => /^dana darurat/i.test(a.nama)) || accs.find(a => /dana darurat/i.test(a.nama))
    || accs.find(a => /darurat/i.test(a.nama)) || accs.find(a => /tabungan/i.test(a.kategori)) || null;
}
// Rekening dana darurat masih bercampur dengan tabungan lain (mis. "Rekening Tabungan Utama / Darurat").
function daruratBercampur() { const a = daruratAccount(); return !!a && /tabungan|utama|investasi|\//i.test(a.nama); }
// Mode gabung: tabungan & dana darurat sengaja disimpan di satu rekening (belum punya tabungan terpisah).
// Dikenali otomatis bila tidak ada rekening Tabungan lain selain rekening dana darurat (& sinking fund).
function tabunganGabung() {
  const d = daruratAccount(); if (!d) return false;
  return !((appState && appState.accounts) || []).some(a => /tabungan/i.test(a.kategori) && a.nama !== d.nama && !/sinking/i.test(a.nama));
}
function tabunganAccount() {
  const d = daruratAccount();
  const accs = ((appState && appState.accounts) || []).filter(a => /tabungan/i.test(a.kategori) && (!d || a.nama !== d.nama) && !/sinking/i.test(a.nama));
  return accs[0] || ((appState && appState.accounts) || []).find(a => /tabungan/i.test(a.kategori) && !/sinking/i.test(a.nama)) || null;
}
function opsAccount() {
  const accs = ((appState && appState.accounts) || []).filter(a => !/tabungan|investasi/i.test(a.kategori));
  return accs.slice().sort((a, b) => (b.saldoAkhir || 0) - (a.saldoAkhir || 0))[0] || ((appState && appState.accounts) || [])[0] || null;
}
function daruratInfo() {
  const txs = (serverState && serverState.transactions) || [];
  const pakai = txs.filter(t => t.pos === DARURAT_PAKAI).sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''));
  const isi = txs.filter(t => t.pos === DARURAT_ISI);
  const totalPakai = pakai.reduce((x, t) => x + (Number(t.nominal) || 0), 0);
  const totalIsi = isi.reduce((x, t) => x + (Number(t.nominal) || 0), 0);
  const plan = ((appState && appState.berulang) || []).find(x => x.aktif !== false && x.template.pos === DARURAT_ISI);
  const sisa = Math.max(0, totalPakai - totalIsi);
  return { pakai, totalPakai, totalIsi, sisa, plan, bulan: plan && plan.template.nominal > 0 ? Math.ceil(sisa / plan.template.nominal) : null };
}

function renderDarurat() {
  const box = document.getElementById('tbDarurat');
  if (!box || !appState) return;
  const acc = daruratAccount();
  const I = daruratInfo();
  const avg = avgMonthlySpend() || ((appState.dashboard && appState.dashboard.kpi && appState.dashboard.kpi.totalAlokasiGaji) || 0);
  const saldo = acc ? Math.max(0, acc.saldoAkhir || 0) : 0;
  const target = (appState.targets || []).find(t => /darurat/i.test(t.nama));
  const bulanAman = avg > 0 ? saldo / avg : 0;
  const bulanTarget = target && avg > 0 ? target.nominal / avg : 6;
  const pct = Math.min(100, bulanTarget ? bulanAman / bulanTarget * 100 : 0);
  const now = startOfToday();
  const selesai = I.bulan ? new Date(now.getFullYear(), now.getMonth() + I.bulan, 1) : null;
  const katIcon = d => { const m = String(d || '').match(/^\[(\w+)\]/); const k = DARURAT_KATEGORI.find(x => m && x[0] === m[1]); return k ? k[1] : '🛟'; };
  box.innerHTML = `
    <div class="panel wide darurat">
      <div class="panel-row"><div class="panel-title">🛟 Dana darurat</div><div class="dr-acts"><button type="button" class="pill-link" onclick="openTambahSaldo()">+ Tambah saldo</button><button type="button" class="pill-link ghost" onclick="openDarurat()">Pakai</button></div></div>
      ${acc ? `
        <div class="as-big num">${formatRp(saldo)}</div>
        <div class="tx-meta">${escapeHtml(acc.nama)}</div>
        <div class="dr-meter"><div class="k-track big"><div style="width:${pct}%;background:${bulanAman >= bulanTarget ? 'var(--primary)' : bulanAman >= 3 ? 'var(--mustard)' : 'var(--rose)'}"></div></div>
          <span><b class="num">${(Math.round(bulanAman * 10) / 10).toLocaleString('id-ID')}</b> bulan pengeluaran · target ${(Math.round(bulanTarget * 10) / 10).toLocaleString('id-ID')} bulan</span></div>
        ${I.totalPakai ? `
          <div class="as-pair" style="margin-top:10px">
            <div><span>Terpakai belum terisi</span><b class="num ${I.sisa ? 'text-rose' : 'text-emerald'}">${I.sisa ? formatRp(I.sisa) : 'Sudah pulih ✓'}</b></div>
            <div><span>Sudah diisi ulang</span><b class="num">${formatRp(I.totalIsi)}</b></div>
          </div>
          ${I.sisa ? `<div class="dr-plan">${I.plan ? `🔁 Isi ulang ${formatRp(I.plan.template.nominal)}/bulan tiap tgl ${I.plan.hari}${selesai ? ` · pulih sekitar ${MONTHS_ID[selesai.getMonth()]} ${selesai.getFullYear()}` : ''}` : 'Belum ada rencana isi ulang.'}
            <button type="button" class="btn btn-secondary btn-sm" onclick="isiUlangSekarang()">Isi ulang sekarang</button></div>` : ''}
          <div class="dr-list">${I.pakai.slice(0, 5).map(t => `<div class="dr-row"><span class="dr-ico">${katIcon(t.deskripsi)}</span><div class="mt-main"><div class="tx-name">${escapeHtml(String(t.deskripsi || '').replace(/^\[\w+\]\s*/, '') || 'Darurat')}</div><div class="tx-meta">${t.tanggal ? fmtTglLong(t.tanggal) : ''} · ${escapeHtml(t.dicatatOleh || '')}</div></div><b class="num text-rose">-${formatRp(t.nominal)}</b></div>`).join('')}</div>`
        : `<p class="pay-note">Belum pernah dipakai. Saat keadaan darurat, catat lewat tombol di atas supaya anggaran bulanan tetap rapi.</p>`}`
      : `<div class="panel-empty">Buat rekening dana darurat dulu (kategori Tabungan, nama mengandung "Darurat") di bagian Rekening &amp; Dompet.</div>`}
    </div>`;
  const home = document.getElementById('daruratBox');
  if (home) home.innerHTML = I.sisa > 0 ? `
    <button type="button" class="promo darurat-promo" onclick="goTab('rekening')">
      <span class="dr-big">🛟</span>
      <div><div class="promo-title">Dana darurat terpakai ${formatRp(I.sisa)}</div>
        <div class="promo-sub">${I.plan ? `Isi ulang ${formatRpShort(I.plan.template.nominal)}/bulan${selesai ? ` · pulih ±${MONTHS_ID[selesai.getMonth()]} ${selesai.getFullYear()}` : ''}` : 'Belum ada rencana isi ulang'}</div></div>
      <span class="go">Lihat</span>
    </button>` : '';
}

function openDarurat() {
  const acc = daruratAccount();
  if (!acc) { showToast('Buat rekening dana darurat dulu di tab Tabungan.', true); return; }
  document.getElementById('menuPanel').classList.add('hidden');
  daruratKat = 'Kesehatan'; daruratRencana = 'cicil';
  const accs = appState.accounts || [];
  document.getElementById('drAkun').innerHTML = accountOptions(acc.nama);
  document.getElementById('drOps').innerHTML = accountOptions((opsAccount() || {}).nama);
  document.getElementById('drTanggal').value = isoOf(startOfToday());
  document.getElementById('drDesk').value = '';
  setMoney('drNominal', 0);
  document.getElementById('drBulan').value = 4;
  document.getElementById('drHari').value = (nextPayday() ? nextPayday().date.getDate() : 1);
  document.getElementById('drKat').innerHTML = DARURAT_KATEGORI.map(([k, e]) => `<button type="button" class="chip${k === daruratKat ? ' on' : ''}" data-drk="${k}">${e} ${k}</button>`).join('');
  document.querySelectorAll('[data-drk]').forEach(b => b.addEventListener('click', () => { daruratKat = b.dataset.drk; document.querySelectorAll('[data-drk]').forEach(x => x.classList.toggle('on', x === b)); }));
  setDrRencana('cicil');
  selectDrOleh((getMe() && getMe().peran) || localStorage.getItem(STORAGE_KEYS.LAST_OLEH) || 'Istri');
  updateDrPreview();
  document.getElementById('daruratModal').classList.add('open');
  void accs;
}
let drOleh = 'Istri';
function selectDrOleh(v) { drOleh = v; document.querySelectorAll('[data-dro]').forEach(b => b.classList.toggle('active', b.dataset.dro === v)); }
function setDrRencana(v) {
  daruratRencana = v;
  document.querySelectorAll('[data-drr]').forEach(b => b.classList.toggle('active', b.dataset.drr === v));
  document.getElementById('drCicil').classList.toggle('hidden', v !== 'cicil');
  updateDrPreview();
}
function updateDrPreview() {
  const n = getMoney('drNominal'), b = Math.max(1, parseInt(document.getElementById('drBulan').value, 10) || 1);
  const per = Math.ceil(n / b / 1000) * 1000;
  document.getElementById('drPreview').innerHTML = daruratRencana === 'cicil' && n > 0
    ? `Isi ulang <b class="num">${formatRp(per)}</b>/bulan selama ${b} bulan. Muncul di Beranda sebagai transaksi rutin, tidak memakai anggaran operasional.`
    : (daruratRencana === 'nanti' ? 'Bisa diisi ulang kapan saja lewat kartu Dana darurat di tab Tabungan.' : '');
}

function daruratSubmit(e) {
  e.preventDefault();
  const nominal = getMoney('drNominal');
  const desk = document.getElementById('drDesk').value.trim();
  if (!(nominal > 0)) { showToast('Isi nominal yang dipakai.', true); return; }
  if (!desk) { showToast('Tulis untuk keperluan apa.', true); return; }
  const akun = document.getElementById('drAkun').value;
  const acc = (appState.accounts || []).find(a => a.nama === akun);
  if (acc && nominal > acc.saldoAkhir && !confirm(`Saldo ${akun} hanya ${formatRp(acc.saldoAkhir)}. Tetap catat ${formatRp(nominal)}?`)) return;
  const payload = { tanggal: document.getElementById('drTanggal').value, tipe: 'Pengeluaran', kantong: DARURAT_KANTONG, pos: DARURAT_PAKAI,
    deskripsi: `[${daruratKat}] ${desk}`, akunSumber: akun, akunTujuan: '', nominal, dicatatOleh: drOleh, selectedPeriode };
  queueWrite({ kind: 'add', tempRow: -(++tempSeq), body: { payload } });
  if (daruratRencana === 'cicil') {
    const bulan = Math.max(1, parseInt(document.getElementById('drBulan').value, 10) || 1);
    const hari = Math.min(31, Math.max(1, parseInt(document.getElementById('drHari').value, 10) || 1));
    const per = Math.ceil(nominal / bulan / 1000) * 1000;
    const I = daruratInfo();
    const old = I.plan;
    const template = { tipe: 'Transfer', kantong: DARURAT_KANTONG, pos: DARURAT_ISI, deskripsi: 'Isi ulang dana darurat', akunSumber: document.getElementById('drOps').value,
      akunTujuan: akun, nominal: old ? old.template.nominal + per : per, dicatatOleh: drOleh };
    bgWrite('saveBerulang', { id: old ? old.id : newRequestId().replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32), hari: old ? old.hari : hari, template, terakhir: old ? old.terakhir : '' },
      `Rencana isi ulang ${formatRp(template.nominal)}/bulan tersimpan`);
  }
  closeModal('daruratModal');
  showToast(`🛟 Dana darurat dipakai: ${formatRp(nominal)} (di luar anggaran bulanan)`);
}

function isiUlangSekarang() {
  const acc = daruratAccount(), I = daruratInfo();
  if (!acc || !I.sisa) return;
  fillTxForm({ tanggal: isoOf(startOfToday()), tipe: 'Transfer', kantong: DARURAT_KANTONG, pos: DARURAT_ISI, deskripsi: 'Isi ulang dana darurat',
    akunSumber: (I.plan && I.plan.template.akunSumber) || (opsAccount() || {}).nama || '', akunTujuan: acc.nama, nominal: Math.min(I.sisa, (I.plan && I.plan.template.nominal) || I.sisa),
    dicatatOleh: (getMe() && getMe().peran) || 'Istri' });
}

document.getElementById('daruratForm').addEventListener('submit', daruratSubmit);
document.querySelectorAll('[data-drr]').forEach(b => b.addEventListener('click', () => setDrRencana(b.dataset.drr)));
document.querySelectorAll('[data-dro]').forEach(b => b.addEventListener('click', () => selectDrOleh(b.dataset.dro)));
['drNominal', 'drBulan'].forEach(id => document.getElementById(id).addEventListener('input', updateDrPreview));


// =====================================================================
// FITUR D1 (hanya saat memakai Cloudflare): cari semua riwayat, tempat sampah,
// riwayat perubahan per transaksi, laporan antar tahun.
// =====================================================================
function txLine(t, right) {
  return `<div class="mini-tx">
    ${catIcon(txStyle(t))}
    <div class="mt-main"><div class="tx-name">${txNameHtml(t)}</div>
      <div class="tx-meta">${escapeHtml(t.tanggalDisplay || '')} · ${escapeHtml(t.pos)} · ${escapeHtml(t.akunSumber || '')}${t.akunTujuan ? ' → ' + escapeHtml(t.akunTujuan) : ''} · ${escapeHtml(t.dicatatOleh || '')}</div></div>
    ${right || `<div class="mt-amt num ${t.tipe === 'Pemasukan' ? 'text-emerald' : (t.tipe === 'Transfer' ? '' : 'text-rose')}">${t.tipe === 'Pemasukan' ? '+' : (t.tipe === 'Transfer' ? '' : '-')}${formatRp(t.nominal)}</div>`}
  </div>`;
}

function openCari() {
  const opt = (list, label) => `<option value="">${label}</option>` + list.map(x => `<option>${escapeHtml(x)}</option>`).join('');
  document.getElementById('cariAkun').innerHTML = opt((appState.accounts || []).map(a => a.nama), 'Semua');
  document.getElementById('cariPos').innerHTML = opt(Array.from(new Set((appState.posOptions || []).map(o => o.pos))), 'Semua');
  document.getElementById('cariModal').classList.add('open');
  setTimeout(() => document.getElementById('cariQ').focus(), 50);
}
async function cariRun(e) {
  if (e) e.preventDefault();
  const box = document.getElementById('cariHasil');
  box.innerHTML = '<div class="pay-note">Mencari…</div>';
  const v = id => document.getElementById(id).value;
  try {
    const r = await callApi('cariTransaksi', { payload: { q: v('cariQ'), dari: v('cariDari'), sampai: v('cariSampai'), akun: v('cariAkun'), pos: v('cariPos'), tipe: v('cariTipe'), oleh: v('cariOleh') } });
    if (!r || !r.ok) throw new Error((r && r.message) || 'Gagal mencari.');
    const max = Math.max(1, ...r.perPeriode.map(x => x.total));
    box.innerHTML = !r.jumlah ? '<div class="quick-empty">Tidak ada transaksi yang cocok.</div>' : `
      <div class="cari-sum"><b class="num">${r.jumlah}</b> transaksi${r.total.pengeluaran ? ` · keluar <b class="num text-rose">${formatRp(r.total.pengeluaran)}</b>` : ''}${r.total.pemasukan ? ` · masuk <b class="num text-emerald">${formatRp(r.total.pemasukan)}</b>` : ''}${r.total.transfer ? ` · transfer <b class="num">${formatRp(r.total.transfer)}</b>` : ''}</div>
      ${r.perPeriode.length > 1 ? `<div class="cari-bars">${r.perPeriode.slice(-12).map(x => `<div title="${x.periode}: ${formatRp(x.total)}"><i style="height:${Math.max(4, Math.round(x.total / max * 100))}%"></i><span>${x.periode.replace(' 20', '<br>')}</span></div>`).join('')}</div>` : ''}
      <div class="list-card">${r.items.map(t => txLine(t)).join('')}</div>
      ${r.jumlah > r.items.length ? `<p class="pay-note">Menampilkan ${r.items.length} terbaru dari ${r.jumlah}. Persempit dengan filter.</p>` : ''}`;
  } catch (err) { box.innerHTML = `<div class="notif-msg">${escapeHtml(err.message || String(err))}</div>`; }
}

async function openSampah() {
  document.getElementById('sampahModal').classList.add('open');
  const box = document.getElementById('sampahList');
  box.innerHTML = '<div class="pay-note">Memuat…</div>';
  try {
    await waitForSyncIdle();
    const r = await callApi('tempatSampah', {});
    if (!r || !r.ok) throw new Error((r && r.message) || 'Gagal memuat.');
    box.innerHTML = !r.items.length ? '<div class="quick-empty">Tidak ada transaksi terhapus dalam 30 hari terakhir.</div>'
      : `<div class="list-card">${r.items.map(t => txLine(t, `<div class="sampah-act"><b class="num">${formatRp(t.nominal)}</b><small>dihapus ${new Date(t.diubah).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</small><button type="button" class="btn btn-primary btn-sm" onclick="pulihkan(${t.id})">Kembalikan</button></div>`)).join('')}</div>`;
  } catch (err) { box.innerHTML = `<div class="notif-msg">${escapeHtml(err.message || String(err))}</div>`; }
}
async function pulihkan(id) {
  const ok = await simpleWrite('pulihkanTransaksi', { id }, 'Mengembalikan...', 'Transaksi dikembalikan', null);
  if (ok) openSampah();
}

async function openRiwayat(id, nama) {
  document.getElementById('riwayatModal').classList.add('open');
  const box = document.getElementById('riwayatList');
  box.innerHTML = '<div class="pay-note">Memuat…</div>';
  try {
    const r = await callApi('riwayatTransaksi', { payload: { id } });
    if (!r || !r.ok) throw new Error((r && r.message) || 'Gagal memuat.');
    const fmt = w => new Date(w).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
    const label = { addTransaction: '➕ Dicatat', updateTransaction: '✏️ Diubah', deleteTransaction: '🗑️ Dihapus', pulihkanTransaksi: '♻️ Dikembalikan' };
    box.innerHTML = `<div class="tx-name" style="margin-bottom:8px">${escapeHtml(nama || '')}</div><div class="timeline">
      ${r.diimpor ? `<div class="tl"><b>📥 Disalin dari Google Sheet</b><span>${r.dibuat ? fmt(r.dibuat) : ''}</span></div>` : ''}
      ${r.log.map(l => `<div class="tl"><b>${label[l.aksi] || l.aksi}</b><span>${fmt(l.waktu)}</span>
        ${l.aksi === 'updateTransaction' ? `<div class="tl-diff"><em>Sebelum:</em> ${escapeHtml(l.sebelumnya)}<br><em>Sesudah:</em> ${escapeHtml(l.rincian)}</div>` : `<div class="tl-diff">${escapeHtml(l.aksi === 'deleteTransaction' ? l.sebelumnya : l.rincian)}</div>`}</div>`).join('')}
    </div>`;
  } catch (err) { box.innerHTML = `<div class="notif-msg">${escapeHtml(err.message || String(err))}</div>`; }
}

// ---------- Laporan antar tahun ----------
let tahunanData = null, tahunanKey = '', tahunPilih = null;
async function renderTahunan() {
  const box = document.getElementById('lapTahunan');
  if (!box) return;
  if (!onCloudflare()) { box.innerHTML = ''; return; }
  const key = (serverState && serverState.transaksiInfo && serverState.transaksiInfo.total) + '|' + ((serverState && serverState._sentAt) || '');
  if (key !== tahunanKey) {
    tahunanKey = key;
    try { const r = await callApi('laporanTahunan', {}); if (r && r.ok) tahunanData = r; } catch (e) {}
  }
  const d = tahunanData;
  if (!d || !d.tahun.length) { box.innerHTML = ''; return; }
  if (!tahunPilih || d.tahun.indexOf(tahunPilih) === -1) tahunPilih = d.tahun[0];
  const y = tahunPilih, py = y - 1;
  const per = (yy, m) => d.periode[MONTHS_ID[m] + ' ' + yy] || { masuk: 0, keluar: 0, tabung: 0, darurat: 0, n: 0 };
  const tot = yy => MONTHS_ID.reduce((a, _, m) => { const p = per(yy, m); a.masuk += p.masuk; a.keluar += p.keluar; a.tabung += p.tabung; a.darurat += p.darurat; if (p.n) a.bulan++; return a; }, { masuk: 0, keluar: 0, tabung: 0, darurat: 0, bulan: 0 });
  const T = tot(y), P = tot(py);
  const max = Math.max(1, ...MONTHS_ID.map((_, m) => Math.max(per(y, m).keluar, per(py, m).keluar)));
  const chg = (a, b) => b ? Math.round((a - b) / b * 100) : null;
  const posY = d.posPerTahun[y] || {}, posP = d.posPerTahun[py] || {};
  const top = Object.entries(posY).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const kas = MONTHS_ID.map(m => d.kasAkhir[m + ' ' + y]).filter(v => v !== undefined);
  const kmax = Math.max(1, ...kas.map(v => Math.abs(v)));
  box.innerHTML = `
    <div class="panel wide">
      <div class="panel-row"><div class="panel-title">📅 Laporan tahunan</div>
        <div class="yr-chips">${d.tahun.slice(0, 4).map(t => `<button type="button" class="chip${t === y ? ' on' : ''}" onclick="tahunPilih=${t};renderTahunan()">${t}</button>`).join('')}</div></div>
      <div class="yr-tot">
        <div><span>Pemasukan ${y}</span><b class="num text-emerald">${formatRpShort(T.masuk)}</b>${chg(T.masuk, P.masuk) !== null ? `<small class="vs ${T.masuk >= P.masuk ? 'good' : 'bad'}">${T.masuk >= P.masuk ? '▲' : '▼'} ${Math.abs(chg(T.masuk, P.masuk))}% vs ${py}</small>` : ''}</div>
        <div><span>Pengeluaran ${y}</span><b class="num text-rose">${formatRpShort(T.keluar)}</b>${chg(T.keluar, P.keluar) !== null ? `<small class="vs ${T.keluar <= P.keluar ? 'good' : 'bad'}">${T.keluar >= P.keluar ? '▲' : '▼'} ${Math.abs(chg(T.keluar, P.keluar))}% vs ${py}</small>` : ''}</div>
        <div><span>Ditabung ${y}</span><b class="num">${formatRpShort(T.tabung)}</b><small class="vs">rata-rata ${formatRpShort(T.bulan ? T.keluar / T.bulan : 0)}/bln keluar</small></div>
      </div>
      <div class="yr-bars">${MONTHS_ID.map((m, i) => `<div><div class="yr-cols"><i class="prev" style="height:${Math.round(per(py, i).keluar / max * 100)}%"></i><i class="cur" style="height:${Math.round(per(y, i).keluar / max * 100)}%"></i></div><span>${m}</span></div>`).join('')}</div>
      <div class="legend"><span><i class="cur"></i>Pengeluaran ${y}</span><span><i class="prev"></i>${py}</span></div>
      ${T.darurat ? `<p class="pay-note">🛟 Termasuk ${formatRp(T.darurat)} dari dana darurat sepanjang ${y}.</p>` : ''}
      ${top.length ? `<div class="harga-sec" style="margin-top:12px">Pos terbesar ${y}</div>
        ${top.map(([pos, v]) => { const c = chg(v, posP[pos] || 0); return `<div class="inc-row"><span class="nm">${escapeHtml(pos)}</span><strong class="num">${formatRpShort(v)}</strong>${c !== null ? `<em class="${c > 0 ? 'text-rose' : 'text-emerald'}">${c > 0 ? '▲' : '▼'}${Math.abs(c)}%</em>` : '<em>baru</em>'}</div>`; }).join('')}` : ''}
      ${kas.length ? `<div class="harga-sec" style="margin-top:12px">Saldo semua rekening di akhir periode · terakhir <b class="num">${formatRp(kas[kas.length - 1])}</b></div>
        <div class="nw-bars">${MONTHS_ID.map(m => { const v = d.kasAkhir[m + ' ' + y]; return `<div class="nw-b"><i style="height:${v === undefined ? 0 : Math.max(3, Math.round(Math.max(0, v) / kmax * 100))}%"></i><span>${m}</span></div>`; }).join('')}</div>` : ''}
    </div>`;
}

document.getElementById('cariForm').addEventListener('submit', cariRun);


// =====================================================================
// TAG (#mudik2026) & PECAH TRANSAKSI (satu struk → beberapa pos)
// =====================================================================
const TAG_RE = /#[A-Za-z0-9_\-]{2,30}/g;
const TAG_KEY = 'mencatat_uang_tags_v1';
function tagsOf(text) { return Array.from(new Set((String(text || '').match(TAG_RE) || []).map(x => x.toLowerCase()))); }
function txNameHtml(t) {
  const raw = String(t.deskripsi || t.pos || 'Transaksi');
  return escapeHtml(raw).replace(/#[A-Za-z0-9_\-]{2,30}/g, m => `<span class="tag" onclick="event.stopPropagation();cariTag('${m.toLowerCase()}')">${m}</span>`);
}
function recentTags() {
  let list = []; try { list = JSON.parse(localStorage.getItem(TAG_KEY) || '[]'); } catch (e) {}
  const seen = new Set(list);
  ((appState && appState.transactions) || []).forEach(t => tagsOf(t.deskripsi).forEach(g => { if (!seen.has(g)) { seen.add(g); list.push(g); } }));
  return list.slice(0, 8);
}
function rememberTags(text) {
  const tags = tagsOf(text); if (!tags.length) return;
  let list = []; try { list = JSON.parse(localStorage.getItem(TAG_KEY) || '[]'); } catch (e) {}
  localStorage.setItem(TAG_KEY, JSON.stringify(tags.concat(list.filter(x => tags.indexOf(x) === -1)).slice(0, 12)));
}
function renderTagSuggest() {
  const box = document.getElementById('txTagSuggest'); if (!box) return;
  const cur = tagsOf(document.getElementById('txDeskripsi').value);
  const list = recentTags().filter(g => cur.indexOf(g) === -1);
  box.innerHTML = list.length ? list.map(g => `<button type="button" class="chip tag-chip" data-tag="${g}">${g}</button>`).join('') : '<span class="pay-note" style="margin:0">Tulis #tag di catatan, mis. #mudik2026, untuk mengelompokkan pengeluaran.</span>';
  box.querySelectorAll('[data-tag]').forEach(b => b.addEventListener('click', () => {
    const el = document.getElementById('txDeskripsi'); el.value = (el.value.trim() + ' ' + b.dataset.tag).trim(); renderTagSuggest();
  }));
}
function cariTag(tag) {
  if (onCloudflare()) { openCari(); document.getElementById('cariQ').value = tag; cariRun(); return; }
  goTab('laporan'); setTimeout(() => { const el = document.getElementById('lapTag'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }, 100);
}

// Ringkasan tag: semua tahun dari D1, atau dari data yang termuat.
let tagData = null, tagKey = '';
async function renderTagRingkas() {
  const box = document.getElementById('lapTag'); if (!box) return;
  let items;
  if (onCloudflare()) {
    const key = (serverState && serverState._sentAt) || '';
    if (key !== tagKey) { tagKey = key; try { const r = await callApi('ringkasanTag', {}); if (r && r.ok) tagData = r.items; } catch (e) {} }
    items = tagData || [];
  } else {
    const m = {};
    ((appState && appState.transactions) || []).forEach(t => tagsOf(t.deskripsi).forEach(g => {
      const o = m[g] = m[g] || { tag: g, keluar: 0, masuk: 0, n: 0, dari: t.tanggal, sampai: t.tanggal };
      if (t.tipe === 'Pemasukan') o.masuk += t.nominal || 0; else if (t.tipe === 'Pengeluaran') o.keluar += t.nominal || 0;
      o.n++; if (t.tanggal && t.tanggal < o.dari) o.dari = t.tanggal; if (t.tanggal && t.tanggal > o.sampai) o.sampai = t.tanggal;
    }));
    items = Object.values(m).sort((a, b) => (b.sampai || '').localeCompare(a.sampai || ''));
  }
  box.innerHTML = !items.length ? '' : `
    <div class="panel wide">
      <div class="panel-title">🏷️ Tag</div>
      <div class="tag-list">${items.slice(0, 12).map(i => `<button type="button" class="tag-row" onclick="cariTag('${i.tag}')">
        <span class="tag">${escapeHtml(i.tag)}</span><span class="tx-meta">${i.n} catatan${i.dari ? ' · ' + fmtTglLong(i.dari) + (i.sampai !== i.dari ? '–' + fmtTglLong(i.sampai) : '') : ''}</span>
        <b class="num text-rose">${formatRp(i.keluar)}</b></button>`).join('')}</div>
    </div>`;
}

// Pecah transaksi
let splitRows = [];
function resetSplit(allowed) {
  splitRows = [];
  document.getElementById('splitGroup').classList.toggle('hidden', !allowed);
  renderSplit();
}
function splitParts() { return splitRows.map(r => ({ pos: r.pos, nominal: r.nominal || 0 })); }
function renderSplit() {
  const box = document.getElementById('splitRows'); if (!box) return;
  const opts = (appState && appState.posOptions || []).filter(o => o.tipe === 'Pengeluaran');
  const total = getMoney('txNominal');
  const used = splitRows.reduce((a, r) => a + (r.nominal || 0), 0);
  document.getElementById('btnSplit').textContent = splitRows.length ? '+ Tambah pos lain' : '✂️ Pecah struk ke beberapa pos';
  box.innerHTML = splitRows.map((r, i) => `<div class="split-row">
      <select class="select" data-si="${i}">${opts.map(o => `<option${o.pos === r.pos ? ' selected' : ''}>${escapeHtml(o.pos)}</option>`).join('')}</select>
      <div class="amount-wrap sm"><span>Rp</span><input type="text" class="num money-input" inputmode="numeric" data-sn="${i}" value="${r.nominal ? r.nominal.toLocaleString('id-ID') : ''}" placeholder="0" /></div>
      <button type="button" class="btn btn-ghost btn-sm" data-sx="${i}">✕</button></div>`).join('') +
    (splitRows.length ? `<div class="split-sum">Sisa untuk <b>${escapeHtml(document.getElementById('txPos').value)}</b>: <b class="num ${total - used > 0 ? '' : 'text-rose'}">${formatRp(total - used)}</b> dari total ${formatRp(total)}</div>` : '');
  box.querySelectorAll('[data-si]').forEach(el => el.addEventListener('change', () => { splitRows[+el.dataset.si].pos = el.value; renderSplit(); }));
  box.querySelectorAll('[data-sn]').forEach(el => el.addEventListener('input', () => {
    const n = parseInt(el.value.replace(/\D/g, ''), 10) || 0; splitRows[+el.dataset.sn].nominal = n;
    el.value = n ? n.toLocaleString('id-ID') : ''; updateSplitSum(); updateJatahHint();
  }));
  box.querySelectorAll('[data-sx]').forEach(el => el.addEventListener('click', () => { splitRows.splice(+el.dataset.sx, 1); renderSplit(); updateJatahHint(); }));
}
function updateSplitSum() {
  const el = document.querySelector('#splitRows .split-sum'); if (!el) return;
  const total = getMoney('txNominal'), used = splitRows.reduce((a, r) => a + (r.nominal || 0), 0);
  el.innerHTML = `Sisa untuk <b>${escapeHtml(document.getElementById('txPos').value)}</b>: <b class="num ${total - used > 0 ? '' : 'text-rose'}">${formatRp(total - used)}</b> dari total ${formatRp(total)}`;
}
document.getElementById('btnSplit').addEventListener('click', () => {
  if (document.getElementById('txTipe').value !== 'Pengeluaran') { showToast('Pecah struk hanya untuk pengeluaran.', true); return; }
  const opts = (appState.posOptions || []).filter(o => o.tipe === 'Pengeluaran' && o.pos !== document.getElementById('txPos').value && !splitRows.some(r => r.pos === o.pos));
  splitRows.push({ pos: (opts[0] || {}).pos || '', nominal: 0 });
  renderSplit();
  const inp = document.querySelectorAll('#splitRows [data-sn]'); if (inp.length) inp[inp.length - 1].focus();
});
document.getElementById('txNominal').addEventListener('input', updateSplitSum);
document.getElementById('txPos').addEventListener('change', updateSplitSum);
document.getElementById('txDeskripsi').addEventListener('input', renderTagSuggest);
document.getElementById('txDeskripsi').addEventListener('focus', renderTagSuggest);


// =====================================================================
// BUKA CEPAT: salinan data terakhir di HP, terenkripsi AES-GCM dengan kunci dari PIN (PBKDF2).
// Tanpa PIN yang benar salinan tidak bisa dibaca. Server tetap memeriksa PIN; bila ditolak, salinan dihapus.
// =====================================================================
const DATA_CACHE_KEY = 'mencatat_uang_data_v1';
let cacheCrypto = null, cacheTimer = null;
const b64e = u8 => btoa(String.fromCharCode.apply(null, u8));
const b64d = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function cacheKey(pin, salt) {
  const id = pin + '|' + b64e(salt);
  if (cacheCrypto && cacheCrypto.id === id) return cacheCrypto.key;
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 120000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  cacheCrypto = { id, key };
  return key;
}
function saveDataCache(res) {
  const pin = sessionStorage.getItem(STORAGE_KEYS.PIN);
  if (!pin || !(window.crypto && crypto.subtle)) return;
  clearTimeout(cacheTimer);
  cacheTimer = setTimeout(async () => {
    try {
      let old = null; try { old = JSON.parse(localStorage.getItem(DATA_CACHE_KEY) || 'null'); } catch (e) {}
      const salt = old && old.s ? b64d(old.s) : crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const copy = Object.assign({}, res); delete copy._clientMs; delete copy._via;
      const data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await cacheKey(pin, salt), new TextEncoder().encode(JSON.stringify(copy))));
      localStorage.setItem(DATA_CACHE_KEY, JSON.stringify({ s: b64e(salt), iv: b64e(iv), d: b64e(data), t: Date.now(), url: getApiUrl() }));
    } catch (e) {}
  }, 800);
}
async function showCachedData() {
  const pin = sessionStorage.getItem(STORAGE_KEYS.PIN);
  let c = null; try { c = JSON.parse(localStorage.getItem(DATA_CACHE_KEY) || 'null'); } catch (e) {}
  if (!pin || !c || c.url !== getApiUrl() || !(window.crypto && crypto.subtle)) return false;
  try {
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64d(c.iv) }, await cacheKey(pin, b64d(c.s)), b64d(c.d));
    const res = JSON.parse(new TextDecoder().decode(plain));
    res.fromCache = true; res._sentAt = 0;
    showMainApp();
    setServerState(res);
    restorePending();
    setRefreshing(true);
    return true;
  } catch (e) { return false; } // PIN berbeda dari saat disimpan: muat biasa dari server
}
async function refreshAfterCache() {
  try {
    // Buka aplikasi: tampilkan periode berjalan (bukan periode yang terakhir dilihat di salinan).
    const res = await callApi('getAppData', { selectedPeriode: periodeDipilih ? selectedPeriode : null });
    if (res && res.unauthorized) {
      localStorage.removeItem(DATA_CACHE_KEY);
      clearAuth(); appState = null; serverState = null;
      showAuthScreen();
      throw new Error(res.message || 'PIN tidak cocok.');
    }
    if (!res || !res.ok) throw new Error((res && res.message) || 'Gagal memperbarui data.');
    await waitForSyncIdle();
    setServerState(res);
  } catch (err) {
    showToast(err.message || String(err), true);
  } finally { setRefreshing(false); }
}
function setRefreshing(on) {
  let el = document.getElementById('refreshPill');
  if (!el) { el = document.createElement('div'); el.id = 'refreshPill'; el.className = 'refresh-pill'; el.textContent = 'Memperbarui…'; document.body.appendChild(el); }
  el.classList.toggle('show', on);
}


// =====================================================================
// RENCANA ANGGARAN PER PERIODE: susun sebelum gajian → setuju berdua → terkunci (geser beralasan) → evaluasi.
// Data: serverState.rencana (Cloudflare). Pos: {pos, kantong, a26, a1}.
// =====================================================================
const RC_BERLAKU = ['disepakati', 'arsip', 'ditutup'];
const RC_KANTONG = ['Pemasukan Rutin'].concat(['Tabungan Awal', 'Tagihan Tetap', 'Dapur & Rumah', 'Operasional & Jajan', 'Keluarga & Sosial', 'Sinking Fund']);
function rencanaR() { return (serverState && serverState.rencana) || null; }
function rencanaBerlaku(per) { const R = rencanaR(); const p = R && R.data[per]; return p && RC_BERLAKU.indexOf(p.status) !== -1 ? p : null; }
// Periode berjalan belum punya rencana yang disepakati: masih ditawarkan disusun (terlambat) di 10 hari pertama,
// atau bila drafnya sudah ada. Setelah itu fokus ke rencana periode berikutnya.
function rcTelatBoleh(R) {
  if (!R || rencanaBerlaku(R.kini)) return false;
  if (R.data[R.kini]) return true;
  const r = periodeRange(R.kini);
  return !!r && (startOfToday() - r.start) / DAY_MS <= 10;
}
function rencanaKunci() {
  const R = rencanaR();
  if (!onCloudflare() || !R || !rencanaBerlaku(R.kini)) return '';
  return `Anggaran ${R.kini} terkunci sesuai rencana. Untuk memindah anggaran pakai Geser anggaran; pos baru ditambahkan di rencana ${R.berikut}.`;
}
function siapaSaya() { return (getMe() && getMe().peran) || localStorage.getItem(STORAGE_KEYS.LAST_OLEH) || 'Istri'; }
function rcItems(plan, prev) {
  const d = {};
  const add = (p, n) => { d[p] = (d[p] || 0) + n; };
  if (prev && prev.status === 'ditutup' && prev.evaluasi) (prev.evaluasi.pilihan || []).forEach(x => { if (x.tujuan === 'bawa' && x.sisa > 0) add(x.pos, x.sisa); });
  (plan.geser || []).forEach(g => { add(g.dari, -g.nominal); add(g.ke, g.nominal); });
  return (plan.pos || []).map(p => {
    let a26 = p.a26 || 0, a1 = p.a1 || 0; const n = d[p.pos] || 0;
    if (n >= 0) { if (a1 > 0 || a26 === 0) a1 += n; else a26 += n; } else { let k = -n; const t = Math.min(a1, k); a1 -= t; k -= t; a26 = Math.max(0, a26 - k); }
    return { pos: p.pos, kantong: p.kantong, a26, a1, anggaran: a26 + a1, rencana: (p.a26 || 0) + (p.a1 || 0), ubah: n };
  });
}
function rcReal(per) {
  const m = {};
  ((appState && appState.transactions) || []).forEach(t => { if (t.periode === per && t.tipe !== 'Pemasukan') m[t.pos] = (m[t.pos] || 0) + (Number(t.nominal) || 0); });
  return m;
}
function rcStatus(plan) {
  if (!plan) return '<span class="rc-chip">Belum disusun</span>';
  if (plan.status === 'draf') return `<span class="rc-chip draf">Draf · ${['Suami', 'Istri'].map(x => (plan.setuju && plan.setuju[x] ? '✓ ' : '○ ') + x).join(' · ')}</span>`;
  if (plan.status === 'disepakati') return '<span class="rc-chip ok">Disepakati berdua ✓</span>';
  if (plan.status === 'arsip') return '<span class="rc-chip ok">Dibekukan</span>';
  return '<span class="rc-chip">Ditutup</span>';
}

function renderRencanaTodo(R) {
  const box = document.getElementById('rencanaTodo');
  if (!box) return;
  let html = '';
  if (R) {
    const next = R.data[R.berikut], lalu = R.data[R.lalu], me = siapaSaya();
    const day = +String(R.hariIni || '').slice(8, 10);
    if (lalu && (lalu.status === 'disepakati' || lalu.status === 'arsip')) {
      html = `<button type="button" class="todo-item" onclick="openEvaluasi('${R.lalu}')"><span class="todo-ico">📋</span><span><b>Evaluasi anggaran ${R.lalu}</b><small>Rencana vs realisasi, lalu tentukan sisa tiap pos</small></span>${icon('chevron-right')}</button>`;
    } else if (next && next.status === 'draf' && !(next.setuju && next.setuju[me])) {
      html = `<button type="button" class="todo-item" onclick="openRencana('${R.berikut}')"><span class="todo-ico">✍️</span><span><b>Setujui rencana ${R.berikut}</b><small>${['Suami', 'Istri'].filter(x => next.setuju && next.setuju[x]).join(' & ') || 'Draf'} sudah menyusun · giliran ${me}</small></span>${icon('chevron-right')}</button>`;
    } else if (rcTelatBoleh(R) && !(R.data[R.kini] && R.data[R.kini].setuju && R.data[R.kini].setuju[me])) {
      const k = R.data[R.kini];
      html = `<button type="button" class="todo-item" onclick="openRencana('${R.kini}')"><span class="todo-ico">⏰</span><span><b>${k ? 'Setujui' : 'Susun'} anggaran ${R.kini}</b><small>Periode sudah berjalan sejak ${fmtTgl(periodeRange(R.kini).start)}. Belum terlambat untuk disepakati; transaksi yang sudah dicatat ikut dihitung.</small></span>${icon('chevron-right')}</button>`;
    } else if (!next && day >= 18 && day <= 25) {
      html = `<button type="button" class="todo-item" onclick="openRencana('${R.berikut}')"><span class="todo-ico">🗓️</span><span><b>Susun anggaran ${R.berikut}</b><small>Tetapkan target tiap pos sebelum gajian tgl 26</small></span>${icon('chevron-right')}</button>`;
    }
  }
  box.innerHTML = html;
}
function renderRencana() {
  const box = document.getElementById('rencanaBox');
  if (!box) return;
  const R = rencanaR();
  renderRencanaTodo(onCloudflare() ? R : null);
  if (!onCloudflare() || !R) { box.innerHTML = ''; return; }
  const kini = R.data[R.kini], next = R.data[R.berikut], lalu = R.data[R.lalu];
  const range = periodeRange(R.berikut);
  const me = siapaSaya();
  const nGeser = kini && kini.geser ? kini.geser.length : 0;
  const evalBtn = lalu && (lalu.status === 'disepakati' || lalu.status === 'arsip')
    ? `<button type="button" class="rc-eval" onclick="openEvaluasi('${R.lalu}')"><b>📋 Evaluasi ${R.lalu}</b><span>Lihat rencana vs realisasi & tentukan sisa tiap pos</span><i>›</i></button>` : '';
  box.innerHTML = `
    <div class="panel wide rencana">
      <div class="panel-title">📋 Rencana anggaran</div>
      ${evalBtn}
      <div class="rc-row">
        <div><div class="rc-per">${R.kini} <small>periode ini</small></div>
          ${rencanaBerlaku(R.kini) ? `${rcStatus(kini)} <span class="rc-lock">🔒 terkunci${nGeser ? ' · ' + nGeser + ' geseran' : ''}</span>`
            : kini ? rcStatus(kini) + ' <span class="rc-lock">terlambat, masih bisa disepakati</span>' : rcTelatBoleh(R) ? '<span class="rc-chip">Belum ada rencana · terlambat, masih bisa disusun</span>' : '<span class="rc-chip">Tanpa rencana · anggaran bebas diubah</span>'}</div>
        ${rencanaBerlaku(R.kini) && kini.status !== 'ditutup' ? '<button type="button" class="btn btn-secondary btn-sm" onclick="openGeser()">🔀 Geser</button>'
          : rcTelatBoleh(R) ? `<div class="rc-acts">${kini && kini.status === 'draf' && !(kini.setuju && kini.setuju[me]) ? `<button type="button" class="btn btn-primary btn-sm" onclick="openRencana('${R.kini}')">Cek & setuju</button>` : ''}
            <button type="button" class="btn ${kini ? 'btn-secondary' : 'btn-primary'} btn-sm" onclick="openRencana('${R.kini}')">${kini ? 'Ubah' : 'Susun rencana'}</button></div>` : ''}
      </div>
      <div class="rc-row">
        <div><div class="rc-per">${R.berikut} <small>mulai ${range ? fmtTgl(range.start) : '26'}</small></div>${rcStatus(next)}</div>
        <div class="rc-acts">
          ${next && next.status === 'draf' && !(next.setuju && next.setuju[me]) ? `<button type="button" class="btn btn-primary btn-sm" onclick="openRencana('${R.berikut}', true)">Cek & setuju</button>` : ''}
          <button type="button" class="btn ${next ? 'btn-secondary' : 'btn-primary'} btn-sm" onclick="openRencana('${R.berikut}')">${next ? (next.status === 'draf' ? 'Ubah' : 'Lihat / ubah') : 'Susun rencana'}</button>
        </div>
      </div>
      ${!next ? `<p class="pay-note" style="margin:6px 0 0">Tetapkan target tiap pos sebelum gajian, sepakati berdua, lalu anggaran terkunci selama periode berjalan.</p>` : ''}
    </div>`;
}

// ---------- Susun rencana ----------
let rc = null;
function openRencana(per) {
  const R = rencanaR();
  const plan = R.data[per];
  const base = rencanaBerlaku(R.kini) ? rcItems(R.data[R.kini], R.data[R.lalu]).map(x => ({ pos: x.pos, kantong: x.kantong, a26: x.a26, a1: x.a1 }))
    : (appState.budgetItems || []).map(b => ({ pos: b.pos, kantong: b.kantong, a26: b.alokasi26 || 0, a1: b.alokasi1 || 0 }));
  rc = { per, plan, base, pos: JSON.parse(JSON.stringify(plan ? plan.pos : base)), me: siapaSaya() };
  document.getElementById('rcTitle').textContent = 'Rencana ' + per;
  const range = periodeRange(per);
  const telat = per === R.kini;
  document.getElementById('rcNote').innerHTML = telat
    ? `⏰ Periode ini sudah berjalan sejak ${fmtTgl(range.start)}. Rencana tetap bisa disusun & disepakati sekarang: begitu disetujui berdua langsung berlaku untuk seluruh periode (${fmtTgl(range.start)}–${fmtTgl(range.end)}), termasuk transaksi yang sudah dicatat, lalu terkunci.`
    : plan && plan.status === 'disepakati'
    ? 'Rencana ini sudah disepakati. Kalau diubah, perlu disetujui ulang berdua.'
    : `Berlaku ${fmtTgl(range.start)}–${fmtTgl(range.end)}. Isi alokasi tiap pos dari gaji tgl 26 & tgl 1 sampai semua uang punya tugas.`;
  document.getElementById('rcNewKantong').innerHTML = RC_KANTONG.map(k => `<option>${escapeHtml(k)}</option>`).join('');
  document.querySelectorAll('[data-rcme]').forEach(b => b.classList.toggle('active', b.dataset.rcme === rc.me));
  renderRcList();
  document.getElementById('rencanaModal').classList.add('open');
}
function rcHint(pos) {
  const R = rencanaR();
  const cur = (appState.budgetItems || []).find(b => b.pos === pos);
  const real = rcReal(R.kini)[pos] || 0;
  const avg = [1, 2, 3].map(i => rcReal(shiftPeriode(R.kini, -i))[pos] || 0);
  const n = avg.filter(Boolean).length;
  return `${R.kini.split(' ')[0]}: ${cur ? formatRpShort(cur.anggaran) : '—'} · terpakai ${formatRpShort(real)}${n ? ` · rata² ${formatRpShort(avg.reduce((a, b) => a + b, 0) / 3)}` : ''}`;
}
function rcSums() {
  const inc = { a26: 0, a1: 0 }, out = { a26: 0, a1: 0 };
  rc.pos.forEach(p => { const t = p.kantong === 'Pemasukan Rutin' ? inc : out; t.a26 += p.a26 || 0; t.a1 += p.a1 || 0; });
  return { inc, out };
}
function renderRcMeter() {
  const S = rcSums();
  const one = (lbl, i, o) => { const d = i - o; return `<div class="rc-m ${d === 0 ? 'ok' : d > 0 ? 'left' : 'over'}"><span>${lbl}</span><b class="num">${formatRpShort(i)}</b><small>${d === 0 ? 'semua punya tugas ✓' : d > 0 ? 'belum dialokasikan ' + formatRpShort(d) : 'lebih ' + formatRpShort(-d)}</small></div>`; };
  document.getElementById('rcMeter').innerHTML = one('Gaji tgl 26', S.inc.a26, S.out.a26) + one('Gaji tgl 1', S.inc.a1, S.out.a1);
  const baseBy = {}; rc.base.forEach(b => { baseBy[b.pos] = b; });
  const now = {}; rc.pos.forEach(p => { now[p.pos] = p; });
  const ch = [];
  rc.pos.forEach(p => { const b = baseBy[p.pos], t = (p.a26 || 0) + (p.a1 || 0); if (!b) ch.push(`<li class="up">${escapeHtml(p.pos)} <b>baru</b> ${formatRpShort(t)}</li>`); else { const d = t - (b.a26 || 0) - (b.a1 || 0); if (d) ch.push(`<li class="${d > 0 ? 'up' : 'down'}">${escapeHtml(p.pos)} ${formatRpShort(b.a26 + b.a1)} → <b>${formatRpShort(t)}</b> (${d > 0 ? '+' : '−'}${formatRpShort(Math.abs(d))})</li>`); } });
  rc.base.forEach(b => { if (!now[b.pos] && (b.a26 || b.a1)) ch.push(`<li class="down">${escapeHtml(b.pos)} <b>dihapus</b></li>`); });
  const dariLbl = rc.per === rencanaR().kini ? 'anggaran yang dipakai sekarang' : rencanaR().kini;
  document.getElementById('rcDiff').innerHTML = `<div class="harga-sec">Perubahan dari ${escapeHtml(dariLbl)}</div>` + (ch.length ? `<ul class="rc-diff">${ch.join('')}</ul>` : '<p class="pay-note">Sama persis dengan anggaran sebelumnya.</p>');
}
function renderRcList() {
  const groups = RC_KANTONG.map(k => ({ k, rows: rc.pos.map((p, i) => Object.assign({ i }, p)).filter(p => p.kantong === k) })).filter(g => g.rows.length);
  const fmt = n => n ? Number(n).toLocaleString('id-ID') : '';
  document.getElementById('rcList').innerHTML = groups.map(g => `<div class="rc-group"><div class="harga-sec">${escapeHtml(g.k)}</div>
    ${g.rows.map(p => `<div class="rc-item">
      <div class="rc-name"><b>${escapeHtml(p.pos)}</b><button type="button" class="btn btn-ghost btn-sm" data-rcx="${p.i}" title="Hapus pos">✕</button></div>
      <div class="rc-inputs"><label><span>tgl 26</span><input type="text" class="num money-input" inputmode="numeric" data-rci="${p.i}" data-f="a26" value="${fmt(p.a26)}" placeholder="0" /></label>
        <label><span>tgl 1</span><input type="text" class="num money-input" inputmode="numeric" data-rci="${p.i}" data-f="a1" value="${fmt(p.a1)}" placeholder="0" /></label></div>
      ${g.k !== 'Pemasukan Rutin' ? `<div class="rc-hint">${rcHint(p.pos)}</div>` : ''}
    </div>`).join('')}</div>`).join('');
  document.querySelectorAll('[data-rci]').forEach(el => el.addEventListener('input', () => {
    const n = parseInt(el.value.replace(/\D/g, ''), 10) || 0;
    rc.pos[+el.dataset.rci][el.dataset.f] = n; el.value = fmt(n); renderRcMeter();
  }));
  document.querySelectorAll('[data-rcx]').forEach(el => el.addEventListener('click', () => {
    const p = rc.pos[+el.dataset.rcx];
    if (confirm(`Hapus pos "${p.pos}" dari rencana ${rc.per}?`)) { rc.pos.splice(+el.dataset.rcx, 1); renderRcList(); }
  }));
  renderRcMeter();
}
async function rcSimpan(setuju) {
  const S = rcSums();
  if (setuju && (S.inc.a26 !== S.out.a26 || S.inc.a1 !== S.out.a1) &&
    !confirm('Alokasi belum pas dengan gaji (masih ada yang belum dialokasikan atau lebih). Tetap setujui?')) return;
  localStorage.setItem(STORAGE_KEYS.LAST_OLEH, rc.me);
  setLoading(true, 'Menyimpan rencana...');
  try {
    await waitForSyncIdle();
    const unchanged = rc.plan && rc.plan.status === 'draf' && JSON.stringify(rc.plan.pos) === JSON.stringify(rc.pos);
    let res = null;
    if (!unchanged) {
      res = await callApi('simpanRencana', { payload: { periode: rc.per, pos: rc.pos, oleh: rc.me, selectedPeriode } });
      if (!res || !res.ok) throw new Error((res && res.message) || 'Gagal menyimpan rencana.');
      setServerState(res);
    }
    if (setuju) {
      const plan = rencanaR().data[rc.per];
      res = await callApi('setujuiRencana', { payload: { periode: rc.per, peran: rc.me, diubah: plan && plan.diubah, selectedPeriode } });
      if (!res || !res.ok) { if (res && res.data) setServerState(res.data); throw new Error((res && res.message) || 'Gagal menyetujui.'); }
      setServerState(res);
    }
    closeModal('rencanaModal');
    const st = rencanaR().data[rc.per];
    showToast(st.status === 'disepakati' ? `✅ Rencana ${rc.per} disepakati berdua` : setuju ? `Disetujui ${rc.me}. Menunggu pasangan.` : 'Draf rencana tersimpan');
  } catch (err) { showToast(err.message || String(err), true); }
  finally { setLoading(false); }
}
document.getElementById('btnRcDraft').addEventListener('click', () => rcSimpan(false));
document.getElementById('btnRcSetuju').addEventListener('click', () => rcSimpan(true));
document.querySelectorAll('[data-rcme]').forEach(b => b.addEventListener('click', () => { rc.me = b.dataset.rcme; document.querySelectorAll('[data-rcme]').forEach(x => x.classList.toggle('active', x === b)); }));
document.getElementById('btnRcAdd').addEventListener('click', () => {
  const nm = document.getElementById('rcNewPos').value.trim(), k = document.getElementById('rcNewKantong').value;
  if (!nm) { showToast('Tulis nama pos baru.', true); return; }
  if (rc.pos.some(p => p.pos.toLowerCase() === nm.toLowerCase())) { showToast('Pos itu sudah ada.', true); return; }
  rc.pos.push({ pos: nm, kantong: k, a26: 0, a1: 0 });
  document.getElementById('rcNewPos').value = '';
  renderRcList();
  const inp = document.querySelectorAll(`[data-rci="${rc.pos.length - 1}"]`); if (inp.length) inp[inp.length - 1].focus();
});

// ---------- Geser anggaran ----------
let gsOleh = 'Istri';
function gsItems() {
  const R = rencanaR(); const real = rcReal(R.kini);
  return rcItems(R.data[R.kini], R.data[R.lalu]).filter(x => x.kantong !== 'Pemasukan Rutin').map(x => Object.assign(x, { sisa: x.anggaran - (real[x.pos] || 0) }));
}
function openGeser() {
  const R = rencanaR();
  if (!rencanaBerlaku(R.kini)) { showToast('Periode ini belum punya rencana yang disepakati.', true); return; }
  const items = gsItems();
  const opt = x => `<option value="${escapeHtml(x.pos)}">${escapeHtml(x.pos)} (sisa ${formatRpShort(x.sisa)})</option>`;
  const byS = items.slice().sort((a, b) => b.sisa - a.sisa);
  document.getElementById('gsDari').innerHTML = byS.map(opt).join('');
  document.getElementById('gsKe').innerHTML = items.slice().sort((a, b) => a.sisa - b.sisa).map(opt).join('');
  document.getElementById('gsAlasan').value = ''; setMoney('gsNominal', 0);
  gsOleh = siapaSaya(); document.querySelectorAll('[data-gso]').forEach(b => b.classList.toggle('active', b.dataset.gso === gsOleh));
  const g = (R.data[R.kini].geser || []).slice().reverse();
  document.getElementById('gsRiwayat').innerHTML = g.length ? `<div class="harga-sec" style="margin-top:14px">Riwayat geser ${R.kini}</div>` + g.map(x => `<div class="gs-row"><b class="num">${formatRp(x.nominal)}</b> ${escapeHtml(x.dari)} → ${escapeHtml(x.ke)}<div class="tx-meta">${escapeHtml(x.alasan)} · ${escapeHtml(x.oleh || '')} · ${new Date(x.waktu).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</div></div>`).join('') : '';
  gsPreview();
  document.getElementById('geserModal').classList.add('open');
}
function gsPreview() {
  const items = gsItems(), n = getMoney('gsNominal');
  const a = items.find(x => x.pos === document.getElementById('gsDari').value), b = items.find(x => x.pos === document.getElementById('gsKe').value);
  document.getElementById('gsPreview').innerHTML = a && b && n ? `<div>${escapeHtml(a.pos)}: sisa ${formatRp(a.sisa)} → <b class="${a.sisa - n < 0 ? 'text-rose' : ''}">${formatRp(a.sisa - n)}</b></div><div>${escapeHtml(b.pos)}: sisa ${formatRp(b.sisa)} → <b>${formatRp(b.sisa + n)}</b></div>` : '';
}
['gsDari', 'gsKe'].forEach(id => document.getElementById(id).addEventListener('change', gsPreview));
document.getElementById('gsNominal').addEventListener('input', gsPreview);
document.querySelectorAll('[data-gso]').forEach(b => b.addEventListener('click', () => { gsOleh = b.dataset.gso; document.querySelectorAll('[data-gso]').forEach(x => x.classList.toggle('active', x === b)); }));
document.getElementById('geserForm').addEventListener('submit', async e => {
  e.preventDefault();
  const R = rencanaR();
  const payload = { periode: R.kini, dari: document.getElementById('gsDari').value, ke: document.getElementById('gsKe').value, nominal: getMoney('gsNominal'), alasan: document.getElementById('gsAlasan').value.trim(), oleh: gsOleh, selectedPeriode };
  if (payload.dari === payload.ke) { showToast('Pilih pos asal dan tujuan yang berbeda.', true); return; }
  if (!(payload.nominal > 0)) { showToast('Isi nominal yang digeser.', true); return; }
  if (payload.alasan.length < 3) { showToast('Tulis alasannya dulu.', true); return; }
  const a = gsItems().find(x => x.pos === payload.dari);
  if (a && payload.nominal > a.sisa && !confirm(`Sisa ${payload.dari} hanya ${formatRp(a.sisa)}. Pos itu jadi minus. Tetap geser?`)) return;
  setLoading(true, 'Menggeser anggaran...');
  try {
    await waitForSyncIdle();
    const res = await callApi('geserAnggaran', { payload });
    if (!res || !res.ok) throw new Error((res && res.message) || 'Gagal menggeser.');
    setServerState(res); closeModal('geserModal');
    showToast(`🔀 ${formatRp(payload.nominal)} digeser ke ${payload.ke}`);
  } catch (err) { showToast(err.message || String(err), true); }
  finally { setLoading(false); }
});

// ---------- Evaluasi & tutup periode ----------
let ev = null;
function openEvaluasi(per) {
  const R = rencanaR();
  const plan = R.data[per];
  if (!plan) return;
  const real = rcReal(per);
  const rows = rcItems(plan, R.data[shiftPeriode(per, -1)]).filter(x => x.kantong !== 'Pemasukan Rutin' && x.kantong !== 'Tabungan Awal')
    .map(x => Object.assign(x, { terpakai: real[x.pos] || 0, sisa: x.anggaran - (real[x.pos] || 0), tujuan: x.kantong === 'Sinking Fund' || x.kantong === 'Tagihan Tetap' ? 'bawa' : 'tabung' }));
  ev = { per, rows, me: siapaSaya() };
  document.getElementById('evTitle').textContent = '📋 Evaluasi ' + per;
  document.querySelectorAll('[data-evme]').forEach(b => b.classList.toggle('active', b.dataset.evme === ev.me));
  renderEvaluasi();
  document.getElementById('evaluasiModal').classList.add('open');
}
function renderEvaluasi() {
  const plan = rencanaR().data[ev.per];
  const ok = ev.rows.filter(x => x.sisa >= 0).length, lewat = ev.rows.filter(x => x.sisa < 0);
  const bawa = ev.rows.filter(x => x.sisa > 0 && x.tujuan === 'bawa').reduce((a, x) => a + x.sisa, 0);
  const tabung = ev.rows.filter(x => x.sisa > 0 && x.tujuan === 'tabung').reduce((a, x) => a + x.sisa, 0);
  const g = plan.geser || [];
  document.getElementById('evBody').innerHTML = `
    <div class="ev-score"><b>${ok}/${ev.rows.length}</b> pos sesuai rencana${lewat.length ? ` · <span class="text-rose">${lewat.length} lewat ${formatRp(lewat.reduce((a, x) => a - x.sisa, 0))}</span>` : ' 🎉'}${g.length ? ` · ${g.length} geseran` : ''}</div>
    <p class="pay-note" style="margin:0 0 6px">Sisa tagihan yang belum dibayar & sinking fund sebaiknya <b>Bawa</b> ke periode berikutnya; sisa belanja harian bisa <b>Tabung</b>.</p>
    <div class="ev-list">${ev.rows.map((x, i) => `<div class="ev-row ${x.sisa < 0 ? 'over' : ''}">
      <div class="ev-main"><b>${escapeHtml(x.pos)}</b><div class="tx-meta">rencana ${formatRpShort(x.anggaran)}${x.ubah ? ` (${x.ubah > 0 ? '+' : '−'}${formatRpShort(Math.abs(x.ubah))} geser/bawa)` : ''} · terpakai ${formatRpShort(x.terpakai)}</div></div>
      <div class="ev-right"><b class="num ${x.sisa < 0 ? 'text-rose' : 'text-emerald'}">${x.sisa < 0 ? '−' : ''}${formatRpShort(Math.abs(x.sisa))}</b>
        ${x.sisa > 0 ? `<div class="ev-tg"><button type="button" class="${x.tujuan === 'bawa' ? 'on' : ''}" data-evi="${i}" data-t="bawa">Bawa</button><button type="button" class="${x.tujuan === 'tabung' ? 'on' : ''}" data-evi="${i}" data-t="tabung">Tabung</button></div>` : ''}</div>
    </div>`).join('')}</div>
    <div class="ev-sum"><div><span>Dibawa ke ${shiftPeriode(ev.per, 1)}</span><b class="num">${formatRp(bawa)}</b></div><div><span>Siap ditabung</span><b class="num text-emerald">${formatRp(tabung)}</b></div></div>
    ${g.length ? `<div class="harga-sec">Geseran selama ${ev.per}</div>${g.map(x => `<div class="gs-row">${formatRpShort(x.nominal)} ${escapeHtml(x.dari)} → ${escapeHtml(x.ke)} <span class="tx-meta">· ${escapeHtml(x.alasan)}</span></div>`).join('')}` : ''}`;
  document.querySelectorAll('[data-evi]').forEach(b => b.addEventListener('click', () => { ev.rows[+b.dataset.evi].tujuan = b.dataset.t; renderEvaluasi(); }));
}
document.querySelectorAll('[data-evme]').forEach(b => b.addEventListener('click', () => { ev.me = b.dataset.evme; document.querySelectorAll('[data-evme]').forEach(x => x.classList.toggle('active', x === b)); }));
document.getElementById('btnEvTutup').addEventListener('click', async () => {
  setLoading(true, 'Menutup periode...');
  try {
    await waitForSyncIdle();
    const res = await callApi('tutupPeriode', { payload: { periode: ev.per, oleh: ev.me, pilihan: ev.rows.filter(x => x.sisa > 0).map(x => ({ pos: x.pos, tujuan: x.tujuan })), selectedPeriode } });
    if (!res || !res.ok) throw new Error((res && res.message) || 'Gagal menutup periode.');
    setServerState(res); closeModal('evaluasiModal');
    const t = res.evaluasi ? res.evaluasi.tabung : 0;
    showToast(`✅ ${ev.per} ditutup${res.evaluasi && res.evaluasi.bawa ? ' · ' + formatRpShort(res.evaluasi.bawa) + ' dibawa' : ''}`);
    if (t > 0 && confirm(`Catat setor ${formatRp(t)} sisa anggaran ke tabungan sekarang?`)) {
      const acc = daruratAccount();
      fillTxForm({ tanggal: isoOf(startOfToday()), tipe: 'Transfer', kantong: 'Transfer Antar Akun', pos: 'Transfer Antar Akun', deskripsi: 'Setor sisa anggaran ' + ev.per,
        akunSumber: (opsAccount() || {}).nama || '', akunTujuan: acc ? acc.nama : '', nominal: t, dicatatOleh: ev.me });
    }
  } catch (err) { showToast(err.message || String(err), true); }
  finally { setLoading(false); }
});


// =====================================================================
// TAHAP 2: FORMULIR CATAT RINGKAS
// Jenis (Keluar/Masuk/Pindah) → nominal → pos tersering (ubin) → dompet → tanggal (Hari ini/Kemarin).
// Tipe & Kantong tetap terisi otomatis dari pos; bisa dilihat di "Opsi lain".
// =====================================================================
let akunManual = false;
function frequentPos(tipe) {
  const opts = ((appState && appState.posOptions) || []).filter(o => o.tipe === tipe && o.pos !== 'Pakai Dana Darurat' && o.pos !== 'Isi Ulang Dana Darurat');
  const n = {};
  ((appState && appState.transactions) || []).forEach(t => { if (t.tipe === tipe) n[t.pos] = (n[t.pos] || 0) + 1; });
  return opts.map((o, i) => ({ pos: o.pos, n: n[o.pos] || 0, i })).sort((a, b) => b.n - a.n || a.i - b.i).map(x => x.pos);
}
function renderPosGrid() {
  const box = document.getElementById('posGrid');
  if (!box || !appState) return;
  const tipe = document.getElementById('txTipe').value;
  const cur = document.getElementById('txPos').value;
  let list = frequentPos(tipe).slice(0, 6);
  if (cur && list.indexOf(cur) === -1) { const o = (appState.posOptions || []).find(x => x.pos === cur); if (o && o.tipe === tipe) list = [cur].concat(list.slice(0, 5)); }
  box.innerHTML = list.map(pos => {
    const o = (appState.posOptions || []).find(x => x.pos === pos) || {};
    return `<button type="button" class="pos-tile${pos === cur ? ' on' : ''}" data-pos="${escapeHtml(pos)}">${catIcon(txStyle({ pos, kantong: o.kantong, tipe }))}<span>${escapeHtml(pos)}</span></button>`;
  }).join('');
  box.querySelectorAll('[data-pos]').forEach(b => b.addEventListener('click', () => {
    document.getElementById('txPos').value = b.dataset.pos;
    onPosChange(); suggestAkun();
    if (typeof updateJatahHint === 'function') updateJatahHint();
    if (typeof updateSplitSum === 'function') updateSplitSum();
  }));
  const sel = document.getElementById('txPos');
  sel.classList.toggle('is-other', Boolean(cur) && list.indexOf(cur) === -1);
}
// Dompet: yang terakhir dipakai untuk pos ini (selama belum dipilih manual).
function suggestAkun() {
  if (akunManual || !appState) return;
  const pos = document.getElementById('txPos').value;
  const last = ((appState.transactions || []).filter(t => t.pos === pos && t.akunSumber).sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''))[0]);
  const sel = document.getElementById('txAkunSumber');
  const tipe = document.getElementById('txTipe').value;
  const hindari = nama => tipe !== 'Pemasukan' && isTabunganAkun(nama) && pos !== 'Pakai Dana Darurat';
  if (last && !hindari(last.akunSumber) && [...sel.options].some(o => o.value === last.akunSumber)) sel.value = last.akunSumber;
  else if (hindari(sel.value)) { const o = opsAccount(); if (o) sel.value = o.nama; }
}
function renderDateChips() {
  const box = document.getElementById('dateChips'); if (!box) return;
  const t = startOfToday(), y = new Date(t.getFullYear(), t.getMonth(), t.getDate() - 1);
  const v = document.getElementById('txTanggal').value;
  box.innerHTML = [['Hari ini', isoOf(t)], ['Kemarin', isoOf(y)]].map(([l, iso]) => `<button type="button" class="chip${v === iso ? ' on' : ''}" data-tgl="${iso}">${l}</button>`).join('');
  box.querySelectorAll('[data-tgl]').forEach(b => b.addEventListener('click', () => { document.getElementById('txTanggal').value = b.dataset.tgl; renderDateChips(); }));
}
function renderTxMoreSum() {
  const el = document.getElementById('txMoreSum'); if (!el) return;
  el.textContent = '· ' + document.getElementById('txTipe').value + ' · ' + (document.getElementById('txKantong').value || '-');
}
document.querySelectorAll('#tipeSeg [data-tipe]').forEach(b => b.addEventListener('click', () => {
  const tipe = b.dataset.tipe;
  document.getElementById('txTipe').value = tipe;
  const opt = document.getElementById('txPos').selectedOptions[0];
  if (!opt || opt.dataset.tipe !== tipe) { const f = frequentPos(tipe)[0]; if (f) document.getElementById('txPos').value = f; }
  onPosChange(); suggestAkun();
  if (typeof updateJatahHint === 'function') updateJatahHint();
}));
document.getElementById('txAkunSumber').addEventListener('change', () => { akunManual = true; });
document.getElementById('txTanggal').addEventListener('change', renderDateChips);
document.getElementById('txKantong').addEventListener('input', renderTxMoreSum);

// =====================================================================
// TAHAP 2: TAB ANGGARAN TENANG — satu baris per pos, detail saat diketuk, kelompok bisa dilipat.
// =====================================================================
const LIPAT_KEY = 'mencatat_uang_lipat_v1';
function lipatSet() { try { return new Set(JSON.parse(localStorage.getItem(LIPAT_KEY) || '[]')); } catch (e) { return new Set(); } }
function toggleLipat(k) {
  const set = lipatSet(); set.has(k) ? set.delete(k) : set.add(k);
  localStorage.setItem(LIPAT_KEY, JSON.stringify([...set]));
  renderBudgets();
}
let pmPos = '';
function openPosDetail(pos) {
  pmPos = pos;
  const b = ((appState.dashboard && appState.dashboard.posSummary) || []).find(x => x.pos === pos);
  if (!b) return;
  dueChipPos.length = 0; jatahChipPos.length = 0;
  const color = getProgressColor(b.status);
  const R = rencanaR && rencanaR();
  const plan = R && onCloudflare() ? rencanaBerlaku(selectedPeriode) : null;
  const item = plan ? rcItems(plan, R.data[shiftPeriode(selectedPeriode, -1)]).find(x => x.pos === pos) : null;
  document.getElementById('pmTitle').textContent = pos;
  document.getElementById('pmBody').innerHTML = `
    <div class="pm-kantong">${catIcon(kantongStyle(b.kantong))}<span>${escapeHtml(b.kantong)} · ${escapeHtml(selectedPeriode)}</span></div>
    <div class="pm-big num ${b.sisa < 0 ? 'text-rose' : ''}">${b.sisa < 0 ? 'Lebih ' + formatRp(-b.sisa) : 'Sisa ' + formatRp(b.sisa)}</div>
    <div class="k-track big"><div style="width:${Math.min(100, Math.max(0, b.persen))}%;background:${color}"></div></div>
    <div class="pm-grid">
      <div><span>Terpakai</span><b class="num">${formatRp(b.realisasi)}</b></div>
      <div><span>Anggaran</span><b class="num">${formatRp(b.anggaran)}</b></div>
      <div><span>Gaji tgl 26</span><b class="num">${formatRp(b.alokasi26)}</b></div>
      <div><span>Gaji tgl 1</span><b class="num">${formatRp(b.alokasi1)}</b></div>
    </div>
    <div class="pm-status" style="color:${color}">${escapeHtml(b.status)} · ${b.persen}%${item && item.ubah ? ` · rencana ${formatRpShort(item.rencana)} ${item.ubah > 0 ? '+' : '−'}${formatRpShort(Math.abs(item.ubah))} geser/bawa` : ''}</div>
    <div class="pm-chips">${b.kantong === 'Tagihan Tetap' ? dueChip(b.pos) : ''}${jatahBlock(b)}</div>
    <div class="modal-actions">
      <button type="button" class="btn btn-secondary" onclick="closeModal('posModal');openTxModal();document.getElementById('txPos').value=${JSON.stringify(pos).replace(/"/g, '&quot;')};onPosChange();suggestAkun();updateJatahHint()">+ Catat di pos ini</button>
      <span class="spacer"></span>
      <button type="button" class="btn btn-primary" onclick="closeModal('posModal');openBudgetModal(${b.rowNum || 'null'})">${plan ? 'Geser anggaran' : 'Ubah anggaran'}</button>
    </div>`;
  document.getElementById('posModal').classList.add('open');
}


// =====================================================================
// TAHAP 3: TEKS BESAR — seluruh tampilan diperbesar ±15%, diingat per HP.
// =====================================================================
const TEKS_BESAR_KEY = 'mencatat_uang_teks_besar';
function teksBesarOn() { return localStorage.getItem(TEKS_BESAR_KEY) === '1'; }
function toggleTeksBesar() {
  const on = !teksBesarOn();
  localStorage.setItem(TEKS_BESAR_KEY, on ? '1' : '0');
  document.body.classList.toggle('teks-besar', on);
  document.getElementById('menuPanel').classList.add('hidden');
  if (appState) renderData(); else renderAturPage();
  showToast(on ? 'Teks besar aktif' : 'Teks besar dimatikan');
}
document.body.classList.toggle('teks-besar', teksBesarOn());


// =====================================================================
// PEMASUKAN TAMBAHAN (bonus, THR, freelance, jualan, hadiah): di luar anggaran bulanan,
// langsung dicatat ke rekening tujuannya. Pembagian bawaan bisa diatur & disimpan (per HP).
// =====================================================================
const TAMBAH_KEY = 'mencatat_uang_bagi_tambahan_v1';
const TAMBAH_SUMBER = [['Bonus/THR', '🎁'], ['Freelance', '💻'], ['Jualan', '🛍️'], ['Hadiah', '🎀'], ['Lainnya', '💰']];
function aturanTambah() {
  try { return Object.assign({ darurat: 100, tabungan: 0, kebutuhan: 0, alihkan: true }, JSON.parse(localStorage.getItem(TAMBAH_KEY) || '{}')); }
  catch (e) { return { darurat: 100, tabungan: 0, kebutuhan: 0, alihkan: true }; }
}
function daruratPenuh() {
  const acc = daruratAccount(); if (!acc) return false;
  const t = (appState.targets || []).find(x => /darurat/i.test(x.nama));
  return !!t && t.nominal > 0 && acc.saldoAkhir >= t.nominal;
}
let tb = null;
function openTambahan() {
  if (!appState) return;
  document.getElementById('menuPanel').classList.add('hidden');
  const A = aturanTambah();
  const gabung = tabunganGabung();
  const penuh = !gabung && A.alihkan && daruratPenuh();
  tb = { sumber: 'Bonus/THR', pct: gabung ? { darurat: A.darurat + A.tabungan, tabungan: 0, kebutuhan: A.kebutuhan }
    : { darurat: penuh ? 0 : A.darurat, tabungan: penuh ? A.tabungan + A.darurat : A.tabungan, kebutuhan: A.kebutuhan }, manual: false, penuh, gabung };
  document.getElementById('tbRowTabungan').classList.toggle('hidden', gabung);
  document.getElementById('tbAlihkan').closest('label').classList.toggle('hidden', gabung);
  document.getElementById('tbLblDarurat').textContent = gabung ? '🛟 Dana darurat & tabungan' : '🛟 Dana darurat';
  const opt = sel => ((appState.accounts || []).map(a => `<option value="${escapeHtml(a.nama)}"${a.nama === sel ? ' selected' : ''}>${escapeHtml(a.nama)}</option>`).join(''));
  document.getElementById('tbAkunDarurat').innerHTML = opt((daruratAccount() || {}).nama);
  document.getElementById('tbAkunTabungan').innerHTML = opt((tabunganAccount() || {}).nama);
  document.getElementById('tbAkunKebutuhan').innerHTML = opt((opsAccount() || {}).nama);
  document.getElementById('tbSumber').innerHTML = TAMBAH_SUMBER.map(([k, e]) => `<button type="button" class="chip${k === tb.sumber ? ' on' : ''}" data-tbs="${k}">${e} ${k}</button>`).join('');
  document.querySelectorAll('[data-tbs]').forEach(b => b.addEventListener('click', () => { tb.sumber = b.dataset.tbs; document.querySelectorAll('[data-tbs]').forEach(x => x.classList.toggle('on', x === b)); }));
  document.getElementById('tbKet').value = '';
  document.getElementById('tbTanggal').value = isoOf(startOfToday());
  setMoney('tbNominal', 0);
  document.getElementById('tbSimpanAturan').checked = false;
  document.getElementById('tbAlihkan').checked = A.alihkan;
  document.getElementById('tbAturanNote').innerHTML = gabung ? `Tabungan & dana darurat digabung. Aturan bawaan: dana darurat & tabungan ${A.darurat + A.tabungan}% · kebutuhan ${A.kebutuhan}%`
    : penuh ? '🎉 Dana darurat sudah mencapai target, bagian dana darurat dialihkan ke tabungan.' : `Aturan bawaan: dana darurat ${A.darurat}% · tabungan ${A.tabungan}% · kebutuhan ${A.kebutuhan}%`;
  tbOleh = siapaSaya(); document.querySelectorAll('[data-tbo]').forEach(b => b.classList.toggle('active', b.dataset.tbo === tbOleh));
  tbHitung();
  document.getElementById('tambahanModal').classList.add('open');
}
let tbOleh = 'Istri';
const TB_ROWS = ['darurat', 'tabungan', 'kebutuhan'];
// Dari persen ke rupiah (dibulatkan ribuan; sisa pembulatan ke baris terbesar).
function tbHitung() {
  const n = getMoney('tbNominal');
  if (!tb.manual) {
    const v = {}; let used = 0;
    TB_ROWS.forEach(k => { v[k] = Math.floor(n * (tb.pct[k] || 0) / 100 / 1000) * 1000; used += v[k]; });
    const big = TB_ROWS.slice().sort((a, b) => (tb.pct[b] || 0) - (tb.pct[a] || 0))[0];
    if ((tb.pct[big] || 0) > 0) v[big] += n - used;
    TB_ROWS.forEach(k => setMoney('tbRp_' + k, v[k]));
  }
  TB_ROWS.forEach(k => document.querySelectorAll(`[data-tbp="${k}"]`).forEach(b => b.classList.toggle('on', !tb.manual && +b.dataset.v === (tb.pct[k] || 0))));
  const tot = TB_ROWS.reduce((a, k) => a + getMoney('tbRp_' + k), 0);
  const d = n - tot;
  document.getElementById('tbSisa').innerHTML = !n ? '' : d === 0 ? '✓ Semua terbagi' : d > 0 ? `Belum dibagi <b class="num">${formatRp(d)}</b>` : `<span class="text-rose">Lebih <b class="num">${formatRp(-d)}</b> dari nominal</span>`;
  document.getElementById('tbSisa').className = 'tb-sisa ' + (d === 0 ? 'ok' : 'warn');
}
function tbPct(k, v) {
  tb.manual = false;
  tb.pct[k] = v;
  const others = TB_ROWS.filter(x => x !== k && !(tb.gabung && x === 'tabungan'));
  let rest = 100 - v;
  const cur = others.reduce((a, x) => a + (tb.pct[x] || 0), 0);
  others.forEach((x, i) => { tb.pct[x] = i === others.length - 1 ? rest : Math.min(rest, cur ? Math.round((tb.pct[x] || 0) / cur * (100 - v)) : (i === 0 ? rest : 0)); rest -= tb.pct[x]; });
  tbHitung();
}
function tambahanSubmit(e) {
  e.preventDefault();
  const n = getMoney('tbNominal');
  if (!(n > 0)) { showToast('Isi nominal pemasukan.', true); return; }
  const parts = TB_ROWS.map(k => ({ k, rp: getMoney('tbRp_' + k), akun: document.getElementById('tbAkun' + k[0].toUpperCase() + k.slice(1)).value })).filter(x => x.rp > 0);
  const tot = parts.reduce((a, x) => a + x.rp, 0);
  if (tot !== n) { showToast(tot < n ? 'Masih ada yang belum dibagi.' : 'Pembagian melebihi nominal.', true); return; }
  const ket = document.getElementById('tbKet').value.trim();
  const label = { darurat: 'dana darurat', tabungan: 'tabungan', kebutuhan: 'kebutuhan' };
  parts.forEach(x => queueWrite({ kind: 'add', tempRow: -(++tempSeq), body: { payload: {
    tanggal: document.getElementById('tbTanggal').value, tipe: 'Pemasukan', kantong: 'Pemasukan Tambahan', pos: 'Pemasukan Tambahan',
    deskripsi: `${tb.sumber}${ket ? ': ' + ket : ''} → ${label[x.k]}`, akunSumber: x.akun, akunTujuan: '', nominal: x.rp, dicatatOleh: tbOleh, selectedPeriode } } }));
  if (document.getElementById('tbSimpanAturan').checked) {
    const pct = {}; TB_ROWS.forEach(k => { pct[k] = Math.round(getMoney('tbRp_' + k) / n * 100); });
    localStorage.setItem(TAMBAH_KEY, JSON.stringify(Object.assign(pct, { alihkan: document.getElementById('tbAlihkan').checked })));
  } else {
    const A = aturanTambah(); A.alihkan = document.getElementById('tbAlihkan').checked; localStorage.setItem(TAMBAH_KEY, JSON.stringify(A));
  }
  closeModal('tambahanModal');
  showToast(`💰 Pemasukan tambahan ${formatRp(n)} tercatat (di luar anggaran bulanan)`);
}
document.getElementById('tambahanForm').addEventListener('submit', tambahanSubmit);
document.getElementById('tbNominal').addEventListener('input', () => { tb.manual = false; tbHitung(); });
TB_ROWS.forEach(k => {
  document.getElementById('tbRp_' + k).addEventListener('input', () => { tb.manual = true; tbHitung(); });
  document.querySelectorAll(`[data-tbp="${k}"]`).forEach(b => b.addEventListener('click', () => tbPct(k, +b.dataset.v)));
});
document.querySelectorAll('[data-tbo]').forEach(b => b.addEventListener('click', () => { tbOleh = b.dataset.tbo; document.querySelectorAll('[data-tbo]').forEach(x => x.classList.toggle('active', x === b)); }));

// ---------- Kartu tabungan bulan ini (tab Tabungan) ----------
function renderTabunganBulan() {
  const box = document.getElementById('tbBulan');
  if (!box || !appState) return;
  const accs = (appState.accounts || []).filter(a => /tabungan/i.test(a.kategori));
  if (!accs.length) { box.innerHTML = ''; return; }
  const list = ((serverState && serverState.transactions) || []).filter(t => t.periode === selectedPeriode);
  const dAcc = daruratAccount();
  const row = a => {
    const rutin = list.filter(t => t.akunTujuan === a.nama && (t.kantong === 'Tabungan Awal' || t.pos === DARURAT_ISI)).reduce((x, t) => x + (t.nominal || 0), 0);
    const tabNames = new Set(accs.map(x => x.nama));
    const antar = t => t.tipe === 'Transfer' && tabNames.has(t.akunSumber) && tabNames.has(t.akunTujuan);
    const tambah = list.filter(t => (t.tipe === 'Pemasukan' && t.akunSumber === a.nama) || (t.tipe === 'Transfer' && !antar(t) && t.akunTujuan === a.nama && t.kantong !== 'Tabungan Awal' && t.pos !== DARURAT_ISI)).reduce((x, t) => x + (t.nominal || 0), 0);
    const keluar = list.filter(t => t.akunSumber === a.nama && t.tipe !== 'Pemasukan' && !antar(t)).reduce((x, t) => x + (t.nominal || 0), 0);
    const pindahNet = list.filter(antar).reduce((x, t) => x + (t.akunTujuan === a.nama ? t.nominal || 0 : 0) - (t.akunSumber === a.nama ? t.nominal || 0 : 0), 0);
    return `<div class="tbb-row">
      <div class="tbb-head"><b>${dAcc && a.nama === dAcc.nama ? '🛟 ' : '💰 '}${escapeHtml(a.nama)}</b><strong class="num">${formatRp(a.saldoAkhir)}</strong></div>
      <div class="tbb-flow">${rutin ? `<span class="in">+${formatRpShort(rutin)} setoran rutin</span>` : ''}${tambah ? `<span class="in2">+${formatRpShort(tambah)} tambahan</span>` : ''}${keluar ? `<span class="out">−${formatRpShort(keluar)} keluar</span>` : ''}${pindahNet ? `<span>↔ ${pindahNet > 0 ? '+' : '−'}${formatRpShort(Math.abs(pindahNet))} dipindah antar tabungan</span>` : ''}${!rutin && !tambah && !keluar && !pindahNet ? '<span>belum ada mutasi periode ini</span>' : ''}</div>
    </div>`;
  };
  box.innerHTML = `
    <div class="panel wide">
      <div class="panel-row"><div class="panel-title">💰 Tabungan & dana darurat · ${escapeHtml(selectedPeriode)}</div><button type="button" class="pill-link" onclick="openTambahan()">+ Pemasukan tambahan</button></div>
      ${accs.map(row).join('')}
      ${tabunganGabung() ? `<div class="tbb-note">🤝 Tabungan & dana darurat <b>digabung</b> di ${escapeHtml(dAcc.nama)}. Semua setoran (rutin maupun tambahan) menambah dana darurat.
        <button type="button" class="btn btn-ghost btn-sm" onclick="openPisahDarurat()">Nanti punya tabungan sendiri? Pisahkan</button></div>`
      : daruratBercampur() ? `<div class="tbb-tip">Dana darurat masih satu rekening dengan tabungan lain, jadi saldonya tidak bisa dipisah.
        <button type="button" class="btn btn-secondary btn-sm" onclick="openPisahDarurat()">Pisahkan rekening dana darurat</button></div>` : ''}
    </div>`;
}

// ---------- Pisahkan rekening dana darurat: buat rekening "Dana Darurat" lalu pindahkan saldonya ----------
function openPisahDarurat() {
  const src = daruratAccount();
  document.getElementById('psDari').textContent = src ? `${src.nama} (saldo ${formatRp(src.saldoAkhir)})` : '-';
  document.getElementById('psNama').value = 'Dana Darurat';
  setMoney('psNominal', 0);
  document.getElementById('pisahModal').classList.add('open');
}
async function pisahSubmit(e) {
  e.preventDefault();
  const src = daruratAccount();
  const nama = document.getElementById('psNama').value.trim();
  const n = getMoney('psNominal');
  if (!nama) { showToast('Isi nama rekening.', true); return; }
  if ((appState.accounts || []).some(a => a.nama.toLowerCase() === nama.toLowerCase())) { showToast('Nama rekening itu sudah ada.', true); return; }
  if (src && n > src.saldoAkhir) { showToast('Nominal melebihi saldo ' + src.nama + '.', true); return; }
  setLoading(true, 'Membuat rekening ' + nama + '...');
  try {
    await waitForSyncIdle();
    const res = await callApi('saveAccount', { payload: { nama, kategori: 'Tabungan', pemilik: 'Bersama', saldoAwal: 0, keterangan: 'Dana darurat keluarga', selectedPeriode } });
    if (!res || !res.ok) throw new Error((res && res.message) || 'Gagal membuat rekening.');
    setServerState(res);
    const t = (appState.targets || []).find(x => /darurat/i.test(x.nama));
    if (t) await callApi('saveTarget', { payload: { row: t.row, nama: t.nama, nominal: t.nominal, tenggat: t.tenggat || '', rekening: nama, selectedPeriode } }).then(r => { if (r && r.ok) setServerState(r); });
    if (n > 0 && src) queueWrite({ kind: 'add', tempRow: -(++tempSeq), body: { payload: { tanggal: isoOf(startOfToday()), tipe: 'Transfer', kantong: 'Transfer Antar Akun', pos: 'Transfer Antar Akun',
      deskripsi: 'Pisahkan dana darurat', akunSumber: src.nama, akunTujuan: nama, nominal: n, dicatatOleh: siapaSaya(), selectedPeriode } } });
    closeModal('pisahModal');
    showToast(`🛟 Rekening ${nama} dibuat${n ? ' · ' + formatRp(n) + ' dipindahkan' : ''}`);
  } catch (err) { showToast(err.message || String(err), true); }
  finally { setLoading(false); }
}
document.getElementById('pisahForm').addEventListener('submit', pisahSubmit);


// =====================================================================
// TAMBAH SALDO DANA DARURAT — tiga cara, dicatat berbeda supaya angka tetap benar:
//  1) Setor dari rekening lain  → Transfer: pos "Tabungan Dana Darurat" (pakai anggaran bulan ini) atau
//     "Transfer Antar Akun" (di luar anggaran). Bukan "Isi Ulang" agar hitungan "terpakai belum terisi" tetap jujur.
//  2) Uang baru masuk (bonus/THR) → form Pemasukan tambahan dengan 100% ke dana darurat.
//  3) Saldo sudah ada tapi belum tercatat → saldo awal rekening dana darurat disesuaikan (tanpa transaksi).
// =====================================================================
const DD_POS = 'Tabungan Dana Darurat';
let tsCara = 'setor';
function ddAnggaranSisa() {
  const b = ((appState.dashboard && appState.dashboard.posSummary) || []).find(x => x.pos === DD_POS);
  return b ? Math.max(0, b.sisa) : 0;
}
function openTambahSaldo() {
  const acc = daruratAccount();
  if (!acc) { showToast('Buat rekening dana darurat dulu di Tabungan & Aset.', true); return; }
  document.getElementById('menuPanel').classList.add('hidden');
  document.getElementById('ddAkun').textContent = `${acc.nama} · saldo ${formatRp(acc.saldoAkhir)}`;
  const opt = ((appState.accounts || []).filter(a => a.nama !== acc.nama).sort((a, b) => (b.saldoAkhir || 0) - (a.saldoAkhir || 0)));
  document.getElementById('ddDari').innerHTML = opt.map(a => `<option value="${escapeHtml(a.nama)}">${escapeHtml(a.nama)} (${formatRpShort(a.saldoAkhir)})</option>`).join('');
  const o = opsAccount(); if (o && o.nama !== acc.nama) document.getElementById('ddDari').value = o.nama;
  setMoney('ddNominal', 0); setMoney('ddSaldo', acc.saldoAkhir);
  document.getElementById('ddTanggal').value = isoOf(startOfToday());
  const sisa = ddAnggaranSisa();
  document.getElementById('ddPakaiAnggaran').checked = sisa > 0;
  document.getElementById('ddAnggaranNote').textContent = (appState.posOptions || []).some(x => x.pos === DD_POS)
    ? (sisa > 0 ? `Sisa anggaran pos ${DD_POS} bulan ini ${formatRp(sisa)}.` : `Anggaran pos ${DD_POS} bulan ini sudah terpenuhi; setoran lebih sebaiknya di luar anggaran.`)
    : `Tidak ada pos ${DD_POS} di anggaran; setoran dicatat di luar anggaran.`;
  document.getElementById('ddPakaiAnggaranRow').classList.toggle('hidden', !(appState.posOptions || []).some(x => x.pos === DD_POS));
  setTsCara('setor');
  ddPreview();
  document.getElementById('tambahSaldoModal').classList.add('open');
}
function setTsCara(c) {
  tsCara = c;
  document.querySelectorAll('[data-ddc]').forEach(b => b.classList.toggle('active', b.dataset.ddc === c));
  ['setor', 'baru', 'koreksi'].forEach(k => document.getElementById('dd_' + k).classList.toggle('hidden', k !== c));
  document.getElementById('btnDdSimpan').textContent = c === 'baru' ? 'Lanjut' : c === 'koreksi' ? 'Sesuaikan saldo' : 'Setor';
  ddPreview();
}
function ddPreview() {
  const acc = daruratAccount(); if (!acc) return;
  const box = document.getElementById('ddPreview');
  if (tsCara === 'setor') {
    const n = getMoney('ddNominal'), sisa = ddAnggaranSisa(), pakai = document.getElementById('ddPakaiAnggaran').checked;
    box.innerHTML = n ? `Saldo dana darurat ${formatRp(acc.saldoAkhir)} → <b class="num">${formatRp(acc.saldoAkhir + n)}</b>${pakai && n > sisa && sisa > 0 ? `<br><span class="text-rose">Melebihi sisa anggaran pos ${DD_POS} (${formatRp(sisa)}).</span>` : ''}` : '';
  } else if (tsCara === 'koreksi') {
    const d = getMoney('ddSaldo') - acc.saldoAkhir;
    box.innerHTML = d ? `Saldo tercatat ${formatRp(acc.saldoAkhir)} → <b class="num">${formatRp(acc.saldoAkhir + d)}</b> (${d > 0 ? '+' : '−'}${formatRp(Math.abs(d))}). Tidak dihitung sebagai pemasukan atau pengeluaran.` : 'Saldo sama dengan yang tercatat.';
  } else box.innerHTML = '';
}
async function tambahSaldoSubmit(e) {
  e.preventDefault();
  const acc = daruratAccount(); if (!acc) return;
  if (tsCara === 'baru') {
    closeModal('tambahSaldoModal');
    openTambahan();
    tb.pct = { darurat: 100, tabungan: 0, kebutuhan: 0 }; tb.manual = false;
    document.getElementById('tbAkunDarurat').value = acc.nama;
    document.getElementById('tbAturanNote').textContent = 'Semua ke dana darurat (bisa diubah).';
    tbHitung();
    return;
  }
  if (tsCara === 'setor') {
    const n = getMoney('ddNominal'), dari = document.getElementById('ddDari').value;
    if (!(n > 0)) { showToast('Isi nominal setoran.', true); return; }
    const src = (appState.accounts || []).find(a => a.nama === dari);
    if (src && n > src.saldoAkhir && !confirm(`Saldo ${dari} hanya ${formatRp(src.saldoAkhir)}. Tetap catat ${formatRp(n)}?`)) return;
    const pakai = document.getElementById('ddPakaiAnggaran').checked && !document.getElementById('ddPakaiAnggaranRow').classList.contains('hidden');
    const o = pakai ? (appState.posOptions || []).find(x => x.pos === DD_POS) : null;
    queueWrite({ kind: 'add', tempRow: -(++tempSeq), body: { payload: {
      tanggal: document.getElementById('ddTanggal').value, tipe: 'Transfer', kantong: o ? o.kantong : 'Transfer Antar Akun', pos: o ? DD_POS : 'Transfer Antar Akun',
      deskripsi: o ? 'Setor dana darurat' : 'Tambah dana darurat (di luar anggaran)', akunSumber: dari, akunTujuan: acc.nama, nominal: n, dicatatOleh: siapaSaya(), selectedPeriode } } });
    closeModal('tambahSaldoModal');
    showToast(`🛟 ${formatRp(n)} disetor ke ${acc.nama}${o ? '' : ' (di luar anggaran)'}`);
    return;
  }
  // koreksi saldo: sesuaikan saldo awal rekening
  const target = getMoney('ddSaldo'), d = target - acc.saldoAkhir;
  if (!d) { closeModal('tambahSaldoModal'); return; }
  if (!confirm(`Sesuaikan saldo ${acc.nama} menjadi ${formatRp(target)}? Saldo awal rekening diubah ${d > 0 ? '+' : '−'}${formatRp(Math.abs(d))}.`)) return;
  setLoading(true, 'Menyesuaikan saldo...');
  try {
    await waitForSyncIdle();
    const res = await callApi('saveAccount', { payload: { rowNum: acc.rowNum, nama: acc.nama, kategori: acc.kategori, pemilik: acc.pemilik, saldoAwal: (acc.saldoAwal || 0) + d, keterangan: acc.keterangan || '', selectedPeriode } });
    if (!res || !res.ok) throw new Error((res && res.message) || 'Gagal menyesuaikan saldo.');
    setServerState(res); closeModal('tambahSaldoModal');
    showToast(`🛟 Saldo ${acc.nama} sekarang ${formatRp(target)}`);
  } catch (err) { showToast(err.message || String(err), true); }
  finally { setLoading(false); }
}
document.getElementById('tambahSaldoForm').addEventListener('submit', tambahSaldoSubmit);
document.querySelectorAll('[data-ddc]').forEach(b => b.addEventListener('click', () => setTsCara(b.dataset.ddc)));
['ddNominal', 'ddSaldo'].forEach(id => document.getElementById(id).addEventListener('input', ddPreview));
document.getElementById('ddPakaiAnggaran').addEventListener('change', ddPreview);


// =====================================================================
// BOT TELEGRAM: pasang bot, sambungkan akun Suami/Istri dengan kode, lihat & putuskan akun.
// Token bot disimpan pengguna sendiri di Cloudflare (Secret TELEGRAM_TOKEN), tidak lewat aplikasi.
// =====================================================================
let tgInfo = null;
async function openTelegram() {
  document.getElementById('menuPanel').classList.add('hidden');
  document.getElementById('telegramModal').classList.add('open');
  if (!onCloudflare()) { document.getElementById('tgBody').innerHTML = '<div class="notif-msg">Bot Telegram butuh aplikasi yang sudah pindah ke Cloudflare.</div>'; return; }
  await renderTelegram();
}
async function renderTelegram(kode) {
  const box = document.getElementById('tgBody');
  if (!kode) box.innerHTML = '<div class="pay-note">Memuat…</div>';
  try {
    const r = await callApi('telegramStatus', {});
    if (!r || !r.ok) throw new Error((r && r.message) || 'Gagal memuat status bot.');
    tgInfo = r;
  } catch (err) { box.innerHTML = `<div class="notif-msg">${escapeHtml(err.message || String(err))}</div>`; return; }
  const r = tgInfo;
  const step = (n, done, title, body) => `<div class="tg-step${done ? ' done' : ''}"><span class="tg-n">${done ? '✓' : n}</span><div><b>${title}</b>${body ? `<div class="tg-sub">${body}</div>` : ''}</div></div>`;
  const peranAda = p => r.users.some(u => u.peran === p);
  box.innerHTML = `
    ${step(1, r.token, 'Buat bot & simpan tokennya', r.token ? `Bot: <b>@${escapeHtml(r.bot || '?')}</b>` : `
      <ol class="tg-ol"><li>Di Telegram buka <b>@BotFather</b> → kirim <code>/newbot</code> → beri nama (mis. <i>Uang Kita</i>) dan username berakhiran <i>bot</i>.</li>
      <li>Salin <b>token</b> yang diberikan (jangan dikirim ke siapa pun).</li>
      <li>Cloudflare → Workers &amp; Pages → <b>mencatat-uang</b> → Settings → <b>Variables and Secrets</b> → Add → tipe <b>Secret</b>, nama <code>TELEGRAM_TOKEN</code>, isi token → Deploy.</li>
      <li>Kembali ke sini & ketuk Muat ulang.</li></ol>
      <button type="button" class="btn btn-secondary btn-sm" onclick="renderTelegram()">Muat ulang</button>`)}
    ${step(2, r.terpasang, 'Pasang bot', r.token ? (r.terpasang ? 'Bot aktif menerima pesan.' + (r.galat ? ` <span class="text-rose">Galat terakhir: ${escapeHtml(r.galat)}</span>` : '') : '') + `
      <div><button type="button" class="btn ${r.terpasang ? 'btn-ghost' : 'btn-primary'} btn-sm" onclick="tgPasang()">${r.terpasang ? 'Pasang ulang' : 'Pasang bot'}</button></div>` : '')}
    ${step(3, r.users.length > 0, 'Sambungkan akun Telegram', r.terpasang ? `
      ${r.users.map(u => `<div class="tg-user">✈️ <b>${escapeHtml(u.peran)}</b> · ${escapeHtml(u.nama || '')} <button type="button" class="btn btn-ghost btn-sm" onclick="tgPutus('${escapeHtml(u.id)}')">Putuskan</button></div>`).join('')}
      <div class="tg-kode-row">${['Suami', 'Istri'].map(p => `<button type="button" class="btn ${peranAda(p) ? 'btn-ghost' : 'btn-secondary'} btn-sm" onclick="tgKode('${p}')">${peranAda(p) ? 'Kode baru' : 'Sambungkan'} ${p}</button>`).join('')}</div>
      ${kode ? `<div class="tg-kode"><div class="tg-big num">${kode.kode}</div><div>Untuk <b>${kode.peran}</b> · berlaku 10 menit</div>
        ${r.bot ? `<a class="btn btn-primary btn-sm" href="https://t.me/${encodeURIComponent(r.bot)}?start=${kode.kode}" target="_blank" rel="noopener">Buka @${escapeHtml(r.bot)} & sambungkan</a>` : ''}
        <div class="tg-sub">Atau kirim <code>/sambung ${kode.kode}</code> ke bot dari HP ${kode.peran}.</div></div>` : ''}` : '')}
    ${r.users.length ? `<div class="tg-tips"><b>Cara pakai</b><br>• Ketik: <code>sayur 35rb</code>, <code>bensin 20rb rek suami</code>, <code>kopi 15rb kemarin</code><br>• /sisa · /saldo · /hariini · /batal<br>• Mau di grup berdua? Tambahkan bot ke grup, lalu di @BotFather: <code>/setprivacy</code> → pilih bot → <b>Disable</b>.</div>` : ''}`;
}
async function tgPasang() {
  setLoading(true, 'Memasang bot...');
  try { const r = await callApi('telegramPasang', {}); if (!r || !r.ok) throw new Error((r && r.message) || 'Gagal memasang bot.'); showToast('✅ Bot terpasang'); }
  catch (err) { showToast(err.message || String(err), true); }
  finally { setLoading(false); }
  renderTelegram();
}
async function tgKode(peran) {
  try { const r = await callApi('telegramKode', { payload: { peran } }); if (!r || !r.ok) throw new Error((r && r.message) || 'Gagal membuat kode.'); renderTelegram(r); }
  catch (err) { showToast(err.message || String(err), true); }
}
async function tgPutus(id) {
  if (!confirm('Putuskan akun Telegram ini? Bot tidak akan melayaninya lagi.')) return;
  try { await callApi('telegramPutus', { payload: { id } }); showToast('Akun diputuskan'); } catch (err) { showToast(err.message || String(err), true); }
  renderTelegram();
}
