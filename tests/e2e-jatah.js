const {chromium}=require('playwright');const mk=require('./gasmock.js');
(async()=>{const S=process.argv[2];const gas=mk(require('path').join(__dirname,'..','apps-script','Code.gs'));
[['Istri',700000,'2026-12-02'],['Suami',100000,'2026-12-05']].forEach(([o,n,d],i)=>gas.call({action:'addTransaction',requestId:'seed-j-'+i+'00',payload:{tanggal:d,tipe:'Pengeluaran',kantong:'Dapur & Rumah',pos:'Belanja Dapur',deskripsi:'Belanja '+o,akunSumber:'BCA',nominal:n,dicatatOleh:o}}));
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,timezoneId:'Asia/Jakarta'});const p=await ctx.newPage();
await p.clock.setFixedTime(new Date('2026-12-10T09:00:00+07:00'));p.on('pageerror',e=>console.log('PAGEERR',e.message));
let dialogs=[];let answer=false;p.on('dialog',d=>{dialogs.push(d.message());answer?d.accept():d.dismiss();});
await p.route('https://script.google.com/**',async r=>{const res=gas.call(JSON.parse(r.request().postData()));await new Promise(x=>setTimeout(x,200));await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(res)});});
await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.evaluate(()=>{sessionStorage.setItem('mencatat_uang_pin','1234');localStorage.setItem('mencatat_uang_last_oleh','Istri')});await p.reload();
await p.waitForSelector('#mainApp:not(.hidden)');await p.waitForTimeout(400);
const tab=t=>p.evaluate(t=>[...document.querySelectorAll('[data-tab]')].find(e=>e.dataset.tab===t).click(),t);
await tab('anggaran');await p.waitForTimeout(200);
await p.click('.b-row >> nth=0');await p.waitForTimeout(150);await p.click('#posModal >> text=Bagi jatah Suami/Istri');await p.waitForTimeout(200);
console.log('modal:',await p.textContent('#jatahTitle'));await p.click('#jtHalf');
console.log('50:50 ->',await p.inputValue('#jtSuami'),'/',await p.inputValue('#jtIstri'),'|',(await p.textContent('#jatahSum')).trim());
await p.screenshot({path:S+'/r-jatah-modal.png'});
await p.click('#jatahForm button[type=submit]');await p.waitForTimeout(800);
console.log('Anggaran, Belanja Dapur:',(await p.textContent('.jatah-box')).replace(/\s+/g,' ').trim(),'| sheet JATAH_POS:',JSON.stringify(gas.sheets.JATAH_POS.getRange(2,1,1,3).getValues()));
await p.evaluate(()=>closeModal('posModal'));await p.screenshot({path:S+'/r-anggaran.png'});
await tab('dashboard');await p.waitForTimeout(200);
console.log('Beranda (Istri):',(await p.textContent('#jatahBox')).replace(/\s+/g,' ').trim());
await p.evaluate(()=>document.getElementById('jatahBox').scrollIntoView());await p.evaluate(()=>window.scrollBy(0,-80));await p.screenshot({path:S+'/r-home.png'});
// Istri belanja 200rb (sisa 50rb)
await p.click('.nav-fab');await p.waitForTimeout(200);await p.selectOption('#txPos','Belanja Dapur');await p.selectOption('#txAkunSumber','BCA');await p.type('#txNominal','200000');await p.fill('#txDeskripsi','Belanja tambahan');
console.log('petunjuk form:',(await p.textContent('#txJatahHint')).trim());
await p.screenshot({path:S+'/r-form.png'});
answer=false;await p.click('#txForm button[type=submit]');await p.waitForTimeout(300);
console.log('dialog:',JSON.stringify(dialogs[0]));console.log('dibatalkan -> form masih terbuka:',await p.$eval('#txModal',e=>e.classList.contains('open')),'| baris sheet:',gas.rows());
answer=true;await p.click('#txForm button[type=submit]');await p.waitForSelector('#syncBadge.hidden',{state:'attached',timeout:10000});await p.waitForTimeout(300);
console.log('dikonfirmasi -> sheet:',gas.rows());
console.log('Beranda (Istri) setelahnya:',(await p.textContent('#jatahBox')).replace(/\s+/g,' ').trim().slice(0,160));
// ganti ke Suami di form: petunjuk berubah
await p.click('.nav-fab');await p.waitForTimeout(200);await p.selectOption('#txPos','Belanja Dapur');await p.click('[data-oleh="Suami"]');await p.type('#txNominal','100000');
console.log('petunjuk untuk Suami:',(await p.textContent('#txJatahHint')).trim());
// pos tanpa jatah: cek anggaran pos
await p.selectOption('#txPos','Jajan');await p.fill('#txNominal','');await p.type('#txNominal','400000');
console.log('petunjuk pos tanpa jatah:',(await p.textContent('#txJatahHint')).trim());
dialogs=[];answer=false;await p.selectOption('#txAkunSumber','BCA');await p.click('#txForm button[type=submit]');await p.waitForTimeout(300);console.log('dialog pos:',JSON.stringify((dialogs[0]||'').split('\n')[0]));
await p.click('#txModal .btn-secondary');
// edit transaksi Istri 700rb -> 720rb: jatah sendiri tidak dihitung dua kali
await tab('transaksi');await p.waitForTimeout(200);const row=await p.evaluate(()=>appState.transactions.find(t=>t.nominal===700000).rowNum);
await p.evaluate(r=>openTxModal(r),row);await p.waitForTimeout(200);console.log('petunjuk saat edit 700rb:',(await p.textContent('#txJatahHint')).trim());
await b.close();})();
