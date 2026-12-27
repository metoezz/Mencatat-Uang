// Tambah saldo dana darurat: setor (dengan / tanpa anggaran), uang baru (→ pemasukan tambahan 100% darurat),
// dan sesuaikan saldo (saldo awal rekening, tanpa transaksi).
const {chromium}=require('playwright');const path=require('path');
(async()=>{const OUT=process.argv[2]||'/tmp';const gas=require('./realmock.js')();
const R=gas.sheets.SALDO_REKENING;for(let r=6;r<=17;r++)[7,8,9].forEach(c=>{R.cells[r+','+c]={v:'',f:'=SALDO'};});
R.cells['6,6']={v:2000000,f:''};
gas.call({action:'saveTarget',requestId:'tg-00000001',payload:{nama:'Dana Darurat',nominal:24000000,rekening:'Rekening Tabungan Utama / Darurat'}});
const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
await p.clock.setFixedTime(new Date('2026-12-22T09:00:00+07:00'));p.on('pageerror',e=>console.log('PAGEERR',e.message));p.on('dialog',d=>d.accept());
await p.route('https://script.google.com/**',async r=>{const res=gas.call(JSON.parse(r.request().postData()));await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(res)});});
await p.goto('file://'+path.join(__dirname,'..','index.html'));await p.evaluate(()=>sessionStorage.setItem('mencatat_uang_pin','1234'));await p.reload();
await p.waitForSelector('#mainApp:not(.hidden)');await p.waitForTimeout(400);
const txt=sel=>p.$eval(sel,e=>e.innerText.replace(/\s+/g,' ').trim());
const sync=async()=>{await p.waitForSelector('#syncBadge.hidden',{state:'attached',timeout:15000});await p.waitForTimeout(600);await p.evaluate(()=>loadAppData(selectedPeriode));await p.waitForTimeout(500);};
const st=()=>p.evaluate(()=>({saldo:daruratAccount().saldoAkhir,real:(appState.dashboard.posSummary.find(x=>x.pos==='Tabungan Dana Darurat')||{}).realisasi,sisaAng:appState.dashboard.kpi.sisaAlokasiGaji}));
await p.evaluate(()=>goTab('rekening'));await p.waitForTimeout(200);
const s0=await st();
await p.click('#tbDarurat button:has-text("Tambah saldo")');await p.waitForSelector('#tambahSaldoModal.open');
console.log('[buka]',await txt('#ddAkun'),'| dari:',await p.inputValue('#ddDari'),'| pakai anggaran:',await p.isChecked('#ddPakaiAnggaran'),'|',await txt('#ddAnggaranNote'));
await p.fill('#ddNominal','500000');console.log('[pratinjau]',await txt('#ddPreview'));
await p.screenshot({path:OUT+'/tambah-saldo.png'});
await p.click('#btnDdSimpan');await sync();
const s1=await st();
console.log('[setor dengan anggaran] saldo +',s1.saldo-s0.saldo,'| realisasi pos +',(s1.real||0)-(s0.real||0));
await p.click('#tbDarurat button:has-text("Tambah saldo")');await p.fill('#ddNominal','300000');await p.uncheck('#ddPakaiAnggaran');await p.click('#btnDdSimpan');await sync();
const s2=await st();
const C=gas.sheets.CATATAN_HARIAN.cells;const last=Object.keys(C).filter(k=>k.endsWith(',7')&&/dana darurat/i.test(C[k].v)).map(k=>+k.split(',')[0]).sort((a,b)=>a-b);
console.log('[sheet]',last.map(r=>[C[r+',6'].v,C[r+',8'].v+' → '+C[r+',9'].v,C[r+',10'].v].join(' · ')).join(' | '));
console.log('[setor di luar anggaran] saldo +',s2.saldo-s1.saldo,'| realisasi pos tetap:',s2.real===s1.real,'| sisa anggaran tetap:',s2.sisaAng===s1.sisaAng);
// uang baru
await p.click('#tbDarurat button:has-text("Tambah saldo")');await p.click('[data-ddc="baru"]');await p.click('#btnDdSimpan');await p.waitForSelector('#tambahanModal.open');
await p.fill('#tbNominal','700000');console.log('[uang baru] form tambahan:',await p.inputValue('#tbAkunDarurat'),await p.inputValue('#tbRp_darurat'),'|',await txt('#tbSisa'));
await p.evaluate(()=>closeModal('tambahanModal'));
// sesuaikan
await p.click('#tbDarurat button:has-text("Tambah saldo")');await p.click('[data-ddc="koreksi"]');await p.fill('#ddSaldo','5000000');
console.log('[sesuaikan] pratinjau:',await txt('#ddPreview'));
await p.click('#btnDdSimpan');await p.waitForSelector('#tambahSaldoModal:not(.open)',{state:'attached'});await p.waitForTimeout(500);
console.log('[sesuaikan] saldo:',await p.evaluate(()=>daruratAccount().saldoAkhir),'| saldo awal sheet:',R.cells['6,6'].v,'| sisa anggaran tetap:',(await st()).sisaAng===s2.sisaAng);
await b.close();})();
