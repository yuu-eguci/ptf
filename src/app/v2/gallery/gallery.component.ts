import { AfterViewInit, Component, ElementRef, inject, Input, NgZone, OnDestroy, signal } from '@angular/core';

import { ViewerImage } from '../../image-viewer/image-viewer.component';
import { SectionDeck } from '../motion/section-deck';

/**
 * 絵や写真を 1 枚ずつ全画面のセクションで見せるギャラリーです (/v2/artworks と /v2/journey)。
 * 中に書いた要素 (ページの先頭と紹介文) のあとに画像のセクションを並べ、最後に作者のカードを置きます。
 * セクションの移動はトップと同じ SectionDeck で動かし、画像を押すと全画面表示で開きます。
 */
@Component({
  selector: 'app-v2-gallery',
  templateUrl: './gallery.component.html',
  standalone: false
})
export class V2GalleryComponent implements AfterViewInit, OnDestroy {
  @Input() images: ViewerImage[] = [];

  // 表示中の画像が何枚目か (1 から) です。画像以外のセクションにいるときは 0 です。
  readonly current = signal(0);

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly deck = new SectionDeck(inject(NgZone), section => {
    this.current.set(section.classList.contains('gallery-slide') ? this.slides().indexOf(section) + 1 : 0);
  });

  // 2 桁にそろえた番号です。
  pad(n: number) {
    return String(n).padStart(2, '0');
  }

  ngAfterViewInit() {
    const list = this.host.querySelector('.sections');
    // ページの先頭 (app-v2-breadcrumb) は、中の全画面の要素をセクションとして扱います。
    const sections = Array.from(list.children, child => (child.querySelector(':scope > .page-top') ?? child) as HTMLElement);
    this.deck.attach(sections);
    list.classList.add('is-ready');
  }

  ngOnDestroy() {
    this.deck.detach();
  }

  private slides() {
    return Array.from(this.host.querySelectorAll<HTMLElement>('section.gallery-slide'));
  }
}
