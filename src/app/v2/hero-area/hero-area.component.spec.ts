import { ComponentFixture, TestBed } from '@angular/core/testing';

import { V2HeroAreaComponent } from './hero-area.component';

describe('V2HeroAreaComponent', () => {
  let fixture: ComponentFixture<V2HeroAreaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [V2HeroAreaComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(V2HeroAreaComponent);
    fixture.componentInstance.backgroundImagePath = '/desktop.webp';
    fixture.componentInstance.mobileBackgroundImagePath = '/mobile.webp';
    fixture.detectChanges();
  });

  it('トップの見出しを h1 で出します', () => {
    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('Flexible');
  });

  it('カーソルに合わせて動かす層を持ちます', () => {
    expect(fixture.nativeElement.querySelectorAll('[data-depth]').length).toBeGreaterThan(1);
  });

  it('広い画面用とモバイル用の背景画像を CSS に渡します', () => {
    const slide: HTMLElement = fixture.nativeElement.querySelector('.hero-area__image');
    expect(slide.style.getPropertyValue('--hero-image')).toBe('url(/desktop.webp)');
    expect(slide.style.getPropertyValue('--hero-image-mobile')).toBe('url(/mobile.webp)');
    expect(slide.style.backgroundImage).toBe('');
  });

  it('連絡先として GitHub と Facebook へのリンクを出し、メールのリンクは出しません', () => {
    const links: HTMLAnchorElement[] = Array.from(fixture.nativeElement.querySelectorAll('a'));
    expect(links.map(a => [a.textContent.trim(), a.getAttribute('href')])).toEqual([
      ['GitHub', 'https://github.com/yuu-eguci'],
      ['Facebook', 'https://www.facebook.com/yuu.eguci'],
    ]);
    links.forEach(a => {
      expect(a.target).toBe('_blank');
      expect(a.rel).toContain('noopener');
    });
  });
});
