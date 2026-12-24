import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { V2GalleryComponent } from '../gallery/gallery.component';
import { FakeIntersectionObserver, stubMedia } from '../motion/testing';
import { GalleryItemComponent } from '../../gallery-item/gallery-item.component';
import { ImageViewerComponent } from '../../image-viewer/image-viewer.component';
import { expectLinksOpenViewer } from '../../image-viewer/testing';

import { V2ArtworksPageComponent } from './artworks-page.component';

describe('V2ArtworksPageComponent', () => {
  let fixture: ComponentFixture<V2ArtworksPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [V2ArtworksPageComponent, GalleryItemComponent, ImageViewerComponent, V2GalleryComponent],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    stubMedia({});
    fixture = TestBed.createComponent(V2ArtworksPageComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    vi.unstubAllGlobals();
  });

  it('ページの紹介のあとに、全 56 枚の絵を順に 1 枚ずつのセクションで並べます', () => {
    const imgs: HTMLImageElement[] = Array.from(fixture.nativeElement.querySelectorAll('.gallery-slide img'));
    expect(imgs.map(img => img.getAttribute('src'))).toEqual(Array.from({ length: 56 }, (_, i) => `/assets/img/art-img/${i}.webp`));
    expect(imgs.map(img => img.getAttribute('alt'))).toEqual(Array.from({ length: 56 }, (_, i) => `Artwork ${i + 1}`));
    const intro: HTMLElement = fixture.nativeElement.querySelector('app-v2-gallery .sections > section.gallery-intro');
    expect(intro.querySelector('h2').textContent).toBe('Things');
    expect(intro.textContent).toContain('I draw with a ballpoint pen.');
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
