import { NO_ERRORS_SCHEMA, Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, Router, ViewTransitionInfo } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routes, skipNeedlessTransition } from './app-routing.module';
import { ArtworksPageComponent } from './artworks-page/artworks-page.component';
import { EngineeringPageComponent } from './engineering-page/engineering-page.component';
import { IndexPageComponent } from './index-page/index-page.component';
import { JourneyPageComponent } from './journey-page/journey-page.component';
import { ThemeStylesheets } from './theme/theme';
import { V2ArtworksPageComponent } from './v2/artworks-page/artworks-page.component';
import { V2EngineeringPageComponent } from './v2/engineering-page/engineering-page.component';
import { V2IndexPageComponent } from './v2/index-page/index-page.component';
import { V2JourneyPageComponent } from './v2/journey-page/journey-page.component';
import { REDUCED_MOTION } from './v2/motion/motion';
import { FakeIntersectionObserver, stubMedia } from './v2/motion/testing';

describe('ルーティング', () => {
  let harness: RouterTestingHarness;
  let load: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    stubMedia({});
    load = vi.fn(() => Promise.resolve());
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), { provide: ThemeStylesheets, useValue: { load } }],
      declarations: [IndexPageComponent, EngineeringPageComponent, ArtworksPageComponent, JourneyPageComponent],
      schemas: [NO_ERRORS_SCHEMA],
    });
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => vi.unstubAllGlobals());

  const pages: [string, Type<unknown>][] = [
    ['/', V2IndexPageComponent],
    ['/artworks', V2ArtworksPageComponent],
    ['/journey', V2JourneyPageComponent],
    ['/engineering', V2EngineeringPageComponent],
    ['/v1', IndexPageComponent],
    ['/v1/artworks', ArtworksPageComponent],
    ['/v1/journey', JourneyPageComponent],
    ['/v1/engineering', EngineeringPageComponent],
  ];

  it.each(pages)('%s では、その版のページを出します', async (url, component) => {
    expect(await harness.navigateByUrl(url)).toBeInstanceOf(component);
  });

  it('v1 と v2 を行き来するときは、行き先の版の CSS を読み終えてから移動します', async () => {
    await harness.navigateByUrl('/v1/engineering');
    await harness.navigateByUrl('/v1');
    await harness.navigateByUrl('/');
    await harness.navigateByUrl('/artworks');
    await harness.navigateByUrl('/v1/journey');
    // 同じ版の中の移動では、読み直しません。
    expect(load.mock.calls.map(([theme]) => theme)).toEqual(['v1', 'v2', 'v1']);
  });

  it('トップは、セクションの位置 (#artworks など) 付きでも開けます', async () => {
    await harness.navigateByUrl('/#artworks');
    expect(TestBed.inject(Router).url).toBe('/#artworks');
  });

  const legacy: [string, string, Type<unknown>][] = [
    ['/v2', '/', V2IndexPageComponent],
    ['/v2#journey', '/#journey', V2IndexPageComponent],
    ['/v2/artworks', '/artworks', V2ArtworksPageComponent],
    ['/v2/journey?from=bookmark#main', '/journey?from=bookmark#main', V2JourneyPageComponent],
    ['/v2/engineering?a=1&b=2', '/engineering?a=1&b=2', V2EngineeringPageComponent],
  ];

  it.each(legacy)('以前の URL %s は、クエリと # を保ったまま %s へ移ります', async (from, to, component) => {
    expect(await harness.navigateByUrl(from)).toBeInstanceOf(component);
    expect(TestBed.inject(Router).url).toBe(to);
  });

  it.each([
    ['/unknown', '/', V2IndexPageComponent],
    ['/v2/unknown', '/', V2IndexPageComponent],
    ['/v1/unknown', '/v1', IndexPageComponent],
  ])('どこにも当たらない %s は %s へ移ります', async (from, to, component) => {
    expect(await harness.navigateByUrl(from)).toBeInstanceOf(component);
    expect(TestBed.inject(Router).url).toBe(to);
  });
});

describe('skipNeedlessTransition', () => {
  const v1Index = [{ path: 'v1', data: { theme: 'v1' } }, { path: '' }];
  const v1Artworks = [{ path: 'v1', data: { theme: 'v1' } }, { path: 'artworks' }];
  const v2Index = [{ path: '', data: { theme: 'v2' } }, { path: '' }];
  const v2Artworks = [{ path: '', data: { theme: 'v2' } }, { path: 'artworks' }];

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

  it('v2 のページ間の移動では、画面の切り替えを動かします', () => {
    stubMedia({});
    expect(run(v2Index, v2Artworks)).not.toHaveBeenCalled();
  });

  it('v2 の同じページの中の移動では動かしません', () => {
    stubMedia({});
    expect(run(v2Index, v2Index)).toHaveBeenCalled();
  });

  it('v1 の中の移動と、v1 と v2 の行き来では動かしません', () => {
    stubMedia({});
    expect(run(v1Index, v1Artworks)).toHaveBeenCalled();
    expect(run(v1Index, v2Index)).toHaveBeenCalled();
    expect(run(v2Artworks, v1Artworks)).toHaveBeenCalled();
  });

  it('動きを減らす設定のときは動かしません', () => {
    stubMedia({ [REDUCED_MOTION]: true });
    expect(run(v2Index, v2Artworks)).toHaveBeenCalled();
  });
});
