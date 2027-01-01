/* ShifoTop SOS v41. Calls are started only by the user's tel:103 action.
   Incident fields stay in this dialog; account addresses use explicit Supabase Save.
   No separate browser address cache, location tracking, dispatch, or history changes. */
(() => {
  'use strict';
  if (window.ShifoSOS) return;
  const KEY = 'shifotop_emergency_address';
  const TIMEOUT = 2800;
  const SOURCE = 'https://hukumat.uz/oz/advice/63/document/1090';
  const LANGS = ['uz', 'ru', 'en'];
  const WORDS = {
    uz: {
      title: 'Shoshilinch yordam', back: 'Orqaga', urgent: 'Yordam kerak bo‘lsa', call: '103 ga qo‘ng‘iroq qilish', callNote: 'O‘zbekistonda tez tibbiy yordam: 24/7. Qo‘ng‘iroq bepul.', source: 'Rasmiy ma’lumot',
      current: 'Hozir turgan manzilingiz', currentHelp: 'Hisobdagi manzil hozirgi joyingizdan farq qilishi mumkin. Qo‘ng‘iroqda aniq manzil va mo‘ljalni dispetcherga ayting.', region: 'Viloyat / hudud', district: 'Tuman / shahar', address: 'Ko‘cha, uy va mo‘ljal', regionHint: 'Masalan: Toshkent viloyati', districtHint: 'Tuman yoki shahar nomi', addressHint: 'Ko‘cha, uy raqami va yaqin mo‘ljal',
      checking: 'Hisobdagi manzil tekshirilmoqda…', filled: 'Hisobdagi manzil kiritildi. Hozir shu joyda ekaningizni tekshiring.', available: 'Hisobda manzil bor. Kiritgan joriy manzilingiz o‘zgartirilmadi.', useSaved: 'Hisobdagi manzilni qo‘llash', noAddress: 'Hisobingizda manzil hali saqlanmagan.', signIn: 'Hisobdagi manzil uchun profilga kiring.', unavailable: 'Hisob manzilini tekshirib bo‘lmadi. Manzilni shu yerda kiritishingiz mumkin.', noSdk: 'Hisobdagi manzilni sozlash uchun Profil bo‘limini oching.', profile: 'Profilda manzilni sozlash', memory: 'Bu yerdagi o‘zgarishlar hisobingizga saqlanmaydi va hech kimga yuborilmaydi.',
      routing: 'Tuman tizimiga avtomatik yuborish hali ulanmagan', routingHelp: 'Bu oyna tez yordam chaqiruvini yubormaydi. Yordam uchun 103 ga qo‘ng‘iroq qiling; dispetcherga joriy manzilingizni tasdiqlang.',
      editorTitle: 'SOS uchun hisob manzili', editorHelp: 'Manzil hisobingizga saqlanadi. SOS oynasida uni tekshirib, joriy joyingizga moslab olishingiz mumkin.', save: 'Manzilni saqlash', saving: 'Saqlanmoqda…', saved: 'Manzil hisobingizga saqlandi.', remove: 'Saqlangan manzilni o‘chirish', removed: 'Manzil hisobingizdan o‘chirildi.', refresh: 'Qayta tekshirish', loaded: 'Hisobdagi manzil yuklandi.', empty: 'Manzilni to‘ldirib, «Manzilni saqlash»ni bosing.', loginRequired: 'Manzilni saqlash uchun hisobingizga kiring.', loadFailed: 'Manzilni yuklab bo‘lmadi. Qayta tekshiring.', saveFailed: 'Saqlash tasdiqlanmadi. Qayta tekshirib, hisobdagi manzilni ko‘ring.', accountChanged: 'Hisob o‘zgardi. Manzilni qayta tekshiring.', invalidRegion: 'Hudud nomi 2–80 belgidan iborat bo‘lsin.', invalidDistrict: 'Tuman yoki shahar nomi 2–100 belgidan iborat bo‘lsin.', invalidAddress: 'Manzil 5–240 belgidan iborat bo‘lsin; ko‘cha, uy yoki mo‘ljalni yozing.', invalidChars: 'Maydonlarda boshqaruv belgilarini yoki < > belgilarini ishlatmang.', shared: 'Umumiy qurilmada foydalangach, hisobdan chiqing.'
    },
    ru: {
      title: 'Экстренная помощь', back: 'Назад', urgent: 'Если нужна помощь', call: 'Позвонить 103', callNote: 'Скорая медицинская помощь в Узбекистане: круглосуточно. Звонок бесплатный.', source: 'Официальная информация',
      current: 'Где вы сейчас находитесь', currentHelp: 'Адрес в аккаунте может отличаться от вашего текущего местоположения. Назовите диспетчеру точный адрес и ориентир.', region: 'Область / регион', district: 'Район / город', address: 'Улица, дом и ориентир', regionHint: 'Например: Ташкентская область', districtHint: 'Название района или города', addressHint: 'Улица, номер дома и ориентир',
      checking: 'Проверяем адрес в аккаунте…', filled: 'Подставлен адрес из аккаунта. Проверьте, что сейчас вы здесь.', available: 'В аккаунте есть адрес. Введённый текущий адрес не изменён.', useSaved: 'Использовать адрес из аккаунта', noAddress: 'В аккаунте пока нет сохранённого адреса.', signIn: 'Войдите в профиль, чтобы использовать адрес аккаунта.', unavailable: 'Не удалось проверить адрес аккаунта. Его можно ввести здесь.', noSdk: 'Откройте профиль, чтобы настроить адрес аккаунта.', profile: 'Настроить адрес в профиле', memory: 'Изменения здесь не сохраняются в аккаунт и никому не отправляются.',
      routing: 'Автоматическая передача в районную систему пока не подключена', routingHelp: 'Это окно не отправляет вызов скорой помощи. Для помощи позвоните 103 и подтвердите диспетчеру текущий адрес.',
      editorTitle: 'Адрес аккаунта для SOS', editorHelp: 'Адрес сохраняется в аккаунте. В окне SOS его можно проверить и уточнить по текущему местоположению.', save: 'Сохранить адрес', saving: 'Сохраняем…', saved: 'Адрес сохранён в аккаунте.', remove: 'Удалить сохранённый адрес', removed: 'Адрес удалён из аккаунта.', refresh: 'Проверить снова', loaded: 'Адрес аккаунта загружен.', empty: 'Заполните адрес и нажмите «Сохранить адрес».', loginRequired: 'Войдите в аккаунт, чтобы сохранить адрес.', loadFailed: 'Не удалось загрузить адрес. Повторите проверку.', saveFailed: 'Сохранение не подтверждено. Проверьте адрес в аккаунте ещё раз.', accountChanged: 'Аккаунт изменился. Проверьте адрес заново.', invalidRegion: 'Название региона должно содержать 2–80 символов.', invalidDistrict: 'Название района или города должно содержать 2–100 символов.', invalidAddress: 'Адрес должен содержать 5–240 символов: улицу, дом или ориентир.', invalidChars: 'Не используйте управляющие символы или знаки < >.', shared: 'После работы на общем устройстве выйдите из аккаунта.'
    },
    en: {
      title: 'Emergency help', back: 'Back', urgent: 'If you need help', call: 'Call 103', callNote: 'Emergency medical help in Uzbekistan: 24/7. Calls are free.', source: 'Official information',
      current: 'Where you are now', currentHelp: 'Your account address may differ from your current location. Tell the dispatcher your exact address and a nearby landmark.', region: 'Region', district: 'District / city', address: 'Street, building and landmark', regionHint: 'For example: Tashkent region', districtHint: 'District or city name', addressHint: 'Street, building number and nearby landmark',
      checking: 'Checking your account address…', filled: 'Your account address is filled in. Check that you are here now.', available: 'An account address is available. Your current address has not been changed.', useSaved: 'Use account address', noAddress: 'No address is saved in your account yet.', signIn: 'Sign in to your profile to use an account address.', unavailable: 'Your account address could not be checked. You can enter an address here.', noSdk: 'Open Profile to set up your account address.', profile: 'Set up address in Profile', memory: 'Changes here are not saved to your account or sent to anyone.',
      routing: 'Automatic forwarding to the district system is not connected yet', routingHelp: 'This screen does not send an ambulance request. Call 103 for help and confirm your current address with the dispatcher.',
      editorTitle: 'Account address for SOS', editorHelp: 'The address is saved to your account. You can check it and adjust it to your current location in the SOS screen.', save: 'Save address', saving: 'Saving…', saved: 'Address saved to your account.', remove: 'Delete saved address', removed: 'Address removed from your account.', refresh: 'Check again', loaded: 'Account address loaded.', empty: 'Complete the address, then choose Save address.', loginRequired: 'Sign in to your account to save an address.', loadFailed: 'The address could not be loaded. Check again.', saveFailed: 'Saving was not confirmed. Check your account address again.', accountChanged: 'The account has changed. Check the address again.', invalidRegion: 'The region must contain 2–80 characters.', invalidDistrict: 'The district or city must contain 2–100 characters.', invalidAddress: 'Use 5–240 characters for the street, building or landmark.', invalidChars: 'Do not use control characters or < > characters.', shared: 'Sign out after using a shared device.'
    }
  };
  const ICONS = {
    back: '<path d="m14 6-6 6 6 6M8 12h13"/>',
    phone: '<path d="M7 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2a14 14 0 0 1-7-7l2-2-2-5Z"/>',
    location: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    shield: '<path d="m12 2 8 4v6c0 5-8 10-8 10S4 17 4 12V6Z"/><path d="m8 12 3 3 5-6"/>'
  };
  let dialog, currentFields, accountStatus, useSavedButton, profileLink;
  let opened = false, languageOverride = null, closeCallback = null, returnFocus = null, previousOverflow = '', session = 0, incidentDirty = false, savedAddress = null;
  let watchedClient = null, authSubscription = null;
  let editorSerial = 0;
  const editors = new Set(), editorByContainer = new WeakMap();
  const lang = () => languageOverride || (LANGS.includes((document.documentElement.lang || '').slice(0, 2)) ? document.documentElement.lang.slice(0, 2) : 'uz');
  const words = () => WORDS[lang()];
  const node = (tag, className, text) => { const el = document.createElement(tag);if (className) el.className = className;if (text !== undefined) el.textContent = text;return el; };
  const label = (tag, className, key) => { const el = node(tag, className, words()[key]);el.dataset.sosLabel = key;return el; };
  const icon = key => { const el = node('span', 'sf-sos-icon');el.setAttribute('aria-hidden', 'true');el.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false">' + ICONS[key] + '</svg>';return el; };
  const button = (className, key) => { const el = node('button', className);el.type = 'button';el.append(label('span', '', key));return el; };
  const appClient = () => { try { if (typeof supabaseClient !== 'undefined' && supabaseClient?.auth) return supabaseClient;if (window.supabaseClient?.auth) return window.supabaseClient; } catch {}return null; };
  const failure = code => Object.assign(new Error(code), {code});
  function bounded(work) {
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => { settled = true;reject(failure('timeout')); }, TIMEOUT);
      Promise.resolve().then(() => work(() => !settled)).then(value => { if (!settled) { settled = true;clearTimeout(timer);resolve(value); } }, error => { if (!settled) { settled = true;clearTimeout(timer);reject(error); } });
    });
  }
  function normalized(value) { return typeof value === 'string' ? value.normalize('NFC').trim().replace(/ +/g, ' ') : ''; }
  function validate(raw) {
    const address = {region:normalized(raw?.region), district:normalized(raw?.district), address:normalized(raw?.address)};
    for (const field of ['region', 'district', 'address']) {
      if (/[<>\u0000-\u001f\u007f]/u.test(address[field])) return {error:'invalidChars', field};
      const [min, max, error] = {region:[2,80,'invalidRegion'],district:[2,100,'invalidDistrict'],address:[5,240,'invalidAddress']}[field];
      if (address[field].length < min || address[field].length > max) return {error, field};
    }
    return {value:address};
  }
  const metadataAddress = user => { const result = validate(user?.user_metadata?.[KEY]);return result.value || null; };
  const values = fields => Object.fromEntries(Object.entries(fields).map(([key, input]) => [key, input.value]));
  const fill = (fields, address) => Object.entries(fields).forEach(([key, input]) => { input.value = address?.[key] || '';input.removeAttribute('aria-invalid'); });
  function status(el, key, error = false) { el.dataset.sosStatus = key;el.textContent = words()[key];el.classList.toggle('sf-sos-error', error); }
  function makeFields(prefix, onInput) {
    const wrap = node('div', 'sf-sos-fields'), fields = {};
    for (const key of ['region', 'district', 'address']) {
      const group = node('div', 'sf-sos-field');const caption = label('label', '', key);caption.htmlFor = prefix + '-' + key;
      const input = node('input');input.type = 'text';input.id = caption.htmlFor;input.name = key;input.autocomplete = 'off';input.maxLength = {region:80,district:100,address:240}[key];input.placeholder = words()[key + 'Hint'];input.dataset.sosPlaceholder = key + 'Hint';input.addEventListener('input', () => { input.removeAttribute('aria-invalid');onInput?.(); });
      group.append(caption, input);wrap.append(group);fields[key] = input;
    }
    return {wrap, fields};
  }
  function translate(container) {
    container.querySelectorAll('[data-sos-label]').forEach(el => { el.textContent = words()[el.dataset.sosLabel]; });
    container.querySelectorAll('[data-sos-placeholder]').forEach(el => { el.placeholder = words()[el.dataset.sosPlaceholder]; });
    container.querySelectorAll('[data-sos-status]').forEach(el => { el.textContent = words()[el.dataset.sosStatus]; });
  }
  async function userFrom(client) {
    const result = await client.auth.getUser();
    if (result?.error) throw failure(result.error.name === 'AuthSessionMissingError' || result.error.status === 401 || result.error.status === 403 ? 'auth' : 'network');
    if (!result?.data?.user?.id) throw failure('auth');
    return result.data.user;
  }
  function watchAuth(client) {
    if (client === watchedClient) return;
    try { authSubscription?.unsubscribe?.(); } catch {}
    watchedClient = client;authSubscription = null;
    try {
      const result = client.auth.onAuthStateChange?.(event => {
        if (event !== 'SIGNED_OUT') return;
        session++;savedAddress = null;
        if (currentFields) { fill(currentFields, null);incidentDirty = false;useSavedButton.hidden = true;status(accountStatus, 'signIn'); }
        editors.forEach(editor => editor.signedOut());
      });
      authSubscription = result?.data?.subscription || null;
    } catch {}
  }
  async function loadIncidentAddress() {
    const existingClient = appClient(), request = session;
    savedAddress = null;useSavedButton.hidden = true;
    if (!existingClient && typeof window.shifoGetAccountClient !== 'function') { status(accountStatus, 'noSdk');return; }
    status(accountStatus, 'checking');
    try {
      const user = await bounded(async active => {
        const client = existingClient || await window.shifoGetAccountClient();
        if (!active() || !opened || request !== session) return null;
        if (!client?.auth) throw failure('network');
        watchAuth(client);return userFrom(client);
      });
      if (!user || !opened || request !== session) return;
      savedAddress = metadataAddress(user);
      if (!savedAddress) { status(accountStatus, 'noAddress');return; }
      useSavedButton.hidden = false;
      if (!incidentDirty) { fill(currentFields, savedAddress);status(accountStatus, 'filled'); }
      else status(accountStatus, 'available');
    } catch (error) { if (opened && request === session) status(accountStatus, error?.code === 'auth' ? 'signIn' : 'unavailable'); }
  }
  function createDialog() {
    if (dialog) return;
    dialog = node('dialog');dialog.id = 'sfSosDialog';dialog.setAttribute('aria-labelledby', 'sfSosTitle');
    const header = node('header', 'sf-sos-header');const closeButton = node('button', 'sf-sos-close');closeButton.type='button';closeButton.textContent='×';closeButton.setAttribute('aria-label','Yopish');closeButton.addEventListener('click', () => close('close'));
    const title = label('h1', '', 'title');title.id = 'sfSosTitle';header.append(closeButton, title, node('span', 'sf-sos-badge', 'SOS'));
    const body = node('div', 'sf-sos-body');
    const urgent = node('section', 'sf-sos-urgent');urgent.append(label('p', 'sf-sos-eyebrow', 'urgent'));
    const call = node('a', 'sf-sos-call');call.href = 'tel:103';call.append(icon('phone'), node('b', '', '103'), label('span', '', 'call'));
    const official = label('a', 'sf-sos-source', 'source');official.href = SOURCE;official.target = '_blank';official.rel = 'noopener noreferrer';
    urgent.append(call, label('p', 'sf-sos-call-note', 'callNote'), official);
    const address = node('section', 'sf-sos-card');const addressTitle = node('div', 'sf-sos-card-heading');addressTitle.append(icon('location'), label('h2', '', 'current'));
    accountStatus = node('p', 'sf-sos-status');accountStatus.setAttribute('role', 'status');accountStatus.setAttribute('aria-live', 'polite');
    const created = makeFields('sfSosCurrent', () => { incidentDirty = true; });currentFields = created.fields;
    useSavedButton = button('sf-sos-secondary sf-sos-use-saved', 'useSaved');useSavedButton.hidden = true;useSavedButton.addEventListener('click', () => { if (savedAddress) { fill(currentFields, savedAddress);incidentDirty = false;status(accountStatus, 'filled'); } });
    profileLink = label('a', 'sf-sos-profile-link', 'profile');profileLink.addEventListener('click', event => { if (event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) close('navigation'); });
    address.append(addressTitle, label('p', 'sf-sos-help', 'currentHelp'), accountStatus, useSavedButton, created.wrap, label('p', 'sf-sos-memory', 'memory'), profileLink);
    const route = node('section', 'sf-sos-routing');route.append(icon('clock'));const routeCopy = node('div');routeCopy.append(label('h2', '', 'routing'), label('p', '', 'routingHelp'));route.append(routeCopy);
    body.append(address, route);dialog.append(header, urgent, body);document.body.append(dialog);
    dialog.addEventListener('cancel', event => { event.preventDefault();close('escape'); });
    dialog.addEventListener('close', () => { if (!dialog.open) finishClose(dialog.returnValue || 'close'); });
    dialog.addEventListener('click', event => { if (event.target !== dialog) return;const rect = dialog.getBoundingClientRect();if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close('backdrop'); });
  }
  function finishClose(reason) {
    if (!opened) return;
    opened = false;session++;document.body.style.overflow = previousOverflow;fill(currentFields, null);savedAddress = null;incidentDirty = false;useSavedButton.hidden = true;languageOverride = null;
    document.querySelectorAll('.sf-sos-address-editor').forEach(translate);
    const callback = closeCallback;closeCallback = null;
    if (returnFocus?.isConnected && !dialog.contains(returnFocus)) { try { returnFocus.focus({preventScroll:true}); } catch {} }
    returnFocus = null;
    if (typeof callback === 'function') { try { callback(reason); } catch {} }
  }
  function close(reason = 'close') { if (!opened) return false;if (dialog.open && typeof dialog.close === 'function') dialog.close(reason);else dialog.removeAttribute('open');finishClose(reason);return true; }
  function open(options = {}) {
    if (!document.body) return false;
    createDialog();languageOverride = LANGS.includes(options.lang) ? options.lang : null;
    if (typeof options.onClose === 'function') closeCallback = options.onClose;
    translate(dialog);profileLink.href = './index.html?open=profile&lang=' + lang();
    if (opened) return true;
    returnFocus = document.activeElement;previousOverflow = document.body.style.overflow;opened = true;session++;incidentDirty = false;fill(currentFields, null);document.body.style.overflow = 'hidden';
    try { if (typeof dialog.showModal === 'function') dialog.showModal();else { dialog.setAttribute('open', '');dialog.setAttribute('role', 'dialog');dialog.setAttribute('aria-modal', 'true'); } }
    catch { finishClose('close');return false; }
    dialog.querySelector('.sf-sos-close').focus({preventScroll:true});loadIncidentAddress();return true;
  }
  function mountAddressEditor(container) {
    if (typeof container === 'string') container = document.querySelector(container);
    if (!container?.append) return null;
    if (editorByContainer.has(container)) { const existing = editorByContainer.get(container);existing.refresh();return existing; }
    const section = node('section', 'sf-sos-address-editor');const heading = node('div', 'sf-sos-editor-heading');heading.append(icon('shield'), label('h3', '', 'editorTitle'));
    const form = node('form', 'sf-sos-editor-form');form.noValidate = true;
    let version = 0, userId = null, disposed = false, busy = false, hasSaved = false;
    const created = makeFields('sfSosAccount' + (++editorSerial), () => {}), fields = created.fields;
    const feedback = node('p', 'sf-sos-status');feedback.setAttribute('role', 'status');feedback.setAttribute('aria-live', 'polite');feedback.id = 'sfSosAccountStatus' + editorSerial;
    Object.values(fields).forEach(input => input.setAttribute('aria-describedby', feedback.id));
    const save = button('sf-sos-save', 'save');save.type = 'submit';
    const remove = button('sf-sos-delete', 'remove');remove.hidden = true;
    const refresh = button('sf-sos-secondary sf-sos-refresh', 'refresh');
    const actions = node('div', 'sf-sos-editor-actions');actions.append(save, refresh, remove);
    form.append(created.wrap, actions, feedback);section.append(heading, label('p', 'sf-sos-help', 'editorHelp'), form, label('p', 'sf-sos-memory', 'shared'));container.append(section);
    function controls(loading) { busy = loading;save.disabled = loading || !userId;remove.disabled = loading || !userId;refresh.disabled = loading;Object.values(fields).forEach(input => { input.disabled = loading || !userId; });section.setAttribute('aria-busy', String(loading));save.querySelector('span').dataset.sosLabel = loading && userId ? 'saving' : 'save';translate(section); }
    function signedOut() { version++;userId = null;hasSaved = false;fill(fields, null);remove.hidden = true;controls(false);status(feedback, 'loginRequired'); }
    async function load() {
      const request = ++version;userId = null;hasSaved = false;fill(fields, null);remove.hidden = true;controls(true);status(feedback, 'checking');
      const client = appClient();
      if (!client) { controls(false);status(feedback, 'loginRequired');return; }
      watchAuth(client);
      try {
        const user = await bounded(() => userFrom(client));if (disposed || request !== version) return;
        userId = user.id;const address = metadataAddress(user);hasSaved = !!address;fill(fields, address);remove.hidden = !hasSaved;status(feedback, address ? 'loaded' : 'empty');
      } catch (error) { if (!disposed && request === version) status(feedback, error?.code === 'auth' ? 'loginRequired' : 'loadFailed', error?.code !== 'auth'); }
      finally { if (!disposed && request === version) controls(false); }
    }
    async function persist(deleting) {
      if (disposed || busy || !userId) return;
      const result = deleting ? {value:null} : validate(values(fields));
      if (result.error) { status(feedback, result.error, true);fields[result.field].setAttribute('aria-invalid', 'true');fields[result.field].focus();return; }
      const client = appClient(), expectedUser = userId, request = ++version;
      if (!client) { signedOut();return; }
      controls(true);status(feedback, 'saving');
      try {
        await bounded(async active => {
          const current = await userFrom(client);
          if (!active() || current.id !== expectedUser || disposed || request !== version) throw failure('changed');
          const response = await client.auth.updateUser({data:{[KEY]:result.value ? {...result.value, version:1} : null}});
          if (response?.error || !response?.data?.user || response.data.user.id !== expectedUser) throw failure('save');
        });
        if (disposed || request !== version) return;
        hasSaved = !deleting;fill(fields, result.value);remove.hidden = !hasSaved;status(feedback, deleting ? 'removed' : 'saved');
      } catch (error) {
        if (disposed || request !== version) return;
        if (error?.code === 'auth' || error?.code === 'changed') { signedOut();status(feedback, error.code === 'changed' ? 'accountChanged' : 'loginRequired', true); }
        else status(feedback, 'saveFailed', true);
      } finally { if (!disposed && request === version) controls(false); }
    }
    const api = Object.freeze({refresh:() => { if (!disposed) return load(); }, destroy:() => { if (disposed) return;disposed = true;version++;fill(fields, null);userId = null;section.remove();editors.delete(api);editorByContainer.delete(container); }, signedOut});
    form.addEventListener('submit', event => { event.preventDefault();persist(false); });remove.addEventListener('click', () => persist(true));refresh.addEventListener('click', () => load());
    editors.add(api);editorByContainer.set(container, api);load();return api;
  }
  // Native dialog + window capture keeps legacy document Escape handlers isolated.
  window.addEventListener('keydown', event => {
    if (!opened) return;
    if (event.key === 'Escape') { event.preventDefault();event.stopImmediatePropagation();close('escape');return; }
    if (event.key !== 'Tab') return;
    const focusable = [...dialog.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),[tabindex="0"]')].filter(el => el.getClientRects().length && !el.closest('[hidden]'));
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (!first) { event.preventDefault();return; }
    if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) { event.preventDefault();last.focus(); }
    else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) { event.preventDefault();first.focus(); }
  }, true);
  if (typeof MutationObserver === 'function') new MutationObserver(() => { if (dialog && !languageOverride) { translate(dialog);profileLink.href = './index.html?open=profile&lang=' + lang(); }document.querySelectorAll('.sf-sos-address-editor').forEach(translate); }).observe(document.documentElement, {attributes:true,attributeFilter:['lang']});
  window.ShifoSOS = Object.freeze({open, close, mountAddressEditor, get isOpen() { return opened; }});
})();
