const { test, expect } = require('@playwright/test');

// The browser reader is the iPhone reader (lite.html) reached from the site. playwright.config.js opts every
// spec into the classic reader; this file turns the opt-out off for itself.
test.use({ storageState: { cookies: [], origins: [] } });

const sampleText = (count, prefix = 'word') => Array.from(
  { length: count },
  (_, index) => `${prefix}${String(index + 1).padStart(4, '0')}`
).join(' ');

async function openSite(page, path = '/') {
  await page.goto(path);
  await page.evaluate(() => window.rsvpReader.ready);
}

async function pasteAndOpenReader(page, text, name = '') {
  await openSite(page);
  await page.locator('#textInput').fill(text);
  if (name) await page.locator('#bookNameInput').fill(name);
  await page.locator('#startReadingBtn').click();
  await page.waitForURL(/\/lite\.html\?book=/);
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  await expect(page.locator('#normalReadingSection')).toBeVisible();
}

const readerIndex = (page) => page.evaluate(() => window.rsvpReader.currentIndex);

test('paste and Open reader lands on lite.html in the reading screen with the same text', async ({ page }) => {
  await pasteAndOpenReader(page, sampleText(120), 'Pasted one');
  await expect(page.locator('#normalTextDisplay')).toContainText('word0001');
  await expect(page.locator('#currentBookInfo')).toHaveText('Pasted one');
  await expect(page).toHaveURL(/\/lite\.html\?book=[^&]+&lang=en$/);
  await expect(page).toHaveTitle('Pasted one · HummingRead');
  await expect(page.locator('#booksList .book-open')).toHaveCount(1);
});

test('a double click on Open reader creates one book', async ({ page }) => {
  await openSite(page);
  await page.locator('#textInput').fill(sampleText(80));
  await page.locator('#startReadingBtn').dblclick();
  await page.waitForURL(/\/lite\.html\?book=/);
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  await expect(page.locator('#booksList .book-open')).toHaveCount(1);
});

test('a file import opens the book in the reader at once', async ({ page }) => {
  await openSite(page);
  await page.locator('#fileInput').setInputFiles({
    name: 'Imported.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from(sampleText(90))
  });
  await page.waitForURL(/\/lite\.html\?book=/);
  await expect(page.locator('#normalTextDisplay')).toContainText('word0001');
  await expect(page.locator('#currentBookInfo')).toContainText('Imported');
});

test('the continue card on the site opens the last book in the reader', async ({ page }) => {
  await pasteAndOpenReader(page, sampleText(120), 'Continue book');
  await openSite(page);
  await expect(page.locator('#continueReadingCard')).toBeVisible();
  await expect(page.locator('#continueBookTitle')).toContainText('Continue book');
  await page.locator('#continueReadingCard').click();
  await page.waitForURL(/\/lite\.html\?book=/);
  await expect(page.locator('#normalTextDisplay')).toContainText('word0001');
});

test('a library row on the site opens its book in the reader', async ({ page }) => {
  await pasteAndOpenReader(page, sampleText(120), 'Row book');
  await openSite(page);
  await page.locator('#libraryBtn').click();
  await page.locator('.library-item').filter({ hasText: 'Row book' }).locator('button', { hasText: '▶' }).click();
  await page.waitForURL(/\/lite\.html\?book=/);
  await expect(page.locator('#normalTextDisplay')).toContainText('word0001');
});

test('a bookmark opens the reader at its word', async ({ page }) => {
  await pasteAndOpenReader(page, sampleText(300), 'Bookmarked');
  const bookId = await page.evaluate(() => window.rsvpReader.currentBookId);
  await page.evaluate(async (id) => {
    await window.rsvpReader.mutateBook(id, (latest) => ({
      ...latest,
      bookmarks: [{ id: 'mark-1', name: 'Here', index: 150, excerpt: 'word0151', createdAt: new Date().toISOString() }]
    }));
  }, bookId);
  await openSite(page);
  await page.locator('#libraryBtn').click();
  await page.locator('.library-item').filter({ hasText: 'Bookmarked' }).locator('button', { hasText: '★' }).click();
  await page.locator('#bookmarksList').getByRole('button', { name: 'Go to' }).click();
  await page.waitForURL(/\/lite\.html\?book=/);
  await expect(page.locator('#normalTextDisplay')).toContainText('word0151');
  // The index is applied once the handoff has finished loading the book, which can be after the text shows.
  await expect.poll(() => readerIndex(page)).toBe(150);
});

