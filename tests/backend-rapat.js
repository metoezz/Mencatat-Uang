// Hasil rapat bulanan berdua: per periode, dibersihkan, maksimal 12 periode.
const mk=require('./gasmock.js');const g=mk(require('path').join(__dirname,'..','apps-script','Code.gs'));
let ok=true;const check=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);ok=ok&&c;};
check('awalnya kosong',JSON.stringify(g.call({action:'getAppData'}).rapat)==='{}');
let r=g.call({action:'saveRapat',requestId:'rapat-0001',payload:{periode:'Des 2026',data:{mood:{Suami:'lega',Istri:'senang-sekali'},tebak:{Suami:'500000',Istri:350000},apresiasi:{Suami:'Makasih sudah teliti',Istri:'x'.repeat(500)},rencana:['Jajan maks 300rb','','Nabung 1jt','a','b','c','d'],evaluasi:[true,'ya',false]}}});
const d=r.rapat&&r.rapat['Des 2026'];
check('tersimpan dan terkirim',r.ok&&!!d);
check('mood tak dikenal dikosongkan',d.mood.Suami==='lega'&&d.mood.Istri==='');
check('tebakan jadi angka',d.tebak.Suami===500000&&d.tebak.Istri===350000);
check('teks dibatasi 300 huruf',d.apresiasi.Istri.length===300);
check('rencana: kosong dibuang, maksimal 5',d.rencana.length===5&&d.rencana[0]==='Jajan maks 300rb');
check('evaluasi hanya true/false',JSON.stringify(d.evaluasi)==='[true,false,false]');
check('periode salah ditolak',!g.call({action:'saveRapat',requestId:'rapat-0002',payload:{periode:'Desember',data:{}}}).ok);
const M=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
for(let i=0;i<14;i++){g.call({action:'saveRapat',requestId:'rapat-1'+String(i).padStart(3,'0'),payload:{periode:M[i%12]+' '+(2025+Math.floor(i/12)),data:{rencana:['r'+i]}}});}
const keys=Object.keys(g.call({action:'getAppData'}).rapat);
check('hanya 12 periode terbaru yang disimpan',keys.length===12&&keys.includes('Des 2026')&&!keys.includes('Jan 2025')&&!keys.includes('Feb 2025'));
check('disimpan di Script Properties',!!g.ctx.props.RAPAT_JSON);
process.exit(ok?0:1);
