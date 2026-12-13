import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');

test('hovering or pressing a launcher button does not rewrite the page heading', () => {
  const launcher = html.match(/<button class="btn btn-multi"[^>]*>/)?.[0] ?? '';
  assert.ok(launcher, 'main launcher button exists');
  assert.doesNotMatch(launcher, /onmouseover|onmouseout/);
  assert.match(html, /<h1 id="msgs">مضيف استغلال PS4<\/h1>/);
});

test('launcher buttons stay in place on hover, focus, and press', () => {
  const hover = css.match(/\.btn:hover,\.btn:focus\{([^}]*)\}/)?.[1] ?? '';
  assert.ok(hover, 'hover/focus rule exists');
  assert.doesNotMatch(hover, /transform\s*:/);
  assert.doesNotMatch(css, /\.btn:active[^}]*transform\s*:/);
  assert.doesNotMatch(css.match(/\.btn\{([^}]*)\}/)?.[1] ?? '', /transition:[^;]*transform/);
});
