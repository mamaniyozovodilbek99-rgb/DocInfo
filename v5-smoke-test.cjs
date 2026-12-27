const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(__dirname+'/premium-preview.html','utf8');
const code=html.match(/<script>([\s\S]+?)<\/script>/)[1];
class Element{
 constructor(tag='div'){this.tagName=tag;this.children=[];this.style={setProperty(){}};this.attrs={};this.textContent='';this.innerHTML='';this.open=false;this.classList={toggle:(c)=>this.attrs[c]=!this.attrs[c]};}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.children=[...children]}
 setAttribute(k,v){this.attrs[k]=v}
 get firstChild(){return this.children[0]}
 showModal(){this.open=true}
 close(){this.open=false;this.onclose?.()}
}
const ids=new Map();const get=s=>{if(!ids.has(s))ids.set(s,new Element());return ids.get(s)};
const document={querySelector:get,createElement:t=>new Element(t),documentElement:{lang:'uz'},body:new Element('body')};
let navigation;
const context={document,window:{scrollTo(){}},location:{href:'https://example.test/premium-preview.html',assign:u=>navigation=u},URL,setTimeout:()=>1,clearTimeout(){}};
vm.createContext(context);vm.runInContext(code,context);
assert.equal(get('#rail').children.length,15);
assert.equal(get('nav').children.length,5);
assert.equal(get('#record').innerHTML.includes('6 240'),false);
get('#lang').onclick();get('#content').children[2].onclick();
assert.equal(document.documentElement.lang,'en');
get('#theme').onclick();assert.equal(document.body.attrs.dark,true);
get('#q').value='heart';get('form').onsubmit({preventDefault(){}});
const options=get('#content').children;assert.equal(options.length,7);
options[1].onclick();
assert.equal(new URL(navigation).searchParams.get('tab'),'doctors');
assert.equal(new URL(navigation).searchParams.get('q'),'heart');
assert.equal(new URL(navigation).searchParams.get('lang'),'en');
get('nav').children[2].onclick();
assert.equal(new URL(navigation).searchParams.get('open'),'sos');
get('#rail').children[3].onclick();
assert.ok(get('#content').children[0].textContent.includes('not connected'));
assert.equal(get('dialog').open,true);
console.log('PASS: 15 services, bottom navigation, no fake patient step count, language, theme, search routing, SOS routing, unsupported service feedback.');
console.log('Mock DOM test only: does not validate browser layout, external Supabase, payment, or actual calls.');
