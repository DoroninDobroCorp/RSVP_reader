const {test,expect}=require('@playwright/test');
test.use({serviceWorkers:'block',viewport:{width:390,height:844},hasTouch:true});

// Synthetic books only. Paragraph and word lengths vary so lines wrap differently from page to page.
const VOCAB=['quiet','morning','river','of','lamps','and','window','a','silver','to','gentle','evening','by','road'];
const PARAGRAPHS=[48,77,61,90,35,66];
function bookText(words){
 const out=[];let index=0,p=0;
 while(index<words){
  const count=Math.min(PARAGRAPHS[p++%PARAGRAPHS.length],words-index),part=[];
  for(let k=0;k<count;k++,index++) part.push(VOCAB[(index*5+Math.floor(index/13))%VOCAB.length]+index);
  out.push(part.join(' '));
 }
 return out.join('\n\n');
}

async function settle(page){
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
}
async function openLite(page,lang='en'){
 await page.goto(`/lite.html?lang=${lang}`);
 await expect(page.locator('body')).toHaveAttribute('data-ready','true');
}
async function openBook(page,words=900,lang='en'){
 await openLite(page,lang);
 await page.locator('#litePasteBtn').click();
 await page.locator('#litePasteTitle').fill('Bookmark book');
 await page.locator('#litePasteText').fill(bookText(words));
 await page.locator('#litePasteSubmit').click();
 await expect(page.locator('#normalReadingSection')).toBeVisible();
 await settle(page);
}
// A real wheel over the text: it counts as the reader's own scrolling, as a finger or a mouse would.
// Waits until the text has stopped moving: a smooth scroll (after opening a row) must end before the next wheel.
async function scrollIdle(page){
 let last=-1;
 await expect.poll(async()=>{const now=await scrollTop(page);const same=now===last;last=now;return same;},{timeout:4000}).toBe(true);
}
async function wheelDown(page,amount){
 await scrollIdle(page);
 const before=await page.evaluate(()=>rsvpReader.normalTextDisplay.scrollTop);
 await page.locator('#normalTextDisplay').hover();
 await page.mouse.wheel(0,amount);
 await expect.poll(()=>page.evaluate(()=>rsvpReader.normalTextDisplay.scrollTop)).toBeGreaterThan(before);
 await page.waitForTimeout(260);
 await settle(page);
}
// A tap within 400 ms of the last accepted one is ignored by design, so each helper tap waits out that window.
async function tapRibbon(page){
 await page.locator('#liteBookmarkBtn').click();
 await expect.poll(()=>page.evaluate(()=>performance.now()-(rsvpReader.liteBookmarkTapAt ?? -1e9)>400)).toBe(true);
 await settle(page);
}
const bookmarkCount=page=>page.evaluate(()=>rsvpReader.liteCurrentBookmarks().length);
const scrollTop=page=>page.evaluate(()=>rsvpReader.normalTextDisplay.scrollTop);
// Opens Contents, reads the Bookmarks entry, and closes the sheet again.
async function contentsBookmarksLabel(page){
 await page.locator('#liteTocBtn').click();
 const label=(await page.locator('#liteOpenBookmarks').textContent()).trim();
 await page.locator('#closeTocBtn').click();
 await settle(page);
 return label;
}

test('the bookmark ribbon sits in both reading headers as a 44px target', async ({page}) => {
 await openBook(page);
 const ribbon=page.locator('#liteBookmarkBtn');
 await expect(ribbon).toBeVisible();
 await expect(ribbon).toHaveAttribute('aria-pressed','false');
 await expect(ribbon).toHaveAttribute('aria-label','Bookmark');
 await expect(ribbon).toHaveAttribute('title','Add bookmark');
 const box=await ribbon.boundingBox();
 expect(box.width).toBeGreaterThanOrEqual(44);
 expect(box.height).toBeGreaterThanOrEqual(44);
 await page.locator('#startRSVPBtn').click();
 await expect(page.locator('#liteFocusBookmark')).toBeVisible();
 await expect(page.locator('#liteFocusBookmark')).toHaveAttribute('aria-pressed','false');
 await expect(page.locator('#liteFocusBookmark')).toHaveAttribute('title','Add bookmark');
});