test('the demo opens in the reader, plays, and starts again from the beginning', async ({ page }) => {
  await openSite(page);
  await page.locator('#tryDemoBtn').click();
  await page.waitForURL(/\/lite\.html\?book=[^&]+&lang=en&play=1$/);
  await expect.poll(() => page.url()).not.toContain('play=1');
  await expect.poll(() => page.evaluate(() => window.rsvpReader.isPlaying)).toBe(true);
  await openSite(page);
  await page.locator('#tryDemoBtn').click();
  await page.waitForURL(/\/lite\.html\?book=/);
  await expect.poll(() => page.evaluate(() => window.rsvpReader.isPlaying)).toBe(true);
  expect(await page.evaluate(() => window.rsvpReader.library.filter((book) => book.sourceType === 'demo').length)).toBe(1);
  expect(await readerIndex(page)).toBeLessThan(3);
});

test('the reading position survives page turns, the back arrow, and the continue card', async ({ page }) => {
  await pasteAndOpenReader(page, sampleText(600), 'Position book');
  for (let turn = 0; turn < 3; turn += 1) await page.locator('#pageNextBtn').click();
  const saved = await readerIndex(page);
  expect(saved).toBeGreaterThan(0);
  await page.locator('#backToInputBtn').click();
  await expect(page.locator('#continueReadingCard')).toBeVisible();
  await page.locator('#continueReadingCard').click();
  await page.waitForURL(/\/lite\.html\?book=/);
  await expect(page.locator('#normalReadingSection')).toBeVisible();
  expect(await readerIndex(page)).toBe(saved);
});

test('the browser Back button keeps the reading position', async ({ page }) => {
  await pasteAndOpenReader(page, sampleText(600), 'History book');
  for (let turn = 0; turn < 2; turn += 1) await page.locator('#pageNextBtn').click();
  const saved = await readerIndex(page);
  await page.goBack();
  await page.waitForURL((url) => url.pathname === '/');
  await expect(page.locator('#continueReadingCard')).toBeVisible();
  await page.locator('#continueReadingCard').click();
  await page.waitForURL(/\/lite\.html\?book=/);
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  expect(await readerIndex(page)).toBe(saved);
});

test('an unsaved draft is kept as a book when another book opens', async ({ page }) => {
  await pasteAndOpenReader(page, sampleText(50), 'Saved one');
  await openSite(page);
  await page.locator('#textInput').fill(sampleText(40, 'draft'));
  await page.locator('#libraryBtn').click();
  await page.locator('.library-item').filter({ hasText: 'Saved one' }).locator('button', { hasText: '▶' }).click();
  await page.waitForURL(/\/lite\.html\?book=/);
  await expect(page.locator('#booksList .book-open')).toHaveCount(2);
  expect(await page.evaluate(() => window.rsvpReader.library.some((book) => book.text.startsWith('draft0001')))).toBe(true);
});

test('the composer is empty when a saved book was just read, and an unsaved draft stays', async ({ page }) => {
  await pasteAndOpenReader(page, sampleText(60), 'Composer book');
  await openSite(page);
  await expect(page.locator('#textInput')).toHaveValue('');
  await expect(page.locator('#continueReadingCard')).toBeVisible();

  await page.locator('#textInput').fill('Unsaved draft text stays here');
  await page.waitForTimeout(600);
  await page.reload();
  await page.evaluate(() => window.rsvpReader.ready);
  await expect(page.locator('#textInput')).toHaveValue('Unsaved draft text stays here');
});

test('the back arrow after a language change returns to the localized site home', async ({ page }) => {
  await pasteAndOpenReader(page, sampleText(60), 'Language book');
  await page.locator('#liteTextSettings').click();
  await page.locator('#settingsModal [data-language="ru"]').click();
  await expect(page).toHaveURL(/lang=ru/);
  await expect(page).toHaveURL(/book=/);
  await page.locator('#closeSettingsBtn').click();
  await page.locator('#backToInputBtn').click();
  await page.waitForURL(/\/ru\/$/);
});

test('a missing book returns to the site home', async ({ page }) => {
  await page.goto('/lite.html?book=missing-book-id&lang=en');
  await page.waitForURL((url) => url.pathname === '/');
  await expect(page.locator('#textInputSection')).toBeVisible();
});

test('?reader=classic keeps the old reading screens on the site', async ({ page }) => {
  await openSite(page, '/?reader=classic');
  await page.locator('#textInput').fill(sampleText(60));
  await page.locator('#startReadingBtn').click();
  await expect(page.locator('#normalReadingSection')).toBeVisible();
  await expect(page).toHaveURL(/\/\?reader=classic$/);
});

