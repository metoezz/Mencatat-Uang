const mk=require('./gasmock.js');const g=mk(require('path').join(__dirname,'..','apps-script','Code.gs'));const ctx=g.ctx;
let ok=true;const check=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);ok=ok&&c;};
g.call({action:'addTransaction',requestId:'bk-000001',payload:{tanggal:'2026-12-20',tipe:'Pengeluaran',kantong:'Dapur & Rumah',pos:'Belanja Dapur',deskripsi:'sayur, "segar"',akunSumber:'BCA',nominal:15000,dicatatOleh:'Istri'}});
let err='';try{ctx.cadangkanKeR2();}catch(e){err=e.message;}check('tanpa pengaturan: pesan jelas',/R2_ACCOUNT_ID/.test(err));
ctx.props.ZAKAT_JSON=JSON.stringify({hargaEmas:1500000});ctx.props.APP_PIN='1234';
Object.assign(ctx.props,{R2_ACCOUNT_ID:'acc123',R2_ACCESS_KEY_ID:'AK',R2_SECRET_ACCESS_KEY:'SK',R2_BUCKET:'mencatat-uang-cadangan'});
let sent=null;ctx.UrlFetchApp.fetch=(url,opt)=>{sent={url,opt};return {getResponseCode:()=>200,getContentText:()=>''};};
const key=ctx.cadangkanKeR2();
check('nama file cadangan',key==='cadangan/2026/cadangan-2026-12-21_0200.zip');
check('dikirim PUT ke R2 dengan tanda tangan',sent.url==='https://acc123.r2.cloudflarestorage.com/mencatat-uang-cadangan/'+key&&sent.opt.method==='put'&&/^AWS4-HMAC-SHA256 Credential=AK\//.test(sent.opt.headers.Authorization)&&sent.opt.contentType==='application/zip');
const files=JSON.parse(Buffer.from(sent.opt.payload.map(b=>(b+256)%256)).toString());
const names=files.map(f=>f[0]);console.log('   isi zip:',names.join(', '));
check('satu CSV per sheet + rumus.json',names.includes('CATATAN_HARIAN.csv')&&names.includes('SALDO_REKENING.csv')&&names.includes('rumus.json'));
{const pf=files.find(f=>f[0]==='pengaturan-aplikasi.json');const pj=pf?JSON.parse(pf[1]):{};
check('pengaturan aplikasi ikut dicadangkan, tanpa rahasia',!!pf&&pj.ZAKAT_JSON&&pj.ZAKAT_JSON.hargaEmas===1500000&&!/APP_PIN|R2_|1234|"SK"|"AK"/.test(pf[1]));}
const csv=files.find(f=>f[0]==='CATATAN_HARIAN.csv')[1];check('CSV aman untuk koma & tanda kutip','"sayur, ""segar"""'.length>0&&csv.indexOf('"sayur, ""segar"""')!==-1);
const rj=JSON.parse(files.find(f=>f[0]==='rumus.json')[1]);check('rumus ikut tersimpan beserta posisinya',rj.rumus.CATATAN_HARIAN&&rj.rumus.CATATAN_HARIAN[0][0]===6&&/^=IF\(B6/.test(rj.rumus.CATATAN_HARIAN[0][2]));
const info=JSON.parse(ctx.props.CADANGAN_TERAKHIR);check('info cadangan terakhir tersimpan',info.key===key&&info.ukuran>0);
check('ikut dikirim ke aplikasi',g.call({action:'getAppData'}).cadangan.key===key);
ctx.pasangCadanganMingguan();ctx.pasangCadanganMingguan();
const tr=ctx.triggers.filter(t=>t.spec.fn==='cadanganTerjadwal');check('pemicu mingguan Minggu 02.00, tidak dobel',tr.length===1&&tr[0].spec.weekday==='SUNDAY'&&tr[0].spec.hour===2);
ctx.UrlFetchApp.fetch=()=>({getResponseCode:()=>403,getContentText:()=>'<Error><Code>AccessDenied</Code></Error>'});
ctx.sentMail.length=0;err='';try{ctx.cadanganTerjadwal();}catch(e){err=e.message;}
check('gagal -> email peringatan ke pemilik',/403/.test(err)&&ctx.sentMail.length===1);
ctx.hentikanCadanganMingguan();check('pemicu bisa dihentikan',!ctx.triggers.some(t=>t.spec.fn==='cadanganTerjadwal'));
process.exit(ok?0:1);
