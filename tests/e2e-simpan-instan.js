const {chromium}=require('playwright');const mk=require('./gasmock.js');
(async()=>{const S=process.argv[2];const gas=mk(require('path').join(__dirname,'..','apps-script','Code.gs'));
const today=new Date();const iso=d=>d.toISOString().slice(0,10);
['Sayur','Beras','Gas'].forEach((n,i)=>gas.call({action:'addTransaction',requestId:'seed-000'+i,payload:{tanggal:iso(today),tipe:'Pengeluaran',kantong:'Dapur & Rumah',pos:'Belanja Dapur',deskripsi:n,akunSumber:'BCA',nominal:(i+1)*10000,dicatatOleh:'Istri'}}));
console.log('awal  :',gas.rows());
let failNext=null;const LAT=1500;
const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});await p.clock.setFixedTime(new Date());
p.on('pageerror',e=>console.log('PAGEERR',e.message));p.on('dialog',d=>d.accept());
await p.route('https://script.google.com/**',async r=>{const body=r.request().postData();const req=JSON.parse(body);
 await new Promise(x=>setTimeout(x,LAT));
 let res; if(failNext&&req.action===failNext){failNext=null;res={ok:false,message:'Simulasi error server'};} else res=gas.call(req);
 await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(res)});});
await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.evaluate(()=>sessionStorage.setItem('mencatat_uang_pin','1234'));await p.reload();
await p.waitForSelector('#mainApp:not(.hidden)');await p.waitForTimeout(300);
const tab=t=>p.evaluate(t=>[...document.querySelectorAll('[data-tab]')].find(e=>e.dataset.tab===t).click(),t);
await tab('transaksi');
const names=()=>p.$$eval('.tx-row',els=>els.map(e=>e.querySelector('.tx-name').textContent+(e.classList.contains('pending')?'(pending)':'')).join(', '));

// 1) Tambah transaksi: harus langsung tampil
await p.click('.nav-fab');await p.waitForTimeout(200);
await p.selectOption('#txPos','Belanja Dapur');await p.selectOption('#txAkunSumber','BCA');
await p.fill('#txNominal','25000');await p.fill('#txDeskripsi','Telur');
let t0=Date.now();await p.click('#txForm button[type=submit]');await p.waitForTimeout(100);
const modalOpen=await p.$eval('#txModal',e=>e.classList.contains('open'));
console.log(`[1] setelah ${Date.now()-t0}ms: modal terbuka=${modalOpen}, badge=${await p.$eval('#syncBadge',e=>!e.classList.contains('hidden'))}, daftar: ${await names()}`);
await p.waitForSelector('#syncBadge.hidden',{state:'attached',timeout:10000});await p.waitForTimeout(100);
console.log('    selesai -> daftar:',await names(),'| toast:',await p.textContent('#toast'));
console.log('    sheet :',gas.rows());

// 2) Hapus "Sayur" lalu langsung edit "Gas" sebelum hapus selesai (baris bergeser)
const rowOf=async n=>p.evaluate(n=>appState.transactions.find(t=>t.deskripsi===n).rowNum,n);
const sayur=await rowOf('Sayur');await p.evaluate(r=>confirmDeleteTx(r),sayur);await p.waitForTimeout(100);
console.log('[2] setelah hapus diketuk:',await names());
const gasRow=await rowOf('Gas');await p.evaluate(r=>openTxModal(r),gasRow);await p.waitForTimeout(200);
await p.fill('#txNominal','');await p.type('#txNominal','35000');await p.fill('#txDeskripsi','Gas LPG');await p.click('#txForm button[type=submit]');await p.waitForTimeout(100);
console.log('    setelah edit diketuk:',await names(),'| badge:',await p.textContent('#syncText'));
await p.waitForSelector('#syncBadge.hidden',{state:'attached',timeout:15000});await p.waitForTimeout(100);
console.log('    selesai -> daftar:',await names());console.log('    sheet :',gas.rows());

// 3) Server gagal saat tambah: harus dibatalkan & form dibuka lagi berisi data
failNext='addTransaction';
await p.click('.nav-fab');await p.waitForTimeout(200);await p.selectOption('#txPos','Jajan');await p.selectOption('#txAkunSumber','GoPay');
await p.fill('#txNominal','15000');await p.fill('#txDeskripsi','Kopi');await p.click('#txForm button[type=submit]');await p.waitForTimeout(100);
console.log('[3] langsung:',await names());
await p.waitForSelector('#syncBadge.hidden',{state:'attached',timeout:10000});await p.waitForTimeout(200);
console.log('    setelah gagal -> daftar:',await names(),'| toast:',await p.textContent('#toast'));
console.log('    form dibuka lagi:',await p.$eval('#txModal',e=>e.classList.contains('open')),'| isi:',await p.inputValue('#txDeskripsi'),await p.inputValue('#txNominal'));
await p.screenshot({path:S+'/f-fail.png'});
await p.click('#txForm button[type=submit]');await p.waitForTimeout(100);await p.screenshot({path:S+'/f-pending.png'});
await p.waitForSelector('#syncBadge.hidden',{state:'attached',timeout:10000});await p.waitForTimeout(200);
console.log('    coba lagi -> daftar:',await names(),'| toast:',await p.textContent('#toast'));
console.log('    sheet :',gas.rows());
await b.close();})();
