// 一覧の画像に書いた寸法が、実際の画像の寸法と一致するかを確かめます。
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../', import.meta.url);

// WebP の先頭から、画像の幅と高さを読み取ります。
function webpSize(buffer) {
  const chunk = buffer.toString('ascii', 12, 16);
  if (chunk === 'VP8 ') {
    return [buffer.readUInt16LE(26) & 0x3fff, buffer.readUInt16LE(28) & 0x3fff];
  }
  if (chunk === 'VP8L') {
    const bits = buffer.readUInt32LE(21);
    return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
  }
  if (chunk === 'VP8X') {
    return [buffer.readUIntLE(24, 3) + 1, buffer.readUIntLE(27, 3) + 1];
  }
  throw new Error(`WebP ではありません: ${chunk}`);
}

const sizeOf = path => webpSize(readFileSync(new URL(path, root)));
const countOf = dir => readdirSync(new URL(dir, root)).filter(name => name.endsWith('.webp')).length;

test('作品画像の寸法の一覧は、実際の画像の寸法と元の順で一致します', () => {
  const sizes = JSON.parse(readFileSync(new URL('src/app/v2/artworks-page/artwork-sizes.json', root), 'utf8'));
  const actual = Array.from({ length: countOf('src/assets/img/art-img/') }, (_, i) => sizeOf(`src/assets/img/art-img/${i}.webp`));
  assert.deepEqual(sizes, actual);
});

test('作品画像には、足した余白を切り落とした縦長の画像と、そのままの横長の画像が混ざります', () => {
  // 6 枚目は縦長の絵の左右から、足した白い余白だけを切り落としてあります。
  assert.deepEqual(sizeOf('src/assets/img/art-img/5.webp'), [314, 446]);
  // 1 枚目は横長の写真なので、そのままです。
  assert.deepEqual(sizeOf('src/assets/img/art-img/0.webp'), [600, 450]);
});

test('横長の作品 (写真や風景画など) 以外は、足した白い余白を切り落とし、縦長の画像として置きます', () => {
  // 横長の構図の作品です。これ以外に横長の画像があれば、余白が残っています。
  const landscape = [0, 2, 4, 13, 14, 15, 17, 18];
  const sizes = Array.from({ length: countOf('src/assets/img/art-img/') }, (_, i) => sizeOf(`src/assets/img/art-img/${i}.webp`));
  const wide = sizes.flatMap(([width, height], i) => width > height ? [i] : []);
  assert.deepEqual(wide, landscape);
  // 白い紙に描いた縦長の絵も、絵の外側の余白を切り落としてあります。
  assert.deepEqual(sizeOf('src/assets/img/art-img/9.webp'), [343, 450]);
  assert.deepEqual(sizeOf('src/assets/img/art-img/29.webp'), [361, 450]);
  assert.deepEqual(sizeOf('src/assets/img/art-img/47.webp'), [312, 450]);
});

test('旅の写真は、どれも一覧で使う 600x450 のままです', () => {
  const sizes = Array.from({ length: countOf('src/assets/img/journey-img/') }, (_, i) => sizeOf(`src/assets/img/journey-img/${i}.webp`));
  assert.equal(sizes.length, 20);
  assert.ok(sizes.every(([width, height]) => width === 600 && height === 450));
});
