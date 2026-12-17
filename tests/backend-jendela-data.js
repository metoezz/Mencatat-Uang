// Server hanya mengirim 13 periode terakhir, periode yang dipilih, dan transaksi bertanggal aneh.
const mk=require('./gasmock.js');const g=mk(require('path').join(__dirname,'..','apps-script','Code.gs'));
let ok=true;const check=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);ok=ok&&c;};
const now=new Date();const iso=(y,m,d)=>`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
let i=0;const add=(tgl,desk)=>g.call({action:'addTransaction',requestId:'win-'+String(i++).padStart(5,'0'),payload:{tanggal:tgl,tipe:'Pengeluaran',kantong:'Dapur & Rumah',pos:'Belanja Dapur',deskripsi:desk,akunSumber:'BCA',nominal:1000,dicatatOleh:'Istri'}});
// 24 bulan ke belakang, satu transaksi per bulan (tanggal 10)
for(let k=0;k<24;k++){const d=new Date(now.getFullYear(),now.getMonth()-k,10);add(iso(d.getFullYear(),d.getMonth()+1,10),'bulan-'+k);}
add('1902-12-13','tahun salah');
let r=g.call({action:'getAppData'});
const desks=r.transactions.map(t=>t.deskripsi);
check('total di sheet 25, info kapasitas benar',r.transaksiInfo.total===25&&r.transaksiInfo.kapasitas===2995&&r.transaksiInfo.persenTerpakai===0.8);
check('yang dikirim: 13 periode terakhir + 1 tanggal aneh',r.transaksiInfo.dikirim===14&&desks.includes('tahun salah')&&desks.includes('bulan-12')&&!desks.includes('bulan-13'));
check('periode lama tetap ada di daftar pilihan',r.periodes.length>=24);
const old=r.periodes.find(p=>!r.transactions.some(t=>t.periode===p&&t.deskripsi.startsWith('bulan-'))&&p!=='Des 1902');
r=g.call({action:'getAppData',selectedPeriode:old});
check('memilih periode lama ('+old+') ikut mengirim transaksinya',r.selectedPeriode===old&&r.transactions.some(t=>t.periode===old));
process.exit(ok?0:1);
