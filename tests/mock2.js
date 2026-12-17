// Data contoh 4 periode (Sep–Des 2026) untuk menguji fitur baru.
const base=JSON.parse(JSON.stringify(require('./mock.js')));
const per=(iso)=>{const [y,m,d]=iso.split('-').map(Number);let mo=m-1,yr=y;if(d>=26){mo++;if(mo>11){mo=0;yr++;}}return ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'][mo]+' '+yr;};
const add=[];let row=100;
const mk=(iso,kantong,pos,desc,akun,n,oleh)=>add.push({rowNum:row++,fp:'m'+row,no:row,tanggal:iso,tanggalDisplay:iso,periode:per(iso),tipe:'Pengeluaran',kantong,pos,deskripsi:desc,akunSumber:akun,akunTujuan:'',nominal:n,dicatatOleh:oleh});
// Periode Nov, Okt, Sep: belanja dapur & jajan & orang tua
for (const [mon,scale] of [['11',1.0],['10',0.85],['09',0.9]]){
  for (const d of ['01','05','10','14']) mk(`2026-${mon}-${d}`,'Dapur & Rumah','Belanja Dapur','Belanja mingguan','BCA',Math.round(300000*scale),'Istri');
  for (const d of ['03','08','12','20']) mk(`2026-${mon}-${d}`,'Operasional & Jajan','Jajan','Kopi','GoPay',45000,'Suami');
  mk(`2026-${mon}-10`,'Keluarga & Sosial','Orang Tua','Kirim ibu','BCA',500000,'Istri');
  mk(`2026-${mon}-02`,'Tagihan Tetap','Listrik & Air','Token PLN','BCA',380000,'Istri');
}
// Des (periode berjalan): kopi berulang
mk('2026-12-13','Operasional & Jajan','Jajan','Kopi','GoPay',45000,'Suami');
mk('2026-12-14','Operasional & Jajan','Jajan','Kopi','GoPay',45000,'Suami');
base.transactions=base.transactions.concat(add);
base.periodes=['Des 2026','Nov 2026','Okt 2026','Sep 2026'];
// realisasi Des per kantong disesuaikan
const ks=base.dashboard.kantongSummary;const real={};base.transactions.filter(t=>t.periode==='Des 2026').forEach(t=>real[t.kantong]=(real[t.kantong]||0)+t.nominal);
ks.forEach(k=>{k.realisasi=real[k.kantong]||0;k.sisa=k.anggaran-k.realisasi;k.persen=k.anggaran?Math.round(k.realisasi/k.anggaran*1000)/10:0;});
module.exports=base;
