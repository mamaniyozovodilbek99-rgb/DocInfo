const assert = require('node:assert/strict');
const fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const root=path.join(__dirname,'../shifotop/Shifotop');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const scripts=Array.from(read('index.html').matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi),m=>m[1]);
for (const script of scripts) new vm.Script(script);
const main=scripts.find(x=>x.includes('const sampleData ='));
const nodes={};
const node=id=>nodes[id]??={value:'',innerHTML:'',classList:{remove(){}},addEventListener(){}};
const context=vm.createContext({console,document:{readyState:'loading',getElementById:node,addEventListener(){}},URLSearchParams,window:{location:{hash:''}}});
const run=code=>vm.runInContext(code,context);
run(read('assets/shifo-directory.js'));
run(main);
const data=run('ShifoDirectory');
assert.equal(data.doctors.length,30);
assert.equal(data.clinics.length,12);
assert.equal(data.labs.length,20);
const unique=new Set();
for (const type of ['doctors','clinics','labs']) {
  for(const record of data[type]){
    assert(!unique.has(record.id));
    unique.add(record.id);
    assert(run('regionsHierarchy')[record.region].includes(record.district));
    assert.match(record.phone,/^\+998\d{9}$/);
    assert.match(record.url,/^https:\/\//);
    if(type==='doctors')assert(data.clinics.some(x=>x.id===record.facilityId && x.phone===record.phone));
    for(const lang of ['uz','ru','en']){
      run('currentLang="'+lang+'"');
      const html=data.card(record,type);
      assert(html.includes('tel:'+record.phone) && html.includes(record.url) && html.includes(record.specialty[lang]));
      assert.doesNotMatch(html,/unsplash|rating|bookBtn|undefined|NaN/);
    }
  }
}
run("currentLang='uz';renderGrid()");
const count=()=> (node('contentGrid').innerHTML.match(/data-sd-id=/g)||[]).length;
assert.equal(count(),30);
node('searchInput').value='AKFA kardiolog';
run('filterData()');
assert.equal(count(),3);
node('searchInput').value='';
node('shifoDoctorSpecialty').value='Kardiolog';
run('filterData()');
assert.equal(count(),1);
node('districtFilter').value='Mirobod';
run('filterData()');
assert.equal(count(),0);
node('districtFilter').value='';
node('regionFilter').value='Samarqand';
run("currentTab='clinics';renderGrid()");
assert.equal(count(),1);
assert.equal((data.labList("Samarqand").match(/data-sd-id=/g)||[]).length,2);
assert(data.labList("bog'ishamol").includes('lab-bogishamol'));
assert(!data.labPanel('"><img src=x>').includes('<img'));
const items=[];
data.addApproved(items,{id:'123',name:'<b>test</b>',phone:'71 222 22 22',url:'javascript:alert(1)'});
data.addApproved(items,{id:'124',name:'<b>test</b>',phone:'+998712222222'});
assert.equal(items.length,1);
assert.doesNotMatch(data.card(items[0],'clinics'),/<b>|javascript:/);
assert.match(data.card(data.clinics[0],'clinics',true),/data-sd-doctor/);
(async()=>{
  await run("openDetailModal('doctors','doc-tic-kamila-shadieva')");
  assert(node('detailContentContainer').innerHTML.includes('Tashkent International Clinic'));
  console.log('Directory, localized cards, contacts, clinic links, query/region/specialty filters, deduplication and escaping passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
