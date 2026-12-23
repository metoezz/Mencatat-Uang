// Tahap 3: kontras teks abu-abu, ukuran huruf minimal, dan pilihan Teks besar (diingat setelah muat ulang).
const {chromium}=require('playwright');const path=require('path');
(async()=>{const gas=require('./realmock.js')();
const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
await p.clock.setFixedTime(new Date('2026-12-22T09:00:00+07:00'));p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.route('https://script.google.com/**',async r=>{const res=gas.call(JSON.parse(r.request().postData()));await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(res)});});
await p.goto('file://'+path.join(__dirname,'..','index.html'));await p.evaluate(()=>sessionStorage.setItem('mencatat_uang_pin','1234'));await p.reload();
await p.waitForSelector('#mainApp:not(.hidden)');await p.waitForTimeout(400);
const audit=()=>p.evaluate(()=>{
  const lum=c=>{const m=c.match(/\d+(\.\d+)?/g).slice(0,3).map(x=>x/255).map(v=>v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4));return 0.2126*m[0]+0.7152*m[1]+0.0722*m[2];};
  const bgOf=e=>{for(let n=e;n;n=n.parentElement){const c=getComputedStyle(n).backgroundColor;if(c&&!/rgba\(0, 0, 0, 0\)|transparent/.test(c)&&!/rgba\(.*, 0\.[0-8]\d*\)/.test(c))return c;}return 'rgb(250,244,230)';};
  let minFont=99,minEl='',worst=99,worstEl='';
  document.querySelectorAll('#mainApp main section:not(.hidden) *').forEach(e=>{
    if(!e.childNodes.length||![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return;
    const r=e.getBoundingClientRect();if(!r.width||!r.height)return;
    const cs=getComputedStyle(e);const fs=parseFloat(cs.fontSize);if(fs<minFont){minFont=fs;minEl=e.className+':'+e.textContent.trim().slice(0,20);}
    if(cs.color===getComputedStyle(document.body).color)return;
    if(/hero|promo|cek-card|status-face/.test(e.closest('[class]').className+e.closest('.hero,.promo,.cek-card')?.className))return;
    const a=lum(cs.color),c=lum(bgOf(e));const ratio=(Math.max(a,c)+0.05)/(Math.min(a,c)+0.05);
    if(cs.color.match(/\d+/g).slice(0,3).join()===getComputedStyle(document.documentElement).getPropertyValue('--text-muted')&&0){}
    if(ratio<worst&&getComputedStyle(e).color.indexOf('rgb(94, 87, 71)')===0){worst=ratio;worstEl=e.className;}
  });
  return {minFont,minEl,muted:getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim(),worstMuted:Math.round(worst*100)/100};
});
for(const t of ['dashboard','anggaran','atur']){await p.evaluate(t=>goTab(t),t);await p.waitForTimeout(150);const a=await audit();console.log(`[${t}] huruf terkecil ${a.minFont}px (${a.minEl}) | warna abu ${a.muted} | kontras abu terendah ${a.worstMuted}`);}
await p.click('.set-row:has-text("Teks besar")');await p.waitForTimeout(200);
console.log('[teks besar] aktif:',await p.evaluate(()=>document.body.classList.contains('teks-besar')),'| saklar:',await p.$eval('.set-row:has-text("Teks besar") .switch',e=>e.classList.contains('on')&&e.getBoundingClientRect().width<60));
await p.evaluate(()=>goTab('dashboard'));await p.waitForTimeout(150);
console.log('[angka hero tidak terpotong]',await p.$$eval('.hero-minis strong',e=>e.every(x=>x.scrollWidth<=x.clientWidth+1)),(await p.$$eval('.hero-minis strong',e=>e.map(x=>x.textContent))).join(' | '));
await p.reload();await p.waitForSelector('#mainApp:not(.hidden)');
console.log('[setelah muat ulang] tetap besar:',await p.evaluate(()=>document.body.classList.contains('teks-besar')));
await p.evaluate(()=>{document.getElementById('btnTeksBesar').click();});await p.waitForTimeout(100);
console.log('[dimatikan]',await p.evaluate(()=>!document.body.classList.contains('teks-besar')&&localStorage.getItem('mencatat_uang_teks_besar')==='0'));
await b.close();})();
