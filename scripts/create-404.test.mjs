import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

import { removeImagePreloads } from './create-404.mjs';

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

test('index.html はトップのヒーロー画像と同じ URL を優先度 high で preload します', async () => {
  const index = await read('src/index.html');
  const page = await read('src/app/index-page/index-page.component.html');
  const hero = page.match(/backgroundImagePath='([^']+)'/)[1];

  const preloads = index.match(/<link rel="preload" as="image"[^>]*>/g) ?? [];

  assert.equal(preloads.length, 1);
  assert.ok(preloads[0].includes(`href="${hero}"`));
  assert.ok(preloads[0].includes('fetchpriority="high"'));
});
