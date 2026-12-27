# Mencatat Uang

Aplikasi pencatatan keuangan rumah tangga untuk Suami & Istri, dengan siklus buku **tanggal 26 s/d 25**.

- **Tampilan**: halaman statis (`index.html`, `css/`, `js/`). Bisa dipasang di layar utama HP (PWA).
  - **Alamat utama (Cloudflare Workers):** https://mencatat-uang.rahmatisnaini55.workers.dev
  - **Cadangan (GitHub Pages):** https://metoezz.github.io/Mencatat-Uang/
  - **Pratinjau cabang:** `https://<versi>-mencatat-uang.rahmatisnaini55.workers.dev`, dibuat otomatis untuk setiap cabang selain `main` (lihat Cloudflare → Workers & Pages → mencatat-uang → Deployments).
- **Backend**: Google Apps Script (`apps-script/Code.gs`) sebagai Web App (`/exec`).
- **Data**: Google Sheets "KITA KAYA RAYA MASUK SURGA AAMIIN" (bisa dibuka & diedit langsung).
- **Cadangan**: ZIP mingguan ke Cloudflare R2.
- **Simpan instan**: catat/edit/hapus langsung tampil dan masuk antrean di HP (`localStorage`). Server cukup
  menjawab "tersimpan" (balasan ringkas, `lean: true`), lalu aplikasi memuat ulang data lengkap diam-diam.
  Waktu tiap langkah server tercatat di sheet `LOG_KINERJA` (sampai `PERF_LOG_UNTIL`).

```
HP / browser ──► Cloudflare Workers (utama) / GitHub Pages (cadangan): index.html, css, js
      │
      └─ fetch ──► Apps Script Web App (/exec) ──► Google Sheets
                          │
                          ├─ email ringkasan tiap tgl 25 (MailApp)
                          └─ cadangan tiap Minggu 02.00 ──► Cloudflare R2
```

## Struktur repo

| Path | Isi |
|---|---|
| `index.html` | Kerangka halaman (markup saja) |
| `css/app.css` | Semua gaya tampilan |
| `js/app.js` | Semua logika tampilan |
| `apps-script/Code.gs` | Backend Apps Script |
| `sw.js`, `manifest.webmanifest`, `icons/` | Agar bisa dipasang di layar utama & tetap terbuka saat offline |
| `_headers` | Header keamanan & cache untuk Cloudflare |
| `wrangler.jsonc`, `scripts/build-site.js` | Pengaturan Cloudflare Workers: hanya file tampilan yang disajikan (uji & kode backend tidak) |
| `tests/` | Uji otomatis (lihat bagian **Uji**) |
| `.github/workflows/` | `test.yml` (uji) dan `deploy-apps-script.yml` (deploy backend) |

## Cara perubahan sampai ke aplikasi

1. Perubahan dibuat di **cabang** (bukan langsung di `main`). GitHub menjalankan **semua uji** otomatis.
2. Setelah digabung ke `main`:
   - **Cloudflare** (`wrangler.jsonc` → `scripts/build-site.js` menyalin hanya file tampilan ke `dist/`) dan **GitHub Pages** memperbarui tampilan dalam 1–2 menit.
   - Bila `apps-script/**` berubah, workflow **Deploy Apps Script** menjalankan uji dulu; **hanya jika lolos**, `Code.gs` dikirim ke Apps Script dan deployment Web App diperbarui ke versi baru (**URL `/exec` tetap sama**).
3. Setelah mengubah `css/app.css` atau `js/app.js`, **naikkan `?v=`** di `index.html` (mis. `20261217a` → `20261217b`) supaya HP tidak memakai file lama.

> Jangan menambah file baru langsung di editor Apps Script: deploy otomatis menyamakan isi Apps Script dengan folder `apps-script/` dan akan **berhenti** (tidak menghapus) jika ada file yang tidak ada di repo.

## Pengaturan

### GitHub → Settings → Secrets and variables → Actions

| Secret | Isi |
|---|---|
| `CLASPRC_JSON` | Isi `~/.clasprc.json` hasil `npx @google/clasp@3.4.1 login` |
| `APPS_SCRIPT_ID` | Apps Script → Project Settings → Script ID |
| `APPS_SCRIPT_DEPLOYMENT_ID` | ID deployment Web App (bagian `AKfycb…` dari URL `/exec`) |

### Apps Script → Project Settings → Script Properties

