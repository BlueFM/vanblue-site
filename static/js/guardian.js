/* Site adapter for the independently maintained Spell Cat component.
 * SPDX-License-Identifier: MIT
 * Runtime source and license: /spell-cat/; original art remains site-specific. */
(function (global, document) {
  'use strict';
  if (!global.SpellCat) return;
  global.Guardian = global.SpellCat;

  function mountSiteCats() {
    document.querySelectorAll('[data-guardian]:not([data-demo])').forEach(function (element) {
      global.SpellCat.mount(element, {
        storageKey: 'vanblue:spell-cat:v1',
        statusURL: '/guardian/status.json'
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountSiteCats, { once: true });
  } else {
    mountSiteCats();
  }
})(window, document);
