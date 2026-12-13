import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = JSON.parse(fs.readFileSync(path.join(root, 'tests/gamerhack-source-manifest.json'), 'utf8'));
const preservedUi = new Set(['index.html', 'style.css', 'g2all/index.html']);
const uiIntegratedManifests = new Set(['g2all/505.manifest', 'g2all/700.manifest', 'g2all/wobkot.manifest']);
const gitBlobSha1 = (data) => crypto.createHash('sha1')
  .update(Buffer.concat([Buffer.concat([Buffer.from(`blob ${data.length}`), Buffer.from([0])]), data])).digest('hex');

test('all non-UI files match the pinned complete GamerHack source tree', () => {
  assert.equal(source.repository, 'GamerHack/GamerHack.github.io');
  assert.equal(source.commit, 'ab2f3b00f8a551fb36e93dd55abc7537f86ac240');
  assert.equal(source.file_count, 259);
  assert.equal(source.files.length, source.file_count);
  for (const file of source.files) {
    if (preservedUi.has(file.path)) continue;
    const data = fs.readFileSync(path.join(root, file.path));
    if (uiIntegratedManifests.has(file.path)) {
      const integrated = data.toString('utf8').replace('../img.jpg\n', '');
      const original = Buffer.from(integrated);
      assert.equal(original.length, file.size, `${file.path} source size before UI asset integration`);
      assert.equal(gitBlobSha1(original), file.sha, `${file.path} source content except Game Over background entry`);
    } else {
      assert.equal(data.length, file.size, `${file.path} size`);
      assert.equal(gitBlobSha1(data), file.sha, `${file.path} source blob`);
    }
  }
});

test('the three Game Over interface files remain the current custom versions', () => {
  const expected = {
    'index.html': '2abdefc4ac577e206fae67c823c61c87029965c0b1c6a731524c0576f07dfab0',
    'style.css': '94a9418bfe209146050d8028c13ab6c47ad1e4ce9667b62762a9f1f6cdfa8abf',
    'g2all/index.html': 'b8cdbe38b77e23c752899e88d08ad965c5d0e2a77c47ca1daf2c8977c90a28aa',
  };
  for (const [file, hash] of Object.entries(expected)) {
    assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex'), hash, file);
  }
});
