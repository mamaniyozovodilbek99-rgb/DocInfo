/* Small local panels. No fetch, analytics, coordinate storage, or automatic Maps opening.
 * APIs: ShifoNearby / ShifoAbout .open({onClose}) and .close(reason).
 * Native dialog id: sfLocalDialog; data-panel is nearby or about.
 */
(function () {
  'use strict';
  if (window.ShifoNearby && window.ShifoNearby.version === 41) return;
  const text = {
    nearby: ['Eng yaqin shifoxona', 'Ближайшая больница', 'Nearest hospital'],
    about: ['ShifoTop haqida', 'О ShifoTop', 'About ShifoTop'],
    close: ['Yopish', 'Закрыть', 'Close'],
    intro: ['Joylashuvingiz yoki shahar va tuman nomi orqali xaritada shifoxona qidiring.', 'Ищите больницы на карте по местоположению или названию города и района.', 'Search the map for hospitals using your location or a town or district name.'],
    emergency: ['O‘zbekistonda tez yordam: 103', 'Скорая помощь в Узбекистане: 103', 'Ambulance in Uzbekistan: 103'],
    useLocation: ['Joylashuvimdan foydalanish', 'Использовать моё местоположение', 'Use my location'],
    locationNote: ['Joylashuv faqat shu tugmani bossangiz so‘raladi.', 'Местоположение запрашивается только после нажатия этой кнопки.', 'Your location is requested only when you press this button.'],
    waiting: ['Joylashuv aniqlanmoqda…', 'Определяем местоположение…', 'Finding your location…'],
    ready: ['Joylashuv tayyor. Shifoxonalarni xaritada ko‘ring.', 'Местоположение получено. Посмотрите больницы на карте.', 'Location ready. View hospitals on the map.'],
    locationPrivacy: ['Havolani ochsangiz, joylashuvingiz Google Mapsga yuboriladi. ShifoTop uni saqlamaydi.', 'Открытие ссылки передаст местоположение Google Maps. ShifoTop его не сохраняет.', 'Opening this link sends your location to Google Maps. ShifoTop does not store it.'],
    permission: ['Joylashuvga ruxsat berilmadi. Shahar yoki tumanni kiriting.', 'Доступ к местоположению не разрешён. Введите город или район.', 'Location permission was not granted. Enter a town or district instead.'],
    unavailable: ['Joylashuv aniqlanmadi. Shahar yoki tumanni kiriting.', 'Не удалось определить местоположение. Введите город или район.', 'Your location could not be found. Enter a town or district instead.'],
    timeout: ['Joylashuvni aniqlash vaqti tugadi. Qayta urinib ko‘ring yoki shaharni kiriting.', 'Время ожидания истекло. Попробуйте снова или введите город.', 'Location timed out. Try again or enter a town.'],
    place: ['Shahar yoki tuman', 'Город или район', 'Town or district'],
    placeHelp: ['Masalan: Toshkent, Yunusobod', 'Например: Ташкент, Юнусабад', 'For example: Tashkent, Yunusabad'],
    search: ['Xarita havolasini tayyorlash', 'Подготовить ссылку на карту', 'Prepare map link'],
    empty: ['Shahar yoki tuman nomini kiriting.', 'Введите название города или района.', 'Enter a town or district name.'],
    map: ['Google Mapsda shifoxonalarni ko‘rish', 'Посмотреть больницы в Google Maps', 'View hospitals in Google Maps'],
    manualReady: ['Qidiruv havolasi tayyor.', 'Ссылка для поиска готова.', 'Your search link is ready.'],
    searchPrivacy: ['Havolani ochsangiz, yozgan joy nomingiz Google Mapsga yuboriladi.', 'Открытие ссылки передаст введённое название места Google Maps.', 'Opening this link sends the place name you entered to Google Maps.'],
    generic: ['Shifoxonalarni xaritadan qidirish', 'Искать больницы на карте', 'Search the map for hospitals'],
    mapNote: ['Manzil, masofa va ish vaqtini xaritada tekshiring.', 'Проверьте адрес, расстояние и часы работы на карте.', 'Check addresses, distances and opening hours on the map.'],
    description: ['ShifoTop — shifokorlar, shifoxonalar, dorixonalar va tibbiy xizmatlarni izlash uchun katalog.', 'ShifoTop — каталог для поиска врачей, больниц, аптек и медицинских услуг.', 'ShifoTop is a directory for finding doctors, hospitals, pharmacies and healthcare services.'],
    aboutNote: ['Kerakli xizmatni toping va ma’lumotlarni xizmat ko‘rsatuvchidan aniqlashtiring.', 'Найдите нужную услугу и уточните информацию у её поставщика.', 'Find a service and confirm its details with the provider.'],
    channels: ['Bizning sahifalarimiz', 'Наши страницы', 'Our pages'],
    website: ['ShifoTop veb-sayti', 'Сайт ShifoTop', 'ShifoTop website']
  };
  let active = null, requestId = 0;
  function t(key) { const lang = (document.documentElement.lang || 'uz').slice(0, 2); return text[key][lang === 'ru' ? 1 : lang === 'en' ? 2 : 0]; }
  function node(tag, className, content) { const el = document.createElement(tag); if (className) el.className = className; if (content !== undefined) el.textContent = content; return el; }
  function mapsURL(query) { const url = new URL('https://www.google.com/maps/search/'); url.searchParams.set('api', '1'); url.searchParams.set('query', query); return url.href; }
  function cleanPlace(value) { return String(value || '').replace(/[\u0000-\u001f\u007f-\u009f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim().slice(0, 100); }
  function externalLink(label, href, primary) { const el = node('a', 'sf-local-link' + (primary ? ' sf-local-primary' : ''), label); el.href = href; el.target = '_blank'; el.rel = 'noopener noreferrer'; el.referrerPolicy = 'no-referrer'; return el; }
  function button(label, handler, primary) { const el = node('button', 'sf-local-button' + (primary ? ' sf-local-primary' : ''), label); el.type = 'button'; el.addEventListener('click', handler); return el; }
  function focus(el) { if (el && el.isConnected && typeof el.focus === 'function') el.focus({ preventScroll: true }); }

  function showResult(panel, query, gps) {
    if (active !== panel) return;
    panel.result.replaceChildren();
    panel.result.append(node('p', 'sf-local-ready', t(gps ? 'ready' : 'manualReady')),
      externalLink(t('map'), mapsURL(query), true),
      node('p', 'sf-local-help', t(gps ? 'locationPrivacy' : 'searchPrivacy')));
    panel.result.hidden = false;
  }

  function requestLocation(panel) {
    if (active !== panel) return;
    const ticket = ++requestId;
    panel.result.replaceChildren(); panel.result.hidden = true;
    panel.status.textContent = t('waiting'); panel.gps.disabled = true;
    function fail(code) {
      if (active !== panel || ticket !== requestId) return;
      panel.gps.disabled = false;
      panel.status.textContent = t(code === 1 ? 'permission' : code === 3 ? 'timeout' : 'unavailable');
    }
    // Permission is requested only from the explicit Use my location click.
    try {
      if (!navigator.geolocation) return fail(2);
      navigator.geolocation.getCurrentPosition(function (position) {
        if (active !== panel || ticket !== requestId) return;
        const latitude = position && position.coords && position.coords.latitude;
        const longitude = position && position.coords && position.coords.longitude;
        if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return fail(2);
        panel.gps.disabled = false; panel.status.textContent = '';
        showResult(panel, 'hospitals near ' + latitude.toFixed(6) + ',' + longitude.toFixed(6), true);
      }, function (error) { fail(error && error.code); }, { timeout: 8000, enableHighAccuracy: false, maximumAge: 30000 });
    } catch (_) { fail(2); }
  }

  function nearbyContent(panel) {
    const body = panel.body;
    body.append(node('p', 'sf-local-intro', t('intro')));
    const emergency = node('a', 'sf-local-emergency', t('emergency')); emergency.href = 'tel:103'; body.append(emergency);
    panel.gps = button(t('useLocation'), function () { requestLocation(panel); }, true);
    panel.status = node('p', 'sf-local-status'); panel.status.setAttribute('role', 'status'); panel.status.setAttribute('aria-live', 'polite');
    body.append(panel.gps, node('p', 'sf-local-help', t('locationNote')), panel.status);
    const form = node('form', 'sf-local-form'); form.noValidate = true;
    const label = node('label', '', t('place')); label.htmlFor = 'sfLocal-place';
    const input = node('input'); input.id = 'sfLocal-place'; input.type = 'text'; input.name = 'hospital-place'; input.autocomplete = 'address-level2'; input.maxLength = 100;
    input.setAttribute('aria-describedby', 'sfLocal-placeHelp sfLocal-placeError');
    const help = node('p', 'sf-local-help', t('placeHelp')); help.id = 'sfLocal-placeHelp';
    const error = node('p', 'sf-local-error'); error.id = 'sfLocal-placeError'; error.setAttribute('role', 'alert');
    const submit = button(t('search'), function () {}, false); submit.type = 'submit';
    form.append(label, input, help, error, submit);
    form.addEventListener('submit', function (event) {
      event.preventDefault(); const place = cleanPlace(input.value);
      if (!place) { error.textContent = t('empty'); input.setAttribute('aria-invalid', 'true'); input.focus(); return; }
      requestId += 1; panel.gps.disabled = false; panel.status.textContent = ''; error.textContent = ''; input.removeAttribute('aria-invalid');
      showResult(panel, 'hospitals near ' + place, false);
    });
    panel.result = node('div', 'sf-local-result'); panel.result.hidden = true; panel.result.setAttribute('role', 'status');
    body.append(form, panel.result, externalLink(t('generic'), mapsURL('hospitals'), false), node('p', 'sf-local-help', t('mapNote')));
  }

  function aboutContent(panel) {
    const brand = node('div', 'sf-local-brand', 'ShifoTop'); brand.setAttribute('aria-hidden', 'true');
    panel.body.append(brand, node('p', 'sf-local-intro', t('description')), node('p', 'sf-local-intro', t('aboutNote')), node('h3', '', t('channels')));
    const links = node('div', 'sf-local-socials');
    links.append(externalLink('Telegram', 'https://t.me/shifotop'), externalLink('Instagram', 'https://instagram.com/shifotop'), externalLink(t('website'), 'https://www.shifo-top.uz/'));
    panel.body.append(links);
  }

  function open(kind, options) {
    if (!document.body) return;
    if (active && active.kind === kind) { focus(active.title); return; }
    if (active) close(active.kind, 'navigation');
    const panel = { kind: kind, opener: document.activeElement, overflow: document.body.style.overflow, callback: options && typeof options.onClose === 'function' ? options.onClose : null };
    panel.dialog = node('dialog', 'sf-local-dialog'); panel.dialog.id = 'sfLocalDialog'; panel.dialog.dataset.panel = kind; panel.dialog.setAttribute('aria-labelledby', 'sfLocal-title');
    const top = node('div', 'sf-local-top'); panel.title = node('h2', '', t(kind)); panel.title.id = 'sfLocal-title'; panel.title.tabIndex = -1;
    const dismiss = button('×', function () { close(kind, 'close-button'); }, false); dismiss.classList.add('sf-local-close'); dismiss.setAttribute('aria-label', t('close'));
    top.append(panel.title, dismiss); panel.body = node('div', 'sf-local-body'); panel.dialog.append(top, panel.body);
    active = panel;
    kind === 'nearby' ? nearbyContent(panel) : aboutContent(panel);
    panel.dialog.addEventListener('cancel', function (event) { event.preventDefault(); close(kind, 'escape'); });
    panel.dialog.addEventListener('keydown', function (event) {
      if (event.key !== 'Tab') return;
      const items = Array.from(panel.dialog.querySelectorAll('button:not([disabled]),a[href],input')).filter(function (item) { return item.getClientRects().length; });
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === panel.title)) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });
    document.body.append(panel.dialog); document.body.style.overflow = 'hidden'; panel.dialog.showModal(); focus(panel.title);
  }

  function close(kind, reason) {
    if (!active || active.kind !== kind) return;
    const panel = active; active = null; requestId += 1;
    reason = typeof reason === 'string' ? reason : 'api';
    // Drop any coordinate-containing map link immediately on close.
    if (panel.result) panel.result.replaceChildren();
    panel.dialog.close(); panel.dialog.remove();
    if (document.body.style.overflow === 'hidden') document.body.style.overflow = panel.overflow;
    if (reason !== 'navigation') window.requestAnimationFrame(function () { if (!active) focus(panel.opener); });
    if (panel.callback) panel.callback(reason);
  }
  window.addEventListener('keydown', function (event) { if (event.key === 'Escape' && active) { event.preventDefault(); event.stopPropagation(); close(active.kind, 'escape'); } }, true);
  window.addEventListener('popstate', function () { if (active) close(active.kind, 'back'); });
  window.ShifoNearby = Object.freeze({ version: 41, open: function (options) { open('nearby', options); }, close: function (reason) { close('nearby', reason); } });
  window.ShifoAbout = Object.freeze({ version: 41, open: function (options) { open('about', options); }, close: function (reason) { close('about', reason); } });
})();
