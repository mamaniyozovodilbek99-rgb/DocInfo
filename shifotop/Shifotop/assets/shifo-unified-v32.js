(()=>{'use strict';const root=document.documentElement,home=location.pathname.endsWith('free-home.html');
if(!home){const theme=localStorage.getItem('shifotop-theme');if(theme)root.classList.toggle('dark',theme==='dark');const old=window.shifoToggleMode;if(typeof old==='function')window.shifoToggleMode=function(){old();localStorage.setItem('shifotop-theme',root.classList.contains('dark')?'dark':'light')};}
const b=document.createElement('button');b.id='sfYbot';b.type='button';b.setAttribute('aria-label','Y-Bot — yordamchi');b.innerHTML='<span class="sf-friendly sf-face" aria-hidden="true"><span class="sf-eyes"></span><span class="sf-smile"></span></span><span>Y-Bot</span>';document.body.append(b);
const place=(x,y)=>{b.style.left=Math.max(8,Math.min(innerWidth-68,x))+'px';b.style.top=Math.max(8,Math.min(innerHeight-145,y))+'px';b.style.right='auto';b.style.bottom='auto'};
try{const p=JSON.parse(localStorage.getItem('sf-ybot-pos'));if(p)place(p.x*innerWidth,p.y*innerHeight)}catch{}
let start=null,drag=false,suppress=false;
b.addEventListener('pointerdown',e=>{let r=b.getBoundingClientRect();start={x:e.clientX,y:e.clientY,l:r.left,t:r.top};drag=false;b.setPointerCapture(e.pointerId)});
b.addEventListener('pointermove',e=>{if(!start)return;if(Math.hypot(e.clientX-start.x,e.clientY-start.y)>7)drag=true;if(drag)place(start.l+e.clientX-start.x,start.t+e.clientY-start.y)});
function end(){if(drag){let r=b.getBoundingClientRect();localStorage.setItem('sf-ybot-pos',JSON.stringify({x:r.left/innerWidth,y:r.top/innerHeight}));suppress=true;setTimeout(()=>suppress=false,250)}start=null;drag=false}
b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end);b.addEventListener('click',()=>{if(suppress)return;if(typeof window.openAiModal==='function')window.openAiModal();else{const url=new window.URL('./index.html',location.href);url.searchParams.set('open','ai');url.searchParams.set('lang',root.lang||'uz');location.assign(url.href)}});
window.addEventListener('resize',()=>{const r=b.getBoundingClientRect();if(b.style.left)place(r.left,r.top)});
})();

