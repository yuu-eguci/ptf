import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { provideRouter, RouterModule } from '@angular/router';

import { V2AuthorAreaComponent } from '../author-area/author-area.component';
import { V2HeroAreaComponent } from '../hero-area/hero-area.component';
import { V2IndexItemComponent } from '../index-item/index-item.component';
import { REDUCED_MOTION } from '../motion/motion';
import { FakeFrames, FakeIntersectionObserver, stubMedia } from '../motion/testing';
import { V2IndexPageComponent } from './index-page.component';

const SECTION_IDS = ['intro', 'artworks', 'journey', 'engineering', 'author'];

describe('V2IndexPageComponent', () => {
  let fixture: ComponentFixture<V2IndexPageComponent>;
  let root: HTMLElement;

  // 画面の中央に来たセクションを知らせる observer と、画面に少しでも見えているかを知らせる observer です。
  const centerObserver = () => FakeIntersectionObserver.instances.find(o => o.options.rootMargin === '-50% 0px -50% 0px');
  const presenceObserver = () => FakeIntersectionObserver.instances.find(o => o.options.rootMargin === undefined);
  const section = (id: string): HTMLElement => root.querySelector(`#${id}`);
  const navLink = (id: string): HTMLAnchorElement => root.querySelector(`.section-nav a[href="/v2#${id}"]`);

  beforeEach(async () => {
    FakeIntersectionObserver.instances = [];
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    stubMedia({});
    await TestBed.configureTestingModule({
      imports: [RouterModule],
      providers: [provideRouter([])],
      declarations: [V2IndexPageComponent, V2HeroAreaComponent, V2IndexItemComponent, V2AuthorAreaComponent],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
    fixture = TestBed.createComponent(V2IndexPageComponent);
    fixture.detectChanges();
    root = fixture.nativeElement;
  });

  afterEach(() => {
    fixture.destroy();
    vi.unstubAllGlobals();
  });

  it('紹介、3 つのコンテンツ、作者情報を、全画面のセクションとして順に並べます', () => {
    const sections: HTMLElement[] = Array.from(root.querySelectorAll('section.section'));
    expect(sections.map(s => s.id)).toEqual(SECTION_IDS);
    sections.forEach(s => expect(s.getAttribute('tabindex')).toBe('-1'));
    expect(section('intro').querySelector('h1').textContent).toContain('Flexible');
    expect(section('author').querySelector('app-v2-author-area')).not.toBeNull();
  });

  it('各コンテンツを Artworks、Homeless journey、Engineering の順に、通し番号とリンクと説明文を付けて出します', () => {
    const contents = [
      ['artworks', '01', '/v2/artworks', 'Artworks', 'I write, I draw, I paint, I create and I develop'],
      ['journey', '02', '/v2/journey', 'Homeless journey', 'Have you ever seen people who travel homeless?'],
      ['engineering', '03', '/v2/engineering', 'Engineering', 'Skills, development flow and projects as a full stack web developer'],
    ];
    contents.forEach(([id, number, href, title, description]) => {
      const item = section(id);
      expect(item.querySelector('app-v2-index-item').getAttribute('number')).toBe(number);
      expect(item.querySelector('h2').textContent.trim()).toBe(title);
      expect(item.textContent).toContain(description);
      expect(item.querySelector(`a[href="${href}"]`)).not.toBeNull();
    });
  });

  it('ヒーローとセクションの画像はすべて WebP を参照し、セクションは詳細ページ先頭と同じ画像を使います', () => {
    const hero = root.querySelector('app-v2-hero-area');
    const images = Array.from(root.querySelectorAll('app-v2-index-item img'), img => img.getAttribute('src'));
    const urls = [hero.getAttribute('backgroundImagePath'), hero.getAttribute('mobileBackgroundImagePath'), ...images];
    expect(urls.length).toBe(5);
    urls.forEach(url => expect(url).toMatch(/^\/assets\/img\/.+\.webp$/));
    expect(images).toEqual([
      '/assets/img/bg-img/page-header-2.webp',
      '/assets/img/bg-img/page-header-3.webp',
      '/assets/img/bg-img/page-header-1.webp',
    ]);
  });

  it('表示中だけ html に印を付け、ページを離れると外します', () => {
    expect(document.documentElement.classList).toContain('has-sections');
    fixture.destroy();
    expect(document.documentElement.classList).not.toContain('has-sections');
  });

  it('セクションの目印を、各セクションへのリンクで出します', () => {
    const links: HTMLAnchorElement[] = Array.from(root.querySelectorAll('nav.section-nav a'));
    expect(root.querySelector('nav.section-nav').getAttribute('aria-label')).toBe('Sections');
    expect(links.map(a => a.getAttribute('href'))).toEqual(SECTION_IDS.map(id => `/v2#${id}`));
    expect(links.map(a => a.textContent.trim())).toEqual(['I\'m Flexible', 'Artworks', 'Homeless journey', 'Engineering', 'Written by']);
  });

  it('画面の中央に来たセクションを現在地にし、登場の動きを始めます', () => {
    centerObserver().emit(section('artworks'), true);
    fixture.detectChanges();

    expect(section('artworks').classList).toContain('is-active');
    expect(section('artworks').classList).toContain('is-seen');
    expect(navLink('artworks').getAttribute('aria-current')).toBe('true');
    expect(root.querySelectorAll('.section-nav a[aria-current]').length).toBe(1);

    centerObserver().emit(section('journey'), true);
    fixture.detectChanges();

    expect(section('artworks').classList).not.toContain('is-active');
    expect(navLink('journey').getAttribute('aria-current')).toBe('true');
  });

  it('画面から完全に出たセクションは、次に来たとき登場の動きをやり直せるよう戻します', () => {
    centerObserver().emit(section('engineering'), true);
    centerObserver().emit(section('artworks'), true);
    expect(section('engineering').classList).toContain('is-seen');

    presenceObserver().emit(section('engineering'), false);

    expect(section('engineering').classList).not.toContain('is-seen');
    expect(section('artworks').classList).toContain('is-seen');
  });

  it('監視を始めてから、登場の動きのために内容を隠せる印を付けます', () => {
    expect(root.querySelector('.sections').classList).toContain('is-ready');
  });

  it('目印を押すと、そのセクションへなめらかに移動してフォーカスも移します', () => {
    const frames = new FakeFrames();
    frames.install();
    const target = section('journey');
    Object.defineProperty(target, 'offsetTop', { get: () => 2400 });
    const scrollTo = vi.fn();
    vi.stubGlobal('scrollTo', scrollTo);
    const focus = vi.spyOn(target, 'focus');
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });

    navLink('journey').dispatchEvent(click);
    frames.settle();

    expect(click.defaultPrevented).toBe(true);
    expect(scrollTo).toHaveBeenLastCalledWith(0, 2400);
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
  });

  it('動きを減らす設定では、目印を押すとすぐにそのセクションへ移動します', () => {
    stubMedia({ [REDUCED_MOTION]: true });
    const target = section('journey');
    target.scrollIntoView = vi.fn();

    navLink('journey').click();

    expect(target.scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto', block: 'start' });
  });

  it('1 画面ずつの移動を、表示中だけ受け付けます', () => {
    const scrollTo = vi.fn();
    vi.stubGlobal('scrollTo', scrollTo);
    const frames = new FakeFrames();
    frames.install();
    const wheel = () => {
      const event = new WheelEvent('wheel', { deltaY: 100, cancelable: true });
      window.dispatchEvent(event);
      return event.defaultPrevented;
    };
    expect(wheel()).toBe(true);

    fixture.destroy();
    expect(wheel()).toBe(false);
  });

  it('新しいタブで開く操作では、リンクとしての動作に任せます', () => {
    const scrollTo = vi.fn();
    vi.stubGlobal('scrollTo', scrollTo);
    const click = new MouseEvent('click', { bubbles: true, cancelable: true, metaKey: true });
    // jsdom はページを移動できないので、確認のあとで既定の動作を止めます。
    let prevented: boolean;
    document.addEventListener('click', event => {
      prevented = event.defaultPrevented;
      event.preventDefault();
    }, { once: true });
    document.body.append(root);

    navLink('journey').dispatchEvent(click);

    expect(prevented).toBe(false);
    expect(scrollTo).not.toHaveBeenCalled();
    root.remove();
  });

  it('ページから外すと監視をやめます', () => {
    fixture.destroy();
    FakeIntersectionObserver.instances.forEach(o => expect(o.disconnected).toBe(true));
  });
});
