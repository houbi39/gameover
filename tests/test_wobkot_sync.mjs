import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => fs.readFileSync(path.join(root, name));
const text = (name) => read(name).toString('utf8');
const gitBlobSha1 = (data) => crypto.createHash('sha1')
  .update(Buffer.concat([Buffer.from(`blob ${data.length}\0`), data])).digest('hex');

test('existing Game Over UI files remain byte-for-byte unchanged', () => {
  const expected = {
    'index.html': 'd6534b5058caa2f979c5609996bb09ec52bd212b105f482e9ae5518573acf7d9',
    'style.css': 'e32a10577458e7968a625448c3823248b15cbf1e4b57993dacc52235aebd8972',
    'g2all/index.html': 'b525a29c5ae59cc1863e25c316084e8336c275b8bf172255f3ec8efc63b780d8',
  };
  for (const [file, hash] of Object.entries(expected)) {
    assert.equal(crypto.createHash('sha256').update(read(file)).digest('hex'), hash, file);
  }
});

test('WOBKOT payload and all PS4 runtime files match GamerHack source blobs', () => {
  const expected = {
    'g2all/wobkot/kernel.js': '7ad71098e10b5551f42d85717c8ef0b9aba63c6d',
    'g2all/wobkot/main.js': '2b512261f851921e999f7e4bc81ad3b0507a0d3a',
    'g2all/wobkot/misc.js': '7c56359e50850db527b308fd30cb61b7e13d56f2',
    'g2all/wobkot/ps4/afterglow.js': 'bcf722211c7519ae4ce68f880130469df52d2066',
    'g2all/wobkot/ps4/impl.js': '4957602ab74a41055440e8d9062911d91c133444',
    'g2all/wobkot/userland.js': 'b6f2bf6ba3c53ffe3329830a47ebc112f59b77b2',
    'g2all/wobkot/worker.js': 'aa5e60dbbba556091c538eb3d69ec783c039027d',
    'g2all/goldhen_2.4b18.14.bin': '2d04ed98d2af86677472278d47eefa1fec45bb48',
  };
  for (const [file, hash] of Object.entries(expected)) {
    const data = read(file);
    assert.equal(gitBlobSha1(data), hash, file);
  }
});

test('WOBKOT AppCache manifest lists every required local runtime file', () => {
  const manifest = text('g2all/wobkot.manifest');
  const required = [
    '../style.css', 'goldhen_2.4b18.14.bin', 'wobkot-host.html',
    'wobkot/kernel.js', 'wobkot/main.js', 'wobkot/misc.js',
    'wobkot/userland.js', 'wobkot/worker.js',
    'wobkot/ps4/afterglow.js', 'wobkot/ps4/impl.js',
  ];
  for (const file of required) {
    assert.ok(manifest.split(/\r?\n/).includes(file), `manifest missing ${file}`);
    assert.ok(fs.existsSync(path.join(root, 'g2all', file)), `missing local file ${file}`);
  }
});

test('WOBKOT is an isolated optional route; default exploit routing is untouched', () => {
  const host = text('g2all/wobkot-host.html');
  const cache = text('g2all/cachewobkot.html');
  const defaultIndex = text('g2all/index.html');
  assert.match(host, /wobkot\/main\.js/);
  assert.match(host, /cachewobkot\.html/);
  assert.match(host, /fwNum < 9\.00 \|\| fwNum > 14\.02/);
  assert.match(cache, /manifest="wobkot\.manifest"/);
  assert.match(cache, /wobkot-host\.html/);
  assert.match(defaultIndex, /slopkit\/1402\/jb2\.js/);
  assert.doesNotMatch(defaultIndex, /wobkot\/main\.js/);
});
