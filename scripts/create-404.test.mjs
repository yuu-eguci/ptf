import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

import { fallbackPages, removeImagePreloads } from './create-404.mjs';

const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('404.html 用の HTML から画像の preload だけを除きます', () => {
  const html = [
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
    '<link rel="preload" as="image" href="/a.webp" fetchpriority="high">',
    '<link rel="preload" as="font" href="/b.woff2" crossorigin>',
    '<app-root></app-root>',
  ].join('\n');

  const result = removeImagePreloads(html);

  assert.doesNotMatch(result, /a\.webp/);
  assert.match(result, /rel="preconnect"/);
  assert.match(result, /b\.woff2/);
  assert.match(result, /<app-root>/);
});

test('除く preload が見つからないときは、気づけるようにエラーにします', () => {
  assert.throws(() => removeImagePreloads('<app-root></app-root>'), /preload/);
});

test('index.html はトップのヒーローの表示と同じ URL と条件で、画像を 1 枚だけ preload します', async () => {
  const index = await read('src/index.html');
  const page = await read('src/app/v2/index-page/index-page.component.html');
  const sass = await read('src/app/v2/hero-area/hero-area.component.sass');
  const desktop = page.match(/\bbackgroundImagePath="([^"]+)"/)[1];
  const mobile = page.match(/\bmobileBackgroundImagePath="([^"]+)"/)[1];
  const mobileMedia = sass.match(/@media (\(.+\))\n\s+background-image: var\(--hero-image-mobile\)/)[1];

  const preloads = index.match(/<link rel="preload" as="image"[^>]*>/g) ?? [];

  assert.deepEqual(preloads, [
    `<link rel="preload" as="image" href="${mobile}" media="${mobileMedia}" fetchpriority="high">`,
    `<link rel="preload" as="image" href="${desktop}" media="not all and ${mobileMedia}" fetchpriority="high">`,
  ]);
});

test('トップへ移る以前の URL (/v1 と /v2) 用の v1.html と v2.html は、ヒーロー画像の preload を残します。それ以外のページ用の 404.html からは除きます', () => {
  const html = '<link rel="preload" as="image" href="/a.webp" fetchpriority="high">\n<app-root></app-root>';

  const pages = fallbackPages(html);

  assert.deepEqual(Object.keys(pages).sort(), ['404.html', 'v1.html', 'v2.html']);
  assert.equal(pages['v1.html'], html);
  assert.equal(pages['v2.html'], html);
  assert.doesNotMatch(pages['404.html'], /a\.webp/);
});
