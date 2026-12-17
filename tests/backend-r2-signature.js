const fs=require('fs'),vm=require('vm'),crypto=require('crypto'),aws4=require('aws4');
const toSigned=buf=>[...buf].map(b=>b>127?b-256:b), toBuf=arr=>Buffer.from(arr.map(b=>(b+256)%256));
const pad=n=>String(n).padStart(2,'0');
const ctx={Utilities:{
  newBlob:(s)=>({getBytes:()=>toSigned(Buffer.from(String(s),'utf8'))}),
  DigestAlgorithm:{SHA_256:'sha256'},Charset:{UTF_8:'utf8'},
  computeDigest:(a,v)=>toSigned(crypto.createHash(a).update(typeof v==='string'?Buffer.from(v,'utf8'):toBuf(v)).digest()),
  computeHmacSha256Signature:(value,key)=>toSigned(crypto.createHmac('sha256',toBuf(key)).update(toBuf(value)).digest()),
  formatDate:(d,tz,pat)=>`${d.getUTCFullYear()}${pad(d.getUTCMonth()+1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(require('path').join(__dirname,'..','apps-script','Code.gs'),'utf8'),ctx);
let ok=true;
const cases=[
 {acc:'a1b2c3d4e5f6',key:'cadangan/2026/cadangan-2026-12-21_0200.zip',body:Buffer.from('PK\x03\x04 isi zip contoh'),date:new Date('2026-12-20T19:00:00Z')},
 {acc:'0123456789abcdef0123456789abcdef',key:'cadangan/2027/cadangan-2027-01-03_0200.zip',body:crypto.randomBytes(5000),date:new Date('2027-01-02T19:00:07Z')},
 {acc:'acc',key:'tes.txt',body:Buffer.from(''),date:new Date('2026-02-28T23:59:59Z')}];
for(const c of cases){
 const cfg={account:c.acc,accessKey:'AKIAEXAMPLE123',secret:'rahasia/abc+XYZ123',bucket:'mencatat-uang-cadangan'};
 const mine=ctx.r2SignedRequest_(cfg,'PUT',c.key,toSigned(c.body),'application/zip',c.date);
 const host=c.acc+'.r2.cloudflarestorage.com';
 const ref=aws4.sign({service:'s3',region:'auto',method:'PUT',host,path:'/mencatat-uang-cadangan/'+c.key,body:c.body,
   headers:{'Content-Type':'application/zip','X-Amz-Date':mine.headers['x-amz-date'],'X-Amz-Content-Sha256':crypto.createHash('sha256').update(c.body).digest('hex')},signQuery:false},
   {accessKeyId:cfg.accessKey,secretAccessKey:cfg.secret});
 // aws4 juga menandatangani content-length; hitung ulang referensi dengan header yang sama persis seperti kita:
 const sh=ref.headers; delete sh['Content-Length'];
 const ref2=aws4.sign({service:'s3',region:'auto',method:'PUT',host,path:'/mencatat-uang-cadangan/'+c.key,
   headers:{'Content-Type':'application/zip','X-Amz-Date':mine.headers['x-amz-date'],'X-Amz-Content-Sha256':crypto.createHash('sha256').update(c.body).digest('hex')}},
   {accessKeyId:cfg.accessKey,secretAccessKey:cfg.secret});
 const same=ref2.headers.Authorization===mine.headers.Authorization;
 console.log((same?'PASS':'FAIL')+' '+c.key+'\n   kita: '+mine.headers.Authorization.slice(-64)+'\n   aws4: '+ref2.headers.Authorization.slice(-64)+'\n   url : '+mine.url);
 ok=ok&&same;
}
process.exit(ok?0:1);
