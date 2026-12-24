import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ImageViewerComponent } from '../../image-viewer/image-viewer.component';
import { expectLinksOpenViewer } from '../../image-viewer/testing';
import { GalleryItemComponent } from '../../gallery-item/gallery-item.component';

import { V2JourneyPageComponent } from './journey-page.component';

describe('V2JourneyPageComponent', () => {
  let fixture: ComponentFixture<V2JourneyPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [V2JourneyPageComponent, GalleryItemComponent, ImageViewerComponent],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(V2JourneyPageComponent);
    fixture.detectChanges();
  });

  it('全 20 枚の画像を、元の順と alt のまま一覧 (ギャラリー) に並べます', () => {
    const imgs: HTMLImageElement[] = Array.from(fixture.nativeElement.querySelectorAll('.gallery-grid .gallery-grid-item img'));
    expect(imgs.map(img => img.getAttribute('src'))).toEqual(Array.from({ length: 20 }, (_, i) => `/assets/img/journey-img/${i}.webp`));
    expect(imgs.map(img => img.getAttribute('alt'))).toEqual(Array.from({ length: 20 }, (_, i) => `Journey photo ${i + 1}`));
    expect(imgs.every(img => img.getAttribute('loading') === 'lazy')).toBe(true);
  });

  it('写真はどれも 4:3 なので、寸法 (600x450) を指定し、一覧のマスも 4:3 のままにします', () => {
    const imgs: HTMLImageElement[] = Array.from(fixture.nativeElement.querySelectorAll('.gallery-grid img'));
    expect(imgs.every(img => img.getAttribute('width') === '600' && img.getAttribute('height') === '450')).toBe(true);
    expect(fixture.nativeElement.querySelector('.gallery-grid').classList).not.toContain('gallery-grid--square');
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

  it('見出しの背景画像は WebP を参照します', () => {
    const header: HTMLElement = fixture.nativeElement.querySelector('app-v2-breadcrumb');
    expect(header.getAttribute('backgroundImagePath')).toMatch(/^\/assets\/img\/.+\.webp$/);
  });

  it('拡大できる画像を、ページの並び順のまま全画面表示で開きます', () => {
    expectLinksOpenViewer(fixture, Array.from({ length: 20 }, (_, i) => `Journey photo ${i + 1}`));
  });
});
