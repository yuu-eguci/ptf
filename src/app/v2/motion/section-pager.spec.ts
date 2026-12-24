import { REDUCED_MOTION } from './motion';
import { DURATION, QUIET, RESIZE_DELAY, SectionPager } from './section-pager';
import { FakeFrames, stubMedia } from './testing';

describe('SectionPager', () => {
  const VIEWPORT = 800;
  let frames: FakeFrames;
  let clock: number;
  let y: number;
  let sections: HTMLElement[];
  let pager: SectionPager;
  let scrollHeight: number;

  // 高さ (px) を指定して、縦に並んだセクションを作ります。
  function layout(heights: number[], footer = 100) {
    document.body.replaceChildren();
    let top = 0;
    sections = heights.map((height, i) => {
      const section = document.createElement('section');
      section.id = `s${i}`;
      Object.defineProperty(section, 'offsetTop', { configurable: true, get: () => top0(i) });
      Object.defineProperty(section, 'offsetHeight', { configurable: true, get: () => height });
      document.body.append(section);
      top += height;
      return section;
    });
    const tops = heights.map((_, i) => heights.slice(0, i).reduce((a, b) => a + b, 0));
    function top0(i: number) {
      return tops[i];
    }
    scrollHeight = top + footer;
  }

  function wheel(deltaY: number, init: WheelEventInit = {}) {
    const event = new WheelEvent('wheel', { deltaY, cancelable: true, ...init });
    window.dispatchEvent(event);
    return event;
  }

  function key(key: string, init: KeyboardEventInit = {}, target: EventTarget = document.body) {
    const event = new KeyboardEvent('keydown', { key, cancelable: true, bubbles: true, ...init });
    target.dispatchEvent(event);
    return event;
  }

  function touch(type: string, clientY: number, touches = 1, cancelable = true, clientX = 10) {
    const list = Array.from({ length: touches }, () => ({ clientX, clientY }));
    const event = new Event(type, { cancelable, bubbles: true });
    Object.assign(event, { touches: type === 'touchend' ? [] : list, changedTouches: list });
    window.dispatchEvent(event);
    return event;
  }

  function swipe(fromY: number, toY: number) {
    touch('touchstart', fromY);
    const moves = [fromY + (toY - fromY) / 2, toY].map(at => touch('touchmove', at));
    touch('touchend', toY);
    return moves;
  }

  // 移動の動きを最後まで進めます。
  function finish() {
    frames.settle();
  }

  beforeEach(() => {
    stubMedia({});
    frames = new FakeFrames();
    frames.install();
    clock = 0;
    y = 0;
    vi.spyOn(window, 'scrollY', 'get').mockImplementation(() => y);
    vi.stubGlobal('innerHeight', VIEWPORT);
    vi.stubGlobal('scrollTo', vi.fn((_: number, top: number) => {
      y = top;
    }));
    vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockImplementation(() => scrollHeight);
    layout([800, 800, 800]);
    pager = new SectionPager(() => sections, () => clock);
    pager.attach();
  });

  afterEach(() => {
    pager.detach();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    document.body.replaceChildren();
  });

  it('ホイールを 1 回回すと、次のセクションの先頭まで、なめらかに移動します', () => {
    const event = wheel(100);
    expect(event.defaultPrevented).toBe(true);

    frames.step();
    frames.step(DURATION / 2);
    expect(y).toBeGreaterThan(0);
    expect(y).toBeLessThan(800);

    finish();
    expect(y).toBe(800);
  });

  it('1 画面の移動は、もたつかないよう 600ms で終えます', () => {
    wheel(100);
    frames.step();
    frames.step(500);
    expect(y).toBeLessThan(800);

    frames.step(100);
    expect(y).toBe(800);
    expect(frames.pending).toBe(0);
  });

  it('1 回の操作で続けて届くホイール (トラックパッドの慣性など) では、1 セクションしか進みません', () => {
    wheel(30);
    for (let i = 0; i < 80; i++) {
      clock += 16;
      frames.step();
      expect(wheel(30).defaultPrevented).toBe(true);
    }
    expect(y).toBe(800);
  });

  it('ホイールが止まって間が空けば、次の操作でまた 1 セクション進みます', () => {
    wheel(100);
    finish();
    clock += QUIET;
    wheel(100);
    finish();
    expect(y).toBe(1600);
  });

  it('上へ回すと前のセクションへ戻ります', () => {
    y = 1600;
    wheel(-100);
    finish();
    expect(y).toBe(800);
  });

  it('最後のセクションの次は、ページの末尾 (フッター) まで進みます', () => {
    y = 1600;
    wheel(100);
    finish();
    expect(y).toBe(1600 + 100);
  });

  it('画面より高いセクションでは、端に着くまでは普通にスクロールさせます', () => {
    layout([800, 1400, 800]);
    y = 800;
    expect(wheel(100).defaultPrevented).toBe(false);

    // セクションの下端が画面の下端に着いたら、次のセクションへ移動します。
    y = 800 + 1400 - VIEWPORT;
    clock += QUIET;
    expect(wheel(100).defaultPrevented).toBe(true);
    finish();
    expect(y).toBe(2200);
  });

  it('上へ戻るとき、画面より高い前のセクションは下端から見せます', () => {
    layout([800, 1400, 800]);
    y = 2200;
    wheel(-100);
    finish();
    expect(y).toBe(800 + 1400 - VIEWPORT);
  });

  it('ピンチでの拡大 (ctrl 付きのホイール) と横方向のホイールには手を出しません', () => {
    expect(wheel(100, { ctrlKey: true }).defaultPrevented).toBe(false);
    expect(wheel(10, { deltaX: 100 }).defaultPrevented).toBe(false);
    expect(frames.pending).toBe(0);
  });

  it.each([
    ['PageDown', {}, 800],
    ['ArrowDown', {}, 800],
    [' ', {}, 800],
    ['End', {}, 1700],
  ])('キー %s で移動します', (name, init, expected) => {
    expect(key(name, init).defaultPrevented).toBe(true);
    finish();
    expect(y).toBe(expected);
  });

  it.each([
    ['PageUp', {}],
    ['ArrowUp', {}],
    [' ', { shiftKey: true }],
    ['Home', {}],
  ])('キー %s で戻ります', (name, init) => {
    y = 800;
    key(name, init);
    finish();
    expect(y).toBe(0);
  });

  it('入力欄、ボタンの上の Space、修飾キー付きの操作では、キーを奪いません', () => {
    const input = document.body.appendChild(document.createElement('input'));
    const button = document.body.appendChild(document.createElement('button'));
    expect(key('ArrowDown', {}, input).defaultPrevented).toBe(false);
    expect(key(' ', {}, button).defaultPrevented).toBe(false);
    expect(key('ArrowDown', { altKey: true }).defaultPrevented).toBe(false);
    expect(frames.pending).toBe(0);
  });

  it('上へスワイプすると次のセクションへ、下へスワイプすると前のセクションへ移動します', () => {
    const moves = swipe(600, 450);
    expect(moves.every(move => move.defaultPrevented)).toBe(true);
    finish();
    expect(y).toBe(800);

    swipe(300, 450);
    finish();
    expect(y).toBe(0);
  });

  it('指を少し動かしただけでは移動しません', () => {
    swipe(600, 580);
    finish();
    expect(y).toBe(0);
  });

  it('2 本指の操作 (ピンチ) には手を出しません', () => {
    touch('touchstart', 600, 2);
    expect(touch('touchmove', 300, 2).defaultPrevented).toBe(false);
    touch('touchend', 300, 2);
    expect(frames.pending).toBe(0);
  });

  it('ブラウザがすでにスクロールを始めた指の動きは、ブラウザに任せます', () => {
    touch('touchstart', 600);
    touch('touchmove', 450, 1, false);
    touch('touchend', 450);
    expect(frames.pending).toBe(0);
  });

  it('指が動き始めた最初の動きから止め、ブラウザのスクロールと慣性を始めさせません', () => {
    touch('touchstart', 600);
    expect(touch('touchmove', 598).defaultPrevented).toBe(true);
    touch('touchend', 598);
  });

  it('画面より高いセクションでは、指の 1 回のスワイプで、下端までなめらかに移動します', () => {
    layout([800, 1400, 800]);
    y = 800;
    expect(swipe(600, 450).every(move => move.defaultPrevented)).toBe(true);
    finish();
    expect(y).toBe(800 + 1400 - VIEWPORT);

    swipe(600, 450);
    finish();
    expect(y).toBe(2200);

    swipe(300, 450);
    finish();
    expect(y).toBe(800 + 1400 - VIEWPORT);

    swipe(300, 450);
    finish();
    expect(y).toBe(800);
  });

  it('とても高いセクションでも、指の 1 回のスワイプでは 1 画面より多く進みません', () => {
    layout([800, 3000, 800]);
    const stops: number[] = [];
    for (let i = 0; i < 5; i++) {
      swipe(600, 450);
      finish();
      stops.push(y);
    }
    expect(stops).toEqual([800, 1600, 2400, 3000, 3800]);
  });

  it('横向きの指の動きには手を出しません', () => {
    touch('touchstart', 600, 1, true, 10);
    expect(touch('touchmove', 597, 1, true, 80).defaultPrevented).toBe(false);
    touch('touchend', 560, 1, true, 200);
    expect(frames.pending).toBe(0);
  });

  it('ピンチで拡大している間は、指でもホイールでも普通のスクロールのままにします', () => {
    vi.stubGlobal('visualViewport', { scale: 2 });
    const moves = swipe(600, 300);
    expect(moves.some(move => move.defaultPrevented)).toBe(false);
    expect(wheel(100).defaultPrevented).toBe(false);
    expect(frames.pending).toBe(0);
  });

  it('移動している間の操作は受け付けず、画面を飛ばしません', () => {
    wheel(100);
    frames.step();
    expect(key('PageDown').defaultPrevented).toBe(true);
    swipe(600, 300);
    finish();
    expect(y).toBe(800);
  });

  it.each([
    { label: '動きを減らす設定', setup: () => stubMedia({ [REDUCED_MOTION]: true }) },
    { label: '高さの低い画面', setup: () => vi.stubGlobal('innerHeight', 500) },
    { label: 'ダイアログを開いている間', setup: () => document.body.append(Object.assign(document.createElement('dialog'), { open: true })) },
  ])('$label では、普通のスクロールのままにします', ({ setup }) => {
    setup();
    expect(wheel(100).defaultPrevented).toBe(false);
    expect(key('PageDown').defaultPrevented).toBe(false);
    expect(frames.pending).toBe(0);
  });

  it('moveTo は、動かせるときはなめらかに、動かせないときはすぐに移動します', () => {
    pager.moveTo(sections[2]);
    finish();
    expect(y).toBe(1600);

    stubMedia({ [REDUCED_MOTION]: true });
    sections[0].scrollIntoView = vi.fn();
    pager.moveTo(sections[0]);
    expect(sections[0].scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto', block: 'start' });
  });

  it('画面の大きさが変わったら、少し待ってから、表示中のセクションの先頭にそろえます', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    y = 820;
    window.dispatchEvent(new Event('resize'));
    expect(y).toBe(820);
    vi.advanceTimersByTime(RESIZE_DELAY);
    expect(y).toBe(800);
    vi.useRealTimers();
  });

  it('指が画面に触れている間 (ブラウザのツールバーが伸び縮みする間) は、先頭にそろえません', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    y = 820;
    touch('touchstart', 600);
    window.dispatchEvent(new Event('resize'));
    vi.advanceTimersByTime(RESIZE_DELAY);
    expect(y).toBe(820);
    vi.useRealTimers();
  });

  it('外したあとは、操作に反応しません', () => {
    pager.detach();
    expect(wheel(100).defaultPrevented).toBe(false);
    expect(key('PageDown').defaultPrevented).toBe(false);
  });
});
