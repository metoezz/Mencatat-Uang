// Konfirmasi cepat: catat/hapus cukup menunggu "tersimpan" dari server (balasan ringkas),
// lalu data lengkap dimuat ulang diam-diam. Tidak boleh ada transaksi dobel/hilang.
const {chromium}=require('playwright');const mk=require('./gasmock.js');
(async()=>{const gas=mk(require('path').join(__dirname,'..','apps-script','Code.gs'));
const iso=d=>d.toISOString().slice(0,10);const today=iso(new Date());
['Sayur','Beras','Gas'].forEach((n,i)=>gas.call({action:'addTransaction',requestId:'seed-000'+i,payload:{tanggal:today,tipe:'Pengeluaran',kantong:'Dapur & Rumah',pos:'Belanja Dapur',deskripsi:n,akunSumber:'BCA',nominal:(i+1)*10000,dicatatOleh:'Istri'}}));
const log=[];const WRITE=600,READ=2500;
const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});await p.clock.setFixedTime(new Date());
p.on('pageerror',e=>console.log('PAGEERR',e.message));p.on('dialog',d=>d.accept());
await p.route('https://script.google.com/**',async r=>{const req=JSON.parse(r.request().postData());
 await new Promise(x=>setTimeout(x,req.action==='getAppData'?READ:WRITE));
 const res=gas.call(req);log.push(req.action+(req.lean?'(lean)':'')+(res.lean?'->ringkas':''));
 await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(res)});});
await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.evaluate(()=>sessionStorage.setItem('mencatat_uang_pin','1234'));await p.reload();
await p.waitForSelector('#mainApp:not(.hidden)');await p.waitForTimeout(300);
await p.evaluate(()=>[...document.querySelectorAll('[data-tab]')].find(e=>e.dataset.tab==='transaksi').click());
const names=()=>p.$$eval('.tx-row',els=>[...new Set(els.filter(e=>e.querySelector('.tx-name')&&e.querySelector('.tx-who')&&e.offsetParent).map(e=>e.querySelector('.tx-name').textContent+'['+e.querySelector('.tx-who').textContent+']'))].join(', '));
const total=()=>p.evaluate(()=>appState.transactions.filter(t=>t.tipe==='Pengeluaran').reduce((a,t)=>a+Number(t.nominal),0));
log.length=0;
// 1) catat
await p.click('.nav-fab');await p.waitForTimeout(200);
await p.selectOption('#txPos','Belanja Dapur');await p.selectOption('#txAkunSumber','BCA');
await p.fill('#txNominal','25000');await p.fill('#txDeskripsi','Telur');
const t0=Date.now();await p.click('#txForm button[type=submit]');
await p.waitForSelector('#syncBadge.hidden',{state:'attached',timeout:10000});
console.log(`[1] badge hilang setelah ${Date.now()-t0}ms (server tiruan: tulis ${WRITE}ms, muat ${READ}ms) | toast: ${await p.textContent('#toast')}`);
console.log('    sebelum muat ulang:',await names(),'| total',await total());
await p.waitForTimeout(READ+800);
console.log('    setelah muat ulang:',await names(),'| total',await total(),'| sheet:',gas.rows());
console.log('    permintaan:',log.join(' > '));
// 2) dua catatan cepat berturut-turut -> satu muat ulang saja
log.length=0;
for(const [d,n] of [['Kopi',5000],['Gula',15000]]){await p.click('.nav-fab');await p.waitForTimeout(150);await p.selectOption('#txPos','Belanja Dapur');await p.selectOption('#txAkunSumber','BCA');await p.fill('#txNominal',String(n));await p.fill('#txDeskripsi',d);await p.click('#txForm button[type=submit]');await p.waitForTimeout(100);}
await p.waitForSelector('#syncBadge.hidden',{state:'attached',timeout:10000});await p.waitForTimeout(READ+800);
console.log('[2] permintaan:',log.join(' > '),'| total',await total(),'| sheet:',gas.rows());
// 3) hapus Beras (baris tengah): yang lain tidak boleh ikut terhapus setelah muat ulang
log.length=0;
const row=await p.evaluate(()=>appState.transactions.find(t=>t.deskripsi==='Beras').rowNum);
await p.evaluate(r=>confirmDeleteTx(r),row);
await p.waitForSelector('#syncBadge.hidden',{state:'attached',timeout:10000});
console.log('[3] setelah hapus dikonfirmasi:',await names());
await p.waitForTimeout(READ+800);
console.log('    setelah muat ulang:',await names(),'| total',await total(),'| sheet:',gas.rows(),'| permintaan:',log.join(' > '));
await b.close();})();
