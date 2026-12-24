import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GalleryItemComponent } from '../../gallery-item/gallery-item.component';
import { ImageViewerComponent, ViewerImage } from '../../image-viewer/image-viewer.component';
import { expectLinksOpenViewer } from '../../image-viewer/testing';
import { V2AuthorAreaComponent } from '../author-area/author-area.component';
import { FakeIntersectionObserver, stubMedia } from '../motion/testing';
import { V2GalleryComponent } from './gallery.component';

@Component({
  template: `
    <app-v2-gallery [images]="images">
      <section class="section" id="about">About</section>
    </app-v2-gallery>`,
  standalone: false,
})
class HostComponent {
  images: ViewerImage[] = [
    { src: '/a.webp', alt: 'Artwork 1' },
    { src: '/b.webp', alt: 'Artwork 2' },
    { src: '/c.webp', alt: 'Artwork 3' },
  ];
}

describe('V2GalleryComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let root: HTMLElement;

  // 画面の中央に来たセクションを知らせる observer です。
  const centerObserver = () => FakeIntersectionObserver.instances.find(o => o.options.rootMargin === '-50% 0px -50% 0px');
  const slides = (): HTMLElement[] => Array.from(root.querySelectorAll('section.gallery-slide'));
  const progress = (): HTMLElement => root.querySelector('.gallery-progress');
  const wheel = () => {
    const event = new WheelEvent('wheel', { deltaY: 100, cancelable: true });
    window.dispatchEvent(event);
    return event.defaultPrevented;
  };

  beforeEach(async () => {
    FakeIntersectionObserver.instances = [];
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    vi.stubGlobal('scrollTo', vi.fn());
    stubMedia({});
    await TestBed.configureTestingModule({
      declarations: [HostComponent, V2GalleryComponent, GalleryItemComponent, ImageViewerComponent, V2AuthorAreaComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    root = fixture.nativeElement;
  });

  afterEach(() => {
    fixture.destroy();
    vi.unstubAllGlobals();
  });

  it('ページの紹介のあとに、画像を 1 枚ずつ全画面のセクションで順に並べ、最後に作者のカードを置きます', () => {
    const sections = Array.from(root.querySelectorAll('.sections > *'));
    expect(sections.map(s => s.id || s.className)).toEqual([
      'about',
      'section gallery-slide', 'section gallery-slide', 'section gallery-slide',
      'section section--author',
    ]);
    expect(sections.at(-1).querySelector('app-v2-author-area')).not.toBeNull();
  });

  it('各セクションに画像と「何枚目か / 全部で何枚か」を出し、画像は近づいたときに読み込みます', () => {
    expect(slides().map(s => s.querySelector('img').getAttribute('src'))).toEqual(['/a.webp', '/b.webp', '/c.webp']);
    expect(slides().map(s => s.querySelector('img').getAttribute('alt'))).toEqual(['Artwork 1', 'Artwork 2', 'Artwork 3']);
    expect(slides().map(s => s.querySelector('.gallery-slide__count').textContent.replace(/\s+/g, ' ').trim()))
      .toEqual(['01 / 03', '02 / 03', '03 / 03']);
    slides().forEach(s => expect(s.querySelector('img').getAttribute('loading')).toBe('lazy'));
  });

  it('画像を押すと、その画像から全画面表示で開きます', () => {
    expectLinksOpenViewer(fixture, ['Artwork 1', 'Artwork 2', 'Artwork 3']);
  });

  it('画像のセクションにいる間だけ、画面の端に何枚目かを出します', () => {
    expect(progress().classList).not.toContain('is-visible');

    centerObserver().emit(slides()[1], true);
    fixture.detectChanges();
    expect(progress().classList).toContain('is-visible');
    expect(progress().textContent.replace(/\s+/g, ' ').trim()).toBe('02 / 03');

    centerObserver().emit(root.querySelector('#about'), true);
    fixture.detectChanges();
    expect(progress().classList).not.toContain('is-visible');
  });

  it('1 画面ずつの移動は、全画面表示を開いている間は止め、ページを離れたら片付けます', () => {
    expect(wheel()).toBe(true);
    expect(document.documentElement.classList).toContain('has-sections');

    const dialog: HTMLDialogElement = root.querySelector('dialog');
    dialog.setAttribute('open', '');
    expect(wheel()).toBe(false);
    dialog.removeAttribute('open');

    fixture.destroy();
    expect(wheel()).toBe(false);
    expect(document.documentElement.classList).not.toContain('has-sections');
    FakeIntersectionObserver.instances.forEach(o => expect(o.disconnected).toBe(true));
  });
});
