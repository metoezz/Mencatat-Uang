// Inovasi: status bulan ini di Beranda, tawaran kirim ke WA pasangan, kalkulator target.
const {chromium}=require('playwright');const mk=require('./gasmock.js');const path=require('path');
(async()=>{const OUT=process.argv[2]||'/tmp';const gas=mk(path.join(__dirname,'..','apps-script','Code.gs'));
const add=(id,tgl,pos,kantong,desk,nom)=>gas.call({action:'addTransaction',requestId:id,payload:{tanggal:tgl,tipe:'Pengeluaran',kantong,pos,deskripsi:desk,akunSumber:'BCA',nominal:nom,dicatatOleh:'Istri'}});
add('seed-a001','2026-12-10','Belanja Dapur','Dapur & Rumah','belanja pasar',900000);
const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
await p.clock.setFixedTime(new Date('2026-12-17T09:00:00+07:00'));
p.on('pageerror',e=>console.log('PAGEERR',e.message));p.on('dialog',d=>d.accept());
await p.route('https://script.google.com/**',async r=>{const res=gas.call(JSON.parse(r.request().postData()));await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(res)});});
await p.addInitScript(()=>{window.__opened=[];window.open=(u)=>{window.__opened.push(u);return null;};});
await p.goto('file://'+path.join(__dirname,'..','index.html'));await p.evaluate(()=>sessionStorage.setItem('mencatat_uang_pin','1234'));await p.reload();
await p.waitForSelector('#mainApp:not(.hidden)');await p.waitForTimeout(300);
const status=()=>p.$eval('#statusBox',e=>e.innerText.replace(/\s+/g,' ').trim());
console.log('[status 1]',await status());
await p.screenshot({path:OUT+'/status-aman.png'});
// catat Jajan 350rb (lebih dari anggaran 300rb) -> tawaran WA
await p.click('.nav-fab');await p.waitForTimeout(200);
await p.selectOption('#txPos','Jajan');await p.selectOption('#txAkunSumber','BCA');await p.fill('#txNominal','350000');await p.fill('#txDeskripsi','bakso & es');
await p.click('#txForm button[type=submit]');await p.waitForTimeout(150);
console.log('[wa] tawaran tampil:',await p.$eval('#shareBar',e=>e.classList.contains('show')));
await p.screenshot({path:OUT+'/tawaran-wa.png'});
await p.click('#shareBar .share-go');
let url=await p.evaluate(()=>window.__opened[0]);
console.log('[wa] url:',url.split('?')[0],'| teks:',JSON.stringify(decodeURIComponent(url.split('text=')[1])));
await p.waitForSelector('#syncBadge.hidden',{state:'attached',timeout:10000});await p.waitForTimeout(600);
console.log('[status 2]',await status());
// nomor pasangan
await p.click('#btnMenu').catch(()=>{});await p.evaluate(()=>openWaSettings());await p.waitForTimeout(150);
await p.fill('#waNomor','0812-3456-7890');await p.click('#waForm button[type=submit]');
const tx=await p.evaluate(()=>appState.transactions.find(t=>t.deskripsi==='belanja pasar').rowNum);
await p.evaluate(r=>openTxModal(r),tx);await p.waitForTimeout(200);
console.log('[wa] tombol WA di edit:',await p.$eval('#btnShareTx',e=>!e.classList.contains('hidden')));
await p.click('#btnShareTx');url=await p.evaluate(()=>window.__opened[1]);
console.log('[wa] url dengan nomor:',url.split('?')[0]);
await p.evaluate(()=>closeModal('txModal'));
await p.click('.nav-fab');await p.waitForTimeout(150);
console.log('[wa] tombol WA saat catat baru tersembunyi:',await p.$eval('#btnShareTx',e=>e.classList.contains('hidden')));
await p.evaluate(()=>closeModal('txModal'));
// matikan tawaran
await p.evaluate(()=>openWaSettings());await p.uncheck('#waTawarkan');await p.click('#waForm button[type=submit]');
await p.evaluate(()=>{const pl={tanggal:'2026-12-17',tipe:'Pengeluaran',kantong:'Dapur & Rumah',pos:'Belanja Dapur',deskripsi:'x',akunSumber:'BCA',nominal:1000,dicatatOleh:'Istri'};offerShare(pl);});
console.log('[wa] setelah dimatikan, tawaran tampil:',await p.$eval('#shareBar',e=>e.classList.contains('show')));
// lewat jauh -> harus ngerem
add('seed-a002','2026-12-16','Belanja Dapur','Dapur & Rumah','belanja bulanan',500000);
await p.evaluate(()=>loadAppData());await p.waitForTimeout(500);
console.log('[status 3]',await status());
await p.screenshot({path:OUT+'/status-ngerem.png'});
// periode lalu: status tidak tampil
await p.evaluate(()=>{selectedPeriode='Nov 2026';renderStatus();});
console.log('[status periode lalu] kosong:',(await status())==='');
await p.evaluate(()=>{selectedPeriode='Des 2026';renderStatus();});
// kalkulator target
await p.evaluate(()=>goTab('rekening'));await p.waitForTimeout(150);
await p.evaluate(()=>openTargetModal());await p.waitForTimeout(150);
await p.click('.calc-open');await p.waitForTimeout(150);
await p.click('[data-calc="sekolah"]');
await p.fill('#clNama','Dana SD Aisyah');await p.fill('#clBiaya','15000000');await p.fill('#clTahun','5');await p.fill('#clNaik','10');
await p.waitForTimeout(100);
console.log('[kalkulator]',(await p.$eval('#calcResult',e=>e.innerText)).replace(/\s+/g,' '));
await p.screenshot({path:OUT+'/kalkulator.png'});
await p.click('#btnCalcUse');await p.waitForTimeout(150);
console.log('[kalkulator -> target] nama =',await p.inputValue('#tgNama'),'| target =',await p.inputValue('#tgNominal'),'| tenggat =',await p.inputValue('#tgTenggat'));
await p.click('#targetForm button[type=submit]');await p.waitForTimeout(500);
console.log('[target tersimpan]',(await p.$eval('#targetList',e=>e.innerText)).replace(/\s+/g,' ').slice(0,120));
await p.evaluate(()=>{openTargetModal();openCalc();});await p.waitForTimeout(100);
await p.fill('#clBiaya','4000000');await p.fill('#clKali','6');await p.fill('#clBulan','24');await p.fill('#clPunya','2000000');
console.log('[darurat]',(await p.$eval('#calcResult',e=>e.innerText)).replace(/\s+/g,' '));
await b.close();})();
