const {test, expect} = require('@playwright/test');
const JSZip = require('jszip');

test.use({serviceWorkers:'block', viewport:{width:390,height:844}});

async function ready(page) {
 await page.goto('/lite.html?lang=ru');
 await expect(page.locator('body')).toHaveAttribute('data-ready','true');
}
async function openText(page,text) {
 await page.locator('#litePasteBtn').click();
 await page.locator('#litePasteText').fill(text);
 await page.locator('#litePasteSubmit').click();
 await expect(page.locator('#normalReadingSection')).toBeVisible();
}
async function epubFixture() {
 const zip=new JSZip();
 zip.file('META-INF/container.xml','<?xml version="1.0"?><container xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/book.opf"/></rootfiles></container>');
 zip.file('OEBPS/book.opf','<?xml version="1.0"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>Notes</dc:title></metadata><manifest><item id="text" href="text.xhtml" media-type="application/xhtml+xml"/><item id="notes" href="notes.xhtml" media-type="application/xhtml+xml"/><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/></manifest><spine><itemref idref="text"/></spine></package>');
 zip.file('OEBPS/text.xhtml','<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head><title>Book</title></head><body><h1 id="one">First chapter</h1><p>Reading<a epub:type="noteref" href="notes.xhtml#n1">[1]</a> continues quietly.</p><h1 id="two">Second chapter</h1><p>One two three four.</p></body></html>');
 zip.file('OEBPS/notes.xhtml','<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head><title>Notes</title></head><body><aside epub:type="footnote" id="n1"><p>A useful note.</p><script>alert(1)</script></aside></body></html>');
 zip.file('OEBPS/nav.xhtml','<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><body><nav epub:type="toc"><ol><li><a href="text.xhtml#one">One</a></li><li><a href="text.xhtml#two">Two</a></li></ol></nav></body></html>');
 return zip.generateAsync({type:'nodebuffer'});
}

test('EPUB notes and navigation survive closing and reloading without executing book HTML',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await ready(page);
 await page.locator('#fileInput').setInputFiles({name:'notes.epub',mimeType:'application/epub+zip',buffer:await epubFixture()});
 await expect(page.locator('#normalReadingSection')).toBeVisible();
 await expect(page.locator('.inline-note')).toHaveCount(1);
 await page.locator('.inline-note').click();
 await expect(page.locator('#liteNoteText')).toHaveText('A useful note.');
 await page.locator('#liteNoteClose').click();
 await page.locator('#liteTocBtn').click();
 await expect(page.locator('#tocList')).toContainText('One');
 await expect(page.locator('#tocList')).toContainText('Two');
 await page.locator('#tocList button').last().click();
 expect(await page.evaluate(()=>rsvpReader.currentIndex)).toBeGreaterThan(0);
 await page.locator('#backToInputBtn').click();await page.reload();
 await expect(page.locator('body')).toHaveAttribute('data-ready','true');
 await page.locator('#continueReadingCard').click();
 await expect(page.locator('.inline-note')).toHaveCount(1);
 expect((await page.evaluate(async()=>rsvpReader.getBook(rsvpReader.currentBookId))).notes).toHaveLength(1);
 expect(errors).toEqual([]);
});

test('FB2 note opens and ordinary file text stays intact',async({page})=>{
 await ready(page);
 const fb2='<?xml version="1.0"?><FictionBook xmlns="http://www.gribuser.ru/xml/fictionbook/2.0" xmlns:l="http://www.w3.org/1999/xlink"><body><section><title><p>Глава первая</p></title><p>Слово<a type="note" l:href="#n1">[1]</a> и текст.</p></section></body><body name="notes"><section id="n1"><title><p>1</p></title><p>Текст <a l:href="https://example.org">ссылки</a> в примечании.</p></section></body></FictionBook>';
 await page.locator('#fileInput').setInputFiles({name:'book.fb2',mimeType:'application/xml',buffer:Buffer.from(fb2)});
 await expect(page.locator('.inline-note')).toHaveCount(1);
 await page.locator('.inline-note').click();await expect(page.locator('#liteNoteText')).toContainText('Текст ссылки в примечании.');
});

