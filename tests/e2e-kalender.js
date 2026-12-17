const {chromium}=require('playwright');const mock=require('./mock2.js');
(async()=>{const S=process.argv[2];const b=await chromium.launch();
for (const scheme of ['light','dark']){
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,timezoneId:'Asia/Jakarta',colorScheme:scheme});const p=await ctx.newPage();
await p.clock.setFixedTime(new Date('2026-12-15T09:00:00+07:00'));p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.route('https://script.google.com/**',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(mock)}));
await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.evaluate(()=>sessionStorage.setItem('mencatat_uang_pin','1'));await p.reload();await p.waitForTimeout(1500);
await p.evaluate(()=>goTab('transaksi'));await p.waitForTimeout(200);const card=await p.$('#dailyChartBox');await card.scrollIntoViewIfNeeded();await p.evaluate(()=>window.scrollBy(0,-90));await p.waitForTimeout(200);
if(scheme==='light'){
 console.log('stats:',(await p.textContent('.cal-stats')).replace(/\s+/g,' '),'| sel:',await p.$$eval('.cal-cell[data-day]',e=>e.length),'| kosong awal:',await p.$$eval('.cal-cell.empty',e=>e.length));
 console.log('contoh sel:',await p.$$eval('.cal-cell[data-day]',e=>e.slice(0,8).map(x=>x.dataset.day.slice(5)+':'+x.className.replace('cal-cell ','')+':'+x.querySelector('.v').textContent)));
 console.log('lebar halaman =',await p.evaluate(()=>document.documentElement.scrollWidth));
}
await p.screenshot({path:`${S}/c-cal-${scheme}.png`});
if(scheme==='light'){
 await p.click('.cal-cell[data-day="2026-12-01"]');await p.waitForTimeout(300);
 console.log('modal:',await p.textContent('#dayModalTitle'),'|',(await p.textContent('#dayModalTotal')).trim(),'|',await p.$$eval('#dayModalList .tx-name',e=>e.map(x=>x.textContent)));
 await p.screenshot({path:`${S}/c-day.png`});
 await p.click('#dayModalList .tx-row');await p.waitForTimeout(300);console.log('ketuk transaksi -> form edit:',await p.textContent('#txModalTitle'),'|',await p.inputValue('#txDeskripsi'));
 await p.click('#txModal .btn-secondary');await p.click('.cal-cell[data-day="2026-12-10"]');await p.waitForTimeout(200);await p.click('#btnDayAdd');await p.waitForTimeout(200);
 console.log('catat di tanggal ini -> tanggal form:',await p.inputValue('#txTanggal'));
}
await ctx.close();}
await b.close();})();
