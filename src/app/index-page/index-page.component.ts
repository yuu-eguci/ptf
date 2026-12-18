import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, inject, signal } from '@angular/core';

import { SectionPager } from '../motion/section-pager';

// html に付ける印です。トップだけに効かせる CSS は、この印があるときだけ効きます。
const HTML_CLASS = 'has-sections';

@Component({
  selector: 'app-index-page',
  templateUrl: './index-page.component.html',
  styleUrls: ['./index-page.component.sass'],
  standalone: false
})
export class IndexPageComponent implements AfterViewInit, OnDestroy {

  // 目印のラベルは、各セクションの見出しと同じ文言にします。
  readonly sections = [
    { id: 'intro', label: 'I\'m Flexible' },
    { id: 'engineering', label: 'Engineering' },
    { id: 'artworks', label: 'Artworks' },
    { id: 'journey', label: 'Homeless journey' },
    { id: 'author', label: 'Written by' },
  ];

  readonly active = signal('intro');

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly zone = inject(NgZone);
  private observers: IntersectionObserver[] = [];
  private pager: SectionPager;

  ngAfterViewInit() {
    document.documentElement.classList.add(HTML_CLASS);
    const sections = Array.from(this.host.querySelectorAll<HTMLElement>('section.section'));
    this.zone.runOutsideAngular(() => {
      // 画面の高さの中央の線にかかったセクションを、現在地にします。画面より高いセクションでも決まります。
      const center = new IntersectionObserver(entries => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) {
            this.activate(target as HTMLElement, sections);
          }
        }
      }, { rootMargin: '-50% 0px -50% 0px' });
      // 画面から完全に出たセクションは、次に来たときに登場の動きをやり直します。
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
      // ホイール・タッチ・キーボードの 1 回の操作で、1 画面ずつ移動させます。
      this.pager = new SectionPager(() => sections);
      this.pager.attach();
    });
    // 監視を始めたあとで、登場の動きのために内容を隠せるようにします。
    this.host.querySelector('.sections').classList.add('is-ready');
  }

  ngOnDestroy() {
    document.documentElement.classList.remove(HTML_CLASS);
    this.observers.forEach(observer => observer.disconnect());
    this.pager?.detach();
  }

  // 目印のリンクで、そのセクションへ移動します。新しいタブで開く操作は、リンクとしての動作に任せます。
  goTo(event: MouseEvent, id: string) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    const section = this.host.querySelector<HTMLElement>(`#${id}`);
    this.pager.moveTo(section);
    section.focus({ preventScroll: true });
  }

  private activate(section: HTMLElement, sections: HTMLElement[]) {
    sections.forEach(other => other.classList.toggle('is-active', other === section));
    section.classList.add('is-seen');
    this.active.set(section.id);
  }
}
