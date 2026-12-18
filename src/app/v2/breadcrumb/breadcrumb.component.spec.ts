import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { provideRouter, RouterModule } from '@angular/router';

import { V2BreadcrumbComponent } from './breadcrumb.component';

describe('V2BreadcrumbComponent', () => {
  let fixture: ComponentFixture<V2BreadcrumbComponent>;
  let root: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterModule],
      providers: [provideRouter([])],
      declarations: [V2BreadcrumbComponent],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(V2BreadcrumbComponent);
    fixture.componentInstance.currentPageTitle = 'Artworks';
    fixture.componentInstance.backgroundImagePath = '/assets/img/bg-img/page-header-2.webp';
    fixture.detectChanges();
    root = fixture.nativeElement;
  });

  it('ページ見出しを h1 で出します', () => {
    expect(root.querySelector('h1').textContent).toContain('Artworks');
  });

  it('Index へ戻るリンクは href を持ち、現在地を aria-current で示します', () => {
    const link: HTMLAnchorElement = root.querySelector('.breadcrumb a');
    expect(link.getAttribute('href')).toBe('/v2');
    expect(root.querySelector('.breadcrumb [aria-current="page"]').textContent).toContain('Artworks');
  });

  it('先頭の画像は装飾として出し、最初の画面なので遅延読み込みしません', () => {
    const img: HTMLImageElement = root.querySelector('img');
    expect(img.getAttribute('src')).toBe('/assets/img/bg-img/page-header-2.webp');
    expect(img.getAttribute('alt')).toBe('');
    expect(img.getAttribute('loading')).toBeNull();
  });

  it('カーソルに合わせて動かす層を持ちます', () => {
    expect(root.querySelector('[appParallax]')).not.toBeNull();
    expect(root.querySelectorAll('[data-depth]').length).toBeGreaterThan(1);
  });
});