| Property | Wajib? | Fungsi |
|---|---|---|
| `APP_PIN` | ya (selama memakai PIN) | PIN keluarga |
| `GOOGLE_CLIENT_ID` | opsional | OAuth Client ID (Web application). Authorized JavaScript origins: `https://mencatat-uang.rahmatisnaini55.workers.dev` dan `https://metoezz.github.io` |
| `AKUN` | opsional | `email1@gmail.com:Suami, email2@gmail.com:Istri`. Bila `GOOGLE_CLIENT_ID` & `AKUN` terisi, login Google aktif dan PIN dimatikan |
| `PIN_CADANGAN` | opsional | `1` = PIN tetap boleh dipakai walau login Google aktif |
| `EMAIL_RINGKASAN` | opsional | Penerima email bulanan (pisahkan koma). Default: email pemilik |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET` | opsional | Cadangan ke Cloudflare R2 (token "Object Read & Write" untuk 1 bucket) |
| `CADANGAN_TERAKHIR`, `sess_…` | otomatis | Diisi aplikasi (info cadangan terakhir, sesi login). Jangan diubah manual |

### Fungsi Apps Script yang dijalankan manual (Editor → pilih fungsi → Jalankan)

| Fungsi | Kapan |
|---|---|
| `pasangRingkasanEmail` / `hentikanRingkasanEmail` | Mengaktifkan / mematikan email ringkasan tiap tgl 25 pukul 20.00 WIB |
| `kirimRingkasanBulanan` | Mengirim ringkasan sekarang |
| `izinkanLoginGoogle` | Sekali, untuk memberi izin verifikasi login Google |
| `keluarkanSemuaPerangkat` | HP hilang / ganti PIN: semua perangkat harus masuk lagi |
| `pasangCadanganMingguan` / `hentikanCadanganMingguan` | Mengaktifkan / mematikan cadangan R2 tiap Minggu 02.00 WIB (langsung membuat cadangan pertama) |
| `cadangkanKeR2` | Membuat cadangan sekarang |

### Zakat maal
Menu ⋮ → **Zakat maal**. Harta Suami & Istri dihitung terpisah: rekening milik masing-masing + bagian rekening
Bersama (default 50%) + talangan belum diganti + emas + harta lain − utang jatuh tempo. Nishab 85 gram emas
(harga per gram diisi sendiri), kadar 2,5%, haul 354 hari. Pengaturannya disimpan di Script Property `ZAKAT_JSON`
(bukan sheet), jadi tidak menambah waktu muat.

### Rapat bulanan berdua
Menu ⋮ → **Rapat bulanan berdua** (banner muncul di 10 hari pertama periode baru dan 3 hari terakhir periode).
Layar geser: janji bulan lalu, perasaan, tebak sisa anggaran, angka bulan ini, anggaran, kompak berdua & apresiasi,
tiga janji bulan depan. Hasilnya disimpan di Script Property `RAPAT_JSON` (12 periode terakhir) dan bisa dikirim ke WA.

### Unduh laporan
Menu ⋮ → **Unduh laporan (CSV / PDF)**, per periode buku atau per tahun. CSV memakai titik koma (Excel Indonesia)
dan BOM UTF-8. PDF dibuat langsung di HP (tanpa pustaka/layanan luar): ringkasan, pengeluaran per kantong,
anggaran vs realisasi (per periode) atau per periode (tahunan), Suami & Istri, dan daftar transaksi. Angka di
laporan selalu asli walau Mode Privasi menyala. Data terbatas pada 13 periode yang dimuat aplikasi.

### Tampilan
Tema krem hangat dengan navigasi 4 tab + tombol catat di tengah: **Beranda · Transaksi · (+) · Anggaran · Lainnya**.
- **Beranda** menjawab "bulan ini aman?": status (Lagi aman / Mulai mepet / Harus ngerem), satu angka *boleh belanja
  harian per hari*, sisa anggaran, pemasukan/pengeluaran/saldo; lalu **Perlu tindakan** (data perlu dicek, tagihan,
  gajian, transaksi rutin, dana darurat, talangan, zakat, rapat, rencana anggaran; hanya tampil bila ada), Catat cepat,
  dan 5 transaksi terakhir.
- **Anggaran**: rencana anggaran, status bulan, amplop belanja mingguan, perkiraan cukup sampai kapan, jatah, daftar pos.
- **Formulir catat** ringkas: Keluar / Masuk / Pindah → nominal → ubin 6 pos tersering (atau pilih dari semua pos) →
  dompet (otomatis yang terakhir dipakai untuk pos itu) → tanggal (Hari ini / Kemarin) → catatan. Tipe & Kantong tetap
  otomatis dari pos; bersama pecah struk, catat cepat, rutin, dan talangan ada di **Opsi lain**.
- **Tab Anggaran**: satu baris per pos (sisa, bar, terpakai dari anggaran; jatuh tempo & jatah bila diatur), kelompok
  bisa dilipat, ketuk pos untuk detail (alokasi gaji, status, atur jatuh tempo, bagi jatah, catat di pos ini, ubah/geser).
- **Nyaman dibaca**: teks abu-abu kontras ≥ 6:1, huruf minimal 12px (isi 14px), tombol & chip setinggi ±40px.
  **Teks besar** (Lainnya → Teks besar, atau menu ⋮) memperbesar seluruh tampilan ±15% dan diingat per HP.
- **Lainnya**: ubin Tabungan & Aset, Laporan (termasuk pengeluaran terbesar), Utang & Cicilan, Zakat; di bawahnya
  pengaturan & alat. Halaman di dalamnya punya tombol "‹ Lainnya". Menu ⋮ tetap ada.

### Tab Laporan
Status periode (surplus/defisit vs bulan lalu), saving rate (patokan 20%), pemasukan per sumber, pengeluaran per
kelompok, target vs realisasi, anggaran vs realisasi per kantong, rekap otomatis (pola, kebiasaan, tips), dan gambar
laporan bulanan untuk dibagikan (nominal bisa disembunyikan). Semua dihitung di aplikasi dari data yang sudah dimuat.

### Tab Tabungan & aset
Harta keluarga (rekening + investasi + emas + valas), di mana uang disimpan, kekayaan bersih per periode (perkiraan),
progres impian (saldo rekening tujuan + aset yang ditandai untuk impian itu), investasi (modal vs nilai), emas
(berat × kadar/24 × harga buyback per merek), dan valas (jumlah × kurs − selisih tukar). Aset disimpan di sheet `ASET`
(dibaca lewat cache 10 menit; edit manual di sheet terlihat paling lambat 10 menit). Harga emas & kurs diisi manual,
disimpan di Script Property `HARGA_JSON`. Cadangan R2 menyertakan `pengaturan-aplikasi.json` (zakat, rapat, harga;
tanpa PIN/kunci).

### Tab Utang & piutang
Sisa utang & cicilan per bulan, rasio utang terhadap aset (sehat < 30%), daftar cicilan (persen lunas, perkiraan bulan
lunas, jatuh tempo, tombol Bayar cicilan yang juga membuka form catat), piutang (dari Talangan), dan kalkulator utang:
cicilan bunga flat vs efektif/anuitas (dengan setara bunga efektif dan jadwal cicilan), urutan melunasi bola salju vs
longsoran, dan langkah melunasi. Utang disimpan di sheet `UTANG` (cache 10 menit) dan dikurangkan dari kekayaan bersih.

### Amplop mingguan & transaksi rutin
- **Amplop belanja** (Beranda): anggaran Dapur + Jajan dibagi per minggu sejak tgl 26, sebanding jumlah hari; amplop
  minggu berjalan disesuaikan dari sisa minggu sebelumnya.
- **Transaksi rutin**: centang *Ulangi tiap bulan* di form catat. Saat tanggalnya tiba muncul di Beranda (Catat /
  Lewati). Disimpan di Script Property `BERULANG_JSON` (maks 25); kelola di Atur → Transaksi rutin.

### Notifikasi pengingat (Web Push)
`worker/index.mjs` (Cloudflare Worker di proyek yang sama) berjalan terjadwal 06.30 & 19.30 WIB: meminta daftar pengingat
ke Apps Script (`pushJobs`, dengan token), lalu mengirim Web Push terenkripsi (aes128gcm + VAPID) ke HP terdaftar.
Pagi: tagihan, cicilan, transaksi rutin & gajian hari ini. Malam: belum mencatat hari ini, jatuh tempo besok, haul zakat.
Pemasangan sekali:
1. Apps Script editor → jalankan `pasangNotifikasi` → salin token dari log eksekusi.
2. Cloudflare → Workers & Pages → mencatat-uang → Settings → Variables and Secrets → Add → **Secret** `PUSH_TOKEN`.
3. Di HP (alamat workers.dev): Atur → Notifikasi pengingat → Aktifkan → Kirim tes. iPhone: pasang ke Layar Utama dulu.
Kunci VAPID dibuat otomatis dan disimpan di Script Property `PUSH_VAPID`; daftar HP di `PUSH_SUBS` (maks 10).

### Cloudflare D1 (database utama, opsional)
`worker/api.mjs` + `worker/logic.mjs` menjalankan API dengan protokol yang sama dengan Apps Script di atas D1
(`mencatat-uang-db`), jadi aplikasi cukup berganti alamat server. Hitungan saldo, anggaran & dashboard dipindah dari
Code.gs/rumus sheet dan diuji sama persis (`tests/backend-d1-setara.mjs`).
- Setiap perubahan dicatat di antrean D1 lalu diputar ulang di Apps Script (`mirrorBatch` → fungsi yang sama +
  LOG_AKTIVITAS). Gagal kirim dicoba lagi tiap 20 menit, tanpa dobel (requestId).
- Pindah dari aplikasi: Atur → **Pindah ke Cloudflare** → salin data (`exportAll`) → cek angka → alihkan.
  Apps Script lalu mengarahkan HP lain ke Cloudflare (`BACKEND_URL`); **Kembali ke Google Sheet** membalikkannya.
- Rahasia Cloudflare: `PUSH_TOKEN` (sama dengan Apps Script) dan `APP_PIN` (PIN aplikasi).
- Setelah dialihkan, ubah data lewat aplikasi; mengedit langsung di sheet tidak mengubah D1.

### Bot Telegram (catat dengan mengetik)
`worker/telegram.mjs` + `worker/ketik.mjs` (pembaca kalimat sama dengan "Ketik cepat" di aplikasi).
1. Buat bot di **@BotFather** (`/newbot`), simpan token sebagai **Secret `TELEGRAM_TOKEN`** di Cloudflare (Workers →
   mencatat-uang → Settings → Variables and Secrets).
2. Aplikasi → **Lainnya → Catat lewat Telegram → Pasang bot** (webhook `/api/telegram` dengan secret token turunan).
3. **Sambungkan Suami/Istri**: kode 6 digit (10 menit) → buka tautan `t.me/<bot>?start=KODE` atau kirim `/sambung KODE`.
Pakai: ketik `cilok 8rb cash istri`, `bensin 20rb rek suami`, `sayur 35rb kemarin` → tercatat (requestId = update
Telegram, tidak dobel) + tombol **Batalkan**; pos yang tak tertebak ditanyakan dengan tombol. Perintah `/sisa` `/saldo`
`/hariini` `/batal` `/bantuan`. Akun yang belum disambungkan diabaikan. Untuk grup berdua: `/setprivacy` → Disable.
Data akun di kv D1 `tg_users`.

### Tabungan & dana darurat digabung
Bila tidak ada rekening Tabungan lain selain rekening dana darurat (sinking fund tidak dihitung), aplikasi memakai
**mode gabung**: kartu Tabungan menampilkan catatan "digabung" (bukan peringatan), semua setoran menambah dana
darurat, dan Pemasukan tambahan hanya membagi ke "Dana darurat & tabungan" dan "Kebutuhan bulan ini". Tombol
"Pisahkan" tetap tersedia untuk nanti.

### Tambah saldo dana darurat
Kartu 🛟 Dana darurat → **+ Tambah saldo** (atau Lainnya / menu ⋮), tiga cara:
- **Setor** dari rekening lain: Transfer ke rekening dana darurat, sebagai pos `Tabungan Dana Darurat` (memakai
  anggaran bulan ini) atau `Transfer Antar Akun` (di luar anggaran). Tidak memakai pos isi ulang, supaya
  "terpakai belum terisi" tetap jujur.
- **Uang baru** (bonus, THR): membuka Pemasukan tambahan dengan 100% ke dana darurat.
- **Sesuaikan** saldo yang sudah ada tapi belum tercatat: saldo awal rekening dana darurat diubah (tanpa transaksi).

### Pemasukan tambahan (di luar anggaran)
Bonus/THR, freelance, jualan, hadiah: **Lainnya → Pemasukan tambahan** (atau kartu di tab Tabungan / tautan di form
Masuk). Dibagi ke dana darurat, tabungan, dan kebutuhan bulan ini (rupiah atau 0/50/100%); aturan bawaan (mis. 100%
dana darurat, dialihkan ke tabungan bila target dana darurat tercapai) diisi otomatis, bisa diubah tiap kali dan
disimpan (per HP). Tiap bagian tercatat sebagai Pos `Pemasukan Tambahan` langsung di rekening tujuannya, jadi pos
tabungan di anggaran tidak berselisih. Laporan menghitung pemasukan ke rekening berkategori Tabungan (dan transfer
dari rekening harian ke rekening Tabungan) sebagai **ditabung**, bukan sisa uang.
Kartu **Tabungan & dana darurat** (tab Tabungan): saldo tiap rekening Tabungan dan mutasi periode ini (setoran rutin,
tambahan, keluar, dipindah antar tabungan). Bila dana darurat masih satu rekening dengan tabungan lain, tombol
**Pisahkan rekening dana darurat** membuat rekening "Dana Darurat", memindahkan saldonya, dan mengarahkan target.

### Dana darurat
Atur / tab Tabungan → **Pakai dana darurat**: transaksi Pos `Pakai Dana Darurat` (Pengeluaran) dari rekening darurat,
kantong `Dana Darurat` → saldo berkurang, tetapi **tidak** masuk hitungan anggaran bulanan (sisa anggaran, amplop,
status tetap normal). Rencana isi ulang dicicil menjadi transaksi rutin `Isi Ulang Dana Darurat` (Transfer, juga di
luar anggaran). Kartu dana darurat: saldo, cukup berapa bulan, terpakai belum terisi, perkiraan pulih, riwayat.

### Fitur D1 (saat memakai Cloudflare)
- **Cari semua riwayat** (tab Transaksi): kata kunci + filter tanggal, rekening, pos, jenis, pencatat; total & grafik per periode.
- **Terhapus**: transaksi yang dihapus 30 hari terakhir bisa dikembalikan (ditambahkan lagi ke Google Sheet).
- **Riwayat** (tombol di form edit): dicatat / diubah (sebelum → sesudah) / dihapus / dikembalikan.
- **Laporan tahunan** (tab Laporan): per bulan vs tahun lalu, pos terbesar & perubahannya, saldo akhir tiap periode.

### Pecah struk, tag & notifikasi pintar
- **Pecah struk**: di form catat pengeluaran baru → *Pecah struk ke beberapa pos*; tiap pos menjadi satu baris
  di sheet (deskripsi sama), pos utama mendapat sisanya.
- **Tag**: tulis `#nama` di deskripsi (mis. `#mudik2026`). Tampil sebagai label, ada saran tag, ringkasan di tab
  Laporan (semua tahun saat memakai Cloudflare), dan bisa dicari.
