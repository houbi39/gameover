import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => fs.readFileSync(path.join(root, name));
const text = (name) => read(name).toString('utf8');
const normalize = (value) => value.replaceAll(String.fromCharCode(92), '/').replaceAll(String.fromCharCode(13), '');

test('Game Over keeps its Arabic launcher and links to the unified GamerHack host', () => {
  const ui = text('index.html');
  assert.ok(ui.includes('lang="ar" dir="rtl"'));
  assert.ok(ui.includes('class="page"'));
  assert.ok(ui.includes('class="hero"'));
  assert.ok(ui.includes('class="panel"'));
  assert.ok(ui.includes('style.css'));
  assert.ok(ui.includes('g2all/index.html'));
  assert.ok(!ui.includes('505/index.html'));
});

test('unified router sends 5.05/5.07 to 505, 7.xx/8.xx to 700, and 9.xx-14.02 to WOBKOT', () => {
  const router = text('g2all/index.html');
  for (const fragment of [
    'fwNum == 5.05 || fwNum == 5.07',
    'fwNum >= 7.00 && fwNum <= 8.52',
    'fwNum >= 9.00 && fwNum <= 14.02',
    'cache505.html','cache700.html','cachewobkot.html',
    '505/exploit.js','700/alert.js','wobkot/main.js',
  ]) assert.ok(router.includes(fragment), `router includes ${fragment}`);
});

test('the complete GamerHack source directories and legacy payload families are present', () => {
  for (const name of ['505','672','672goldhen','900goldhen','900v3','restore']) {
    assert.ok(fs.statSync(path.join(root, name)).isDirectory(), `${name} directory exists`);
  }
  for (const file of [
    '505/exploit.js','505/goldhen_2.4b18.14.bin','672/index.html','672/jb2.js',
    '672goldhen/exp_loader.js','900goldhen/kexploit.js','900v3/webkit.js',
    'restore/505/exploit.js','btc.jpg','eth.jpg','waves.svg',
  ]) assert.ok(fs.existsSync(path.join(root, file)), `${file} exists`);
});

test('obsolete custom exploit trees not present in the pinned GamerHack source are excluded', () => {
  for (const name of ['g2all/900','g2all/css','g2all/slopkit']) {
    assert.equal(fs.existsSync(path.join(root, name)), false, `${name} is excluded`);
  }
});

test('the three unified cache manifests resolve every listed asset', () => {
  for (const name of ['505.manifest','700.manifest','wobkot.manifest']) {
    const manifest = text(`g2all/${name}`);
    assert.ok(manifest.includes('goldhen_2.4b18.14.bin'), `${name} has current GoldHEN payload`);
    assert.ok(manifest.includes('../img.jpg'), `${name} caches the preserved Game Over background`);
    const cache = manifest.split('CACHE:')[1].split('NETWORK:')[0];
    for (const entry of cache.split('\n').map(x => normalize(x).trim()).filter(x => x && !x.startsWith('#'))) {
      assert.ok(fs.existsSync(path.resolve(root, 'g2all', entry)), `${name} missing ${entry}`);
    }
  }
});

test('WOBKOT AppCache manifest includes the unified host and complete runtime', () => {
  const entries = text('g2all/wobkot.manifest').split('\n').map(normalize).map(x => x.trim());
  for (const file of ['../style.css','../waves.svg','goldhen_2.4b18.14.bin','index.html',
    'wobkot/kernel.js','wobkot/main.js','wobkot/misc.js','wobkot/userland.js',
    'wobkot/worker.js','wobkot/ps4/afterglow.js','wobkot/ps4/impl.js']) {
    assert.ok(entries.includes(file), `manifest missing ${file}`);
    assert.ok(fs.existsSync(path.resolve(root, 'g2all', file)), `missing ${file}`);
  }
});

test('offline cache pages reference their corresponding engine manifests', () => {
  for (const [page, manifest] of [
    ['g2all/cache505.html','505.manifest'],
    ['g2all/cache700.html','700.manifest'],
    ['g2all/cachewobkot.html','wobkot.manifest'],
  ]) assert.ok(text(page).includes(`manifest="${manifest}"`), `${page} uses ${manifest}`);
});
