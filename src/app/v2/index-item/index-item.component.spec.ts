import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, RouterModule } from '@angular/router';

import { V2IndexItemComponent } from './index-item.component';

describe('V2IndexItemComponent', () => {
  let fixture: ComponentFixture<V2IndexItemComponent>;
  let root: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterModule],
      providers: [provideRouter([])],
      declarations: [V2IndexItemComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(V2IndexItemComponent);
    Object.assign(fixture.componentInstance, {
      number: '01',
      contentTitle: 'Engineering',
      contentDescription: 'desc',
      contentUrl: '/v2/engineering',
      imageUrl: '/assets/img/bg-img/page-header-1.webp',
    });
    fixture.detectChanges();
    root = fixture.nativeElement;
  });

  it('見出しと説明文を出し、対象ページへのリンクを 1 つだけ置きます', () => {
    expect(root.querySelector('h2').textContent.trim()).toBe('Engineering');
    expect(root.textContent).toContain('desc');
    const links: HTMLAnchorElement[] = Array.from(root.querySelectorAll('a'));
    expect(links.length).toBe(1);
    expect(links[0].getAttribute('href')).toBe('/v2/engineering');
    expect(links[0].textContent.replace(/\s+/g, ' ').trim()).toBe('View Engineering');
  });

  it('画像と通し番号は装飾なので、読み上げの対象から外します', () => {
    const img: HTMLImageElement = root.querySelector('img');
    expect(img.getAttribute('alt')).toBe('');
    expect(img.getAttribute('src')).toBe('/assets/img/bg-img/page-header-1.webp');
    expect(root.querySelector('.index-item__number').getAttribute('aria-hidden')).toBe('true');
  });

  it('読み込み前でも枠が崩れないよう、画像の寸法を指定して遅延読み込みします', () => {
    const img: HTMLImageElement = root.querySelector('img');
    expect(img.getAttribute('width')).toBe('1920');
    expect(img.getAttribute('height')).toBe('600');
    expect(img.getAttribute('loading')).toBe('lazy');
  });

  it('カーソルに合わせて動かす層を持ちます', () => {
    expect(root.querySelectorAll('[data-depth]').length).toBeGreaterThan(1);
  });
});