- **Notifikasi pintar** (saat memakai Cloudflare, dihitung langsung dari D1 di `worker/pintar.mjs`):
  pengeluaran besar → HP pasangan (batas diatur di Notifikasi, bawaan Rp500rb), amplop belanja minggu ini 80% / habis,
  rekap mingguan Minggu 19.30. Pengingat 06.30/19.30 juga dihitung dari D1 (Apps Script dipakai bila belum pindah).

### Rencana anggaran per periode (Cloudflare)
Tab Anggaran → **Rencana anggaran**. Siklus tiap periode (26 s/d 25):
1. **Susun** sebelum gajian (pengingat tgl 21 & 25): draf disalin dari periode berjalan; isi alokasi gaji tgl 26 &
   tgl 1 per pos sampai meter "semua punya tugas"; terlihat anggaran & realisasi bulan ini serta rata-rata 3 bulan.
2. **Setuju berdua**: Suami & Istri masing-masing menyetujui → *disepakati*. Mengubah rencana yang disepakati
   (sebelum berlaku) mengembalikannya ke draf.
3. **Berlaku & terkunci** mulai tgl 26: diterapkan otomatis ke ANGGARAN_GAJIAN (D1 & sheet; jadwal tiap 20 menit).
   Anggaran periode berjalan tidak bisa diubah langsung; pakai **Geser anggaran** (dari pos lain, total tetap, wajib
   alasan, dikabarkan ke HP pasangan). Periode sebelumnya dibekukan (*arsip*) supaya sejarah tidak berubah.
