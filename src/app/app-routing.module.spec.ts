import { ActivatedRouteSnapshot, ViewTransitionInfo } from '@angular/router';

import { skipNeedlessTransition } from './app-routing.module';
import { REDUCED_MOTION } from './motion/motion';
import { stubMedia } from './motion/testing';

describe('skipNeedlessTransition', () => {
  const index = { path: '' };
  const artworks = { path: 'artworks' };

  function run(fromRoute: object, toRoute: object) {
    const snapshot = (routeConfig: object) => ({ firstChild: { routeConfig } }) as unknown as ActivatedRouteSnapshot;
    const transition = { skipTransition: vi.fn() };
    skipNeedlessTransition({ transition, from: snapshot(fromRoute), to: snapshot(toRoute) } as unknown as ViewTransitionInfo);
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