test('consecutive EPUB notes remain in their original order',async({page})=>{
 const zip=await JSZip.loadAsync(await epubFixture());
 const chapter=await zip.file('OEBPS/text.xhtml').async('string');
 zip.file('OEBPS/text.xhtml',chapter.replace('[1]</a> continues','[1]</a><a epub:type="noteref" href="notes.xhtml#n2">[2]</a> continues'));
 const notes=await zip.file('OEBPS/notes.xhtml').async('string');
 zip.file('OEBPS/notes.xhtml',notes.replace('</body>','<aside epub:type="footnote" id="n2"><p>Second note.</p></aside></body>'));
 await ready(page);
 await page.locator('#fileInput').setInputFiles({name:'notes.epub',mimeType:'application/epub+zip',buffer:await zip.generateAsync({type:'nodebuffer'})});
 await expect(page.locator('.inline-note')).toHaveText(['[1]','[2]']);
 await page.locator('.inline-note').last().click();
 await expect(page.locator('#liteNoteText')).toHaveText('Second note.');
});

test('paused entry, reading context, paging, pairing and focus fitting',async({page})=>{
 await ready(page);
 const long='СверхвысокопревосходительствующимиБуквосочетаниямиДлинноеСлово';
 await openText(page,('Несколько коротких слов для чтения. ').repeat(160)+long+' Конец.');
 await page.locator('#pageNextBtn').click();
 expect(await page.evaluate(()=>rsvpReader.currentIndex)).toBeGreaterThan(0);
 await page.locator('#startRSVPBtn').click();
 expect(await page.evaluate(()=>rsvpReader.isPlaying)).toBe(false);
 await expect(page.locator('#rsvpPauseContext')).toHaveAttribute('aria-hidden','false');
 await expect(page.locator('#liteFocusProgress')).toContainText('мин');
 expect(await page.locator('#rsvpPauseContext span').count()).toBeGreaterThan(30);
 await page.locator('#liteFocusSettings').click();
 await page.locator('.advanced-settings summary').click();
 await page.evaluate(()=>{rsvpReader.settings.chunkingEnabled=false;});
 await page.locator('#litePairing').check();
 expect(await page.evaluate(()=>rsvpReader.settings.litePairsEnabled)).toBe(true);
 expect(await page.evaluate(()=>rsvpReader.getFrameAt(rsvpReader.words.findIndex(w=>w==='слов')).lexicalWordCount)).toBe(2);
 await page.locator('#closeSettingsBtn').click();
 const measured=await page.evaluate((long)=>{
  const reader=window.rsvpReader, index=reader.words.findIndex(word=>word.includes(long));
  reader.currentIndex=index;reader.displayCurrentWord();
  const display=reader.rsvpWordDisplay.getBoundingClientRect();
  const frame=reader.rsvpWordDisplay.querySelector('.rsvp-word-frame');
  const rects=Array.from(frame.children).map(el=>{const r=document.createRange();r.selectNodeContents(el);return r.getBoundingClientRect();}).filter(r=>r.width);
  const focus=frame.querySelector('.focus-letter').getBoundingClientRect();
  return {left:Math.min(...rects.map(r=>r.left)),right:Math.max(...rects.map(r=>r.right)),min:display.left,max:display.right,axis:(focus.left+focus.width/2-display.left)/display.width,size:Number(frame.dataset.fittedFontSize),preferred:Number(frame.dataset.preferredFontSize)};
 },long);
 expect(measured.left).toBeGreaterThanOrEqual(measured.min-1);
 expect(measured.right).toBeLessThanOrEqual(measured.max+1);
 expect(measured.axis).toBeGreaterThan(.37);expect(measured.axis).toBeLessThan(.43);
 expect(measured.size).toBeLessThan(measured.preferred);
 const unaligned=await page.evaluate(()=>{
  rsvpReader.settings.orpAlignment=false;rsvpReader.displayCurrentWord();
  const frame=rsvpReader.rsvpWordDisplay.querySelector('.rsvp-word-frame');
  return {children:frame.children.length,fit:Number(frame.dataset.fittedFontSize),preferred:Number(frame.dataset.preferredFontSize)};
 });
 expect(unaligned.children).toBeLessThanOrEqual(3);expect(unaligned.fit).toBeLessThan(unaligned.preferred);
});

