// Pengukur waktu & pemangkasan baca: baris terakhir dicari dari kolom B/J walau
// kolom rumus (C, D, E) sudah terisi sampai baris 3000 seperti di sheet asli.
const mk=require('./gasmock.js');const g=mk(require('path').join(__dirname,'..','apps-script','Code.gs'));
let ok=true;const check=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);ok=ok&&c;};
const C=g.sheets.CATATAN_HARIAN;
for(let r=6;r<=3000;r++){C.cells[r+',3']={v:'',f:'=IF(B'+r+'="";"";...)'};C.cells[r+',4']={v:'',f:'=IF(F'+r+'="";"";...)'};}
let i=0;const add=(d,n)=>g.call({action:'addTransaction',requestId:'perf-'+String(i++).padStart(4,'0'),payload:{tanggal:d,tipe:'Pengeluaran',kantong:'Dapur & Rumah',pos:'Belanja Dapur',deskripsi:'uji '+n,akunSumber:'BCA',nominal:1000*n,dicatatOleh:'Istri'}});
check('getLastRow sheet tiruan memang besar (rumus sampai 3000)',C.getLastRow()===3000);
let r=add('2026-12-10',1);r=add('2026-12-11',2);r=add('2026-12-12',3);
check('transaksi baru mengisi baris 6-8, bukan setelah baris rumus',C.cells['6,7'].v==='uji 1'&&C.cells['8,7'].v==='uji 3'&&!C.cells['3001,7']);
check('jumlah baris terpakai dihitung dari data, bukan dari rumus',r.transaksiInfo.terpakai===3);
check('rincian waktu ikut dikirim',typeof r.serverMs==='number'&&/kunci \d+ \| .*tulis \d+ \| simpan_dan_hitung_rumus \d+ \| .*baca_catatan \d+/.test(r.serverTiming));
console.log('   contoh rincian:',r.serverTiming);
const L=g.sheets.LOG_KINERJA;check('LOG_KINERJA mencatat setiap permintaan',L&&L.getLastRow()>=4&&L.cells['2,2'].v==='addTransaction'&&typeof L.cells['2,3'].v==='number');
// hapus di tengah: baris bergeser dengan benar
const t=g.call({action:'getAppData'}).transactions.find(x=>x.deskripsi==='uji 2');
r=g.call({action:'deleteTransaction',requestId:'perf-del-01',rowNum:t.rowNum,fp:t.fp});
check('hapus transaksi tengah tetap benar',r.ok&&C.cells['6,7'].v==='uji 1'&&C.cells['7,7'].v==='uji 3'&&!(C.cells['8,7']&&C.cells['8,7'].v));
// celah di tengah diisi lebih dulu
C.cells['7,2']={v:'',f:''};C.cells['7,10']={v:'',f:''};C.cells['7,7']={v:'',f:''};
add('2026-12-13',9);check('baris kosong di tengah dipakai lebih dulu',C.cells['7,7'].v==='uji 9');
// cache dropdown periode
let calls=0;const d=g.sheets.DASHBOARD_RINGKASAN;const orig=d.getRange.bind(d);
d.getRange=function(a,...x){const rg=orig(a,...x);if(a==='I3'){rg.getDataValidation=()=>{calls++;return null;};}return rg;};
g.ctx.CacheService.getScriptCache().remove&&g.ctx.CacheService.getScriptCache().remove('i3_periodes');
g.call({action:'getAppData'});g.call({action:'getAppData'});
check('dropdown periode dibaca sekali lalu dari cache',calls===1);
// baris terakhir dicari dengan lompatan sheet, bukan membaca ribuan sel kosong
{let cells=0;const og=C.getRange.bind(C);C.getRange=function(r,c,nr=1,nc=1){if(typeof r==='number')cells+=nr*nc;return og(r,c,nr,nc);};
C._jumps=0;cells=0;C._jumps=0;
const rr=g.call({action:'getAppData'});C.getRange=og;
check('getAppData melompat ke baris terakhir (bukan baca 3000 baris)',C._jumps>=1&&cells<200);
console.log('   sel CATATAN yang dibaca:',cells,'lompatan:',C._jumps);
check('isi tetap lengkap',rr.transactions.length===2&&rr.transaksiInfo.terpakai===2);}
// data jauh di bawah (baris 2999) tetap terlihat; baris batas 3000 berisi data juga
C.cells['2999,2']={v:new Date(2026,11,14),f:''};C.cells['2999,10']={v:5000,f:''};C.cells['2999,7']={v:'jauh',f:''};C.cells['2999,6']={v:'Belanja Dapur',f:''};
check('data di baris 2999 ikut terbaca',g.call({action:'getAppData'}).transaksiInfo.terpakai===3);
C.cells['3000,10']={v:7000,f:''};C.cells['3000,7']={v:'batas',f:''};
check('data di baris batas 3000 ikut terbaca',g.call({action:'getAppData'}).transactions.some(t=>t.deskripsi==='batas'));
delete C.cells['2999,2'];delete C.cells['2999,10'];delete C.cells['2999,7'];delete C.cells['2999,6'];delete C.cells['3000,10'];delete C.cells['3000,7'];
// balasan ringkas untuk catat/edit/hapus transaksi
{const pl={tanggal:'2026-12-15',tipe:'Pengeluaran',kantong:'Dapur & Rumah',pos:'Belanja Dapur',deskripsi:'ringkas',akunSumber:'BCA',nominal:4000,dicatatOleh:'Istri'};
const a=g.call({action:'addTransaction',requestId:'lean-add-1',lean:true,payload:pl});
check('catat dengan lean: balasan ringkas tanpa daftar transaksi',a.ok&&a.lean&&!a.transactions&&!/cari_baris_terakhir/.test(a.serverTiming));
const again=g.call({action:'addTransaction',requestId:'lean-add-1',lean:true,payload:pl});
check('kirim ulang requestId sama: tidak dobel, tetap ringkas',again.ok&&again.lean&&again.duplicateIgnored&&g.call({action:'getAppData'}).transactions.filter(t=>t.deskripsi==='ringkas').length===1);
const t=g.call({action:'getAppData'}).transactions.find(x=>x.deskripsi==='ringkas');
const d=g.call({action:'deleteTransaction',requestId:'lean-del-1',lean:true,rowNum:t.rowNum,fp:t.fp});
check('hapus dengan lean: ringkas dan benar-benar terhapus',d.ok&&d.lean&&!g.call({action:'getAppData'}).transactions.some(x=>x.deskripsi==='ringkas'));
const st=g.call({action:'deleteTransaction',requestId:'lean-del-2',lean:true,rowNum:t.rowNum,fp:t.fp});
check('hapus yang sudah hilang: tetap ditolak dengan data terbaru',!st.ok&&st.stale&&st.data&&st.data.ok&&Array.isArray(st.data.transactions));
const tal=g.call({action:'saveTalangan',requestId:'lean-tal-1',lean:true,payload:{id:'talanganUji01',tanggal:'2026-12-15',untuk:'Ibu',keterangan:'x',nominal:1000,dicatatOleh:'Istri'}});
check('aksi lain tetap mengirim data lengkap',tal.ok&&!tal.lean&&Array.isArray(tal.transactions));}
process.exit(ok?0:1);