test('one tap adds a bookmark at once, without a dialog, and it survives a reload', async ({page}) => {
 await openBook(page);
 await tapRibbon(page);
 await expect(page.locator('#liteBookmarkBtn')).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('#liteBookmarkBtn')).toHaveAttribute('title','Remove bookmark');
 await expect(page.locator('#liteBookmarkBtn')).toHaveAttribute('aria-label','Bookmark');
 await expect(page.locator('#actionDialog')).not.toHaveClass(/active/);
 await expect(page.locator('#toastContainer')).toContainText('Bookmark added');
 expect(await bookmarkCount(page)).toBe(1);
 expect(await contentsBookmarksLabel(page)).toBe('Bookmarks · 1');

 await page.reload();
 await expect(page.locator('body')).toHaveAttribute('data-ready','true');
 await page.locator('#booksList .book-open').first().click();
 await expect(page.locator('#normalReadingSection')).toBeVisible();
 await settle(page);
 await expect(page.locator('#liteBookmarkBtn')).toHaveAttribute('aria-pressed','true');
 expect(await bookmarkCount(page)).toBe(1);
});

test('the ribbon is filled on the page that holds the bookmark and empty on the others', async ({page}) => {
 await openBook(page);
 await tapRibbon(page);
 await page.locator('#pageNextBtn').click();
 await settle(page);
 await expect(page.locator('#liteBookmarkBtn')).toHaveAttribute('aria-pressed','false');
 await page.locator('#pagePrevBtn').click();
 await settle(page);
 await expect(page.locator('#liteBookmarkBtn')).toHaveAttribute('aria-pressed','true');
});

test('a second tap removes a lone bookmark that has the automatic name', async ({page}) => {
 await openBook(page);
 await tapRibbon(page);
 expect(await bookmarkCount(page)).toBe(1);
 await tapRibbon(page);
 await expect(page.locator('#liteBookmarkBtn')).toHaveAttribute('aria-pressed','false');
 await expect(page.locator('#toastContainer')).toContainText('Bookmark removed');
 expect(await bookmarkCount(page)).toBe(0);
 expect(await contentsBookmarksLabel(page)).toBe('Bookmarks');
});

test('a bookmark with a name of its own opens the list and is not removed by the ribbon', async ({page}) => {
 await openBook(page);
 await page.locator('#liteTocBtn').click();
 await page.locator('#liteOpenBookmarks').click();
 await page.locator('#saveBookmarkBtn').click();
 await page.locator('#actionDialogInput').fill('My own name');
 await page.locator('#actionDialogConfirmBtn').click();
 await expect(page.locator('#bookmarksList')).toContainText('My own name');
 await expect(page.locator('#bookmarksList .bookmark-title').first()).toHaveText('My own name');
 await expect(page.locator('#bookmarksList .bookmark-excerpt')).toHaveCount(1);
 await page.locator('#closeBookmarksBtn').click();
 await settle(page);
 await expect(page.locator('#liteBookmarkBtn')).toHaveAttribute('aria-pressed','true');

 await tapRibbon(page);
 await expect(page.locator('#bookmarksModal')).toHaveClass(/active/);
 await expect(page.locator('#bookmarksList')).toContainText('My own name');
 expect(await bookmarkCount(page)).toBe(1);
 await page.locator('#closeBookmarksBtn').click();
});

test('several bookmarks on one page open the list instead of removing one', async ({page}) => {
 await openBook(page);
 await tapRibbon(page);
 await page.locator('#liteTocBtn').click();
 await page.locator('#liteOpenBookmarks').click();
 await page.locator('#saveBookmarkBtn').click();
 await page.locator('#actionDialogConfirmBtn').click();
 await expect(page.locator('#bookmarksList li.bookmark-item')).toHaveCount(2);
 await page.locator('#closeBookmarksBtn').click();
 await settle(page);
 await tapRibbon(page);
 await expect(page.locator('#bookmarksModal')).toHaveClass(/active/);
 expect(await bookmarkCount(page)).toBe(2);
 await page.locator('#closeBookmarksBtn').click();
});

