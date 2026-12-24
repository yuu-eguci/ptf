import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, inject, signal } from '@angular/core';

import { SectionDeck } from '../motion/section-deck';

@Component({
  selector: 'app-v2-index-page',
  templateUrl: './index-page.component.html',
  standalone: false
})
export class V2IndexPageComponent implements AfterViewInit, OnDestroy {
  // 目印のラベルは、各セクションの見出しと同じ文言にします。
  readonly sections = [
    { id: 'intro', label: 'I\'m Flexible' },
    { id: 'artworks', label: 'Artworks' },
    { id: 'journey', label: 'Homeless journey' },
    { id: 'engineering', label: 'Engineering' },
    { id: 'author', label: 'Written by' },
  ];

  readonly active = signal('intro');

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly deck = new SectionDeck(inject(NgZone), section => this.active.set(section.id));

  ngAfterViewInit() {
    this.deck.attach(Array.from(this.host.querySelectorAll<HTMLElement>('section.section')));
    // 監視を始めたあとで、登場の動きのために内容を隠せるようにします。
    this.host.querySelector('.sections').classList.add('is-ready');
  }

  ngOnDestroy() {
    this.deck.detach();
  }

  // 目印のリンクで、そのセクションへ移動します。新しいタブで開く操作は、リンクとしての動作に任せます。
  goTo(event: MouseEvent, id: string) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    const section = this.host.querySelector<HTMLElement>(`#${id}`);
    this.deck.moveTo(section);
    section.focus({ preventScroll: true });
  }
}
