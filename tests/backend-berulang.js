// Transaksi berulang: templat bulanan di Script Properties, ditandai per bulan.
const mk=require('./gasmock.js');const g=mk(require('path').join(__dirname,'..','apps-script','Code.gs'));
let ok=true;const check=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);ok=ok&&c;};
check('awalnya kosong',JSON.stringify(g.call({action:'getAppData'}).berulang)==='[]');
const tpl={tipe:'Pengeluaran',kantong:'Dapur & Rumah',pos:'Belanja Dapur',deskripsi:'SPP Kakak',akunSumber:'BCA',nominal:450000,dicatatOleh:'Istri'};
let r=g.call({action:'saveBerulang',requestId:'br-000001',payload:{id:'sppKakak0001',hari:10,template:tpl}});
check('tersimpan',r.ok&&r.berulang.length===1&&r.berulang[0].hari===10&&r.berulang[0].template.nominal===450000&&r.berulang[0].aktif===true);
r=g.call({action:'saveBerulang',requestId:'br-000002',payload:{id:'wifi00000001',hari:3,template:Object.assign({},tpl,{deskripsi:'Wifi',nominal:300000})}});
check('urut berdasarkan tanggal',r.berulang.map(x=>x.hari).join(',')==='3,10');
r=g.call({action:'tandaiBerulang',requestId:'br-000003',payload:{id:'sppKakak0001',bulan:'2026-12'}});
check('ditandai bulan ini',r.berulang.find(x=>x.id==='sppKakak0001').terakhir==='2026-12');
r=g.call({action:'tandaiBerulang',requestId:'br-000004',payload:{id:'sppKakak0001',bulan:'2026-11'}});
check('tidak mundur ke bulan lama',r.berulang.find(x=>x.id==='sppKakak0001').terakhir==='2026-12');
check('nominal 0 ditolak',!g.call({action:'saveBerulang',requestId:'br-000005',payload:{id:'x00000000001',hari:5,template:Object.assign({},tpl,{nominal:0})}}).ok);
check('tanggal 32 ditolak',!g.call({action:'saveBerulang',requestId:'br-000006',payload:{id:'x00000000002',hari:32,template:tpl}}).ok);
r=g.call({action:'deleteBerulang',requestId:'br-000007',payload:{id:'wifi00000001'}});
check('hapus',r.berulang.length===1);
check('tandai yang sudah dihapus: stale',(()=>{const x=g.call({action:'tandaiBerulang',requestId:'br-000008',payload:{id:'wifi00000001',bulan:'2026-12'}});return !x.ok&&x.stale;})());
process.exit(ok?0:1);
