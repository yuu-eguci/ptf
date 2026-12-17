import assert from 'node:assert/strict';
import { glob, readFile, readdir } from 'node:fs/promises';
import { test } from 'node:test';

import { buildIcons, FONTS } from './icons.mjs';

const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');

test('テンプレートとコンポーネントで使うアイコンを、過不足なく登録しています', async () => {
  const used = new Set();
  for await (const path of glob('src/app/**/*.{html,ts}', { cwd: root })) {
    if (path.endsWith('.spec.ts')) {
      continue;
    }
    const matches = (await read(path)).matchAll(/\bfa[srb] (fa-[\w-]+)|\b(devicon-[\w-]+)|\b(arrow_[\w-]+)/g);
    for (const [, fontAwesome, devicon, elegant] of matches) {
      used.add(fontAwesome ?? devicon ?? elegant);
    }
  }
  // パンくずの区切りは HTML ではなく alime.css の content で表示しています。
  assert.match(await read('src/assets/css/alime.css'), /content: '\\f054';/);
  used.add('fa-chevron-right');

  const registered = FONTS.flatMap(font => Object.keys(font.icons));
  assert.deepEqual(registered.sort(), [...used].sort());
});

test('commit 済みの CSS とフォントは、一覧から生成した結果と一致します', async () => {
  const built = await buildIcons();
  const dir = new URL('src/assets/icons/', root);

  assert.deepEqual((await readdir(dir)).sort(), [...built.keys()].sort());
  for (const [name, content] of built) {
    assert.ok(Buffer.from(content).equals(await readFile(new URL(name, dir))), `${name} が古くなっています`);
  }
});
