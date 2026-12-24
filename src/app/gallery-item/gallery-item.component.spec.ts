import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GalleryItemComponent } from './gallery-item.component';

describe('GalleryItemComponent', () => {
  let fixture: ComponentFixture<GalleryItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GalleryItemComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GalleryItemComponent);
    Object.assign(fixture.componentInstance, { imgUrl: '/assets/img/art-img/3.webp', imgAlt: 'Artwork 4', imgWidth: 314, imgHeight: 447 });
    fixture.detectChanges();
  });

  it('画像は alt 付きで遅延読み込みします', () => {
    const img: HTMLImageElement = fixture.nativeElement.querySelector('img');
    expect(img.getAttribute('alt')).toBe('Artwork 4');
    expect(img.getAttribute('loading')).toBe('lazy');
  });

  it('読み込み前でも縦横比が決まるよう、画像ごとの寸法を指定します', () => {
    const img: HTMLImageElement = fixture.nativeElement.querySelector('img');
    expect(img.getAttribute('width')).toBe('314');
    expect(img.getAttribute('height')).toBe('447');
  });

  it('画像タイル全体が拡大表示リンクになり、読み上げ用のラベルを持ちます', () => {
    const link: HTMLAnchorElement = fixture.nativeElement.querySelector('a.portfolio-img');
    expect(link.getAttribute('href')).toBe('/assets/img/art-img/3.webp');
    expect(link.querySelector('img')).not.toBeNull();
    expect(link.getAttribute('aria-label')).toBe('Open Artwork 4');
  });
});
