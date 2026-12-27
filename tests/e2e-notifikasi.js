// Pengaturan notifikasi di aplikasi: aktifkan (izin → kunci → daftar ke server), kirim tes, matikan.
const {chromium}=require('playwright');const mk=require('./gasmock.js');const path=require('path');
(async()=>{const gas=mk(path.join(__dirname,'..','apps-script','Code.gs'));
const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});await p.clock.setFixedTime(new Date());
p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.addInitScript(()=>{
  window.__pushBase='https://cf.test';
  let sub=null;
  const fakeSub=()=>({endpoint:'https://fcm.googleapis.com/fcm/send/hp-istri',toJSON(){return {endpoint:this.endpoint,keys:{p256dh:'B'+'A'.repeat(86),auth:'Q'.repeat(22)}};},unsubscribe:async()=>{sub=null;return true;}});
  window.PushManager=function(){};window.Notification={permission:'default',requestPermission:async()=>{window.Notification.permission='granted';return 'granted';}};
  Object.defineProperty(navigator,'serviceWorker',{value:{register:async()=>({}),ready:Promise.resolve({pushManager:{getSubscription:async()=>sub,subscribe:async(o)=>{window.__appKey=o.applicationServerKey.length;sub=fakeSub();return sub;}}})}});
});
const cf=[];
await p.route('https://cf.test/**',async r=>{cf.push(r.request().url().replace('https://cf.test',''));const body=r.request().url().endsWith('/key')?{ok:true,publicKey:'B'+'C'.repeat(86)}:{ok:true,status:201};await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(body)});});
await p.route('https://script.google.com/**',async r=>{const res=gas.call(JSON.parse(r.request().postData()));await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(res)});});
await p.goto('file://'+path.join(__dirname,'..','index.html'));await p.evaluate(()=>sessionStorage.setItem('mencatat_uang_pin','1234'));await p.reload();
await p.waitForSelector('#mainApp:not(.hidden)');await p.waitForTimeout(300);
await p.evaluate(()=>goTab('atur'));await p.waitForTimeout(150);
console.log('menu Atur ada notifikasi:',(await p.textContent('#aturList')).includes('Notifikasi pengingat'));
await p.click('#aturList .set-row:has-text("Notifikasi pengingat")');await p.waitForTimeout(300);
const st=()=>p.$eval('#notifStatus',e=>e.innerText.replace(/\s+/g,' ').trim());
console.log('[awal]',await st());
await p.click('#btnNotifOn');await p.waitForTimeout(800);
console.log('[aktif]',await st(),'| kunci 65 byte:',await p.evaluate(()=>window.__appKey===65));
const subs=JSON.parse(gas.ctx.props.PUSH_SUBS||'[]');console.log('terdaftar di server:',subs.length,subs[0]&&subs[0].endpoint.split('/').pop());
await p.click('#btnNotifTest');await p.waitForTimeout(500);console.log('[tes]',await st(),'| panggilan:',cf.join(', '));
await p.click('#btnNotifOff');await p.waitForTimeout(600);
console.log('[mati]',await st(),'| sisa di server:',JSON.parse(gas.ctx.props.PUSH_SUBS).length);
// server notifikasi menjawab halaman bukan JSON (seperti 404 GitHub Pages): pesan jelas, bukan galat Safari
await p.unroute('https://cf.test/**');await p.route('https://cf.test/**',r=>r.fulfill({status:404,contentType:'text/html',body:'<html>404</html>'}));
await p.click('#btnNotifOn');await p.waitForTimeout(600);console.log('[server bukan JSON]',await st());
await b.close();})();
