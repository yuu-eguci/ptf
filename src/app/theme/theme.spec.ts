import { TestBed } from '@angular/core/testing';
import { NavigationEnd, Router } from '@angular/router';
import { Subject } from 'rxjs';

import { ThemeStylesheets, themeOf } from './theme';

describe('themeOf', () => {
  it('/v1 とその下の URL は v1 、それ以外は v2 です', () => {
    expect(themeOf('/v1')).toBe('v1');
    expect(themeOf('/v1/engineering')).toBe('v1');
    expect(themeOf('/v1#main')).toBe('v1');
    expect(themeOf('/v1?x=1')).toBe('v1');
    expect(themeOf('/')).toBe('v2');
    expect(themeOf('/artworks')).toBe('v2');
    expect(themeOf('/#artworks')).toBe('v2');
    expect(themeOf('/v2/journey')).toBe('v2');
    expect(themeOf('/v10')).toBe('v2');
  });
});

describe('ThemeStylesheets', () => {
  let events: Subject<unknown>;
  let stylesheets: ThemeStylesheets;

  const link = (theme: string) => document.head.querySelector<HTMLLinkElement>(`link[data-theme="${theme}"]`);

  beforeEach(() => {
    // index.html が最初に書く v1 の CSS です。
    document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="/v1.css" data-theme="v1">');
    events = new Subject();
    TestBed.configureTestingModule({ providers: [{ provide: Router, useValue: { events } }] });
    stylesheets = TestBed.inject(ThemeStylesheets);
  });

  afterEach(() => {
    document.head.querySelectorAll('link[data-theme]').forEach(l => l.remove());
  });

  it('すでにある CSS は、読み込みを待たずに使えます', async () => {
    await expect(stylesheets.load('v1')).resolves.toBeUndefined();
    expect(document.head.querySelectorAll('link[data-theme]').length).toBe(1);
  });

  it('もう一方の CSS は、画面に効かせないまま読み込み、読み終えるまで待ちます', async () => {
    let done = false;
    const loading = stylesheets.load('v2').then(() => done = true);
    const v2 = link('v2')!;
    expect(v2.getAttribute('href')).toBe('/v2.css');
    expect(v2.media).toBe('not all');

    await Promise.resolve();
    expect(done).toBe(false);
    v2.dispatchEvent(new Event('load'));
    await loading;
    expect(done).toBe(true);
    expect(link('v1')!.media).toBe('');
  });

  it('同じ CSS を何度頼んでも、link は 1 つです', () => {
    stylesheets.load('v2');
    stylesheets.load('v2');
    expect(document.head.querySelectorAll('link[data-theme="v2"]').length).toBe(1);
  });

  it('読み込みに失敗しても、ページの移動は止めません', async () => {
    const loading = stylesheets.load('v2');
    link('v2')!.dispatchEvent(new Event('error'));
    await expect(loading).resolves.toBeUndefined();
  });

  it('移動が終わったら、行き先の CSS だけを効かせます', () => {
    stylesheets.load('v2');
    events.next(new NavigationEnd(1, '/v2', '/'));
    expect(link('v2')!.media).toBe('all');
    expect(link('v1')!.media).toBe('not all');

    events.next(new NavigationEnd(2, '/v1/engineering', '/v1/engineering'));
    expect(link('v1')!.media).toBe('all');
    expect(link('v2')!.media).toBe('not all');
  });
});
