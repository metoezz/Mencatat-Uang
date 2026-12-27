// Jam tetap untuk semua uji: data contoh disusun untuk periode Des 2026, jadi "sekarang" dimulai
// 22 Des 2026 09.00 WIB lalu berjalan normal. Tanpa ini, hasil uji berubah begitu kalender lewat tgl 25.
// Bisa diganti lewat UJI_JAM (ISO) bila perlu.
const RealDate = Date;
const BASE = RealDate.parse(process.env.UJI_JAM || '2026-12-22T02:00:00Z');
const START = RealDate.now();
const now = () => BASE + (RealDate.now() - START);
class JamUji extends RealDate {
  constructor(...a) { if (a.length === 0) super(now()); else super(...a); }
  static now() { return now(); }
}
globalThis.Date = JamUji;
