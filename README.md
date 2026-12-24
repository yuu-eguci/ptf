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

# 本番 build を実行し、404.html と v1.html と v2.html も作ります (dist/ptf/browser に出力)。
docker run --rm -v "$PWD":/app ptf-dev npm run build
```

## ページ構成

| URL | 内容 |
| --- | --- |
| `/` | トップ (v2)。全画面のセクションを 1 画面ずつ並べます (`#intro` `#artworks` `#journey` `#engineering` `#author`) |
| `/artworks` | イラストや制作物の一覧 |
| `/journey` | 野宿旅の写真の一覧 |
| `/engineering` | スキル、開発の進め方、プロジェクト一覧 |
| `/v1` `/v1/engineering` `/v1/artworks` `/v1/journey` | 以前のデザイン (v1)。中身は同じです |
| `/v2` `/v2/...` | 以前の v2 の URL です。クエリと `#` を保ったまま、`/v2` を除いた URL へ移ります (`/v2/artworks?x=1` → `/artworks?x=1`、`/v2#journey` → `/#journey`) |

上のどれにも当たらない URL は、v1 の下なら `/v1` へ、それ以外は `/` へ移ります。

## v1 と v2

- v2 (生成りの全画面デザイン) がメインで、`/` とその下に置きます。v1 (以前のデザイン) は予備として `/v1` の下に残します。
- v1 のメニューの最後に `v2` へのリンク (`/`) があります。v2 から v1 へのリンクは置きません。v2 のメニュー、パンくず、セクションの目印、スキップリンクは v2 の中だけを、v1 のリンクは `/v1` の中だけを指します。
- v2 のコードは `src/app/v2/` にあり、遅延読み込みです。
- 両方で使う部品 (画像の全画面表示、プロジェクトのカード、ギャラリーの画像、スキルのバッジ) は `SharedModule` にまとめます。見た目はそれぞれの版の CSS で付けます。v2 の詳細ページは v1 のページのクラスを継承し、テンプレートだけを v2 用にしています。
- CSS は版ごとに `v1.css` (`src/assets/css/alime.css` と `src/styles.sass`) と `v2.css` (`src/styles-v2.sass` とアイコン) に分けます。どちらかだけを効かせるので、一方の CSS がもう一方に漏れません。
  - 最初に読む CSS は、`src/index.html` のスクリプトが URL から選びます。
  - 版をまたぐ移動では、行き先の CSS を読み終えてから移動し、移動が終わったときに切り替えます (`src/app/theme/theme.ts`)。
  - 判定の規則 (`/v1` とその下が v1、それ以外は v2) は、スクリプトと `themeOf` でそろえてください。
- トップへ戻るボタンとスキップリンクは両方の版で共通です。ボタンの色は CSS 変数で v2 の色に変えます。

## v2 のデザイン

### 色

色は `src/styles-v2.sass` の `:root` にある CSS 変数 (デザイントークン) から使います。色を直接書かず、トークンを参照してください。

| トークン | 値 | 用途 |
| --- | --- | --- |
| `--color-bg` | `#F4EEE2` | 背景 (生成りの紙) |
| `--color-surface` | `#E9E0CF` | カードや帯などの第二面 |
| `--color-text` | `#232530` | 本文 |
| `--color-accent` | `#2F4A9E` | 主アクセント (ボールペンの青)。ボタンやリンク |
| `--color-accent-2` | `#9C3F28` | 副アクセント (朱) |
| `--color-on-accent` | `#FFFFFF` | 主アクセントの上の文字 |

### レイアウト