test('the native app mock never hands off to the browser reader', async ({ page }) => {
  await page.addInitScript(() => {
    window.Capacitor = {
      isNativePlatform: () => true,
      getPlatform: () => 'ios',
      Plugins: {
        Preferences: {
          get: async () => ({ value: null }),
          set: async () => ({}),
          remove: async () => ({})
        }
      }
    };
  });
  await openSite(page);
  await page.locator('#textInput').fill(sampleText(60));
  await page.locator('#startReadingBtn').click();
  await expect(page.locator('#normalReadingSection')).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
});

test('keyboard paging turns pages and arrows keep reading in the text', async ({ page }) => {
  await pasteAndOpenReader(page, sampleText(600), 'Keys');
  const start = await readerIndex(page);
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => readerIndex(page)).toBeGreaterThan(start);
  const afterRight = await readerIndex(page);
  await page.keyboard.press('PageDown');
  await expect.poll(() => readerIndex(page)).toBeGreaterThan(afterRight);
  const beforeModified = await readerIndex(page);
  await page.keyboard.press('Control+ArrowRight');
  await page.waitForTimeout(150);
  expect(await readerIndex(page)).toBe(beforeModified);
  const focusBefore = await page.evaluate(() => document.activeElement?.id || '');
  await page.keyboard.press('ArrowDown');
  expect(await page.evaluate(() => document.activeElement?.id || '')).toBe(focusBefore);
});

test('browser reading defaults to the serif book face', async ({ page }) => {
  await openSite(page);
  expect(await page.evaluate(() => window.rsvpReader.settings.fontFamily)).toBe('serif');
  await page.goto('/lite.html?lang=en');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  expect(await page.evaluate(() => window.rsvpReader.settings.fontFamily)).toBe('serif');
});

test('the site and the reader have no horizontal overflow at desktop and phone sizes', async ({ page }) => {
  for (const size of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(size);
    await pasteAndOpenReader(page, sampleText(200), 'Overflow book');
    const readerOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(readerOverflow).toBeLessThanOrEqual(0);
    await openSite(page);
    const siteOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(siteOverflow).toBeLessThanOrEqual(0);
  }
});

test('the pair short words setting on the site is the browser reader setting', async ({ page }) => {
  await openSite(page);
  expect(await page.evaluate(() => Boolean(window.rsvpReader.settings.litePairsEnabled))).toBe(false);
  await page.locator('#settingsBtn').click();
  await page.locator('label[for="chunkingEnabledInput"]').click();
  await expect.poll(() => page.evaluate(() => window.rsvpReader.settings.litePairsEnabled)).toBe(true);
  await page.locator('#closeSettingsBtn').click();
  await page.goto('/lite.html?lang=en');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  expect(await page.evaluate(() => window.rsvpReader.settings.litePairsEnabled)).toBe(true);
});

const bookIndex = (page, bookId) => page.evaluate(async (id) => (await window.rsvpReader.getBook(id)).currentIndex, bookId);

test('a stale site tab that saves the same book again keeps the place the reader saved', async ({ page, context }) => {
  await openSite(page);
  await page.locator('#textInput').fill(sampleText(300, 'pos'));
  await page.locator('#addToLibraryBtn').click();
  await expect.poll(() => page.evaluate(() => window.rsvpReader.currentBookId)).toBeTruthy();
  const bookId = await page.evaluate(() => window.rsvpReader.currentBookId);
  const reader = await context.newPage();
  await reader.goto(`/lite.html?book=${bookId}&lang=en`);
  await expect(reader.locator('body')).toHaveAttribute('data-ready', 'true');
  for (let turn = 0; turn < 6; turn += 1) await reader.locator('#pageNextBtn').click();
  const readerPos = await readerIndex(reader);
  expect(readerPos).toBeGreaterThan(0);
  await expect.poll(() => bookIndex(reader, bookId)).toBe(readerPos);
  await page.locator('#addToLibraryBtn').click();
  await expect.poll(() => page.evaluate(() => window.rsvpReader.library.length)).toBeGreaterThan(0);
  await page.waitForTimeout(600);
  expect(await bookIndex(reader, bookId)).toBe(readerPos);
});

