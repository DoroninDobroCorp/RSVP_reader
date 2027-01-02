const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { test } = require('node:test');
const vm = require('node:vm');
const { JSDOM } = require('jsdom');

async function loadReaders(htmlFile = null) {
  const appSource = await readFile(new URL('../../app.js', `file://${__dirname}/`), 'utf8');
  const liteSource = await readFile(new URL('../../lite.js', `file://${__dirname}/`), 'utf8');
  const html = htmlFile
    ? await readFile(new URL(`../../${htmlFile}`, `file://${__dirname}/`), 'utf8')
    : '<!doctype html><html><body></body></html>';
  const dom = new JSDOM(html, { url: 'https://hummingread.website/lite.html' });
  const win = dom.window;
  const docListeners = [];
  const doc = new Proxy(win.document, {
    get(target, prop) {
      if (prop === 'addEventListener') {
        return (type, fn, opts) => {
          if (type === 'DOMContentLoaded') return;
          docListeners.push({ type, fn, opts });
          return target.addEventListener(type, fn, opts);
        };
      }
      const value = Reflect.get(target, prop);
      return typeof value === 'function' ? value.bind(target) : value;
    }
  });
  win.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  win.paceflowI18n = { language: 'en', setLanguage() {}, t: (k) => k };
  const context = vm.createContext({
    window: win,
    document: doc,
    location: win.location,
    localStorage: win.localStorage,
    sessionStorage: win.sessionStorage,
    matchMedia: win.matchMedia,
    Element: win.Element,
    HTMLElement: win.HTMLElement,
    Node: win.Node,
    Event: win.Event,
    KeyboardEvent: win.KeyboardEvent,
    URL: win.URL,
    URLSearchParams: win.URLSearchParams,
    console,
    setTimeout,
    clearTimeout,
    requestAnimationFrame: (fn) => fn(),
  });
  vm.runInContext(appSource + '\nthis.__RSVPReader = RSVPReader;', context);
  vm.runInContext(liteSource + '\nthis.__HummingReadLite = window.HummingReadLite;', context);
  return {
    RSVPReader: context.__RSVPReader,
    HummingReadLite: context.__HummingReadLite,
    window: win,
    document: win.document,
    docListeners,
  };
}

function makeFakeReader(ReaderClass, overrides = {}) {
  const calls = [];
  const reader = Object.create(ReaderClass.prototype);
  reader.activeModal = null;
  reader.mode = 'rsvp';
  reader.settings = { hardwareControls: false, wpm: 350 };
  reader.prevWordBtn = { id: 'prevWordBtn' };
  reader.nextWordBtn = { id: 'nextWordBtn' };
  reader.rewindWordsBtn = { id: 'rewindWordsBtn' };
  reader.togglePlayPause = () => calls.push(['togglePlayPause']);
  reader.startRSVP = () => calls.push(['startRSVP']);
  reader.stopRSVP = () => calls.push(['stopRSVP']);
  reader.adjustSpeed = (delta, btn) => calls.push(['adjustSpeed', delta, btn?.id || null]);
  reader.flashSpeedButton = (btn) => calls.push(['flashSpeedButton', btn?.id || null]);
  reader.rewindReadableWords = (n) => calls.push(['rewindReadableWords', n]);
  reader.openReaderSearch = () => calls.push(['openReaderSearch']);
  reader.closeActiveModal = () => calls.push(['closeActiveModal']);
  reader.trapModalFocus = () => calls.push(['trapModalFocus']);
  reader.captureScrollPosition = () => calls.push(['captureScrollPosition']);
  reader.turnPage = (step) => calls.push(['turnPage', step]);
  reader.openModal = (modal) => calls.push(['openModal', modal?.id || null]);
  reader.isNativePlatform = () => false;
  reader.getPlatform = () => 'web';
  Object.assign(reader, overrides);
  return { reader, calls };
}

function makeKeyEvent(code, target, extra = {}) {
  let prevented = false;
  return {
    code,
    key: extra.key ?? (code === 'Space' ? ' ' : code),
    target,
    altKey: false,
    ctrlKey: false,
    metaKey: false,
    repeat: false,
    ...extra,
    preventDefault() { prevented = true; },
    get defaultPrevented() { return prevented; }
  };
}

