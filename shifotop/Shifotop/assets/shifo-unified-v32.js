(()=>{
  'use strict';
  const root=document.documentElement,home=location.pathname.endsWith('free-home.html');
  const readStored=key=>{try{return localStorage.getItem(key)}catch{return null}};
  const writeStored=(key,value)=>{try{localStorage.setItem(key,value)}catch{}};
  if(!home){
    const theme=readStored('shifotop-theme');
    if(theme)root.classList.toggle('dark',theme==='dark');
    const old=window.shifoToggleMode;
    if(typeof old==='function')window.shifoToggleMode=function(){old();writeStored('shifotop-theme',root.classList.contains('dark')?'dark':'light')};
  }

  const b=document.createElement('button');
  b.id='sfYbot';b.type='button';b.style.visibility='hidden';
  b.innerHTML='<svg class="sf-sparkles" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M26 12C28 27 32 31 47 33C32 35 28 39 26 54C24 39 20 35 5 33C20 31 24 27 26 12Z"/><path d="M47 3C48 11 51 14 59 15C51 16 48 19 47 27C46 19 43 16 35 15C43 14 46 11 47 3Z"/><path d="M52 40C53 45 55 47 60 48C55 49 53 51 52 56C51 51 49 49 44 48C49 47 51 45 52 40Z"/></svg>';
  const labels={uz:'Y-Bot — AI yordamchi',ru:'Y-Bot — ИИ-помощник',en:'Y-Bot — AI assistant'};
  const label=()=>{const text=labels[(root.lang||'uz').slice(0,2)]||labels.uz;b.setAttribute('aria-label',text);b.title=text};
  label();
  new MutationObserver(label).observe(root,{attributes:true,attributeFilter:['lang']});
  document.body.append(b);
  Object.assign(b.style,{left:'0px',top:'0px',right:'auto',bottom:'auto'});

  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
  let bounds,point={x:0,y:0},preferred={x:1,y:1},gesture=null;
  let frame=null,layoutPending=true,suppressClick=false,saved=null;
  try{const value=JSON.parse(readStored('sf-ybot-pos'));if(value&&Number.isFinite(value.x)&&Number.isFinite(value.y))saved=value}catch{}

  function measureBounds(){
    const viewport=window.visualViewport;
    const left=viewport?.offsetLeft||0,top=viewport?.offsetTop||0;
    const width=viewport?.width||root.clientWidth||innerWidth,height=viewport?.height||innerHeight;
    const rect=b.getBoundingClientRect(),style=getComputedStyle(b);
    const inset=(name,fallback=0)=>{const value=parseFloat(style.getPropertyValue('--sf-ybot-'+name));return Number.isFinite(value)?Math.max(0,value):fallback};
    const gap=inset('gap',12),minX=left+inset('safe-left')+gap,minY=top+inset('safe-top')+gap;
    let bottom=top+height-inset('safe-bottom')-gap;
    const nav=home?document.querySelector('main nav'):document.getElementById('shifoMobileNav');
    if(nav){
      const navRect=nav.getBoundingClientRect();
      if(navRect.width&&navRect.height&&navRect.bottom>top&&navRect.top<top+height&&navRect.right>left&&navRect.left<left+width)bottom=Math.min(bottom,navRect.top-gap);
    }
    return {minX,minY,maxX:Math.max(minX,left+width-inset('safe-right')-gap-rect.width),maxY:Math.max(minY,bottom-rect.height)};
  }
  const constrain=value=>({x:clamp(value.x,bounds.minX,bounds.maxX),y:clamp(value.y,bounds.minY,bounds.maxY)});
  const fractions=value=>({x:clamp((value.x-bounds.minX)/(bounds.maxX-bounds.minX||1),0,1),y:clamp((value.y-bounds.minY)/(bounds.maxY-bounds.minY||1),0,1)});
  function refreshLayout(){
    if(!layoutPending&&bounds)return;
    layoutPending=false;bounds=measureBounds();
    if(gesture){
      point=constrain(point);
      gesture.x=point.x;gesture.y=point.y;
      gesture.clientX=gesture.lastClientX;gesture.clientY=gesture.lastClientY;
      return;
    }
    if(saved){
      preferred=saved.v===2?{x:clamp(saved.x,0,1),y:clamp(saved.y,0,1)}:fractions(constrain({x:saved.x*innerWidth,y:saved.y*innerHeight}));
      saved=null;
    }
    point=constrain({x:bounds.minX+preferred.x*(bounds.maxX-bounds.minX),y:bounds.minY+preferred.y*(bounds.maxY-bounds.minY)});
  }
  function paint(){
    frame=null;refreshLayout();
    b.style.transform='translate3d('+point.x.toFixed(2)+'px,'+point.y.toFixed(2)+'px,0)';
    b.style.visibility='';
  }
  function schedulePaint(){if(frame===null)frame=requestAnimationFrame(paint)}
  function move(event){
    if(!gesture||event.pointerId!==gesture.id)return;
    refreshLayout();
    gesture.lastClientX=event.clientX;gesture.lastClientY=event.clientY;
    const dx=event.clientX-gesture.clientX,dy=event.clientY-gesture.clientY;
    if(!gesture.dragged&&Math.hypot(dx,dy)<=7)return;
    if(!gesture.dragged){gesture.dragged=true;suppressClick=true;b.classList.add('is-dragging');root.classList.add('sf-pointer-dragging')}
    point=constrain({x:gesture.x+dx,y:gesture.y+dy});
    schedulePaint();
  }
  function finish(event,cancelled=false){
    if(!gesture||(event&&event.pointerId!==gesture.id))return;
    if(event&&!cancelled)move(event);
    const ended=gesture;gesture=null;
    b.classList.remove('is-dragging');
    root.classList.remove('sf-pointer-dragging');
    if(ended.dragged){
      preferred=fractions(point);
      writeStored('sf-ybot-pos',JSON.stringify({v:2,x:preferred.x,y:preferred.y}));
    }
    if(ended.dragged||cancelled)suppressClick=true;
    try{if(b.hasPointerCapture?.(ended.id))b.releasePointerCapture(ended.id)}catch{}
  }
  function layoutChanged(){
    layoutPending=true;schedulePaint();
  }
  b.addEventListener('pointerdown',event=>{
    if(event.button!==0||event.isPrimary===false||gesture)return;
    refreshLayout();suppressClick=false;
    gesture={id:event.pointerId,clientX:event.clientX,clientY:event.clientY,lastClientX:event.clientX,lastClientY:event.clientY,x:point.x,y:point.y,dragged:false};
    try{b.setPointerCapture(event.pointerId)}catch{}
  });
  window.addEventListener('pointermove',move,{passive:true});
  window.addEventListener('pointerup',event=>finish(event));
  window.addEventListener('pointercancel',event=>finish(event,true));
  b.addEventListener('lostpointercapture',event=>finish(event,true));
  window.addEventListener('blur',()=>finish(null,true));
  b.addEventListener('dragstart',event=>event.preventDefault());
  b.addEventListener('click',event=>{
    if(suppressClick&&(event.detail>0||event.pointerType)){suppressClick=false;event.preventDefault();event.stopPropagation();return}
    suppressClick=false;
    if(typeof window.openAiModal==='function')window.openAiModal();
    else{const url=new window.URL('./index.html',location.href);url.searchParams.set('open','ai');url.searchParams.set('lang',root.lang||'uz');location.assign(url.href)}
  });
  window.addEventListener('resize',layoutChanged);
  window.addEventListener('orientationchange',layoutChanged);
  window.addEventListener('load',layoutChanged,{once:true});
  window.visualViewport?.addEventListener('resize',layoutChanged);
  window.visualViewport?.addEventListener('scroll',layoutChanged);
  schedulePaint();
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
      if(i===3){button.removeAttribute('onclick');button.onclick=()=>window.ShifoNews?window.shifoOpenPanel('news'):go('./free-home.html','sfnews','1')}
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
})();

/* V38: dismiss overlays in their current context and keep detail Back on the catalogue. */
(()=>{
  const detail=document.getElementById('detailModal');
  if(!detail)return;
  const root=document.documentElement;
  const services=new Set(['laboratory','jobs','home','care','checkup','body','wellness','support','steps','notice','navigator','profile','ai','sos','family','news','about','nearby']);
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