test('a double tap means added, not added and removed', async ({page}) => {
 await openBook(page);
 // The page clock is set by the test, so the 400 ms window is exact on any machine.
 await page.evaluate(()=>{window.__now=1000;performance.now=()=>window.__now;});
 const box=await page.locator('#liteBookmarkBtn').boundingBox();
 const x=box.x+box.width/2, y=box.y+box.height/2;
 await page.mouse.click(x,y);
 await expect.poll(()=>page.evaluate(()=>rsvpReader.liteBookmarkTapAt)).toBe(1000);
 await expect.poll(()=>page.evaluate(()=>rsvpReader.liteBookmarkBusy)).toBeFalsy();
 // 150 ms after the accepted tap the save is done: only the window can stop this second tap.
 await page.evaluate(()=>{window.__now+=150;});
 await page.mouse.click(x,y);
 await settle(page);
 await expect(page.locator('#liteBookmarkBtn')).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('#toastContainer')).toContainText('Bookmark added');
 expect(await bookmarkCount(page)).toBe(1);
 // 550 ms after the accepted tap the window has passed: a tap removes the lone automatic bookmark.
 await page.evaluate(()=>{window.__now+=400;});
 await page.mouse.click(x,y);
 await expect(page.locator('#liteBookmarkBtn')).toHaveAttribute('aria-pressed','false');
 expect(await bookmarkCount(page)).toBe(0);
});

test('a real double click leaves exactly one bookmark', async ({page}) => {
 await openBook(page);
 await page.locator('#liteBookmarkBtn').dblclick();
 await expect.poll(()=>page.evaluate(()=>rsvpReader.liteBookmarkBusy)).toBeFalsy();
 await settle(page);
 await expect(page.locator('#liteBookmarkBtn')).toHaveAttribute('aria-pressed','true');
 expect(await bookmarkCount(page)).toBe(1);
});

test('adding and removing a bookmark leaves the scroll position alone', async ({page}) => {
 await openBook(page);
 await wheelDown(page,700);
 const before=await scrollTop(page);
 await tapRibbon(page);
 await expect(page.locator('#liteBookmarkBtn')).toHaveAttribute('aria-pressed','true');
 expect(await scrollTop(page)).toBe(before);
 await tapRibbon(page);
 await expect(page.locator('#liteBookmarkBtn')).toHaveAttribute('aria-pressed','false');
 expect(await scrollTop(page)).toBe(before);
});

test('Contents counts the bookmarks, and the ribbon follows the page it is on', async ({page}) => {
 await openBook(page);
 await tapRibbon(page);
 await wheelDown(page,2000);
 await expect(page.locator('#liteBookmarkBtn')).toHaveAttribute('aria-pressed','false');
 await tapRibbon(page);
 expect(await contentsBookmarksLabel(page)).toBe('Bookmarks · 2');
});

test('a bookmark row opens its place from the title, by mouse and by keyboard', async ({page}) => {
 await openBook(page);
 await tapRibbon(page);
 await wheelDown(page,2000);
 await page.locator('#liteTocBtn').click();
 await page.locator('#liteOpenBookmarks').click();
 const row=page.locator('#bookmarksList .bookmark-open').first();
 await expect(row).toBeVisible();
 await row.click();
 await expect(page.locator('#bookmarksModal')).not.toHaveClass(/active/);
 await expect(page.locator('#liteBookmarkBtn')).toHaveAttribute('aria-pressed','true');
 await scrollIdle(page);

 await wheelDown(page,2000);
 await page.locator('#liteTocBtn').click();
 await page.locator('#liteOpenBookmarks').click();
 // The sheet opens after the book is read back from storage; focus the row only once it is on screen.
 await expect(page.locator('#bookmarksModal')).toHaveClass(/active/);
 await settle(page);
 await page.locator('#bookmarksModal #bookmarksList .bookmark-open').first().focus();
 await page.keyboard.press('Enter');
 await expect(page.locator('#bookmarksModal')).not.toHaveClass(/active/);
 await expect(page.locator('#liteBookmarkBtn')).toHaveAttribute('aria-pressed','true');
});

