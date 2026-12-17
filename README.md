Ptf
===

Yuu Eguci の [ポートフォリオサイト](https://portfolio.hitoren.net/) のソース。
Angular の SPA を GitHub Pages で公開。

- Docker: 対応!
- Node.js: 24!
- Angular: 22!
- Linter: ESLint (angular-eslint)!
- Test: Vitest + jsdom!

## パッと実行してみたい

```bash
# 開発用イメージ (Node 24) を作ります。
docker build -t ptf-dev .

# 依存をインストールします。
docker run --rm -v "$PWD":/app ptf-dev npm ci

# ローカルで起動します (http://localhost:4200/)。
docker run --rm -it -p 4200:4200 -v "$PWD":/app ptf-dev npx ng serve --host 0.0.0.0

# テストと lint を実行します。
docker run --rm -v "$PWD":/app ptf-dev npm run test:ci
docker run --rm -v "$PWD":/app ptf-dev npm run lint

# 本番 build を実行し、404.html も作ります (dist/ptf/browser に出力)。
docker run --rm -v "$PWD":/app ptf-dev npm run build
```

## ページ構成

| URL | 内容 |
| --- | --- |
| `/` | トップ。各ページへのカードと作者情報 |
| `/engineering` | スキル、開発の進め方、プロジェクト一覧 |
| `/artworks` | イラストや制作物のギャラリー |
| `/journey` | 野宿旅の写真ギャラリー |

## 画像

- サイトの画像 (`src/assets/img`) は WebP で統一。追加するときも WebP に変換してから置く。
- 写真やイラストは品質 90、ロゴや QR コードは可逆圧縮で変換する。

```bash
# 写真やイラスト
cwebp -q 90 -m 6 -sharp_yuv -metadata none input.jpg -o output.webp

# ロゴや QR コード
cwebp -lossless -exact -z 9 -metadata none input.png -o output.webp
```

- favicon は `favicon.webp` を優先。 WebP の favicon に対応しないブラウザと `/favicon.ico` への直接アクセスのために、 `favicon.ico` も置く。

### トップのヒーロー画像

- LCP を早めるため、`src/index.html` でヒーロー画像を preload する。画像を差し替えるときは、トップページの指定と preload の URL をそろえる。
- `404.html` はトップ以外への直接アクセスで使われるので、preload を入れない。

## 採点と移行の記録

- 移行前 (commit `a842b7c`) の採点と脆弱性の集計は [docs/assessment-a842b7c.md](docs/assessment-a842b7c.md) にある。

## 公開の流れ

- master への push で、 GitHub Actions (`.github/workflows/ci.yml`) が lint・test・本番 build のあと GitHub Pages へ公開。
- Actions 画面の `Run workflow` (workflow_dispatch) からも公開できる。
- `npm run build` は、build 後に `index.html` から画像の preload を除いた `404.html` も作る。 `/engineering` などへの直接アクセスに対応するため。
- カスタムドメイン `portfolio.hitoren.net` は GitHub Pages の設定側で持つ。

## CI

- GitHub Actions (`.github/workflows/ci.yml`) で push と PR ごとに lint・test・本番 build を実行。公開は master への push と手動実行のときだけ。
