const fs = require('fs'), crypto = require('crypto'), vm = require('vm');
function Sheet(name){ this.name=name; this.cells={}; }
Sheet.prototype.key=(r,c)=>r+','+c;
Sheet.prototype.getLastRow=function(){ let m=0; for(const k in this.cells){const v=this.cells[k]; if(v.v!==''||v.f) m=Math.max(m,+k.split(',')[0]);} return m; };
Sheet.prototype.getMaxRows=()=>3000;
Sheet.prototype.getRange=function(r,c,nr=1,nc=1){
  if(typeof r==='string'){ r=3;c=9; }
  const sh=this;
  const get=(i,j)=>sh.cells[sh.key(r+i,c+j)]||{v:'',f:''};
  const grid=fn=>Array.from({length:nr},(_,i)=>Array.from({length:nc},(_,j)=>fn(i,j)));
  const rg={
    getValues:()=>grid((i,j)=>get(i,j).f?'':get(i,j).v),
    getDisplayValues:()=>grid((i,j)=>String(get(i,j).v)),
    getValue:()=>get(0,0).v, getDisplayValue:()=>String(get(0,0).v),
    getFormulas:()=>grid((i,j)=>get(i,j).f),
    setValues:(a)=>{a.forEach((row,i)=>row.forEach((v,j)=>sh.cells[sh.key(r+i,c+j)]={v,f:''}));return rg;},
    setValue:(v)=>{sh.cells[sh.key(r,c)]={v,f:''};return rg;},
    setFormula:(f)=>{sh.cells[sh.key(r,c)]={v:'',f};return rg;},
    setNumberFormat:()=>rg, setDataValidation:()=>rg, getDataValidation:()=>null,
    clearContent:()=>{for(let i=0;i<nr;i++)for(let j=0;j<nc;j++)delete sh.cells[sh.key(r+i,c+j)];return rg;},
    copyTo:(dst)=>{const snap=grid((i,j)=>Object.assign({},get(i,j)));snap.forEach((row,i)=>row.forEach((cell,j)=>dst._set(i,j,cell)));},
    _set:(i,j,cell)=>{sh.cells[sh.key(r+i,c+j)]=cell;},
    getRow:()=>r,
    // Seperti Ctrl+panah atas di Google Sheets.
    getNextDataCell:()=>{const full=x=>{const v=sh.cells[sh.key(x,c)];return !!v&&(v.v!==''||!!v.f);};
      let x=r; if(full(x)&&x>1&&full(x-1)){while(x>1&&full(x-1))x--;}else{x--;while(x>1&&!full(x))x--;if(x<1)x=1;} return sh.getRange(x,c);}
  };
  return rg;
};
const sheets={DASHBOARD_RINGKASAN:new Sheet('d'),SALDO_REKENING:new Sheet('r'),ANGGARAN_GAJIAN:new Sheet('a'),CATATAN_HARIAN:new Sheet('c')};
let props={APP_PIN:'1234'}; const cache={};
const ctx={
  SpreadsheetApp:{Direction:{UP:'UP'},getActiveSpreadsheet:()=>({getSheetByName:n=>sheets[n],getName:()=>'Test'}),flush:()=>{},
    newDataValidation:()=>({requireValueInList(){return this},setAllowInvalid(){return this},build(){return{}}})},
  PropertiesService:{getScriptProperties:()=>({getProperty:k=>props[k],getProperties:()=>Object.assign({},props)})},
  CacheService:{getScriptCache:()=>({get:k=>cache[k]||null,put:(k,v)=>{cache[k]=v},remove:k=>{delete cache[k]}})},
  LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>{}})},
  Utilities:{sleep:()=>{},DigestAlgorithm:{MD5:'md5'},Charset:{UTF_8:'utf8'},
    computeDigest:(a,s)=>[...crypto.createHash('md5').update(s,'utf8').digest()],
    base64EncodeWebSafe:(b)=>Buffer.from(b.map(x=>x&255)).toString('base64url')},
  ContentService:{}, ScriptApp:{}
};
vm.createContext(ctx); vm.runInContext(fs.readFileSync(process.argv[2],'utf8'),ctx);
const call=o=>ctx.handleApiRequest_(JSON.stringify(Object.assign({pin:'1234'},o)));
const tx=(desc,n)=>({tanggal:'2026-12-10',tipe:'Pengeluaran',kantong:'Dapur & Rumah',pos:'Belanja',deskripsi:desc,akunSumber:'BCA',nominal:n,dicatatOleh:'Istri'});
const descs=()=>{const c=sheets.CATATAN_HARIAN;const o=[];for(let r=6;r<=12;r++){const d=c.cells[r+',7'];if(d)o.push(r+':'+d.v+':'+c.cells[r+',10'].v);}return o.join(' ');};
let ok=true; const check=(name,cond)=>{console.log((cond?'PASS ':'FAIL ')+name);ok=ok&&cond;};

let r=call({action:'addTransaction',requestId:'req-aaaa-1111',payload:tx('Sayur',10000)});
check('add ok',r.ok);
r=call({action:'addTransaction',requestId:'req-aaaa-1111',payload:tx('Sayur',10000)});
check('retry same requestId tidak dobel', r.ok && r.duplicateIgnored && r.transactions.length===1);
call({action:'addTransaction',requestId:'req-bbbb-2222',payload:tx('Beras',50000)});
r=call({action:'addTransaction',requestId:'req-cccc-3333',payload:tx('Gas',25000)});
console.log('  sheet:',descs());
const gas=r.transactions.find(t=>t.deskripsi==='Gas'); const sayur=r.transactions.find(t=>t.deskripsi==='Sayur');
// HP lain menghapus Sayur (baris 6) -> Gas bergeser dari baris 8 ke 7
r=call({action:'deleteTransaction',requestId:'req-dddd-4444',rowNum:sayur.rowNum,fp:sayur.fp});
check('hapus ok', r.ok); console.log('  sheet:',descs());
// HP pertama masih punya data lama: edit Gas di rowNum 8
r=call({action:'updateTransaction',requestId:'req-eeee-5555',payload:Object.assign(tx('Gas LPG',30000),{rowNum:gas.rowNum,fp:gas.fp})});
console.log('  sheet:',descs());
check('edit dengan baris lama mengenai transaksi yang benar', r.ok && descs()==='6:Beras:50000 7:Gas LPG:30000');
// Hapus lagi Sayur dengan data lama -> harus ditolak (stale) + data terbaru
r=call({action:'deleteTransaction',requestId:'req-ffff-6666',rowNum:sayur.rowNum,fp:sayur.fp});
check('hapus transaksi yang sudah tidak ada ditolak', !r.ok && r.stale && r.data && r.data.ok && descs()==='6:Beras:50000 7:Gas LPG:30000');
r=call({action:'deleteTransaction',requestId:'req-gggg-7777',rowNum:6});
check('tanpa fp (halaman lama) ditolak', !r.ok && /versi lama/.test(r.message));
r=ctx.handleApiRequest_(JSON.stringify({pin:'9999',action:'getAppData'}));
check('PIN salah ditolak', !r.ok && r.unauthorized);
props={}; r=call({action:'getAppData'});
check('PIN belum diatur -> pesan jelas', !r.ok && /APP_PIN/.test(r.message));
process.exit(ok?0:1);