test('a site tab left behind does not reset a book the reader moved', async ({ page, context }) => {
  await openSite(page);
  await page.locator('#textInput').fill(sampleText(300, 'pos'));
  await page.locator('#addToLibraryBtn').click();
  await expect.poll(() => page.evaluate(() => window.rsvpReader.currentBookId)).toBeTruthy();
  const bookId = await page.evaluate(() => window.rsvpReader.currentBookId);
  const reader = await context.newPage();
  await reader.goto(`/lite.html?book=${bookId}&lang=en`);
  await expect(reader.locator('body')).toHaveAttribute('data-ready', 'true');
  for (let turn = 0; turn < 6; turn += 1) await reader.locator('#pageNextBtn').click();
  const readerPos = await readerIndex(reader);
  await expect.poll(() => bookIndex(reader, bookId)).toBe(readerPos);
  await page.goto('/privacy.html');
  const laterSite = await context.newPage();
  await laterSite.goto('/');
  await laterSite.evaluate(() => window.rsvpReader.ready);
  await laterSite.locator('#continueReadingCard').click();
  await laterSite.waitForURL(/lite\.html\?book=/);
  await expect(laterSite.locator('body')).toHaveAttribute('data-ready', 'true');
  expect(await readerIndex(laterSite)).toBe(readerPos);
});

test('an older reader tab that never moved does not overwrite the place another reader tab saved', async ({ page, context }) => {
  await pasteAndOpenReader(page, sampleText(600), 'Two tabs');
  const bookId = await page.evaluate(() => window.rsvpReader.currentBookId);
  const other = await context.newPage();
  await other.goto(`/lite.html?book=${bookId}&lang=en`);
  await expect(other.locator('body')).toHaveAttribute('data-ready', 'true');
  for (let turn = 0; turn < 4; turn += 1) await other.locator('#pageNextBtn').click();
  const movedPos = await readerIndex(other);
  expect(movedPos).toBeGreaterThan(0);
  await expect.poll(() => bookIndex(other, bookId)).toBe(movedPos);
  await page.close();
  await other.waitForTimeout(600);
  expect(await bookIndex(other, bookId)).toBe(movedPos);
});

test('the demo starts again from the beginning after the reader moved on', async ({ page }) => {
  await openSite(page);
  await page.locator('#tryDemoBtn').click();
  await page.waitForURL(/lite\.html\?book=/);
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  // Reopen the same demo in reading mode (not playing) to turn pages.
  const readingUrl = new URL(page.url());
  readingUrl.searchParams.delete('play');
  await page.goto(readingUrl.href);
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  for (let turn = 0; turn < 3; turn += 1) await page.locator('#pageNextBtn').click();
  await expect.poll(() => readerIndex(page)).toBeGreaterThan(0);
  await page.locator('#backToInputBtn').click();
  await page.waitForURL((url) => url.pathname === '/');
  await openSite(page);
  await page.locator('#tryDemoBtn').click();
  await page.waitForURL(/lite\.html\?book=/);
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  await expect.poll(() => readerIndex(page)).toBe(0);
});

test('the reader draws no focus ring for its own focus, and Tab into the text shows the ring', async ({ page }) => {
  await pasteAndOpenReader(page, sampleText(300), 'Focus book');
  const quiet = await page.evaluate(() => getComputedStyle(document.getElementById('normalTextDisplay')).outlineStyle);
  expect(quiet).toBe('none');
  await page.evaluate(() => document.activeElement && document.activeElement.blur());
  let reached = false;
  for (let press = 0; press < 80 && !reached; press += 1) {
    await page.keyboard.press('Tab');
    reached = await page.evaluate(() => document.activeElement && document.activeElement.id === 'normalTextDisplay');
  }
  expect(reached).toBe(true);
  const ring = await page.evaluate(() => {
    const el = document.getElementById('normalTextDisplay');
    return { focusVisible: el.matches(':focus-visible'), outlineStyle: getComputedStyle(el).outlineStyle };
  });
  expect(ring.focusVisible).toBe(true);
  expect(ring.outlineStyle).not.toBe('none');
});

test('on the site, Pair two short words can be switched off while Flexible pairs is on', async ({ page }) => {
  await openSite(page);
  await page.locator('#settingsBtn').click();
  await page.locator('label[for="balancedPairsEnabledInput"]').click();
  await expect.poll(() => page.evaluate(() => window.rsvpReader.settings.litePairsEnabled)).toBe(true);
  await expect(page.locator('#chunkingEnabledInput')).toBeChecked();
  await page.locator('label[for="chunkingEnabledInput"]').click();
  await expect(page.locator('#chunkingEnabledInput')).not.toBeChecked();
  await expect.poll(() => page.evaluate(() => window.rsvpReader.settings.litePairsEnabled)).toBe(false);
  await expect(page.locator('#balancedPairsEnabledInput')).toBeChecked();
});

test('a double click on the back arrow goes back to the site once', async ({ page }) => {
  await page.goto('/privacy.html');
  await pasteAndOpenReader(page, sampleText(200), 'Double back');
  await page.locator('#backToInputBtn').dblclick();
  await page.waitForURL((url) => url.pathname === '/');
  await page.waitForTimeout(1500);
  expect(new URL(page.url()).pathname).toBe('/');
});

