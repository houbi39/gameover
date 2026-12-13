import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => fs.readFileSync(path.join(root, name));
const sha1 = (data) => crypto.createHash('sha1')
  .update(Buffer.concat([Buffer.from(`blob ${data.length}`), Buffer.from([0]), data])).digest('hex');

test('WOBKOT runtime and GoldHEN payload match the source blobs', () => {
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
  for (const [file, hash] of Object.entries(expected)) assert.equal(sha1(read(file)), hash, file);
});

test('the preserved Arabic host page routes PS4 11.00 to the GamerHack WOBKOT entry point', () => {
  const host = read('g2all/index.html').toString('utf8');
  assert.ok(host.includes('fwNum >= 9.00 && fwNum <= 14.02'));
  assert.ok(host.includes('wobkot/main.js'));
  assert.ok(host.includes('cachewobkot.html'));
});
