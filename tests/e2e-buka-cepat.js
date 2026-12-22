// Buka cepat: data terakhir (terenkripsi PIN) tampil seketika walau server lambat; PIN salah tidak membuka salinan;
// PIN yang ditolak server menghapus salinan.
const {chromium}=require('playwright');const path=require('path');
(async()=>{const gas=require('./realmock.js')();
const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
await p.clock.setFixedTime(new Date('2026-12-22T09:00:00+07:00'));p.on('pageerror',e=>console.log('PAGEERR',e.message));
let delay=0,pin='1234';
await p.route('https://script.google.com/**',async r=>{const body=JSON.parse(r.request().postData());if(delay)await new Promise(x=>setTimeout(x,delay));
  const res=body.pin!==undefined&&body.pin!==pin?{ok:false,unauthorized:true,message:'PIN salah.'}:gas.call(body);
  await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(res)});});
await p.goto('file://'+path.join(__dirname,'..','index.html'));
const login=async v=>{await p.fill('#pinInput',v);await p.click('#loginForm button[type=submit]');};
const visible=()=>p.$eval('#mainApp',e=>!e.classList.contains('hidden'));
await p.waitForSelector('#pinInput');await login('1234');await p.waitForSelector('#mainApp:not(.hidden)');await p.waitForTimeout(1500);
const enc=await p.evaluate(()=>localStorage.getItem('mencatat_uang_data_v1'));
console.log('[salinan terenkripsi]',!!enc,'| tidak terbaca polos:',!/Belanja|Rekening|Gaji/.test(enc||''));
// kunci lalu buka lagi dengan server lambat 4 detik
await p.evaluate(()=>document.getElementById('btnLogout').click());await p.waitForSelector('#authScreen:not(.hidden)');
delay=4000;const t0=Date.now();await login('1234');await p.waitForSelector('#mainApp:not(.hidden)');const ms=Date.now()-t0;
console.log('[buka dengan server lambat] tampil dalam',ms<1500?'< 1,5 dtk':ms+' ms','| pil memperbarui:',await p.$eval('#refreshPill',e=>e.classList.contains('show')));
await p.waitForFunction(()=>!document.getElementById('refreshPill').classList.contains('show'),null,{timeout:10000});
console.log('[setelah diperbarui] data server:',await p.evaluate(()=>!serverState.fromCache&&appState.transactions.length>0));
// PIN salah: salinan tidak bisa dibuka
await p.evaluate(()=>document.getElementById('btnLogout').click());await p.waitForSelector('#authScreen:not(.hidden)');
delay=300;await login('9999');await p.waitForTimeout(1200);
console.log('[PIN salah] aplikasi terbuka:',await visible());
// PIN diganti di server: salinan lama dibuka sesaat lalu ditolak & dihapus
pin='5678';await login('1234');await p.waitForTimeout(2000);
console.log('[PIN diganti] kembali ke layar PIN:',!(await visible()),'| salinan dihapus:',await p.evaluate(()=>!localStorage.getItem('mencatat_uang_data_v1')));
await b.close();})();
