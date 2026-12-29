// Lite owns its presentation; storage, file safety and reading timing use the existing reader.
(function () {
'use strict';
const copy = {
 en: {nativePrivacy:'Books and progress stay on this device.',nativeFull:'All tools',nativePreview:'HummingRead',skip:'Skip to reading',eyebrow:'A little space for reading',homeTitle:'Just you.\nAnd a good book.',homeTitleReturning:'Time for a few pages.',homeHint:'Open a book. Find your rhythm.',continue:'Pick up where you left off',openBook:'Open a book',paste:'Paste text',formats:'EPUB, FB2, DOCX, TXT, HTML, MD, RTF · no DRM',books:'Your books',empty:'Your next chapter starts here.',demo:'Try a short read →',privacy:'Books and progress stay in this browser.',full:'Full version ↗',preview:'Optional preview',back:'Back to books',bookText:'Book text',backText:'Back to text',focus:'Speed reading',play:'Read',pause:'Pause',resume:'Continue',settings:'Make it yours',speed:'Reading speed',speedHint:'Words per minute · start at a comfortable pace',size:'Text size',font:'Typeface',serif:'Book',sans:'Simple',light:'Light',dark:'Dark',backup:'Download a backup',title:'Title (optional)',text:'Your text',start:'Read',loading:'Opening your book…',more:'Options for {name}',remove:'Remove book',rename:'Rename',progress:'{progress}% read',draftTitle:'Keep your unsaved text?',draftHint:'There is unsaved text from the full reader. Download a backup or save it there before opening another book. Continue only if you no longer need that draft.',openAnyway:'Open anyway',done:'Done',offline:'Offline · your saved books are here',failed:'Could not open the reader. Reload to try again.'},
 ru: {nativePrivacy:'Книги и прогресс сохраняются на этом устройстве.',nativeFull:'Все инструменты',nativePreview:'HummingRead',skip:'К чтению',eyebrow:'Немного времени для себя',homeTitle:'Только ты.\nИ хорошая книга.',homeTitleReturning:'Время для пары страниц.',homeHint:'Открой книгу. Найди свой ритм.',continue:'Продолжить с того же места',openBook:'Открыть книгу',paste:'Вставить текст',formats:'EPUB, FB2, DOCX, TXT, HTML, MD, RTF · без DRM',books:'Твои книги',empty:'Здесь начнётся следующая глава.',demo:'Попробовать на примере →',privacy:'Книги и прогресс остаются в этом браузере.',full:'Полная версия ↗',preview:'Пробный вариант',back:'К книгам',bookText:'Текст книги',backText:'К тексту',focus:'Быстрое чтение',play:'Читать',pause:'Пауза',resume:'Продолжить',settings:'Как тебе удобно',speed:'Скорость чтения',speedHint:'Слов в минуту · начни с комфортного темпа',size:'Размер текста',font:'Шрифт',serif:'Книжный',sans:'Простой',light:'Светлая',dark:'Тёмная',backup:'Скачать резервную копию',title:'Название (необязательно)',text:'Твой текст',start:'Читать',loading:'Открываем книгу…',more:'Действия с книгой «{name}»',remove:'Убрать книгу',rename:'Переименовать',progress:'Прочитано {progress}%',draftTitle:'Сохранить вставленный текст?',draftHint:'В полной версии остался несохранённый текст. Скачай резервную копию или сохрани его там перед открытием другой книги. Продолжай, только если этот черновик больше не нужен.',openAnyway:'Всё равно открыть',done:'Готово',offline:'Без сети · сохранённые книги доступны',failed:'Не удалось открыть читалку. Обнови страницу и попробуй ещё раз.'},
 es: {nativePrivacy:'Los libros y tu progreso quedan en este dispositivo.',nativeFull:'Todas las herramientas',nativePreview:'HummingRead',skip:'Ir a la lectura',eyebrow:'Un momento para leer',homeTitle:'Solo tú.\nY un buen libro.',homeTitleReturning:'Unas páginas para ti.',homeHint:'Abre un libro. Encuentra tu ritmo.',continue:'Sigue donde lo dejaste',openBook:'Abrir un libro',paste:'Pegar texto',formats:'EPUB, FB2, DOCX, TXT, HTML, MD, RTF · sin DRM',books:'Tus libros',empty:'Tu próximo capítulo empieza aquí.',demo:'Prueba una lectura breve →',privacy:'Los libros y tu progreso quedan en este navegador.',full:'Versión completa ↗',preview:'Vista previa opcional',back:'Volver a los libros',bookText:'Texto del libro',backText:'Volver al texto',focus:'Lectura rápida',play:'Leer',pause:'Pausa',resume:'Continuar',settings:'A tu gusto',speed:'Velocidad de lectura',speedHint:'Palabras por minuto · empieza a un ritmo cómodo',size:'Tamaño del texto',font:'Tipografía',serif:'Libro',sans:'Sencilla',light:'Clara',dark:'Oscura',backup:'Descargar copia de seguridad',title:'Título (opcional)',text:'Tu texto',start:'Leer',loading:'Abriendo tu libro…',more:'Opciones de {name}',remove:'Quitar libro',rename:'Cambiar título',progress:'{progress}% leído',draftTitle:'¿Conservar el texto sin guardar?',draftHint:'Hay un texto sin guardar en la versión completa. Descarga una copia o guárdalo allí antes de abrir otro libro. Continúa solo si ya no necesitas ese borrador.',openAnyway:'Abrir de todos modos',done:'Listo',offline:'Sin conexión · tus libros guardados están aquí',failed:'No se pudo abrir el lector. Recarga la página para intentarlo de nuevo.'}
};
Object.assign(copy.en,{restore:'Restore backup',previousResult:'Previous result',nextResult:'Next result',note:'Note',advanced:'Advanced settings',moreFonts:'More typefaces',previousPage:'Previous page',nextPage:'Next page',earlierContext:'Earlier text',laterContext:'Later text',contextHint:'Tap a word to continue from there',minutes:'min'});
Object.assign(copy.ru,{restore:'Восстановить копию',previousResult:'Предыдущее совпадение',nextResult:'Следующее совпадение',note:'Сноска',advanced:'Расширенные настройки',moreFonts:'Другие шрифты',previousPage:'Предыдущая страница',nextPage:'Следующая страница',earlierContext:'Текст раньше',laterContext:'Текст дальше',contextHint:'Нажми на слово, чтобы продолжить с него',minutes:'мин'});
Object.assign(copy.es,{restore:'Restaurar copia',previousResult:'Resultado anterior',nextResult:'Resultado siguiente',note:'Nota',advanced:'Ajustes avanzados',moreFonts:'Más tipografías',previousPage:'Página anterior',nextPage:'Página siguiente',earlierContext:'Texto anterior',laterContext:'Texto siguiente',contextHint:'Toca una palabra para continuar desde ella',minutes:'min'});
Object.assign(copy.en,{draftHint:'Save your previous draft to your library before opening another book?',openAnyway:'Save and continue'});
Object.assign(copy.ru,{draftHint:'Сохранить предыдущий черновик в библиотеку перед открытием другой книги?',openAnyway:'Сохранить и продолжить'});
Object.assign(copy.es,{draftHint:'¿Guardar el borrador anterior en tu biblioteca antes de abrir otro libro?',openAnyway:'Guardar y continuar'});
Object.assign(copy.en,{focusHere:'From here',focusResume:'Resume',focusHereAria:'Start speed reading from here',focusResumeAria:'Return to speed reading at {percent}%',tocHere:'You are here',tocStop:'Speed reading stopped',notesAdded:'Footnotes added. Your place is kept.'});
Object.assign(copy.ru,{focusHere:'Отсюда',focusResume:'Вернуться',focusHereAria:'Начать быстрое чтение отсюда',focusResumeAria:'Вернуться к быстрому чтению на {percent}%',tocHere:'Вы здесь',tocStop:'Остановка быстрого чтения',notesAdded:'Сноски добавлены. Место чтения сохранено.'});
Object.assign(copy.es,{focusHere:'Desde aquí',focusResume:'Volver',focusHereAria:'Empezar la lectura rápida desde aquí',focusResumeAria:'Volver a la lectura rápida en el {percent}%',tocHere:'Estás aquí',tocStop:'Parada de lectura rápida',notesAdded:'Notas añadidas. Tu lugar se conserva.'});
Object.assign(copy.en,{bookmarkAdd:'Add bookmark',bookmarkRemove:'Remove bookmark',bookmarkOnPage:'Bookmarks on this page'});
Object.assign(copy.ru,{bookmarkAdd:'Добавить закладку',bookmarkRemove:'Убрать закладку',bookmarkOnPage:'Закладки на этой странице'});
Object.assign(copy.es,{bookmarkAdd:'Añadir marcador',bookmarkRemove:'Quitar marcador',bookmarkOnPage:'Marcadores de esta página'});
const queryLanguage = new URL(location.href).searchParams.get('lang');
if (['en','ru','es'].includes(queryLanguage)) window.paceflowI18n.setLanguage(queryLanguage);

window.HummingReadLite = class HummingReadLite extends RSVPReader {
 constructor() {
  super();
  this.defaultPageTitle = document.title;
  this.ready = this.ready.then(() => {
   this.renderLibrary();
   this.localizeLite();
   document.body.dataset.ready = 'true';
  }).catch((error) => {
   console.error(error);
   this.showToast(this.lt('failed'), 'error');
   document.body.dataset.ready = 'error';
   throw error;
  });
  // After ready, not inside it: opening a book awaits ready.
  this.ready.then(() => this.openHandoffBook()).catch((error) => {
   console.error(error);
   this.revealHandoffPage();
   if (document.body.dataset.ready !== 'error') this.showToast(this.lt('failed'), 'error');
  });
 }
 // Browser entry from the site: lite.html?book=<id>[&play=1] opens straight into the reading screen.
 async openHandoffBook() {
  const params = new URLSearchParams(location.search);
  const bookId = params.get('book');
  if (!bookId || this.isNativePlatform()) { this.revealHandoffPage(); return; }
  this.webBookOpened = true;
  let redirecting = false;
  try {
   const book = await this.getBook(bookId);
   if (!book) { redirecting = true; this.returnToSiteHome('bookNotFound'); return; }
   if (book.isUnsafeText || book.nativeOnlyText || !book.text) { this.showToast(this.t('importSafetyLimit'), 'error'); return; }
   if (!this.currentBookId && this.textInput.value.trim() && !await this.allowDraftReplacement()) {
    redirecting = true; this.returnToSiteHome(); return;
   }
   await this.adoptNewerResumeSnapshot();
   const opened = await this.loadBook(bookId, { start: true });
   if (opened === null) this.showToast(this.lt('failed'), 'error');
   if (!opened) return;
   this.focusReadingText();
   if (params.get('play') === '1') { this.startRSVP(); this.play(); }
  } finally {
   this.stripPlayParam();
   if (!redirecting) this.revealHandoffPage();
  }
 }
 // The book page is hidden until the book is open (lite.css), so a visit never shows the home first.
 revealHandoffPage() { document.documentElement.removeAttribute('data-lite-book'); }
 stripPlayParam() {
  const url = new URL(location.href);
  if (!url.searchParams.has('play')) return;
  url.searchParams.delete('play');
  history.replaceState(null, '', url);
 }
 readReaderHandoff() {
  try { return JSON.parse(sessionStorage.getItem('hummingread_reader_handoff') || 'null'); } catch (error) { return null; }
 }
 siteHomeUrl() {
  const base = (window.getAppBaseUrl ? window.getAppBaseUrl() : '').replace(/\/+$/, '');
  const locale = this.i18n.language === 'en' ? '' : this.i18n.language + '/';
  return `${base}/${locale}`;
 }
 // The site shows the reason (for a missing book) once, from sessionStorage.
 returnToSiteHome(notice = '') {
  if (notice) { try { sessionStorage.setItem('hummingread_site_notice', notice); } catch (error) { /* The site opens without the reason. */ } }
  location.replace(this.siteHomeUrl());
 }
 // Back arrow for a book opened from the site: keep the place, then go back to the site home.
 async leaveForSite() {
  // A second tap while the first one is leaving must not go back twice; released if the page is still here.
  if (this.leavingForSite) return;
  this.leavingForSite = true;
  setTimeout(() => { this.leavingForSite = false; }, 2000);
  this.captureScrollPosition(); this.pause();
  try {
   if (this.words.length) await this.persistReadingPosition();
   await this.saveDraft();
  } catch (error) {
   console.warn('Could not save the reading place before leaving:', error);
  }
  const handoff = this.readReaderHandoff();
  // history.back() only when the page before this one is the site, for this book, in the same language.
  if (handoff && handoff.from === 'site' && handoff.bookId === this.currentBookId && handoff.lang === this.i18n.language
      && history.length > 1 && this.siteReferrerPage()) {
   history.back(); return;
  }
  this.returnToSiteHome();
 }
 siteReferrerPage() {
  try {
   const referrer = new URL(document.referrer);
   return referrer.origin === location.origin && !/\/lite\.html$/u.test(referrer.pathname);
  } catch (error) {
   return false;
  }
 }
 // Focus the reader makes itself stays quiet (no ring); a Tab into the text shows the ring again.
 focusReadingText() {
  const text = this.normalTextDisplay;
  if (!text.dataset.quietFocus) {
   text.dataset.quietFocus = '';
   text.addEventListener('blur', () => { delete text.dataset.quietFocus; }, { once: true });
  }
  text.focus({ preventScroll: true });
  if (document.activeElement !== text) delete text.dataset.quietFocus;
 }
 // In the app the keyboard lies over the page, and iOS may also slide the page up. The sheets keep
 // to the part that is still visible (lite.css, --covered-top and --covered-bottom).
 keepSheetsAboveKeyboard() {
  const viewport = window.visualViewport;
  if (!viewport || !this.isNativePlatform()) return;
  let top = 0, bottom = 0, settled = null;
  const place = () => {
   const nextTop = Math.max(0, Math.round(viewport.offsetTop));
   const nextBottom = Math.max(0, Math.round(window.innerHeight - viewport.height - viewport.offsetTop));
   if (nextTop === top && nextBottom === bottom) return;
   top = nextTop; bottom = nextBottom;
   document.documentElement.style.setProperty('--covered-top', top + 'px');
   document.documentElement.style.setProperty('--covered-bottom', bottom + 'px');
   if (bottom) this.revealFieldInSheet(document.activeElement);
  };
  // The last event may come while the keyboard is still moving, so measure once more when it stands.
  const update = () => { place(); clearTimeout(settled); settled = setTimeout(place, 400); };
  viewport.addEventListener('resize', update);
  viewport.addEventListener('scroll', update);
 }
 // Scrolls only the sheet: scrollIntoView would slide the whole page as well.
 revealFieldInSheet(field) {
  const sheet = field?.closest?.('.sheet');
  if (!sheet) return;
  const box = field.getBoundingClientRect(), frame = sheet.getBoundingClientRect();
  const start = sheet.querySelector('.sheet-header')?.getBoundingClientRect().bottom ?? frame.top;
  const hidden = Math.min(box.bottom + 8 - frame.bottom, box.top - 8 - start);
  if (hidden > 0) sheet.scrollTop += hidden;
 }
 // The tab names the open book on the web.
 updateDocumentTitle() {
  if (this.isNativePlatform()) return;
  const name = this.currentBookName || this.bookNameInput.value.trim();
  const reading = this.mode === 'normal' || this.mode === 'rsvp';
  document.title = reading && name ? `${name} · HummingRead` : (this.defaultPageTitle || 'HummingRead Lite');
 }
 el(id) { return document.getElementById(id); }
 lt(key, values = {}) {
  const text = copy[this.i18n.language]?.[key] || copy.en[key] || key;
  return text.replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? ''));
 }
 loadSettings() {
  const hadSettings = Boolean(localStorage.getItem('rsvp_settings') || localStorage.getItem('paceflow_settings_envelope'));
  super.loadSettings();
  if (!hadSettings) { this.settings.fontFamily = 'serif'; this.loadSettingsToForm(); }
 }
 attachEventListeners() {
  const on = (id, event, fn) => this.el(id)?.addEventListener(event, fn);
  this.currentTheme = localStorage.getItem('rsvp_theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day');
  this.applyTheme(this.currentTheme);
  this.localizeLite();
  this.keepSheetsAboveKeyboard();
  on('loadFileBtn','click',() => { if(this.litePickerBusy) return; this.openFilePicker(this.fileInput); });
  // Keep the chosen files before the input is reset, so an action retried after a storage
  // reconnect still has its file.
  const keepFiles = (event, action) => {
   const proxy = {target:{files:Array.from(event.target.files || []),value:''}};
   event.target.value = '';
   this.runAsync(() => action(proxy));
  };
  on('fileInput','change',(event) => keepFiles(event,proxy => this.handleFileUpload(proxy)));
  on('continueReadingCard','click',() => this.runAsync(() => this.openBookLite(this.continueReadingCard.dataset.bookId)));
  on('liteLibrarySearchBtn','click',() => {
   const input=this.librarySearchInput, opening=input.hidden;
   input.hidden=!opening; this.el('liteLibrarySearchBtn').setAttribute('aria-expanded',String(opening));
   if(opening) input.focus(); else {input.value='';this.libraryFilter='';this.renderLibrary();}
  });
  on('librarySearchInput','input',event => {this.libraryFilter=event.target.value.trim().toLowerCase();this.renderLibrary();});
  on('tryDemoBtn','click',() => this.runAsync(() => this.openBuiltInDemo()));
  on('backToInputBtn','click',() => this.runAsync(() => this.backToInput()));
  on('startRSVPBtn','click',() => { this.captureScrollPosition(); this.startRSVP(); });
  on('resumeRSVPBtn','click',() => this.resumeRSVP());
  on('stopRSVPBtn','click',() => this.stopRSVP());
  on('pagePrevBtn','click',() => this.turnPage(-1));
  on('pageNextBtn','click',() => this.turnPage(1));
  let pageTouch = null;
  this.normalTextDisplay.addEventListener('touchstart',event => {
   // A second finger (pinch, two-finger scroll) or a cancelled touch is not a page-turning swipe.
   pageTouch = event.touches.length === 1 ? {x:event.touches[0].clientX,y:event.touches[0].clientY} : null;
  },{passive:true});
  this.normalTextDisplay.addEventListener('touchcancel',() => { pageTouch = null; },{passive:true});
  this.normalTextDisplay.addEventListener('touchend',event => {
   if (!pageTouch || !event.changedTouches.length) return;
   const dx=event.changedTouches[0].clientX-pageTouch.x, dy=event.changedTouches[0].clientY-pageTouch.y;
   pageTouch=null;
   if (Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*1.5) this.turnPage(dx<0?1:-1);
  },{passive:true});
  on('playPauseBtn','click',() => this.togglePlayPause());
  on('rewindWordsBtn','click',() => this.rewindReadableWords(10));
  on('prevWordBtn','click',() => this.adjustSpeed(-20,this.prevWordBtn));
  on('nextWordBtn','click',() => this.adjustSpeed(20,this.nextWordBtn));
  on('rsvpScrubber','input',() => this.seekFromScrubber());
  on('rsvpScrubber','change',() => this.schedulePositionSave());
  ['settingsBtn','liteTextSettings','liteFocusSettings'].forEach(id => on(id,'click',event => this.openSettings(event.currentTarget)));
  on('closeSettingsBtn','click',() => this.closeSettings());
  on('resetSettingsBtn','click',() => this.resetSettings());
  on('themeDayBtn','click',() => this.setTheme('day'));
  on('themeNightBtn','click',() => this.setTheme('night'));
  this.fontButtons.forEach(button => button.addEventListener('click',() => this.setFontFamily(button.dataset.font)));
  document.querySelectorAll('[data-setting]').forEach(input => input.addEventListener('change',() => {
   if (input.disabled) return;
   this.settings[input.dataset.setting]=input.checked;
   if(input.id==='litePairing') this.settings.chunkingEnabled=input.checked;
   if(input.id==='balancedPairsEnabledInput' && input.checked) {
    this.settings.litePairsEnabled=true; this.settings.chunkingEnabled=true;
   }
   this.saveSettings(); this.loadSettingsToForm(); this.setupHardwareControls();
   if (this.mode === 'rsvp') { this.displayCurrentWord(); if (this.isPlaying) this.scheduleNextWord(); }
   this.updateProgress();
  }));
  document.querySelectorAll('[data-number-setting]').forEach(input => input.addEventListener('change',() => {
   const key=input.dataset.numberSetting; this.settings[key]=this.numberInRange(input.value,1,5,this.settings[key]);
   input.value=this.settings[key]; this.saveSettings();
   if (this.isPlaying) this.scheduleNextWord(); this.updateProgress();
  }));
  on('focusLetterColor','input',event => {
   this.settings.focusLetterColor=event.target.value; this.saveSettings();
   if(this.mode==='rsvp') this.displayCurrentWord();
  });
  document.querySelectorAll('[data-language]').forEach(button => button.addEventListener('click',() => this.setLanguage(button.dataset.language)));
  on('wpmInput','input',() => {
   this.settings.wpm = this.numberInRange(this.wpmInput.value,100,1000,350);
   this.saveSettings(); this.updateSpeedControls();
   if (this.isPlaying) this.scheduleNextWord();
  });
  on('fontSizeInput','input',() => {
   this.settings.fontSize = Math.round(this.numberInRange(this.fontSizeInput.value,18,30,20) * 2.1);
   this.saveSettings(); this.loadSettingsToForm();
   if (this.mode === 'rsvp') this.displayCurrentWord();
  });
  on('litePasteBtn','click',event => this.openModal(this.el('litePasteModal'),this.el('litePasteText'),event.currentTarget));
  on('litePasteClose','click',() => this.closeModal(this.el('litePasteModal')));
  on('litePasteForm','submit',event => { event.preventDefault(); this.runAsync(() => this.savePastedText()); });
  on('settingsExportBtn','click',() => this.runAsync(() => this.exportLibrary()));
  on('settingsImportBtn','click',() => this.openFilePicker(this.libraryImportInput));
  on('libraryImportInput','change',event => keepFiles(event,proxy => this.importLibrary(proxy)));
  on('liteFocusContents','click',event => this.openToc(event.currentTarget));
  on('liteBookmarkBtn','click',event => this.toggleLiteBookmark(event.currentTarget));
  on('liteFocusBookmark','click',event => this.toggleLiteBookmark(event.currentTarget));
  on('liteOpenBookmarks','click',event => {
   this.closeToc(); this.runAsync(() => this.openBookmarksForCurrentBook(event.currentTarget));
  });
  on('closeBookmarksBtn','click',() => this.closeBookmarks());
  on('saveBookmarkBtn','click',() => { this.captureScrollPosition(); this.runAsync(() => this.addBookmarkAtCurrentPosition()); });
  on('liteOpenSearch','click',event => {
   this.closeToc(); if(this.mode==='rsvp') this.stopRSVP();
   this.openModal(this.el('liteSearchModal'),this.searchInput,event.currentTarget);
  });
  on('liteSearchClose','click',() => this.closeModal(this.el('liteSearchModal')));
  on('liteSearchForm','submit',event => {event.preventDefault();this.runAsync(() => this.handleSearch());});
  on('searchPrevBtn','click',() => this.goToPrevMatch());
  on('searchNextBtn','click',() => this.goToNextMatch());
  on('liteTocBtn','click',event => this.openToc(event.currentTarget));
  on('closeTocBtn','click',() => this.closeToc());
  on('liteBookClose','click',() => this.closeModal(this.el('liteBookModal')));
  on('liteNoteClose','click',() => this.closeModal(this.el('liteNoteModal')));
  on('liteBookRename','click',() => this.runAsync(async () => {
   const id = this.liteMenuBook; this.closeModal(this.el('liteBookModal')); await this.renameBook(id); this.renderLibrary();
  }));
  on('liteBookRemove','click',() => this.runAsync(async () => {
   const id = this.liteMenuBook, selected = this.currentBookId === id;
   const previous = await this.getBook(id);
   this.closeModal(this.el('liteBookModal')); await this.deleteBook(id);
   if (selected && previous && !await this.getBook(id) && !this.currentBookId && this.textInput.value === previous.text) {
    this.setTextInputValue(''); this.bookNameInput.value = ''; this.words = []; this.currentIndex = 0;
    this.currentChapters = []; this.hasUnsavedTextInput = false; await this.saveDraft();
   }
   this.renderLibrary(); this.updateContinueCard();
  }));
  on('actionDialogForm','submit',event => {
   event.preventDefault();
   this.finishActionDialog(this.actionDialogInputGroup.hidden ? true : this.actionDialogInput.value);
  });
  on('actionDialogCloseBtn','click',() => this.finishActionDialog(null));
  on('actionDialogCancelBtn','click',() => this.finishActionDialog(null));
  document.querySelectorAll('.modal').forEach(modal => modal.addEventListener('click',event => {
   if (event.target !== modal) return;
   if (modal === this.actionDialog) this.finishActionDialog(null); else this.closeModal(modal);
  }));
  document.addEventListener('keydown',event => {
   if (event.key === 'Escape' || event.key === 'Tab') { super.handleKeyboard(event); return; }
   const target=event.target instanceof Element ? event.target : null;
   if (this.activeModal || target?.closest('input,textarea,select,a,[contenteditable]')) return;
   if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase()==='f' && ['normal','rsvp'].includes(this.mode)) {
    event.preventDefault();
    if(this.mode==='rsvp') this.stopRSVP();
    this.openModal(this.el('liteSearchModal'),this.searchInput,target); return;
   }
   if (event.code==='Space' && target?.closest('button')) return;
   if (this.mode==='rsvp') {super.handleKeyboard(event); return;}
   if (this.mode==='normal' && !this.isNativePlatform() && !event.altKey && !event.ctrlKey && !event.metaKey) {
    const step={ArrowRight:1,PageDown:1,ArrowLeft:-1,PageUp:-1}[event.key];
    if (step) { event.preventDefault(); this.turnPage(step); return; }
    if (['ArrowUp','ArrowDown','Home','End'].includes(event.key)) {
     // With the text focused the browser scrolls it. From a control the text scrolls and the focus stays where it is.
     // The place is saved from the scroll that follows.
     this.liteUserScrolling=true;
     if (document.activeElement===this.normalTextDisplay) return;
     event.preventDefault();
     const view=this.normalTextDisplay, max=Math.max(0,view.scrollHeight-view.clientHeight), lines=2*this.textLineHeight();
     const top={ArrowDown:view.scrollTop+lines,ArrowUp:view.scrollTop-lines,Home:0,End:max}[event.key];
     view.scrollTo({top:Math.max(0,Math.min(max,top)),behavior:'auto'}); return;
    }
   }
   if (event.code==='Space' && this.mode==='normal') {
    event.preventDefault(); this.captureScrollPosition(); this.startRSVP();
   }
  });
  document.addEventListener('visibilitychange',() => {
   if (document.visibilityState === 'hidden') this.handleAppPause();
   else if (this.dbConnectionLost && this.db && this.storageMode !== 'localstorage') this.reopenDatabase().catch(error => console.warn('Could not reopen IndexedDB:',error));
  });
  window.addEventListener('pagehide',() => this.handleAppPause());
  window.addEventListener('pageshow',() => { this.leavingForSite = false; });
  // The policy and support pages are always dark.
  window.addEventListener('pagehide',() => this.colorStatusBar('DARK'));
  window.addEventListener('pageshow',event => { if (event.persisted) this.applyTheme(this.currentTheme); });
  window.addEventListener('resize',() => { if (this.mode === 'rsvp') this.displayCurrentWord(); this.scheduleLiteBookmarkState(); });
  ['wheel','touchmove'].forEach(type => this.normalTextDisplay.addEventListener(type,() => { this.liteUserScrolling = true; },{passive:true}));
  this.normalTextDisplay.addEventListener('pointerdown',event => {
   // Dragging the text's own scrollbar moves the place too; a tap on the words does not (web only).
   if (this.isNativePlatform()) return;
   const box=this.normalTextDisplay.getBoundingClientRect();
   if (event.clientX-box.left >= this.normalTextDisplay.clientLeft+this.normalTextDisplay.clientWidth) this.liteUserScrolling=true;
  },{passive:true});
  this.normalTextDisplay.addEventListener('scroll',() => {
   if (!this.liteUserScrolling) return;
   clearTimeout(this.liteScrollTimer); this.liteScrollTimer = setTimeout(() => this.captureScrollPosition(),160);
  },{passive:true});
  this.normalTextDisplay.addEventListener('scroll',() => this.scheduleLiteBookmarkState(),{passive:true});
  window.addEventListener('online',() => this.updateOnlineStatus());
  window.addEventListener('offline',() => this.updateOnlineStatus());
 }
 openFilePicker(input) {
  const picker=window.Capacitor?.Plugins?.ReaderFiles;
  if(this.getPlatform()==='ios' && typeof picker?.pick === 'function') {
   if(this.litePickerBusy) return;
   this.litePickerBusy=true;
   this.runAsync(async()=>{
    try {
     const result=await picker.pick();
     if(result.cancelled) return;
     if(!result.name || !result.url || !result.token || typeof window.Capacitor.convertFileSrc !== 'function') {
      throw new Error(this.t('actionFailed'));
     }
     try {
      const response=await fetch(window.Capacitor.convertFileSrc(result.url));
      if(!response.ok) throw new Error(this.t('actionFailed'));
      const blob=await response.blob();
      const file=new File([blob],result.name,{type:'application/octet-stream'});
      const event={target:{files:[file],value:''}};
      if(input===this.libraryImportInput) await this.importLibrary(event);
      else await this.handleFileUpload(event);
     } finally { await picker.finish({token:result.token}); }
    } finally { this.litePickerBusy=false; }
   });
   return;
  }
  super.openFilePicker(input);
 }
 runAsync(task) { Promise.resolve().then(() => this.withDbRecovery(task)).catch(error => { console.error(error); this.showToast(error.message || this.t('actionFailed'),'error'); }); }
 localizeLite() {
  document.documentElement.lang = this.i18n.language;
  document.querySelectorAll('[data-lite]').forEach(el => el.textContent = this.lt(el.dataset.lite));
  document.querySelectorAll('[data-lite-aria]').forEach(el => el.setAttribute('aria-label',this.lt(el.dataset.liteAria)));
  this.i18n.apply();
  // i18n.apply() has just rewritten the data-i18n text: the Contents count and the ribbons are set after it.
  this.renderLiteBookmarkCount();
  this.scheduleLiteBookmarkState();
  const base = window.getAppBaseUrl();
  const locale = this.i18n.language === 'en' ? '' : this.i18n.language + '/';
  document.querySelectorAll('.full-version').forEach(el => el.href = this.isNativePlatform() ? base + '/full.html' : base + '/' + locale);
  this.updateLegalLinks(this.i18n.language);
  this.el('litePrivacy').textContent = this.lt(navigator.onLine ? (this.isNativePlatform() ? 'nativePrivacy' : 'privacy') : 'offline');
  if (this.library.length) this.el('textInputSection').querySelector('h1').textContent = this.lt('homeTitleReturning');
  this.updatePlaybackControls();
  this.updateFocusEntry(true);
 }
 setLanguage(language) {
  this.i18n.setLanguage(language);
  const url = new URL(location.href); url.searchParams.set('lang',this.i18n.language); history.replaceState(null,'',url);
  this.localizeLite(); this.renderLibrary(); this.updateContinueCard();
 }
 // The page reaches under the clock and battery, so their color follows the page, not the phone's own mode.
 colorStatusBar(style) {
  if (!this.isNativePlatform()) return;
  window.Capacitor?.Plugins?.SystemBars?.setStyle({style})?.catch?.(error => console.warn('Could not color the status bar:',error));
 }
 applyTheme(theme) {
  super.applyTheme(theme);
  this.colorStatusBar(theme === 'night' ? 'DARK' : 'LIGHT');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',theme === 'night' ? '#1c221f' : '#f8f7f2');
 }
 loadSettingsToForm() {
  super.loadSettingsToForm();
  document.querySelectorAll('[data-setting]').forEach(input => { input.checked=Boolean(this.settings[input.dataset.setting]); });
  document.querySelectorAll('[data-number-setting]').forEach(input => { input.value=this.settings[input.dataset.numberSetting]; });
  if (this.wpmInput) this.wpmInput.value = this.settings.wpm;
  const textSize = Math.max(18, Math.min(30, Math.round(this.settings.fontSize / 2.1)));
  if (this.fontSizeInput) this.fontSizeInput.value = textSize;
  document.documentElement.style.setProperty('--text-size',textSize + 'px');
  this.applyReadingFont(); this.updateSpeedControls();
  this.scheduleLiteBookmarkState();
 }
 resetSettings() {
  super.resetSettings();
  this.settings.litePairsEnabled=false;
  this.settings.chunkingEnabled=false;
  this.settings.fontFamily='serif';
  this.loadSettingsToForm(); this.saveSettings();
  if(this.mode==='rsvp') this.displayCurrentWord();
  if(this.mode==='rsvp' || this.mode==='normal') this.updateProgress();
 }
 updateSpeedControls() {
  const wpm = Math.round(this.settings.wpm);
  if (this.rsvpWpmLabel) this.rsvpWpmLabel.textContent = wpm + ' ' + ({en:'WPM',ru:'сл/мин',es:'ppm'}[this.i18n.language] || 'WPM');
  if (this.el('liteSpeedValue')) this.el('liteSpeedValue').textContent = wpm;
  if (this.wpmInput) this.wpmInput.value = wpm;
  if (this.prevWordBtn) this.prevWordBtn.disabled = wpm <= 100;
  if (this.nextWordBtn) this.nextWordBtn.disabled = wpm >= 1000;
 }
 getFrameAt(index) {
  return super.getFrameAt(index,{singleWord:!this.settings.litePairsEnabled});
 }
 displayCurrentWord() {
  super.displayCurrentWord();
  const focus=this.rsvpWordDisplay?.querySelector('.focus-letter');
  if (focus && this.settings.focusLetterColor === '#ff6b6b') {
   focus.style.color=this.currentTheme === 'night' ? '#edaa8f' : '#ad4c37';
  }
 }
 updatePlaybackControls() {
  if (!this.playPauseBtn) return;
  super.updatePlaybackControls();
  this.playPauseBtn.textContent = this.lt(this.isPlaying ? 'pause' : (this.wordsProcessedInRun ? 'resume' : 'play'));
  this.playPauseBtn.setAttribute('aria-label',this.playPauseBtn.textContent);
 }
 renderNormalText(options = {}) {
  this.liteUserScrolling = false; clearTimeout(this.liteScrollTimer);
  super.renderNormalText(options);
  // A book should be read as prose by assistive technology, not as hundreds of buttons.
  this.normalTextDisplay.querySelectorAll('[data-index]').forEach(span => {
   span.removeAttribute('role'); span.removeAttribute('aria-label'); span.removeAttribute('tabindex');
  });
  this.renderInlineNoteButtons({modal:this.el('liteNoteModal'),text:this.el('liteNoteText'),
   close:this.el('liteNoteClose'),label:this.lt('note'),className:'inline-note'});
  this.updateFocusEntry();
  this.scheduleLiteBookmarkState();
 }
 // Two quiet ways into speed reading: back to where it stopped, or from the text position.
 // The pair only appears when those two places are different.
 hasRsvpStop() {
  return this.mode === 'normal' && Number.isInteger(this.rsvpIndex) && this.words.length > 0
   && Math.abs(this.rsvpIndex - this.currentIndex) > 30;
 }
 updateFocusEntry(force = false) {
  const resume = this.el('resumeRSVPBtn'), start = this.el('startRSVPBtn'), label = this.el('startRSVPLabel');
  if (!resume || !start || !label) return;
  const split = this.hasRsvpStop();
  let percent = 0;
  if (split) {
   const total = this.countReadableWords();
   percent = total > 1 ? Math.round(100 * Math.max(0,this.wordOrdinalAtIndex(this.rsvpIndex) - 1) / (total - 1)) : 0;
  }
  const state = split + ':' + percent + ':' + this.i18n.language;
  if (!force && state === this.liteFocusEntryState) return;
  this.liteFocusEntryState = state;
  resume.hidden = !split;
  this.el('liteFocusChoice').classList.toggle('is-split',split);
  const key = split ? 'focusHere' : 'focus';
  label.dataset.lite = key; label.textContent = this.lt(key);
  start.setAttribute('aria-label',this.lt(split ? 'focusHereAria' : 'focus'));
  resume.setAttribute('aria-label',this.lt('focusResumeAria',{percent}));
  resume.title = this.lt('focusResumeAria',{percent});
 }
 resumeRSVP() {
  if (!Number.isInteger(this.rsvpIndex) || !this.words.length) { this.captureScrollPosition(); this.startRSVP(); return; }
  this.liteUserScrolling = false; clearTimeout(this.liteScrollTimer);
  this.currentIndex = this.nearestReadableIndex(this.clampIndex(this.rsvpIndex,this.words.length));
  this.startRSVP();
 }
 setCurrentWordIndex(index, options = {}) {
  this.liteUserScrolling = false; clearTimeout(this.liteScrollTimer);
  super.setCurrentWordIndex(index,options);
 }
 // A page is whole lines. Forward, the first line that was not fully on screen comes up flush with the top edge;
 // backward, the line just above the first fully visible one lands flush with the bottom edge. Nothing already
 // read stays at the edge and nothing is skipped. At the end of the rendered window the next window is shown.
 turnPage(direction) {
  if (this.mode !== 'normal' || !this.words.length) return;
  const view=this.normalTextDisplay, spans=view.querySelectorAll('[data-index]');
  const box=view.getBoundingClientRect(), viewTop=box.top, viewBottom=box.top+view.clientHeight;
  const max=Math.max(0,view.scrollHeight-view.clientHeight), lineHeight=this.textLineHeight(), slack=2; // sub-pixel noise
  // A word that wraps over two lines has a box on each of them.
  const linesOf=span => {
   const rects=span.getClientRects();
   return Array.from(rects.length ? rects : [span.getBoundingClientRect()],rect => this.textLineBox(rect,lineHeight,span));
  };
  // Lines run top to bottom in reading order, so a test that flips from false to true can be searched by halving.
  const firstSpan=test => {
   let low=0, high=spans.length;
   while (low<high) { const mid=(low+high)>>1; if (test(spans[mid])) high=mid; else low=mid+1; }
   return low;
  };
  let target=direction>0 ? max : 0; // no further line in this window: go to its end
  if (direction>0) {
   const hidden=firstSpan(span => linesOf(span).pop().bottom>viewBottom+slack);
   if (hidden<spans.length) target=view.scrollTop+linesOf(spans[hidden]).find(line => line.bottom>viewBottom+slack).top-viewTop;
  } else {
   const shown=firstSpan(span => linesOf(span).pop().top>=viewTop-slack);
   const first=shown<spans.length ? linesOf(spans[shown]).find(line => line.top>=viewTop-slack) : null;
   // The line right above the first fully visible one: the last box before it that is on an earlier line.
   for (let index=Math.min(shown,spans.length-1); index>=0; index--) {
    const above=linesOf(spans[index]).reverse().find(line => !first || line.top<first.top-lineHeight/2);
    if (above) { target=view.scrollTop+above.bottom-viewBottom; break; }
   }
  }
  const next=Math.max(0,Math.min(max,target));
  if (direction*(next-view.scrollTop)>2) {
   view.scrollTo({top:next,behavior:'auto'}); this.liteUserScrolling=true; this.captureScrollPosition(); return;
  }
  if (direction>0) this.showLaterText(); else this.showEarlierText();
 }
 // After a window change the saved place follows the text that is now at the top.
 afterWindowAlign() { this.liteUserScrolling=true; this.captureScrollPosition(); }
 captureScrollPosition() {
  if (!this.liteUserScrolling || this.mode !== 'normal') return;
  const spans = this.normalTextDisplay.querySelectorAll('[data-index]');
  if (!spans.length) return;
  const boundary = this.normalTextDisplay.getBoundingClientRect().top + 24;
  let low = 0, high = spans.length - 1;
  while (low < high) {
   const mid = Math.floor((low + high) / 2);
   if (spans[mid].getBoundingClientRect().bottom < boundary) low = mid + 1; else high = mid;
  }
  super.setCurrentWordIndex(Number(spans[low].dataset.index),{scroll:false});
  this.liteUserScrolling = false;
 }
 handleAppPause() { this.captureScrollPosition(); super.handleAppPause(); }
 updatePauseContext() {
  if (!this.rsvpPauseContext) return;
  const show=this.mode==='rsvp' && !this.isPlaying && this.words.length>0;
  this.rsvpPauseContext.setAttribute('aria-hidden',show?'false':'true');
  this.rsvpPauseContext.replaceChildren();
  if (show) this.renderPauseContext(this.currentIndex,true);
 }
 renderPauseContext(center,showCurrent=false) {
  const pane=this.rsvpPauseContext;
  const start=Math.max(0,center-120), end=Math.min(this.words.length,center+150);
  pane.replaceChildren(); pane.setAttribute('aria-label',this.lt('contextHint'));
  if(start>0) {
   const earlier=document.createElement('button'); earlier.className='context-more';
   earlier.textContent=this.lt('earlierContext'); earlier.addEventListener('click',()=>this.renderPauseContext(start-1));
   pane.append(earlier,document.createElement('br'));
  }
  for(let index=start;index<end;index++) {
   if (!this.isReadableToken(this.words[index])) { pane.append(document.createElement('br')); continue; }
   const word=document.createElement('span'); word.textContent=this.displayToken(index)+' ';
   if(index===this.currentIndex) {word.className='pause-current';word.setAttribute('aria-current','location');}
   word.addEventListener('click',()=>{this.setCurrentWordIndex(index,{scroll:false});this.displayCurrentWord();});
   pane.append(word);
  }
  if(end<this.words.length) {
   const later=document.createElement('button'); later.className='context-more';
   later.textContent=this.lt('laterContext'); later.addEventListener('click',()=>this.renderPauseContext(end));
   pane.append(document.createElement('br'),later);
  }
  requestAnimationFrame(()=>{
   const current=pane.querySelector('.pause-current');
   if(showCurrent && current) {
    // Measure on screen rather than through offsetParent, so the stopped word lands in the middle of the block.
    const paneBox=pane.getBoundingClientRect(), wordBox=current.getBoundingClientRect();
    pane.scrollTop=Math.max(0,pane.scrollTop+(wordBox.top+wordBox.height/2)-(paneBox.top+paneBox.height/2));
   } else pane.scrollTop=0;
  });
 }
 updateProgress() {
  this.updateFocusEntry();
  this.scheduleLiteBookmarkState();
  const total = this.countReadableWords();
  const current = total ? this.wordOrdinalAtIndex(this.currentIndex) : 0;
  const progress = total > 1 ? Math.round(100 * Math.max(0,current - 1) / (total - 1)) : 0;
  this.progressText.textContent = progress + '%';
  const remaining=Math.max(0,total-current);
  const rhythmKey=[this.settings.wpm,this.settings.litePairsEnabled,this.settings.balancedPairsEnabled,
   this.settings.lengthScaling,this.settings.commaPause,this.settings.periodPause,this.settings.semicolonPause].join(':');
  if(!this.liteEstimate || this.liteEstimate.key!==rhythmKey
   || this.liteEstimate.words!==this.words || Math.abs(current-this.liteEstimate.ordinal)>=200) {
   this.liteEstimate={key:rhythmKey,words:this.words,ordinal:current,
    wpm:this.estimateEffectiveWpm(this.currentIndex,120) || this.settings.wpm};
  }
  const minutes=Math.ceil(remaining / Math.max(1,this.liteEstimate.wpm));
  this.el('liteFocusProgress').textContent=progress+'%\n~'+minutes+' '+this.lt('minutes');
  const stats=this.el('liteSessionStats');
  if(stats) {
   stats.hidden=this.mode!=='rsvp' || !total;
   if(!stats.hidden) {
    const runStart=this.wordOrdinalAtIndex(this.rsvpRunStartIndex || 0);
    const session=Math.min(100,Math.max(0,Math.round(100*Math.max(0,current-runStart+1)/Math.max(1,total-runStart+1))));
    const active=this.getActivePlaybackMinutes();
    const speed=this.wordsProcessedInRun>=3 && active >= 1/120
     ? this.t('targetActual',{target:Math.round(this.settings.wpm),actual:Math.max(1,Math.round(this.wordsProcessedInRun/active))})
     : this.t('targetEstimated',{target:Math.round(this.settings.wpm),actual:Math.round(this.liteEstimate.wpm)});
    stats.textContent=this.t('rsvpProgress',{session,book:progress,time:this.calculateReadingTime(remaining,this.liteEstimate.wpm)})+' · '+speed;
   }
  }
  this.rsvpScrubber.value = total > 1 ? Math.round(1000 * Math.max(0,current - 1) / (total - 1)) : 0;
  this.rsvpScrubber.disabled = total < 2;
  this.rsvpScrubber.setAttribute('aria-valuetext',this.t('readingPositionValue',{progress,current,total}));
  this.updateSpeedControls();
 }
 // Contents: chapter, where it is in the book, where we are, where speed reading stopped.
 renderToc() {
  this.tocList.replaceChildren();
  const chapters = this.normalizeChapters(this.currentChapters);
  if (!chapters.length) {
   const empty = document.createElement('li'); empty.className = 'empty-state'; empty.textContent = this.t('noChapters');
   this.tocList.appendChild(empty); return;
  }
  const total = this.countReadableWords();
  const chapterAt = index => { let found = 0; chapters.forEach((chapter,i) => { if (chapter.wordIndex <= index) found = i; }); return found; };
  const here = chapterAt(this.currentIndex);
  const stop = Number.isInteger(this.rsvpIndex) ? chapterAt(this.rsvpIndex) : -1;
  chapters.forEach((chapter,i) => {
   const item = document.createElement('li'), button = document.createElement('button');
   button.type = 'button'; button.className = 'toc-button';
   button.style.paddingLeft = (14 + (chapter.level - 1) * 16) + 'px';
   const title = document.createElement('span'); title.className = 'toc-title'; title.textContent = chapter.title;
   const meta = document.createElement('small'); meta.className = 'toc-meta';
   const ordinal = this.wordOrdinalAtIndex(chapter.wordIndex);
   meta.textContent = this.t('chapterPosition',{progress:total > 0 ? Math.round(100 * ordinal / total) : 0,word:this.i18n.formatNumber(Math.max(1,ordinal))});
   button.append(title,meta);
   const tags = document.createElement('span'); tags.className = 'toc-tags';
   if (i === here) {
    button.classList.add('current'); button.setAttribute('aria-current','location');
    const tag = document.createElement('span'); tag.className = 'toc-tag here'; tag.textContent = this.lt('tocHere'); tags.append(tag);
   }
   if (i === stop && !(this.mode === 'rsvp' && stop === here)) {
    button.classList.add('stopped');
    const tag = document.createElement('span'); tag.className = 'toc-tag stop'; tag.textContent = '▶ ' + this.lt('tocStop'); tags.append(tag);
   }
   if (tags.childElementCount) button.append(tags);
   button.addEventListener('click',() => this.goToChapter(chapter));
   item.append(button); this.tocList.append(item);
  });
 }
 updateCurrentBookInfo() {
  const name = this.currentBookName || this.bookNameInput.value.trim() || this.t('draft');
  this.currentBookInfo.textContent = name; this.rsvpBookTitle.textContent = name;
  this.el('liteTocBtn').hidden = !this.words.length;
 }
 updateStorageStatus() { /* Storage details belong in the full reader, not the reading surface. */ }
 updateLibraryButton() {}
 updateOnlineStatus() {
  if (this.el('litePrivacy')) this.el('litePrivacy').textContent = this.lt(navigator.onLine ? (this.isNativePlatform() ? 'nativePrivacy' : 'privacy') : 'offline');
  this.updateContinueCard();
 }
 async loadLibrary() {
  await super.loadLibrary(); this.renderLibrary();
  // Adds and deletes reload the library: the Contents count and the ribbons follow it.
  this.renderLiteBookmarkCount(); this.scheduleLiteBookmarkState();
 }
 renderLibrary() {
  if (!this.booksList) return;
  this.booksList.replaceChildren();
  const books = [...this.library].sort((a,b) => new Date(b.lastRead || b.updatedAt || 0) - new Date(a.lastRead || a.updatedAt || 0));
  const matches=books.filter(book=>!this.libraryFilter || `${book.name} ${book.fileName || ''}`.toLowerCase().includes(this.libraryFilter));
  matches.forEach(book => {
   const row = document.createElement('li'); row.className = 'book-row';
   const open = document.createElement('button'); open.type = 'button'; open.className = 'book-open'; open.dataset.bookId = book.id;
   const cover = document.createElement('span'); cover.className = 'book-spine'; cover.setAttribute('aria-hidden','true'); cover.textContent = Array.from(book.name || '?')[0];
   const text = document.createElement('span'); text.className = 'book-copy';
   const title = document.createElement('strong'); title.textContent = book.name;
   const progress = document.createElement('small');
   progress.textContent = this.lt('progress',{progress:Math.round(100 * this.clampIndex(Number(book.currentIndex) || 0,book.tokenCount || 1) / Math.max(1,(book.tokenCount || 1) - 1))});
   text.append(title,progress); open.append(cover,text);
   open.addEventListener('click',() => this.runAsync(() => this.openBookLite(book.id)));
   const more = document.createElement('button'); more.type = 'button'; more.className = 'book-more'; more.textContent = '···'; more.setAttribute('aria-label',this.lt('more',{name:book.name}));
   more.addEventListener('click',() => {
    this.liteMenuBook = book.id; this.el('liteBookTitle').textContent = book.name;
    this.openModal(this.el('liteBookModal'),this.el('liteBookClose'),more);
   });
   row.append(open,more); this.booksList.append(row);
  });
  this.el('liteBookCount').textContent = books.length ? this.formatBookCount(books.length) : '';
  this.el('liteLibrarySearchBtn').hidden=books.length===0;
  if(!books.length) {
   this.librarySearchInput.hidden=true; this.librarySearchInput.value=''; this.libraryFilter='';
   this.el('liteLibrarySearchBtn').setAttribute('aria-expanded','false');
  }
  this.el('liteNoLibraryMatches').hidden=books.length===0 || matches.length>0 || !this.libraryFilter;
  this.el('liteEmpty').hidden = books.length > 0;
  this.textInputSection.classList.toggle('has-books',books.length > 0);
  this.textInputSection.querySelector('h1').textContent = this.lt(books.length ? 'homeTitleReturning' : 'homeTitle');
 }
 // Bookmarks. One ribbon in each reading header: outline when the page on screen holds none, filled when it holds
 // one (speed reading: one within ten words of the current word). A tap adds one at the place on screen with an
 // auto name, removes a lone auto-named one, and opens the list when there is more than that to choose from.
 // Everything here reads the bookmarks already in memory; only a tap that adds or removes touches storage.
 openToc(trigger = null) {
  this.renderLiteBookmarkCount();
  super.openToc(trigger);
 }
 liteCurrentBookmarks() {
  const book = this.currentBookId ? (this.library || []).find(item => item.id === String(this.currentBookId)) : null;
  return Array.isArray(book?.bookmarks) ? book.bookmarks : [];
 }
 // Bookmarks on the page on screen (normal mode) or near `center` (speed reading). `center` is the word being bookmarked.
 liteBookmarksOnPage(center = this.currentIndex) {
  const bookmarks = this.liteCurrentBookmarks();
  if (!bookmarks.length || !this.words?.length) return [];
  let range = null;
  if (this.mode === 'rsvp') range = {from:center-10,to:center+10};
  else if (this.mode === 'normal') range = this.liteVisibleWordRange(center);
  if (!range) return [];
  return bookmarks.filter(bookmark => bookmark.index >= range.from && bookmark.index <= range.to);
 }
 // First to last word with any part on screen. The rendered spans are in reading order, so two binary searches
 // find the ends; nothing loops over the whole window.
 liteVisibleWordRange(center) {
  const range = {from:center,to:center}, view = this.normalTextDisplay, spans = view.querySelectorAll('[data-index]');
  if (!spans.length || view.clientHeight <= 0) return range;
  const top = view.getBoundingClientRect().top, bottom = top + view.clientHeight;
  const firstWhere = test => { let low=0, high=spans.length; while (low<high) { const mid=(low+high)>>1; if (test(spans[mid])) high=mid; else low=mid+1; } return low; };
  const first = firstWhere(span => span.getBoundingClientRect().bottom >= top);
  const beyond = firstWhere(span => span.getBoundingClientRect().top >= bottom);
  if (first < beyond) {
   range.from = Math.min(range.from, Number(spans[first].dataset.index));
   range.to = Math.max(range.to, Number(spans[beyond-1].dataset.index));
  }
  return range;
 }
 // An auto name is "NN% — " and then exactly one of the two defaults for that bookmark's excerpt: the classic one (the
 // first 32 characters) or the lite one (liteShortName). The percent is never compared.
 isAutoNamedBookmark(bookmark) {
  const match = /^\d+% — /.exec(String(bookmark?.name || ''));
  if (!match) return false;
  const rest = bookmark.name.slice(match[0].length).trim();
  const excerpt = String(bookmark.excerpt || '').trim();
  return rest === excerpt.slice(0, 32).trim() || rest === this.liteShortName(excerpt).trim();
 }
 // Lite excerpts start at the bookmarked word and run about twelve readable words on, so the first word is on the page.
 // The classic site keeps its own makeExcerpt; this override exists only in lite.
 bookmarkDefaults(index) {
  const excerpt = this.liteExcerpt(index);
  const wordNumber = this.wordOrdinalAtIndex(index);
  const percent = Math.round((wordNumber / Math.max(this.countReadableWords(), 1)) * 100);
  return { excerpt, name: `${percent}% — ${this.liteShortName(excerpt)}` };
 }
 liteExcerpt(index, count = 12) {
  const words = [];
  for (let at = Math.max(index, 0); at < this.words.length && words.length < count; at++) {
   if (this.isReadableToken(this.words[at])) words.push(this.words[at]);
  }
  return words.join(' ');
 }
 // The name stops at a word boundary when it can (about 32 characters). It stays a prefix of the excerpt.
 liteShortName(excerpt) {
  if (excerpt.length <= 32) return excerpt;
  const head = excerpt.slice(0, 33), at = head.lastIndexOf(' ');
  return at >= 16 ? head.slice(0, at) : excerpt.slice(0, 32).trimEnd();
 }
 scheduleLiteBookmarkState() {
  if (this.liteBookmarkFrame) return;
  // One measurement per frame, however many word changes happen in it (speed reading calls this on every word).
  this.liteBookmarkFrame = requestAnimationFrame(() => { this.liteBookmarkFrame = 0; this.renderLiteBookmarkState(); });
 }
 renderLiteBookmarkState() {
  const buttons = ['liteBookmarkBtn','liteFocusBookmark'].map(id => this.el(id)).filter(Boolean);
  if (!buttons.length) return;
  const onPage = this.mode === 'normal' || this.mode === 'rsvp' ? this.liteBookmarksOnPage() : [];
  const filled = onPage.length > 0;
  const label = !filled ? this.lt('bookmarkAdd')
   : onPage.length === 1 && this.isAutoNamedBookmark(onPage[0]) ? this.lt('bookmarkRemove') : this.lt('bookmarkOnPage');
  const key = filled + '|' + label;
  if (key === this.liteBookmarkKey) return;
  this.liteBookmarkKey = key;
  buttons.forEach(button => {
   button.setAttribute('aria-pressed',String(filled)); button.setAttribute('aria-label',this.t('bookmark')); button.title = label;
  });
 }
 renderLiteBookmarkCount() {
  const button = this.el('liteOpenBookmarks');
  if (!button) return;
  const count = this.liteCurrentBookmarks().length;
  button.textContent = count ? `${this.t('bookmarks')} · ${this.i18n.formatNumber(count)}` : this.t('bookmarks');
 }
 // The place, the book and the new record are fixed at the tap, before any await: in speed reading the words move on
 // while the bookmark is saved. A retried save writes the same record, and a book switched during the save is never
 // mixed with this one. The busy flag is set at the tap and released when the action ends. A tap within 400 ms of the
 // last accepted one is ignored too: a double tap means "added", never "added and removed".
 toggleLiteBookmark(trigger = null) {
  const now = performance.now();
  if (this.liteBookmarkBusy || !this.words?.length || now - (this.liteBookmarkTapAt ?? -Infinity) < 400) return;
  this.liteBookmarkTapAt = now;
  this.captureScrollPosition();
  const place = this.currentIndex, bookId = this.currentBookId;
  const onPage = this.liteBookmarksOnPage(place);
  const plan = { bookId, onPage, trigger, bookmark: onPage.length ? null : this.liteNewBookmark(place),
   bookGeneration: bookId ? this.getBookWriteGeneration(bookId) : null };
  this.runLiteBookmarkTask((state) => this.applyLiteBookmarkToggle(plan, state));
 }
 // Every lite bookmark write runs here. A write that has not settled after liteBookmarkTimeoutMs (8 s) is given up: one
 // localized error, and the busy flag is released. A late result then only updates the state, quietly. A storage error
 // is logged in full and shown as the localized actionFailed text. withDbRecovery may run the task again; that is safe
 // because every step writes the same record. The busy flag holds this run's number, so only this run can release it.
 runLiteBookmarkTask(task) {
  const run = (this.liteBookmarkRun = (this.liteBookmarkRun || 0) + 1);
  const state = { expired: false }, timeout = Symbol('timeout');
  let timer = 0;
  this.liteBookmarkBusy = run;
  const timedOut = new Promise((resolve) => {
   timer = setTimeout(() => { state.expired = true; resolve(timeout); }, this.liteBookmarkTimeoutMs || 8000);
  });
  const work = Promise.resolve().then(() => this.withDbRecovery(() => task(state)));
  work.catch((error) => { if (state.expired) console.error('Late bookmark action failed:', error); });
  Promise.race([work, timedOut])
   .then((result) => {
    if (result !== timeout) return;
    console.error('Bookmark action did not finish in time.');
    this.showToast(this.t('actionFailed'), 'error');
   })
   .catch((error) => {
    console.error(error);
    if (!state.expired) this.showToast(this.t('actionFailed'), 'error');
   })
   .finally(() => {
    clearTimeout(timer);
    if (this.liteBookmarkBusy === run) this.liteBookmarkBusy = false;
   });
 }
 async applyLiteBookmarkToggle(plan, state) {
  if (!plan.onPage.length) {
   const saved = await this.liteSaveBookmark(plan);
   if (!saved) throw new Error('The bookmark was not saved.');
   if (!state.expired) this.showToast(this.t('bookmarkAdded'));
   return;
  }
  if (plan.onPage.length === 1 && this.isAutoNamedBookmark(plan.onPage[0])) {
   const saved = await this.liteDeleteBookmark(plan.bookId, plan.onPage[0].id);
   if (!saved) throw new Error('The bookmark was not removed.');
   if (!state.expired) this.showToast(this.t('bookmarkRemoved'));
   return;
  }
  // Several on this page, or one with a name of its own: nothing is removed silently; the list shows them.
  await this.openBookmarksForCurrentBook(plan.trigger);
 }
 // The record a new lite bookmark is saved as: the same fields as the classic path, built once at the tap.
 liteNewBookmark(place) {
  const { excerpt, name } = this.bookmarkDefaults(place);
  return { id: this.createId(), name, index: this.clampIndex(place, this.words.length), excerpt, createdAt: new Date().toISOString() };
 }
 // Saves to the tapped book. A retry finds the record already stored and adds nothing.
 async liteSaveBookmark(plan) {
  if (!plan.bookId) return null;
  const savedBook = await this.mutateBook(plan.bookId, (latest) => {
   if (latest.bookmarks.some((item) => item.id === plan.bookmark.id || item.index === plan.bookmark.index)) return latest;
   const now = new Date().toISOString();
   return { ...latest, currentIndex: plan.bookmark.index, bookmarks: [...latest.bookmarks, plan.bookmark], lastRead: now, updatedAt: now };
  }, { bookGeneration: plan.bookGeneration });
  return this.liteAfterWrite(savedBook);
 }
 // Removes one bookmark from the tapped book. A retry finds it already gone and changes nothing.
 async liteDeleteBookmark(bookId, bookmarkId) {
  if (!bookId) return null;
  const savedBook = await this.mutateBook(bookId, (latest) => {
   if (!latest.bookmarks.some((item) => item.id === bookmarkId)) return latest;
   return { ...latest, bookmarks: latest.bookmarks.filter((item) => item.id !== bookmarkId), updatedAt: new Date().toISOString() };
  });
  return this.liteAfterWrite(savedBook);
 }
 // After a committed write the in-memory library takes the saved book, so the ribbon and Contents follow it even if the
 // library reload fails. That failure is logged, not shown: the bookmark is stored.
 async liteAfterWrite(savedBook) {
  if (!savedBook) return null;
  this.updateBookInMemory(savedBook);
  try { await this.loadLibrary(); }
  catch (error) { console.warn('Bookmark saved; the library reload failed:', error); }
  this.renderLiteBookmarkCount();
  this.scheduleLiteBookmarkState();
  if (this.isBookmarksListOpen() && this.bookmarksModalBookId === savedBook.id) this.renderBookmarks(savedBook);
  return savedBook;
 }
 // Lite rows: one button that goes to the place, and one quiet delete icon. An auto-named bookmark shows its excerpt as
 // the title; a named one shows the name, with the excerpt under it on one line. Meta: "14% · 28 дек.".
 buildBookmarkItem(book, bookmark, ordinalAt) {
  const item = document.createElement('li');
  item.className = 'bookmark-item';
  const auto = this.isAutoNamedBookmark(bookmark);
  const heading = auto ? (bookmark.excerpt || bookmark.name) : bookmark.name;
  const open = document.createElement('button');
  open.type = 'button'; open.className = 'bookmark-open';
  open.addEventListener('click', () => this.runAsync(() => this.goToBookmark(book.id, bookmark.id)));
  const title = document.createElement('span'); title.className = 'bookmark-title'; title.textContent = heading;
  open.append(title);
  if (!auto && bookmark.excerpt) {
   const excerpt = document.createElement('span'); excerpt.className = 'bookmark-excerpt'; excerpt.textContent = bookmark.excerpt;
   open.append(excerpt);
  }
  const meta = document.createElement('span'); meta.className = 'bookmark-meta'; meta.textContent = this.liteBookmarkMeta(book, bookmark, ordinalAt);
  open.append(meta);
  const remove = document.createElement('button');
  remove.type = 'button'; remove.className = 'bookmark-delete';
  remove.title = `${this.t('delete')}: ${heading}`;
  remove.setAttribute('aria-label', `${this.t('delete')}: ${heading}`);
  remove.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4.5 7h15M9.5 7V4.8h5V7M6.5 7l.9 12.2h9.2L17.5 7M10 10.8v5.4M14 10.8v5.4"/></svg>';
  remove.addEventListener('click', () => this.runLiteBookmarkTask((state) => this.removeLiteBookmarkRow(book, bookmark, item, state)));
  item.append(open, remove);
  return item;
 }
 // "14% · 28 дек.": the share of the book, then the day and short month. The year is added only when it is not this year.
 liteBookmarkMeta(book, bookmark, ordinalAt) {
  const wordNumber = ordinalAt(bookmark.index);
  const progress = book.wordCount > 0 ? Math.round((wordNumber / book.wordCount) * 100) : 0;
  const created = new Date(bookmark.createdAt);
  if (Number.isNaN(created.getTime())) return `${progress}%`;
  const thisYear = created.getFullYear() === new Date().getFullYear();
  const options = thisYear ? {day:'numeric',month:'short'} : {day:'numeric',month:'short',year:'numeric'};
  return `${progress}% · ${this.i18n.formatDate(created, options)}`;
 }
 // The list is rebuilt after a delete. Focus goes to the row that took the deleted one's place, else to Close.
 async removeLiteBookmarkRow(book, bookmark, item, state) {
  const at = [...this.bookmarksList.children].indexOf(item);
  const saved = await this.liteDeleteBookmark(book.id, bookmark.id);
  if (!saved) throw new Error('The bookmark was not removed.');
  if (state.expired) return;
  const next = this.bookmarksList.children[at]?.querySelector('.bookmark-open');
  (next || this.closeBookmarksBtn).focus();
 }
 showSection(section) {
  if (section === 'library') section = 'input';
  const views = {input:this.textInputSection,normal:this.normalReadingSection,rsvp:this.rsvpReadingSection};
  Object.entries(views).forEach(([key,view]) => { view.hidden = key !== section; view.style.display = ''; });
  document.body.dataset.screen = section;
  if (section !== 'input') window.scrollTo(0,0);
  this.updateFocusEntry();
  this.updateDocumentTitle();
  this.scheduleLiteBookmarkState();
 }
 async restoreLastSession() {
  await super.restoreLastSession();
  this.mode = 'input'; this.showSection('input');
  // The restored place is the one the book holds now, so leaving this tab unmoved records nothing.
  if (this.currentBookId && this.words.length) this.rememberReaderPosition(this.currentBookId,this.currentIndex,this.rsvpIndex);
 }
 async backToInput() {
  if (this.webBookOpened) { await this.leaveForSite(); return; }
  this.captureScrollPosition(); this.pause();
  if (this.words.length) await this.persistReadingPosition();
  this.mode = 'input'; this.showSection('input');
  await this.saveDraft(); await this.loadLibrary();
 }
 async allowDraftReplacement() {
  if (this.currentBookId || !this.textInput.value.trim()) return true;
  const proceed=await this.showActionDialog({title:this.lt('draftTitle'),message:this.lt('draftHint'),confirmLabel:this.lt('openAnyway')});
  if (!proceed) return false;
  return Boolean(await this.saveCurrentTextAsBook({silent:true}));
 }
 async openBookLite(id) {
  await this.ready;
  if (!id || !await this.allowDraftReplacement()) return;
  if (this.words.length) await this.persistReadingPosition();
  const book = await this.loadBook(id,{start:true});
  if (book) this.focusReadingText();
 }
 async addAndRead(name,parsed,type,options = {}) {
  if (this.words.length) await this.persistReadingPosition();
  const book = await this.addParsedBookToLibrary(name,parsed,type,{...options,select:true,silent:true});
  if (book) await this.loadBook(book.id,{start:true});
  if (book && this.lastImportRefreshedNotes) this.showToast(this.lt('notesAdded'));
  return book;
 }
 async handleFileUpload(event) {
  await this.ready;
  const file = event.target.files?.[0]; if (!file) return;
  this.loadFileBtn.disabled = true; this.el('litePrivacy').textContent = this.lt('loading');
  try {
   if (!await this.allowDraftReplacement()) return;
   const extension = this.getFileExtension(file.name,file.type);
   const parsed = await this.extractBookFromFile(file,extension);
   await this.addAndRead(this.nameFromFile(file.name),parsed,extension,{fileName:file.name});
  } finally { event.target.value = ''; this.loadFileBtn.disabled = false; this.updateOnlineStatus(); }
 }
 async exportLibrary() {
  await this.ready;
  this.captureScrollPosition();
  if (this.words.length) await this.persistReadingPosition();
  return super.exportLibrary();
 }
 async savePastedText() {
  await this.ready;
  const text = this.el('litePasteText').value.trim(); if (!text) return;
  this.assertTextTokenSafety(text,{requireReadable:true});
  // Close before a possible draft confirmation so focus/inert state stays correct.
  this.closeModal(this.el('litePasteModal'));
  if (!await this.allowDraftReplacement()) return;
  const name = this.el('litePasteTitle').value.trim() || this.makeDefaultBookName(text);
  this.el('litePasteSubmit').disabled = true;
  try {
   await this.addAndRead(name,{text,chapters:[]},'text');
   this.el('litePasteText').value = ''; this.el('litePasteTitle').value = '';
  } finally { this.el('litePasteSubmit').disabled = false; }
 }
 async openBuiltInDemo() {
  await this.ready;
  const existing = this.library.find(book => book.sourceType === 'demo');
  if (existing) { await this.openBookLite(existing.id); return; }
  if (!await this.allowDraftReplacement()) return;
  const sample = {en:'sample_text.txt',ru:'sample_text_ru.txt',es:'sample_text_es.txt'}[this.i18n.language];
  const response = await fetch(window.resolveAppPath(sample)); if (!response.ok) throw new Error(this.t('demoLoadFailed'));
  await this.addAndRead(this.t('demoBookTitle'),{text:await response.text(),chapters:[]},'demo');
 }
};
})();