test('adding from speed reading does not stop playback', async ({page}) => {
 await openBook(page,1400);
 await page.locator('#startRSVPBtn').click();
 await page.locator('#playPauseBtn').click();
 await expect.poll(()=>page.evaluate(()=>rsvpReader.isPlaying)).toBe(true);
 await expect.poll(()=>page.evaluate(()=>rsvpReader.currentIndex)).toBeGreaterThan(5);
 await page.locator('#liteFocusBookmark').click();
 await expect(page.locator('#liteFocusBookmark')).toHaveAttribute('aria-pressed','true');
 await page.waitForTimeout(400);
 expect(await page.evaluate(()=>rsvpReader.isPlaying)).toBe(true);
 const state=await page.evaluate(()=>({marks:rsvpReader.liteCurrentBookmarks().map(b=>b.index),now:rsvpReader.currentIndex}));
 expect(state.marks.length).toBe(1);
 expect(state.marks[0]).toBeLessThanOrEqual(state.now);
 expect(state.now-state.marks[0]).toBeLessThan(40);
 await page.locator('#playPauseBtn').click();
});

test('both reading headers fit at 320, 390 and 1280 px without overflow', async ({page}) => {
 for (const width of [320,390,1280]) {
  await page.setViewportSize({width,height:width===1280?800:640});
  await openBook(page,400);
  const measure=async (sectionId,titleId) => page.evaluate(([section,title]) => {
   const header=document.querySelector(`#${section} .reader-header`);
   const box=header.getBoundingClientRect();
   const overflow=Array.from(header.children).some(child => {
    const r=child.getBoundingClientRect();
    return r.right>box.right+0.5 || r.left<box.left-0.5;
   });
   return {overflow, title:document.getElementById(title).getBoundingClientRect().width, page:document.documentElement.scrollWidth>window.innerWidth};
  },[sectionId,titleId]);
  const normal=await measure('normalReadingSection','currentBookInfo');
  expect(normal.overflow,`normal header at ${width}`).toBe(false);
  expect(normal.page,`page width at ${width}`).toBe(false);
  expect(normal.title,`normal title at ${width}`).toBeGreaterThanOrEqual(60);
  await page.locator('#startRSVPBtn').click();
  await expect(page.locator('#rsvpReadingSection')).toBeVisible();
  const focus=await measure('rsvpReadingSection','rsvpBookTitle');
  expect(focus.overflow,`focus header at ${width}`).toBe(false);
  expect(focus.page,`page width in speed reading at ${width}`).toBe(false);
  expect(focus.title,`focus title at ${width}`).toBeGreaterThanOrEqual(60);
  await page.locator('#stopRSVPBtn').click();
  await settle(page);
 }
});

test('a row is one button to its place and one quiet delete icon, with no Go to and no pills', async ({page}) => {
 await openBook(page);
 await tapRibbon(page);
 await page.locator('#liteTocBtn').click();
 await page.locator('#liteOpenBookmarks').click();
 await expect(page.locator('#bookmarksModal')).toHaveClass(/active/);
 await settle(page);
 const row=page.locator('#bookmarksList li.bookmark-item').first();
 await expect(row.locator('button')).toHaveCount(2);
 await expect(page.locator('#bookmarksList .bookmark-btn')).toHaveCount(0);
 await expect(page.locator('#bookmarksList')).not.toContainText('Go to');
 // Automatic name: the title is the excerpt (twelve readable words), with no second excerpt line.
 const title=(await row.locator('.bookmark-title').textContent()).trim();
 expect(title.split(/\s+/).length).toBe(12);
 await expect(row.locator('.bookmark-excerpt')).toHaveCount(0);
 // Meta: a share of the book and a short date, with no year in the current year and no word number.
 await expect(row.locator('.bookmark-meta')).toHaveText(/^\d+% · [A-Z][a-z]{2} \d{1,2}$/);
 const remove=row.getByRole('button',{name:`Delete: ${title}`});
 await expect(remove).toHaveCount(1);
 const box=await remove.boundingBox();
 expect(box.width).toBeGreaterThanOrEqual(44);
 expect(box.height).toBeGreaterThanOrEqual(44);
});