4. **Evaluasi** setelah periode selesai: rencana vs realisasi per pos, sisa tiap pos **dibawa** ke periode berikut
   (menambah anggarannya) atau **ditabung** (ditawarkan transaksi setor tabungan).
Riwayat (disusun, disetujui, geser, ditutup) dicatat di sheet `RENCANA_ANGGARAN`. Data rencana: tabel `daftar`
jenis `rencana` di D1.

### Sheet
Sheet asli: `DASHBOARD_RINGKASAN`, `SALDO_REKENING`, `ANGGARAN_GAJIAN`, `CATATAN_HARIAN`.
Dibuat otomatis oleh aplikasi saat pertama dipakai:

| Sheet | Isi |
|---|---|
| `TARGET_TABUNGAN` | Nama, target, tenggat (YYYY-MM), rekening |
| `PENGINGAT_TAGIHAN` | Pos, tanggal jatuh tempo |
| `JATAH_POS` | Pos, jatah Suami, jatah Istri (berlaku tiap periode) |
| `TALANGAN` | ID, tanggal, untuk siapa, keterangan, nominal, status, tanggal diganti |
| `LOG_AKTIVITAS` | Waktu, akun, peran, aksi, rincian, sebelumnya (isi lama saat transaksi diedit/dihapus) |
| `ASET` | ID, jenis (investasi/emas/valas), nama, rincian, jumlah, kadar, modal, nilai kini, tanggal, tujuan, milik |
| `UTANG` | ID, nama, pemberi, total, cicilan, tgl jatuh tempo, mulai, dibayar, bunga, jenis bunga, pokok, atas nama |
| `LOG_KINERJA` | Waktu, aksi, total ms, rincian langkah (sementara, untuk mencari bagian yang lambat) |

