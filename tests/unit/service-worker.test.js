const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { test } = require('node:test');
const vm = require('node:vm');

test('service worker returns the cached app shell when navigation receives HTTP 503', async () => {
  const source = await readFile(new URL('../../service-worker.js', `file://${__dirname}/`), 'utf8');
  const cachedShell = { status: 200, marker: 'cached-shell' };
  const context = vm.createContext({
    URL,
    Promise,
    console,
    self: {
      location: { origin: 'https://reader.example', href: 'https://reader.example/service-worker.js' },
      addEventListener() {},
      skipWaiting() {},
      clients: { claim() {} }
    },
    caches: {
      async match(key) {
        const urlStr = typeof key === 'string' ? key : (key && key.url ? key.url : '');
        return (urlStr === '/index.html' || urlStr === './index.html' || urlStr === 'https://reader.example/' || urlStr === 'https://reader.example/index.html') ? cachedShell : null;
      },
      async open() {
        return { async put() {} };
      },
      async keys() {
        return [];
      }
    },
    fetch: async () => ({
      status: 503,
      ok: false,
      headers: { get: () => 'text/plain' },
      clone() { return this; }
    })
  });
  vm.runInContext(source, context);

  const response = await context.handleNavigation({
    url: 'https://reader.example/',
    mode: 'navigate'
  });
  assert.equal(response, cachedShell);
});

test('service worker never takes pages of an older release from the HTTP cache', async () => {
  const source = await readFile(new URL('../../service-worker.js', `file://${__dirname}/`), 'utf8');
  const listeners = {};
  const precached = [];
  const navigations = [];
  const stored = new Map([
    ['https://reader.example/lite.js?v=62', 'old'],
    ['https://reader.example/lite.js?v=63', 'new']
  ]);
  const cache = {
    async addAll(requests) { precached.push(...requests); },
    async put() {},
    async match(request, options) {
      // Like a browser: without the query, the entry stored first wins.
      return options && options.ignoreSearch ? [...stored.values()][0] : stored.get(request.url);
    }
  };
  const context = vm.createContext({
    URL, Promise, AbortController, setTimeout, clearTimeout,
    Request: class { constructor(url, options) { this.url = url; this.cache = options.cache; } },
    self: {
      location: { origin: 'https://reader.example', href: 'https://reader.example/service-worker.js' },
      addEventListener(type, listener) { listeners[type] = listener; },
      async skipWaiting() {}
    },
    caches: { async open() { return cache; } },
    async fetch(request, options) {
      navigations.push(options.cache);
      return { status: 200, ok: true, headers: { get: () => 'text/html' }, clone() { return this; } };
    }
  });
  vm.runInContext(source, context);

  let installed;
  listeners.install({ waitUntil(promise) { installed = promise; } });
  await installed;
  assert.ok(precached.length > 40);
  assert.ok(precached.every((request) => request.cache === 'reload'));

  await context.handleNavigation({ url: 'https://reader.example/lite.html?lang=ru', mode: 'navigate' });
  assert.deepEqual(navigations, ['no-cache']);

  assert.equal(await context.matchAssetInCache({ url: 'https://reader.example/lite.js?v=63' }), 'new');
});
