const {chromium}=require('playwright');const mock=require('./mock2.js');
(async()=>{const S=process.argv[2];const b=await chromium.launch();let sent=[];
for (const scheme of ['light','dark']){
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,colorScheme:scheme,timezoneId:'Asia/Jakarta'});const p=await ctx.newPage();
await p.clock.setFixedTime(new Date('2026-12-15T09:00:00+07:00'));
p.on('pageerror',e=>console.log('PAGEERR',e.message));p.on('dialog',d=>d.accept());
await p.route('https://script.google.com/**',async r=>{const req=JSON.parse(r.request().postData());sent.push(req);await new Promise(x=>setTimeout(x,400));await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(mock)});});
await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.evaluate(()=>sessionStorage.setItem('mencatat_uang_pin','1'));await p.reload();await p.waitForTimeout(1500);
if(scheme==='light'){
 console.log('insight:',(await p.textContent('#insightBox')).replace(/\s+/g,' ').trim());
 console.log('chips  :',await p.$$eval('.quick-chip .q-name',e=>e.map(x=>x.textContent)));
 console.log('cmp    :',(await p.textContent('#cmpSub')),'|',await p.$$eval('.cmp-row',e=>e.map(x=>x.textContent.replace(/\s+/g,' ').trim()).join(' || ')));
 await p.screenshot({path:S+'/k-top.png'});
 await p.evaluate(()=>document.getElementById('cmpHead').scrollIntoView());await p.evaluate(()=>window.scrollBy(0,-70));await p.waitForTimeout(200);await p.screenshot({path:S+'/k-cmp.png'});
 await p.evaluate(()=>window.scrollTo(0,0));
 // ketuk chip -> langsung tercatat
 sent=[];await p.click('.quick-chip');await p.waitForTimeout(100);
 const pend=await p.evaluate(()=>appState.transactions.filter(t=>t.pending).map(t=>t.deskripsi+' '+t.nominal+' '+t.tanggal));
 console.log('ketuk chip -> pending:',pend,'| modal terbuka:',await p.$eval('#txModal',e=>e.classList.contains('open')));
 await p.waitForTimeout(800);console.log('   terkirim:',sent.map(x=>x.action+' '+(x.payload&&x.payload.deskripsi)+' '+(x.payload&&x.payload.nominal)));
 // tahan chip -> form terbuka
 const chip=await p.$('.quick-chip');const bb=await chip.boundingBox();
 await p.mouse.move(bb.x+20,bb.y+15);await p.mouse.down();await p.waitForTimeout(800);await p.mouse.up();await p.waitForTimeout(300);
 console.log('tahan chip -> modal terbuka:',await p.$eval('#txModal',e=>e.classList.contains('open')),'| nominal:',await p.inputValue('#txNominal'),'| deskripsi:',await p.inputValue('#txDeskripsi'));
 // ubah nominal, centang favorit, simpan
 await p.fill('#txNominal','');await p.type('#txNominal','30000');await p.fill('#txDeskripsi','Bensin motor');await p.evaluate(()=>document.getElementById('txMore').open=true);await p.check('#txFav');
 await p.click('#txForm button[type=submit]');await p.waitForTimeout(900);
 console.log('setelah simpan favorit -> chips:',await p.$$eval('.quick-chip',e=>e.map(x=>x.querySelector('.q-name').textContent+(x.classList.contains('pinned')?'*':''))));
 await p.screenshot({path:S+'/k-chips.png',clip:{x:0,y:0,width:390,height:560}});
}else{ await p.screenshot({path:S+'/k-dark.png'}); }
await ctx.close();}
await b.close();})();