test('a bookmark starts on its own word and its name comes from that excerpt', async ({page}) => {
 await openBook(page);
 await tapRibbon(page);
 const check=await page.evaluate(()=>{
  const book=rsvpReader.liteCurrentBookmarks()[0];
  const expected=rsvpReader.words.slice(book.index).filter(w=>rsvpReader.isReadableToken(w)).slice(0,12).join(' ');
  return {excerpt:book.excerpt, expected, name:book.name, auto:rsvpReader.isAutoNamedBookmark(book)};
 });
 expect(check.excerpt).toBe(check.expected);
 expect(check.auto).toBe(true);
 expect(check.name).toMatch(/^\d+% — /);
 // The helper compares text only: a classic-style name counts, a typed name does not.
 const helper=await page.evaluate(()=>{
  const e='quiet0 morning1 river2 of3 lamps4 and5';
  const auto=(name,excerpt)=>rsvpReader.isAutoNamedBookmark({name,excerpt});
  return {
   classic: auto(`40% — ${e.slice(0,32)}`, e),
   lite: auto(`40% — ${rsvpReader.liteShortName(e)}`, e),
   otherPercent: auto(`99% — ${rsvpReader.liteShortName(e)}`, e),
   prefix: auto('0% — quiet0', e),
   typed: auto('My own name', e),
   typedWithPercent: auto('50% — My own', e),
   noExcerpt: auto('', 'quiet0')
  };
 });
 expect(helper).toEqual({classic:true,lite:true,otherPercent:true,prefix:false,typed:false,typedWithPercent:false,noExcerpt:false});
});

test('deleting a row takes it off the list and moves focus to the next row, or to Close', async ({page}) => {
 await openBook(page);
 await tapRibbon(page);
 await wheelDown(page,2000);
 await tapRibbon(page);
 await wheelDown(page,2000);
 await tapRibbon(page);
 expect(await bookmarkCount(page)).toBe(3);
 await page.locator('#liteTocBtn').click();
 await page.locator('#liteOpenBookmarks').click();
 await expect(page.locator('#bookmarksModal')).toHaveClass(/active/);
 await settle(page);
 await expect(page.locator('#bookmarksList li.bookmark-item')).toHaveCount(3);
 await page.locator('#bookmarksList li.bookmark-item').nth(0).locator('.bookmark-delete').click();
 await expect(page.locator('#bookmarksList li.bookmark-item')).toHaveCount(2);
 await expect(page.locator('#bookmarksList li.bookmark-item').nth(0).locator('.bookmark-open')).toBeFocused();
 await page.locator('#bookmarksList li.bookmark-item').nth(1).locator('.bookmark-delete').click();
 await expect(page.locator('#bookmarksList li.bookmark-item')).toHaveCount(1);
 await expect(page.locator('#closeBookmarksBtn')).toBeFocused();
 expect(await bookmarkCount(page)).toBe(1);
});

test('Contents, Aa and the ribbon are one row of thin icons in both headers', async ({page}) => {
 await openBook(page);
 const centres=async ids=>{const ys=[];for(const id of ids){const b=await page.locator('#'+id).boundingBox();ys.push(b.y+b.height/2);}return ys;};
 const stroke=sel=>page.locator(sel+' svg').evaluate(el=>getComputedStyle(el).strokeWidth);
 const normal=await centres(['liteBookmarkBtn','liteTextSettings']);
 expect(Math.abs(normal[0]-normal[1])).toBeLessThan(1);
 expect(await stroke('#liteTocBtn')).toBe('1.6px');
 expect(await stroke('#liteBookmarkBtn')).toBe('1.6px');
 await page.locator('#startRSVPBtn').click();
 await expect(page.locator('#rsvpReadingSection')).toBeVisible();
 const focus=await centres(['liteFocusBookmark','liteFocusContents','liteFocusSettings']);
 expect(Math.max(...focus)-Math.min(...focus)).toBeLessThan(1);
 expect(await stroke('#liteFocusContents')).toBe('1.6px');
});

