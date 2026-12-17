import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { GalleryItemComponent } from '../gallery-item/gallery-item.component';

import { ArtworksPageComponent } from './artworks-page.component';

describe('ArtworksPageComponent', () => {
  let fixture: ComponentFixture<ArtworksPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ArtworksPageComponent, GalleryItemComponent],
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

  it('見出しの背景画像は WebP を参照します', () => {
    const header: HTMLElement = fixture.nativeElement.querySelector('app-breadcrumb');
    expect(header.getAttribute('backgroundImagePath')).toMatch(/^\/assets\/img\/.+\.webp$/);
  });
});
