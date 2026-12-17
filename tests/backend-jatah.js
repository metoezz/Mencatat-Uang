const mk=require('./gasmock.js');const g=mk(require('path').join(__dirname,'..','apps-script','Code.gs'));
let ok=true;const check=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);ok=ok&&c;};
let r=g.call({action:'getAppData'});check('jatah awal kosong',r.ok&&JSON.stringify(r.jatah)==='{}');
r=g.call({action:'saveJatah',requestId:'j-000001',payload:{pos:'Belanja Dapur',suami:600000,istri:900000}});check('simpan jatah',r.ok&&r.jatah['Belanja Dapur'].suami===600000&&r.jatah['Belanja Dapur'].istri===900000);
r=g.call({action:'saveJatah',requestId:'j-000002',payload:{pos:'Jajan',suami:200000,istri:100000}});
r=g.call({action:'saveJatah',requestId:'j-000003',payload:{pos:'Belanja Dapur',suami:750000,istri:750000}});check('ubah jatah',r.ok&&r.jatah['Belanja Dapur'].suami===750000&&r.jatah.Jajan.istri===100000);
r=g.call({action:'saveJatah',requestId:'j-000004',payload:{pos:'Belanja Dapur',suami:0,istri:0}});check('hapus pembagian',r.ok&&!('Belanja Dapur' in r.jatah)&&r.jatah.Jajan.suami===200000);
r=g.call({action:'saveJatah',requestId:'j-000005',payload:{pos:'Jajan',suami:-5,istri:0}});check('tolak negatif',!r.ok);
process.exit(ok?0:1);