/* V34: one bottom navigation across home and all catalog sections. */
(() => {
  const root=document.documentElement;
  const home=location.pathname.endsWith('free-home.html');
  const labels={uz:['Asosiy','Xizmatlar','Yangiliklar','Profilim'],ru:['Главная','Услуги','Новости','Профиль'],en:['Home','Services','News','Profile']};
  const icons=['M3 10 12 3 21 10V21H15V14H9V21H3Z','M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z','M5 4H21V20H5Q2 20 2 17V8H5ZM5 8V18M9 8H17M9 12H17M9 16H14','M17 8a5 5 0 1 1-10 0 5 5 0 1 1 10 0M3 22C3 12 21 12 21 22Z'];
  const currentLang=()=> (root.lang||'uz').slice(0,2);
  const go=(path,key,value)=>{const u=new window.URL(path,location.href);u.searchParams.set(key,value);u.searchParams.set('lang',currentLang());location.assign(u.href)};
  function sync(){
    if(home){const n=document.querySelector('main nav');if(n&&new URLSearchParams(location.search).get('sfnews')==='1'&&!n.dataset.sfNewsOpened){n.dataset.sfNewsOpened='1';n.querySelector('button:nth-child(4)')?.click();const u=new window.URL(location.href);u.searchParams.delete('sfnews');history.replaceState(null,'',u.href)}return;}
    const n=document.getElementById('shifoMobileNav');if(!n||n.querySelectorAll(':scope > button').length!==5)return;
    const buttons=[...n.querySelectorAll(':scope > button')];const lang=currentLang(),t=labels[lang]||labels.uz;
    if(n.dataset.sfUnified===lang && buttons[2].classList.contains('sf-nav-sos'))return;
    n.dataset.sfUnified=lang;n.classList.add('sf-nav-unified');
    // Older embedded styles load after the shared stylesheet; set the intended glass surface explicitly.
    for(const [key,value] of Object.entries({'background':'var(--sf-nav-glass)','background-image':'none','max-width':'480px','width':'min(calc(100% - 12px),480px)','border-radius':'20px','left':'50%','right':'auto','transform':'translateX(-50%)','bottom':'max(7px,env(safe-area-inset-bottom))'}))n.style.setProperty(key,value,'important');
    const texts=[t[0],t[1],'SOS',t[2],t[3]];let j=0;
    buttons.forEach((button,i)=>{
      button.removeAttribute('aria-current');button.classList.remove('active');
      if(i===2){button.className='sf-nav-sos';button.removeAttribute('onclick');button.onclick=()=>{
        if(typeof window.openSosModal==='function'){window.openSosModal();return}
        const u=new window.URL(location.href);u.searchParams.set('open','sos');u.searchParams.set('lang',lang);location.assign(u.href)
      };button.innerHTML='<b>SOS</b>';button.setAttribute('aria-label','SOS');return}
      button.classList.add('sf-nav-item');
      if(i===3){button.removeAttribute('onclick');button.onclick=()=>go('./free-home.html','sfnews','1')}
      const d=icons[j++];button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"></path></svg><span>'+texts[i]+'</span>';button.setAttribute('aria-label',texts[i]);
      button.style.setProperty('color',i===1?'var(--sf-nav-active-color)':'var(--sf-nav-text-color)','important');
      button.querySelector('span').style.setProperty('color','inherit','important');
      button.querySelector('svg').style.setProperty('stroke','currentColor','important');
      if(i===1){button.classList.add('sf-nav-active');button.setAttribute('aria-current','page')}else{button.classList.remove('sf-nav-active')}
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',sync,{once:true});else sync();
  window.addEventListener('load',sync,{once:true});
  const ob=new MutationObserver(sync);ob.observe(root,{attributes:true,attributeFilter:['lang']});
  if(document.body)ob.observe(document.body,{childList:true,subtree:true});
})();

/* V38: dismiss overlays in their current context and keep detail Back on the catalogue. */
(()=>{
  const detail=document.getElementById('detailModal');
  if(!detail)return;
  const root=document.documentElement;
  const services=new Set(['laboratory','jobs','home','care','checkup','body','wellness','support','steps','notice','navigator','profile','ai','sos']);
  const language=()=>['uz','ru','en'].includes(root.lang)?root.lang:'uz';
  const goHome=()=>location.replace('./free-home.html?lang='+encodeURIComponent(language()));
  let profileParent=false;
  window.shifoSetServiceParent=parent=>{profileParent=parent==='profile'};
  window.shifoResetServiceParent=()=>{profileParent=false};
  window.shifoDismissService=kind=>{
    if(profileParent&&kind!=='profile'){
      profileParent=false;
      window.shifoOpenPanel('profile');
      return;
    }
    if(document.body.classList.contains('shifo-category'))return;
    const params=new URLSearchParams(location.search);
    if(!params.has('tab')&&services.has(params.get('open')))goHome();
  };
  document.addEventListener('click',event=>{
    if(!(event.target instanceof Element))return;
    if(event.target.closest('#shifoCategoryBack button,#shifoNavHome')){
      event.preventDefault();event.stopImmediatePropagation();goHome();
    }
  },true);

  let detailOpen=false,returnFocus=null,previousOverflow='';
  let pendingPop=null,resolvePop=null;
  const state=()=>history.state&&typeof history.state==='object'?history.state:{};
  const words={
    uz:{back:'Orqaga',close:'Yopish',detail:'Tafsilotlar'},
    ru:{back:'Назад',close:'Закрыть',detail:'Подробности'},
    en:{back:'Back',close:'Close',detail:'Details'}
  };
  function translateDetail(){
    const text=words[language()];
    document.querySelector('#sfDetailBack span').textContent=text.back;
    document.getElementById('sfDetailClose').setAttribute('aria-label',text.close);
    detail.setAttribute('aria-label',text.detail);
  }
  window.shifoPrepareDetailOpen=()=>pendingPop||Promise.resolve();
  window.shifoDetailOpened=(category,itemId,opener)=>{
    if(!detailOpen){
      returnFocus=opener;
      previousOverflow=document.body.style.overflow;
      document.body.style.overflow='hidden';
      detailOpen=true;
    }
    const next=Object.assign({},state(),{shifoDetail:{category,itemId}});
    if(state().shifoDetail)history.replaceState(next,'',location.href);
    else history.pushState(next,'',location.href);
    translateDetail();
    detail.firstElementChild.scrollTop=0;
    document.getElementById('sfDetailBack').focus({preventScroll:true});
  };
  window.shifoDetailClosed=reason=>{
    if(detailOpen){
      detailOpen=false;
      document.body.style.overflow=previousOverflow;
      if(reason!=='handoff'&&returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
    }
    if(reason!=='history'&&state().shifoDetail&&!pendingPop){
      pendingPop=new Promise(resolve=>{resolvePop=resolve});
      history.back();
    }
  };
  window.addEventListener('popstate',event=>{
    const finishingClose=!!pendingPop;
    if(finishingClose){
      const finish=resolvePop;pendingPop=null;resolvePop=null;finish();
    }
    const next=event.state?.shifoDetail;
    if(next)window.openDetailModal(next.category,next.itemId);
    else if(!finishingClose)window.closeDetailModal('history');
  });
  translateDetail();
  new MutationObserver(translateDetail).observe(root,{attributes:true,attributeFilter:['lang']});

  const overlays=[
    ['shifoAuthModal','open',()=>window.shifoAuthClose()],
    ['shifoV28Profile','show',()=>window.shifoV28Close()],
    ['sfFeatureShell','sf-open',()=>document.querySelector('#sfFeatureShell [data-sf-act="close"]')?.click()],
    ['aiModal',null,()=>window.closeAiModal()],
    ['shifoNavigator','show',()=>window.shifoCloseNavigator()],
    ['shifoInfoPanel','show',()=>window.shifoClosePanel()],
    ['favoritesModal',null,()=>window.closeFavoritesModal()],
    ['bookingModal',null,()=>window.closeBookingModal()],
    ['sosModal',null,()=>window.closeSosModal()],
    ['detailModal',null,()=>window.closeDetailModal()]
  ];
  const visible=([id,active])=>{
    const element=document.getElementById(id);
    return element&&(active?element.classList.contains(active):!element.classList.contains('hidden'));
  };
  document.addEventListener('keydown',event=>{
    if(event.key!=='Escape')return;
    const overlay=overlays.find(visible);
    if(!overlay&&!window.shifoDetailPending)return;
    event.preventDefault();event.stopImmediatePropagation();
    if(overlay)overlay[2]();else window.closeDetailModal();
  },true);
  document.addEventListener('click',event=>{
    const overlay=overlays.find(entry=>event.target===document.getElementById(entry[0])&&visible(entry));
    if(!overlay)return;
    event.preventDefault();event.stopImmediatePropagation();overlay[2]();
  },true);
})();
