// Navigasi Tahap 1: 4 tab + tombol catat, halaman Lainnya (ubin + kembali), Beranda ringkas, "Perlu tindakan" hanya bila ada.
const {chromium}=require('playwright');const path=require('path');
(async()=>{const gas=require('./realmock.js')();
const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
await p.clock.setFixedTime(new Date('2026-12-22T09:00:00+07:00'));p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.route('https://script.google.com/**',async r=>{const res=gas.call(JSON.parse(r.request().postData()));await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(res)});});
await p.goto('file://'+path.join(__dirname,'..','index.html'));await p.evaluate(()=>sessionStorage.setItem('mencatat_uang_pin','1234'));await p.reload();
await p.waitForSelector('#mainApp:not(.hidden)');await p.waitForTimeout(400);
console.log('[tab bawah]',await p.$$eval('.bottom-nav .nav-tab',e=>e.filter(x=>getComputedStyle(x).display!=='none').map(x=>x.textContent.trim()).join(' | ')));
console.log('[hero]',(await p.$eval('#heroBox',e=>e.innerText.replace(/\s+/g,' '))).match(/Lagi aman BOLEH BELANJA HARIAN Rp[\d.]+\/hari/)?.[0]);
console.log('[tinggi Beranda < 2 layar]',await p.evaluate(()=>document.body.scrollHeight<844*2));
console.log('[perlu tindakan tampil]',await p.$eval('#todoWrap',e=>!e.classList.contains('empty')),'| isi:',await p.$$eval('#todoWrap > div:not(#todoHead)',e=>e.filter(x=>x.innerHTML.trim()).map(x=>x.id).join(',')));
await p.click('.hero-minis .hm.all');await p.waitForTimeout(150);
console.log('[Total saldo → dompet]',await p.evaluate(()=>!document.getElementById('tab-rekening').classList.contains('hidden')&&document.getElementById('accountList').getBoundingClientRect().top<500),(await p.$$eval('#accountList .tx-row',e=>e.slice(0,2).map(x=>x.querySelector('.tx-name').textContent+' '+x.querySelector('.tx-amt').textContent))).join(' | '));
await p.click('.bottom-nav .nav-tab[data-tab="atur"]');await p.waitForTimeout(150);
console.log('[ubin Lainnya]',await p.$$eval('.hub-tile b',e=>e.map(x=>x.textContent).join(' | ')));
for(const [t,id] of [['Tabungan','tab-rekening'],['Laporan','tab-laporan'],['Utang','tab-utang'],['Zakat','tab-zakat']]){
  await p.click(`.hub-tile:has-text("${t}")`);await p.waitForTimeout(120);
  const ok=await p.evaluate(id=>!document.getElementById(id).classList.contains('hidden')&&document.querySelector('.bottom-nav .nav-tab.active[data-tab="atur"]')!==null,id);
  await p.click(`#${id} .back-link`);await p.waitForTimeout(120);
  const back=await p.$eval('#tab-atur',e=>!e.classList.contains('hidden'));
  console.log(`[${t}] terbuka & Lainnya menyala: ${ok} | kembali: ${back}`);
}
await p.evaluate(()=>goTab('anggaran'));await p.waitForTimeout(150);
console.log('[Anggaran memuat status & amplop]',await p.$eval('#statusBox',e=>/Lagi aman/.test(e.innerText)),await p.$eval('#amplopBox',e=>/amplop/i.test(e.innerText)));
gas.call({action:'addTransaction',requestId:'lewat-0001',payload:{tanggal:'2026-12-20',tipe:'Pengeluaran',kantong:'Operasional & Jajan',pos:'Jajan dan refreshing',deskripsi:'jajan besar',akunSumber:'Cash Istri',nominal:3000000,dicatatOleh:'Istri'}});
await p.evaluate(()=>loadAppData(selectedPeriode));await p.waitForTimeout(600);await p.evaluate(()=>goTab('dashboard'));await p.waitForTimeout(150);
console.log('[hero lewat]',(await p.$eval('#heroBox',e=>e.innerText.replace(/\s+/g,' '))).match(/BELANJA HARIAN LEWAT ANGGARAN Rp[\d.]+ Rem dulu sampai gajian[^.]*\. Paling lewat: [^.]*\+Rp[\d,]+(rb|jt)/)?.[0]);
await b.close();})();
