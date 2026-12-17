// Spreadsheet tiruan dengan struktur & gaya data asli pengguna (rekening, pos, deskripsi).
const mk=require('./gasmock.js');
module.exports=function(){
const g=mk(require('path').join(__dirname,'..','apps-script','Code.gs'));
const rek=g.sheets.SALDO_REKENING;
rek.getRange(6,2,6,5).setValues([[1,'Rekening Tabungan Utama / Darurat','Tabungan','Bersama',0],[2,'Rekening Utama Suami (Gaji)','Bank','Suami',0],[3,'Rekening Utama Istri (Gaji)','Bank','Istri',0],[4,'Rekening Sinking Fund','Tabungan','Bersama',0],[5,'Cash Suami','Tunai','Suami',0],[6,'Cash Istri','Tunai','Istri',0]]);
rek.getRange(6,9,6,1).setValues([[2000000],[43000],[652916],[0],[223500],[354500]]);
const ang=g.sheets.ANGGARAN_GAJIAN; ang.cells={};
ang.getRange(7,2,10,4).setValues([['Tabungan Dana Darurat','Tabungan Awal',500000,500000],['Sewa kos','Tagihan Tetap',0,700000],['Listrik, air dan internet','Tagihan Tetap',0,255000],['Belanja dapur & makan harian','Dapur & Rumah',650000,650000],['Belanja bulanan (rumah, skincare)','Dapur & Rumah',275000,275000],['Jajan dan refreshing','Operasional & Jajan',175000,175000],['Transportasi dan bensin','Operasional & Jajan',125000,120000],['Sosial','Sinking Fund',0,150000],['Lain-lain','Sinking Fund',0,150000],['Gaji Tgl 1','Pemasukan Rutin',0,5000000]]);
const hist=[['2026-12-02','Belanja dapur & makan harian','sarapan','Cash Istri',20000,'Istri'],['2026-12-03','Belanja dapur & makan harian','sarapan','Cash Istri',15000,'Istri'],['2026-12-05','Belanja dapur & makan harian','lauk sore','Cash Istri',9000,'Istri'],
['2026-12-02','Jajan dan refreshing','cimol, es jeruk','Cash Istri',10000,'Istri'],['2026-12-07','Jajan dan refreshing','es teh','Cash Istri',3000,'Istri'],['2026-12-11','Jajan dan refreshing','syilok dan es jeyuk','Cash Istri',17000,'Istri'],['2026-12-09','Jajan dan refreshing','es teh kos','Cash Suami',3000,'Suami'],
['2026-12-03','Transportasi dan bensin','bensin mio','Cash Istri',27000,'Istri'],['2026-12-07','Transportasi dan bensin','bensin mio','Cash Istri',20000,'Istri'],['2026-12-10','Transportasi dan bensin','parkir','Cash Istri',2000,'Istri'],['2026-12-07','Transportasi dan bensin','bensin jupiter','Cash Suami',34000,'Suami'],
['2026-12-03','Listrik, air dan internet','token listrik','Rekening Utama Istri (Gaji)',52500,'Istri'],['2026-12-11','Belanja bulanan (rumah, skincare)','Hit nyamuk serangga','Cash Istri',30500,'Istri'],
['2026-12-04','Belanja dapur & makan harian','makan malam','Cash Istri',22500,'Istri'],['2026-12-06','Belanja dapur & makan harian','makan malam','Cash Istri',16000,'Istri'],['2026-12-08','Belanja dapur & makan harian','lauk malam','Cash Istri',18000,'Istri'],
['1902-12-13','Sosial','jagong mba ita','Cash Istri',225000,'Istri'],
['2026-12-12','Jajan dan refreshing','es teh','Cash Istri',3000,'Istri'],['2026-12-12','Jajan dan refreshing','es teh','Cash Istri',3000,'Istri']];
const K={'Sewa kos':'Tagihan Tetap','Listrik, air dan internet':'Tagihan Tetap','Belanja dapur & makan harian':'Dapur & Rumah','Belanja bulanan (rumah, skincare)':'Dapur & Rumah','Jajan dan refreshing':'Operasional & Jajan','Transportasi dan bensin':'Operasional & Jajan','Sosial':'Sinking Fund','Lain-lain':'Sinking Fund'};
hist.forEach((h,i)=>g.call({action:'addTransaction',requestId:'hist-'+String(i).padStart(4,'0'),payload:{tanggal:h[0],tipe:'Pengeluaran',kantong:K[h[1]],pos:h[1],deskripsi:h[2],akunSumber:h[3],nominal:h[4],dicatatOleh:h[5]}}));
return g;};