test('external keyboard shortcuts retain speed, pause, rewind and search in the compact reader',async({page})=>{
 await ready(page);await openText(page,'One two three four five six seven eight nine ten eleven twelve. '.repeat(15));
 await page.locator('#normalTextDisplay').focus();await page.keyboard.press('Space');
 expect(await page.evaluate(()=>({mode:rsvpReader.mode,playing:rsvpReader.isPlaying}))).toEqual({mode:'rsvp',playing:false});
 await page.locator('#rsvpWordDisplay').evaluate(el=>{el.tabIndex=-1;el.focus();});
 await page.keyboard.press('ArrowUp');expect(await page.evaluate(()=>rsvpReader.settings.wpm)).toBe(370);
 await page.keyboard.press('ArrowDown');expect(await page.evaluate(()=>rsvpReader.settings.wpm)).toBe(350);
 await page.evaluate(()=>{rsvpReader.currentIndex=20;rsvpReader.displayCurrentWord();});
 await page.keyboard.press('r');expect(await page.evaluate(()=>rsvpReader.currentIndex)).toBeLessThan(20);
 await page.keyboard.press('p');expect(await page.evaluate(()=>rsvpReader.isPlaying)).toBe(true);
 await page.keyboard.press('Space');expect(await page.evaluate(()=>rsvpReader.isPlaying)).toBe(false);
 await page.keyboard.press('Control+f');await expect(page.locator('#liteSearchModal')).toBeVisible();
});

test('the library can be searched without hiding or changing saved books',async({page})=>{
 await ready(page);
 await page.evaluate(async()=>{
  await rsvpReader.addParsedBookToLibrary('First library book',{text:'A first book for a search.',chapters:[]},'text',{silent:true});
  await rsvpReader.addParsedBookToLibrary('Second library book',{text:'A second book for a search.',chapters:[]},'text',{silent:true});
  await rsvpReader.loadLibrary();
 });
 await page.locator('#liteLibrarySearchBtn').click();
 await page.locator('#librarySearchInput').fill('Second');
 await expect(page.locator('.book-open')).toHaveCount(1);
 await expect(page.locator('.book-open')).toContainText('Second');
 await page.locator('#librarySearchInput').fill('No such title');
 await expect(page.locator('#liteNoLibraryMatches')).toBeVisible();
 await page.locator('#liteLibrarySearchBtn').click();
 await expect(page.locator('.book-open')).toHaveCount(2);
 expect(await page.evaluate(()=>rsvpReader.library.length)).toBe(2);
});

test('advanced settings retain session statistics and can restore reading defaults',async({page})=>{
 await ready(page);await openText(page,'A little book with several words for this reading session. '.repeat(40));
 await page.locator('#startRSVPBtn').click();await page.locator('#liteFocusSettings').click();
 await page.locator('.advanced-settings summary').click();
 await expect(page.locator('#liteSessionStats')).toContainText('Сеанс');
 await expect(page.locator('#liteSessionStats')).toContainText('Цель');
 await page.locator('#wpmInput').fill('500');
 await page.locator('#litePairing').check();
 await page.locator('#resetSettingsBtn').click();
 expect(await page.evaluate(()=>({wpm:rsvpReader.settings.wpm,font:rsvpReader.settings.fontFamily,pairs:rsvpReader.settings.litePairsEnabled})))
  .toEqual({wpm:350,font:'serif',pairs:false});
 await expect(page.locator('#normalTextDisplay')).toContainText('A little book');
});

