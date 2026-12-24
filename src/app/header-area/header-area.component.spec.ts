import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, RouterModule } from '@angular/router';

import { HeaderAreaComponent } from './header-area.component';

describe('HeaderAreaComponent', () => {
  let fixture: ComponentFixture<HeaderAreaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterModule],
      providers: [provideRouter([])],
      declarations: [HeaderAreaComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HeaderAreaComponent);
    fixture.componentInstance.currentPage = 'engineering';
    fixture.detectChanges();
  });

  it('全ページへのナビゲーションを href 付きのリンクで出します', () => {
    const links: HTMLAnchorElement[] = Array.from(fixture.nativeElement.querySelectorAll('#nav a[href]'));
    const hrefs = links.map(a => a.getAttribute('href'));
    expect(hrefs).toEqual(['/v1', '/v1/engineering', '/v1/artworks', '/v1/journey', '/']);
  });

  it('メニューの最後に v2 へのリンクを 1 つだけ出します', () => {
    const links: HTMLAnchorElement[] = Array.from(fixture.nativeElement.querySelectorAll('#nav a'));
    const v2 = links.filter(a => a.textContent.trim() === 'v2');
    expect(v2.length).toBe(1);
    expect(v2[0]).toBe(links.at(-1));
    expect(v2[0].getAttribute('href')).toBe('/');
    expect(v2[0].querySelector('i')).toBeNull();
  });

  it('現在のページを aria-current で示します', () => {
    const current: HTMLAnchorElement[] = Array.from(fixture.nativeElement.querySelectorAll('nav a[aria-current="page"]'));
    expect(current.length).toBe(1);
    expect(current[0].getAttribute('href')).toBe('/v1/engineering');
  });

  it('メニュー開閉ボタンは button 要素で aria-expanded を持ちます', () => {
    const toggler: HTMLButtonElement = fixture.nativeElement.querySelector('button.classy-navbar-toggler');
    expect(toggler.getAttribute('aria-expanded')).toBe('false');
    expect(toggler.getAttribute('aria-label')).toBe('Open menu');
  });

  it('メニューを開くと aria-expanded とラベルが切り替わります', () => {
    const toggler: HTMLButtonElement = fixture.nativeElement.querySelector('button.classy-navbar-toggler');
    toggler.click();
    fixture.detectChanges();
    expect(toggler.getAttribute('aria-expanded')).toBe('true');
    expect(toggler.getAttribute('aria-label')).toBe('Close menu');
  });

  it('スクロールするとヘッダーに背景を付け、先頭へ戻ると外します', () => {
    const header: HTMLElement = fixture.nativeElement.querySelector('.main-header-area');
    const scroll = vi.spyOn(window, 'scrollY', 'get');
    expect(header.classList).not.toContain('sticky');

    scroll.mockReturnValue(1);
    window.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();
    expect(header.classList).toContain('sticky');

    scroll.mockReturnValue(0);
    window.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();
    expect(header.classList).not.toContain('sticky');
    scroll.mockRestore();
  });
});
