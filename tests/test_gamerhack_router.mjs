import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => fs.readFileSync(path.join(root, name));
const text = (name) => read(name).toString('utf8');
const sha1 = (data) => crypto.createHash('sha1')
  .update(Buffer.concat([Buffer.from(`blob ${data.length}\0`), data])).digest('hex');

test('Game Over presentation remains Arabic and retains its original stylesheet', () => {
  const ui = text('index.html');
  assert.match(ui, /lang="ar" dir="rtl"/);
  assert.match(ui, /class="page"/);
  assert.match(ui, /class="hero"/);
  assert.match(ui, /class="panel"/);
  assert.match(ui, /style\.css/);
  assert.match(ui, /g2all\/index\.html/);
  assert.doesNotMatch(ui, /(?:505|672|900goldhen|900v3|restore)\/index\.html/);
  assert.equal(crypto.createHash('sha256').update(read('style.css')).digest('hex'),
    'e32a10577458e7968a625448c3823248b15cbf1e4b57993dacc52235aebd8972');
});

test('unified router sends 5.05/5.07 to 505, 7.xx/8.xx to 700, and 9.xx-14.02 to WOBKOT', () => {
  const router = text('g2all/index.html');
  assert.match(router, /fwNum == 5\.05 \|\| fwNum == 5\.07/);
  assert.match(router, /fwNum >= 7\.00 && fwNum <= 8\.52/);
  assert.match(router, /fwNum >= 9\.00 && fwNum <= 14\.02/);
  assert.match(router, /cache505\.html/);
  assert.match(router, /cache700\.html/);
  assert.match(router, /cachewobkot\.html/);
  assert.match(router, /wobkot\/main\.js/);
  assert.doesNotMatch(router, /slopkit\/|css\/main|900\/alert/);
});

test('all three cache manifests list existing assets and the current GoldHEN payload', () => {
  for (const name of ['505.manifest', '700.manifest', 'wobkot.manifest']) {
    const manifest = text(`g2all/${name}`);
    assert.match(manifest, /goldhen_2\.4b18\.14\.bin/);
    assert.doesNotMatch(manifest, /goldhen\.bin|2\.4b18\.12/);
    const cache = manifest.split('CACHE:')[1].split('NETWORK:')[0];
    for (const entry of cache.split(/\r?\n/).map(x => x.trim()).filter(x => x && !x.startsWith('#'))) {
      const normalized = entry.replaceAll('\\', '/');
      assert.ok(fs.existsSync(path.resolve(root, 'g2all', normalized)), `${name} missing ${entry}`);
    }
  }
});

