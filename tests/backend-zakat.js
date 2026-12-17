// Pengaturan zakat maal disimpan di Script Properties dan ikut terkirim di getAppData.
const mk=require('./gasmock.js');const g=mk(require('path').join(__dirname,'..','apps-script','Code.gs'));
let ok=true;const check=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);ok=ok&&c;};
check('awalnya belum ada pengaturan zakat',g.call({action:'getAppData'}).zakat===null);
const pl={hargaEmas:1500000,bagiBersama:60,piutang:false,orang:{Istri:{emasGram:12.5,hartaLain:130000000,utang:0,haulMulai:'2025-12-20'},Suami:{emasGram:0,hartaLain:'',utang:500000,haulMulai:''}}};
let r=g.call({action:'saveZakat',requestId:'zakat-0001',payload:pl});
check('tersimpan dan langsung terkirim',r.ok&&r.zakat&&r.zakat.hargaEmas===1500000&&r.zakat.bagiBersama===60&&r.zakat.piutang===false);
check('data per orang',r.zakat.orang.Istri.emasGram===12.5&&r.zakat.orang.Istri.haulMulai==='2025-12-20'&&r.zakat.orang.Suami.utang===500000&&r.zakat.orang.Suami.hartaLain===0);
check('disimpan di Script Properties, bukan sheet',!!g.ctx.props.ZAKAT_JSON&&!g.sheets.ZAKAT);
check('getAppData berikutnya membawa pengaturan',g.call({action:'getAppData'}).zakat.orang.Istri.hartaLain===130000000);
r=g.call({action:'saveZakat',requestId:'zakat-0002',payload:Object.assign({},pl,{hargaEmas:-5})});
check('harga negatif ditolak',!r.ok&&/negatif/.test(r.message));
r=g.call({action:'saveZakat',requestId:'zakat-0003',payload:Object.assign({},pl,{orang:{Istri:{haulMulai:'20/12/2025'}}})});
check('tanggal haul salah format ditolak',!r.ok&&/haul/.test(r.message));
r=g.call({action:'saveZakat',requestId:'zakat-0004',payload:Object.assign({},pl,{bagiBersama:250})});
check('bagian Bersama dibatasi 0-100',r.ok&&r.zakat.bagiBersama===100);
const log=g.sheets.LOG_AKTIVITAS;check('tercatat di log aktivitas',!!log&&Object.values(log.cells).some(c=>c.v==='saveZakat'));
process.exit(ok?0:1);