test('a missing book returns to the site home and shows the reason once', async ({ page }) => {
  await page.goto('/lite.html?book=missing-book-id&lang=en');
  await page.waitForURL((url) => url.pathname === '/');
  await expect(page.locator('.toast', { hasText: 'Book not found.' })).toBeVisible();
  await page.reload();
  await page.evaluate(() => window.rsvpReader.ready);
  await expect(page.locator('.toast', { hasText: 'Book not found.' })).toHaveCount(0);
});

test('an article import keeps the unsaved draft as a book, without a replacement prompt', async ({ page }) => {
  await page.route('**/api/article', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ title: 'Article X', text: sampleText(80, 'art') })
  }));
  await openSite(page);
  await page.locator('#textInput').fill(sampleText(40, 'draft'));
  await page.waitForTimeout(400);
  await page.locator('#articleUrlInput').fill('https://example.com/article');
  await page.locator('#articleUrlInput').press('Enter');
  await page.waitForURL(/lite\.html\?book=/, { timeout: 15000 });
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  const starts = await page.evaluate(() => window.rsvpReader.library.map((book) => book.text.slice(0, 9)));
  expect(starts).toContain('draft0001');
  expect(starts.some((start) => start.startsWith('art0001'))).toBe(true);
});

test('an extension text import keeps the unsaved draft as a book', async ({ page }) => {
  await openSite(page);
  await page.locator('#textInput').fill(sampleText(40, 'draft'));
  await page.waitForTimeout(400);
  await page.evaluate((text) => window.rsvpReader.handleExtensionImport({ type: 'text', text, title: 'Extension text' }), sampleText(50, 'ext'));
  await page.waitForURL(/lite\.html\?book=/, { timeout: 15000 });
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  const starts = await page.evaluate(() => window.rsvpReader.library.map((book) => book.text.slice(0, 9)));
  expect(starts).toContain('draft0001');
  expect(starts.some((start) => start.startsWith('ext0001'))).toBe(true);
});

test.describe('a handoff that does not navigate', () => {
  // The service worker would answer the reader's navigation itself, so it is blocked for this case only.
  test.use({ serviceWorkers: 'block' });
  test('a reader that did not navigate releases the handoff, so the site works again', async ({ page }) => {
    await page.route(/\/lite\.html\?book=/, (route) => route.fulfill({ status: 204, body: '' }));
    await openSite(page);
    await page.locator('#textInput').fill(sampleText(60));
    await page.locator('#startReadingBtn').click();
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => window.rsvpReader.readerHandoffBusy)).toBe(true);
    await page.waitForTimeout(4600);
    expect(await page.evaluate(() => window.rsvpReader.readerHandoffBusy)).toBe(false);
    expect(await page.evaluate(() => window.rsvpReader.readerHandoffStarted)).toBe(false);
  });
});

test('Back from the reader returns to the site, which shows its current state', async ({ page }) => {
  await pasteAndOpenReader(page, sampleText(120), 'Back book');
  await page.evaluate(() => { window.__siteMarker = 'before-back'; });
  await page.goBack();
  await page.waitForURL((url) => url.pathname === '/');
  await page.evaluate(() => window.rsvpReader.ready);
  expect(await page.evaluate(() => window.__siteMarker ?? null)).toBeNull();
  await expect(page.locator('#continueReadingCard')).toBeVisible();
});

test('a Spanish book returns to the Spanish site home', async ({ page }) => {
  await openSite(page, '/es/');
  await page.locator('#textInput').fill(sampleText(60));
  await page.locator('#startReadingBtn').click();
  await page.waitForURL(/lite\.html\?book=[^&]+&lang=es/);
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  await page.locator('#backToInputBtn').click();
  await page.waitForURL(/\/es\/$/);
});

test('the one-time serif move changes a stored sans once, and a later sans choice is kept', async ({ page }) => {
  await openSite(page);
  await page.evaluate(() => {
    window.localStorage.removeItem('hummingread_serif_default_v1');
    window.rsvpReader.settings.fontFamily = 'sans';
    window.rsvpReader.saveSettings();
  });
  await openSite(page);
  expect(await page.evaluate(() => window.rsvpReader.settings.fontFamily)).toBe('serif');
  expect(await page.evaluate(() => window.localStorage.getItem('hummingread_serif_default_v1'))).toBe('1');
  await page.evaluate(() => {
    window.rsvpReader.settings.fontFamily = 'sans';
    window.rsvpReader.saveSettings();
  });
  await openSite(page);
  expect(await page.evaluate(() => window.rsvpReader.settings.fontFamily)).toBe('sans');
});

