import { NgZone } from '@angular/core';

import { SectionPager } from './section-pager';

// html に付ける印です。全画面のセクションを並べたページだけに効かせる CSS は、この印があるときだけ効きます。
export const HTML_CLASS = 'has-sections';

/**
 * 全画面のセクションを並べたページ (トップとギャラリー) の共通の動きです。
 * - 画面の高さの中央の線にかかったセクションを現在地 (is-active) にし、登場の動き (is-seen) を始めます。
 * - 画面から完全に出たセクションは、次に来たときに登場の動きをやり直します。
 * - ホイール・タッチ・キーボードの 1 回の操作で、1 画面ずつ移動させます (SectionPager)。
 */
export class SectionDeck {

  private observers: IntersectionObserver[] = [];
  private pager: SectionPager | undefined;

  constructor(
    private readonly zone: NgZone,
    private readonly onActive: (section: HTMLElement) => void,
  ) {}

  attach(sections: HTMLElement[]) {
    document.documentElement.classList.add(HTML_CLASS);
    this.zone.runOutsideAngular(() => {
      const center = new IntersectionObserver(entries => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) {
            this.activate(target as HTMLElement, sections);
          }
        }
      }, { rootMargin: '-50% 0px -50% 0px' });
      const presence = new IntersectionObserver(entries => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) {
            target.classList.remove('is-seen');
          }
        }
      });
      sections.forEach(section => {
        center.observe(section);
        presence.observe(section);
      });
      this.observers = [center, presence];
      this.pager = new SectionPager(() => sections);
      this.pager.attach();
    });
  }

  detach() {
    document.documentElement.classList.remove(HTML_CLASS);
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
    this.pager?.detach();
    this.pager = undefined;
  }

  moveTo(section: HTMLElement) {
    this.pager?.moveTo(section);
  }

  private activate(section: HTMLElement, sections: HTMLElement[]) {
    sections.forEach(other => other.classList.toggle('is-active', other === section));
    section.classList.add('is-seen');
    // 現在地は画面の表示 (signal) に使うので、Angular の中で知らせます。
    this.zone.run(() => this.onActive(section));
  }
}