test('saved books reopen without another file selection or changing the saved place',async({page})=>{
 await ready(page);
 const id=await page.evaluate(async()=>{
  const text='An older saved book whose notes were not retained. '.repeat(30);
  const book=await rsvpReader.addParsedBookToLibrary('Existing book',{text,chapters:[],notes:[]},'fb2',{silent:true});
  await rsvpReader.mutateBook(book.id,b=>({...b,currentIndex:15,bookmarks:[{id:'saved',name:'Saved',index:15,excerpt:'kept'}]}));
  await rsvpReader.loadLibrary();return book.id;
 });
 const before=await page.evaluate(async id=>rsvpReader.getBook(id),id);
 await page.reload();await expect(page.locator('body')).toHaveAttribute('data-ready','true');
 await page.locator('.book-more').click();
 await expect(page.locator('#liteBookRefresh')).toHaveCount(0);
 await expect(page.locator('#liteBookRename')).toBeVisible();
 await page.locator('#liteBookClose').click();
 await page.locator('#continueReadingCard').click();
 expect(await page.evaluate(()=>rsvpReader.currentIndex)).toBe(before.currentIndex);
 const after=await page.evaluate(async id=>rsvpReader.getBook(id),id);
 expect(after.text).toBe(before.text);expect(after.bookmarks).toEqual(before.bookmarks);
 expect(after.notes).toEqual([]);
});

test('compact contents menu supports search and persistent bookmarks',async({page})=>{
 await ready(page);await openText(page,'One two three four five needle six seven eight nine ten.');
 await page.locator('#normalTextDisplay [data-index="2"]').click();
 await page.locator('#liteTocBtn').click();await page.locator('#liteOpenBookmarks').click();
 await page.locator('#saveBookmarkBtn').click();await page.locator('#actionDialogInput').fill('My place');
 await page.locator('#actionDialogConfirmBtn').click();
 await expect(page.locator('#bookmarksList')).toContainText('My place');
 await page.locator('#closeBookmarksBtn').click();
 await page.locator('#liteTocBtn').click();await page.locator('#liteOpenSearch').click();
 await page.locator('#searchInput').fill('needle');await page.locator('#liteSearchForm button').click();
 await expect(page.locator('#searchResults')).toContainText('1 / 1');
 await page.locator('#liteSearchClose').click();
 await expect(page.locator('#normalTextDisplay .search-current')).toContainText('needle');
 await page.locator('#backToInputBtn').click();await page.reload();await expect(page.locator('body')).toHaveAttribute('data-ready','true');
 await page.locator('#continueReadingCard').click();await page.locator('#liteTocBtn').click();await page.locator('#liteOpenBookmarks').click();
 await expect(page.locator('#bookmarksList')).toContainText('My place');
});


