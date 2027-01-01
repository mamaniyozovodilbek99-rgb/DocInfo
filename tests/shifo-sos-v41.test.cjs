const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const root=require('path').resolve(__dirname,'..','shifotop','Shifotop','assets')+require('path').sep;
const source=fs.readFileSync(root+'shifo-sos-v41.js','utf8'),css=fs.readFileSync(root+'shifo-sos-v41.css','utf8');
new vm.Script(source);
assert(!/\b(?:localStorage|sessionStorage|fetch|geolocation|console)\s*[.(]/.test(source),'Module must not add address storage, network endpoints, tracking or logs');
assert(!/\b(?:pushState|replaceState)\s*\(/.test(source));
assert(css.includes('body.dark #sfSosDialog')&&css.includes('max-width:490px'));
const KEY='shifotop_emergency_address';
const address={region:'Toshkent viloyati',district:'Qibray tumani',address:'Sinov ko‘chasi, 12-uy, maktab yonida'};
const user=(value=address,id='fixture-user')=>({id,user_metadata:value?{[KEY]:{...value,version:1}}:{}});
const deferred=()=>{let resolve,reject;const promise=new Promise((r,j)=>{resolve=r;reject=j});return{promise,resolve,reject}};
const flush=async()=>{for(let i=0;i<18;i++)await Promise.resolve()};
function authClient(options={}){let current=options.user||user();const calls={reads:0,writes:[]},listeners=[];return{calls,emit(event){listeners.forEach(fn=>fn(event))},auth:{getUser(){calls.reads++;return options.getUser?options.getUser(calls.reads):Promise.resolve({data:{user:current},error:null})},updateUser(data){calls.writes.push(data);if(options.updateUser)return options.updateUser(data);current={...current,user_metadata:{...current.user_metadata,...data.data}};return Promise.resolve({data:{user:current},error:null})},onAuthStateChange(fn){listeners.push(fn);return{data:{subscription:{unsubscribe(){}}}}}}}}
class Classes{constructor(el){this.el=el}list(){return this.el.className.split(/\s+/).filter(Boolean)}contains(x){return this.list().includes(x)}add(x){this.el.className=[...new Set([...this.list(),x])].join(' ')}remove(x){this.el.className=this.list().filter(y=>y!==x).join(' ')}toggle(x,force){const yes=force===undefined?!this.contains(x):force;yes?this.add(x):this.remove(x);return yes}}
function setup(options={}){
 let doc;const events={},timers=new Map(),closeEvents=[],observers=[];let nextTimer=0,now=0;
 const datasetKey=key=>key.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase());
 const event=(type,props={})=>({type,button:0,preventDefault(){this.prevented=true},stopImmediatePropagation(){this.stopped=true},...props});
 class El{
  constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.parentElement=null;this.attrs={};this.dataset={};this.style={overflow:''};this.className='';this.classList=new Classes(this);this.handlers={};this.hidden=false;this.disabled=false;this.tabIndex=-1;this.open=false;this._text='';this.value=''}
  get textContent(){return this._text||this.children.map(x=>x.textContent).join('')}set textContent(v){this._text=String(v);this.children.forEach(x=>x.parentElement=null);this.children=[]}
  set innerHTML(v){this._html=v;this.replaceChildren();if(v.includes('<svg'))this.append(new El('svg'))}get innerHTML(){return this._html||''}
  append(...nodes){nodes.forEach(node=>{if(node.parentElement)node.remove();node.parentElement=this;this.children.push(node)})}
  prepend(...nodes){nodes.slice().reverse().forEach(node=>{if(node.parentElement)node.remove();node.parentElement=this;this.children.unshift(node)})}
  replaceChildren(...nodes){this.children.forEach(x=>x.parentElement=null);this.children=[];this._text='';this.append(...nodes)}
  remove(){if(this.parentElement)this.parentElement.children=this.parentElement.children.filter(x=>x!==this);this.parentElement=null}
  get isConnected(){return this===doc?.body||this===doc?.documentElement||!!this.parentElement?.isConnected}
  setAttribute(key,v){this.attrs[key]=String(v);if(key==='open')this.open=true;if(key==='tabindex')this.tabIndex=Number(v);if(key.startsWith('data-'))this.dataset[datasetKey(key)]=String(v)}
  getAttribute(key){if(key==='id')return this.id??null;if(key==='class')return this.className;if(key==='hidden')return this.hidden?'':null;if(key==='disabled')return this.disabled?'':null;if(key==='href')return this.href??null;if(key==='tabindex')return String(this.tabIndex);if(key.startsWith('data-'))return this.dataset[datasetKey(key)]??null;return this.attrs[key]??null}
  removeAttribute(key){delete this.attrs[key];if(key==='open')this.open=false}
  matches(selector){let s=selector.trim();if(s.includes(':not([disabled])')){if(this.disabled)return false;s=s.replace(':not([disabled])','')}const tag=s.match(/^[a-z][a-z0-9-]*/i);if(tag&&this.tagName!==tag[0].toUpperCase())return false;for(const cl of s.matchAll(/\.([\w-]+)/g))if(!this.classList.contains(cl[1]))return false;for(const id of s.matchAll(/#([\w-]+)/g))if(this.id!==id[1])return false;for(const a of s.matchAll(/\[([\w-]+)(?:=["']?([^\]"']+)["']?)?\]/g)){const actual=this.getAttribute(a[1]);if(actual===null)return false;if(a[2]!==undefined&&actual!==a[2])return false}return true}
  querySelectorAll(selector){const choices=selector.split(','),result=[];const walk=node=>{node.children.forEach(child=>{if(choices.some(s=>child.matches(s)))result.push(child);walk(child)})};walk(this);return result}
  querySelector(selector){return this.querySelectorAll(selector)[0]||null}
  closest(selector){for(let node=this;node;node=node.parentElement)if(node.matches(selector))return node;return null}
  contains(node){for(let item=node;item;item=item.parentElement)if(item===this)return true;return false}
  addEventListener(type,fn){(this.handlers[type]??=[]).push(fn)}
  fire(type,props={}){const e=event(type,{target:this,...props});for(const fn of this.handlers[type]||[]){fn(e);if(e.stopped)break}return e}
  focus(){doc.activeElement=this}
  showModal(){if(this.open)throw Error('Already open');this.open=true;this.attrs.open=''}
  close(reason=''){this.open=false;delete this.attrs.open;this.returnValue=reason;closeEvents.push(()=>this.fire('close'))}
  getClientRects(){if(this.closest('[hidden]'))return [];const d=this.closest('dialog');if(d&&!d.open)return [];return[this.getBoundingClientRect()]}
  getBoundingClientRect(){return{left:0,right:490,top:0,bottom:844,width:490,height:844}}
 }
 doc={body:new El('body'),documentElement:new El('html'),createElement:tag=>new El(tag),activeElement:null,querySelector(selector){return this.body.querySelector(selector)},querySelectorAll(selector){return this.body.querySelectorAll(selector)}};doc.documentElement.lang=options.lang||'uz';doc.body.style.overflow='auto';const origin=new El('button');origin.id='origin';doc.body.append(origin);doc.activeElement=origin;
 const context={document:doc,console,Number,Set,WeakMap,Object,Array,JSON,Date,Error,Math,Promise,supabaseClient:options.client||null,shifoGetAccountClient:options.loader,MutationObserver:class{constructor(fn){observers.push(fn)}observe(){}},setTimeout(fn,ms){timers.set(++nextTimer,{fn,at:now+ms});return nextTimer},clearTimeout(id){timers.delete(id)},addEventListener(type,fn){(events[type]??=[]).push(fn)}};context.window=context;vm.createContext(context);vm.runInContext(source,context);
 return{context,doc,origin,api:context.ShifoSOS,get dialog(){return doc.body.querySelector('dialog')},tick(ms){now+=ms;for(const[id,t]of[...timers])if(t.at<=now){timers.delete(id);t.fn()}},flushClose(){closeEvents.splice(0).forEach(fn=>fn())},key(key,shiftKey=false){const e=event('keydown',{key,shiftKey});for(const fn of events.keydown||[]){fn(e);if(e.stopped)break}return e},setLang(lang){doc.documentElement.lang=lang;observers.forEach(fn=>fn())},mount(){const el=new El('div');el.id='shifoAuthLogged';doc.body.append(el);const api=context.ShifoSOS.mountAddressEditor(el);return{container:el,api,get section(){return el.querySelector('.sf-sos-address-editor')},get fields(){return Object.fromEntries(this.section.querySelectorAll('input').map(x=>[x.name,x]))},get status(){return this.section.querySelector('.sf-sos-status')},get form(){return this.section.querySelector('form')}}}};
}
async function main(){
 {
  const h=setup(),reasons=[];assert(h.api.open({onClose:r=>reasons.push(r)}));assert(h.dialog.open);assert.equal(h.dialog.querySelector('.sf-sos-call').href,'tel:103');assert.equal(h.dialog.querySelector('.sf-sos-call').closest('.sf-sos-body'),null,'Call must remain outside the scrolling address body');assert.equal(h.dialog.querySelector('.sf-sos-status').dataset.sosStatus,'noSdk');assert(h.dialog.textContent.includes('avtomatik yuborish hali ulanmagan'));assert.equal(h.doc.activeElement,h.dialog.querySelector('.sf-sos-close'));assert.equal(h.doc.body.style.overflow,'hidden');
  h.api.open();assert.equal(h.doc.body.querySelectorAll('dialog').length,1);const last=h.dialog.querySelectorAll('a[href],button:not([disabled]),input:not([disabled])').filter(n=>n.getClientRects().length).at(-1);last.focus();assert(h.key('Tab').prevented);assert.equal(h.doc.activeElement,h.dialog.querySelector('.sf-sos-close'));
  const e=h.key('Escape');assert(e.prevented&&e.stopped);assert.equal(h.doc.body.style.overflow,'auto');assert.equal(h.doc.activeElement,h.origin);assert.deepEqual(reasons,['escape']);h.flushClose();assert.deepEqual(reasons,['escape']);
  h.api.open();h.api.close();h.api.open();h.flushClose();assert(h.api.isOpen&&h.dialog.open);h.dialog.fire('click',{clientX:700,clientY:200});assert(!h.api.isOpen);
  h.api.open({onClose:r=>reasons.push(r)});h.dialog.querySelector('.sf-sos-profile-link').fire('click');assert(!h.api.isOpen);assert.equal(reasons.at(-1),'navigation');
  console.log('PASS immediate persistent 103 link without SDK/network, disconnected-routing truth, native modal focus/Tab/Escape/backdrop, callback once and rapid-reopen race');
 }
 {
  const pending=deferred(),client=authClient({getUser:()=>pending.promise}),h=setup({client});h.api.open();assert.equal(client.calls.reads,0,'Opening must return without waiting on auth');assert(h.dialog.querySelector('.sf-sos-call'));await flush();const input=h.dialog.querySelector('#sfSosCurrent-address');input.value='Current incident test location';input.fire('input');pending.resolve({data:{user:user()}});await flush();assert.equal(input.value,'Current incident test location');assert.equal(h.dialog.querySelector('.sf-sos-status').dataset.sosStatus,'available');h.dialog.querySelector('.sf-sos-use-saved').fire('click');assert.equal(input.value,address.address);h.api.close();assert.equal(input.value,'');assert.equal(client.calls.writes.length,0);
  const normal=setup({client:authClient()});normal.api.open();await flush();assert.equal(normal.dialog.querySelector('#sfSosCurrent-region').value,address.region);
  const late=deferred(),timeout=setup({client:authClient({getUser:()=>late.promise})});timeout.api.open();await flush();timeout.tick(2800);await flush();assert.equal(timeout.dialog.querySelector('.sf-sos-status').dataset.sosStatus,'unavailable');late.resolve({data:{user:user()}});await flush();assert.equal(timeout.dialog.querySelector('#sfSosCurrent-address').value,'');assert(timeout.dialog.querySelector('.sf-sos-call'));
  const cancelled=deferred(),cancelClient=authClient({getUser:()=>cancelled.promise}),cancel=setup({client:cancelClient});cancel.api.open();await flush();cancelClient.emit('SIGNED_OUT');cancelled.resolve({data:{user:user()}});await flush();assert.equal(cancel.dialog.querySelector('#sfSosCurrent-address').value,'');assert.equal(cancel.dialog.querySelector('.sf-sos-status').dataset.sosStatus,'signIn');
  console.log('PASS authenticated prefill, no overwrite of incident edits, explicit reuse, field clearing, 2.8s read bound, late/sign-out result isolation; no address writes during SOS use');
 }
 {
  const ready=deferred(),client=authClient(),h=setup({loader:()=>ready.promise});h.api.open();assert(h.dialog.querySelector('.sf-sos-call'));assert.equal(client.calls.reads,0);await flush();ready.resolve(client);await flush();assert.equal(h.dialog.querySelector('#sfSosCurrent-address').value,address.address);
  const slow=deferred(),slowClient=authClient(),timeout=setup({loader:()=>slow.promise});timeout.api.open();await flush();timeout.tick(2800);await flush();assert.equal(timeout.dialog.querySelector('.sf-sos-status').dataset.sosStatus,'unavailable');slow.resolve(slowClient);await flush();assert.equal(slowClient.calls.reads,0,'A late lazy loader must not start an auth read');
  const old=deferred(),oldClient=authClient(),closed=setup({loader:()=>old.promise});closed.api.open();await flush();closed.api.close();old.resolve(oldClient);await flush();assert.equal(oldClient.calls.reads,0);
  const rejected=setup({loader:()=>Promise.reject(Error('SDK unavailable'))});rejected.api.open();await flush();assert.equal(rejected.dialog.querySelector('.sf-sos-status').dataset.sosStatus,'unavailable');assert(rejected.dialog.querySelector('.sf-sos-call'));
  console.log('PASS optional lazy homepage client prefill, immediate 103, shared 2.8s loader/read budget, rejected loader and late/closed loader isolation');
 }
 {
  const client=authClient(),h=setup({client}),editor=h.mount();await flush();assert.equal(editor.fields.region.value,address.region);assert.equal(client.calls.writes.length,0);assert.equal(editor.status.dataset.sosStatus,'loaded');assert(!editor.section.querySelector('.sf-sos-save').disabled);
  editor.fields.region.value='<script>';editor.form.fire('submit');await flush();assert.equal(client.calls.writes.length,0);assert.equal(editor.status.dataset.sosStatus,'invalidChars');assert.equal(h.doc.activeElement,editor.fields.region);
  editor.fields.region.value='Toshkent  viloyati';editor.fields.district.value='A';editor.form.fire('submit');await flush();assert.equal(editor.status.dataset.sosStatus,'invalidDistrict');
  editor.fields.district.value='Qibray tumani';editor.fields.address.value='  Sinov  ko‘chasi, 14-uy  ';editor.form.fire('submit');await flush();assert.equal(client.calls.writes.length,1);const payload=client.calls.writes[0].data;assert.deepEqual(Object.keys(payload),[KEY]);assert.equal(payload[KEY].address,'Sinov ko‘chasi, 14-uy');assert.equal(payload[KEY].region,'Toshkent viloyati');assert.deepEqual(Object.keys(payload[KEY]),['region','district','address','version']);assert.equal(editor.status.dataset.sosStatus,'saved');
  editor.section.querySelector('.sf-sos-delete').fire('click');await flush();assert.equal(client.calls.writes.length,2);assert.equal(client.calls.writes[1].data[KEY],null);assert.equal(editor.fields.address.value,'');assert.equal(editor.status.dataset.sosStatus,'removed');
  const same=h.api.mountAddressEditor(editor.container);assert.equal(same,editor.api);await flush();assert.equal(editor.container.querySelectorAll('.sf-sos-address-editor').length,1);editor.api.destroy();assert.equal(editor.container.children.length,0);
  console.log('PASS explicit authenticated Save/Delete only, Unicode address normalization, validation/focus, exact metadata-only payload, idempotent editor mount and private-value cleanup');
 }
 {
  const changed=authClient({getUser:count=>Promise.resolve({data:{user:user(address,count===1?'first-account':'different-account')}})}),h=setup({client:changed}),editor=h.mount();await flush();editor.form.fire('submit');await flush();assert.equal(changed.calls.writes.length,0);assert.equal(editor.status.dataset.sosStatus,'accountChanged');assert.equal(editor.fields.address.value,'');
  const missing=setup(),unauthed=missing.mount();await flush();assert(unauthed.section.querySelector('.sf-sos-save').disabled);assert.equal(unauthed.status.dataset.sosStatus,'loginRequired');
  const malformed=setup({client:authClient({user:user({region:'<img>',district:'X',address:'<script>'})})}),bad=malformed.mount();await flush();assert.equal(bad.fields.address.value,'');assert.equal(bad.status.dataset.sosStatus,'empty');
  const client=authClient(),signed=setup({client}),signedEditor=signed.mount();await flush();signed.api.open();await flush();client.emit('SIGNED_OUT');assert.equal(signedEditor.fields.address.value,'');assert(signedEditor.section.querySelector('.sf-sos-save').disabled);assert.equal(signed.dialog.querySelector('#sfSosCurrent-address').value,'');assert(signed.dialog.querySelector('.sf-sos-call'));
  console.log('PASS account-change preflight blocks cross-account writes, signed-out/missing-SDK editor gating, malformed stored metadata rejection and immediate sign-out clearing');
 }
 {
  const late=deferred(),client=authClient({getUser:count=>count===1?Promise.resolve({data:{user:user()}}):late.promise}),h=setup({client}),editor=h.mount();await flush();editor.form.fire('submit');await flush();h.tick(2800);await flush();assert.equal(editor.status.dataset.sosStatus,'saveFailed');late.resolve({data:{user:user()}});await flush();assert.equal(client.calls.writes.length,0,'A timed-out preflight must never start a later write');
  const pending=deferred(),saving=authClient({updateUser:()=>pending.promise}),second=setup({client:saving}),ed=second.mount();await flush();ed.form.fire('submit');await flush();assert.equal(saving.calls.writes.length,1);second.tick(2800);await flush();assert.equal(ed.status.dataset.sosStatus,'saveFailed');pending.resolve({data:{user:user()}});await flush();assert.equal(ed.status.dataset.sosStatus,'saveFailed','An unconfirmed late mutation result must not announce success');
  const cancelled=deferred(),abort=authClient({getUser:count=>count===1?Promise.resolve({data:{user:user()}}):cancelled.promise}),third=setup({client:abort}),gone=third.mount();await flush();gone.form.fire('submit');await flush();gone.api.destroy();cancelled.resolve({data:{user:user()}});await flush();assert.equal(abort.calls.writes.length,0);
  console.log('PASS never-settling save preflight and mutation bound, no delayed write after preflight timeout/destroy, honest unconfirmed result after in-flight timeout');
 }
 {
  const h=setup({client:authClient()}),editor=h.mount();h.api.open();await flush();h.setLang('ru');assert.equal(h.dialog.querySelector('h1').textContent,'Экстренная помощь');assert.equal(editor.section.querySelector('h3').textContent,'Адрес аккаунта для SOS');h.setLang('en');assert.equal(h.dialog.querySelector('h1').textContent,'Emergency help');assert.equal(editor.section.querySelector('h3').textContent,'Account address for SOS');assert.equal(h.dialog.querySelector('.sf-sos-source').href,'https://hukumat.uz/oz/advice/63/document/1090');
  console.log('PASS UZ/RU/EN labels and official 103 source; namespaced mobile/dark CSS present');
 }
 console.log('All SOS checks passed using isolated local DOM/auth fixtures. No real Supabase writes or telephone calls were made. Rendered layout remains a preview check.');
}
main().catch(error=>{console.error(error);process.exitCode=1});
