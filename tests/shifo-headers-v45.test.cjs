const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync,existsSync}=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'../shifotop/Shifotop');
const read=f=>readFileSync(path.join(root,f),'utf8');
const index=read('index.html');
const home=read('free-home.html');
const feature=read('assets/shifotop-features.js');
const css=read('assets/shifo-all-section-headers-v45.css');

test('Seven catalogues have their own title, description and local icon',()=>{
  for(const key of ['doctors','clinics','pharmacies','labs','insurance','medical_store','abroad_treatment']){
    const match=new RegExp("\\b"+key+":\\s*\\{\\s*icon:'\\.\\/assets\\/([^']+)'",'m').exec(index);
    assert(match,'Missing category header for '+key);
    assert(existsSync(path.join(root,'assets',match[1])),'Missing icon for '+key);
  }
  assert.match(index,/function shifoUpdateCatalogHeader\(\)/);
  assert.match(index,/const \[heading,subtitle\]=entry\[locale\]/);
  assert.match(index,/shifoUpdateCatalogHeader\(\);/);
  for(const id of ['shifoCatalogClose','shifoCatalogIcon','shifoCatalogHead','searchInput','regionFilter','districtFilter']){
    assert(index.includes('id="'+id+'"'),'Missing '+id);
  }
});

test('Old best-doctors promotional hero is removed in three languages',()=>{
  for(const phrase of [
    "O'zbekistondagi eng yaxshi shifokor va xizmatlarni toping",
    'Найдите лучших врачей и клиники в Узбекистане',
    'Find the best doctors and clinics in Uzbekistan'
  ])assert(!index.includes(phrase),'Old slogan remains: '+phrase);
  assert.doesNotMatch(index,/id="heroBadge"/);
  assert.doesNotMatch(index,/<div class="relative overflow-hidden premium-hero-bg/);
  assert.match(index,/body\.shifo-category main \.sf-catalog-head/);
  assert.match(index,/#currentSectionTitle\{display:none!important\}/);
});

test('Uniform blue headings cover feature, SOS, News, Steps and ShifoBody',()=>{
  for(const id of ['#sfFeatureShell','#sfSosDialog','#sfNewsDialog','#sfStepsV41','#sfBodyDialog']){
    assert(css.includes(id),id);
  }
  assert.match(css,/linear-gradient\(/);
  assert.match(css,/sf-title-wrap h2/);
  assert(index.includes('shifo-all-section-headers-v45.css?v=45'));
  assert(home.includes('shifo-all-section-headers-v45.css?v=45'));
});

test('Actual inline Lab UZ globe switch and action have been removed',()=>{
  assert.doesNotMatch(index,/lang\(\)\.toUpperCase\(\)\s*\+\s*' · 🌐'/);
  assert.doesNotMatch(index,/case 'lang':\{const ls=/);
  assert.doesNotMatch(feature,/lang\(\)\.toUpperCase\(\)\s*\+\s*' · 🌐'/);
  assert.doesNotMatch(feature,/case 'lang':\{const ls=/);
  assert.match(index,/id="shifoMiniLang"/); // Asosiy-only switch stays available.
});

test('Every inline script in index parses after edits',()=>{
  const scripts=Array.from(index.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi),m=>m[1]);
  assert(scripts.length>3);
  for(const js of scripts)new vm.Script(js);
});