test('DOCX footnotes and endnotes open without changing the original prose',async({page})=>{
 await ready(page);const zip=new JSZip();
 zip.file('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
 zip.file('word/document.xml','<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Section 1</w:t><w:footnoteReference w:id="2"/><w:t> and more.</w:t><w:endnoteReference w:id="3"/></w:r></w:p></w:body></w:document>');
 zip.file('word/footnotes.xml','<w:footnotes xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:footnote w:id="2"><w:p><w:r><w:t>Footnote content.</w:t></w:r></w:p></w:footnote></w:footnotes>');
 zip.file('word/endnotes.xml','<w:endnotes xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:endnote w:id="3"><w:p><w:r><w:t>Endnote content.</w:t></w:r></w:p></w:endnote></w:endnotes>');
 await page.locator('#fileInput').setInputFiles({name:'notes.docx',mimeType:'application/octet-stream',buffer:await zip.generateAsync({type:'nodebuffer'})});
 await expect(page.locator('.inline-note')).toHaveCount(2);
 await expect(page.locator('#normalTextDisplay')).toContainText('Section 1');
 await page.locator('.inline-note').first().click();await expect(page.locator('#liteNoteText')).toHaveText('Footnote content.');
 await page.locator('#liteNoteClose').click();await page.locator('.inline-note').last().click();await expect(page.locator('#liteNoteText')).toHaveText('Endnote content.');
});

test('page controls cross long-book rendering boundaries without losing place',async({page})=>{
 await ready(page);await openText(page,Array.from({length:9000},(_,i)=>'word'+i).join(' '));
 const edge=await page.evaluate(()=>{const pane=rsvpReader.normalTextDisplay;pane.scrollTop=pane.scrollHeight;return rsvpReader.renderWindowEnd;});
 await page.locator('#pageNextBtn').click();
 await expect.poll(()=>page.evaluate(()=>rsvpReader.currentIndex)).toBeGreaterThanOrEqual(edge-1);
 const current=await page.evaluate(()=>rsvpReader.currentIndex);
 await page.locator('#backToInputBtn').click();await page.reload();await expect(page.locator('body')).toHaveAttribute('data-ready','true');
 await page.locator('#continueReadingCard').click();
 expect(await page.evaluate(()=>rsvpReader.currentIndex)).toBe(current);
});

test('time estimate is reused during adjacent word updates',async({page})=>{
 await ready(page);await openText(page,'one two three four five six seven eight nine ten '.repeat(100));
 await page.locator('#startRSVPBtn').click();
 const calls=await page.evaluate(()=>{
  let count=0;const original=rsvpReader.estimateEffectiveWpm.bind(rsvpReader);
  rsvpReader.estimateEffectiveWpm=(...args)=>{count++;return original(...args)};
  rsvpReader.liteEstimate=null;
  for(let i=0;i<30;i++){rsvpReader.currentIndex=i;rsvpReader.updateProgress();}
  return count;
 });
 expect(calls).toBe(1);
});

async function inlineNoteFixture() {
 const zip=await JSZip.loadAsync(await epubFixture());
 const prefix=Array.from({length:220},(_,i)=>`word${i}`).join(' ');
 zip.file('OEBPS/text.xhtml',`<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><body><p>${prefix} Here<a epub:type="noteref" href="#inline">[1]</a> and there<a epub:type="noteref" href="notes.xhtml#external">[2]</a> is the story.</p><aside epub:type="footnote" id="inline"><p>INLINE NOTE BODY.</p></aside><aside>ORDINARY ASIDE REMAINS.</aside><aside epub:type="footnote" id="unreferenced"><p>UNREFERENCED NOTE REMAINS.</p></aside></body></html>`);
 zip.file('OEBPS/notes.xhtml','<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><body><aside epub:type="footnote" id="external"><p>EXTERNAL NOTE BODY.</p></aside></body></html>');
 const opf=await zip.file('OEBPS/book.opf').async('string');
 zip.file('OEBPS/book.opf',opf.replace('<spine><itemref idref="text"/>','<spine><itemref idref="notes"/><itemref idref="text"/>'));
 return zip.generateAsync({type:'nodebuffer'});
}

test('EPUB links show blue notes in place and keep only referenced note bodies out of prose',async({page})=>{
 await ready(page);
 await page.locator('#fileInput').setInputFiles({name:'inline.epub',mimeType:'application/epub+zip',buffer:await inlineNoteFixture()});
 await expect(page.locator('.inline-note')).toHaveText(['[1]','[2]']);
 const saved=await page.evaluate(async()=>rsvpReader.getBook(rsvpReader.currentBookId));
 expect(saved.text).not.toContain('INLINE NOTE BODY.');
 expect(saved.text).not.toContain('EXTERNAL NOTE BODY.');
 expect(saved.text).toContain('ORDINARY ASIDE REMAINS.');
 expect(saved.text).toContain('UNREFERENCED NOTE REMAINS.');
 await page.locator('.inline-note').first().scrollIntoViewIfNeeded();
 for(const theme of ['day','night']) {
  await page.evaluate(t=>rsvpReader.setTheme(t),theme);
  const color=await page.locator('.inline-note').first().evaluate(el=>getComputedStyle(el).color);
  const [red,green,blue]=color.match(/\d+/g).map(Number);
  expect(blue).toBeGreaterThan(red);expect(blue).toBeGreaterThan(green);
  const before=await page.evaluate(()=>({top:rsvpReader.normalTextDisplay.scrollTop,index:rsvpReader.currentIndex}));
  await page.locator('.inline-note').first().click();
  await expect(page.locator('#liteNoteText')).toHaveText('INLINE NOTE BODY.');
  await page.locator('#liteNoteClose').click();
  expect(await page.evaluate(()=>({top:rsvpReader.normalTextDisplay.scrollTop,index:rsvpReader.currentIndex}))).toEqual(before);
 }
 await page.locator('.inline-note').last().click();
 await expect(page.locator('#liteNoteText')).toHaveText('EXTERNAL NOTE BODY.');
});

test('nested note targets keep their full text and do not hide notes reachable only inside a popup',async({page})=>{
 const zip=await JSZip.loadAsync(await epubFixture());
 zip.file('OEBPS/text.xhtml','<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><body><p>Story<a epub:type="noteref" href="#nested">[1]</a> continues.</p><aside epub:type="footnote" id="first"><p><span id="nested">1.</span> COMPLETE FIRST NOTE <a epub:type="noteref" href="#second">[2]</a></p></aside><aside epub:type="footnote" id="second"><p>SECOND NOTE STILL READABLE.</p></aside></body></html>');
 await ready(page);
 await page.locator('#fileInput').setInputFiles({name:'nested.epub',mimeType:'application/epub+zip',buffer:await zip.generateAsync({type:'nodebuffer'})});
 await expect(page.locator('.inline-note')).toHaveCount(1);
 await page.locator('.inline-note').click();
 await expect(page.locator('#liteNoteText')).toContainText('COMPLETE FIRST NOTE');
 const saved=await page.evaluate(async()=>rsvpReader.getBook(rsvpReader.currentBookId));
 expect(saved.text).not.toContain('COMPLETE FIRST NOTE');
 expect(saved.text).toContain('SECOND NOTE STILL READABLE.');
});

test('a book shared with the full reader keeps its clickable notes and does not leak them into a new draft',async({page})=>{
 await ready(page);
 await page.locator('#fileInput').setInputFiles({name:'inline.epub',mimeType:'application/epub+zip',buffer:await inlineNoteFixture()});
 await expect(page.locator('.inline-note')).toHaveCount(2);
 const id=await page.evaluate(()=>rsvpReader.currentBookId);
 await page.goto('/index.html?lang=ru');
 await page.waitForFunction(()=>window.rsvpReader && window.rsvpReader.ready);
 await page.evaluate(async id=>{await rsvpReader.ready;await rsvpReader.loadBook(id,{start:true});},id);
 await expect(page.locator('.reader-inline-note')).toHaveCount(2);
 await page.locator('.reader-inline-note').first().scrollIntoViewIfNeeded();
 const before=await page.evaluate(()=>({top:rsvpReader.normalTextDisplay.scrollTop,index:rsvpReader.currentIndex}));
 await page.locator('.reader-inline-note').first().click();
 await expect(page.locator('#readerNoteText')).toHaveText('INLINE NOTE BODY.');
 await page.locator('#readerNoteClose').click();
 expect(await page.evaluate(()=>({top:rsvpReader.normalTextDisplay.scrollTop,index:rsvpReader.currentIndex}))).toEqual(before);
 await page.evaluate(async id=>{rsvpReader.currentNotes=[];rsvpReader.currentBookId=id;await rsvpReader.restoreLastSession();},id);
 await expect(page.locator('.reader-inline-note')).toHaveCount(2);
 await page.evaluate(async()=>{
  rsvpReader.textInput.value='This is a new draft without any book notes.';
  rsvpReader.handleTextInputChanged();await rsvpReader.startNormalReading();
 });
 await expect(page.locator('.reader-inline-note')).toHaveCount(0);
});

test('lite reader: Space always toggles play/pause and arrows adjust speed after clicking speed buttons or scrubber',async({page})=>{
 await ready(page);
 await openText(page,'One two three four five six seven eight nine ten eleven twelve. '.repeat(25));
 await page.locator('#startRSVPBtn').click();
 await expect(page.locator('#rsvpReadingSection')).toBeVisible();
 await page.locator('#playPauseBtn').click();
 await expect.poll(()=>page.evaluate(()=>rsvpReader.isPlaying)).toBe(true);

 // Clicking + leaves focus on #nextWordBtn; Space must pause without changing speed again.
 await page.locator('#nextWordBtn').click();
 expect(await page.evaluate(()=>rsvpReader.settings.wpm)).toBe(370);
 await page.keyboard.press('Space');
 expect(await page.evaluate(()=>({playing:rsvpReader.isPlaying,wpm:rsvpReader.settings.wpm}))).toEqual({playing:false,wpm:370});

 // Clicking - leaves focus on #prevWordBtn; Space must resume without changing speed again.
 await page.locator('#prevWordBtn').click();
 expect(await page.evaluate(()=>rsvpReader.settings.wpm)).toBe(350);
 await page.keyboard.press('Space');
 expect(await page.evaluate(()=>({playing:rsvpReader.isPlaying,wpm:rsvpReader.settings.wpm}))).toEqual({playing:true,wpm:350});

 // Arrow keys adjust speed cleanly in single 20-WPM steps while a speed button is focused.
 await page.keyboard.press('ArrowUp');expect(await page.evaluate(()=>rsvpReader.settings.wpm)).toBe(370);
 await page.keyboard.press('ArrowRight');expect(await page.evaluate(()=>rsvpReader.settings.wpm)).toBe(390);
 await page.keyboard.press('ArrowDown');expect(await page.evaluate(()=>rsvpReader.settings.wpm)).toBe(370);
 await page.keyboard.press('ArrowLeft');expect(await page.evaluate(()=>rsvpReader.settings.wpm)).toBe(350);

 // Focusing the range scrubber still allows Space to pause/resume and arrows to change speed without scrubbing.
 await page.locator('#rsvpScrubber').focus();
 await page.keyboard.press('Space');
 expect(await page.evaluate(()=>rsvpReader.isPlaying)).toBe(false);
 const scrubberBefore=await page.locator('#rsvpScrubber').inputValue();
 await page.keyboard.press('ArrowUp');
 expect(await page.evaluate(()=>rsvpReader.settings.wpm)).toBe(370);
 expect(await page.locator('#rsvpScrubber').inputValue()).toBe(scrubberBefore);
 await page.keyboard.press('ArrowDown');
 expect(await page.evaluate(()=>rsvpReader.settings.wpm)).toBe(350);
 expect(await page.locator('#rsvpScrubber').inputValue()).toBe(scrubberBefore);

 // Closing settings returns focus to the settings button; Space must resume playback instead of reopening settings.
 await page.locator('#liteFocusSettings').click();
 await expect(page.locator('#settingsModal')).toHaveClass(/active/);
 await expect(page.locator('#closeSettingsBtn')).toBeFocused();
 await page.locator('#wpmInput').focus();
 await page.keyboard.press('Space');
 await expect(page.locator('#settingsModal')).toHaveClass(/active/);
 expect(await page.evaluate(()=>rsvpReader.isPlaying)).toBe(false);
 await page.keyboard.press('Escape');
 await expect(page.locator('#settingsModal')).not.toHaveClass(/active/);
 await expect(page.locator('#liteFocusSettings')).toBeFocused();
 await page.keyboard.press('Space');
 await expect(page.locator('#settingsModal')).not.toHaveClass(/active/);
 expect(await page.evaluate(()=>rsvpReader.isPlaying)).toBe(true);

 // Search input still accepts literal Space without starting RSVP.
 await page.keyboard.press('Control+f');
 await expect(page.locator('#liteSearchModal')).toBeVisible();
 await expect(page.locator('#searchInput')).toBeFocused();
 await page.keyboard.type('one two');
 await expect(page.locator('#searchInput')).toHaveValue('one two');
 expect(await page.evaluate(()=>rsvpReader.mode)).toBe('normal');
});

test('classic reader: Space always toggles play/pause and arrows adjust speed after clicking speed buttons or scrubber',async({page})=>{
 await page.goto('/?reader=classic&lang=en');
 await page.waitForFunction(()=>window.rsvpReader && window.rsvpReader.ready);
 await page.evaluate(()=>window.rsvpReader.ready);
 await page.locator('#textInput').fill('One two three four five six seven eight nine ten eleven twelve. '.repeat(25));
 await page.locator('#startReadingBtn').click();
 await expect(page.locator('#normalReadingSection')).toBeVisible();
 await page.locator('#startRSVPBtn').click();
 await expect(page.locator('#rsvpReadingSection')).toBeVisible();
 await page.locator('#playPauseBtn').click();
 await expect.poll(()=>page.evaluate(()=>rsvpReader.isPlaying)).toBe(true);

 // Clicking + leaves focus on #nextWordBtn; Space must pause without changing speed again.
 await page.locator('#nextWordBtn').click();
 expect(await page.evaluate(()=>rsvpReader.settings.wpm)).toBe(370);
 await page.keyboard.press('Space');
 expect(await page.evaluate(()=>({playing:rsvpReader.isPlaying,wpm:rsvpReader.settings.wpm}))).toEqual({playing:false,wpm:370});

 // Clicking - leaves focus on #prevWordBtn; Space must resume without changing speed again.
 await page.locator('#prevWordBtn').click();
 expect(await page.evaluate(()=>rsvpReader.settings.wpm)).toBe(350);
 await page.keyboard.press('Space');
 expect(await page.evaluate(()=>({playing:rsvpReader.isPlaying,wpm:rsvpReader.settings.wpm}))).toEqual({playing:true,wpm:350});

 // Arrow keys adjust speed cleanly while a speed button is focused.
 await page.keyboard.press('ArrowUp');expect(await page.evaluate(()=>rsvpReader.settings.wpm)).toBe(370);
 await page.keyboard.press('ArrowRight');expect(await page.evaluate(()=>rsvpReader.settings.wpm)).toBe(390);
 await page.keyboard.press('ArrowDown');expect(await page.evaluate(()=>rsvpReader.settings.wpm)).toBe(370);
 await page.keyboard.press('ArrowLeft');expect(await page.evaluate(()=>rsvpReader.settings.wpm)).toBe(350);

 // Focusing the range scrubber still allows Space to pause and arrows to change speed without scrubbing.
 await page.locator('#rsvpScrubber').focus();
 await page.keyboard.press('Space');
 expect(await page.evaluate(()=>rsvpReader.isPlaying)).toBe(false);
 const scrubberBefore=await page.locator('#rsvpScrubber').inputValue();
 await page.keyboard.press('ArrowUp');
 expect(await page.evaluate(()=>rsvpReader.settings.wpm)).toBe(370);
 expect(await page.locator('#rsvpScrubber').inputValue()).toBe(scrubberBefore);
 await page.keyboard.press('ArrowDown');
 expect(await page.evaluate(()=>rsvpReader.settings.wpm)).toBe(350);
 expect(await page.locator('#rsvpScrubber').inputValue()).toBe(scrubberBefore);

 // Inline search input in normal mode still accepts literal Space.
 await page.keyboard.press('Escape');
 await expect(page.locator('#normalReadingSection')).toBeVisible();
 await page.locator('#globalSearchBtn').click();
 await expect(page.locator('#searchInput')).toBeFocused();
 await page.keyboard.type('three four');
 await expect(page.locator('#searchInput')).toHaveValue('three four');
 expect(await page.evaluate(()=>rsvpReader.mode)).toBe('normal');
});
