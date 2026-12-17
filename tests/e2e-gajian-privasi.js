const {chromium}=require('playwright');const mk=require('./gasmock.js');
(async()=>{const S=process.argv[2];const gas=mk(require('path').join(__dirname,'..','apps-script','Code.gs'));
const ang=gas.sheets.ANGGARAN_GAJIAN;ang.getRange(9,2,2,4).setValues([['Gaji Tgl 26','Pemasukan Rutin',0,0],['Tabungan Dana Darurat','Tabungan Awal',1000000,500000]]);
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,timezoneId:'Asia/Jakarta'});const p=await ctx.newPage();
await p.clock.setFixedTime(new Date('2026-12-26T09:00:00+07:00'));
p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.route('https://script.google.com/**',async r=>{const res=gas.call(JSON.parse(r.request().postData()));await new Promise(x=>setTimeout(x,300));await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(res)});});
await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.evaluate(()=>{sessionStorage.setItem('mencatat_uang_pin','1234');localStorage.setItem('mencatat_uang_last_oleh','Suami')});await p.reload();
await p.waitForSelector('#mainApp:not(.hidden)');await p.waitForTimeout(500);
console.log('kartu gajian:',(await p.textContent('#paydayBox')).replace(/\s+/g,' ').trim());
await p.click('.pay-promo');await p.waitForTimeout(300);
console.log('form: nominal awal =',await p.inputValue('#payNominal'),'| rekening =',await p.inputValue('#payAkun'),'| tabungan:',await p.$$eval('#payTabList .pay-item',e=>e.map(x=>x.textContent.replace(/\s+/g,' ').trim()+' '+x.querySelector('.money-input').value)),'| ke =',await p.inputValue('#payTabAkun'));
await p.fill('#payNominal','');await p.type('#payNominal','7500000');
await p.screenshot({path:S+'/m-payday.png'});
await p.click('#paydayForm button[type=submit]');await p.waitForTimeout(150);
console.log('langsung: badge =',await p.textContent('#syncText'));
await p.waitForSelector('#syncBadge.hidden',{state:'attached',timeout:15000});await p.waitForTimeout(200);
const c=gas.sheets.CATATAN_HARIAN.cells;const out=[];for(let r=6;r<=12;r++){if(c[r+',6'])out.push([c[r+',6'].v,c[r+',7'].v,c[r+',8'].v,(c[r+',9']||{}).v||'-',c[r+',10'].v,c[r+',11'].v].join(' / '));}
console.log('sheet:\n  '+out.join('\n  '));
console.log('kartu gajian setelah dicatat:',JSON.stringify((await p.textContent('#paydayBox')).trim()));
// mode privasi
await p.click('.hero-eye');await p.waitForTimeout(200);
console.log('privasi: hero =',await p.textContent('.hero-value'),'| kotak =',await p.textContent('.hm strong'));
await p.reload();await p.waitForSelector('#mainApp:not(.hidden)');await p.waitForTimeout(400);
console.log('setelah reload: hero =',await p.textContent('.hero-value'));
await p.screenshot({path:S+'/m-privacy.png',clip:{x:0,y:0,width:390,height:520}});
await p.click('.hero-eye');await p.waitForTimeout(200);console.log('dimatikan: hero =',await p.textContent('.hero-value'));
await b.close();})();
