// Tahap 2: formulir ringkas (Keluar/Masuk/Pindah, ubin pos tersering, dompet terakhir, Hari ini/Kemarin, Opsi lain)
// dan tab Anggaran tenang (satu baris per pos, detail saat diketuk, kelompok dilipat).
const {chromium}=require('playwright');const path=require('path');
(async()=>{const gas=require('./realmock.js')();
const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
await p.clock.setFixedTime(new Date('2026-12-22T09:00:00+07:00'));p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.route('https://script.google.com/**',async r=>{const res=gas.call(JSON.parse(r.request().postData()));await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(res)});});
await p.goto('file://'+path.join(__dirname,'..','index.html'));await p.evaluate(()=>sessionStorage.setItem('mencatat_uang_pin','1234'));await p.reload();
await p.waitForSelector('#mainApp:not(.hidden)');await p.waitForTimeout(400);
await p.evaluate(()=>openTxModal());await p.waitForTimeout(200);
const vis=s=>p.$eval(s,e=>e.checkVisibility());
console.log('[awal] jenis:',await p.$eval('#tipeSeg .active',e=>e.textContent),'| pos:',await p.inputValue('#txPos'),'| ubin:',await p.$$eval('.pos-tile',e=>e.length),'| tipe & kantong terlipat:',!(await vis('#txTipe'))&&!(await vis('#txKantong')));
console.log('[ubin tersering pertama]',await p.$eval('.pos-tile span',e=>e.textContent),'| dompet terakhir dipakai:',await p.inputValue('#txAkunSumber'));
await p.click('.pos-tile:has-text("Transportasi")');
console.log('[ketuk ubin] pos:',await p.inputValue('#txPos'),'| kantong otomatis:',await p.inputValue('#txKantong'),'| ubin menyala:',await p.$eval('.pos-tile.on span',e=>e.textContent));
await p.click('#tipeSeg [data-tipe="Pemasukan"]');
console.log('[Masuk] tipe:',await p.inputValue('#txTipe'),'| pos:',await p.inputValue('#txPos'),'| label dompet:',await p.textContent('#lblAkunSumber'));
await p.click('#tipeSeg [data-tipe="Transfer"]');
console.log('[Pindah] dompet tujuan tampil:',await vis('#txAkunTujuan'));
await p.click('#tipeSeg [data-tipe="Pengeluaran"]');
await p.click('#dateChips [data-tgl]:has-text("Kemarin")');
console.log('[Kemarin] tanggal:',await p.inputValue('#txTanggal'),'| chip menyala:',await p.$eval('#dateChips .on',e=>e.textContent));
console.log('[opsi lain]',(await p.textContent('#txMore summary')).replace(/\s+/g,' ').trim());
await p.click('.pos-tile:has-text("Jajan")');await p.fill('#txNominal','12000');await p.fill('#txDeskripsi','cimol');await p.click('#txForm button[type=submit]');
await p.waitForSelector('#syncBadge.hidden',{state:'attached',timeout:10000});await p.waitForTimeout(1200);
const C=gas.sheets.CATATAN_HARIAN.cells;const row=+Object.keys(C).find(k=>k.endsWith(',7')&&C[k].v==='cimol').split(',')[0];
console.log('[tersimpan] tanggal:',await p.evaluate(()=>appState.transactions.find(t=>t.deskripsi==='cimol').tanggal),'| pos:',C[row+',6'].v,'| nominal:',C[row+',10'].v);
// Anggaran
await p.evaluate(()=>goTab('anggaran'));await p.waitForTimeout(200);
console.log('[ringkasan]',(await p.textContent('#budgetSummary')).replace(/\s+/g,' ').trim());
console.log('[baris pos tanpa chip ajakan]',await p.$$eval('#budgetList .b-row .due-chip',e=>e.length));
await p.click('.b-row:has-text("Listrik")');await p.waitForTimeout(150);
console.log('[detail]',(await p.textContent('#pmBody')).replace(/\s+/g,' ').trim().slice(0,150));
await p.evaluate(()=>closeModal('posModal'));
const n0=await p.$$eval('.b-row',e=>e.length);await p.click('.g-toggle:has-text("Dapur & Rumah")');await p.waitForTimeout(100);
const n1=await p.$$eval('.b-row',e=>e.length);await p.click('.g-toggle:has-text("Dapur & Rumah")');await p.waitForTimeout(100);
console.log('[lipat] baris:',n0,'→',n1,'→',await p.$$eval('.b-row',e=>e.length));
await b.close();})();
