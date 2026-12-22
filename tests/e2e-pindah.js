// Pindah ke Cloudflare dari aplikasi: salin data, cek angka, alihkan, catat lewat Cloudflare (tersalin ke sheet),
// HP lain ikut pindah otomatis, dan kembali ke Google Sheet.
const {chromium}=require('playwright');const path=require('path');
(async()=>{
const {D1}=await import('./d1shim.mjs');const API=await import('../worker/api.mjs');
const gas=require('./realmock.js')();
const R=gas.sheets.SALDO_REKENING;for(let r=6;r<=11;r++)[7,8,9].forEach(c=>{R.cells[r+','+c]={v:'',f:'=SALDO'};});
const raw=o=>gas.ctx.handleApiRequest_(JSON.stringify(o));
const env={DB:new D1(),APP_PIN:'1234',GAS_URL:'https://gas.test/exec',PUSH_TOKEN:gas.ctx.pasangNotifikasi()};
globalThis.fetch=async(url,opt)=>{if(url===env.GAS_URL)return new Response(JSON.stringify(raw(JSON.parse(opt.body))));throw new Error('host '+url);};
const waits=[];const hits={cf:0,gas:0};
const b=await chromium.launch();
async function phone(){
  const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();
  await p.clock.setFixedTime(new Date('2026-12-22T09:00:00+07:00'));p.on('pageerror',e=>console.log('PAGEERR',e.message));p.on('dialog',d=>d.accept());
  await p.addInitScript(()=>{window.__workerApi='https://cf.test/api';});
  const cfHandler=async r=>{hits.cf++;const body=JSON.parse(r.request().postData()||new URL(r.request().url()).searchParams.get('data'));
    const out=await API.handleApi(body,env,{waitUntil:x=>waits.push(x)});await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(out)});};
  await p.route('https://cf.test/**',cfHandler);await p.route('https://mencatat-uang.rahmatisnaini55.workers.dev/api**',cfHandler);
  await p.route('https://script.google.com/**',async r=>{hits.gas++;const res=gas.call(JSON.parse(r.request().postData()));await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(res)});});
  await p.goto('file://'+path.join(__dirname,'..','index.html'));await p.evaluate(()=>sessionStorage.setItem('mencatat_uang_pin','1234'));await p.reload();
  await p.waitForSelector('#mainApp:not(.hidden)');await p.waitForTimeout(300);return p;
}
const p=await phone();
await p.evaluate(()=>goTab('atur'));await p.click('#aturList .set-row:has-text("Pindah ke Cloudflare")');await p.waitForTimeout(400);
const st=()=>p.$eval('#pindahStatus',e=>e.innerText.replace(/\s+/g,' ').trim());
console.log('[status awal]',await st());
await p.click('#btnPindahSalin');await p.waitForSelector('.pindah-sum',{timeout:20000});
console.log('[cek]',(await p.$eval('#pindahCek',e=>e.innerText)).replace(/\s+/g,' ').slice(0,260));
console.log('   baris cek:',await p.$$eval('.pindah-row',e=>e.length),'| semua cocok:',await p.$$eval('.pindah-row span',e=>e.every(x=>x.textContent==='✅')),'| tombol alihkan aktif:',await p.$eval('#btnPindahAlih',e=>!e.disabled));
await p.click('#btnPindahAlih');await p.waitForTimeout(800);
console.log('[dialihkan] backend:',await p.evaluate(()=>localStorage.getItem('mencatat_uang_backend')),'| data dari:',await p.evaluate(()=>serverState.backend));
// catat lewat Cloudflare
const g0=hits.gas;
await p.click('.nav-fab');await p.waitForTimeout(200);
await p.selectOption('#txPos','Jajan dan refreshing');await p.selectOption('#txAkunSumber','Cash Istri');await p.fill('#txNominal','12000');await p.fill('#txDeskripsi','es kelapa');
await p.click('#txForm button[type=submit]');await p.waitForSelector('#syncBadge.hidden',{state:'attached',timeout:10000});await p.waitForTimeout(600);
await Promise.all(waits);
const inSheet=Object.values(gas.sheets.CATATAN_HARIAN.cells).some(c=>c.v==='es kelapa');
console.log('[catat] HP tidak menghubungi Apps Script:',hits.gas===g0,'| tersalin ke sheet:',inSheet,'| tercatat di D1:',await p.evaluate(()=>appState.transactions.some(t=>t.deskripsi==='es kelapa'&&!t.pending)));
// HP pasangan (belum pindah) ikut pindah otomatis
const p2=await phone();
console.log('[HP pasangan] backend:',await p2.evaluate(()=>localStorage.getItem('mencatat_uang_backend')),'| melihat es kelapa:',await p2.evaluate(()=>appState.transactions.some(t=>t.deskripsi==='es kelapa')),'| data dari:',await p2.evaluate(()=>serverState.backend));
// kembali ke Google Sheet
await p.evaluate(()=>openPindah());await p.waitForTimeout(400);
console.log('[status cloudflare]',await st());
await p.click('#btnPindahBalik');await p.waitForTimeout(800);
console.log('[kembali] backend:',await p.evaluate(()=>localStorage.getItem('mencatat_uang_backend')),'| data dari sheet memuat es kelapa:',await p.evaluate(()=>!serverState.backend&&appState.transactions.some(t=>t.deskripsi==='es kelapa')));
await p2.evaluate(()=>loadAppData());await p2.waitForTimeout(600);
console.log('[HP pasangan setelah kembali] backend:',await p2.evaluate(()=>localStorage.getItem('mencatat_uang_backend')),'| data dari sheet:',await p2.evaluate(()=>!serverState.backend));
await b.close();})();
