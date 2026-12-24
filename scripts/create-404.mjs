// build 済みの index.html から、GitHub Pages で直接開かれる HTML を作ります。
// - 404.html: トップ以外への直接アクセスで使う SPA フォールバックです。トップ専用の画像 preload を除きます。
// - v1.html: /v1 への直接アクセスで使います。v1 のトップは index.html と同じヒーロー画像なので、preload を残します。
// - v2.html: 以前の /v2 への直接アクセスで使います。トップ (/) へ移るので、preload を残します。
// どの版の CSS を読むかは、index.html のスクリプトが URL から選びます。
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

export function fallbackPages(html) {
  return {
    '404.html': removeImagePreloads(html),
    'v1.html': html,
    'v2.html': html,
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dist = new URL('../dist/ptf/browser/', import.meta.url);
  const html = await readFile(new URL('index.html', dist), 'utf8');
  for (const [name, page] of Object.entries(fallbackPages(html))) {
    await writeFile(new URL(name, dist), page);
  }
}