test('the reader paints the saved theme before its script runs', async ({ page }) => {
  await openSite(page);
  await page.evaluate(() => window.localStorage.setItem('rsvp_theme', 'night'));
  await page.route(/\/lite\.js\?/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await route.continue();
  });
  await page.goto('/lite.html?lang=en', { waitUntil: 'commit' });
  await page.waitForFunction(() => document.documentElement.getAttribute('data-theme') === 'night');
  expect(await page.evaluate(() => Boolean(window.HummingReadLite))).toBe(false);
});

test('in the browser reader, Flexible pairs turns the pair setting on and that setting can be switched off', async ({ page }) => {
  await page.goto('/lite.html?lang=en');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  await page.locator('#settingsBtn').click();
  await page.locator('details.advanced-settings > summary').click();
  await page.locator('label:has(#balancedPairsEnabledInput)').click();
  await expect.poll(() => page.evaluate(() => window.rsvpReader.settings.litePairsEnabled)).toBe(true);
  await page.locator('label:has(#litePairing)').click();
  await expect.poll(() => page.evaluate(() => window.rsvpReader.settings.litePairsEnabled)).toBe(false);
  await expect(page.locator('#balancedPairsEnabledInput')).toBeChecked();
});

test.describe('a place turned back to the first page is kept', () => {
  test('back arrow: next page, previous page, back arrow, continue opens the first page', async ({ page }) => {
    await pasteAndOpenReader(page, sampleText(600), 'Turn back book');
    const bookId = await page.evaluate(() => window.rsvpReader.currentBookId);
    await page.locator('#pageNextBtn').click();
    await expect.poll(() => bookIndex(page, bookId)).toBeGreaterThan(0);
    await page.locator('#pagePrevBtn').click();
    await expect.poll(() => readerIndex(page)).toBe(0);
    await expect.poll(() => bookIndex(page, bookId)).toBe(0);
    await page.locator('#backToInputBtn').click();
    await expect(page.locator('#continueReadingCard')).toBeVisible();
    await page.locator('#continueReadingCard').click();
    await page.waitForURL(/lite\.html\?book=/);
    await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
    expect(await readerIndex(page)).toBe(0);
  });

  test('browser Back: next page, previous page, Back, continue opens the first page', async ({ page }) => {
    await pasteAndOpenReader(page, sampleText(600), 'Turn back browser book');
    const bookId = await page.evaluate(() => window.rsvpReader.currentBookId);
    await page.locator('#pageNextBtn').click();
    await expect.poll(() => bookIndex(page, bookId)).toBeGreaterThan(0);
    await page.locator('#pagePrevBtn').click();
    await expect.poll(() => readerIndex(page)).toBe(0);
    await page.goBack();
    await page.waitForURL((url) => url.pathname === '/');
    await page.evaluate(() => window.rsvpReader.ready);
    await page.locator('#continueReadingCard').click();
    await page.waitForURL(/lite\.html\?book=/);
    await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
    expect(await readerIndex(page)).toBe(0);
  });

  test('leaving by navigation (pagehide): next page, previous page, leave, continue opens the first page', async ({ page }) => {
    await pasteAndOpenReader(page, sampleText(600), 'Turn back leave book');
    const bookId = await page.evaluate(() => window.rsvpReader.currentBookId);
    await page.locator('#pageNextBtn').click();
    await expect.poll(() => bookIndex(page, bookId)).toBeGreaterThan(0);
    await page.locator('#pagePrevBtn').click();
    await expect.poll(() => readerIndex(page)).toBe(0);
    await page.goto('/privacy.html');
    await page.goto('/');
    await page.evaluate(() => window.rsvpReader.ready);
    await page.locator('#continueReadingCard').click();
    await page.waitForURL(/lite\.html\?book=/);
    await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
    expect(await readerIndex(page)).toBe(0);
  });
});

