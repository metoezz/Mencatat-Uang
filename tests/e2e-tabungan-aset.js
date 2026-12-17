// Tabungan & aset: harta keluarga, investasi, emas per merek, valas dengan kurs, target ikut aset, kekayaan bersih.
const {chromium}=require('playwright');const path=require('path');
(async()=>{const OUT=process.argv[2]||'/tmp';const gas=require('./realmock.js')();
gas.call({action:'saveTarget',requestId:'tg-000001',payload:{nama:'Umroh Sekeluarga',nominal:80000000,rekening:'Rekening Sinking Fund',tenggat:'2028-02'}});
const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
await p.clock.setFixedTime(new Date('2026-12-17T08:00:00+07:00'));p.on('pageerror',e=>console.log('PAGEERR',e.message));p.on('dialog',d=>d.accept());
await p.route('https://script.google.com/**',async r=>{const res=gas.call(JSON.parse(r.request().postData()));await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(res)});});
await p.goto('file://'+path.join(__dirname,'..','index.html'));await p.evaluate(()=>sessionStorage.setItem('mencatat_uang_pin','1234'));await p.reload();
await p.waitForSelector('#mainApp:not(.hidden)');await p.waitForTimeout(400);
await p.evaluate(()=>goTab('rekening'));await p.waitForTimeout(200);
const txt=sel=>p.$eval(sel,e=>e.innerText.replace(/\s+/g,' ').trim());
console.log('[awal]',await txt('#tbHero'));
// emas Antam 10 gr
await p.evaluate(()=>openAset('emas'));await p.waitForTimeout(150);
await p.fill('#asNama','Antam 10 gr');await p.selectOption('#asRincian','Antam');await p.fill('#asJumlah','10');await p.fill('#asModal','13500000');await p.fill('#asTanggal','2025-03-01');
await p.selectOption('#asTujuan','Umroh Sekeluarga');await p.click('#asetForm button[type=submit]');await p.waitForTimeout(400);
// perhiasan 18K 8 gr
await p.evaluate(()=>openAset('emas'));await p.fill('#asNama','Gelang');await p.selectOption('#asRincian','Perhiasan');await p.fill('#asKadar','18');await p.fill('#asJumlah','8');await p.fill('#asModal','7200000');await p.click('#asetForm button[type=submit]');await p.waitForTimeout(400);
// investasi deposito
await p.evaluate(()=>openAset('investasi'));await p.fill('#asNama','Deposito BSI');await p.selectOption('#asRincian','Deposito');await p.fill('#asModal','100000000');await p.fill('#asNilai','101500000');await p.click('#asetForm button[type=submit]');await p.waitForTimeout(400);
// valas SAR 2500
await p.evaluate(()=>openAset('valas'));await p.selectOption('#asRincian','SAR');await p.fill('#asJumlah','2500');await p.fill('#asModal','10500000');await p.selectOption('#asTujuan','Umroh Sekeluarga');await p.click('#asetForm button[type=submit]');await p.waitForTimeout(400);
console.log('[sebelum harga] emas:',await txt('#tbEmas'));
console.log('[sebelum harga] valas:',(await txt('#tbValas')).slice(0,120));
// harga
await p.evaluate(()=>openHarga());await p.waitForTimeout(150);
await p.fill('[data-hk="emas:Antam"]','2238000');await p.fill('[data-hk="emas:Perhiasan"]','2100000');await p.fill('[data-hk="kurs:SAR"]','4300');
await p.click('#hargaForm button[type=submit]');await p.waitForTimeout(400);
console.log('[emas]',await txt('#tbEmas'));
console.log('[valas]',(await txt('#tbValas')).slice(0,200));
console.log('[investasi]',(await txt('#tbInvest')).slice(0,160));
console.log('[hero]',await txt('#tbHero'));
console.log('[di mana]',await txt('#tbWhere'));
console.log('[target]',(await txt('#targetList')).slice(0,140));
console.log('[kekayaan]',(await txt('#tbNet')).slice(0,90));
await p.screenshot({path:OUT+'/tabungan.png',fullPage:true});
// ubah nilai deposito lalu hapus gelang
const dep=await p.evaluate(()=>appState.aset.find(a=>a.nama==='Deposito BSI').id);
await p.evaluate(id=>openAset('investasi',id),dep);await p.fill('#asNilai','102000000');await p.click('#asetForm button[type=submit]');await p.waitForTimeout(400);
const gel=await p.evaluate(()=>appState.aset.find(a=>a.nama==='Gelang').id);
await p.evaluate(id=>openAset('emas',id),gel);await p.click('#btnAsetDelete');await p.waitForTimeout(400);
console.log('[setelah ubah & hapus]',(await txt('#tbInvest')).slice(0,60),'| aset:',await p.evaluate(()=>appState.aset.map(a=>a.nama).join(', ')));
console.log('sheet ASET:',Object.keys(gas.sheets.ASET.cells).filter(k=>k.endsWith(',3')).map(k=>gas.sheets.ASET.cells[k].v).join(' | '));
await b.close();})();
