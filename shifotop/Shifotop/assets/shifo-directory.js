// Public contact directory. A source check is not an affiliation or a booking.
const ShifoDirectory = (() => {
  const reviewed = '2026-12-31';
  const ministry = 'https://gov.uz/oz/ssv/sections/view/3400';
  const swiss = 'https://www.analizy.uz/';
  const city = 'Toshkent sh.';
  const label = (uz, ru, en) => ({uz,ru,en});
  const clinic = label('Klinika','Клиника','Clinic');
  const hospital = label('Shifoxona','Больница','Hospital');
  const center = label('Ko‘p tarmoqli tibbiyot markazi','Многопрофильный медицинский центр','Multidisciplinary medical center');
  const providers = [
    ['akfa','AKFA Medline',city,'Olmazor','Kichik Halqa yo‘li, 5A','712033003','https://akfamedline.com/uz',hospital],
    ['tic','Tashkent International Clinic',city,'Mirobod','Sarikul, 38','781201144','https://www.tashclinic.org/en/medical/doctors',clinic],
    ['labzak','Medion Labzak 24/7',city,'Shayxontohur','Labzak, 18','555180004','https://medion.uz/en/branches/medion-labzak-24-7',clinic],
    ['family','Medion Family Hospital',city,'Shayxontohur','Istirohat, 258','555881571','https://medion.uz/uz/branches/medion-family-hospital',hospital],
    ['innovation','Medion Innovation',city,'Shayxontohur','Abdulla Qodiriy, 39/1','555881572','https://medion.uz/ru/branches',clinic],
    ['sam','Samarqand viloyati ko‘p tarmoqli tibbiyot markazi','Samarqand','Samarqand sh.','Mirzo Ulug‘bek, 70','782100081',ministry,center],
    ['and','Andijon viloyati bolalar ko‘p tarmoqli tibbiyot markazi','Andijon','Andijon sh.','Furqat, 5','742286030',ministry,label('Bolalar shifoxonasi','Детская больница','Children’s hospital')],
    ['nav','Navoiy viloyati ko‘p tarmoqli tibbiyot markazi','Navoiy','Navoiy sh.','Janubiy, 3A','792204137',ministry,center],
    ['nam','Namangan viloyati ko‘p tarmoqli tibbiyot markazi','Namangan','Namangan sh.','N. Namangoniy, 9','692230820',ministry,center],
    ['sur','Surxondaryo viloyati ko‘p tarmoqli tibbiyot markazi','Surxondaryo','Termiz sh.','Salomatlik, 2','762237408',ministry,center],
    ['sir','Sirdaryo viloyati tibbiy diagnostika markazi','Sirdaryo','Guliston sh.','I. Karimov, 12A','672251494',ministry,label('Diagnostika markazi','Диагностический центр','Diagnostic center')],
    ['xor','Ko‘z mikroxirurgiyasi markazi · Xorazm filiali','Xorazm','Urganch sh.','Y. Bobojonov, 2','622281008',ministry,label('Oftalmologiya','Офтальмология','Ophthalmology')]
  ];
  const clinics = providers.map(([key,name,region,district,address,local,url,specialty]) =>
    ({id:'org-'+key,name,region,district,address,phone:'+998'+local,url,specialty,reviewed}));
  const doctors = [];
  function doctor(key, name, uz, ru, en, years) {
    const org = clinics.find(x=>x.id==='org-'+key);
    const id = 'doc-'+key+'-'+name.toLowerCase().replace(/ +/g,'-');
    const exp = years ? label(years+' yil',years+' г.',years+' yrs') : '';
    doctors.push({...org,id,name,exp,facility:org.name,facilityId:org.id,specialty:label(uz,ru,en)});
  }
  // Experience for the first six clinicians is listed at https://akfamedline.com/uz/doctors/all/1
  doctor('akfa','Kovalev Yuriy Anatolyevich','Interventsion kardiolog','Интервенционный кардиолог','Interventional cardiologist',31);
  doctor('akfa','Djafarov Saidamir Muradovich','Interventsion kardiolog','Интервенционный кардиолог','Interventional cardiologist',14);
  doctor('akfa','Nasretdinova Sayyora Batirovna','Pediatr','Педиатр','Pediatrician',5);
  doctor('akfa','Tursunova Nigora Turgunovna','Terapevt','Терапевт','General physician',40);
  doctor('akfa','Fayziyev Bunyod Raxmatullayevich','UZI mutaxassisi','Врач УЗИ','Ultrasound specialist',11);
  doctor('akfa','Rasuleva Taxmina Abdualiyevna','Endokrinolog','Эндокринолог','Endocrinologist',15);
  doctor('akfa','Alimov Ilhom Alimjanovich','Qon tomir jarrohi','Сосудистый хирург','Vascular surgeon');
  doctor('akfa','Usmanova Nilufar Abdusaidovna','Otorinolaringolog (LOR)','Оториноларинголог (ЛОР)','ENT specialist');
  doctor('akfa','Axmedova Dilafruz Shovkatovna','UZI mutaxassisi','Врач УЗИ','Ultrasound specialist');
  doctor('akfa','Shaumarov Zavkiy Faxriddinovich','Pulmonolog','Пульмонолог','Pulmonologist');
  doctor('akfa','Kamalova Dilbar Kabilovna','Revmatolog','Ревматолог','Rheumatologist');
  doctor('akfa','Valiyeva Fotima Alisherovna','Oftalmolog','Офтальмолог','Ophthalmologist');
  doctor('akfa','Madrimov Mansurbek Ibragimovich','Anesteziolog','Анестезиолог','Anesthesiologist');
  doctor('akfa','Mannonov Shaxzod Shavkatovich','Stomatolog','Стоматолог','Dentist');
  doctor('akfa','Axmedova Feruza Shorasulovna','Dietolog','Диетолог','Dietitian');
  doctor('akfa','Maxmudova Kristina Adiljanova','Allergolog','Аллерголог','Allergist');
  doctor('akfa','Abdusattorova Oqila Mansurovna','Onkolog-mammolog','Онколог-маммолог','Breast oncologist');
  doctor('akfa','Azimov Aziz Ulugbekovich','Kardiolog','Кардиолог','Cardiologist');
  doctor('tic','Inom Tashmatov','Oilaviy shifokor','Семейный врач','Family physician','30+');
  doctor('tic','Eldar Rakhimov','Jarrohlik va urologiya','Хирургия и урология','Surgery and urology','40+');
  doctor('tic','Dmitriy Khegay','Terapevt','Терапевт','General physician','20+');
  doctor('tic','Evgeniya Kim','Oilaviy shifokor, pediatr','Семейный врач, педиатр','Family physician, pediatrician');
  doctor('tic','Nikita Muravev','Oilaviy shifokor','Семейный врач','Family physician');
  doctor('tic','Kamila Shadieva','Dermatolog','Дерматолог','Dermatologist');
  doctor('tic','Shohida Hadirova','Oftalmolog','Офтальмолог','Ophthalmologist');
  doctor('tic','Eunbi Seo','Akupunktura mutaxassisi','Иглорефлексотерапевт','Acupuncturist');
  doctor('tic','Farkhod Shoyunusov','Sport shifokori','Врач спортивной медицины','Sports medicine physician');
  doctor('tic','Nargis Kurmukova','Akusher-ginekolog, UZI mutaxassisi','Акушер-гинеколог, врач УЗИ','OB-GYN, ultrasound specialist');
  doctor('tic','Mokhira Mahmudova','Stomatolog','Стоматолог','Dentist');
  doctor('tic','Nargiza Esanboeva','Stomatolog','Стоматолог','Dentist');

  // Swiss Lab publishes a central phone number for its collection offices.
  const labs = [
    ['kadyshevo','Yashnobod','Sh. Valixonov, 2, 2-xonadon'],
    ['qushbegi','Yakkasaroy','Qushbegi, 11B'],
    ['yunusota','Yunusobod','Yunusobod 17-mavze, 25B'],
    ['bogishamol','Yunusobod','Bog‘ishamol, 21'],
    ['sergeli','Sergeli','Sergeli VIII-A, 12'],
    ['chilonzor','Chilonzor','Chilonzor 5-mavze, 29'],
    ['otchopar','Yunusobod','Otchopar, 62'],
    ['chinobod','Yunusobod','Chinobod, 183'],
    ['yangibog','Yunusobod','Yunusobod 13-mavze, 20A'],
    ['jarariq','Shayxontohur','Pushtibog‘, 8'],
    ['foziltepa','Uchtepa','Foziltepa, 40'],
    ['quruvchi','Sergeli','Quruvchi, 6A'],
    ['husniobod','Yunusobod','Yunusobod 2-mavze, 22/31'],
    ['sergeli2','Sergeli','Sergeli 2-mavze, 58'],
    ['ganga','Olmazor','Abdulla Qodiriy, 1A/7'],
    ['mirobod','Mirobod','Chimkent, 1'],
    ['samarqand','Samarqand sh.','Navoiy Shoh, 1','Samarqand'],
    ['central','Samarqand sh.','Mirzo Ulug‘bek, 35A, 1-xonadon','Samarqand'],
    ['guliston','Guliston sh.','Birlashgan Shoh, 1','Sirdaryo'],
    ['angren','Angren','Navoiy, 3/2-mavze','Toshkent vil.']
  ].map(([key,district,address,region=city])=>({
    id:'lab-'+key,name:'Swiss Lab',region,district,address,phone:'+998712076556',url:swiss,reviewed,
    specialty:label('Tahlil topshirish punkti','Пункт сдачи анализов','Sample collection office')
  }));

  const words = {
    source: label('Rasmiy manba','Официальный источник','Official source'),
    map: label('Xarita','Карта','Map'),
    fav: label('Saralanganlar','Избранное','Favorites'),
    contact: label('Muassasa telefoni','Телефон учреждения','Facility phone'),
    hotline: label('Yagona aloqa markazi','Единый контакт-центр','Central call center'),
    check: label('Qabul vaqtini telefon orqali aniqlang.','Уточните время приёма по телефону.','Call to confirm availability.'),
    labs: label('Tahlil topshirish punktlari','Пункты сдачи анализов','Sample collection offices'),
    info: label('Kerakli tahlil va ish vaqtini oldindan aniqlang.','Уточните доступность анализа и часы работы заранее.','Call ahead to check tests and opening hours.'),
    find: label('Shahar, tuman yoki ko‘cha','Город, район или улица','City, district or street'),
    guide: label('Tahlillar qo‘llanmasi','Справочник анализов','Test guide'),
    empty: label('Mos manzil topilmadi.','Адрес не найден.','No matching locations.'),
    approved: label('Tasdiqlangan ariza','Одобренная заявка','Approved listing'),
    team: label('Shifokorlar','Врачи','Doctors')
  };
  const word = key => getLocalizedText(words[key]);
  const norm = value => String(value || '').toLowerCase().replace(/[‘’ʻʼ'`]/g,'').replace(/[.,-]/g,' ').trim();
  function matches(row,query) {
    const all = [row.name,row.specialty,row.facility,row.address,row.region,row.district,row.phone]
      .flatMap(v=>v && typeof v==='object'?Object.values(v):[v]);
    const text = norm(all.join(' '));
    return norm(query).split(/\s+/).every(token=>text.includes(token));
  }
  function card(row,type,detail=false) {
    const e=escapeHtml, isLab=type==='labs';
    const name=getLocalized(row.name);
    const address=[row.region,row.district,row.address].filter(Boolean).map(getLocalizedText).join(', ');
    const map='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(address+', Uzbekistan');
    const phone=String(row.phone || '').replace(/[^+0-9]/g,'');
    const formatted=phone.replace(/^(\+998)(\d\d)(\d{3})(\d\d)(\d\d)$/,'$1 $2 $3 $4 $5');
    const saved=!isLab && favorites.includes(row.id);
    const team=detail && type==='clinics' ? doctors.filter(d=>d.facilityId===row.id) : [];
    const key=e(row.id);
    const title=detail||isLab?name:'<button class="sd-name" type="button" data-sd-view="'+key+'">'+name+'</button>';
    return '<article class="sd-card" data-sd-id="'+key+'">'+
      (!isLab&&!detail?'<button class="sd-fav" type="button" data-sd-save="'+key+'" aria-label="'+word('fav')+'" aria-pressed="'+saved+'">'+(saved?'♥':'♡')+'</button>':'')+
      '<span class="sd-type">'+getLocalized(row.specialty)+'</span><h3>'+title+'</h3>'+
      (row.facility?'<strong>'+e(row.facility)+'</strong>':'')+
      (row.exp?'<span>'+getLocalized(row.exp)+'</span>':'')+
      '<span>'+e(address)+'</span>'+
      (detail && row.bio?'<span>'+getLocalized(row.bio)+'</span>':'')+
      '<div class="sd-bottom"><small>'+word(isLab?'hotline':'contact')+'</small><div class="sd-links">'+
      (/^\+998\d{9}$/.test(phone)?'<a class="sd-call" href="tel:'+phone+'">'+formatted+'</a>':'')+
      (address?'<a href="'+e(map)+'" target="_blank" rel="noopener noreferrer">'+word('map')+' ↗</a>':'')+
      '</div><small>'+(row.url?'<a target="_blank" rel="noopener noreferrer" href="'+e(row.url)+'">'+word('source')+' ↗</a> · <time datetime="'+row.reviewed+'">31.12.2026</time>':word('approved'))+'</small></div>'+
      (detail?'<span>'+word('check')+'</span>':'')+
      (team.length?'<strong>'+word('team')+'</strong>'+team.map(d=>'<button type="button" class="sd-member" data-sd-doctor="'+d.id+'">'+e(d.name)+' · '+getLocalized(d.specialty)+'</button>').join(''):'')+
      '</article>';
  }
  function labList(query) {
    const rows=labs.filter(x=>matches(x,query));
    return rows.length ? rows.map(x=>card(x,'labs')).join(''):'<p role="status">'+word('empty')+'</p>';
  }
  function labPanel(query) {
    return '<section class="sf-panel"><h3>'+word('labs')+'</h3><p>'+word('info')+'</p>'+
      '<div class="sf-field"><input id="sdLabQuery" type="search" maxlength="200" placeholder="'+word('find')+'" aria-label="'+word('find')+'" value="'+escapeHtml(query)+'"></div>'+
      '<div id="sdLabs">'+labList(query)+'</div></section>';
  }
  function bind() {
    document.getElementById('contentGrid')?.addEventListener('click',event=>{
      const button=event.target.closest('button');
      if(!button)return;
      const {sdView,sdSave}=button.dataset;
      if(sdView)openDetailModal(currentTab,sdView);
      if(sdSave){
        toggleFav(sdSave);
        const saved=favorites.includes(sdSave);
        button.setAttribute('aria-pressed',String(saved));
        button.textContent=saved?'♥':'♡';
      }
    });
    document.getElementById('detailContentContainer')?.addEventListener('click',event=>{
      const id=event.target.closest('[data-sd-doctor]')?.dataset.sdDoctor;
      if(id)openDetailModal('doctors',id);
    });
  }
  function addApproved(list,record) {
    if(!record || !/^[\w-]+$/.test(record.id) || !getLocalizedText(record.name))return;
    const digits=String(record.phone||'').replace(/\D/g,'');
    if(!/^(998)?\d{9}$/.test(digits))return;
    const phone='+998'+digits.slice(-9);
    if(list.some(x=>x.id===record.id || (norm(getLocalizedText(x.name))===norm(getLocalizedText(record.name)) && x.phone===phone)))return;
    const {id,name,address,region,district,specialty,bio,exp}=record;
    list.push({id,name,address,region,district,specialty,bio,exp,phone,source:'approved'});
  }
  return {doctors,clinics,labs,bind,card,word,matches,labList,labPanel,addApproved};
})();
