// Rekening tabungan/dana darurat tidak dipilih otomatis untuk pengeluaran, ada peringatan bila dipilih manual,
// dan pengeluaran lama dari rekening tabungan muncul di "data perlu dicek".
const {chromium}=require('playwright');const path=require('path');
(async()=>{const gas=require('./realmock.js')();
gas.call({action:'addTransaction',requestId:'tes-000001',payload:{tanggal:'2026-12-17',tipe:'Pengeluaran',kantong:'Operasional & Jajan',pos:'Jajan dan refreshing',deskripsi:'Tes tes',akunSumber:'Rekening Tabungan Utama / Darurat',nominal:20000,dicatatOleh:'Istri'}});
const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
await p.clock.setFixedTime(new Date('2026-12-22T09:00:00+07:00'));p.on('pageerror',e=>console.log('PAGEERR',e.message));
const dialogs=[];p.on('dialog',d=>{dialogs.push(d.message());d.dismiss();});
await p.route('https://script.google.com/**',async r=>{const res=gas.call(JSON.parse(r.request().postData()));await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(res)});});
await p.goto('file://'+path.join(__dirname,'..','index.html'));await p.evaluate(()=>sessionStorage.setItem('mencatat_uang_pin','1234'));await p.reload();
await p.waitForSelector('#mainApp:not(.hidden)');await p.waitForTimeout(400);
console.log('[rekening pertama di daftar]',await p.evaluate(()=>appState.accounts[0].nama));
await p.evaluate(()=>openTxModal());await p.waitForTimeout(150);
await p.selectOption('#txPos','Lain-lain');await p.evaluate(()=>{onPosChange();suggestAkun();});
console.log('[pos belum pernah dipakai] rekening otomatis:',await p.inputValue('#txAkunSumber'));
await p.selectOption('#txAkunSumber','Rekening Tabungan Utama / Darurat');await p.fill('#txNominal','15000');await p.click('#txForm button[type=submit]');await p.waitForTimeout(300);
console.log('[pilih manual] peringatan:',dialogs.some(d=>/rekening tabungan\/dana darurat/.test(d)),'| form tetap terbuka:',await p.$eval('#txModal',e=>e.classList.contains('open')));
await p.evaluate(()=>closeModal('txModal'));
console.log('[data perlu dicek]',await p.evaluate(()=>dataIssues().filter(i=>i.tag==='Diambil dari rekening tabungan').map(i=>i.t.deskripsi+' '+i.t.nominal).join(', ')));
await b.close();})();
