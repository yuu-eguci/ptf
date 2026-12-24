import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { V2GalleryComponent } from '../gallery/gallery.component';
import { FakeIntersectionObserver, stubMedia } from '../motion/testing';
import { ImageViewerComponent } from '../../image-viewer/image-viewer.component';
import { expectLinksOpenViewer } from '../../image-viewer/testing';
import { GalleryItemComponent } from '../../gallery-item/gallery-item.component';

import { V2JourneyPageComponent } from './journey-page.component';

describe('V2JourneyPageComponent', () => {
  let fixture: ComponentFixture<V2JourneyPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [V2JourneyPageComponent, GalleryItemComponent, ImageViewerComponent, V2GalleryComponent],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    stubMedia({});
    fixture = TestBed.createComponent(V2JourneyPageComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    vi.unstubAllGlobals();
  });

  it('ページの紹介のあとに、全 20 枚の写真を順に 1 枚ずつのセクションで並べます', () => {
    const imgs: HTMLImageElement[] = Array.from(fixture.nativeElement.querySelectorAll('.gallery-slide img'));
    expect(imgs.map(img => img.getAttribute('src'))).toEqual(Array.from({ length: 20 }, (_, i) => `/assets/img/journey-img/${i}.webp`));
    expect(imgs.map(img => img.getAttribute('alt'))).toEqual(Array.from({ length: 20 }, (_, i) => `Journey photo ${i + 1}`));
    const intro: HTMLElement = fixture.nativeElement.querySelector('app-v2-gallery .sections > section.gallery-intro');
    expect(intro.querySelector('h2').textContent).toBe('A 1-year journey at 18, a 1-month journey at 28');
    expect(intro.textContent).toContain('A life of sleeping outdoors.');
  });

  it('見出しの背景画像は WebP を参照します', () => {
    const header: HTMLElement = fixture.nativeElement.querySelector('app-v2-breadcrumb');
    expect(header.getAttribute('backgroundImagePath')).toMatch(/^\/assets\/img\/.+\.webp$/);
  });

  it('拡大できる画像を、ページの並び順のまま全画面表示で開きます', () => {
    expectLinksOpenViewer(fixture, Array.from({ length: 20 }, (_, i) => `Journey photo ${i + 1}`));
  });
});
