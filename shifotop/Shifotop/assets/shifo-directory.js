// Public contact directory. A source check is not an affiliation or a booking.
const ShifoDirectory = (() => {
  const reviewed = '2026-12-31';
  // Review backend v2 is enabled ONLY after SQL migration and cross-user RLS audit.
  // Default keeps current reviews and historical content working without disruption.
  const reviewQuery=()=>window.SHIFOTOP_REVIEWS_BACKEND==='v2'
    ? supabaseClient.from('shifotop_public_reviews') : supabaseClient.from('reviews');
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

  // Profiles checked against each linked provider. Keep identifiers independent of translations.
  const pharmacyURL='https://oxymed.uz/stores/tashkent';
  const pharmacies=[
    ['57-1','Yunusobod','11-mavze, 2-uy, 100-xonadon','712202003','08:00–22:00'],
    ['45',"Mirzo Ulug'bek",'TTZ-1, 21-uy, 3-xonadon','712616068','08:00–21:00'],
    ['49-2',"Mirzo Ulug'bek",'Buyuk Ipak Yo‘li, 139','712687898','08:00–22:00'],
    ['15-1','Olmazor','Qoraqamish 2/4, Qoraqamish 4-ko‘chasi, 8A','712292112','24/7'],
    ['223',"Mirzo Ulug'bek",'Bahor MFY, Mirzo Ulug‘bek ko‘chasi, 122-uy, 3-xonadon','712731300','08:00–22:00'],
    ['211','Mirobod','Amir Temur, 43-uy, 2-xonadon','712332022','08:00–22:00'],
    ['218','Chilonzor','Kichik Halqa yo‘li, 39','712796159','08:00–22:00'],
    ['210','Yakkasaroy','Sarabuston, 3A','712561881','08:00–22:00']
  ].map(([number,district,address,phone,hours])=>({
    id:'ph-oxy-'+number,name:'OXYmed №'+number.replace('-','/'),region:city,district,address,phone:'+998'+phone,
    specialty:label('Dorixona','Аптека','Pharmacy'),hours,url:pharmacyURL,reviewed,
    contactName:'OXYmed',instagram:'oxymed.uz',telegram:'oxymedgo_support'
  }));
  const setProfile=(name,fields)=>Object.assign([...doctors,...clinics].find(x=>x.name===name),fields);
  const akfaURL='https://www.akfamedline.com/uz/doctors/';
  for(const d of doctors)if(d.facilityId==='org-akfa')d.url=akfaURL+'all/1';
  setProfile('Kovalev Yuriy Anatolyevich',{
    url:akfaURL+'details/eac59ee4-f5bd-4c50-970a-6ef67a087ddc',
    bio:label('Yurak va qon tomirlarida endovaskulyar muolajalar o‘tkazadi.','Проводит эндоваскулярные вмешательства на сердце и сосудах.','Performs endovascular procedures on the heart and blood vessels.')
  });
  setProfile('Djafarov Saidamir Muradovich',{
    url:akfaURL+'details/0a71f4a3-8eef-4ff1-8197-454cdd654f92',
    bio:label('Koronar angiografiya va tomirlarni stentlash bilan shug‘ullanadi.','Проводит коронарографию и стентирование сосудов.','Performs coronary angiography and vascular stenting.'),
    history:label('2018-yildan AKFA Medline’da ishlaydi. 2025-yildan Central Asian University’da dars beradi.','С 2018 года работает в AKFA Medline. С 2025 года преподаёт в Central Asian University.','Joined AKFA Medline in 2018 and has taught at Central Asian University since 2025.')
  });
  const additional=[
    ['kardiolog','Azimov Aziz Ulugbekovich',[['Alieva Zuhra Hamidovna',16],['Tojikulov Bobir Hasanovich',15],['Aminov Sanjar Abduazimovich',19]]],
    ['oftalmolog','Valiyeva Fotima Alisherovna',[['Alieva Maxiryam Tohirovna',19],['Nabiyeva Dildora Ibragimovna',39],['Mamatov Jamshid Furqatovich',9]]],
    ['terapevt','Tursunova Nigora Turgunovna',[['Vahidova Surayyo Burievna',43],['Nuredinov Kamoliddin Jamaloddinovich',17]]],
    ['uzi-spetsialist','Fayziyev Bunyod Raxmatullayevich',[['Mirzayeva Nigora Talatovna',37]]],
    ['vrach-pediatr','Nasretdinova Sayyora Batirovna',[['Alimov Ahror Abdurasulovich',12],['Azizova Gulnoza Kamoliddinovna',9]]]
  ];
  for(const [slug,peer,rows] of additional){
    const {uz,ru,en}=doctors.find(d=>d.name===peer).specialty;
    for(const [name,years] of rows){
      doctor('akfa',name,uz,ru,en,years);
      doctors.at(-1).url=(slug==='vrach-pediatr'?akfaURL.replace('/uz/','/ru/'):akfaURL)+slug+'/1';
    }
  }
  for(const [name,years,path] of [
    ['Azimov Aziz Ulugbekovich',14,'kardiolog'],['Valiyeva Fotima Alisherovna',16,'oftalmolog'],
    ['Axmedova Dilafruz Shovkatovna',16,'uzi-spetsialist'],['Mannonov Shaxzod Shavkatovich',4,'stomatolog']
  ])setProfile(name,{exp:label(years+' yil',years+' г.',years+' yrs'),url:akfaURL+path+'/1'});
  // The clinic's doctors page links each portrait by name.
  setProfile('Inom Tashmatov',{images:['https://back.tashclinic.org/media/doctors/Dr_Inom_Tashmatov_Medical_Director.webp']});
  setProfile('Eldar Rakhimov',{images:['https://back.tashclinic.org/media/doctors/Dr_Eldar_Rakhimov_Family_Physician.webp']});
  setProfile('Dmitriy Khegay',{images:['https://back.tashclinic.org/media/doctors/IMG_9454_comp.webp']});
  setProfile('Evgeniya Kim',{images:['https://back.tashclinic.org/media/doctors/IMG_9787_comp.webp']});
  setProfile('Nikita Muravev',{images:['https://back.tashclinic.org/media/doctors/IMG_0037_comp.webp']});
  setProfile('Kamila Shadieva',{images:['https://back.tashclinic.org/media/doctors/IMG_9625_comp.webp']});
  setProfile('Shohida Hadirova',{images:['https://back.tashclinic.org/media/doctors/IMG_9283_comp.webp']});
  setProfile('Eunbi Seo',{images:['https://back.tashclinic.org/media/doctors/Seo_Enbi_2.webp']});
  setProfile('Farkhod Shoyunusov',{images:['https://back.tashclinic.org/media/doctors/IMG_9525_comp.webp']});
  setProfile('Nargis Kurmukova',{images:['https://back.tashclinic.org/media/doctors/IMG_9869_comp.webp']});
  setProfile('Mokhira Mahmudova',{images:['https://back.tashclinic.org/media/doctors/Dr_Mokhira_Makhmudova_Dentist.webp']});
  setProfile('Nargiza Esanboeva',{images:['https://back.tashclinic.org/media/doctors/Dr_Nargiza_Esanboyeva_Dentist_Tashkent_Clinic.webp']});
  setProfile('Inom Tashmatov',{bio:label('Shoshilinch yordam, ambulator jarrohlik va UZI yo‘nalishlarida ishlaydi.','Оказывает неотложную помощь, проводит амбулаторные операции и УЗИ.','Works in urgent care, outpatient surgery and ultrasound diagnostics.')});
  setProfile('Eldar Rakhimov',{bio:label('Jarrohlik va urologiya bilan birga jarohatlar va shoshilinch holatlar bo‘yicha ham ishlaydi.','Помимо хирургии и урологии занимается травмами и неотложной помощью.','His practice also covers trauma and emergency care.')});
  setProfile('Dmitriy Khegay',{bio:label('Ichki kasalliklar va yurak faoliyati diagnostikasiga ixtisoslashgan.','Специализируется на внутренних болезнях и функциональной диагностике в кардиологии.','Specializes in internal medicine and cardiac functional diagnostics.')});
  setProfile('AKFA Medline',{instagram:'akfamedline',telegram:'akfamedlinehospital'});
  setProfile('Tashkent International Clinic',{telegram:'tashclinic_bot',hours:label('Du–Sh 08:30–20:30','Пн–Сб 08:30–20:30','Mon–Sat 08:30–20:30')});
  const medion={instagram:'medionuz',telegram:'medionuz',contactName:'Medion'};
  setProfile('Medion Labzak 24/7',{...medion,hours:'24/7',images:[
    "https://medion.uz/static/uploads/branches/medion-labzak-969c0bfc.webp",
    "https://medion.uz/static/uploads/branches/medion-labzak-reception-4e03968f.webp",
    "https://medion.uz/static/uploads/branches/medion-labzak-hall-772ab00b.webp",
    "https://medion.uz/static/uploads/branches/medion-labzak-corridor-511b066d.webp",
    "https://medion.uz/static/uploads/branches/medion-labzak-entrance-f71dae50.webp"
],
    bio:label('Shifokor qabuli, laboratoriya, MRT va KT bir binoda.','Приём врачей, анализы, МРТ и КТ в одном здании.','Consultations, lab tests, MRI and CT are available on site.')});
  setProfile('Medion Family Hospital',{...medion,images:['https://medion.uz/static/uploads/branches/medion-family-hall-05c4b69f.webp'],
    bio:label('Jarroh maslahati, endoskopiya, diagnostika va operatsiyalar.','Консультации хирурга, эндоскопия, диагностика и операции.','Surgical consultations, endoscopy, diagnostic imaging and surgery.')});
  setProfile('Medion Innovation',{...medion,images:["https://medion.uz/static/uploads/branches/medion-innovation-3786aa56.webp","https://medion.uz/static/uploads/branches/medion-innovation-cardiologists-92751ab0.webp"],url:'https://medion.uz/en/branches/medion-innovation',
    bio:label('Yurak tekshiruvlari, koronar angiografiya va kardiojarrohlik.','Обследования сердца, коронарография и кардиохирургия.','Cardiac testing, coronary angiography and heart surgery.')});
  for(const lab of labs)Object.assign(lab,{instagram:'analizyswisslab',telegram:'KDL_SWISSLAB_bot',contactName:'Swiss Lab'});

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
  const copy={
    about:label('Haqida','О профиле','About'),
    work:label('Ish joyi','Место работы','Workplace'),
    experience:label('Tajriba','Стаж','Experience'),
    career:label('Mehnat faoliyati','Опыт работы','Work history'),
    hours:label('Ish vaqti','Часы работы','Hours'),
    address:label('Manzil','Адрес','Address'),
    similar:label('Shu yo‘nalishdagi mutaxassislar','Специалисты того же профиля','More specialists in this field'),
    related:label('Boshqa manzillar','Другие адреса','Other locations'),
    reviews:label('Izohlar va baholar','Отзывы и оценки','Reviews and ratings'),
    emptyReviews:label('Hozircha izoh yo‘q.','Пока нет отзывов.','No reviews yet.'),
    loading:label('Izohlar yuklanmoqda…','Загрузка отзывов…','Loading reviews…'),
    failed:label('Izohlarni yuklab bo‘lmadi.','Не удалось загрузить отзывы.','Could not load reviews.'),
    retry:label('Qayta yuklash','Обновить','Reload'),
    score:label('Bahongiz','Ваша оценка','Your rating'),
    author:label('Ko‘rinadigan ism yoki taxallus','Имя или псевдоним','Public name or nickname'),
    note:label('Izohni boshqalar ham ko‘rishi serverdagi ruxsatga bog‘liq. Telefon raqami va tibbiy ma’lumot yozmang.','Видимость отзыва для других зависит от разрешений сервера. Не указывайте телефон и медицинские сведения.','Public review visibility depends on server permissions. Do not include phone numbers or health details.'),
    body:label('Fikringiz','Ваш отзыв','Your review'),
    send:label('Izohni chop etish','Опубликовать отзыв','Publish review'),
    invalid:label('Ism, baho va izohni kiriting.','Введите имя, оценку и отзыв.','Enter your name, rating and review.'),
    login:label('Izoh yozish uchun hisobingizga kiring.','Войдите, чтобы оставить отзыв.','Sign in to post a review.'),
    saved:label('Izoh qabul qilindi. Ommaga chiqishi bazadagi ruxsat va moderatsiyaga bog‘liq.','Отзыв принят. Публикация зависит от разрешений и модерации.','Review received. Visibility depends on database permissions and moderation.'),
    error:label('Izoh saqlangani tasdiqlanmadi. Izohlarni yangilab tekshiring.','Сохранение не подтверждено. Обновите отзывы.','Save unconfirmed. Reload reviews to check.'),
    sending:label('Saqlanmoqda…','Сохранение…','Saving…'),
    more:label('Yana ko‘rish','Показать ещё','Show more'),
    gallery:label('Suratlar','Фотографии','Photos'),
    photoPending:label('Haqiqiy suratlar hali yuklanmagan (0/5)','Подлинные фотографии пока не загружены (0/5)','Verified photos have not been uploaded yet (0/5)')
  };
  const tr=k=>getLocalizedText(copy[k]);
  const field=(k,v)=>v?'<div><b>'+tr(k)+'</b><p>'+getLocalized(v)+'</p></div>':'';
  function photos(row){
    const urls=Array.isArray(row.images)?row.images:[];
    const valid=urls.filter(s=>typeof s==='string' && !/unsplash\.com/i.test(s) &&
      (/^https:\/\/[a-z0-9.-]+\//i.test(s)||/^data:image\/(?:png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(s)));
    return [...new Set(valid)].slice(0,5);
  }
  function gallery(row){
    const images=photos(row);
    if(!images.length)return '<div class="sd-photos-empty" role="status"><span class="sd-photo-placeholder" aria-hidden="true">▧</span><span>'+tr('photoPending')+'</span></div>';
    return '<div class="sd-photos" role="region" tabindex="0" aria-label="'+tr('gallery')+'">'+images.map((url,i)=>
      '<figure><img referrerpolicy="no-referrer" '+(i?'loading="lazy"':'')+' src="'+escapeHtml(url)+'" alt="'+getLocalized(row.name)+' · '+(i+1)+'">'+
      (images.length>1?'<figcaption>'+(i+1)+' / '+images.length+'</figcaption>':'')+'</figure>').join('')+'</div>';
  }
  function social(row){
    const network=(key,host,title,pattern)=>{
      const handle=String(row[key]||'').trim().replace(/^@/,'').replace(/^https?:\/\/(?:www\.)?(?:instagram\.com|t\.me)\//i,'').replace(/\/$/,'');
      if(!pattern.test(handle)||handle.includes('..')||handle.startsWith('.'))return '';
      return '<a target="_blank" rel="noopener noreferrer" href="https://'+host+'/'+handle+'">'+title+' ↗</a>';
    };
    const links=network('instagram','www.instagram.com','Instagram',/^[a-z0-9_.]{1,30}$/i)+network('telegram','t.me','Telegram',/^[a-z0-9_]{4,32}$/i);
    return links?'<div><b>'+getLocalized(row.contactName||row.name)+'</b><div class="sd-links">'+links+'</div></div>':'';
  }
  function specialties(d){
    return norm(d.specialty?.uz||getLocalizedText(d.specialty)).split(/,\s*| va /).map(s=>s.trim().replace(/^interventsion kardiolog$/,'kardiolog')).filter(Boolean);
  }
  function related(row,type){
    const tags=specialties(row);
    const others=sampleData[type].filter(d=>String(d.id)!==String(row.id) &&
      (type!=='doctors'||specialties(d).some(s=>tags.includes(s))));
    return others.sort((a,b)=>Number(b.district===row.district)-Number(a.district===row.district)||
      Number(b.region===row.region)-Number(a.region===row.region)).slice(0,3);
  }
  function reviewBlock(){
    const stars=[1,2,3,4,5].map(n=>'<label><input type="radio" required name="rating" value="'+n+'" aria-label="'+n+' / 5"><span aria-hidden="true">★</span></label>').join('');
    return '<section class="sd-reviews"><h3>'+tr('reviews')+'</h3><div class="sd-score" aria-live="polite"></div>'+
      '<div class="sd-posts"></div><button type="button" class="sd-more" hidden>'+tr('more')+'</button>'+
      '<button type="button" class="sd-reload">'+tr('retry')+'</button>'+
      '<form><fieldset><legend>'+tr('score')+'</legend><div class="sd-stars">'+stars+'</div></fieldset>'+
      '<label>'+tr('author')+'<input name="author" required maxlength="60" autocomplete="off"></label>'+
      '<label>'+tr('body')+'<textarea required maxlength="1500" rows="3" name="body"></textarea></label>'+
      '<small>'+tr('note')+'</small><button type="submit">'+tr('send')+'</button><p role="status"></p></form></section>';
  }
  function profile(row,type){
    const isDoctor=type==='doctors',isLab=type==='labs',e=escapeHtml;
    const address=[row.region,row.district,row.address].map(getLocalizedText).filter(Boolean).join(', ');
    const q=encodeURIComponent(address+', Uzbekistan');
    // A single address action opens the Yandex map/navigation handler.
    // Exact coordinates may be supplied later by a verified provider.
    const yandex='https://yandex.uz/maps/?rtext=~'+q+'&rtt=auto';
    const phone=String(row.phone||'').replace(/[^+0-9]/g,'');
    const fmt=phone.replace(/^(\+998)(\d\d)(\d{3})(\d\d)(\d\d)$/,'$1 $2 $3 $4 $5');
    const facility=isDoctor?sampleData.clinics.find(x=>x.id===row.facilityId):null;
    const team=type==='clinics'?sampleData.doctors.filter(x=>x.facilityId===row.id):[];
    const button=(d,group)=>'<button type="button" class="sd-member" '+(group==='doctors'?'data-sd-doctor ':'')+'data-sd-group="'+group+'" data-sd-view="'+e(d.id)+'"><strong>'+getLocalized(d.name)+'</strong><br>'+getLocalized(group==='doctors'?d.specialty:d.address)+' ›</button>';
    const alternatives=related(row,type);
    const place=[row.district,row.region].map(getLocalizedText).filter(Boolean).join(', ');
    const shortBio=isLab?words.info:[getLocalizedText(row.specialty),getLocalizedText(row.facility),place].filter(Boolean).join(' · ');
    return '<article class="sd-card sd-profile">'+gallery(row)+
      '<header><span class="sd-type">'+getLocalized(row.specialty)+'</span><h2>'+getLocalized(row.name)+'</h2></header>'+
      field('about',row.bio||shortBio)+field('experience',row.exp)+field('work',row.facility)+
      field('career',row.history)+field('hours',row.hours)+
      '<section class="sd-contact"><b>'+word(isLab?'hotline':'contact')+'</b>'+
      (/^\+998\d{9}$/.test(phone)?'<div class="sd-links"><a class="sd-call" href="tel:'+phone+'">'+fmt+'</a></div>':'')+
      (address?'<b>'+tr('address')+'</b><a class="sd-address-link" target="_blank" rel="noopener noreferrer" aria-label="'+tr('address')+' — Yandex Maps" href="'+e(yandex)+'">'+e(address)+' ↗</a>':'')+
      social(row)+(facility?social(facility):'')+'</section>'+reviewBlock()+
      (alternatives.length?'<h3>'+tr(isDoctor?'similar':'related')+'</h3>'+alternatives.map(d=>button(d,type)).join(''):'')+
      (team.length?'<h3>'+word('team')+'</h3>'+team.map(d=>button(d,'doctors')).join(''):'')+'</article>';
  }
  // One view owns one set of requests. A previous profile cannot overwrite the current one.
  function mount(container,row,type){
    const root=container.querySelector?.('.sd-profile');
    if(!root)return;
    const query=selector=>root.querySelector(selector);
    root.addEventListener('error',event=>{
      const slide=event.target.closest('.sd-photos figure');
      if(!slide)return;
      slide.remove();
      const rest=root.querySelectorAll('figcaption');
      rest.forEach((cap,i)=>cap.textContent=rest.length>1?(i+1)+' / '+rest.length:'');
    },true);
    const rail=query('.sd-photos');
    if(rail?.children.length>1){
      rail.addEventListener('click',()=>{
        const step=rail.clientWidth+8;
        const next=(Math.round(rail.scrollLeft/step)+1)%rail.children.length;
        rail.scrollTo({left:next*step,behavior:'smooth'});
      });
    }
    const form=query('form'),status=query('[role=status]'),score=query('.sd-score'),posts=query('.sd-posts');
    const more=query('.sd-more'),reload=query('.sd-reload');
    const id=String(row.id);
    let request=0;
    const active=()=>root.isConnected && !document.getElementById('detailModal').classList.contains('hidden');
    function renderReviews(rows){
      posts.replaceChildren();
      const entries=rows.filter(r=>Number.isInteger(r.rating)&&r.rating>=1&&r.rating<=5);
      const total=entries.reduce((s,r)=>s+r.rating,0);
      score.textContent=entries.length?'★ '+(total/entries.length).toFixed(1)+' / 5 · '+entries.length:tr('emptyReviews');
      let cursor=0;
      function next(){
        for(const entry of entries.slice(cursor,cursor+10)){
          const article=document.createElement('article'),title=document.createElement('b'),p=document.createElement('p');
          const date=new Date(entry.created_at);
          title.textContent=entry.author+' · '+'★'.repeat(entry.rating)+'☆'.repeat(5-entry.rating)+(isNaN(date)?'':' · '+date.toLocaleDateString(currentLang));
          p.textContent=entry.body;
          article.append(title,p);
          posts.append(article);
          cursor++;
        }
        more.hidden=cursor>=entries.length;
      }
      more.onclick=next;
      next();
    }
    async function read(){
      const token=++request;
      score.textContent=tr('loading');
      reload.disabled=true;
      const rows=[];
      try{
        if(!supabaseClient)throw Error();
        for(;;){
          const {data,error,count}=await reviewQuery().select('author,body,rating,created_at',{count:'exact'})
            .eq('category',type).eq('item_id',id).order('created_at',{ascending:false})
            .range(rows.length,rows.length+199).abortSignal(AbortSignal.timeout(12000));
          if(!active()||token!==request)return;
          if(error||!Array.isArray(data))throw Error();
          rows.push(...data);
          if(!data.length||rows.length>=(count??rows.length))break;
        }
        renderReviews(rows);
      }catch{
        if(active()&&token===request)score.textContent=tr('failed');
      }finally{if(token===request)reload.disabled=false;}
    }
    reload.onclick=read;
    form.onsubmit=async event=>{
      event.preventDefault();
      const submit=query('[type=submit]');
      if(submit.disabled)return;
      const data=new FormData(form),author=data.get('author').trim(),body=data.get('body').trim(),rating=Number(data.get('rating'));
      if(!author||!body||![1,2,3,4,5].includes(rating)){status.textContent=tr('invalid');return;}
      submit.disabled=true;
      status.textContent=tr('sending');
      try{
        if(!supabaseClient)throw Error();
        const {data:auth,error:authError}=await supabaseClient.auth.getUser();
        if(!active())return;
        if(authError||!auth?.user?.id||auth.user.is_anonymous){
          status.textContent=tr('login');
          window.shifoAuthOpen?.();
          return;
        }
        const {error}=await reviewQuery().insert({category:type,item_id:id,author,body,rating})
          .abortSignal(AbortSignal.timeout(15000));
        if(error)throw error;
        if(!active())return;
        form.reset();
        status.textContent=tr('saved');
        await read();
      }catch{status.textContent=tr('error');}
      finally{submit.disabled=false;}
    };
    read();
  }

  function card(row,type,detail=false) {
    if(detail)return profile(row,type);
    const e=escapeHtml, isLab=type==='labs';
    const name=getLocalized(row.name);
    const address=[row.region,row.district,row.address].filter(Boolean).map(getLocalizedText).join(', ');
    const map='https://yandex.uz/maps/?rtext=~'+encodeURIComponent(address+', Uzbekistan')+'&rtt=auto';
    const phone=String(row.phone || '').replace(/[^+0-9]/g,'');
    const formatted=phone.replace(/^(\+998)(\d\d)(\d{3})(\d\d)(\d\d)$/,'$1 $2 $3 $4 $5');
    const saved=!isLab && favorites.includes(row.id);
    const key=e(row.id);
    const title='<button class="sd-name" type="button" data-sd-view="'+key+'">'+name+'</button>';
    return '<article class="sd-card sd-list" data-sd-group="'+type+'" data-sd-id="'+key+'">'+
      (!isLab?'<button class="sd-fav" type="button" data-sd-save="'+key+'" aria-label="'+word('fav')+'" aria-pressed="'+saved+'">'+(saved?'♥':'♡')+'</button>':'')+
      '<span class="sd-type">'+getLocalized(row.specialty)+'</span><h3>'+title+'</h3>'+
      (row.facility?'<strong>'+e(row.facility)+'</strong>':'')+
      (row.exp?'<span>'+getLocalized(row.exp)+'</span>':'')+
      (address?'<a class="sd-address-link" href="'+e(map)+'" target="_blank" rel="noopener noreferrer">'+e(address)+' ↗</a>':'')+
      '<div class="sd-bottom"><small>'+word(isLab?'hotline':'contact')+'</small><div class="sd-links">'+
      (/^\+998\d{9}$/.test(phone)?'<a class="sd-call" href="tel:'+phone+'">'+formatted+'</a>':'')+
      '</div></div>'+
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
    document.addEventListener('click',event=>{
      const button=event.target.closest('button');
      if(button?.dataset.sdSave){
        const id=button.dataset.sdSave;
        toggleFav(id);
        const saved=favorites.includes(id);
        button.setAttribute('aria-pressed',String(saved));
        button.textContent=saved?'♥':'♡';
        return;
      }
      if(event.target.closest('a') || (button&&!button.dataset.sdView))return;
      const target=event.target.closest('[data-sd-group]');
      if(!target)return;
      const id=target.dataset.sdView||target.dataset.sdId;
      if(id)openDetailModal(target.dataset.sdGroup,id);
    });
    document.addEventListener('keydown',event=>{
      if(event.key!=='Escape'||document.getElementById('shifoAuthModal')?.classList.contains('open'))return;
      if(!document.querySelector('#detailModal:not(.hidden) .sd-profile'))return;
      event.preventDefault();
      event.stopImmediatePropagation();
      closeDetailModal();
    },true);
  }
  function addApproved(list,record) {
    if(!record || !/^[\w-]+$/.test(record.id) || !getLocalizedText(record.name))return;
    const digits=String(record.phone||'').replace(/\D/g,'');
    if(!/^(998)?\d{9}$/.test(digits))return;
    const phone='+998'+digits.slice(-9);
    if(list.some(x=>x.id===record.id || (norm(getLocalizedText(x.name))===norm(getLocalizedText(record.name)) && x.phone===phone)))return;
    const {id,name,address,region,district,specialty,bio,exp,facility,history,telegram,instagram,hours}=record;
    list.push({id,name,address,region,district,specialty,bio,exp,phone,facility,history,telegram,instagram,hours,images:photos(record),source:'approved'});
  }
  return {doctors,clinics,labs,pharmacies,mount,related,bind,card,word,matches,labList,labPanel,addApproved};
})();
