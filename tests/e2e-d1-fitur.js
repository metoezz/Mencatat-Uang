// Fitur D1: cari semua riwayat, tempat sampah (kembalikan → tersalin lagi ke sheet), riwayat perubahan, laporan tahunan.
const {chromium}=require('playwright');const path=require('path');
(async()=>{
const {D1}=await import('./d1shim.mjs');const API=await import('../worker/api.mjs');
const gas=require('./realmock.js')();
const R=gas.sheets.SALDO_REKENING;for(let r=6;r<=11;r++)[7,8,9].forEach(c=>{R.cells[r+','+c]={v:'',f:'=SALDO'};});
const tpl={tipe:'Pengeluaran',kantong:'Operasional & Jajan',pos:'Jajan dan refreshing',akunSumber:'Cash Istri',dicatatOleh:'Istri'};
[['2025-12-10','es teh',3000],['2025-11-05','es teh',4000],['2025-06-15','bakso',20000]].forEach(([t,d,n],i)=>gas.call({action:'addTransaction',requestId:'old-0000'+i,payload:Object.assign({tanggal:t,deskripsi:d,nominal:n},tpl)}));
const raw=o=>gas.ctx.handleApiRequest_(JSON.stringify(o));
const env={DB:new D1(),APP_PIN:'1234',GAS_URL:'https://gas.test/exec',PUSH_TOKEN:gas.ctx.pasangNotifikasi()};
globalThis.fetch=async(url,opt)=>{if(url===env.GAS_URL)return new Response(JSON.stringify(raw(JSON.parse(opt.body))));throw new Error('host '+url);};
const waits=[];const W=o=>API.handleApi(Object.assign({pin:'1234'},o),env,{waitUntil:x=>waits.push(x)});
await W({action:'imporDariSheet'});await W({action:'aktifkanCloudflare',apiUrl:'https://mencatat-uang.rahmatisnaini55.workers.dev/api'});
const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
await p.clock.setFixedTime(new Date('2026-12-22T09:00:00+07:00'));p.on('pageerror',e=>console.log('PAGEERR',e.message));p.on('dialog',d=>d.accept());
await p.addInitScript(()=>{localStorage.setItem('mencatat_uang_backend','https://cf.test/api');});
await p.route('https://cf.test/**',async r=>{const body=JSON.parse(r.request().postData());const out=await API.handleApi(body,env,{waitUntil:x=>waits.push(x)});await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(out)});});
await p.route('https://script.google.com/**',r=>r.abort());
await p.goto('file://'+path.join(__dirname,'..','index.html'));await p.evaluate(()=>sessionStorage.setItem('mencatat_uang_pin','1234'));await p.reload();
await p.waitForSelector('#mainApp:not(.hidden)');await p.waitForTimeout(500);
const txt=sel=>p.$eval(sel,e=>e.innerText.replace(/\s+/g,' ').trim());
await p.evaluate(()=>goTab('transaksi'));await p.waitForTimeout(200);
console.log('[alat D1 tampil]',await p.$eval('#d1Tools',e=>!e.classList.contains('hidden')));
// cari
await p.click('#d1Tools button:has-text("Cari")');await p.fill('#cariQ','es teh');await p.click('#cariForm button[type=submit]');await p.waitForSelector('.cari-sum');
console.log('[cari es teh]',await txt('.cari-sum'),'| periode:',await p.$$eval('.cari-bars > div',e=>e.length));
await p.screenshot({path:'/tmp/claude-0/s/566080761283/scratchpad/t1/cari.png'});
await p.click('#cariForm details summary');await p.selectOption('#cariOleh','Suami');await p.click('#cariForm button[type=submit]');await p.waitForTimeout(400);
console.log('[cari es teh oleh Suami]',await txt('#cariHasil'));
await p.evaluate(()=>closeModal('cariModal'));
// ubah lalu riwayat
const t=await p.evaluate(()=>appState.transactions.find(x=>x.deskripsi==='cimol, es jeruk'));
await p.evaluate(r=>openTxModal(r),t.rowNum);await p.waitForTimeout(200);
await p.fill('#txNominal','12000');await p.click('#txForm button[type=submit]');await p.waitForSelector('#syncBadge.hidden',{state:'attached',timeout:10000});await p.waitForTimeout(1500);
const t2=await p.evaluate(()=>appState.transactions.find(x=>x.deskripsi==='cimol, es jeruk'));
await p.evaluate(r=>openTxModal(r),t2.rowNum);await p.waitForTimeout(200);
console.log('[tombol riwayat]',await p.$eval('#btnRiwayatTx',e=>!e.classList.contains('hidden')));
await p.click('#btnRiwayatTx');await p.waitForSelector('.timeline');
console.log('[riwayat]',await txt('#riwayatList'));
await p.evaluate(()=>{closeModal('riwayatModal');closeModal('txModal');});
// hapus → tempat sampah → kembalikan
await p.evaluate(r=>confirmDeleteTx(r),t2.rowNum);await p.waitForSelector('#syncBadge.hidden',{state:'attached',timeout:10000});await p.waitForTimeout(1500);await Promise.all(waits);
const inSheet=()=>Object.values(gas.sheets.CATATAN_HARIAN.cells).some(c=>c.v==='cimol, es jeruk');
console.log('[dihapus] di daftar:',await p.evaluate(()=>appState.transactions.some(x=>x.deskripsi==='cimol, es jeruk')),'| di sheet:',inSheet());
await p.click('#d1Tools button:has-text("Terhapus")');await p.waitForSelector('#sampahList .list-card');
console.log('[tempat sampah]',await txt('#sampahList'));
await p.click('#sampahList .btn-primary');await p.waitForTimeout(1500);await Promise.all(waits);
console.log('[dikembalikan] di daftar:',await p.evaluate(()=>appState.transactions.some(x=>x.deskripsi==='cimol, es jeruk'&&x.nominal===12000)),'| kembali ke sheet:',inSheet(),'| tempat sampah:',await txt('#sampahList'));
await p.evaluate(()=>closeModal('sampahModal'));
// laporan tahunan
await p.evaluate(()=>goTab('laporan'));await p.waitForTimeout(800);
console.log('[tahunan]',(await txt('#lapTahunan')).slice(0,260));
await (await p.$('#lapTahunan')).screenshot({path:'/tmp/claude-0/s/566080761283/scratchpad/t1/tahunan.png'});
await p.click('#lapTahunan .chip:has-text("2025")');await p.waitForTimeout(300);
console.log('[tahunan 2025]',(await txt('#lapTahunan')).slice(0,120));
await b.close();})();