test('WOBKOT runtime and GoldHEN payload match GamerHack source blobs', () => {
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

test('505 and 700 compatibility engines match the current GamerHack source tree', () => {
  const expected = {
    'g2all/505/exploit.js': '2dd01ebf844e491f584af3b065dc77cd079e7720',
    'g2all/700/alert.js': '6029793a6f04f4e58533de255284914185440a96',
    'g2all/700/config.js': 'dd17f1e0c66aea866e90994fdbe1c218502f3019',
    'g2all/700/kpatch/700.elf': '0050f3aacb95cbc4f41fa8b866ccb581d74836d4',
    'g2all/700/kpatch/750.elf': '3b3348e98056da54b32ae9f7b1ce7d12602d272d',
    'g2all/700/kpatch/800.elf': '16304d9c7f5097cfca70cc61e8e116f6054dca41',
    'g2all/700/kpatch/850.elf': '55274c94e42da0a96dfc3c0ca6784d436d2a65e5',
    'g2all/700/lapse.js': 'a716e3deadfeb1118604e1f51dc43a8fd2f0f6ef',
    'g2all/700/lapse/700.js': 'daefcf485f903a5a662ab7771c92c7942790f6ff',
    'g2all/700/lapse/750.js': 'e723a469bed75cd9f8c203435586537dbf8a674a',
    'g2all/700/lapse/751.js': 'fbdaf60eddf738caf0e22e4a3a3689dbba14de83',
    'g2all/700/lapse/800.js': '8e8b023fe709a63873549593cb1deb9c985c9e7b',
    'g2all/700/lapse/850.js': '7565319470dc700ebd6b3864869856afe3eeef9f',
    'g2all/700/lapse/852.js': 'f3887827acb2edcc5275afd6a1aecfb8dc992415',
    'g2all/700/module/chain.js': '7f42c091e507e5b58e67b7d274e16f9fb06f6e96',
    'g2all/700/module/int64.js': 'c35f893d47a8db97d76a935268427e23ab023e44',
    'g2all/700/module/mem.js': '9ea3b76fcfb2636498ab9de80b92306ee0980146',
    'g2all/700/module/memtools.js': '930d30f0a497a397eb25aa5bd0534f1888925d0f',
    'g2all/700/module/offset.js': 'fe8f66f10f4e9dfd7985e2225183e49f8ae1b79d',
    'g2all/700/module/rw.js': '1e1a363610714f90f526a6108e1e0faf8e0576ff',
    'g2all/700/module/utils.js': '55f5568a1992677d1ab5742572b426567f4431d8',
    'g2all/700/module/view.js': 'ecbfe656d351294d99697ddd2b6322afba80e1af',
    'g2all/700/psfree.js': '9fc7f84873042fadf5a5b311f05cdf85e298cf90',
    'g2all/700/rop/700.js': '6840821c5408310a655332e45c68b9b2921910f2',
    'g2all/700/rop/750.js': 'bf44f5eb1e5e51cf9c8ff93fa890c69c85400cde',
    'g2all/700/rop/800.js': 'b3449fd66e4efea564f973c2872141a170d3fe91',
    'g2all/700/rop/850.js': 'eb7be7a8063bed73adb4c738ebe50bd31e5a638a',
    'g2all/700/send.js': 'af601d40a28ef2be46cb71a858876c9204a4265a',
  };
  for (const [file, hash] of Object.entries(expected)) {
    assert.equal(sha1(read(file)), hash, file);
  }
});

test('WOBKOT cache installs the unified index and its complete runtime', () => {
  const cache = text('g2all/cachewobkot.html');
  const manifest = text('g2all/wobkot.manifest');
  assert.match(cache, /manifest="wobkot\.manifest"/);
  assert.match(cache, /replaceState\(null,null,'index\.html'\)/);
  for (const file of ['index.html','goldhen_2.4b18.14.bin','wobkot/kernel.js','wobkot/main.js',
    'wobkot/misc.js','wobkot/userland.js','wobkot/worker.js','wobkot/ps4/afterglow.js','wobkot/ps4/impl.js']) {
    assert.ok(manifest.split(/\r?\n/).includes(file), `manifest missing ${file}`);
    assert.ok(fs.existsSync(path.join(root, 'g2all', file)), `missing ${file}`);
  }
});

test('superseded local exploit directories and entry points are removed', () => {
  for (const name of ['505','672','672goldhen','900goldhen','900v3','restore',
    'g2all/900','g2all/css','g2all/slopkit']) {
    assert.equal(fs.existsSync(path.join(root, name)), false, `${name} should be retired`);
  }
  for (const name of ['g2all/cache900.html','g2all/cachecss.html','g2all/cacheslopkit.html',
    'g2all/900.manifest','g2all/css.manifest','g2all/slopkit.manifest']) {
    assert.equal(fs.existsSync(path.join(root, name)), false, `${name} should be retired`);
  }
});

test('original Arabic host-page presentation is preserved outside the routing script', () => {
  const router = text('g2all/index.html');
  assert.match(router, /lang="ar" dir="rtl"/);
  assert.match(router, /style\.css/);
  assert.match(router, /مضيف GoldHEN لإصدارات PS4 من 5\.05 إلى 14\.02 هوبي/);
  const body = router.slice(router.indexOf('</script>') + 9);
  assert.equal(crypto.createHash('sha256').update(body).digest('hex'),
    '1a5d6aef4a186bf0f12b976c59c27fbbb1c2fb6c785138c3d51e95c570c9e1be');
});

test('exploit payload chains resolve to the one current GoldHEN binary', () => {
  const five = text('g2all/505/exploit.js');
  const seven = text('g2all/700/lapse.js');
  const psfree = text('g2all/700/psfree.js');
  const wobkot = text('g2all/wobkot/main.js');
  const wobkotImpl = text('g2all/wobkot/ps4/impl.js');
  assert.match(five, /PLfile = "goldhen_2\.4b18\.14\.bin"/);
  assert.match(five, /req1\.open\('GET', PLfile\)/);
  assert.match(psfree, /import\("\.\/lapse\.js"\)/);
  assert.match(seven, /runPayload\("\.\/goldhen_2\.4b18\.14\.bin"\)/);
  assert.match(wobkot, /load_script\('wobkot\/ps4\/impl\.js'\)/);
  assert.match(wobkot, /load_script\('wobkot\/userland\.js'\)/);
  assert.match(wobkot, /load_script\('wobkot\/kernel\.js'\)/);
  assert.match(wobkotImpl, /load_file\('goldhen_2\.4b18\.14\.bin'\)/);
});

test('offline cache pages reference the correct per-engine manifests', () => {
  for (const [page, manifest] of [
    ['g2all/cache505.html', '505.manifest'],
    ['g2all/cache700.html', '700.manifest'],
    ['g2all/cachewobkot.html', 'wobkot.manifest'],
  ]) {
    assert.match(text(page), new RegExp('manifest="' + manifest.replace('.', '\\.') + '"'));
  }
});
