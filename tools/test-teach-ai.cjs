const { test } = require('node:test');
const assert = require('node:assert/strict');
const { fit, predict } = require('../static/js/teach-ai.js');
const photos = require('../static/img/blog/teach-ai/photos.json');
const fs = require('node:fs');
const path = require('node:path');
const row = p => ({ pointed: Number(p.ears === 'pointed'), short: Number(p.shortFace ?? (p.species === 'cat')), label: Number(p.species === 'cat') });
const base = photos.filter(p => (p.species === 'cat' && p.ears === 'pointed') || p.species === 'dog').filter(p => p.id !== 'cat-fluffy').map(row);
const other = photos.filter(p => p.ears === 'folded' || p.species === 'fox');
test('honest starter labels choose the ear shortcut, then new examples change the rule', () => {
  assert.equal(base.length, 6);
  const first = fit(base);
  assert.equal(first.feature, 'pointed'); assert.equal(first.errors, 0);
  assert.equal(predict(first, row(other.find(p => p.ears === 'folded'))), 0);
  assert.equal(predict(first, row(other.find(p => p.species === 'fox'))), 1);
  const improved = fit([...base, row(other.find(p => p.ears === 'folded')), row(other.find(p => p.species === 'fox'))]);
  assert.equal(improved.feature, 'short'); assert.equal(improved.errors, 0);
  for (const p of photos) assert.equal(predict(improved, row(p)), row(p).label);
});
test('user labels actually change predictions', () => {
  const normal = fit(base), inverted = fit(base.map(r => ({...r, label: 1 - r.label})));
  for (const p of photos) assert.equal(predict(inverted, row(p)), 1 - predict(normal, row(p)));
});
test('one-class lessons cannot masquerade as learned discrimination', () => {
  assert.throws(() => fit(base.map(r => ({...r, label: 1}))), /both cat/);
  assert.throws(() => fit([]), /both cat/);
});
test('tie handling is deterministic, including unseen feature values', () => {
  const m = fit([{pointed: 1, short: 1, label: 1}, {pointed: 1, short: 1, label: 0}]);
  assert.equal(m.feature, 'pointed'); assert.deepEqual(m.leaves, [0,0]);
});
test('all photos have local files, unique identities, and attribution', () => {
  assert.equal(new Set(photos.map(p => p.id)).size, photos.length);
  assert.equal(new Set(photos.map(p => p.source)).size, photos.length);
  for (const p of photos) {
    assert.ok(p.author && p.license && p.alt && p.name);
    assert.match(p.source, /^https:\/\/commons.wikimedia.org\//);
    assert.match(p.licenseUrl, /^https?:\/\//);
    assert.ok(fs.statSync(path.join(__dirname, '../static', p.url)).size > 1000);
  }
});
