const assert = require('node:assert/strict');
const fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const root=path.join(__dirname,'../shifotop/Shifotop');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const scripts=Array.from(read('index.html').matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi),m=>m[1]);
for (const script of scripts) new vm.Script(script);
const main=scripts.find(x=>x.includes('const sampleData ='));
const nodes={};
const node=id=>nodes[id]??={value:'',innerHTML:'',classList:{remove(){}},addEventListener(){}};
const rows=[];
let user=null,offline=false,signIns=0;
class Input { constructor(form){this.fields=form.fields} get(k){return this.fields[k]} }
const client={
  auth:{async getUser(){return {data:{user}}}},
  from(table){
    assert.equal(table,'reviews');
    const filters={};
    let start,end,payload;
    return {
      select(){return this},eq(key,value){filters[key]=value;return this},order(){return this},
      range(a,b){start=a;end=b;return this},insert(value){payload=value;return this},
      async abortSignal(){
        if(offline)return {error:{message:'offline'}};
        if(payload){rows.push({...payload,created_at:'2026-12-31'});return {error:null}}
        const match=rows.filter(r=>r.category===filters.category&&r.item_id===filters.item_id);
        return {data:match.slice(start,end+1),count:match.length};
      }
    };
  }
};
const el=()=>({children:[],replaceChildren(){this.children=[]},append(...nodes){this.children.push(...nodes)}});
const context=vm.createContext({console,AbortSignal,FormData:Input,document:{createElement:el,readyState:'loading',getElementById:node,addEventListener(){}},URLSearchParams,window:{shifoAuthOpen(){signIns++},supabase:{createClient:()=>client},location:{hash:''}}});
const run=code=>vm.runInContext(code,context);
run(read('assets/shifo-directory.js'));
run(main);
const data=run('ShifoDirectory');
assert.equal(data.doctors.length,41);
assert.equal(data.clinics.length,12);
assert.equal(data.labs.length,20);
assert.equal(data.pharmacies.length,8);
const unique=new Set();
for (const type of ['doctors','clinics','labs','pharmacies']) {
  for(const record of data[type]){
    assert(!unique.has(record.id));
    unique.add(record.id);
    assert(run('regionsHierarchy')[record.region].includes(record.district));
    assert.match(record.phone,/^\+998\d{9}$/);
    assert.match(record.url,/^https:\/\//);
    if(type==='doctors')assert(data.clinics.some(x=>x.id===record.facilityId && x.phone===record.phone));
    for(const lang of ['uz','ru','en']){
      run('currentLang="'+lang+'"');
      const detail=data.card(record,type,true);
      assert.equal((detail.match(/type="radio"/g)||[]).length,5);
      assert(detail.includes('yandex.uz/maps/')&&detail.includes(record.phone));
      assert.doesNotMatch(detail,/Google Maps ↗|Yandex Maps ↗|google\.com\/maps|Rasmiy manba|Official source|Официальный источник/);
      assert.match(detail,/class="sd-address-link"/);
      assert((detail.match(/<img /g)||[]).length<=5);
      assert.doesNotMatch(detail,/unsplash|undefined|NaN/);
      const peers=data.related(record,type);
      assert(peers.length<=3 && peers.every(x=>x.id!==record.id));
      const html=data.card(record,type);
      assert(html.includes('tel:'+record.phone) && html.includes('yandex.uz/maps/') && html.includes(record.specialty[lang]));
      assert.doesNotMatch(html,/Rasmiy manba|Official source|Официальный источник|Google Maps/);
      assert.doesNotMatch(html,/unsplash|rating|bookBtn|undefined|NaN/);
    }
  }
}
run("currentLang='uz';renderGrid()");
const count=()=> (node('contentGrid').innerHTML.match(/data-sd-id=/g)||[]).length;
assert.equal(count(),41);
node('searchInput').value='AKFA kardiolog';
run('filterData()');
assert.equal(count(),6);
node('searchInput').value='';
node('shifoDoctorSpecialty').value='Kardiolog';
run('filterData()');
assert.equal(count(),4);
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
  const provider=data.doctors[0];
  assert.equal(data.related(provider,'doctors').length,3);
  assert(data.related(provider,'doctors').every(x=>x.specialty.en.toLowerCase().includes('cardiologist')));
  assert.equal((data.card(data.clinics[2],'clinics',true).match(/<img /g)||[]).length,5);
  const fields={author:'Alias',body:'<b>text</b>',rating:'4'};
  const form={fields,reset(){this.resetDone=true}};
  const parts={form};
  const root={isConnected:true,querySelector:key=>parts[key]??=el(),addEventListener(){}};
  node('detailModal').classList.contains=()=>false;
  const mount=(record=provider,type='doctors')=>data.mount({querySelector:()=>root},record,type);
  mount();
  const post=()=>form.onsubmit({preventDefault(){}});
  await post();
  assert.equal(rows.length,0);assert.equal(signIns,1);
  user={id:'test'};
  offline=true;
  await post();
  assert(!form.resetDone);assert.equal(rows.length,0);
  offline=false;
  fields.rating='6';await post();assert.equal(rows.length,0);
  fields.rating='4';await Promise.all([post(),post()]);
  assert.equal(rows.length,1);assert(form.resetDone);
  assert.equal(rows[0].item_id,provider.id);
  assert.equal(parts['.sd-posts'].children[0].children[1].textContent,fields.body);
  assert.match(parts['.sd-score'].textContent,/4[.]0/);
  user=null;
  mount(data.labs[0],'labs');await parts['.sd-reload'].onclick();
  assert.equal(parts['.sd-posts'].children.length,0);
  rows.push(...Array.from({length:200},()=>({...rows[0],rating:2})));
  mount();await parts['.sd-reload'].onclick();
  assert.match(parts['.sd-score'].textContent,/2[.]0.*201/);
  assert.equal(parts['.sd-posts'].children.length,10);
  parts['.sd-more'].onclick();assert.equal(parts['.sd-posts'].children.length,20);
  console.log('Review sign-in, error handling, validation, double submit, average, pagination and isolation passed with simulated Supabase; live RLS not verified.');
  console.log('Directory, localized cards, contacts, clinic links, query/region/specialty filters, deduplication and escaping passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
