const {chromium}=require('playwright');const mock=require('./mock2.js');
(async()=>{const S=process.argv[2];const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,timezoneId:'Asia/Jakarta',acceptDownloads:true});const p=await ctx.newPage();
await p.clock.setFixedTime(new Date('2026-12-15T09:00:00+07:00'));
p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.route('https://script.google.com/**',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(mock)}));
await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.evaluate(()=>sessionStorage.setItem('mencatat_uang_pin','1'));await p.reload();await p.waitForTimeout(1500);
console.log('banner:',(await p.textContent('#recapBanner')).replace(/\s+/g,' ').trim(),'| gajian (15 Des):',JSON.stringify((await p.textContent('#paydayBox')).trim()));
await p.screenshot({path:S+'/n-home.png'});
await p.click('.recap-promo');await p.waitForTimeout(400);
const n=await p.$$eval('.slide',e=>e.length);console.log('jumlah slide:',n);
for(let i=0;i<n;i++){await p.evaluate(i=>{const el=document.getElementById('recapSlides');el.scrollTo({left:i*el.clientWidth});},i);await p.waitForTimeout(250);await p.screenshot({path:S+`/n-slide${i+1}.png`});}
console.log('teks slide:',await p.$$eval('.slide',e=>e.map(x=>x.innerText.replace(/\s+/g,' ').slice(0,110))));
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#btnRecapShare')]);
await dl.saveAs(S+'/n-share.png');console.log('gambar dibagikan:',dl.suggestedFilename());
await b.close();})();
