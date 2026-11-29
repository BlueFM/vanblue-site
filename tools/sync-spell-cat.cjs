'use strict';
// Vendor an explicit code-only allowlist from a committed sibling repository.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const assert = require('node:assert/strict');
const site = path.resolve(__dirname, '..');
const source = path.resolve(site, process.argv[2] || '../spell-cat');
const destination = path.join(site, 'static', 'spell-cat');
const git = args => execFileSync('git', ['-C', source, ...args], { maxBuffer: 4 * 1024 * 1024 });
assert.equal(git(['status', '--porcelain', '--untracked-files=no']).toString().trim(), '', 'Commit upstream code before vendoring.');
const ref = git(['rev-parse', 'HEAD']).toString().trim();
const files = ['spell-cat.js', 'spell-cat.css', 'demo/index.html', 'demo/second.html', 'demo/demo.js', 'demo/demo.css', 'LICENSE', 'ARTWORK_POLICY.md', 'README.md', 'README.zh-CN.md', 'assets/README.md'];
if (fs.existsSync(destination)) {
  const allowed = new Set([...files, 'VENDOR.json']);
  for (const item of fs.readdirSync(destination, { recursive: true, withFileTypes: true })) {
    if (item.isDirectory()) continue;
    const relative = path.relative(destination, path.join(item.parentPath || item.path, item.name)).split(path.sep).join('/');
    assert(allowed.has(relative), 'Review unexpected vendor file before syncing: ' + relative);
  }
}
const manifest = { name: 'spell-cat', version: JSON.parse(git(['show', 'HEAD:package.json']).toString()).version, repository: 'https://github.com/BlueFM/spell-cat', ref, softwareLicense: 'MIT', originalArtworkBundled: false, files: {} };
for (const relative of files) {
  const bytes = git(['show', 'HEAD:' + relative]);
  assert(!bytes.includes(0), 'Unexpected binary: ' + relative);
  assert(!/data:image\/(?:webp|png|jpe?g|gif|avif);base64,/i.test(bytes.toString('utf8')), 'Embedded raster is not allowed: ' + relative);
  const target = path.join(destination, relative);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, bytes);
  manifest.files[relative] = createHash('sha256').update(bytes).digest('hex');
}
fs.writeFileSync(path.join(destination, 'VENDOR.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(JSON.stringify({ sourceRef: ref, version: manifest.version, vendoredTextFiles: files.length, originalArtworkBundled: false }));
