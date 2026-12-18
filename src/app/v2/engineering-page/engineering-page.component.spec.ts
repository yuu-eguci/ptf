import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ImageViewerComponent } from '../../image-viewer/image-viewer.component';
import { expectLinksOpenViewer } from '../../image-viewer/testing';

import { V2EngineeringPageComponent } from './engineering-page.component';

describe('V2EngineeringPageComponent', () => {
  let fixture: ComponentFixture<V2EngineeringPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [V2EngineeringPageComponent, ImageViewerComponent],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(V2EngineeringPageComponent);
    fixture.detectChanges();
  });

  it('本文の画像はすべて alt 属性を持ちます', () => {
    const imgs: HTMLImageElement[] = Array.from(fixture.nativeElement.querySelectorAll('img'));
    expect(imgs.length).toBeGreaterThan(0);
    imgs.forEach(img => expect(img.hasAttribute('alt')).toBe(true));
  });

  it('開発フロー図の拡大リンクは読み上げ用のラベルを持ちます', () => {
    const links: HTMLAnchorElement[] = Array.from(fixture.nativeElement.querySelectorAll('a.portfolio-img'));
    expect(links.length).toBe(3);
    links.forEach(a => expect(a.getAttribute('aria-label')).toBeTruthy());
  });

  it('ページ内の画像はすべて WebP を参照します', () => {
    const root: HTMLElement = fixture.nativeElement;
    const urls = [
      ...Array.from(root.querySelectorAll('img'), el => el.getAttribute('src')),
      ...Array.from(root.querySelectorAll('a.portfolio-img'), el => el.getAttribute('href')),
      ...Array.from(root.querySelectorAll('app-project'), el => el.getAttribute('thumbnailUrl')),
      ...Array.from(root.querySelectorAll('app-v2-breadcrumb'), el => el.getAttribute('backgroundImagePath')),
    ];
    expect(urls.length).toBe(30);
    urls.forEach(url => expect(url).toMatch(/^\/assets\/img\/.+\.webp$/));
  });

  it('拡大できる画像を、ページの並び順のまま全画面表示で開きます', () => {
    expectLinksOpenViewer(fixture, ['Conventional development flow', 'New development flow', 'The areas I am in charge of']);
  });
});
