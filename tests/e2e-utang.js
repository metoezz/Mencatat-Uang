// Utang & piutang: catat cicilan, rasio utang, bayar cicilan (+ form catat), kalkulator flat vs efektif, strategi melunasi.
const {chromium}=require('playwright');const path=require('path');
(async()=>{const OUT=process.argv[2]||'/tmp';const gas=require('./realmock.js')();
gas.call({action:'saveTalangan',requestId:'tal-000001',payload:{id:'talanganSiti1',tanggal:'2026-12-01',untuk:'Bu Siti',keterangan:'pinjam',nominal:1000000,dicatatOleh:'Istri'}});
const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
await p.clock.setFixedTime(new Date('2026-12-17T08:00:00+07:00'));p.on('pageerror',e=>console.log('PAGEERR',e.message));p.on('dialog',d=>d.accept());
await p.route('https://script.google.com/**',async r=>{const res=gas.call(JSON.parse(r.request().postData()));await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(res)});});
await p.goto('file://'+path.join(__dirname,'..','index.html'));await p.evaluate(()=>sessionStorage.setItem('mencatat_uang_pin','1234'));await p.reload();
await p.waitForSelector('#mainApp:not(.hidden)');await p.waitForTimeout(400);
await p.evaluate(()=>goTab('utang'));await p.waitForTimeout(200);
const txt=sel=>p.$eval(sel,e=>e.innerText.replace(/\s+/g,' ').trim());
// kalkulator: 20jt, 24 bln, 12% flat
console.log('[kalkulator flat]',(await txt('#lcOut')).slice(0,330));
await p.click('[data-lj="efektif"]');await p.waitForTimeout(100);
console.log('[kalkulator efektif]',(await txt('#lcOut')).slice(0,120));
await p.click('[data-lj="flat"]');await p.waitForTimeout(100);
await p.evaluate(()=>loanToDebt());await p.waitForTimeout(150);
console.log('[ke form] total:',await p.inputValue('#utTotal'),'| cicilan:',await p.inputValue('#utCicilan'),'| bunga:',await p.inputValue('#utBunga'),await p.inputValue('#utJenis'));
await p.fill('#utNama','Cicilan Motor');await p.fill('#utPemberi','Adira');await p.fill('#utDibayar','18000000');await p.fill('#utHari','10');await p.fill('#utMulai','2025-01-10');
await p.click('#utangForm button[type=submit]');await p.waitForTimeout(400);
// utang kedua tanpa bunga
await p.evaluate(()=>openUtang());await p.fill('#utNama','Pinjam Kakak');await p.fill('#utTotal','3000000');await p.fill('#utCicilan','500000');await p.fill('#utMulai','2026-11-01');
await p.click('#utangForm button[type=submit]');await p.waitForTimeout(400);
console.log('[ringkasan]',(await txt('#utangBox')).slice(0,330));
await p.screenshot({path:OUT+'/utang.png',fullPage:true});
// bayar cicilan motor
const id=await p.evaluate(()=>appState.utang.find(u=>u.nama==='Cicilan Motor').id);
await p.evaluate(id=>openBayar(id),id);await p.waitForTimeout(150);
console.log('[bayar] default:',await p.inputValue('#byNominal'));
await p.click('#bayarForm button[type=submit]');await p.waitForTimeout(600);
console.log('[bayar] form catat terbuka:',await p.$eval('#txModal',e=>e.classList.contains('open')),'| nominal:',await p.inputValue('#txNominal'),'| deskripsi:',await p.inputValue('#txDeskripsi'));
await p.evaluate(()=>closeModal('txModal'));
console.log('[setelah bayar] dibayar di sheet:',gas.call({action:'getAppData'}).utang.find(u=>u.nama==='Cicilan Motor').dibayar);
// strategi
await p.click('[data-ct="strategi"]');await p.waitForTimeout(150);
console.log('[strategi]',await txt('#stOut'));
await p.click('[data-ct="langkah"]');console.log('[langkah] jumlah:',await p.$$eval('.step',e=>e.length));
// kekayaan bersih dikurangi utang
await p.evaluate(()=>goTab('rekening'));await p.waitForTimeout(200);
console.log('[kekayaan]',(await txt('#tbNet')).slice(0,60),'| sisa utang:',await p.evaluate(()=>utangTotals().sisa));
await b.close();})();
