const mk=require('./gasmock.js');const g=mk(require('path').join(__dirname,'..','apps-script','Code.gs'));
const iso=new Date().toISOString().slice(0,10);
g.call({action:'addTransaction',requestId:'m-0001',payload:{tanggal:iso,tipe:'Pengeluaran',kantong:'Dapur & Rumah',pos:'Belanja Dapur',deskripsi:'Belanja bulanan',akunSumber:'BCA',nominal:1800000,dicatatOleh:'Istri'}});
g.call({action:'addTransaction',requestId:'m-0002',payload:{tanggal:iso,tipe:'Pengeluaran',kantong:'Operasional & Jajan',pos:'Jajan',deskripsi:'Kopi',akunSumber:'GoPay',nominal:45000,dicatatOleh:'Suami'}});
g.ctx.pasangRingkasanEmail(); g.ctx.pasangRingkasanEmail(); // dua kali: pemicu tidak boleh dobel
console.log('pemicu:',g.ctx.triggers.length,JSON.stringify(g.ctx.triggers[0].spec));
const m=g.ctx.sentMail[0];console.log('email ke:',m.to,'| subjek:',m.subject,'| jumlah email:',g.ctx.sentMail.length);
require('fs').writeFileSync(process.argv[2]+'/email.html','<html><body style="background:#f4f6f5;padding:20px">'+m.htmlBody+'</body></html>');
g.ctx.hentikanRingkasanEmail();console.log('setelah dihentikan, pemicu:',g.ctx.triggers.length);
