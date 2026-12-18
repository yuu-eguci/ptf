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

  it('全 20 枚の画像をギャラリーに並べます', () => {
    const imgs: HTMLImageElement[] = Array.from(fixture.nativeElement.querySelectorAll('.gallery-grid img'));
    expect(imgs.length).toBe(20);
    expect(imgs[0].getAttribute('src')).toBe('/assets/img/journey-img/0.webp');
    expect(imgs[0].getAttribute('alt')).toBe('Journey photo 1');
  });

  it('見出しの背景画像は WebP を参照します', () => {
    const header: HTMLElement = fixture.nativeElement.querySelector('app-v2-breadcrumb');
    expect(header.getAttribute('backgroundImagePath')).toMatch(/^\/assets\/img\/.+\.webp$/);
  });

  it('拡大できる画像を、ページの並び順のまま全画面表示で開きます', () => {
    expectLinksOpenViewer(fixture, Array.from({ length: 20 }, (_, i) => `Journey photo ${i + 1}`));
  });
});
