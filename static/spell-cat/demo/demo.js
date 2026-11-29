/* Optional HOST enhancement, not part of Spell Cat.
 * Ordinary HTML links and complete page content remain the no-JS fallback.
 * Only <main> is replaced: the cat root never leaves this document/JS realm.
 * A full document load necessarily creates a new canvas and a new realm.
 */
(function (global, document) {
  'use strict';
  if (!global.SpellCat) return;

  var cat = global.SpellCat.mount(document.getElementById('demo-cat'));
  if (!cat) return;
  var root = cat.element;
  var originalCanvas = root.querySelector('.guardian-canvas');
  var realm = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  var demo = global.spellCatDemo = { cat: cat, realm: realm, navigationCount: 0 };
  var realmLabel = document.getElementById('demo-realm');
  var clockLabel = document.getElementById('demo-clock');
  var countLabel = document.getElementById('demo-swaps');
  var identityLabel = document.getElementById('demo-identity');
  realmLabel.textContent = realm;

  function showIdentity() {
    clockLabel.textContent = (cat.state.clock / 1000).toFixed(1) + ' s';
    countLabel.textContent = String(demo.navigationCount);
    var same = root.isConnected && root === cat.element &&
      originalCanvas === root.querySelector('.guardian-canvas') &&
      cat === global.SpellCat.mount(root);
    identityLabel.textContent = same
      ? 'Same connected DOM · same canvas · same API object. The clock pauses when hidden or reduced motion is enabled.'
      : 'The original companion was replaced or destroyed.';
  }
  global.setInterval(showIdentity, 250);
  showIdentity();
  document.getElementById('demo-busy').addEventListener('click', function () {
    cat.setStatus({ mood: 'busy', visitors: 42, load: 0.18 });
  });
  document.getElementById('demo-local').addEventListener('click', function () { cat.setStatus(null); });

  if (!global.fetch || !global.AbortController || !global.history.pushState) return;
  var scriptURL = document.currentScript && document.currentScript.src || document.baseURI;
  var pagePaths = [new URL('index.html', scriptURL).pathname, new URL('second.html', scriptURL).pathname];
  // Also accept the directory's default index.html when served as /demo/.
  pagePaths.push(new URL('.', scriptURL).pathname);
  var serial = 0;
  var pending = null;
  document.getElementById('demo-mode').textContent = 'Host-enhanced HTML links; native navigation on failure';

  function supported(url) {
    return url.origin === global.location.origin && pagePaths.indexOf(url.pathname) !== -1 && !url.hash;
  }

  function updateLinks() {
    document.querySelectorAll('.demo-header nav [data-demo-nav]').forEach(function (link) {
      var path = new URL(link.href).pathname;
      var current = global.location.pathname;
      if (path === current || /\/$/.test(current) && path === current + 'index.html') link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  async function navigate(url, push) {
    var turn = ++serial;
    if (pending) pending.abort();
    var controller = pending = new global.AbortController();
    var oldMain = document.getElementById('demo-content');
    oldMain.setAttribute('aria-busy', 'true');
    try {
      var response = await global.fetch(url.href, { signal: controller.signal, credentials: 'same-origin' });
      if (!response.ok || !(response.headers.get('content-type') || '').includes('text/html')) throw new Error('Not an HTML page');
      var incoming = new DOMParser().parseFromString(await response.text(), 'text/html');
      var next = incoming.getElementById('demo-content');
      if (!next) throw new Error('Missing demo content');
      if (turn !== serial) return;
      var main = document.importNode(next, true);
      oldMain.replaceWith(main);
      document.title = incoming.title;
      if (push) global.history.pushState({ spellCatDemo: true }, '', url.href);
      demo.navigationCount++;
      updateLinks();
      main.focus({ preventScroll: true });
      global.scrollTo(0, 0);
      showIdentity();
    } catch (error) {
      if (turn === serial && !controller.signal.aborted) global.location.assign(url.href);
    } finally {
      if (turn === serial) {
        pending = null;
        document.getElementById('demo-content').removeAttribute('aria-busy');
      }
    }
  }

  document.addEventListener('click', function (event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var link = event.target.closest && event.target.closest('a[data-demo-nav]');
    if (!link || link.hasAttribute('download') || link.target && link.target !== '_self') return;
    var url = new URL(link.href);
    if (!supported(url)) return;
    event.preventDefault();
    navigate(url, true);
  });
  global.addEventListener('popstate', function () {
    var url = new URL(global.location.href);
    if (supported(url)) navigate(url, false);
    else global.location.reload();
  });
  updateLinks();
})(window, document);
