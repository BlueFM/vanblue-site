/* Progressive SSR navigation. Keep the live spell cat connected to this document;
 * only page-owned DOM and lifecycles change. No snapshots or view transitions. */
(function (window, document) {
  'use strict';

  var guardian = document.querySelector('[data-guardian]:not([data-demo])');
  if (!window.fetch || !window.AbortController || !window.history.pushState ||
      !guardian || guardian.parentNode !== document.body || !document.getElementById('content')) return;

  var STATE_KEY = '__moonlitNavigation';
  var RUNTIMES = {
    '/spell-cat/spell-cat.js': 'SpellCat',
    '/js/guardian.js': 'Guardian',
    '/js/grimoire.js': 'Grimoire',
    '/js/ddl-when.js': 'DeadlineCountdown',
    '/js/deadlines.js': 'Deadlines',
    '/js/lab.js': 'Lab',
    '/js/navigation.js': null
  };
  var LIFECYCLES = ['Grimoire', 'DeadlineCountdown', 'Deadlines', 'Lab'];
  var positions = new Map();
  var runtimeURLs = new Map();
  var loadingScripts = new Map();
  var stagedStyles = new Set();
  var pending = null;
  var serial = 0;
  var scrollFrame = 0;
  var hashIntent = false;
  var renderedURL = new URL(window.location.href);
  var initialEntry = entry(window.history.state);
  var currentKey = initialEntry ? initialEntry.key : newKey();

  // This deferred entry runs last; pin the exact URLs of the already executed runtimes.
  Array.prototype.forEach.call(document.scripts, function (script) {
    if (!script.src) return;
    var src = new URL(script.src, document.baseURI);
    var apiName = RUNTIMES[src.pathname];
    if (src.origin === window.location.origin && Object.prototype.hasOwnProperty.call(RUNTIMES, src.pathname) &&
        (apiName === null || window[apiName])) runtimeURLs.set(src.pathname, src.href);
  });

  function checkRuntimeVersion(src) {
    var loaded = runtimeURLs.get(src.pathname);
    if (loaded && loaded !== src.href) throw new Error('Site runtime version changed');
  }

  function newKey() { return Date.now().toString(36) + '-' + (++serial); }
  function entry(state) { return state && state[STATE_KEY]; }
  function sameDocument(a, b) { return a.pathname === b.pathname && a.search === b.search; }
  function htmlURL(url) {
    var last;
    try { last = decodeURIComponent(url.pathname.split('/').pop()); } catch (_) { return false; }
    return url.origin === window.location.origin && /^https?:$/.test(url.protocol) &&
      (!last || last.indexOf('.') === -1 || /\.html?$/i.test(last));
  }

  function writeEntry(key, position, method, url) {
    var state = Object.assign({}, window.history.state);
    state[STATE_KEY] = { key: key, scroll: position };
    window.history[method || 'replaceState'](state, '', url || window.location.href);
  }

  function savePosition(write) {
    var position = [window.scrollX, window.scrollY];
    positions.set(currentKey, position);
    if (write && entry(window.history.state) && entry(window.history.state).key === currentKey) {
      writeEntry(currentKey, position);
    }
  }

  function focus(element) {
    if (!element || typeof element.focus !== 'function') return;
    var temporary = !element.hasAttribute('tabindex') && element.tabIndex < 0;
    if (temporary) {
      element.setAttribute('tabindex', '-1');
      element.addEventListener('blur', function () { element.removeAttribute('tabindex'); }, { once: true });
    }
    element.focus({ preventScroll: true });
  }

  function hashTarget(url) {
    var id;
    try { id = decodeURIComponent(url.hash.slice(1)); } catch (_) { return null; }
    return id ? document.getElementById(id) || document.getElementsByName(id)[0] : null;
  }

  function restore(url, position) {
    var target = url.hash && hashTarget(url);
    focus(target || document.getElementById('content'));
    if (position) window.scrollTo({ left: position[0], top: position[1], behavior: 'instant' });
    else if (target) target.scrollIntoView({ block: 'start', behavior: 'instant' });
    else if (!url.hash || url.hash.toLowerCase() === '#top') window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    savePosition(true);
  }

  function cancelPending() {
    if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
    scrollFrame = 0;
    if (!pending) return;
    var old = pending;
    pending = null;
    window.clearTimeout(old.timeout);
    old.controller.abort();
    if (!old.committed) old.styles.forEach(function (node) { node.remove(); stagedStyles.delete(node); });
  }

  function aborted(signal, promise) {
    return new Promise(function (resolve, reject) {
      function cancel() { reject(new DOMException('Navigation cancelled', 'AbortError')); }
      if (signal.aborted) return cancel();
      signal.addEventListener('abort', cancel, { once: true });
      promise.then(resolve, reject).finally(function () { signal.removeEventListener('abort', cancel); });
    });
  }

  function dataScript(node) {
    return node.tagName === 'SCRIPT' && /^(application\/ld\+json|application\/json)$/i.test(node.type.trim());
  }

  function headElements(doc) {
    return Array.prototype.filter.call(doc.head.children, function (node) {
      return (node.tagName !== 'SCRIPT' || dataScript(node)) && !stagedStyles.has(node);
    });
  }

  function signature(node, url) {
    var copy = node.cloneNode(true);
    if (copy.tagName === 'LINK' && copy.hasAttribute('href')) copy.href = new URL(copy.getAttribute('href'), url).href;
    return copy.outerHTML;
  }

  function loadRuntime(source, url) {
    var src = new URL(source.getAttribute('src'), url);
    var apiName = RUNTIMES[src.pathname];
    checkRuntimeVersion(src);
    if (!apiName || window[apiName]) return Promise.resolve();
    if (loadingScripts.has(src.href)) return loadingScripts.get(src.href);
    // Reserve while loading too: an aborted navigation may still finish its shared script.
    runtimeURLs.set(src.pathname, src.href);
    var promise = new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = src.href;
      script.onload = function () {
        script.onload = script.onerror = null;
        if (window[apiName]) resolve();
        else reject(new Error('Missing page lifecycle: ' + apiName));
      };
      script.onerror = function () {
        script.remove();
        runtimeURLs.delete(src.pathname);
        reject(new Error('Could not load page script'));
      };
      document.head.appendChild(script);
    });
    loadingScripts.set(src.href, promise);
    promise.catch(function () { loadingScripts.delete(src.href); });
    return promise;
  }

  function validate(doc, url) {
    var cats = doc.querySelectorAll('[data-guardian]:not([data-demo])');
    if (!doc.getElementById('content') || cats.length !== 1 || cats[0].parentNode !== doc.body ||
        doc.querySelector('base, meta[http-equiv="refresh" i]')) throw new Error('Not a supported site page');
    var scripts = Array.prototype.filter.call(doc.querySelectorAll('script'), function (script) { return !dataScript(script); });
    scripts.forEach(function (script) {
      var src = script.getAttribute('src');
      var target = src && new URL(src, url);
      // Unknown or inline business scripts use native navigation instead of silently breaking.
      if (!target || target.origin !== window.location.origin ||
          !Object.prototype.hasOwnProperty.call(RUNTIMES, target.pathname) || script.type.trim().toLowerCase() === 'module') {
        throw new Error('Page requires a full document load');
      }
      // Reject mixed deployments before loading target CSS or touching the current page.
      checkRuntimeVersion(target);
    });
    return scripts;
  }

  function prepareHead(doc, url, nav) {
    var available = headElements(document);
    var waits = [];
    var desired = headElements(doc).map(function (source) {
      var key = signature(source, url);
      var index = available.findIndex(function (node) { return signature(node, renderedURL) === key; });
      if (index !== -1) return available.splice(index, 1)[0];
      var node = document.importNode(source, true);
      if (node.tagName === 'LINK' && node.hasAttribute('href')) node.href = new URL(node.getAttribute('href'), url).href;
      if (node.tagName === 'LINK' && node.relList.contains('stylesheet')) {
        var media = node.getAttribute('media');
        node.media = 'not all';
        stagedStyles.add(node);
        nav.styles.push(node);
        waits.push(new Promise(function (resolve, reject) {
          function cleanup() {
            node.onload = node.onerror = null;
            nav.controller.signal.removeEventListener('abort', cancel);
          }
          function cancel() { cleanup(); reject(new DOMException('Navigation cancelled', 'AbortError')); }
          node.onload = function () { cleanup(); resolve(); };
          node.onerror = function () { cleanup(); reject(new Error('Could not load page stylesheet')); };
          nav.controller.signal.addEventListener('abort', cancel, { once: true });
          document.head.appendChild(node);
        }));
        nav.styleMedia.set(node, media);
      }
      return node;
    });
    return { desired: desired, waits: waits };
  }

  function syncHead(plan, nav) {
    headElements(document).forEach(function (node) {
      if (plan.desired.indexOf(node) === -1) node.remove();
    });
    nav.styleMedia.forEach(function (media, node) {
      if (media === null) node.removeAttribute('media'); else node.setAttribute('media', media);
      stagedStyles.delete(node);
    });
    var next = null;
    // Reorder only when necessary: shared CSS/font nodes are never removed or reloaded.
    plan.desired.slice().reverse().forEach(function (node) {
      var sibling = node.nextElementSibling;
      while (sibling && sibling.tagName === 'SCRIPT' && !dataScript(sibling)) sibling = sibling.nextElementSibling;
      if (node.parentNode !== document.head || sibling !== next) document.head.insertBefore(node, next);
      next = node;
    });
  }

  function syncAttributes(target, source) {
    Array.prototype.slice.call(target.attributes).forEach(function (attribute) { target.removeAttribute(attribute.name); });
    Array.prototype.forEach.call(source.attributes, function (attribute) { target.setAttribute(attribute.name, attribute.value); });
  }

  function lifecycles(method) {
    LIFECYCLES.forEach(function (name) {
      if (window[name] && typeof window[name][method] === 'function') window[name][method]();
    });
  }

  function replacePage(doc, plan, scripts, url, nav, options) {
    scripts.forEach(function (script) { script.remove(); });
    doc.querySelector('[data-guardian]:not([data-demo])').remove();
    var fragment = document.createDocumentFragment();
    Array.prototype.forEach.call(doc.body.childNodes, function (node) { fragment.appendChild(document.importNode(node, true)); });

    lifecycles('destroy');
    if (options.history !== 'pop') {
      writeEntry(newKey(), [0, 0], options.history === 'replace' ? 'replaceState' : 'pushState', url.href);
    } else if (url.href !== window.location.href) {
      writeEntry(options.key, options.position || [0, 0], 'replaceState', url.href);
    }
    currentKey = entry(window.history.state).key;
    syncHead(plan, nav);
    syncAttributes(document.documentElement, doc.documentElement);
    syncAttributes(document.body, doc.body);
    // Do not detach, clone, re-mount or call any method on the original cat.
    Array.prototype.slice.call(document.body.childNodes).forEach(function (node) { if (node !== guardian) node.remove(); });
    document.body.insertBefore(fragment, guardian);
    renderedURL = new URL(url.href);
    nav.committed = true;
    window.clearTimeout(nav.timeout);
    lifecycles('init');
    focus(document.getElementById('content'));
    window.scrollTo({ left: 0, top: 0, behavior: 'instant' });
  }

  async function navigate(url, options) {
    options = options || {};
    savePosition(options.history !== 'pop');
    cancelPending();
    hashIntent = false;
    var nav = { controller: new AbortController(), styles: [], styleMedia: new Map(), committed: false };
    pending = nav;
    nav.timeout = window.setTimeout(function () { nav.controller.abort(); }, 15000);
    try {
      var response = await window.fetch(url.href, { signal: nav.controller.signal, headers: { Accept: 'text/html' }, credentials: 'same-origin' });
      if (!response.ok || !/^text\/html\b/i.test(response.headers.get('Content-Type') || '')) throw new Error('Not an HTML response');
      var finalURL = new URL(response.url || url.href);
      if (!htmlURL(finalURL)) throw new Error('Not a local HTML page');
      if (!finalURL.hash) finalURL.hash = url.hash;
      var doc = new DOMParser().parseFromString(await response.text(), 'text/html');
      // DOMParser disables scripting: keep noscript markup inert as in the live JS document.
      doc.querySelectorAll('noscript').forEach(function (node) { node.textContent = node.innerHTML; });
      if (pending !== nav) return;
      var scripts = validate(doc, finalURL);
      var plan = prepareHead(doc, finalURL, nav);
      await aborted(nav.controller.signal, Promise.all(plan.waits.concat(scripts.map(function (script) { return loadRuntime(script, finalURL); }))));
      if (pending !== nav) return;
      replacePage(doc, plan, scripts, finalURL, nav, options);
      // CCF rows arrive asynchronously; history restoration must wait for their height.
      await aborted(nav.controller.signal, window.Deadlines ? window.Deadlines.ready : Promise.resolve());
      if (pending !== nav) return;
      pending = null;
      restore(finalURL, options.position);
      document.dispatchEvent(new CustomEvent('moonlit:navigated', { detail: { url: finalURL.href } }));
    } catch (_) {
      if (pending !== nav) return;
      cancelPending();
      window.location[options.history === 'pop' || nav.committed ? 'replace' : 'assign'](url.href);
    }
  }

  document.addEventListener('click', function (event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var target = event.target.nodeType === 1 ? event.target : event.target.parentElement;
    var link = target && target.closest('a[href]');
    if (!link || link.namespaceURI !== 'http://www.w3.org/1999/xhtml' || link.hasAttribute('download') ||
        (link.target && link.target.toLowerCase() !== '_self') || link.relList.contains('external') ||
        link.closest('[data-no-navigation]')) return;
    var url;
    try { url = new URL(link.href, window.location.href); } catch (_) { return; }
    if (!htmlURL(url)) return;
    if (sameDocument(url, new URL(window.location.href)) && (url.hash || window.location.hash || link.getAttribute('href').indexOf('#') !== -1)) {
      savePosition(true);
      cancelPending();
      renderedURL = new URL(window.location.href); // Page controls may have replaced the query string.
      hashIntent = url.href !== window.location.href;
      return; // Native same-page anchors, including the skip link.
    }
    event.preventDefault();
    navigate(url, { history: url.href === window.location.href ? 'replace' : 'push' });
  });

  window.addEventListener('popstate', function (event) {
    savePosition(false);
    var url = new URL(window.location.href);
    var target = entry(event.state);
    var key = target && target.key;
    var fresh = !key || (key === currentKey && url.href !== renderedURL.href);
    if (fresh) { key = newKey(); writeEntry(key, null); }
    var position = fresh ? null : positions.get(key) || target.scroll;
    if (sameDocument(url, renderedURL)) {
      cancelPending();
      currentKey = key;
      renderedURL = url;
      hashIntent = false;
      scrollFrame = window.requestAnimationFrame(function () { scrollFrame = 0; restore(url, position); });
    } else {
      navigate(url, { history: 'pop', key: key, position: position });
    }
  });

  window.addEventListener('hashchange', function () {
    // A cross-page history traversal can emit hashchange while its HTML is still loading.
    if (!sameDocument(new URL(window.location.href), renderedURL)) return;
    if (window.location.href === renderedURL.href) { hashIntent = false; return; }
    cancelPending();
    var target = entry(window.history.state);
    currentKey = target && target.key !== currentKey ? target.key : newKey();
    renderedURL = new URL(window.location.href);
    writeEntry(currentKey, null);
    hashIntent = false;
    savePosition(true);
    focus(hashTarget(renderedURL));
  });

  window.addEventListener('scroll', function () { if (!pending && !scrollFrame && !hashIntent) savePosition(false); }, { passive: true });
  window.addEventListener('pagehide', function () { savePosition(true); cancelPending(); });
  window.history.scrollRestoration = 'manual';
  writeEntry(currentKey, initialEntry ? initialEntry.scroll : [window.scrollX, window.scrollY]);
  if (initialEntry && initialEntry.scroll) {
    Promise.resolve(window.Deadlines && window.Deadlines.ready).then(function () {
      if (!pending && currentKey === initialEntry.key) restore(renderedURL, initialEntry.scroll);
    });
  }
})(window, document);
