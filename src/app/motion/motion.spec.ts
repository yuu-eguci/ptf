import { damp, prefersReducedMotion, REDUCED_MOTION } from './motion';
import { stubMedia } from './testing';

describe('damp', () => {
  it('経過時間に応じて、目標へ少しずつ近づきます', () => {
    const short = damp(0, 100, 16, 200);
    const long = damp(0, 100, 64, 200);
    expect(short).toBeGreaterThan(0);
    expect(long).toBeGreaterThan(short);
    expect(long).toBeLessThan(100);
  });

  it('フレームの間隔が違っても、同じ時間が経てば同じ位置になります', () => {
    let fine = 0;
    for (let i = 0; i < 4; i++) {
      fine = damp(fine, 100, 16, 200);
    }
    expect(fine).toBeCloseTo(damp(0, 100, 64, 200), 6);
  });
});

describe('prefersReducedMotion', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('OS の「視差効果を減らす」設定を返します', () => {
    stubMedia({ [REDUCED_MOTION]: true });
    expect(prefersReducedMotion()).toBe(true);
    stubMedia({});
    expect(prefersReducedMotion()).toBe(false);
  });

  it('matchMedia がない環境では、減らさない扱いにします', () => {
    vi.stubGlobal('matchMedia', undefined);
    expect(prefersReducedMotion()).toBe(false);
  });
});
