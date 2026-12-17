import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { GalleryItemComponent } from '../gallery-item/gallery-item.component';
import { ImageViewerComponent } from '../image-viewer/image-viewer.component';

import { ArtworksPageComponent } from './artworks-page.component';

describe('ArtworksPageComponent', () => {
  let fixture: ComponentFixture<ArtworksPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ArtworksPageComponent, GalleryItemComponent, ImageViewerComponent],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ArtworksPageComponent);
    fixture.detectChanges();
  });

  it('全 56 枚の画像をギャラリーに並べます', () => {
    const imgs: HTMLImageElement[] = Array.from(fixture.nativeElement.querySelectorAll('.gallery-grid img'));
    expect(imgs.length).toBe(56);
    expect(imgs[0].getAttribute('src')).toBe('/assets/img/art-img/0.webp');
    expect(imgs[0].getAttribute('alt')).toBe('Artwork 1');
  });

  it('画像を選ぶと、リンク先へ移動せずに全画面で開きます', () => {
    const dialog: HTMLDialogElement = fixture.nativeElement.querySelector('dialog');
    dialog.showModal = vi.fn();
    const links: HTMLAnchorElement[] = Array.from(fixture.nativeElement.querySelectorAll('a.portfolio-img'));
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });

    links[2].querySelector('img').dispatchEvent(click);
    fixture.detectChanges();

    expect(click.defaultPrevented).toBe(true);
    expect(dialog.showModal).toHaveBeenCalledOnce();
    expect(dialog.querySelector('img').getAttribute('src')).toBe('/assets/img/art-img/2.webp');
    expect(dialog.querySelector('img').alt).toBe('Artwork 3');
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
    const header: HTMLElement = fixture.nativeElement.querySelector('app-breadcrumb');
    expect(header.getAttribute('backgroundImagePath')).toMatch(/^\/assets\/img\/.+\.webp$/);
  });
});
