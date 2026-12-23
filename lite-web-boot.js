// Browser entry from the site: while lite.html?book=... is loading, the page stays hidden (lite.css), so the
// home screen never flashes. lite.js reveals the page once the book is open or the boot has failed.
// A plain file loaded from <head>: the site runs under a strict script-src policy, so no inline script.
(function () {
 try {
  if (document.documentElement.dataset.platform === 'native') return;
  // The theme is set before the first paint, with the same rule lite.js uses, so a dark reader does not flash light.
  var theme = localStorage.getItem('rsvp_theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day');
  document.documentElement.setAttribute('data-theme', theme);
  var themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) themeColor.setAttribute('content', theme === 'night' ? '#1c221f' : '#f8f7f2');
  if (!new URLSearchParams(location.search).get('book')) return;
  document.documentElement.setAttribute('data-lite-book', 'pending');
  // A page that never reaches lite.js must not stay blank.
  setTimeout(function () { document.documentElement.removeAttribute('data-lite-book'); }, 10000);
 } catch (error) {
  // Without the marker the page shows its normal home screen.
 }
})();
