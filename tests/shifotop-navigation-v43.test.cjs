const test=require('node:test'),assert=require('node:assert/strict');
const {readFileSync}=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const home=path.join(__dirname,'../shifotop/Shifotop');
const read=rel=>readFileSync(path.join(home,rel),'utf8');
const directory=read('assets/shifo-directory.js'),catalogue=read('index.html'),landing=read('free-home.html'),css=read('assets/shifo-directory.css'),features=read('assets/shifotop-features.js');

test('Provider pages show a tappable Yandex address, never redundant buttons or visible evidence links',()=>{
 assert.match(directory,/const yandex='https:\/\/yandex\.uz\/maps\/\?rtext=~'/);
 assert.match(directory,/class="sd-address-link"/);
 assert.doesNotMatch(directory,/Google Maps ↗|Yandex Maps ↗/);
 assert.doesNotMatch(directory,/\+word\('source'\)\+' ↗/);
});
test('No stock substitutions: five images maximum and a truthful empty state',()=>{
 assert.match(directory,/slice\(0,5\)/);
 assert.match(directory,/if\(!images\.length\)return '<div class="sd-photos-empty"/);
 assert.doesNotMatch(directory,/unsplash\.com\/photo-[a-z0-9-]+/i);
 assert.match(catalogue,/uploadedImagesBase64\.length!==5/);
 assert.match(catalogue,/shifoPhotoRights/);
 assert.match(catalogue,/const finalImages=\[\.\.\.uploadedImagesBase64\];/);
 assert.match(css,/\.sd-photos-empty/);
});
test('Original duplicate tools stay on home, every known section gets the same back design',()=>{
 assert.match(catalogue,/body>header\{display:none!important\}/);
 assert.doesNotMatch(catalogue,/id="shifoCategoryBack"/);
 assert.doesNotMatch(catalogue,/data-shifo-t="back">Orqaga/);
 assert.match(catalogue,/#shifoCategoryBack button,#detailModal #sfDetailBack/);
 assert.match(features,/class="sf-close" data-sf-act="close"/);
 for(const cls of ['sf-steps-close','sf-sos-close','sf-news-close']){
   assert(landing.includes(cls),cls);
 }
});
test('Brand logo, language, mode and bell are exclusive to Asosiy, never visible behind subviews',()=>{
 assert.match(catalogue,/body\.shifo-category \.shifo-home-top/);
 assert.match(catalogue,/body:has\(#detailModal:not\(\.hidden\)\) #shifoQuickMenu/);
 assert.match(catalogue,/body:has\(#shifoInfoPanel\.show\) #shifoQuickMenu/);
 assert.match(landing,/body:has\(dialog\[open\]\) main>\.top>header>\.row/);
 assert.match(landing,/body:has\(#sfFeatureShell\.sf-open\) main>\.top>header>\.row/);
});
test('V28 no longer creates an inner ShifoTop logo / UZ / moon / bell bar',()=>{
 assert.doesNotMatch(catalogue,/inner\.id='shifoInnerHeader'/);
 assert.doesNotMatch(catalogue,/function renderHeader\(\)/);
 assert.doesNotMatch(catalogue,/function toolsBlock\(\)/);
 assert.doesNotMatch(catalogue,/updateFeatureTools\(\)/);
 assert.doesNotMatch(catalogue,/innerHTML=toolsBlock\(\)/);
 assert.match(catalogue,/#shifoInnerHeader,#shifoV28FeatureTools,\.shifo-unified-tools\{display:none!important\}/);
 assert.match(catalogue,/id="shifoQuickMenu"/);
 assert.match(catalogue,/class="shifo-home-top"/);
 assert.match(landing,/class=row><div class=logo/);
});
test('Review copy does not imply unverified database publication',()=>{
 assert.match(directory,/moderatsiyaga bog‘liq/);
 assert.match(directory,/serverdagi ruxsatga bog‘liq/);
 assert.match(directory,/supabaseClient\.from\('reviews'\)/);
});
test('Every inline JS block in index parses',()=>{
 for(const [,script] of catalogue.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)){
   new vm.Script(script);
 }
});
