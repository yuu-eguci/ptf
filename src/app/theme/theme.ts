import { DOCUMENT, inject, Injectable } from '@angular/core';
import { CanActivateFn, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

// v1 (/v1 の下の以前のデザイン) と v2 (それ以外のメインのデザイン) は、CSS を別々のファイル (v1.css と v2.css) に分けています。
// 一方の CSS がもう一方の画面に効かないよう、いま表示している側の CSS だけを効かせます。
// 最初に読む CSS は src/index.html のスクリプトが URL から選びます。判定は themeOf と同じにします。
export type Theme = 'v1' | 'v2';

export function themeOf(url: string): Theme {
  return /^\/v1(?:[/?#]|$)/.test(url) ? 'v1' : 'v2';
}

@Injectable({ providedIn: 'root' })
export class ThemeStylesheets {
  private readonly document = inject(DOCUMENT);
  private readonly loading = new Map<Theme, Promise<void>>();

  constructor() {
    // 画面が切り替わるのは移動が終わったときなので、そこで CSS も切り替えます。
    inject(Router).events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(event => this.activate(themeOf(event.urlAfterRedirects)));
  }

  // CSS を画面に効かせないまま読み込みます。移動の前に読み終えておくと、切り替えた瞬間に崩れた画面が出ません。
  load(theme: Theme): Promise<void> {
    let loading = this.loading.get(theme);
    if (!loading) {
      loading = this.find(theme) ? Promise.resolve() : this.create(theme);
      this.loading.set(theme, loading);
    }
    return loading;
  }

  private activate(theme: Theme) {
    for (const link of Array.from(this.document.head.querySelectorAll<HTMLLinkElement>('link[data-theme]'))) {
      link.media = link.dataset['theme'] === theme ? 'all' : 'not all';
    }
  }

  private find(theme: Theme) {
    return this.document.head.querySelector<HTMLLinkElement>(`link[data-theme="${theme}"]`);
  }

  private create(theme: Theme) {
    const link = this.document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `/${theme}.css`;
    link.media = 'not all';
    link.dataset['theme'] = theme;
    // 読み込みに失敗しても移動は止めず、そのまま進めます。
    const loaded = new Promise<void>(resolve => {
      link.addEventListener('load', () => resolve(), { once: true });
      link.addEventListener('error', () => resolve(), { once: true });
    });
    this.document.head.appendChild(link);
    return loaded;
  }
}

// ルートの data.theme の CSS を読み終えてから、そのルートへ移動します。
export const themeGuard: CanActivateFn = route => inject(ThemeStylesheets).load(route.data['theme']).then(() => true);