- トップの各セクションは画面の高さいっぱいに広がります。大きな見出しと画像を重ね、画像の隅に通し番号を添えます。
- v2 では、コンテンツを Artworks、Homeless journey、Engineering の順に並べます。トップのセクション、セクションの目印と通し番号、メニューも同じ順です。
- トップの連絡先は GitHub と Facebook です。ページ下の作者のカードには、Facebook、GitHub、ブログ (https://www.mrrhp.com/) へのリンクを置きます。カードは v2 の全ページで同じ部品 (`V2AuthorAreaComponent`) です。
- 画面幅が 900px 以下では、画像を上、文章を下に並べ替えます。
- 詳細ページは、先頭だけ全画面です。そこから下は通常のスクロールです。
- `/artworks` と `/journey` は、紹介文のあとに全部の画像を元の順のまま格子状の一覧で並べます (狭い画面では 2 列)。画像は切り取らずに見せ、押すと全画面表示 (拡大・移動・前後の画像) で開きます。
- 詳細ページ先頭の画像は、トップの同じセクションと同じ画像 (`page-header-*.webp`) を使います。そのため、トップから移動しても画像を読み直しません。

### 動き

| 動き | 内容 |
| --- | --- |
| 1 画面ずつのスクロール | トップでは `SectionPager` (`src/app/v2/motion/section-pager.ts`) が、1 回の操作で隣のセクションまで 600ms で動かします。ホイールとトラックパッドは、手を止めるまでを 1 回と数えます。タッチは 40px 以上のスワイプで移動します。キーボードは `PageDown` `PageUp` `↓` `↑` `Space` `Home` `End` を使えます。画面より高いセクションは、端に着くまで中を普通にスクロールします。最後のセクションの次はフッターです |
| セクションの目印 | 画面の端の目印で、いまのセクションを示します。押すとそのセクションへ移動し、フォーカスも移します |
| 登場の動き | セクションが画面の中央に来ると、文字が左から入り、画像を覆う 2 枚の幕が横へ抜けます。画面の外へ出ると元に戻り、次に来たときにまた動きます |
| パララックス | マウスなど細かく指せるポインターのときだけ、カーソルに合わせて画像や文字の層をずらします。動きには減衰をかけるので、なめらかに追いかけて止まります。止まったら計算もやめ、画面に見えていないセクションは動かしません |
| 一覧の画像の登場 | `/artworks` と `/journey` の一覧の画像は、画面に入るときに下からふわりと現れます。CSS のスクロール連動アニメーション (`animation-timeline: view()`) だけで動かし、スクロールそのものには手を加えません。対応していないブラウザでは最初から表示します |
| ページ間の移動 | ルーターの View Transitions を使います。トップで表示中のセクションの画像が、詳細ページ先頭の画像へつながります。動かすのは v2 のページ間だけで、v1 の中の移動と、v1 と v2 の行き来では動かしません |

- OS の「視差効果を減らす」(`prefers-reduced-motion: reduce`) が有効なときは、1 画面ずつのスクロール、パララックス、登場の動き、ページ間の動きを止めます。内容は最初から表示したままにします。
- 高さが 540px 未満の画面 (横向きのスマートフォンなど) と、メニューや全画面表示を開いている間は、1 画面ずつのスクロールをやめ、普通にスクロールできるようにします。
- メニューは全画面の `dialog` で開きます。開いている間は背後のページをスクロールさせません。`Esc` キーで閉じると、フォーカスはメニューのボタンへ戻ります。
- アニメーション用のライブラリや CSS フレームワークは使いません。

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

- 画面幅 480px 以下では、縦長に切り出した `hero2-mobile.webp` (960x1200) を使う。それより広い画面と `og:image` では `hero2.webp` (1920x1280) を使う。
- LCP を早めるため、`src/index.html` でヒーロー画像を preload する。v1 のトップ (`/v1`) も同じ画像を同じ切り替え幅で使う。画像や切り替え幅を変えるときは、v1 と v2 のトップページの指定、v1 と v2 の `hero-area.component.sass`、preload をそろえる。ずれると画像を二重に読み込む。
- モバイル用の画像は、構図が変わらないよう `hero2.webp` の中央から作る。

```bash
cwebp -q 90 -m 6 -sharp_yuv -metadata none -crop 448 0 1024 1280 -resize 960 1200 \
  src/assets/img/bg-img/hero2.webp -o src/assets/img/bg-img/hero2-mobile.webp
```

- `404.html` はトップ以外への直接アクセスで使われるので、preload を入れない。`/v1` への直接アクセスで使う `v1.html` と、`/` へ移る `/v2` への直接アクセスで使う `v2.html` には preload を残す。

### 画像の全画面表示

`/artworks`、`/journey`、`/engineering` (v1 は `/v1` の下の同じページ) で拡大できる画像は、`ImageViewerComponent` で全画面に表示する。前後の移動はページごとの画像の並び順で、端では反対側へ続く。縦横比を保って画面いっぱいに広げ、最大でその 4 倍まで拡大できる。

| 操作 | 方法 |
| --- | --- |
| 拡大・縮小 | ホイール、トラックパッド、2 本指のピンチ、`+` `-` のボタンとキー |
| 2.5 倍に拡大 / 元に戻す | ダブルタップ、ダブルクリック |
| 画面に合わせる | 「Fit」ボタン、`0` キー |
| 拡大中の移動 | ドラッグ、矢印キー |
| 前後の画像へ移動 | 左右のボタン、拡大していないときの `←` `→` キー |
| 閉じる | 閉じるボタン、`Esc` キー、画像の外側をタップ |

## アイコン

- Font Awesome、devicon、ElegantIcons から、使うアイコンだけを抜き出したフォントを配信する。
- アイコンを増減するときは、`scripts/icons.mjs` の一覧を編集してから次を実行し、`src/assets/icons` の生成物も commit する。登録漏れや更新忘れがあると、`npm run test:ci` が失敗する。

```bash
docker run --rm -v "$PWD":/app ptf-dev npm run icons
```

## JavaScript

- スクロール時のヘッダー背景と「トップへ戻る」ボタンは、Angular のコンポーネントで動かす。
- v2 のパララックスは `ParallaxDirective`、トップのセクション切り替えは `SectionPager` で動かす (`src/app/v2/motion/`)。
- `angular.json` の `scripts` は使わない。全ページで読み込まれるため。

## 採点と移行の記録

- 移行前 (commit `a842b7c`) の採点と脆弱性の集計は [docs/assessment-a842b7c.md](docs/assessment-a842b7c.md) にある。

## 公開の流れ

- master への push で、 GitHub Actions (`.github/workflows/ci.yml`) が lint・test・本番 build のあと GitHub Pages へ公開。
- Actions 画面の `Run workflow` (workflow_dispatch) からも公開できる。
- `npm run build` は、build 後に `index.html` から画像の preload を除いた `404.html` と、`index.html` と同じ `v1.html` と `v2.html` も作る (`scripts/create-404.mjs`)。 GitHub Pages は `/v1` に `v1.html` を、`/v2` に `v2.html` を、`/artworks` や `/v1/journey` などには `404.html` を返す。
- カスタムドメイン `portfolio.hitoren.net` は GitHub Pages の設定側で持つ。

## CI

- GitHub Actions (`.github/workflows/ci.yml`) で push と PR ごとに lint・test・本番 build を実行。公開は master への push と手動実行のときだけ。