test('a tab that moved and saved earlier does not overwrite the place a later tab saved when it closes', async ({ page, context }) => {
  await pasteAndOpenReader(page, sampleText(900), 'Order book');
  const bookId = await page.evaluate(() => window.rsvpReader.currentBookId);
  await page.locator('#pageNextBtn').click();
  await expect.poll(() => bookIndex(page, bookId)).toBeGreaterThan(0);
  const firstPlace = await readerIndex(page);
  const later = await context.newPage();
  await later.goto(`/lite.html?book=${bookId}&lang=en`);
  await expect(later.locator('body')).toHaveAttribute('data-ready', 'true');
  await expect.poll(() => readerIndex(later)).toBe(firstPlace);
  await later.locator('#pageNextBtn').click();
  await later.locator('#pageNextBtn').click();
  const laterPlace = await readerIndex(later);
  expect(laterPlace).toBeGreaterThan(firstPlace);
  await expect.poll(() => bookIndex(later, bookId)).toBe(laterPlace);
  await page.close();
  await later.waitForTimeout(600);
  expect(await bookIndex(later, bookId)).toBe(laterPlace);
  const reopened = await context.newPage();
  await reopened.goto('/');
  await reopened.evaluate(() => window.rsvpReader.ready);
  await reopened.locator('#continueReadingCard').click();
  await reopened.waitForURL(/lite\.html\?book=/);
  await expect(reopened.locator('body')).toHaveAttribute('data-ready', 'true');
  await expect.poll(() => readerIndex(reopened)).toBe(laterPlace);
});

test('clicking a library row does not show the home or fill the composer before the reader opens', async ({ page }) => {
  await pasteAndOpenReader(page, sampleText(300), 'Quiet row book');
  await openSite(page);
  await page.locator('#libraryBtn').click();
  await expect(page.locator('.library-item').filter({ hasText: 'Quiet row book' })).toBeVisible();
  await page.evaluate(() => {
    window.__quietProbe = { filled: false, views: [] };
    const input = document.getElementById('textInput');
    const descriptor = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value');
    Object.defineProperty(input, 'value', {
      configurable: true,
      get() { return descriptor.get.call(this); },
      set(value) {
        if (String(value).length > 0) window.__quietProbe.filled = true;
        descriptor.set.call(this, value);
      }
    });
    const original = window.rsvpReader.showSection.bind(window.rsvpReader);
    window.rsvpReader.showSection = (view) => { window.__quietProbe.views.push(String(view)); return original(view); };
    window.addEventListener('pagehide', () => {
      localStorage.setItem('__quietProbe', JSON.stringify(window.__quietProbe));
    });
  });
  await page.locator('.library-item').filter({ hasText: 'Quiet row book' }).locator('button', { hasText: '▶' }).click();
  await page.waitForURL(/lite\.html\?book=/);
  const probe = await page.evaluate(() => JSON.parse(localStorage.getItem('__quietProbe') || 'null'));
  expect(probe).not.toBeNull();
  expect(probe.filled).toBe(false);
  expect(probe.views).toEqual([]);
});

test.describe('the library opens the book it names whatever the site draft holds', () => {
  test('with IndexedDB: a row opens its own book after another book was read', async ({ page }) => {
    await pasteAndOpenReader(page, sampleText(120, 'alpha'), 'Alpha book');
    await openSite(page);
    await page.locator('#textInput').fill(sampleText(120, 'beta'));
    await page.locator('#startReadingBtn').click();
    await page.waitForURL(/lite\.html\?book=/);
    await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
    await page.locator('#backToInputBtn').click();
    await page.waitForURL((url) => url.pathname === '/');
    await page.evaluate(() => window.rsvpReader.ready);
    await page.locator('#libraryBtn').click();
    await page.locator('.library-item').filter({ hasText: 'Alpha book' }).locator('button', { hasText: '▶' }).click();
    await page.waitForURL(/lite\.html\?book=/);
    await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
    await expect(page.locator('#normalTextDisplay')).toContainText('alpha0001');
    await expect(page.locator('#currentBookInfo')).toHaveText('Alpha book');
  });

  test('without IndexedDB: a row opens its own book after another book was read', async ({ page }) => {
    await page.addInitScript(() => { Object.defineProperty(window, 'indexedDB', { value: undefined, configurable: true }); });
    await page.goto('/');
    await page.evaluate(() => window.rsvpReader.ready);
    await page.locator('#textInput').fill(sampleText(120, 'nodb'));
    await page.locator('#bookNameInput').fill('No database book');
    await page.locator('#startReadingBtn').click();
    await page.waitForURL(/lite\.html\?book=/);
    await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
    await page.locator('#backToInputBtn').click();
    await page.waitForURL((url) => url.pathname === '/');
    await page.evaluate(() => window.rsvpReader.ready);
    await page.locator('#textInput').fill(sampleText(120, 'second'));
    await page.locator('#startReadingBtn').click();
    await page.waitForURL(/lite\.html\?book=/);
    await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
    await page.locator('#backToInputBtn').click();
    await page.waitForURL((url) => url.pathname === '/');
    await page.evaluate(() => window.rsvpReader.ready);
    await page.locator('#libraryBtn').click();
    await page.locator('.library-item').filter({ hasText: 'No database book' }).locator('button', { hasText: '▶' }).click();
    await page.waitForURL(/lite\.html\?book=/);
    await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
    await expect(page.locator('#normalTextDisplay')).toContainText('nodb0001');
  });
});

