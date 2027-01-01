/* ShifoTop News v41: an editorial selection, reviewed 2026-12-28.
   Sources are linked on every card. No live-feed, audience, or playback data is invented.
   This module does not fetch media, embed players, or change browser history. */
(() => {
  'use strict';
  if (window.ShifoNews) return;

  const REVIEWED = '2026-12-28';
  const STORAGE_KEY = 'shifotop-news-saved-v1';
  const LANGS = ['uz', 'ru', 'en'];
  const UZ_MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktyabr', 'noyabr', 'dekabr'];
  const FILTERS = ['all', 'articles', 'videos', 'saved'];
  const STORIES = [
    {
      id: 'uz-hospital-payments-20261221', type: 'article', date: '2026-12-21', source: 'WHO', tone: 'azure', symbol: 'hospital',
      url: 'https://www.who.int/europe/news/item/21-12-2026-who-supports-hospital-payment-reform-in-uzbekistan',
      copy: {
        uz: { tag: 'O‘zbekistonda tibbiyot', title: 'Kasalxonalarni moliyalashtirishda yangi yondashuv', summary: 'JSST, SSV va Davlat tibbiy sug‘urtasi jamg‘armasi kasalxonalar uchun yangi to‘lov modeli ustida ishlamoqda. Unda bemor holati va davolashga zarur resurslar hisobga olinadi.', metric: 'O‘zbekiston', caption: 'Tibbiyot tizimidagi o‘zgarishlar' },
        ru: { tag: 'Медицина Узбекистана', title: 'Новый подход к финансированию больниц', summary: 'ВОЗ, Минздрав и Фонд государственного медицинского страхования разрабатывают новую модель оплаты больниц. Она учитывает состояние пациентов и ресурсы, необходимые для лечения.', metric: 'Узбекистан', caption: 'Изменения в системе здравоохранения' },
        en: { tag: 'Health in Uzbekistan', title: 'A new approach to hospital funding', summary: 'WHO, the Ministry of Health and the State Health Insurance Fund are developing a hospital payment model that reflects patients’ conditions and the resources their treatment needs.', metric: 'Uzbekistan', caption: 'Health system reform' }
      }
    },
    {
      id: 'catch-up-vaccines-20261217', type: 'article', date: '2026-12-17', source: 'WHO', tone: 'mint', symbol: 'shield',
      url: 'https://www.who.int/news-room/feature-stories/detail/closing-the-gap--how-countries-ensure-children-benefit-from-vital-doses',
      copy: {
        uz: { tag: 'Bolalar salomatligi', title: 'O‘tkazib yuborilgan emlashlarni to‘ldirish', summary: 'JSSTga ko‘ra, Big Catch-Up tashabbusida 36 mamlakatdagi 21 milliondan ziyod bola kamida bitta o‘tkazib yuborilgan emlashni oldi. Xizmatlar chekka hududlarga ham yetkazildi.', metric: '21 mln+', caption: 'Bola qo‘shimcha emlash bilan qamrab olindi' },
        ru: { tag: 'Здоровье детей', title: 'Наверстать пропущенные прививки', summary: 'По данным ВОЗ, инициатива Big Catch-Up помогла более 21 миллиону детей в 36 странах получить хотя бы одну пропущенную прививку. Программы охватили и отдалённые районы.', metric: '21 млн+', caption: 'Детей получили пропущенные прививки' },
        en: { tag: 'Children’s health', title: 'Helping children catch up on vaccines', summary: 'WHO reports that Big Catch-Up helped more than 21 million children across 36 countries receive at least one missed vaccination. Services also reached remote communities.', metric: '21m+', caption: 'Children reached with catch-up vaccination' }
      }
    },
    {
      id: 'safe-water-report-20261208', type: 'article', date: '2026-12-08', source: 'WHO', tone: 'ocean', symbol: 'drop',
      url: 'https://www.who.int/singapore/news/detail-global/08-12-2026-water-sanitation-and-hygiene-improvements-saved-3.8-million-lives-since-2000-yet-the-most-vulnerable-continue-to-bear-the-greatest-burden',
      copy: {
        uz: { tag: 'Suv va gigiyena', title: 'Toza suv — sog‘liq uchun katta yutuq', summary: 'JSSTning yangi hisoboti suv, sanitariya va gigiyenadagi yaxshilanishlar 2000-yildan buyon taxminan 3,8 million hayotni saqlab qolganini baholaydi. Hisobot 2023-yilgacha bo‘lgan ma’lumotlarni qamrab oladi.', metric: '3,8 mln', caption: 'Saqlab qolingan hayotlar — JSST bahosi' },
        ru: { tag: 'Вода и гигиена', title: 'Чистая вода помогает сохранять жизни', summary: 'Новый доклад ВОЗ оценивает число жизней, сохранённых благодаря улучшению воды, санитарии и гигиены с 2000 года, примерно в 3,8 миллиона. Анализ охватывает данные до 2023 года.', metric: '3,8 млн', caption: 'Сохранённых жизней — оценка ВОЗ' },
        en: { tag: 'Water and hygiene', title: 'Safer water helps save lives', summary: 'A new WHO report estimates that improvements in water, sanitation and hygiene have saved about 3.8 million lives since 2000. Its analysis covers data through 2023.', metric: '3.8m', caption: 'Lives saved — WHO estimate' }
      }
    },
    {
      id: 'nukus-emergency-centre-20261104', type: 'article', date: '2026-11-04', source: 'UNICEF', tone: 'indigo', symbol: 'cross',
      url: 'https://www.unicef.org/uzbekistan/en/press-releases/new-health-emergency-operations-center-nukus-advances-uzbekistans-vision-stronger',
      copy: {
        uz: { tag: 'Hududlardan xabar', title: 'Nukusda sog‘liq bo‘yicha favqulodda vaziyatlar markazi', summary: 'UNICEF xabariga ko‘ra, Nukusda jamoat salomatligi favqulodda vaziyatlariga javob berish markazi ochildi. U xavflarni kuzatish, axborot almashish va idoralar harakatlarini muvofiqlashtirishga xizmat qiladi.', metric: 'NUKUS', caption: 'Tayyorlik va tezkor hamkorlik' },
        ru: { tag: 'Новости регионов', title: 'В Нукусе открыт центр реагирования на угрозы здоровью', summary: 'ЮНИСЕФ сообщил об открытии центра реагирования на чрезвычайные ситуации в общественном здравоохранении. Он предназначен для мониторинга угроз, обмена информацией и координации ведомств.', metric: 'НУКУС', caption: 'Готовность и координация' },
        en: { tag: 'Regional news', title: 'Nukus opens a health emergency operations centre', summary: 'UNICEF reports that a public health emergency operations centre has opened in Nukus. It supports threat monitoring, information sharing and coordinated action between agencies.', metric: 'NUKUS', caption: 'Preparedness and coordination' }
      }
    },
    {
      id: 'karakalpakstan-water-20260828', type: 'article', date: '2026-08-28', source: 'UNICEF', tone: 'teal', symbol: 'drop',
      url: 'https://www.unicef.org/uzbekistan/en/press-releases/water-quality-management-information-system-piloted-karakalpakstan-uzbekistan',
      copy: {
        uz: { tag: 'Raqamli salomatlik', title: 'Qoraqalpog‘istonda suv sifati raqamli kuzatiladi', summary: 'UNICEF ko‘magida suv sifati ma’lumotlarini jamlash va tahlil qilish tizimi sinovdan o‘tkazilmoqda. Nukusda 90 dan ortiq mutaxassis undan foydalanish bo‘yicha tayyorgarlikdan o‘tdi.', metric: '90+', caption: 'Mutaxassis yangi tizim bo‘yicha o‘qitildi' },
        ru: { tag: 'Цифровое здоровье', title: 'Цифровой контроль качества воды в Каракалпакстане', summary: 'При поддержке ЮНИСЕФ пилотируется система сбора и анализа данных о качестве воды. Более 90 специалистов прошли обучение работе с ней в Нукусе.', metric: '90+', caption: 'Специалистов прошли обучение' },
        en: { tag: 'Digital health', title: 'Digital water monitoring in Karakalpakstan', summary: 'A UNICEF-supported pilot brings water-quality data into one system for analysis and monitoring. More than 90 specialists trained to use it in Nukus.', metric: '90+', caption: 'Specialists trained on the system' }
      }
    },
    {
      id: 'who-polio-video-20260116', type: 'video', date: '2026-01-16', source: 'WHO', tone: 'night', symbol: 'video',
      url: 'https://www.who.int/podcasts/series/science-in-5/episode-146-polio-almost-gone-not-finished',
      copy: {
        uz: { tag: 'JSST tushuntiradi', title: 'Poliomiyelitga qarshi kurash nega davom etmoqda?', summary: 'Science in 5 suhbatida JSST mutaxassisi Jamal Ahmed poliomiyelitni tugatish yo‘lidagi yutuqlar va qolayotgan to‘siqlarni tushuntiradi. Video va matn rasmiy manbada mavjud.', metric: 'Science in 5', caption: '146-son · rasmiy video va suhbat matni' },
        ru: { tag: 'Объясняет ВОЗ', title: 'Почему борьба с полиомиелитом продолжается?', summary: 'В Science in 5 эксперт ВОЗ Джамал Ахмед рассказывает о прогрессе и оставшихся препятствиях на пути ликвидации полиомиелита. Видео и расшифровка доступны в официальном источнике.', metric: 'Science in 5', caption: 'Выпуск 146 · видео и расшифровка' },
        en: { tag: 'WHO explains', title: 'Why the fight against polio continues', summary: 'In Science in 5, WHO expert Jamal Ahmed explains progress and remaining obstacles to ending polio. The official source includes the video and a transcript.', metric: 'Science in 5', caption: 'Episode 146 · official video and transcript' }
      }
    }
  ];

  const WORDS = {
    uz: { title: 'Yangiliklar', subtitle: 'Salomatlik. Ilm. Hayot.', back: 'Orqaga', filters: 'Xabarlarni saralash', all: 'Hammasi', articles: 'Maqolalar', videos: 'Video', saved: 'Saqlangan', article: 'Xabar', video: 'Video', curated: 'Rasmiy manbalardan tanlov', reviewed: 'Tekshirildi', source: 'Manbani o‘qish', watch: 'Manbada ko‘rish', external: 'Yangi oynada ochiladi', videoNote: 'Video rasmiy manba sahifasida ochiladi.', summaryNote: 'ShifoTop qisqa sharhi', save: 'Saqlash', savedAction: 'Saqlandi', remove: 'Saqlanganlardan olib tashlash', share: 'Ulashish', savedToast: 'Shu qurilmada saqlandi', removedToast: 'Saqlanganlardan olib tashlandi', storageToast: 'Qurilmaga yozib bo‘lmadi. Shu tashrif davomida saqlanadi.', copied: 'Manba havolasi nusxalandi', copyTitle: 'Havolani nusxalang', copyHelp: 'Havolani belgilang va qurilmangizdagi nusxalash amalidan foydalaning.', closeCopy: 'Havola oynasini yopish', emptyTitle: 'Hozircha saqlangan xabar yo‘q', emptyText: 'Yoqtirgan xabaringizdagi xatcho‘p tugmasini bosing. Uni shu yerda topasiz.', emptyVideo: 'Hozircha tasdiqlangan video yo‘q', emptyVideoText: 'Video tanloviga rasmiy manbasi tekshirilgan materiallar qo‘shiladi.', browse: 'Barcha xabarlar', swipe: 'Yuqoriga suring', next: 'Keyingi xabar', end: 'Tanlov yakuni', feed: 'Sog‘liq yangiliklari', home: 'Asosiy', services: 'Xizmatlar', news: 'Yangiliklar', profile: 'Profilim', nav: 'Asosiy navigatsiya', sos: 'SOS — shoshilinch yordam', official: 'Rasmiy manba' },
    ru: { title: 'Новости', subtitle: 'Здоровье. Наука. Жизнь.', back: 'Назад', filters: 'Фильтр публикаций', all: 'Все', articles: 'Статьи', videos: 'Видео', saved: 'Сохранено', article: 'Новость', video: 'Видео', curated: 'Подборка официальных источников', reviewed: 'Проверено', source: 'Читать источник', watch: 'Смотреть у источника', external: 'Откроется в новой вкладке', videoNote: 'Видео откроется на официальной странице.', summaryNote: 'Краткий обзор ShifoTop', save: 'Сохранить', savedAction: 'Сохранено', remove: 'Убрать из сохранённого', share: 'Поделиться', savedToast: 'Сохранено на этом устройстве', removedToast: 'Удалено из сохранённого', storageToast: 'Не удалось записать на устройство. Сохранено до конца посещения.', copied: 'Ссылка на источник скопирована', copyTitle: 'Скопируйте ссылку', copyHelp: 'Выделите ссылку и воспользуйтесь функцией копирования на устройстве.', closeCopy: 'Закрыть поле ссылки', emptyTitle: 'Пока нет сохранённых новостей', emptyText: 'Нажмите на закладку у понравившейся публикации. Она появится здесь.', emptyVideo: 'Проверенных видео пока нет', emptyVideoText: 'Здесь появятся видео с проверенными официальными источниками.', browse: 'Все публикации', swipe: 'Листайте вверх', next: 'Следующая публикация', end: 'Конец подборки', feed: 'Новости здоровья', home: 'Главная', services: 'Услуги', news: 'Новости', profile: 'Профиль', nav: 'Основная навигация', sos: 'SOS — экстренная помощь', official: 'Официальный источник' },
    en: { title: 'News', subtitle: 'Health. Science. Life.', back: 'Back', filters: 'Filter stories', all: 'All', articles: 'Articles', videos: 'Video', saved: 'Saved', article: 'News', video: 'Video', curated: 'Selected official sources', reviewed: 'Reviewed', source: 'Read the source', watch: 'Watch at source', external: 'Opens in a new tab', videoNote: 'The video opens on its official source page.', summaryNote: 'ShifoTop brief', save: 'Save', savedAction: 'Saved', remove: 'Remove from saved', share: 'Share', savedToast: 'Saved on this device', removedToast: 'Removed from saved', storageToast: 'Device storage is unavailable. Saved for this visit.', copied: 'Source link copied', copyTitle: 'Copy this link', copyHelp: 'Select the link and use your device’s copy action.', closeCopy: 'Close link field', emptyTitle: 'No saved stories yet', emptyText: 'Tap the bookmark on a story you like. You will find it here.', emptyVideo: 'No verified videos yet', emptyVideoText: 'Videos will appear here once their official sources have been checked.', browse: 'Browse all stories', swipe: 'Swipe up', next: 'Next story', end: 'End of this selection', feed: 'Health news', home: 'Home', services: 'Services', news: 'News', profile: 'Profile', nav: 'Main navigation', sos: 'SOS — emergency help', official: 'Official source' }
  };
  const ICONS = {
    back: '<path d="m14 6-6 6 6 6M8 12h13"/>',
    arrow: '<path d="M7 17 17 7M7 7h10v10"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    bookmark: '<path d="M6 3h12v18l-6-4-6 4Z"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 10 6-4M9 14l6 4"/>',
    home: '<path d="m3 10 9-7 9 7v11h-6v-7H9v7H3Z"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    news: '<path d="M5 4h16v16H5a3 3 0 0 1-3-3V8h3ZM5 8v10M9 8h8M9 12h8M9 16h5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-9 16-9 16 0"/>',
    cross: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z"/>',
    hospital: '<path d="M4 21V7h5V3h6v4h5v14H4ZM10 21v-5h4v5M12 6v5M9.5 8.5h5M7 13h1M16 13h1"/>',
    shield: '<path d="m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6Z"/><path d="m8 12 3 3 5-6"/>',
    drop: '<path d="M12 2S4 11 4 16a8 8 0 0 0 16 0c0-5-8-14-8-14Z"/><path d="M8 16a4 4 0 0 0 4 4"/>',
    video: '<rect x="3" y="5" width="13" height="14" rx="3"/><path d="m16 10 5-3v10l-5-3"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>'
  };

  let dialog, feed, filters, counter, nextButton, toast, copyPanel, copyInput, savedCount;
  let opened = false, activeFilter = 'all', currentIndex = 0, returnFocus = null, previousOverflow = '', closeCallback = null;
  let languageOverride = null, toastTimer = null, scrollFrame = null, visibleStories = [], openSession = 0;
  const validIds = new Set(STORIES.map(story => story.id));
  let saved = new Set();
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(value)) saved = new Set(value.filter(id => validIds.has(id)));
  } catch {}

  const lang = () => languageOverride || (LANGS.includes((document.documentElement.lang || '').slice(0, 2)) ? document.documentElement.lang.slice(0, 2) : 'uz');
  const words = () => WORDS[lang()];
  const text = story => story.copy[lang()];
  const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICONS[name] || ICONS.news) + '</svg>';
  const element = (tag, className, content) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = content;
    return node;
  };
  const button = (className, iconName, label) => {
    const node = element('button', className);
    node.type = 'button';
    if (iconName) node.innerHTML = icon(iconName);
    if (label) node.append(element('span', '', label));
    return node;
  };
  const formatDate = value => {
    // Some mobile browsers expose Uzbek without localized ICU month names.
    if (lang() === 'uz') {
      const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
      const month = parts && UZ_MONTHS[Number(parts[2]) - 1];
      return month ? Number(parts[3]) + ' ' + month + ' ' + parts[1] : value;
    }
    try { return new Intl.DateTimeFormat({ru:'ru-RU',en:'en-GB'}[lang()], {day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(value + 'T12:00:00Z')); }
    catch { return value; }
  };
  const sourceName = story => story.source === 'WHO' ? {uz:'JSST',ru:'ВОЗ',en:'WHO'}[lang()] : {uz:'UNICEF',ru:'ЮНИСЕФ',en:'UNICEF'}[lang()];
  const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  function announce(message) {
    if (!toast) return;
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('sf-news-toast-visible');
    toastTimer = setTimeout(() => toast.classList.remove('sf-news-toast-visible'), 3400);
  }
  function updateSavedButtons() {
    for (const node of dialog.querySelectorAll('[data-news-save]')) {
      const selected = saved.has(node.dataset.newsSave);
      node.setAttribute('aria-pressed', String(selected));
      node.setAttribute('aria-label', selected ? words().remove : words().save);
      node.classList.toggle('sf-news-is-saved', selected);
      node.querySelector('span').textContent = selected ? words().savedAction : words().save;
    }
    savedCount.textContent = saved.size ? String(saved.size) : '';
    savedCount.hidden = saved.size === 0;
  }
  function toggleSaved(story) {
    const removing = saved.has(story.id);
    if (removing) saved.delete(story.id); else saved.add(story.id);
    let persisted = true;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...saved])); } catch { persisted = false; }
    if (activeFilter === 'saved' && removing) {
      renderFeed();
      filters.querySelector('[data-news-filter="saved"]').focus({preventScroll:true});
    } else updateSavedButtons();
    announce(persisted ? (removing ? words().removedToast : words().savedToast) : words().storageToast);
  }
  async function shareStory(story, trigger) {
    if (trigger.disabled) return;
    const session = openSession;
    trigger.disabled = true;
    try {
      if (typeof navigator.share === 'function') {
        try {
          await navigator.share({title:text(story).title, url:story.url});
          return;
        } catch (error) { if (error?.name === 'AbortError') return; }
      }
      try {
        if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(story.url);
        if (opened && session === openSession) announce(words().copied);
        return;
      } catch {}
      if (!opened || session !== openSession) return;
      copyInput.value = story.url;
      copyPanel.hidden = false;
      copyInput.focus();
      copyInput.select();
    } finally { trigger.disabled = false; }
  }
  function buildCard(story, index, count) {
    const copy = text(story), w = words();
    const card = element('article', 'sf-news-card sf-news-tone-' + story.tone);
    card.dataset.newsId = story.id;
    card.setAttribute('aria-label', (index + 1) + ' / ' + count + ': ' + copy.title);
    const source = element('div', 'sf-news-source-row');
    const badge = element('span', 'sf-news-source-badge', story.source === 'WHO' ? 'W' : 'U');
    badge.setAttribute('aria-hidden', 'true');
    const byline = element('div', 'sf-news-byline');
    byline.append(element('strong', '', sourceName(story)));
    const date = element('time', '', formatDate(story.date));
    date.dateTime = story.date;
    byline.append(date);
    source.append(badge, byline, element('span', 'sf-news-type', story.type === 'video' ? w.video : w.article));

    const visual = element('div', 'sf-news-visual');
    const illustration = element('span', 'sf-news-illustration');
    illustration.innerHTML = icon(story.symbol);
    illustration.setAttribute('aria-hidden', 'true');
    const visualCopy = element('div', 'sf-news-visual-copy');
    visualCopy.append(element('span', 'sf-news-eyebrow', copy.tag), element('strong', 'sf-news-metric', copy.metric), element('span', 'sf-news-caption', copy.caption));
    visual.append(illustration, visualCopy);

    const body = element('div', 'sf-news-card-body');
    body.append(element('span', 'sf-news-brief-label', w.summaryNote), element('h2', 'sf-news-headline', copy.title), element('p', 'sf-news-summary', copy.summary));
    const link = element('a', 'sf-news-source-link');
    link.href = story.url;link.target = '_blank';link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', (story.type === 'video' ? w.watch : w.source) + ' — ' + sourceName(story) + '. ' + w.external);
    link.append(element('span', '', story.type === 'video' ? w.watch : w.source));
    const arrow = element('span', 'sf-news-link-icon');arrow.innerHTML = icon('arrow');link.append(arrow);
    body.append(link);
    if (story.type === 'video') body.append(element('p', 'sf-news-video-note', w.videoNote));

    const actions = element('div', 'sf-news-card-actions');
    const save = button('sf-news-action', 'bookmark', w.save);save.dataset.newsSave = story.id;
    save.addEventListener('click', () => toggleSaved(story));
    const share = button('sf-news-action', 'share', w.share);share.setAttribute('aria-label', w.share + ': ' + copy.title);
    share.addEventListener('click', () => shareStory(story, share));
    actions.append(save, share);
    card.append(source, visual, body, actions);
    return card;
  }
  function updatePosition() {
    scrollFrame = null;
    if (!opened) return;
    const cards = [...feed.querySelectorAll('.sf-news-card')];
    if (!cards.length) { currentIndex = 0;counter.textContent = '0 / 0';nextButton.disabled = true;return; }
    const top = feed.getBoundingClientRect().top;
    let distance = Infinity;
    cards.forEach((card, index) => {
      const next = Math.abs(card.getBoundingClientRect().top - top - 8);
      if (next < distance) { distance = next;currentIndex = index; }
    });
    counter.textContent = (currentIndex + 1) + ' / ' + cards.length;
    nextButton.disabled = currentIndex >= cards.length - 1;
    nextButton.querySelector('span').textContent = nextButton.disabled ? words().end : words().swipe;
    nextButton.setAttribute('aria-label', nextButton.disabled ? words().end : words().next);
  }
  function schedulePosition() { if (scrollFrame === null) scrollFrame = requestAnimationFrame(updatePosition); }
  function renderFeed() {
    visibleStories = STORIES.filter(story => activeFilter === 'all' || (activeFilter === 'articles' && story.type === 'article') || (activeFilter === 'videos' && story.type === 'video') || (activeFilter === 'saved' && saved.has(story.id)));
    feed.replaceChildren();
    if (visibleStories.length) visibleStories.forEach((story, index) => feed.append(buildCard(story, index, visibleStories.length)));
    else {
      const empty = element('div', 'sf-news-empty');
      const mark = element('span', 'sf-news-empty-icon');mark.innerHTML = icon(activeFilter === 'videos' ? 'video' : 'bookmark');
      empty.append(mark, element('h2', '', activeFilter === 'videos' ? words().emptyVideo : words().emptyTitle), element('p', '', activeFilter === 'videos' ? words().emptyVideoText : words().emptyText));
      const browse = button('sf-news-browse', '', words().browse);browse.addEventListener('click', () => setFilter('all'));empty.append(browse);feed.append(empty);
    }
    feed.scrollTop = 0;currentIndex = 0;
    updateSavedButtons();
    schedulePosition();
  }
  function setFilter(value) {
    activeFilter = FILTERS.includes(value) ? value : 'all';
    if (!dialog) return;
    for (const node of filters.querySelectorAll('[data-news-filter]')) node.setAttribute('aria-pressed', String(node.dataset.newsFilter === activeFilter));
    copyPanel.hidden = true;
    renderFeed();
  }
  function renderLabels() {
    const w = words();
    dialog.lang = lang();
    for (const node of dialog.querySelectorAll('[data-news-label]')) node.textContent = w[node.dataset.newsLabel];
    dialog.querySelector('.sf-news-close').setAttribute('aria-label',lang()==='uz'?'Yopish':lang()==='ru'?'Закрыть':'Close');
    filters.setAttribute('aria-label', w.filters);
    feed.setAttribute('aria-label', w.feed);
    dialog.querySelector('.sf-news-nav').setAttribute('aria-label', w.nav);
    dialog.querySelector('[data-news-nav="sos"]').setAttribute('aria-label', w.sos);
    dialog.querySelector('.sf-news-copy-close').setAttribute('aria-label', w.closeCopy);
    copyInput.setAttribute('aria-label', w.copyTitle);
    dialog.querySelector('.sf-news-reviewed').textContent = w.reviewed + ' ' + formatDate(REVIEWED);
  }
  function createDialog() {
    if (dialog) return;
    dialog = element('dialog', 'sf-news');dialog.id = 'sfNewsDialog';dialog.setAttribute('aria-labelledby', 'sfNewsTitle');
    const header = element('div', 'sf-news-header');
    const closeButton = button('sf-news-close sf-news-icon-button', 'close');closeButton.addEventListener('click', () => close('close'));
    const heading = element('div', 'sf-news-heading');
    const brand = element('span', 'sf-news-brand', 'ShifoTop');
    const title = element('h1', '', words().title);title.id = 'sfNewsTitle';title.dataset.newsLabel = 'title';
    const subtitle = element('p', '', words().subtitle);subtitle.dataset.newsLabel = 'subtitle';heading.append(brand, title, subtitle);
    const headerMark = element('span', 'sf-news-header-mark');headerMark.innerHTML = icon('news');headerMark.setAttribute('aria-hidden', 'true');header.append(closeButton, heading, headerMark);

    filters = element('div', 'sf-news-filters');filters.setAttribute('role', 'group');
    FILTERS.forEach(key => {
      const filter = button('sf-news-filter', key === 'saved' ? 'bookmark' : '', words()[key]);filter.dataset.newsFilter = key;filter.querySelector('span').dataset.newsLabel = key;
      if (key === 'saved') { savedCount = element('b', 'sf-news-saved-count');savedCount.setAttribute('aria-hidden', 'true');filter.append(savedCount); }
      filter.addEventListener('click', () => setFilter(key));filters.append(filter);
    });
    const note = element('div', 'sf-news-curation');
    const curated = element('span', '', words().curated);curated.dataset.newsLabel = 'curated';note.append(curated, element('span', 'sf-news-reviewed'));
    feed = element('div', 'sf-news-feed');feed.setAttribute('role', 'region');feed.tabIndex = 0;feed.addEventListener('scroll', schedulePosition, {passive:true});
    const progress = element('div', 'sf-news-progress');counter = element('span', 'sf-news-counter');counter.setAttribute('aria-label', words().feed);
    nextButton = button('sf-news-next', 'down', words().swipe);nextButton.addEventListener('click', () => feed.querySelectorAll('.sf-news-card')[currentIndex + 1]?.scrollIntoView({behavior:reducedMotion()?'auto':'smooth',block:'start'}));progress.append(counter, nextButton);

    const nav = element('div', 'sf-news-nav');nav.setAttribute('role', 'navigation');
    for (const [key, symbol] of [['home','home'],['services','grid'],['sos',''],['news','news'],['profile','user']]) {
      const item = button('sf-news-nav-item' + (key === 'sos' ? ' sf-news-nav-sos' : ''), symbol, key === 'sos' ? 'SOS' : words()[key]);item.dataset.newsNav = key;
      if (key === 'news') { item.setAttribute('aria-current', 'page');item.addEventListener('click', () => { setFilter('all');filters.querySelector('[data-news-filter="all"]').focus({preventScroll:true}); }); }
      else item.addEventListener('click', () => { close('navigation');window.dispatchEvent(new CustomEvent('shifo-news:navigate', {detail:{target:key}})); });
      if (key !== 'sos') item.querySelector('span').dataset.newsLabel = key;
      nav.append(item);
    }
    toast = element('div', 'sf-news-toast');toast.setAttribute('role', 'status');toast.setAttribute('aria-live', 'polite');toast.setAttribute('aria-atomic', 'true');
    copyPanel = element('div', 'sf-news-copy-panel');copyPanel.hidden = true;
    const copyLabel = element('label', '', words().copyTitle);copyLabel.htmlFor = 'sfNewsCopyLink';copyLabel.dataset.newsLabel = 'copyTitle';
    copyInput = element('input', 'sf-news-copy-input');copyInput.id = 'sfNewsCopyLink';copyInput.type = 'url';copyInput.readOnly = true;
    const copyHelp = element('p', '', words().copyHelp);copyHelp.dataset.newsLabel = 'copyHelp';
    const closeCopy = button('sf-news-copy-close sf-news-icon-button', 'close');closeCopy.addEventListener('click', () => { copyPanel.hidden = true;dialog.querySelector('.sf-news-close').focus({preventScroll:true}); });
    copyPanel.append(copyLabel, copyInput, copyHelp, closeCopy);
    dialog.append(header, filters, note, feed, progress, nav, toast, copyPanel);
    document.body.append(dialog);
    dialog.addEventListener('cancel', event => { event.preventDefault();close('escape'); });
    dialog.addEventListener('close', () => { if (!dialog.open) finishClose(dialog.returnValue || 'close'); });
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close('backdrop');
    });
    new MutationObserver(() => {
      if (opened && !languageOverride) { renderLabels();renderFeed(); }
    }).observe(document.documentElement, {attributes:true,attributeFilter:['lang']});
  }
  function finishClose(reason) {
    if (!opened) return;
    opened = false;openSession++;document.body.style.overflow = previousOverflow;
    clearTimeout(toastTimer);toast.classList.remove('sf-news-toast-visible');copyPanel.hidden = true;
    if (scrollFrame !== null) { cancelAnimationFrame(scrollFrame);scrollFrame = null; }
    const callback = closeCallback;closeCallback = null;
    if (returnFocus?.isConnected && !dialog.contains(returnFocus)) { try { returnFocus.focus({preventScroll:true}); } catch {} }
    returnFocus = null;
    if (typeof callback === 'function') { try { callback(reason); } catch (error) { console.warn('ShifoNews close callback:', error); } }
  }
  function close(reason = 'close') {
    if (!opened) return false;
    if (dialog.open && typeof dialog.close === 'function') dialog.close(reason);
    else dialog.removeAttribute('open');
    finishClose(reason);return true;
  }
  function open(options = {}) {
    if (!document.body) return false;
    createDialog();
    languageOverride = LANGS.includes(options.lang) ? options.lang : null;
    if (typeof options.onClose === 'function') closeCallback = options.onClose;
    renderLabels();setFilter(options.filter || 'all');
    if (opened) return true;
    returnFocus = document.activeElement;previousOverflow = document.body.style.overflow;
    opened = true;openSession++;document.body.style.overflow = 'hidden';
    try {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else { dialog.setAttribute('open', '');dialog.setAttribute('role', 'dialog');dialog.setAttribute('aria-modal', 'true'); }
    } catch (error) { finishClose('close');console.warn('ShifoNews could not open:', error);return false; }
    dialog.querySelector('.sf-news-close').focus({preventScroll:true});schedulePosition();return true;
  }
  // Window capture runs before the existing app's document-level overlay handlers.
  window.addEventListener('keydown', event => {
    if (!opened) return;
    if (event.key === 'Escape') { event.preventDefault();event.stopImmediatePropagation();close('escape');return; }
    if (event.key !== 'Tab') return;
    const focusable = [...dialog.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),[tabindex="0"]')].filter(node => node.getClientRects().length && !node.closest('[hidden]'));
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (!first) { event.preventDefault();return; }
    if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) { event.preventDefault();last.focus(); }
    else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) { event.preventDefault();first.focus(); }
  }, true);
  window.ShifoNews = Object.freeze({open, close, setFilter, get isOpen() { return opened; }});
})();