test('isTextEntryTarget distinguishes real text fields from buttons and range sliders', async () => {
  const { RSVPReader, document } = await loadReaders();
  const { reader } = makeFakeReader(RSVPReader);

  for (const type of ['text', 'search', 'url', 'email', 'password', 'number', '']) {
    const input = document.createElement('input');
    if (type) input.setAttribute('type', type);
    assert.equal(reader.isTextEntryTarget(input), true, `input[type="${type}"] should be text entry`);
  }

  assert.equal(reader.isTextEntryTarget(document.createElement('textarea')), true);
  assert.equal(reader.isTextEntryTarget(document.createElement('select')), true);

  const editable = document.createElement('div');
  editable.setAttribute('contenteditable', 'true');
  assert.equal(reader.isTextEntryTarget(editable), true);

  const nonEditable = document.createElement('div');
  nonEditable.setAttribute('contenteditable', 'false');
  assert.equal(reader.isTextEntryTarget(nonEditable), false);

  const range = document.createElement('input');
  range.setAttribute('type', 'range');
  assert.equal(reader.isTextEntryTarget(range), false);

  const button = document.createElement('button');
  assert.equal(reader.isTextEntryTarget(button), false);
});

test('app.js handleKeyboard always pauses on Space and changes speed on arrows in RSVP even from speed controls or range slider', async () => {
  const { RSVPReader, document } = await loadReaders();
  const button = document.createElement('button');
  const range = document.createElement('input');
  range.setAttribute('type', 'range');

  for (const target of [button, range]) {
    const { reader, calls } = makeFakeReader(RSVPReader, { mode: 'rsvp' });
    const space = makeKeyEvent('Space', target);
    reader.handleKeyboard(space);
    assert.equal(space.defaultPrevented, true);

    const repeatedSpace = makeKeyEvent('Space', target, { repeat: true });
    reader.handleKeyboard(repeatedSpace);
    assert.equal(repeatedSpace.defaultPrevented, true);

    for (const [code] of [
      ['ArrowUp'],
      ['ArrowRight'],
      ['ArrowDown'],
      ['ArrowLeft'],
    ]) {
      const ev = makeKeyEvent(code, target);
      reader.handleKeyboard(ev);
      assert.equal(ev.defaultPrevented, true);
    }

    assert.deepEqual(calls, [
      ['togglePlayPause'],
      ['adjustSpeed', 20, 'nextWordBtn'],
      ['adjustSpeed', 20, 'nextWordBtn'],
      ['adjustSpeed', -20, 'prevWordBtn'],
      ['adjustSpeed', -20, 'prevWordBtn'],
    ]);
  }
});

test('app.js handleKeyboard respects text inputs, modals, modifiers, and non-reading screens', async () => {
  const { RSVPReader, document } = await loadReaders();
  const search = document.createElement('input');
  search.setAttribute('type', 'search');
  const button = document.createElement('button');

  {
    const { reader, calls } = makeFakeReader(RSVPReader, { mode: 'rsvp' });
    const ev = makeKeyEvent('Space', search);
    reader.handleKeyboard(ev);
    assert.equal(ev.defaultPrevented, false);
    assert.deepEqual(calls, []);
  }

  {
    const { reader, calls } = makeFakeReader(RSVPReader, { mode: 'rsvp', activeModal: {} });
    const ev = makeKeyEvent('Space', button);
    reader.handleKeyboard(ev);
    assert.equal(ev.defaultPrevented, false);
    assert.deepEqual(calls, []);
  }

  {
    const { reader, calls } = makeFakeReader(RSVPReader, { mode: 'rsvp' });
    const ev = makeKeyEvent('ArrowLeft', button, { altKey: true });
    reader.handleKeyboard(ev);
    assert.equal(ev.defaultPrevented, false);
    assert.deepEqual(calls, []);
  }

  {
    const { reader, calls } = makeFakeReader(RSVPReader, { mode: 'input' });
    const ev = makeKeyEvent('Space', button);
    reader.handleKeyboard(ev);
    assert.equal(ev.defaultPrevented, false);
    assert.deepEqual(calls, []);
  }
});

