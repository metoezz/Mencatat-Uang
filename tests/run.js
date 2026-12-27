#!/usr/bin/env node
// Menjalankan semua uji. Pakai: node tests/run.js [backend|e2e|nama-file]
// - backend-*.js : logika Apps Script (Code.gs) di atas spreadsheet tiruan.
// - e2e-*.js     : tampilan di browser (Playwright) dengan Code.gs asli sebagai server tiruan.
// Semua permintaan ke script.google.com dicegat; uji TIDAK pernah menyentuh data asli.
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const CODE = path.join(__dirname, '..', 'apps-script', 'Code.gs');
const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'mencatat-uang-uji-'));

const SUITES = [
  { file: 'backend-inti.js', args: [CODE] },
  { file: 'backend-target-tagihan-pin.js' },
  { file: 'backend-jatah.js' },
  { file: 'backend-jendela-data.js' },
  { file: 'backend-kinerja.js' },
  { file: 'backend-talangan.js' },
  { file: 'backend-akun-google.js' },
  { file: 'backend-cadangan-r2.js' },
  { file: 'backend-r2-signature.js' },
  { file: 'backend-zakat.js' },
  { file: 'backend-rapat.js' },
  { file: 'backend-aset.js' },
  { file: 'backend-utang.js' },
  { file: 'backend-berulang.js' },
  { file: 'backend-log-lengkap.js' },
  { file: 'backend-d1-setara.mjs' },
  { file: 'backend-notifikasi.mjs' },
  { file: 'backend-email.js', expect: [/pemicu: 1 .*"day":25,"hour":20/, /email ke: pemilik@contoh.id/, /setelah dihentikan, pemicu: 0/] },
  { file: 'e2e-simpan-instan.js', expect: [/\[1\] setelah \d+ms: modal terbuka=false, badge=true/, /sheet : Beras:20000 \| Gas LPG:35000 \| Telur:25000 \| Kopi:15000/] },
  { file: 'e2e-konfirmasi-cepat.js', expect: [/\[1\] badge hilang setelah ([0-9]|1[0-9])\d\dms/, /sebelum muat ulang: Telur\[tersimpan ✓\]/, /setelah muat ulang: Telur\[Suami\].*total 85000 \| sheet: Sayur:10000 \| Beras:20000 \| Gas:30000 \| Telur:25000/, /\[2\] permintaan: addTransaction\(lean\)->ringkas > (getAppData > )?addTransaction\(lean\)->ringkas > getAppData \| total 105000/, /setelah muat ulang: Gula\[Suami\], Kopi\[Suami\], Telur\[Suami\], Gas\[Istri\], Sayur\[Istri\] \| total 85000/] },
  { file: 'e2e-antrean-offline.js', expect: [/dibuka lagi -> sheet: Beras:20000 \| Telur:25000 \| antrean: 0/, /Gula:15000 \| antrean: 0/, /sinyal kembali .*Minyak:30000 \| antrean: 0/] },
  { file: 'e2e-gajian-privasi.js', expect: [/Gaji Tgl 26 \/ Gaji tgl 26 \/ BCA \/ - \/ 7500000/, /Setor Tabungan Dana Darurat \/ BCA \/ GoPay \/ 1000000/, /privasi: hero = Rp•••••/] },
  { file: 'e2e-tagihan-target.js', expect: [/Internet 5 Des · 2 hari lagi/, /sesuai jalur/, /setelah dihapus: Belum ada target/] },
  { file: 'e2e-jatah.js', expect: [/Suami Sisa Rp650rb Istri Sisa Rp50rb/, /Belanja tambahan:200000/, /petunjuk saat edit 700rb: .*Rp550\.000/] },
  { file: 'e2e-ketik-cek-talangan.js', expect: [/Rp8\.000 \| Jajan dan refreshing \| Cash Istri/, /Tahun salah: jagong mba ita/, /setelah lunas: Belum diganti Rp85\.000/] },
  { file: 'e2e-akun-google.js', expect: [/pencatat: Istri \| rekening: Cash Istri/, /sesi tersisa di server: 0/, /dicatat oleh = Istri \| deskripsi = sarapan \+ kopi/] },
  { file: 'e2e-catat-cepat-bandingkan.js', expect: [/terkirim: \[ 'addTransaction Kopi 45000' \]/, /▼ 18%/] },
  { file: 'e2e-kalender.js', expect: [/tanggal form: 2026-12-10/, /lebar halaman = 390/] },
  { file: 'e2e-kilas-balik.js', expect: [/jumlah slide: 7/, /kilas-balik-2026\.png/] },
  { file: 'e2e-status-wa-kalkulator.js', expect: [/\[status 1\] Lagi aman .*Terpakai 50% · hari ke-22 dari 30/, /\[status 2\] Mulai mepet .*1 pos lewat: Jajan/, /\[status 3\] Harus ngerem .*Terpakai 97%/, /\[wa\] url: https:\/\/wa\.me\/ \| teks: "Aku baru catat pengeluaran \*Rp350\.000\* untuk bakso & es \(Jajan\), dari BCA\.\\nPos ini sudah lebih Rp50\.000 dari anggaran\./, /url dengan nomor: https:\/\/wa\.me\/6281234567890/, /setelah dimatikan, tawaran tampil: false/, /nama = Dana SD Aisyah \| target = 24\.200\.000 \| tenggat = 2031-11/, /Perlu Rp403rb\/bln sampai Nov 2031/, /\[darurat\] .*Rp24\.000\.000 .*Sisihkan per bulan Rp917\.000/] },
  { file: 'e2e-zakat.js', expect: [/\[nishab\] Nishab = 85 gram × Rp1\.500\.000 = Rp127\.500\.000/, /\[Istri sudah haul\] .*Bagian rekening Bersama \(50%\) Rp5\.000\.000 .*Harta bersih Istri Rp135\.385\.000 Sudah haul sejak 9 Des 2026\. Zakat maal Istri: Rp3\.384\.625/, /\[Suami\] .*Harta bersih Suami Rp22\.000\.000 Belum mencapai nishab/, /\[pengingat Beranda\] Zakat maal Istri sudah jatuh tempo Perkiraan Rp3\.384\.625/, /nominal: 3\.384\.625 \| deskripsi: Zakat maal Istri \| oleh: Istri/, /haul baru = 2026-12-09 \| dibayar = 2026-12-17/, /setelah dibayar kosong: true/, /Haul jatuh tempo 28 Nov 2027/] },
  { file: 'e2e-rapat.js', expect: [/banner: Waktunya rapat bulanan berdua Keuangan Des 2026/, /Janji bulan lalu \(Nov 2026\) — tercapai\? Jajan maks 300rb Masak di rumah/, /mood terpilih: Suami:lega, Istri:cukup/, /Sisa anggaran sebenarnya Rp850\.000 Tebakan Istri paling dekat/, /Pengeluaran Rp950\.000 ▲ 90% dari bulan lalu/, /1 pos lewat anggaran Jajan \+Rp50rb Paling terjaga: Belanja Dapur \(40%\)/, /"rencana":\["Jaga Jajan maksimal Rp300rb","Setor tabungan begitu gajian masuk","Belanja mingguan tiap Sabtu"\],"evaluasi":\[true,false\]/, /Janji untuk Jan 2027:/, /banner setelah rapat: true/, /janji bulan lalu tercentang: true/] },
  { file: 'e2e-laporan.js', expect: [/pilihan periode: Des 2026, Nov 2026 \| tahun: 2026/, /CSV: laporan-des-2026\.csv \| BOM: true \| baris: 72/, /kepala: Tanggal;Periode;Tipe;Kantong;Pos;Deskripsi;Rekening Sumber;Rekening Tujuan;Nominal;Dicatat Oleh/, /baris kutip: 2026-12-01;Des 2026;Pengeluaran;Dapur & Rumah;Belanja Dapur;"pasar; sayur ""segar""";BCA;;500000;Istri/, /struktur laporan-des-2026\.pdf : header true \| xref benar true \| halaman 2 \| akhir true \| angka asli walau privasi: true/, /struktur laporan-2026\.pdf : header true \| xref benar true/, /CSV Nov: laporan-nov-2026\.csv/] },
  { file: 'e2e-tab-laporan.js', expect: [/\[status\] STATUS PERIODE INI Surplus \+Rp4\.194\.500 Bulan lalu surplus Rp4\.640\.000/, /Pengeluaran Rp806rb ▲ 124% vs bulan lalu/, /\[saving\] SAVING RATE Lumayan 10% .*Kalau sisa Rp4\.194\.500 ikut ditabung, saving rate jadi 93,9%/, /Pemasukan tercapai 🎉 Rp5\.000\.000 target Rp5\.000\.000 17% Anggaran terjaga/, /100%\+ Sisa uang di atas target/, /Dari setiap Rp100\.000 yang masuk, Rp10\.000 untuk Tabungan Awal/, /Yang berhasil direm: Belanja dapur & makan harian, turun Rp199\.500/, /100% setoran tabungan dilakukan dalam 5 hari setelah gajian/, /\[gambar\] 1080x1500 \| sembunyikan nominal default: true \| beda saat nominal tampil: true/] },
  { file: 'e2e-tabungan-aset.js', expect: [/\[sebelum harga\] emas: .*Isi harga buyback untuk melihat nilai jual/, /Kurs SAR belum diisi/, /\[emas\] .*Rp34\.980\.000 ▲ Untung Rp14\.280\.000 · 69% Total emas murni 16 gr Modal beli Rp20\.700\.000 Antam 10 gr .*Rp22\.380\.000 .*Gelang Perhiasan · 8 gr 18K Rp12\.600\.000/, /\[valas\] .*Rp10\.588\.750 ▲ Untung kurs Rp88\.750/, /\[investasi\] .*Rp101\.500\.000 ▲ Rp1\.500\.000 \(\+1,5%\)/, /\[hero\] .*Rp150\.342\.666/, /\[target\] Umroh Sekeluarga Rp33jt dari Rp80jt .* 41%/, /\[setelah ubah & hapus\] .*Rp102\.000\.000 .*\| aset: Antam 10 gr, Deposito BSI, SAR 2500/, /sheet ASET: Nama \| Antam 10 gr \| Deposito BSI \| SAR 2500/] },
  { file: 'e2e-utang.js', expect: [/\[kalkulator flat\] Cicilan per bulan Rp1\.033\.333 24 bulan Total bunga Rp4\.800\.000 .*Total dibayar Rp24\.800\.000 .*setara bunga efektif sekitar 21,6% per tahun/, /\[kalkulator efektif\] Cicilan per bulan Rp941\.469/, /\[ke form\] total: 24\.800\.000 \| cicilan: 1\.033\.333 \| bunga: 12 flat/, /\[ringkasan\] SISA UTANG SAYA Rp9\.800\.000 cicilan Rp1\.533\.333\/bln Piutang belum kembali Rp1\.000\.000/, /Berbahaya .*Dari semua utang, 65% sudah dibayar/, /form catat terbuka: true \| nominal: 1\.033\.333 \| deskripsi: Bayar Cicilan Motor/, /dibayar di sheet: 19033333/, /Bola salju .*Pinjam Kakak lunas bulan ke-3 Cicilan Motor lunas bulan ke-5/, /\[langkah\] jumlah: 6/] },
  { file: 'e2e-amplop-rutin.js', expect: [/\[amplop\] .*Mg 4 · 17 Des–23 Des Isi amplop Rp622\.222 Terpakai Rp100\.000 Sisa Rp522\.222/, /awalnya Rp420rb/, /Mg 1 Rp300rb hemat ✓ Mg 2 Rp500rb lewat Mg 3 Rp200rb hemat ✓ Mg 4 Rp100rb berjalan Mg 5 Rp120rb amplop/, /\[rutin\] .*Arisan RT tgl 15 · BCA Rp100rb Lewati Catat Wifi tgl 19 · BCA · 2 hari lagi/, /sheet: .*Arisan RT:100000 \| rutin: .*Wifi/, /arisan ditandai: 2026-12/, /\[rutin baru\] tgl 10 \| terakhir 2026-12 \| nominal 450000/, /\[edit\] pilihan rutin tersembunyi: true/] },
  { file: 'e2e-notifikasi.js', expect: [/menu Atur ada notifikasi: true/, /\[aktif\] HP ini terdaftar.*kunci 65 byte: true/, /terdaftar di server: 1 hp-istri/, /\[tes\] Notifikasi tes terkirim/, /sisa di server: 0/, /\[server bukan JSON\] Gagal mengaktifkan: Server notifikasi belum siap \(404\)/] },
  { file: 'e2e-pindah.js', expect: [/\[status awal\] Aplikasi di HP ini masih memakai Google Sheet/, /\[cek\] ✅ Semua angka sama · 19 transaksi, 6 rekening disalin/, /semua cocok: true \| tombol alihkan aktif: true/, /\[dialihkan\] backend: https:\/\/cf\.test\/api \| data dari: cloudflare/, /\[catat\] HP tidak menghubungi Apps Script: true \| tersalin ke sheet: true \| tercatat di D1: true/, /\[HP pasangan\] backend: https:\/\/mencatat-uang\.rahmatisnaini55\.workers\.dev\/api \| melihat es kelapa: true \| data dari: cloudflare/, /\[kembali\] backend: null \| data dari sheet memuat es kelapa: true/, /\[HP pasangan setelah kembali\] backend: null \| data dari sheet: true/] },
  { file: 'e2e-dana-darurat.js', expect: [/\[pratinjau\] Isi ulang Rp300\.000\/bulan selama 4 bulan/, /\[sheet\] pos: Pakai Dana Darurat \| kantong: Dana Darurat \| tipe: Pengeluaran \| akun: Rekening Tabungan Utama \/ Darurat \| nominal: 1200000/, /\[anggaran\] sisa sebelum: (\d+) \| sesudah: \1 \| realisasi tidak berubah: true/, /\[rencana\] tiap tgl 26 \| 300000 \| dari Rekening Utama Suami \(Gaji\) → Rekening Tabungan Utama \/ Darurat/, /Rp3\.800\.000 .*Terpakai belum terisi Rp1\.200\.000 .*pulih sekitar Apr 2027/, /\[beranda\] 🛟 Dana darurat terpakai Rp1\.200\.000/, /\[laporan\] 🛟 Pengeluaran termasuk Rp1\.200\.000 dari dana darurat/, /\[form isi ulang\] pos: Isi Ulang Dana Darurat \| tipe: Transfer .*nominal: 300\.000/, /Terpakai belum terisi Rp900\.000 Sudah diisi ulang Rp300\.000 \| anggaran sisa tetap: true/] },
  { file: 'e2e-d1-fitur.js', expect: [/\[alat D1 tampil\] true/, /\[cari es teh\] 6 transaksi · keluar Rp19\.000 \| periode: 3/, /\[cari es teh oleh Suami\] 1 transaksi · keluar Rp3\.000 es teh kos/, /\[riwayat\] .*✏️ Diubah .*Sebelum: .*cimol, es jeruk · Rp10\.000 .*Sesudah: .*cimol, es jeruk · Rp12\.000/, /\[dihapus\] di daftar: false \| di sheet: false/, /\[tempat sampah\] cimol, es jeruk .*Kembalikan/, /\[dikembalikan\] di daftar: true \| kembali ke sheet: true \| tempat sampah: Tidak ada transaksi terhapus/, /\[tahunan\] .*Pengeluaran 2026 Rp308rb ▲ 1039% vs 2025/, /\[tahunan 2025\] .*Pengeluaran 2025 Rp27rb/] },
  { file: 'backend-notif-pintar.mjs' },
  { file: 'e2e-pecah-tag.js', expect: [/\[pecah\] Sisa untuk Belanja dapur & makan harian: Rp220\.000 dari total Rp350\.000/, /\[sheet\] Belanja dapur & makan harian 220000 \| Belanja bulanan \(rumah, skincare\) 90000 \| Jajan dan refreshing 40000/, /\[realisasi naik\] Belanja \+220000, Belanja \+90000, Jajan \+40000/, /\[label tag\] 3 × #akhirtahun/, /\[saran tag\] #akhirtahun/, /\[edit tanpa pecah\] true/, /\[ringkasan tag\] 🏷️ TAG #akhirtahun 3 catatan .*Rp350\.000/] },
  { file: 'backend-buka-cepat.mjs' },
  { file: 'backend-id-unik.js' },
  { file: 'e2e-buka-cepat.js', expect: [/\[salinan terenkripsi\] true \| tidak terbaca polos: true/, /\[buka dengan server lambat\] tampil dalam < 1,5 dtk \| pil memperbarui: true/, /\[setelah diperbarui\] data server: true/, /\[PIN salah\] aplikasi terbuka: false/, /\[PIN diganti\] kembali ke layar PIN: true \| salinan dihapus: true/] },
  { file: 'backend-rencana.mjs' },
  { file: 'e2e-rencana.js', expect: [/\[kartu awal\] .*Jan 2027 mulai 26 Des Belum disusun Susun rencana/, /\[perubahan\] .*Jajan dan refreshing Rp350rb → Rp200rb \(−Rp150rb\) Les anak baru Rp150rb/, /\[setelah Istri setuju\] .*Draf · ○ Suami · ✓ Istri/, /\[Suami: saya\] Suami/, /\[disepakati\] .*Des 2026 periode ini Dibekukan 🔒 terkunci .*Jan 2027 .*Disepakati berdua ✓/, /\[ubah anggaran Des langsung\] ditolak: Anggaran Des 2026 terkunci .*\| buka geser: true/, /\[26 Des\] .*sheet Jajan: 100000 \| sheet Les anak: 150000/, /\[kartu Jan\] .*Evaluasi Des 2026 .*Jan 2027 periode ini Disepakati berdua/, /\[setelah geser\] Transport: 295000 \| sheet: 170000/, /\[ditutup\] tawaran tabung: true \| form transfer: Setor sisa anggaran Des 2026 \| kartu: .*1 geseran/, /\[sheet RENCANA_ANGGARAN\] Disusun \| Disetujui \| Disepakati berdua \| Geser anggaran \| Ditutup & dievaluasi/] },
  { file: 'e2e-navigasi.js', expect: [/\[tab bawah\] Beranda \| Transaksi \| Anggaran \| Lainnya/, /\[Total saldo → dompet\] true Rekening Tabungan Utama/, /\[hero\] Lagi aman BOLEH BELANJA HARIAN Rp548\.000\/hari/, /\[tinggi Beranda < 2 layar\] true/, /\[perlu tindakan tampil\] true \| isi: cekBox/, /\[ubin Lainnya\] Tabungan & Aset \| Laporan \| Utang & Cicilan \| Zakat/, /\[Tabungan\] terbuka & Lainnya menyala: true \| kembali: true/, /\[Laporan\] terbuka & Lainnya menyala: true \| kembali: true/, /\[Utang\] terbuka & Lainnya menyala: true \| kembali: true/, /\[Zakat\] terbuka & Lainnya menyala: true \| kembali: true/, /\[Anggaran memuat status & amplop\] true true/, /\[hero lewat\] BELANJA HARIAN LEWAT ANGGARAN Rp[\d.]+ Rem dulu sampai gajian \(10 hari lagi\)\. Paling lewat: Jajan dan refreshing \+Rp2,7jt/] },
  { file: 'e2e-form-ringkas.js', expect: [/\[awal\] jenis: Keluar \| pos: Belanja dapur & makan harian \| ubin: 6 \| tipe & kantong terlipat: true/, /\[ketuk ubin\] pos: Transportasi dan bensin \| kantong otomatis: Operasional & Jajan/, /\[Masuk\] tipe: Pemasukan \| pos: Gaji Tgl 1 \| label dompet: Rekening \/ Dompet Penerima/, /\[Pindah\] dompet tujuan tampil: true/, /\[Kemarin\] tanggal: 2026-12-21 \| chip menyala: Kemarin/, /\[opsi lain\] Opsi lain · Pengeluaran · Dapur & Rumah/, /\[tersimpan\] tanggal: 2026-12-21 \| pos: Jajan dan refreshing \| nominal: 12000/, /\[baris pos tanpa chip ajakan\] 0/, /\[detail\] Tagihan Tetap · Des 2026 Sisa Rp202\.500 .*Atur jatuh tempo/, /\[lipat\] baris: 9 → 7 → 9/] },
  { file: 'e2e-teks-besar.js', expect: [/\[dashboard\] huruf terkecil 1[2-9](\.\d)?px .*warna abu #5e5747 \| kontras abu terendah ([6-9]|1\d)\./, /\[anggaran\] huruf terkecil 1[2-9](\.\d)?px .*kontras abu terendah ([6-9]|1\d)\./, /\[atur\] huruf terkecil 1[2-9](\.\d)?px/, /\[teks besar\] aktif: true \| saklar: true/, /\[angka hero tidak terpotong\] true/, /\[setelah muat ulang\] tetap besar: true/, /\[dimatikan\] true/] },
  { file: 'e2e-pemasukan-tambahan.js', expect: [/\[kartu awal\] .*Dana darurat masih satu rekening/, /\[setelah dipisah\] rekening darurat: Dana Darurat 1000000 \| target diarahkan: Dana Darurat \| tip hilang: true/, /\[aturan\] Aturan bawaan: dana darurat 100% .*akun: Dana Darurat \/ Rekening Tabungan Utama \/ Darurat/, /\[bawaan 100% darurat\] 1\.500\.000 .*Semua terbagi/, /\[tabungan 50%\] 750\.000 750\.000/, /\[ubah sendiri\] Lebih Rp100\.000/, /\[pas\] ✓ Semua terbagi/, /\[sheet\] Pemasukan Tambahan · Dana Darurat · 650000 \| Pemasukan Tambahan · Rekening Tabungan Utama \/ Darurat · 750000 \| Pemasukan Tambahan · Rekening Utama Suami \(Gaji\) · 100000/, /\[anggaran tidak berubah\] true/, /\[saldo\] Rekening Tabungan Utama \/ Darurat 1750000 .*Dana Darurat 1650000/, /\[kartu bulan ini\] .*\+Rp750rb tambahan ↔ −Rp1jt dipindah antar tabungan .*Dana Darurat Rp1\.650\.000 \+Rp650rb tambahan ↔ \+Rp1jt dipindah/, /\[laporan\] 💰 Ditabung termasuk Rp1\.400\.000 pemasukan tambahan \| ditabung: 1400000/, /\[aturan tersimpan\] Aturan bawaan: dana darurat 43% · tabungan 50% · kebutuhan 7%/, /\[tautan di form Masuk\] true/] },
  { file: 'e2e-rencana-terlambat.js', expect: [/\[Beranda\] ⏰ Susun anggaran Jan 2027 Periode sudah berjalan sejak 26 Des/, /\[kartu\] .*Jan 2027 periode ini Belum ada rencana · terlambat, masih bisa disusun Susun rencana/, /\[judul\] Rencana Jan 2027 \| ⏰ Periode ini sudah berjalan sejak 26 Des/, /\[perubahan\] Perubahan dari anggaran yang dipakai sekarang Jajan dan refreshing Rp350rb → Rp300rb/, /\[Istri setuju\] .*Draf · ○ Suami · ✓ Istri terlambat, masih bisa disepakati/, /\[disepakati\] .*Evaluasi Des 2026 .*Jan 2027 periode ini Disepakati berdua ✓ 🔒 terkunci/, /\[langsung berlaku\] sheet Jajan: 150000 \/ 150000/, /\[Jan\] anggaran Jajan: 300000 terpakai 150000/, /\[terkunci\] ubah langsung: true \| Evaluasi Des tersedia: true/] },
  { file: 'e2e-tambah-saldo.js', expect: [/\[buka\] Rekening Tabungan Utama \/ Darurat · saldo Rp2\.000\.000 .*pakai anggaran: true \| Sisa anggaran pos Tabungan Dana Darurat bulan ini Rp1\.000\.000/, /\[pratinjau\] Saldo dana darurat Rp2\.000\.000 → Rp2\.500\.000/, /\[setor dengan anggaran\] saldo \+ 500000 \| realisasi pos \+ 500000/, /\[sheet\] Tabungan Dana Darurat · .* → Rekening Tabungan Utama \/ Darurat · 500000 \| Transfer Antar Akun · .* → Rekening Tabungan Utama \/ Darurat · 300000/, /\[setor di luar anggaran\] saldo \+ 300000 \| realisasi pos tetap: true \| sisa anggaran tetap: true/, /\[uang baru\] form tambahan: Rekening Tabungan Utama \/ Darurat 700\.000 \| ✓ Semua terbagi/, /\[sesuaikan\] pratinjau: Saldo tercatat Rp2\.800\.000 → Rp5\.000\.000 \(\+Rp2\.200\.000\)/, /\[sesuaikan\] saldo: 5000000 \| saldo awal sheet: 4200000 \| sisa anggaran tetap: true/] },
  { file: 'e2e-nominal-mode-gelap.js', expect: [/sent nominal = 200000 number/, /sent alokasi26 = 1000000/] }
];

const filter = process.argv[2] || '';
const chosen = SUITES.filter(s => !filter || s.file.startsWith(filter) || s.file === filter);
let failed = 0;
for (const s of chosen) {
  const t0 = Date.now();
  const r = spawnSync(process.execPath, ['--no-warnings', '-r', path.join(__dirname, 'jam-uji.cjs'), path.join(__dirname, s.file), ...(s.args || [OUT])], {
    cwd: __dirname, encoding: 'utf8', timeout: 240000, env: Object.assign({}, process.env, { TZ: 'Asia/Jakarta' })
  });
  const out = (r.stdout || '') + (r.stderr || '');
  const problems = [];
  if (r.status !== 0 || !out.trim()) problems.push('keluar dengan kode ' + r.status + (r.error ? ' (' + r.error.message + ')' : ''));
  if (/^FAIL /m.test(out)) problems.push('ada pemeriksaan FAIL');
  if (/PAGEERR/.test(out)) problems.push('ada error JavaScript di halaman');
  if (!s.expect && !/^PASS /m.test(out)) problems.push('tidak ada pemeriksaan PASS sama sekali');
  (s.expect || []).forEach(re => { if (!re.test(out)) problems.push('tidak menemukan: ' + re); });
  const secs = ((Date.now() - t0) / 1000).toFixed(1);
  if (problems.length) {
    failed++;
    console.log(`✗ ${s.file} (${secs} dtk)\n  - ${problems.join('\n  - ')}\n----- keluaran -----\n${out.trim()}\n--------------------`);
  } else {
    console.log(`✓ ${s.file} (${secs} dtk)`);
  }
}
console.log(`\n${chosen.length - failed}/${chosen.length} lolos. Gambar uji: ${OUT}`);
process.exit(failed ? 1 : 0);
