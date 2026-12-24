import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, RouterModule } from '@angular/router';

import { V2HeaderAreaComponent } from './header-area.component';

describe('V2HeaderAreaComponent', () => {
  let fixture: ComponentFixture<V2HeaderAreaComponent>;
  let root: HTMLElement;
  let dialog: HTMLDialogElement;
  let toggler: HTMLButtonElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterModule],
      providers: [provideRouter([])],
      declarations: [V2HeaderAreaComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(V2HeaderAreaComponent);
    fixture.componentInstance.currentPage = 'engineering';
    fixture.detectChanges();
    root = fixture.nativeElement;
    dialog = root.querySelector('dialog#site-menu');
    // jsdom の dialog は開閉しないので、開閉の結果だけを再現します。
    dialog.showModal = vi.fn(() => dialog.setAttribute('open', ''));
    dialog.close = vi.fn(() => {
      dialog.removeAttribute('open');
      dialog.dispatchEvent(new Event('close'));
    });
    toggler = root.querySelector('button.menu-toggle');
  });

  it('作者名から v2 のトップへ戻れます', () => {
    expect(root.querySelector('a.brand').getAttribute('href')).toBe('/');
    expect(root.querySelector('a.brand').textContent.trim()).toBe('Yuu Eguci');
  });

  it('全ページへのナビゲーションを href 付きのリンクで出します', () => {
    const links: HTMLAnchorElement[] = Array.from(dialog.querySelectorAll('nav a[href]'));
    expect(links.map(a => a.getAttribute('href'))).toEqual(['/', '/artworks', '/journey', '/engineering']);
    expect(links.map(a => a.textContent.trim())).toEqual(['Index', 'Artworks', 'Journey', 'Engineering']);
  });

  it('リンクはすべてサイトのページへ向かい、以前の URL (/v1 や /v2) は使いません', () => {
    const hrefs = Array.from(root.querySelectorAll('a'), a => a.getAttribute('href'));
    expect(hrefs.length).toBe(6);
    hrefs.forEach(href => expect(href).toMatch(/^\/(artworks|journey|engineering)?$/));
  });

  it('現在のページを aria-current で示します', () => {
    const current: HTMLAnchorElement[] = Array.from(root.querySelectorAll('nav a[aria-current="page"]'));
    expect(current.length).toBe(1);
    expect(current[0].getAttribute('href')).toBe('/engineering');
  });

  it('メニューのボタンは、閉じた状態の aria-expanded とラベルを持ちます', () => {
    expect(toggler.type).toBe('button');
    expect(toggler.getAttribute('aria-controls')).toBe('site-menu');
    expect(toggler.getAttribute('aria-expanded')).toBe('false');
    expect(toggler.getAttribute('aria-label')).toBe('Open menu');
  });

  it('ボタンを押すと、メニューを全画面のダイアログで開きます', () => {
    toggler.click();
    fixture.detectChanges();

    expect(dialog.showModal).toHaveBeenCalled();
    expect(toggler.getAttribute('aria-expanded')).toBe('true');
  });

  it('閉じるボタンで閉じます', () => {
    toggler.click();
    dialog.querySelector<HTMLButtonElement>('button.menu-close').click();
    fixture.detectChanges();

    expect(dialog.close).toHaveBeenCalled();
    expect(toggler.getAttribute('aria-expanded')).toBe('false');
  });

  it('Esc キーなどでダイアログが閉じたときも、閉じた状態に戻します', () => {
    toggler.click();
    dialog.removeAttribute('open');
    dialog.dispatchEvent(new Event('close'));
    fixture.detectChanges();

    expect(toggler.getAttribute('aria-expanded')).toBe('false');
  });

  it('メニューのリンクを選ぶとメニューを閉じます', () => {
    toggler.click();
    const link = dialog.querySelector<HTMLAnchorElement>('nav a[href="/artworks"]');
    link.addEventListener('click', event => event.preventDefault());
    link.click();
    fixture.detectChanges();

    expect(dialog.close).toHaveBeenCalled();
  });

  it('スクロールするとヘッダーに背景を付け、先頭へ戻ると外します', () => {
    const header: HTMLElement = root.querySelector('header');
    const scroll = vi.spyOn(window, 'scrollY', 'get');
    expect(header.classList).not.toContain('is-scrolled');

    scroll.mockReturnValue(1);
    window.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();
    expect(header.classList).toContain('is-scrolled');

    scroll.mockReturnValue(0);
    window.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();
    expect(header.classList).not.toContain('is-scrolled');
    scroll.mockRestore();
  });
});