## Batas & kuota (perlu diingat)

| Hal | Batas | Pemakaian / catatan |
|---|---|---|
| Baris `CATATAN_HARIAN` | 2.995 baris (baris 6–3000) | ±170 transaksi/bulan → penuh sekitar **pertengahan 2028**. Aplikasi memperingatkan mulai 80% |
| Data yang dikirim ke aplikasi | 13 periode terakhir (`LOAD_PERIODS`) | Periode lama tetap bisa dipilih |
| Rekening / pos anggaran | 12 rekening (baris 6–17), ±21 pos (baris 7–27) | Mengikuti baris tetap di sheet |
| Cloudflare R2 (gratis) | **10 GB penyimpanan/bulan**, 1 juta operasi tulis/bulan | Cadangan ±50 KB/minggu → ±2,6 MB/tahun |
| Cloudflare Workers Builds (gratis) | Kuota menit build per bulan; permintaan file statis gratis | Satu build per perubahan di GitHub |
| Apps Script (akun gratis) | ±30 proses bersamaan, email 100 penerima/hari, Script Properties 50.000 baca/hari | Jauh di bawah batas untuk 2 pengguna |

## Uji

```bash
npm ci
npx playwright install chromium
npm test            # semua (±2 menit)
npm run test:backend
npm run test:e2e
```