// A list reload that fails once after the write must not cost a bookmark, a pressed ribbon or a clean error toast.
for (const [label, name, message] of [
 ['a connection-type error', 'InvalidStateError', 'connection lost'],
 ['another error', 'DataError', 'read failed after the write'],
]) {
 test(`a list reload that fails once after the write keeps one bookmark and no error (${label})`, async ({page}) => {
  await openBook(page);
  await page.evaluate(({name,message})=>{
   const original=rsvpReader.loadLibrary.bind(rsvpReader);
   let failed=false;
   rsvpReader.loadLibrary=async(...args)=>{
    if (failed) return original(...args);
    failed=true;
    const error=new Error(message); error.name=name; throw error;
   };
  },{name,message});
  await tapRibbon(page);
  await expect(page.locator('#liteBookmarkBtn')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#toastContainer .toast.error')).toHaveCount(0);
  expect(await bookmarkCount(page)).toBe(1);
  expect(await page.evaluate(async()=>(await rsvpReader.getBook(rsvpReader.currentBookId)).bookmarks.length)).toBe(1);
  await tapRibbon(page);
  await expect(page.locator('#liteBookmarkBtn')).toHaveAttribute('aria-pressed','false');
  await expect(page.locator('#toastContainer .toast.error')).toHaveCount(0);
  expect(await bookmarkCount(page)).toBe(0);
 });
}

test('a save that stores nothing says so with an error toast', async ({page}) => {
 await openBook(page);
 await page.evaluate(()=>{rsvpReader.mutateBook=async()=>null;});
 await page.locator('#liteBookmarkBtn').click();
 await expect(page.locator('#toastContainer .toast.error')).toHaveCount(1);
 await expect(page.locator('#liteBookmarkBtn')).toHaveAttribute('aria-pressed','false');
});

test('a name that only starts like the automatic one is a name of its own', async ({page}) => {
 await openBook(page);
 await page.locator('#liteTocBtn').click();
 await page.locator('#liteOpenBookmarks').click();
 await page.locator('#saveBookmarkBtn').click();
 await page.locator('#actionDialogInput').fill('0% — quiet0');
 await page.locator('#actionDialogConfirmBtn').click();
 await expect(page.locator('#bookmarksList .bookmark-title').first()).toHaveText('0% — quiet0');
 await page.locator('#closeBookmarksBtn').click();
 await settle(page);
 await tapRibbon(page);
 await expect(page.locator('#bookmarksModal')).toHaveClass(/active/);
 expect(await bookmarkCount(page)).toBe(1);
 await page.locator('#closeBookmarksBtn').click();
});

// A storage write that never settles must not leave the ribbon dead. The first write is held until the test lands it.
test('a write that never settles is given up after the timeout, and its late landing adds nothing new', async ({page}) => {
 await openBook(page);
 await page.evaluate(()=>{
  rsvpReader.liteBookmarkTimeoutMs=300;
  const original=rsvpReader.mutateBook.bind(rsvpReader);
  let stuck=true;
  rsvpReader.mutateBook=(...args)=>{
   if(!stuck) return original(...args);
   stuck=false;
   return new Promise((resolve)=>{
    window.__landStuckWrite=()=>{ const write=original(...args); resolve(write); return write.then(()=>undefined); };
   });
  };
 });
 await tapRibbon(page);
 await expect(page.locator('#toastContainer .toast.error')).toHaveText('The action could not be completed.');
 await expect.poll(()=>page.evaluate(()=>rsvpReader.liteBookmarkBusy)).toBeFalsy();
 await expect(page.locator('#liteBookmarkBtn')).toHaveAttribute('aria-pressed','false');
 // The next tap works and adds at the same place.
 await tapRibbon(page);
 await expect(page.locator('#liteBookmarkBtn')).toHaveAttribute('aria-pressed','true');
 expect(await bookmarkCount(page)).toBe(1);
 const index=await page.evaluate(()=>rsvpReader.liteCurrentBookmarks()[0].index);
 // Now the stuck write lands: the place already holds a bookmark, so the book keeps exactly one, and no second error appears.
 await page.evaluate(async()=>{ await window.__landStuckWrite(); });
 const stored=await page.evaluate(async()=>(await rsvpReader.getBook(rsvpReader.currentBookId)).bookmarks.map(b=>b.index));
 expect(stored).toEqual([index]);
 await expect(page.locator('#liteBookmarkBtn')).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('#toastContainer .toast.error')).toHaveCount(1);
});

// A storage error is logged in full; the reader shows the localized message, not the raw text.
test('a storage error shows the localized message, not the raw text', async ({page}) => {
 await openBook(page,900,'ru');
 await page.evaluate(()=>{ rsvpReader.mutateBook=async()=>{ throw new Error('Quota exceeded: storage is full'); }; });
 await page.locator('#liteBookmarkBtn').click();
 await expect(page.locator('#toastContainer .toast.error')).toHaveText('Не удалось выполнить действие.');
 await expect(page.locator('#toastContainer')).not.toContainText('Quota');
 await expect(page.locator('#liteBookmarkBtn')).toHaveAttribute('aria-pressed','false');
});

