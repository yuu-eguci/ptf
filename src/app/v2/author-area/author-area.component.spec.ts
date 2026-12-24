import { ComponentFixture, TestBed } from '@angular/core/testing';

import { V2AuthorAreaComponent } from './author-area.component';

describe('V2AuthorAreaComponent', () => {
  let fixture: ComponentFixture<V2AuthorAreaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [V2AuthorAreaComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(V2AuthorAreaComponent);
    fixture.detectChanges();
  });

  it('Facebook、GitHub、ブログへのリンクを、読み上げ用のラベル付きで出します。メールと Qiita は出しません', () => {
    const links: HTMLAnchorElement[] = Array.from(fixture.nativeElement.querySelectorAll('a'));
    expect(links.map(a => [a.getAttribute('aria-label'), a.getAttribute('href')])).toEqual([
      ['Facebook', 'https://www.facebook.com/yuu.eguci'],
      ['GitHub', 'https://github.com/yuu-eguci'],
      ['Blog', 'https://www.mrrhp.com/'],
    ]);
  });

  it('外部サイトへのリンクは新しいタブで安全に開きます', () => {
    const links: HTMLAnchorElement[] = Array.from(fixture.nativeElement.querySelectorAll('.author__links a[href^="https://"]'));
    expect(links.length).toBe(3);
    links.forEach(a => {
      expect(a.target).toBe('_blank');
      expect(a.rel).toContain('noopener');
    });
  });

  it('画像はすべて alt を持ちます', () => {
    const imgs: HTMLImageElement[] = Array.from(fixture.nativeElement.querySelectorAll('img'));
    imgs.forEach(img => expect(img.getAttribute('alt')).toBeTruthy());
  });

  it('画像はすべて WebP を参照します', () => {
    const imgs: HTMLImageElement[] = Array.from(fixture.nativeElement.querySelectorAll('img'));
    expect(imgs.length).toBe(2);
    imgs.forEach(img => expect(img.getAttribute('src')).toMatch(/^\/assets\/img\/.+\.webp$/));
  });
});
