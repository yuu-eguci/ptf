// build 済みの index.html から、GitHub Pages の SPA フォールバック用 404.html を作ります。
// 404.html はトップ以外への直接アクセスで使われるので、トップ専用の画像 preload を除きます。
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const IMAGE_PRELOAD = /[ \t]*<link\b(?=[^>]*\brel="preload")(?=[^>]*\bas="image")[^>]*>\n?/g;

export function removeImagePreloads(html) {
  const result = html.replace(IMAGE_PRELOAD, '');
  if (result === html) {
    throw new Error('index.html に画像の preload が見つかりません。');
  }
  return result;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dist = new URL('../dist/ptf/browser/', import.meta.url);
  const html = await readFile(new URL('index.html', dist), 'utf8');
  await writeFile(new URL('404.html', dist), removeImagePreloads(html));
}