test('a standalone reader tab restored at an older place keeps the place another tab saved when Continue is pressed', async ({ page, context }) => {
  await pasteAndOpenReader(page, sampleText(300), 'Continue book');
  const bookId = await page.evaluate(() => window.rsvpReader.currentBookId);
  await page.evaluate(() => window.rsvpReader.setCurrentWordIndex(178));
  await expect.poll(() => bookIndex(page, bookId)).toBe(178);
  const standalone = await context.newPage();
  await standalone.goto('/lite.html?lang=en');
  await expect(standalone.locator('body')).toHaveAttribute('data-ready', 'true');
  await expect.poll(() => readerIndex(standalone)).toBe(178);
  const other = await context.newPage();
  await other.goto(`/lite.html?book=${bookId}&lang=en`);
  await expect(other.locator('body')).toHaveAttribute('data-ready', 'true');
  await expect(other.locator('#normalReadingSection')).toBeVisible();
  await other.evaluate(() => window.rsvpReader.setCurrentWordIndex(250));
  await expect.poll(() => bookIndex(other, bookId)).toBe(250);
  await other.close();
  await standalone.locator('#continueReadingCard').click();
  await expect(standalone.locator('#normalReadingSection')).toBeVisible();
  await expect.poll(() => readerIndex(standalone)).toBe(250);
  await standalone.waitForTimeout(800);
  expect(await bookIndex(standalone, bookId)).toBe(250);
});

test('a standalone reader tab restored at an older place keeps the place another tab saved when another book opens', async ({ page, context }) => {
  await openSite(page);
  await page.locator('#textInput').fill(sampleText(120, 'other'));
  await page.locator('#bookNameInput').fill('Other book');
  await page.locator('#addToLibraryBtn').click();
  await expect.poll(() => page.evaluate(() => window.rsvpReader.currentBookId)).toBeTruthy();
  const otherId = await page.evaluate(() => window.rsvpReader.currentBookId);
  await pasteAndOpenReader(page, sampleText(300), 'Restored book');
  const bookId = await page.evaluate(() => window.rsvpReader.currentBookId);
  await page.evaluate(() => window.rsvpReader.setCurrentWordIndex(178));
  await expect.poll(() => bookIndex(page, bookId)).toBe(178);
  const standalone = await context.newPage();
  await standalone.goto('/lite.html?lang=en');
  await expect(standalone.locator('body')).toHaveAttribute('data-ready', 'true');
  await expect.poll(() => readerIndex(standalone)).toBe(178);
  const other = await context.newPage();
  await other.goto(`/lite.html?book=${bookId}&lang=en`);
  await expect(other.locator('body')).toHaveAttribute('data-ready', 'true');
  await expect(other.locator('#normalReadingSection')).toBeVisible();
  await other.evaluate(() => window.rsvpReader.setCurrentWordIndex(250));
  await expect.poll(() => bookIndex(other, bookId)).toBe(250);
  await other.close();
  await standalone.locator(`.book-open[data-book-id="${otherId}"]`).click();
  await expect(standalone.locator('#normalReadingSection')).toBeVisible();
  await expect(standalone.locator('#currentBookInfo')).toHaveText('Other book');
  await standalone.waitForTimeout(800);
  expect(await bookIndex(standalone, bookId)).toBe(250);
});

test('arrow keys after a footer click scroll the text, save the place and leave the focus on the button', async ({ page }) => {
  await pasteAndOpenReader(page, sampleText(600), 'Arrow scroll book');
  const bookId = await page.evaluate(() => window.rsvpReader.currentBookId);
  await page.locator('#pageNextBtn').click();
  await expect(page.locator('#pageNextBtn')).toBeFocused();
  const text = page.locator('#normalTextDisplay');
  const scrollFrom = await text.evaluate((element) => element.scrollTop);
  const before = await readerIndex(page);
  await page.keyboard.press('ArrowDown');
  await expect.poll(() => text.evaluate((element) => element.scrollTop)).toBeGreaterThan(scrollFrom);
  await expect(page.locator('#pageNextBtn')).toBeFocused();
  await expect.poll(() => readerIndex(page)).toBeGreaterThan(before);
  const after = await readerIndex(page);
  await expect.poll(() => bookIndex(page, bookId)).toBe(after);
});
