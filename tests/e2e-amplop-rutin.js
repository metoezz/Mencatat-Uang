// Amplop belanja mingguan & transaksi rutin bulanan.
const {chromium}=require('playwright');const mk=require('./gasmock.js');const path=require('path');
(async()=>{const OUT=process.argv[2]||'/tmp';const gas=mk(path.join(__dirname,'..','apps-script','Code.gs'));
let i=0;const add=(tgl,pos,kantong,desk,nom)=>gas.call({action:'addTransaction',requestId:'am-'+String(i++).padStart(5,'0'),payload:{tanggal:tgl,tipe:'Pengeluaran',kantong,pos,deskripsi:desk,akunSumber:'BCA',nominal:nom,dicatatOleh:'Istri'}});
add('2026-11-28','Belanja Dapur','Dapur & Rumah','pasar',300000);   // Mg1 (amplop 420rb) hemat
add('2026-12-05','Belanja Dapur','Dapur & Rumah','pasar',500000);   // Mg2 lewat
add('2026-12-12','Jajan','Operasional & Jajan','bakso',200000);     // Mg3 hemat
add('2026-12-17','Belanja Dapur','Dapur & Rumah','sayur',100000);   // Mg4 berjalan
const tpl={tipe:'Pengeluaran',kantong:'Dapur & Rumah',pos:'Belanja Dapur',akunSumber:'BCA',dicatatOleh:'Istri'};
gas.call({action:'saveBerulang',requestId:'br-0001',payload:{id:'arisan000001',hari:15,template:Object.assign({deskripsi:'Arisan RT',nominal:100000},tpl)}});
gas.call({action:'saveBerulang',requestId:'br-0002',payload:{id:'wifi00000001',hari:19,template:Object.assign({deskripsi:'Wifi',nominal:300000},tpl)}});
gas.call({action:'saveBerulang',requestId:'br-0003',payload:{id:'galon0000001',hari:5,terakhir:'2026-12',template:Object.assign({deskripsi:'Galon',nominal:20000},tpl)}});
const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
await p.clock.setFixedTime(new Date('2026-12-17T09:00:00+07:00'));p.on('pageerror',e=>console.log('PAGEERR',e.message));p.on('dialog',d=>d.accept());
await p.route('https://script.google.com/**',async r=>{const res=gas.call(JSON.parse(r.request().postData()));await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(res)});});
await p.goto('file://'+path.join(__dirname,'..','index.html'));await p.evaluate(()=>sessionStorage.setItem('mencatat_uang_pin','1234'));await p.reload();
await p.waitForSelector('#mainApp:not(.hidden)');await p.waitForTimeout(400);
const txt=sel=>p.$eval(sel,e=>e.innerText.replace(/\s+/g,' ').trim());
await p.evaluate(()=>goTab('anggaran'));await p.waitForTimeout(200);console.log('[amplop]',await txt('#amplopBox'));await (await p.$('#amplopBox')).screenshot({path:OUT+'/amplop.png'});await p.evaluate(()=>goTab('dashboard'));await p.waitForTimeout(200);
console.log('[rutin]',await txt('#rutinBox'));
await (await p.$('#rutinBox')).screenshot({path:OUT+'/rutin.png'});
await p.click('#rutinBox .btn-primary');await p.waitForSelector('#syncBadge.hidden',{state:'attached',timeout:10000});await p.waitForTimeout(800);
console.log('[setelah catat] sheet:',gas.rows(),'| rutin:',await txt('#rutinBox'));
console.log('   arisan ditandai:',gas.call({action:'getAppData'}).berulang.find(x=>x.id==='arisan000001').terakhir);
// tambah rutin dari form: SPP tgl 10
await p.click('.nav-fab');await p.waitForTimeout(200);
await p.selectOption('#txPos','Belanja Dapur');await p.selectOption('#txAkunSumber','BCA');await p.fill('#txNominal','450000');await p.fill('#txDeskripsi','SPP Kakak');await p.fill('#txTanggal','2026-12-10');
console.log('[form] pilihan rutin tampil:',await p.$eval('#rutinGroup',e=>!e.classList.contains('hidden')));
await p.evaluate(()=>document.getElementById('txMore').open=true);await p.check('#txRutin');await p.click('#txForm button[type=submit]');
await p.waitForFunction(()=>(appState.berulang||[]).some(x=>x.template.deskripsi==='SPP Kakak'),null,{timeout:15000});
const spp=await p.evaluate(()=>appState.berulang.find(x=>x.template.deskripsi==='SPP Kakak'));
console.log('[rutin baru] tgl',spp.hari,'| terakhir',spp.terakhir,'| nominal',spp.template.nominal);
await p.evaluate(()=>openRutin());await p.waitForTimeout(150);
console.log('[kelola]',await txt('#rutinList'));
await p.evaluate(()=>closeModal('rutinModal'));
// buka edit transaksi: pilihan rutin tersembunyi
const row=await p.evaluate(()=>appState.transactions.find(t=>t.deskripsi==='pasar'&&t.tanggal==='2026-12-05').rowNum);
await p.evaluate(r=>openTxModal(r),row);await p.waitForTimeout(150);
console.log('[edit] pilihan rutin tersembunyi:',await p.$eval('#rutinGroup',e=>e.classList.contains('hidden')));
await b.close();})();
