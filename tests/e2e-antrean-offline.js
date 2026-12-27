const {chromium}=require('playwright');const mk=require('./gasmock.js');
(async()=>{const gas=mk(require('path').join(__dirname,'..','apps-script','Code.gs'));const iso=new Date().toISOString().slice(0,10);
gas.call({action:'addTransaction',requestId:'seed-0001',payload:{tanggal:iso,tipe:'Pengeluaran',kantong:'Dapur & Rumah',pos:'Belanja Dapur',deskripsi:'Beras',akunSumber:'BCA',nominal:20000,dicatatOleh:'Istri'}});
let mode='normal';let hits=0;
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844}});
await ctx.route('https://script.google.com/**',async r=>{
  const body=r.request().postData(); const url=r.request().url();
  let req=body?JSON.parse(body):JSON.parse(decodeURIComponent(new URL(url).searchParams.get('data')||'{}'));
  if(mode==='offline'){ return r.abort('internetdisconnected'); }
  if(mode==='lose-after-save' && req.action==='addTransaction'){ gas.call(req); hits++; return r.abort('connectionreset'); } // server menyimpan, balasan hilang
  if(mode==='lose-before-save' && req.action==='addTransaction'){ return r.abort('connectionreset'); } // tidak pernah sampai ke server
  await new Promise(x=>setTimeout(x,300));
  const res=gas.call(req); hits++;
  await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(res)});
});
async function openApp(){const p=await ctx.newPage();await p.clock.setFixedTime(new Date());p.on('pageerror',e=>console.log('PAGEERR',e.message));
 await p.goto('file://'+require('path').join(__dirname,'..','index.html'));
 await p.fill('#pinInput','1234');await p.click('#loginForm button[type=submit]');
 await p.waitForSelector('#mainApp:not(.hidden)');await p.waitForTimeout(300);
 await p.evaluate(()=>[...document.querySelectorAll('[data-tab]')].find(e=>e.dataset.tab==='transaksi').click());return p;}
async function addTx(p,desc,n){await p.click('.nav-fab');await p.waitForTimeout(150);await p.selectOption('#txPos','Belanja Dapur');await p.selectOption('#txAkunSumber','BCA');
 await p.fill('#txNominal',String(n));await p.fill('#txDeskripsi',desc);await p.click('#txForm button[type=submit]');await p.waitForTimeout(150);}
const names=p=>p.$$eval('#txList .tx-row',els=>els.map(e=>e.querySelector('.tx-name').textContent+(e.classList.contains('pending')?'(pending)':'')).join(', '));
const stored=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('mencatat_uang_pending_v1')||'[]').length);

console.log('A) Server sudah menyimpan, tapi aplikasi ditutup sebelum balasan datang');
let p=await openApp(); mode='lose-after-save'; await addTx(p,'Telur',25000); await p.waitForTimeout(500);
console.log('   sebelum ditutup: antrean di HP =',await stored(p),'| sheet:',gas.rows());
await p.close(); mode='normal';
p=await openApp(); await p.waitForSelector('#syncBadge.hidden',{state:'attached',timeout:10000}); await p.waitForTimeout(200);
console.log('   dibuka lagi -> sheet:',gas.rows(),'| antrean:',await stored(p),'| toast:',await p.textContent('#toast'));
await p.close();

console.log('B) Aplikasi ditutup sebelum transaksi sampai ke server');
p=await openApp(); mode='lose-before-save'; await addTx(p,'Gula',15000); await p.waitForTimeout(300);
console.log('   sebelum ditutup: antrean di HP =',await stored(p),'| sheet:',gas.rows());
await p.close(); mode='normal';
p=await openApp(); await p.waitForSelector('#syncBadge.hidden',{state:'attached',timeout:10000}); await p.waitForTimeout(200);
console.log('   dibuka lagi -> sheet:',gas.rows(),'| antrean:',await stored(p));

console.log('C) Sinyal putus saat menyimpan, lalu kembali');
mode='offline'; await addTx(p,'Minyak',30000); await p.waitForTimeout(1500);
console.log('   saat offline: daftar:',await names(p),'| badge:',await p.textContent('#syncText'),'| antrean:',await stored(p));
await p.screenshot({path:process.argv[2]+'/g-offline.png'});
mode='normal'; await p.waitForSelector('#syncBadge.hidden',{state:'attached',timeout:20000}); await p.waitForTimeout(200);
console.log('   sinyal kembali -> daftar:',await names(p),'| sheet:',gas.rows(),'| antrean:',await stored(p));
await b.close();})();