test('lite.js keydown listener always pauses on Space and changes speed on arrows from speed buttons and range scrubber', async () => {
  const { HummingReadLite, document, docListeners } = await loadReaders('lite.html');
  const { reader, calls } = makeFakeReader(HummingReadLite, {
    mode: 'rsvp',
    i18n: { language: 'en' },
    fontButtons: [],
    normalTextDisplay: document.getElementById('normalTextDisplay'),
    librarySearchInput: document.getElementById('librarySearchInput'),
    searchInput: document.getElementById('searchInput'),
    prevWordBtn: document.getElementById('prevWordBtn'),
    nextWordBtn: document.getElementById('nextWordBtn'),
    rewindWordsBtn: document.getElementById('rewindWordsBtn'),
    applyTheme() {},
    localizeLite() {},
    keepSheetsAboveKeyboard() {},
    textLineHeight() { return 24; },
  });
  reader.attachEventListeners();
  const keydown = docListeners.find((l) => l.type === 'keydown')?.fn;
  assert.ok(keydown, 'lite.js should register a document keydown listener');

  // RSVP mode: Space and Arrows from speed buttons, play/pause, settings button, and range scrubber
  for (const id of ['nextWordBtn', 'prevWordBtn', 'playPauseBtn', 'liteFocusSettings', 'rsvpScrubber']) {
    calls.length = 0;
    const target = document.getElementById(id);
    const space = makeKeyEvent('Space', target);
    keydown(space);
    assert.equal(space.defaultPrevented, true, `Space on #${id} must call preventDefault()`);

    const up = makeKeyEvent('ArrowUp', target);
    keydown(up);
    assert.equal(up.defaultPrevented, true, `ArrowUp on #${id} must call preventDefault()`);

    const down = makeKeyEvent('ArrowDown', target);
    keydown(down);
    assert.equal(down.defaultPrevented, true, `ArrowDown on #${id} must call preventDefault()`);

    assert.deepEqual(calls, [
      ['togglePlayPause'],
      ['adjustSpeed', 20, 'nextWordBtn'],
      ['adjustSpeed', -20, 'prevWordBtn'],
    ], `Unexpected calls for #${id}`);
  }

  // Modal active: Space does not toggle playback
  calls.length = 0;
  reader.activeModal = document.getElementById('settingsModal');
  const modalSpace = makeKeyEvent('Space', document.getElementById('wpmInput'));
  keydown(modalSpace);
  assert.equal(modalSpace.defaultPrevented, false);
  assert.deepEqual(calls, []);
  reader.activeModal = null;

  // Text input (#searchInput, #litePasteText): Space is never hijacked
  for (const id of ['searchInput', 'litePasteText']) {
    calls.length = 0;
    const ev = makeKeyEvent('Space', document.getElementById(id));
    keydown(ev);
    assert.equal(ev.defaultPrevented, false);
    assert.deepEqual(calls, []);
  }

  // Normal mode: ArrowRight turns page, Space starts RSVP even from #pageNextBtn
  calls.length = 0;
  reader.mode = 'normal';
  const pageNextBtn = document.getElementById('pageNextBtn');
  const arrowRight = makeKeyEvent('ArrowRight', pageNextBtn);
  keydown(arrowRight);
  assert.equal(arrowRight.defaultPrevented, true);
  const normalSpace = makeKeyEvent('Space', pageNextBtn);
  keydown(normalSpace);
  assert.equal(normalSpace.defaultPrevented, true);
  assert.deepEqual(calls, [
    ['turnPage', 1],
    ['captureScrollPosition'],
    ['startRSVP'],
  ]);

  // Input (home) mode: Space on home buttons is untouched
  calls.length = 0;
  reader.mode = 'input';
  const homeSpace = makeKeyEvent('Space', document.getElementById('loadFileBtn'));
  keydown(homeSpace);
  assert.equal(homeSpace.defaultPrevented, false);
  assert.deepEqual(calls, []);
});