- `tests/backend-*.js` menjalankan `Code.gs` asli di atas spreadsheet tiruan (`tests/gasmock.js`).
- `tests/e2e-*.js` membuka `index.html` di Chromium; semua permintaan ke `script.google.com` dicegat dan dijawab `Code.gs` tiruan. **Uji tidak pernah menyentuh data atau Apps Script asli.**
- Tambahkan uji baru di `tests/` lalu daftarkan di `tests/run.js`.

## Pemulihan

| Masalah | Langkah |
|---|---|
| Versi baru bermasalah | GitHub: *Revert* commit penggabungan di `main` (tampilan & backend ikut kembali). Darurat untuk backend: Apps Script → Terapkan → Kelola deployment → pilih versi sebelumnya |
| Data terhapus/rusak | Google Sheets → File → Riwayat versi; atau unduh ZIP terbaru dari bucket R2 (`cadangan/<tahun>/…`): CSV per sheet + `rumus.json` (`[baris, kolom, rumus]`) |
| Deploy Apps Script gagal | Lihat tab Actions. Bila karena login `clasp` kedaluwarsa: ulangi `clasp login`, perbarui secret `CLASPRC_JSON` |
| Aplikasi tidak tersambung setelah deploy | Ada izin baru: jalankan fungsi yang disebut di catatan perubahan (mis. `izinkanLoginGoogle`) dari editor |
| PIN terkunci | Otomatis terbuka setelah 15 menit (10× PIN salah) |
| HP hilang | Hapus emailnya dari `AKUN`, atau jalankan `keluarkanSemuaPerangkat` |

## Rencana yang belum dikerjakan
- **Arsip tahunan** sebelum `CATATAN_HARIAN` penuh. Perlu hati-hati: rumus `SALDO_REKENING` menghitung saldo dari seluruh riwayat, jadi saldo awal harus disesuaikan saat baris lama dipindahkan.
- Pembersihan otomatis cadangan R2 lama (belum perlu; ukurannya sangat kecil).
