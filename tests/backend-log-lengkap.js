// LOG_AKTIVITAS mencatat isi lengkap: transaksi baru, isi lama saat diedit, dan isi transaksi yang dihapus.
const mk=require('./gasmock.js');const g=mk(require('path').join(__dirname,'..','apps-script','Code.gs'));
let ok=true;const check=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);ok=ok&&c;};
const L=()=>{const sh=g.sheets.LOG_AKTIVITAS;const out=[];for(let r=1;r<=sh.getLastRow();r++)out.push([4,5,6].map(c=>(sh.cells[r+','+c]||{}).v||''));return out;};
const pl=(desk,nom)=>({tanggal:'2026-12-20',tipe:'Pengeluaran',kantong:'Dapur & Rumah',pos:'Belanja Dapur',deskripsi:desk,akunSumber:'BCA',nominal:nom,dicatatOleh:'Istri'});
g.call({action:'addTransaction',requestId:'lg-0001',payload:pl('sayur',15000)});
g.call({action:'addTransaction',requestId:'lg-0002',payload:pl('beras',60000)});
let log=L();console.log('   tambah:',log[log.length-1].join(' | '));
check('tambah: isi lengkap',/^addTransaction \| 2026-12-20 · Pengeluaran · Belanja Dapur · beras · Rp60\.000 · BCA · Istri \| $/.test(log[log.length-1].join(' | ')));
let t=g.call({action:'getAppData'}).transactions.find(x=>x.deskripsi==='sayur');
g.call({action:'updateTransaction',requestId:'lg-0003',payload:Object.assign(pl('sayur + tempe',22000),{rowNum:t.rowNum,fp:t.fp})});
log=L();console.log('   edit:',log[log.length-1].join(' | '));
check('edit: isi baru + isi lama',/^updateTransaction \| .*sayur \+ tempe · Rp22\.000.* \| baris 6: 2026-12-20 · Belanja Dapur · sayur · Rp15\.000 · BCA · Istri$/.test(log[log.length-1].join(' | ')));
t=g.call({action:'getAppData'}).transactions.find(x=>x.deskripsi==='beras');
g.call({action:'deleteTransaction',requestId:'lg-0004',rowNum:t.rowNum,fp:t.fp});
log=L();console.log('   hapus:',log[log.length-1].join(' | '));
check('hapus: isi transaksi yang dihapus tercatat',/^deleteTransaction \| dihapus \| baris 7: 2026-12-20 · Belanja Dapur · beras · Rp60\.000 · BCA · Istri$/.test(log[log.length-1].join(' | ')));
check('judul kolom Sebelumnya ada',log[0][2]==='Sebelumnya');
// hapus dengan baris bergeser (cari lewat sidik jari): tetap isi yang benar
g.call({action:'addTransaction',requestId:'lg-0005',payload:pl('gula',18000)});
g.call({action:'addTransaction',requestId:'lg-0006',payload:pl('minyak',35000)});
const all=g.call({action:'getAppData'}).transactions;const gula=all.find(x=>x.deskripsi==='gula'),minyak=all.find(x=>x.deskripsi==='minyak');
g.call({action:'deleteTransaction',requestId:'lg-0007',rowNum:gula.rowNum,fp:gula.fp});
g.call({action:'deleteTransaction',requestId:'lg-0008',rowNum:minyak.rowNum,fp:minyak.fp});
log=L();console.log('   hapus bergeser:',log[log.length-1].join(' | '));
check('baris bergeser: tetap mencatat isi yang benar',/minyak · Rp35\.000/.test(log[log.length-1][2]));
check('kirim ulang hapus tidak membuat log ganda',(()=>{const n=L().length;g.call({action:'deleteTransaction',requestId:'lg-0008',rowNum:minyak.rowNum,fp:minyak.fp});return L().length===n;})());
process.exit(ok?0:1);
