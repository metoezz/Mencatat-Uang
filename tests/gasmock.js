// Menjalankan Code.gs asli di atas spreadsheet tiruan (untuk uji).
const fs=require('fs'),vm=require('vm');
module.exports=function(codePath){
function Sheet(){this.cells={};}
Sheet.prototype.key=(r,c)=>r+','+c;
Sheet.prototype.getLastRow=function(){let m=0;for(const k in this.cells){const v=this.cells[k];if(v.v!==''||v.f)m=Math.max(m,+k.split(',')[0]);}return m;};
Sheet.prototype.getMaxRows=()=>3000;
Sheet.prototype.setFrozenRows=function(){};
Sheet.prototype.getLastColumn=function(){let m=0;for(const k in this.cells){const v=this.cells[k];if(v.v!==''||v.f)m=Math.max(m,+k.split(',')[1]);}return m;};
Sheet.prototype.getDataRange=function(){return this.getRange(1,1,Math.max(1,this.getLastRow()),Math.max(1,this.getLastColumn()));};
Sheet.prototype.appendRow=function(vals){const r=this.getLastRow()+1;vals.forEach((v,j)=>this.cells[r+','+(j+1)]={v,f:''});};
Sheet.prototype.deleteRow=function(row){const n={};for(const k in this.cells){const [r,c]=k.split(',').map(Number);if(r<row)n[k]=this.cells[k];else if(r>row)n[(r-1)+','+c]=this.cells[k];}this.cells=n;};
Sheet.prototype.getRange=function(r,c,nr=1,nc=1){if(typeof r==='string'){r=3;c=9;}const sh=this;
 const get=(i,j)=>sh.cells[sh.key(r+i,c+j)]||{v:'',f:''};const grid=fn=>Array.from({length:nr},(_,i)=>Array.from({length:nc},(_,j)=>fn(i,j)));
 const rg={getValues:()=>grid((i,j)=>{const x=get(i,j);return x.f?(sh===sheets.SALDO_REKENING?evalSaldo(r+i,c+j):evalF(r+i,c+j)):x.v;}),getDisplayValues:()=>grid((i,j)=>String(get(i,j).v)),
 getValue:()=>get(0,0).v,getDisplayValue:()=>String(get(0,0).v),getFormulas:()=>grid((i,j)=>get(i,j).f),
 setValues:a=>{a.forEach((row,i)=>row.forEach((v,j)=>sh.cells[sh.key(r+i,c+j)]={v,f:''}));return rg;},
 setValue:v=>{sh.cells[sh.key(r,c)]={v,f:''};return rg;},setFormula:f=>{sh.cells[sh.key(r,c)]={v:'',f};return rg;},
 setNumberFormat:()=>rg,setFontWeight:()=>rg,setDataValidation:()=>rg,getDataValidation:()=>null,
 clearContent:()=>{for(let i=0;i<nr;i++)for(let j=0;j<nc;j++)delete sh.cells[sh.key(r+i,c+j)];return rg;},
 copyTo:dst=>{const snap=grid((i,j)=>Object.assign({},get(i,j)));snap.forEach((row,i)=>row.forEach((cell,j)=>dst._set(i,j,cell)));},
 _set:(i,j,cell)=>{sh.cells[sh.key(r+i,c+j)]=cell;},getRow:()=>r,
 // Seperti Ctrl+panah atas di Google Sheets (dipakai untuk mencari baris terakhir).
 getNextDataCell:dir=>{if(dir!=='UP')throw new Error('arah belum didukung');sh._jumps=(sh._jumps||0)+1;const full=x=>{const v=(sh.cells[sh.key(x,c)]||{});return (v.v!==''&&v.v!==undefined&&v.v!==null)||!!v.f;};
  let x=r;if(full(x)&&x>1&&full(x-1)){while(x>1&&full(x-1))x--;}else{x--;while(x>1&&!full(x))x--;if(x<1)x=1;}return sh.getRange(x,c);}};return rg;};
// Rumus SALDO_REKENING (G masuk, H keluar, I akhir) bila sel diberi rumus (f), seperti Google Sheets.
function evalSaldo(row,col){const R=sheets.SALDO_REKENING.cells;const nama=(R[row+',3']||{}).v;if(!nama)return 0;
 const rows=sheets.CATATAN_HARIAN.getRange(6,1,2995,12).getValues();let m=0,k=0;
 rows.forEach(x=>{const d=x[3],j=Number(x[9])||0;if(x[7]===nama&&d==='Pemasukan')m+=j;if(x[8]===nama&&d==='Transfer')m+=j;if(x[7]===nama&&(d==='Pengeluaran'||d==='Transfer'))k+=j;});
 return col===7?m:col===8?k:(Number((R[row+',6']||{}).v)||0)+m-k;}
function evalF(row,col){const C=sheets.CATATAN_HARIAN.cells;const pos=(C[row+',6']||{}).v||'';
 const map={};const A=sheets.ANGGARAN_GAJIAN.cells;for(let r=7;r<=27;r++){const pp=(A[r+',2']||{}).v;if(pp)map[pp]=(A[r+',3']||{}).v;}
 if(col===3){const b=(C[row+',2']||{}).v;if(!(b instanceof Date))return '';let m=b.getMonth(),y=b.getFullYear();if(b.getDate()>=26){m++;if(m>11){m=0;y++;}}return ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'][m]+' '+y;}
 if(!pos)return '';if(col===4)return /^Gaji Tgl/.test(pos)?'Pemasukan':(/^Tabungan (Dana Darurat|Tujuan \/ Investasi)$/.test(pos)?'Transfer':(map[pos]!==undefined?'Pengeluaran':''));
 if(col===5)return /^Gaji Tgl/.test(pos)?'Pemasukan Rutin':(map[pos]||'');return '';}
const sheets={DASHBOARD_RINGKASAN:new Sheet(),SALDO_REKENING:new Sheet(),ANGGARAN_GAJIAN:new Sheet(),CATATAN_HARIAN:new Sheet()};
const crypto=require('crypto');const cache={};
const ctx={SpreadsheetApp:{Direction:{UP:'UP',DOWN:'DOWN'},getActiveSpreadsheet:()=>({getSheets:()=>Object.keys(sheets).map(n=>Object.assign(sheets[n],{getName:()=>n})),getId:()=>'SHEET_ID',getSheetByName:n=>sheets[n]||null,insertSheet:n=>(sheets[n]=new Sheet()),getName:()=>'Uji'}),flush:()=>{},newDataValidation:()=>({requireValueInList(){return this},setAllowInvalid(){return this},build(){return{}}})},
 props:{APP_PIN:'1234'},
 PropertiesService:{getScriptProperties:()=>({getProperty:k=>(k in ctx.props)?ctx.props[k]:null,setProperty:(k,v)=>{ctx.props[k]=String(v)},deleteProperty:k=>{delete ctx.props[k]},getProperties:()=>Object.assign({},ctx.props)})},
 fetchLog:[],UrlFetchApp:{fetch:(url)=>{ctx.fetchLog.push(url);const tok=decodeURIComponent((url.split('id_token=')[1]||''));const info=ctx.tokens[tok];return {getResponseCode:()=>info?200:400,getContentText:()=>JSON.stringify(info||{error:'invalid'})};}},tokens:{},Logger:{log:()=>{}},
 CacheService:{getScriptCache:()=>({get:k=>cache[k]||null,put:(k,v)=>{cache[k]=v},remove:k=>{delete cache[k]},removeAll:ks=>ks.forEach(k=>{delete cache[k]})})},
 LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>{}})},
 Utilities:{sleep:()=>{},base64Encode:b=>Buffer.from((typeof b==='string'?Buffer.from(b):b.map(x=>(x+256)%256))).toString('base64'),
  zip:(blobs,name)=>({name,blobs,getBytes:()=>[...Buffer.from(JSON.stringify(blobs.map(b=>[b.name,b.text])))].map(x=>x>127?x-256:x)}),
  formatDate:(d,tz,pat)=>pat.indexOf("'T'")!==-1?d.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z':'2026-12-21_0200',
  computeHmacSha256Signature:(v,k)=>[...require('crypto').createHmac('sha256',Buffer.from(k.map(b=>(b+256)%256))).update(Buffer.from(v.map(b=>(b+256)%256))).digest()].map(b=>b>127?b-256:b),getUuid:()=>require('crypto').randomUUID(),DigestAlgorithm:{SHA_256:'sha256',MD5:'md5'},Charset:{UTF_8:'utf8'},
  computeDigest:(a,str)=>[...require('crypto').createHash(a).update(typeof str==='string'?Buffer.from(str,'utf8'):Buffer.from(str.map(b=>(b+256)%256))).digest()].map(b=>b>127?b-256:b),
  newBlob:(text,type,name)=>({name,type,text:String(text),getBytes:()=>[...Buffer.from(String(text),'utf8')].map(b=>b>127?b-256:b)})},
 ScriptAppWeek:1,ContentService:{},sentMail:[],triggers:[],
 MailApp:{sendEmail:(o,subj,body)=>ctx.sentMail.push(typeof o==='string'?{to:o,subject:subj,body}:o)},Session:{getEffectiveUser:()=>({getEmail:()=>'pemilik@contoh.id'})},
 ScriptApp:{WeekDay:{SUNDAY:'SUNDAY'},getProjectTriggers:()=>ctx.triggers,deleteTrigger:t=>{ctx.triggers=ctx.triggers.filter(x=>x!==t)},
  newTrigger:fn=>{const spec={fn};const b={timeBased(){return b},onWeekDay(d){spec.weekday=d;return b},onMonthDay(d){spec.day=d;return b},atHour(h){spec.hour=h;return b},inTimezone(z){spec.tz=z;return b},create(){const t={getHandlerFunction:()=>fn,spec};ctx.triggers.push(t);return t}};return b}}};
ctx.Date = Date; // jam yang sama dengan proses uji (lihat jam-uji.cjs)
vm.createContext(ctx);vm.runInContext(fs.readFileSync(codePath,'utf8'),ctx);
// data awal
const rek=sheets.SALDO_REKENING;rek.getRange(6,2,2,5).setValues([[1,'BCA','Operasional','Suami',1000000],[2,'GoPay','E-Wallet','Istri',200000]]);
const ang=sheets.ANGGARAN_GAJIAN;ang.getRange(7,2,2,4).setValues([['Belanja Dapur','Dapur & Rumah',1000000,500000],['Jajan','Operasional & Jajan',300000,0]]);
const call=o=>ctx.handleApiRequest_(JSON.stringify(Object.assign({pin:'1234'},o)));
return {ctx,call,sheets,rows:()=>{const c=sheets.CATATAN_HARIAN;const o=[];for(let r=6;r<=20;r++){const d=c.cells[r+',7'];if(d&&d.v)o.push(d.v+':'+c.cells[r+',10'].v);}return o.join(' | ');}};
};
