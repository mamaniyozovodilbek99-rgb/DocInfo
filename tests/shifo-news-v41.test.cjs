const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const file=require('path').resolve(__dirname,'..','shifotop','Shifotop','assets','shifo-news-v41.js');
const source=fs.readFileSync(file,'utf8');new vm.Script(source);
const data=vm.runInNewContext(source.slice(source.indexOf('  const STORIES = '),source.indexOf('\n  const WORDS = '))+'\nSTORIES');
assert.equal(data.length,6);assert.equal(new Set(data.map(x=>x.id)).size,6);
for(const story of data){assert(story.date<='2026-12-28');assert(/^2026-\d\d-\d\d$/.test(story.date));assert(['www.who.int','www.unicef.org'].includes(new URL(story.url).hostname));assert.equal(new URL(story.url).protocol,'https:');assert.deepEqual(Object.keys(story.copy),['uz','ru','en']);const words=Object.values(story.copy).reduce((n,c)=>n+Object.values(c).join(' ').split(/\s+/u).length,0);assert(words<200,story.id+' exceeds source word budget')}
assert.equal(data.filter(x=>x.type==='video').length,1);
assert(!/\b(?:fetch|pushState|replaceState)\s*\(/.test(source));
class Classes{constructor(el){this.el=el}list(){return this.el.className.split(/\s+/).filter(Boolean)}contains(x){return this.list().includes(x)}add(x){this.el.className=[...new Set([...this.list(),x])].join(' ')}remove(x){this.el.className=this.list().filter(y=>y!==x).join(' ')}toggle(x,force){const on=force===undefined?!this.contains(x):force;on?this.add(x):this.remove(x);return on}}
function setup(options={}){
 let doc;const events={},frames=new Map(),closeEvents=[],observers=[],store={...(options.store||{})},navEvents=[],writes=[];let rid=0;
 const datasetKey=key=>key.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase());
 class El{
  constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.parentElement=null;this.attrs={};this.dataset={};this.style={overflow:''};this.className='';this.classList=new Classes(this);this.handlers={};this.hidden=false;this.disabled=false;this.tabIndex=-1;this.open=false;this.scrollTop=0;this._text='';}
  get textContent(){return this._text||this.children.map(x=>x.textContent).join('')}set textContent(v){this._text=String(v);this.children.forEach(x=>x.parentElement=null);this.children=[]}
  set innerHTML(value){this._html=value;this.replaceChildren();if(value.includes('<svg'))this.append(new El('svg'))}get innerHTML(){return this._html||''}
  append(...nodes){for(const node of nodes){if(node.parentElement)node.parentElement.children=node.parentElement.children.filter(x=>x!==node);node.parentElement=this;this.children.push(node)}}
  replaceChildren(...nodes){this.children.forEach(x=>x.parentElement=null);this.children=[];this._text='';this.append(...nodes)}
  get isConnected(){return this===doc?.body||this===doc?.documentElement||!!this.parentElement?.isConnected}
  setAttribute(key,value){this.attrs[key]=String(value);if(key==='open')this.open=true;if(key==='tabindex')this.tabIndex=Number(value);if(key.startsWith('data-'))this.dataset[datasetKey(key)]=String(value)}
  getAttribute(key){if(key==='id')return this.id??null;if(key==='class')return this.className;if(key==='hidden')return this.hidden?'':null;if(key==='disabled')return this.disabled?'':null;if(key==='href')return this.href??null;if(key==='tabindex')return String(this.tabIndex);if(key.startsWith('data-'))return this.dataset[datasetKey(key)]??null;return this.attrs[key]??null}
  removeAttribute(key){delete this.attrs[key];if(key==='open')this.open=false}
  matches(selector){let s=selector.trim();if(s.includes(':not([disabled])')){if(this.disabled)return false;s=s.replace(':not([disabled])','')}const tag=s.match(/^[a-z][a-z0-9-]*/i);if(tag&&this.tagName!==tag[0].toUpperCase())return false;for(const cl of s.matchAll(/\.([\w-]+)/g))if(!this.classList.contains(cl[1]))return false;for(const id of s.matchAll(/#([\w-]+)/g))if(this.id!==id[1])return false;for(const a of s.matchAll(/\[([\w-]+)(?:=["']?([^\]"']+)["']?)?\]/g)){const actual=this.getAttribute(a[1]);if(actual===null)return false;if(a[2]!==undefined&&actual!==a[2])return false}return true}
  querySelectorAll(selector){const choices=selector.split(',');const result=[];const walk=node=>{for(const child of node.children){if(choices.some(s=>child.matches(s)))result.push(child);walk(child)}};walk(this);return result}
  querySelector(s){return this.querySelectorAll(s)[0]||null}
  closest(s){for(let node=this;node;node=node.parentElement)if(node.matches(s))return node;return null}
  contains(node){for(let next=node;next;next=next.parentElement)if(next===this)return true;return false}
  addEventListener(type,fn){(this.handlers[type]??=[]).push(fn)}
  async fire(type,props={}){const e=event(type,{target:this,...props});for(const fn of this.handlers[type]||[]){await fn(e);if(e.stopped)break}return e}
  focus(){doc.activeElement=this}select(){this.selected=true}
  showModal(){if(this.open)throw Error('Already open');this.open=true;this.attrs.open=''}
  close(reason=''){this.open=false;delete this.attrs.open;this.returnValue=reason;closeEvents.push(()=>this.fire('close'))}
  getClientRects(){if(this.closest('[hidden]'))return [];const d=this.closest('dialog');if(d&&!d.open)return [];return [this.getBoundingClientRect()]}
  getBoundingClientRect(){if(this.classList.contains('sf-news-card')){const list=this.parentElement.children.filter(x=>x.classList.contains('sf-news-card'));const top=158+list.indexOf(this)*512-this.parentElement.scrollTop;return{left:12,right:478,top,bottom:top+500,width:466,height:500}}if(this.classList.contains('sf-news-feed'))return{left:0,right:490,top:150,bottom:650,width:490,height:500};return{left:0,right:490,top:0,bottom:844,width:490,height:844}}
  scrollIntoView(opts){this.scrollOptions=opts;const parent=this.parentElement;parent.scrollTop=parent.children.indexOf(this)*512;for(const fn of parent.handlers.scroll||[])fn(event('scroll',{target:parent}))}
 }
 const event=(type,props={})=>({type,preventDefault(){this.prevented=true},stopImmediatePropagation(){this.stopped=true},...props});
 doc={body:new El('body'),documentElement:new El('html'),createElement:tag=>new El(tag),activeElement:null};doc.documentElement.lang=options.lang||'uz';doc.body.style.overflow='auto';const origin=new El('button');origin.id='origin';doc.body.append(origin);doc.activeElement=origin;
 const context={document:doc,console:{warn(){}},Number,Set,Object,Array,JSON,Intl:options.Intl||Intl,Date,Error,URL,Math,Promise,CustomEvent:class{constructor(type,init){this.type=type;this.detail=init.detail}},MutationObserver:class{constructor(fn){this.fn=fn;observers.push(this)}observe(){}},localStorage:{getItem(key){if(options.readThrows)throw Error('blocked');return store[key]??null},setItem(key,value){if(options.writeThrows)throw Error('quota');store[key]=value;writes.push({key,value})}},navigator:options.navigator||{},requestAnimationFrame(fn){frames.set(++rid,fn);return rid},cancelAnimationFrame(id){frames.delete(id)},setTimeout(){return 1},clearTimeout(){},matchMedia:()=>({matches:!!options.reduced}),addEventListener:(type,fn)=>(events[type]??=[]).push(fn),dispatchEvent(e){navEvents.push(e);for(const fn of events[e.type]||[])fn(e)}};context.window=context;
 vm.createContext(context);vm.runInContext(source,context);
 const raf=()=>{const work=[...frames.values()];frames.clear();work.forEach(fn=>fn())};
 const flushClose=async()=>{const work=closeEvents.splice(0);for(const fn of work)await fn()};
 const key=(key,shiftKey=false)=>{const e=event('keydown',{key,shiftKey});for(const fn of events.keydown||[]){fn(e);if(e.stopped)break}return e};
 return {context,doc,origin,store,writes,navEvents,raf,flushClose,key,api:context.ShifoNews,get dialog(){return doc.body.querySelector('dialog')},get cards(){return this.dialog.querySelectorAll('.sf-news-card')},setLang(lang){doc.documentElement.lang=lang;observers.forEach(o=>o.fn());raf()}};
}
async function main(){
 console.log('PASS six dated primary-source stories, three translations each, one verified source video, all per-source copy below200 words; no network/media/history operations');
 {
  const locales=[],partialIntl={DateTimeFormat:function(locale,options){locales.push(locale);return locale==='uz-UZ'?{format:()=> '2026 M12 28'}:new Intl.DateTimeFormat(locale,options)}};
  const h=setup({Intl:partialIntl});h.api.open();h.raf();assert.equal(h.dialog.querySelector('.sf-news-reviewed').textContent,'Tekshirildi 28 dekabr 2026');assert.equal(h.cards[0].querySelector('time').textContent,'21 dekabr 2026');h.api.setFilter('videos');h.raf();assert.equal(h.cards[0].querySelector('time').textContent,'16 yanvar 2026');assert.equal(locales.length,0,'Uzbek dates must not depend on incomplete browser ICU data');
  for(const [language,locale]of[['ru','ru-RU'],['en','en-GB']]){h.setLang(language);const expected=new Intl.DateTimeFormat(locale,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date('2026-01-16T12:00:00Z'));assert.equal(h.cards[0].querySelector('time').textContent,expected);assert(locales.includes(locale))}
  console.log('PASS deterministic readable Uzbek dates with incomplete ICU; Russian and English Intl formatting preserved');
 }
 {
  const h=setup(),reasons=[];assert(h.api.open({onClose:r=>reasons.push(r)}));h.raf();assert.equal(h.cards.length,6);assert.equal(h.doc.body.style.overflow,'hidden');assert.equal(h.doc.activeElement,h.dialog.querySelector('.sf-news-close'));assert.equal(h.dialog.querySelector('h1').textContent,'Yangiliklar');assert.equal(h.dialog.querySelector('.sf-news-counter').textContent,'1 / 6');
  assert(h.api.open());assert.equal(h.doc.body.querySelectorAll('dialog').length,1);
  const last=h.dialog.querySelectorAll('button').filter(x=>x.getClientRects().length).at(-1);last.focus();const tab=h.key('Tab');assert(tab.prevented);assert.equal(h.doc.activeElement,h.dialog.querySelector('.sf-news-close'));
  const esc=h.key('Escape');assert(esc.prevented&&esc.stopped);assert.equal(h.api.isOpen,false);assert.equal(h.doc.body.style.overflow,'auto');assert.equal(h.doc.activeElement,h.origin);assert.deepEqual(reasons,['escape']);await h.flushClose();assert.deepEqual(reasons,['escape']);
  h.api.open({onClose:r=>reasons.push(r)});h.api.close();h.api.open({onClose:r=>reasons.push(r)});await h.flushClose();assert(h.api.isOpen&&h.dialog.open,'Stale native close event must not close a reopened News panel');h.api.close();await h.flushClose();
  console.log('PASS native modal open/idempotence, Escape precedence, focus/scroll restoration, Tab boundary, close callback once, immediate reopen race');
 }
 {
  const h=setup();h.api.open();h.raf();h.api.setFilter('articles');h.raf();assert.equal(h.cards.length,5);h.api.setFilter('videos');h.raf();assert.equal(h.cards.length,1);assert(h.cards[0].textContent.includes('Video rasmiy manba'));const link=h.cards[0].querySelector('a');assert.equal(link.target,'_blank');assert.equal(link.rel,'noopener noreferrer');assert(link.href.includes('/episode-146-'));
  h.api.setFilter('saved');h.raf();assert.equal(h.cards.length,0);assert(h.dialog.querySelector('.sf-news-empty'));h.api.setFilter('all');h.raf();const id=h.cards[0].dataset.newsId;await h.cards[0].querySelector('[data-news-save]').fire('click');assert.equal(h.writes.length,1);assert.equal(h.cards[0].querySelector('[data-news-save]').getAttribute('aria-pressed'),'true');h.api.setFilter('saved');h.raf();assert.equal(h.cards.length,1);assert.equal(h.cards[0].dataset.newsId,id);await h.cards[0].querySelector('[data-news-save]').fire('click');h.raf();assert.equal(h.cards.length,0);assert.equal(h.doc.activeElement,h.dialog.querySelector('[data-news-filter="saved"]'));
  h.api.setFilter('all');h.raf();await h.dialog.querySelector('.sf-news-next').fire('click');h.raf();assert.equal(h.dialog.querySelector('.sf-news-counter').textContent,'2 / 6');
  h.setLang('ru');assert.equal(h.dialog.querySelector('h1').textContent,'Новости');h.setLang('en');assert.equal(h.dialog.querySelector('h1').textContent,'News');assert(h.cards[0].textContent.includes('A new approach to hospital funding'));
  console.log('PASS All/Articles/Video/Saved filters, truthful video link, empty saved state, persistence/removal, next-card progress and live language changes');
 }
 {
  const h=setup({readThrows:true,writeThrows:true});h.api.open();h.raf();await h.cards[0].querySelector('[data-news-save]').fire('click');assert(h.dialog.querySelector('.sf-news-toast').textContent.includes('Qurilmaga yozib bo‘lmadi'));h.api.setFilter('saved');h.raf();assert.equal(h.cards.length,1);
  const stored=setup({store:{'shifotop-news-saved-v1':JSON.stringify([data[0].id,'invalid',data[0].id])}});stored.api.open({filter:'saved'});stored.raf();assert.equal(stored.cards.length,1);
  console.log('PASS storage denial keeps a clearly labeled visit-only bookmark; stored IDs are validated and deduplicated');
 }
 {
  let shared,copied;const h=setup({navigator:{share:async value=>{shared=value}}});h.api.open();h.raf();await h.cards[0].querySelectorAll('.sf-news-action')[1].fire('click');assert.equal(shared.url,data[0].url);assert.equal(shared.title,data[0].copy.uz.title);
  const abort=setup({navigator:{share:async()=>{const error=Error('cancel');error.name='AbortError';throw error},clipboard:{writeText:async()=>{throw Error('Must not copy after cancel')}}}});abort.api.open();abort.raf();await abort.cards[0].querySelectorAll('.sf-news-action')[1].fire('click');assert(abort.dialog.querySelector('.sf-news-copy-panel').hidden);
  const fallback=setup({navigator:{share:async()=>{throw Error('unavailable')},clipboard:{writeText:async text=>{copied=text}}}});fallback.api.open();fallback.raf();await fallback.cards[0].querySelectorAll('.sf-news-action')[1].fire('click');assert.equal(copied,data[0].url);assert(fallback.dialog.querySelector('.sf-news-toast').textContent.includes('nusxalandi'));
  const denied=setup({navigator:{clipboard:{writeText:async()=>{throw Error('denied')}}}});denied.api.open();denied.raf();await denied.cards[0].querySelectorAll('.sf-news-action')[1].fire('click');assert(!denied.dialog.querySelector('.sf-news-copy-panel').hidden);assert.equal(denied.dialog.querySelector('input').value,data[0].url);assert(denied.dialog.querySelector('input').selected);
  let reject;const stale=setup({navigator:{clipboard:{writeText:()=>new Promise((_,r)=>reject=r)}}});stale.api.open();stale.raf();const pending=stale.cards[0].querySelectorAll('.sf-news-action')[1].fire('click');stale.api.close();stale.api.open();reject(Error('late failure'));await pending;assert(stale.dialog.querySelector('.sf-news-copy-panel').hidden);
  console.log('PASS Web Share, silent user cancellation, clipboard fallback, manual-copy recovery, late share result isolation');
 }
 {
  const h=setup(),reasons=[];h.api.open({onClose:r=>reasons.push(r)});h.raf();await h.dialog.querySelector('[data-news-nav="sos"]').fire('click');assert(!h.api.isOpen);assert.deepEqual(reasons,['navigation']);assert.equal(h.navEvents.length,1);assert.equal(h.navEvents[0].type,'shifo-news:navigate');assert.equal(h.navEvents[0].detail.target,'sos');
  h.api.open({onClose:r=>reasons.push(r)});await h.dialog.fire('click',{clientX:900,clientY:400});assert.equal(reasons.at(-1),'backdrop');assert(!h.api.isOpen);
  console.log('PASS footer navigation closes before one event with target and navigation reason; backdrop close works');
 }
 console.log('All News tests passed using local DOM/event fixtures. Rendered layout and real-device scrolling remain preview checks.');
}
main().catch(error=>{console.error(error);process.exitCode=1});
