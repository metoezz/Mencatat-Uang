// Utang & cicilan: sheet UTANG (cache), bayar cicilan tanpa dobel, batas lunas.
const mk=require('./gasmock.js');const g=mk(require('path').join(__dirname,'..','apps-script','Code.gs'));
let ok=true;const check=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);ok=ok&&c;};
check('awalnya kosong',JSON.stringify(g.call({action:'getAppData'}).utang)==='[]');
let r=g.call({action:'saveUtang',requestId:'ut-000001',payload:{id:'motor0000001',nama:'Cicilan Motor',pemberi:'Adira',total:21600000,cicilan:900000,hari:10,mulai:'2025-06-10',dibayar:16200000,bunga:12,jenisBunga:'flat',pokok:18000000,dicatatOleh:'Suami'}});
const u=r.utang&&r.utang[0];
check('utang tersimpan',r.ok&&u.nama==='Cicilan Motor'&&u.total===21600000&&u.cicilan===900000&&u.hari===10&&u.dibayar===16200000&&u.jenisBunga==='flat');
check('sheet UTANG dibuat',!!g.sheets.UTANG&&g.sheets.UTANG.cells['1,4'].v==='Total (Rp)');
r=g.call({action:'bayarUtang',requestId:'ut-bayar-01',payload:{id:'motor0000001',nominal:900000}});
check('bayar cicilan menambah dibayar',r.ok&&r.utang[0].dibayar===17100000);
r=g.call({action:'bayarUtang',requestId:'ut-bayar-01',payload:{id:'motor0000001',nominal:900000}});
check('kirim ulang requestId sama tidak dobel',r.utang[0].dibayar===17100000&&r.duplicateIgnored);
r=g.call({action:'bayarUtang',requestId:'ut-bayar-02',payload:{id:'motor0000001',nominal:99000000}});
check('dibayar tidak melebihi total',r.utang[0].dibayar===21600000);
check('dibayar > total ditolak saat simpan',!g.call({action:'saveUtang',requestId:'ut-000002',payload:{id:'x00000000001',nama:'x',total:100,dibayar:200,mulai:'2026-01-01'}}).ok);
check('tanpa total ditolak',!g.call({action:'saveUtang',requestId:'ut-000003',payload:{id:'x00000000002',nama:'x',total:0,mulai:'2026-01-01'}}).ok);
check('bayar utang yang sudah dihapus: stale',(()=>{g.call({action:'deleteUtang',requestId:'ut-del-01',payload:{id:'motor0000001'}});const x=g.call({action:'bayarUtang',requestId:'ut-bayar-03',payload:{id:'motor0000001',nominal:1}});return !x.ok&&x.stale;})());
check('setelah hapus kosong',g.call({action:'getAppData'}).utang.length===0);
process.exit(ok?0:1);
