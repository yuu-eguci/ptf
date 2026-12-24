import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, Router, ViewTransitionInfo } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routes, skipNeedlessTransition } from './app-routing.module';
import { V2ArtworksPageComponent } from './v2/artworks-page/artworks-page.component';
import { V2EngineeringPageComponent } from './v2/engineering-page/engineering-page.component';
import { V2IndexPageComponent } from './v2/index-page/index-page.component';
import { V2JourneyPageComponent } from './v2/journey-page/journey-page.component';
import { REDUCED_MOTION } from './v2/motion/motion';
import { FakeIntersectionObserver, stubMedia } from './v2/motion/testing';

describe('ルーティング', () => {
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    stubMedia({});
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => vi.unstubAllGlobals());

  const pages: [string, Type<unknown>][] = [
    ['/', V2IndexPageComponent],
    ['/artworks', V2ArtworksPageComponent],
    ['/journey', V2JourneyPageComponent],
    ['/engineering', V2EngineeringPageComponent],
  ];

  it.each(pages)('%s では、そのページを出します', async (url, component) => {
    expect(await harness.navigateByUrl(url)).toBeInstanceOf(component);
  });

  it('トップは、セクションの位置 (#artworks など) 付きでも開けます', async () => {
    await harness.navigateByUrl('/#artworks');
    expect(TestBed.inject(Router).url).toBe('/#artworks');
  });

  // /v1 (削除した以前のデザイン) と /v2 (以前の v2 の URL) は、どちらもブックマーク用に残します。
  const legacy: [string, string, Type<unknown>][] = [
    ['/v2', '/', V2IndexPageComponent],
    ['/v2#journey', '/#journey', V2IndexPageComponent],
    ['/v2/artworks', '/artworks', V2ArtworksPageComponent],
    ['/v2/journey?from=bookmark#main', '/journey?from=bookmark#main', V2JourneyPageComponent],
    ['/v2/engineering?a=1&b=2', '/engineering?a=1&b=2', V2EngineeringPageComponent],
    ['/v1', '/', V2IndexPageComponent],
    ['/v1/artworks', '/artworks', V2ArtworksPageComponent],
    ['/v1/journey?from=bookmark#main', '/journey?from=bookmark#main', V2JourneyPageComponent],
    ['/v1/engineering', '/engineering', V2EngineeringPageComponent],
  ];

  it.each(legacy)('以前の URL %s は、クエリと # を保ったまま %s へ移ります', async (from, to, component) => {
    expect(await harness.navigateByUrl(from)).toBeInstanceOf(component);
    expect(TestBed.inject(Router).url).toBe(to);
  });

  it.each(['/unknown', '/v2/unknown', '/v1/unknown', '/v1/a/b'])('どこにも当たらない %s はトップへ移ります', async from => {
    expect(await harness.navigateByUrl(from)).toBeInstanceOf(V2IndexPageComponent);
    expect(TestBed.inject(Router).url).toBe('/');
  });
});

describe('skipNeedlessTransition', () => {
  const index = [{ path: '' }, { path: '' }];
  const artworks = [{ path: '' }, { path: 'artworks' }];

  // ルートの設定を、親から子の順に並べた snapshot を作ります。
  function snapshot(configs: object[]) {
    return configs.reduceRight<object | null>((child, routeConfig) => ({ routeConfig, firstChild: child }), null);
  }

  function run(from: object[], to: object[]) {
    const transition = { skipTransition: vi.fn() };
    const root = (configs: object[]) => ({ routeConfig: null, firstChild: snapshot(configs) }) as unknown as ActivatedRouteSnapshot;
    skipNeedlessTransition({ transition, from: root(from), to: root(to) } as unknown as ViewTransitionInfo);
    return transition.skipTransition;
  }

  afterEach(() => vi.unstubAllGlobals());

  it('ページ間の移動では、画面の切り替えを動かします', () => {
    stubMedia({});
    expect(run(index, artworks)).not.toHaveBeenCalled();
  });

  it('同じページの中の移動では動かしません', () => {
    stubMedia({});
    expect(run(index, index)).toHaveBeenCalled();
  });

  it('動きを減らす設定のときは動かしません', () => {
    stubMedia({ [REDUCED_MOTION]: true });
    expect(run(index, artworks)).toHaveBeenCalled();
  });
});
