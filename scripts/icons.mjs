// 使うアイコンだけを抜き出したフォントと CSS を src/assets/icons に作ります。
// アイコンを増減するときは FONTS を編集して `npm run icons` を実行します。
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';

const FONT_AWESOME = 'node_modules/@fortawesome/fontawesome-free/webfonts';

export const FONTS = [
  {
    name: 'fa-solid',
    family: 'Font Awesome 5 Free',
    weight: 900,
    source: `${FONT_AWESOME}/fa-solid-900.ttf`,
    selector: '.fas',
    icons: {
      'fa-chevron-right': 0xf054,
      'fa-code': 0xf121,
      'fa-envelope': 0xf0e0,
      'fa-home': 0xf015,
      'fa-motorcycle': 0xf21c,
      'fa-palette': 0xf53f,
      'fa-pen-nib': 0xf5ad,
      'fa-qrcode': 0xf029,
      'fa-server': 0xf233,
    },
  },
  {
    name: 'fa-brands',
    family: 'Font Awesome 5 Brands',
    weight: 400,
    source: `${FONT_AWESOME}/fa-brands-400.ttf`,
    selector: '.fab',
    icons: {
      'fa-facebook-square': 0xf082,
      'fa-github': 0xf09b,
    },
  },
  {
    name: 'devicon',
    family: 'devicon',
    weight: 400,
    source: 'node_modules/devicon/fonts/devicon.ttf',
    selector: '[class^="devicon-"]',
    icons: {
      'devicon-angularjs-plain': 0xed54,
      'devicon-bootstrap-plain': 0xe950,
      'devicon-csharp-plain': 0xe9a0,
      'devicon-css3-plain': 0xe9a1,
      'devicon-devicon-plain': 0xe9b7,
      'devicon-django-plain': 0xe9bd,
      'devicon-dot-net-plain-wordmark': 0xe9cb,
      'devicon-git-plain': 0xea2d,
      'devicon-github-plain': 0xea29,
      'devicon-gitlab-plain': 0xea2b,
      'devicon-heroku-original': 0xea5d,
      'devicon-html5-plain': 0xea67,
      'devicon-javascript-plain': 0xea81,
      'devicon-linux-plain': 0xeac9,
      'devicon-mysql-plain': 0xeafd,
      'devicon-php-plain': 0xeb68,
      'devicon-python-plain': 0xeb9c,
      'devicon-typescript-plain': 0xec63,
      'devicon-visualstudio-plain': 0xec87,
    },
  },
  {
    name: 'elegant-icons',
    family: 'ElegantIcons',
    weight: 400,
    source: 'node_modules/elegant-icons/fonts/ElegantIcons.ttf',
    selector: '[class^="arrow_"]',
    icons: {
      'arrow_carrot-up': 0x32,
    },
  },
];

const HEADER = `/*!
 * scripts/icons.mjs で生成しています。直接編集しないでください。
 * Font Awesome Free 5 (https://fontawesome.com/license/free) - Icons: CC BY 4.0, Fonts: SIL OFL 1.1
 * devicon (https://github.com/devicons/devicon) - MIT License
 * Elegant Icons (https://www.elegantthemes.com/blog/resources/elegant-icon-font) - MIT License
 */
`;

const toCss = ({ name, family, weight, selector, icons }) => `
@font-face {
  font-family: "${family}";
  font-weight: ${weight};
  font-style: normal;
  font-display: block;
  src: url("./${name}.woff2") format("woff2");
}
${selector} {
  display: inline-block;
  font-family: "${family}";
  font-weight: ${weight};
  font-style: normal;
  line-height: 1;
  text-transform: none;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
${Object.entries(icons).map(([icon, code]) => `.${icon}::before { content: "\\${code.toString(16)}"; }`).join('\n')}
`;

// 生成するファイル名と内容の Map を返します。
export async function buildIcons() {
  const files = new Map([['icons.css', HEADER + FONTS.map(toCss).join('')]]);
  for (const { name, source, icons } of FONTS) {
    const original = await readFile(new URL(`../${source}`, import.meta.url));
    const text = String.fromCodePoint(...Object.values(icons));
    files.set(`${name}.woff2`, await subsetFont(original, text, { targetFormat: 'woff2' }));
  }
  return files;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = new URL('../src/assets/icons/', import.meta.url);
  const files = await buildIcons();
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
  for (const [name, content] of files) {
    await writeFile(new URL(name, dir), content);
  }
}
