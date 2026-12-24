import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { GalleryItemComponent } from '../../gallery-item/gallery-item.component';
import { ImageViewerComponent } from '../../image-viewer/image-viewer.component';
import { expectLinksOpenViewer } from '../../image-viewer/testing';

import { V2ArtworksPageComponent } from './artworks-page.component';

describe('V2ArtworksPageComponent', () => {
  let fixture: ComponentFixture<V2ArtworksPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [V2ArtworksPageComponent, GalleryItemComponent, ImageViewerComponent],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(V2ArtworksPageComponent);
    fixture.detectChanges();
  });

  it('全 56 枚の画像を、元の順と alt のまま一覧 (ギャラリー) に並べます', () => {
    const imgs: HTMLImageElement[] = Array.from(fixture.nativeElement.querySelectorAll('.gallery-grid .gallery-grid-item img'));
    expect(imgs.map(img => img.getAttribute('src'))).toEqual(Array.from({ length: 56 }, (_, i) => `/assets/img/art-img/${i}.webp`));
    expect(imgs.map(img => img.getAttribute('alt'))).toEqual(Array.from({ length: 56 }, (_, i) => `Artwork ${i + 1}`));
    expect(imgs.every(img => img.getAttribute('loading') === 'lazy')).toBe(true);
  });

  it('一覧は普通にスクロールし、ホイールを 1 画面ずつの移動に使いません', () => {
    const wheel = new WheelEvent('wheel', { deltaY: 100, cancelable: true });
    window.dispatchEvent(wheel);
    expect(wheel.defaultPrevented).toBe(false);
    expect(document.documentElement.classList.contains('has-sections')).toBe(false);
  });

  it('ページの下に作者のカードを置きます', () => {
    expect(fixture.nativeElement.querySelector('app-v2-author-area')).not.toBeNull();
  });

  it('すべての画像を、ページの並び順のまま全画面表示で開きます', () => {
    expectLinksOpenViewer(fixture, Array.from({ length: 56 }, (_, i) => `Artwork ${i + 1}`));
  });

  it('新しいタブで開く操作では、全画面表示を開きません', () => {
    const dialog: HTMLDialogElement = fixture.nativeElement.querySelector('dialog');
    dialog.showModal = vi.fn();
    const link: HTMLAnchorElement = fixture.nativeElement.querySelector('a.portfolio-img');
    // jsdom はページを移動できないので、確認のあとで既定の動作を止めます。
    let prevented: boolean;
    document.addEventListener('click', event => {
      prevented = event.defaultPrevented;
      event.preventDefault();
    }, { once: true });

    document.body.append(fixture.nativeElement);
    link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true }));

    expect(prevented).toBe(false);
    expect(dialog.showModal).not.toHaveBeenCalled();
  });

  it('見出しの背景画像は WebP を参照します', () => {
    const header: HTMLElement = fixture.nativeElement.querySelector('app-v2-breadcrumb');
    expect(header.getAttribute('backgroundImagePath')).toMatch(/^\/assets\/img\/.+\.webp$/);
  });
});
