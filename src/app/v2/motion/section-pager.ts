import { prefersReducedMotion } from './motion';

// 次のセクションへ移るのにかける時間 (ms) です。
export const DURATION = 600;
// ホイールがこの時間 (ms) 止まったら、ひと続きの操作が終わったとみなします。
export const QUIET = 200;
// 画面の大きさが変わってから、セクションの先頭にそろえるまで待つ時間 (ms) です。
export const RESIZE_DELAY = 150;
// これより低い画面 (横向きのスマートフォンなど) では、普通にスクロールさせます。
const MIN_HEIGHT = 540;
// 指をこれだけ動かしたら、次のセクションへ移ります。
const SWIPE = 40;

const KEY_DIRECTIONS: Record<string, number> = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 };

const easeInOutCubic = (t: number) => t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

/**
 * 全画面のセクションを、ホイール・タッチ・キーボードの 1 回の操作につき 1 画面ずつ移動させます。
 * 画面より高いセクションは、端に着くまで普通にスクロールさせます。
 * 動きを減らす設定、高さの低い画面、ダイアログを開いている間は何もせず、普通のスクロールのままにします。
 */
export class SectionPager {

  private animation = 0;
  private lastWheel = -Infinity;
  private wheelLocked = false;
  private touch: { startX: number; startY: number; lastY: number; mode: 'native' | 'page' | null } | null = null;
  private resizeTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(
    private readonly sections: () => HTMLElement[],
    private readonly now: () => number = () => performance.now(),
  ) {}

  attach() {
    window.addEventListener('wheel', this.onWheel, { passive: false });
    window.addEventListener('touchstart', this.onTouchStart, { passive: true });
    window.addEventListener('touchmove', this.onTouchMove, { passive: false });
    window.addEventListener('touchend', this.onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', this.onTouchCancel, { passive: true });
    window.addEventListener('keydown', this.onKeydown);
    window.addEventListener('resize', this.onResize, { passive: true });
  }

  detach() {
    window.removeEventListener('wheel', this.onWheel);
    window.removeEventListener('touchstart', this.onTouchStart);
    window.removeEventListener('touchmove', this.onTouchMove);
    window.removeEventListener('touchend', this.onTouchEnd);
    window.removeEventListener('touchcancel', this.onTouchCancel);
    window.removeEventListener('keydown', this.onKeydown);
    window.removeEventListener('resize', this.onResize);
    cancelAnimationFrame(this.animation);
    this.animation = 0;
    clearTimeout(this.resizeTimer);
  }

  // セクションへ移動します。動かせないときは、すぐに移動します。
  moveTo(section: HTMLElement) {
    if (this.enabled()) {
      this.animateTo(section.offsetTop);
    } else {
      section.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    }
  }

  // 画面の中央にあるセクションの先頭にそろえます。画面より高いセクションはそのままにします。
  // 指が触れている間は、ブラウザのツールバーの伸び縮みで画面の高さが変わるので、そろえません。
  realign() {
    if (!this.enabled() || this.animation || this.touch) {
      return;
    }
    const center = window.scrollY + window.innerHeight / 2;
    const section = this.sections().find(s => s.offsetTop <= center && center < s.offsetTop + s.offsetHeight);
    if (section && section.offsetHeight <= window.innerHeight + 1 && Math.abs(section.offsetTop - window.scrollY) > 0.5) {
      window.scrollTo(0, section.offsetTop);
    }
  }

  // ピンチで拡大している間は、拡大した画面の中を見て回れるよう、普通のスクロールのままにします。
  private enabled() {
    return !prefersReducedMotion()
      && window.innerHeight >= MIN_HEIGHT
      && !document.querySelector('dialog[open]')
      && (window.visualViewport?.scale ?? 1) <= 1.01;
  }

  private readonly onWheel = (event: WheelEvent) => {
    // ctrl 付きはトラックパッドのピンチによる拡大です。
    if (!this.enabled() || event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) {
      return;
    }
    const direction = Math.sign(event.deltaY);
    const now = this.now();
    const quiet = now - this.lastWheel >= QUIET;
    this.lastWheel = now;
    // 移動中と、ひと続きのホイール (トラックパッドの慣性を含む) の間は、次へ進みません。
    if (this.animation || (this.wheelLocked && !quiet)) {
      event.preventDefault();
      return;
    }
    this.wheelLocked = false;
    if (this.canScrollInside(direction)) {
      return;
    }
    event.preventDefault();
    this.wheelLocked = true;
    this.step(direction);
  };

  private readonly onTouchStart = (event: TouchEvent) => {
    const point = event.touches[0];
    this.touch = event.touches.length === 1
      ? { startX: point.clientX, startY: point.clientY, lastY: point.clientY, mode: null }
      : null;
  };

  private readonly onTouchMove = (event: TouchEvent) => {
    const touch = this.touch;
    if (!touch || !this.enabled()) {
      return;
    }
    // 2 本指のピンチなどには手を出しません。
    if (event.touches.length !== 1) {
      this.touch = null;
      return;
    }
    // 止められない動きは、ブラウザがすでにスクロールを始めているので任せます。
    if (!event.cancelable) {
      touch.mode = 'native';
      return;
    }
    if (this.animation) {
      event.preventDefault();
      return;
    }
    touch.lastY = event.touches[0].clientY;
    // 最初の動きで止めないと、ブラウザがスクロールを始め、指を離したあとも慣性で何画面も進みます。
    // そのため、縦の動きは最初から止め、指を離したときに 1 か所だけ移動します。
    touch.mode ??= Math.abs(event.touches[0].clientX - touch.startX) > Math.abs(touch.startY - touch.lastY) ? 'native' : 'page';
    if (touch.mode === 'page') {
      event.preventDefault();
    }
  };

  private readonly onTouchEnd = (event: TouchEvent) => {
    const touch = this.touch;
    this.touch = null;
    if (touch?.mode !== 'page') {
      return;
    }
    const distance = touch.startY - (event.changedTouches[0]?.clientY ?? touch.lastY);
    if (Math.abs(distance) >= SWIPE) {
      this.swipeTo(Math.sign(distance));
    }
  };

  private readonly onTouchCancel = () => {
    this.touch = null;
  };

  private readonly onKeydown = (event: KeyboardEvent) => {
    if (!this.enabled() || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    const target = event.target as Element;
    if (target.closest?.('input, textarea, select, [contenteditable=""], [contenteditable="true"]')) {
      return;
    }
    const isSpace = event.key === ' ';
    // ボタンやリンクの上の Space は、押す操作に任せます。
    if (isSpace && target.closest?.('a, button, summary')) {
      return;
    }
    const direction = isSpace ? (event.shiftKey ? -1 : 1) : KEY_DIRECTIONS[event.key];
    const edge = event.key === 'Home' ? 0 : event.key === 'End' ? this.maxScroll() : undefined;
    if (direction === undefined && edge === undefined) {
      return;
    }
    if (this.animation) {
      event.preventDefault();
      return;
    }
    if (edge !== undefined) {
      event.preventDefault();
      this.animateTo(edge);
      return;
    }
    if (this.canScrollInside(direction)) {
      return;
    }
    event.preventDefault();
    this.step(direction);
  };

  private readonly onResize = () => {
    clearTimeout(this.resizeTimer);
    this.resizeTimer = setTimeout(() => this.realign(), RESIZE_DELAY);
  };

  private maxScroll() {
    return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  }

  // 画面より高いセクションの中で、その向きにまだスクロールできるかを返します。
  private canScrollInside(direction: number) {
    const y = window.scrollY;
    const height = window.innerHeight;
    const section = this.sections().find(s => s.offsetTop <= y + 1 && y + 1 < s.offsetTop + s.offsetHeight);
    if (!section || section.offsetHeight <= height + 1) {
      return false;
    }
    return direction > 0
      ? section.offsetTop + section.offsetHeight > y + height + 1
      : section.offsetTop < y - 1;
  }

  private step(direction: number) {
    const y = window.scrollY;
    const sections = this.sections();
    let target: number | undefined;
    if (direction > 0) {
      // 最後のセクションの次は、ページの末尾 (フッター) です。
      const stops = [...sections.map(s => s.offsetTop), this.maxScroll()];
      target = stops.find(stop => stop > y + 2);
    } else {
      // 画面より高い前のセクションは、下端から見せます。
      const previous = sections.filter(s => s.offsetTop < y - 2).at(-1);
      target = previous && Math.max(previous.offsetTop, previous.offsetTop + previous.offsetHeight - window.innerHeight);
    }
    if (target !== undefined) {
      this.animateTo(Math.min(target, this.maxScroll()));
    }
  }

  // 指では、画面より高いセクションの中も含めて、1 画面以内の次の止まり位置へ移動します。
  private swipeTo(direction: number) {
    const y = window.scrollY;
    const height = window.innerHeight;
    const max = this.maxScroll();
    const stops = [max];
    for (const section of this.sections()) {
      const last = section.offsetTop + section.offsetHeight - height;
      for (let stop = section.offsetTop; stop < last; stop += height) {
        stops.push(stop);
      }
      stops.push(Math.max(section.offsetTop, last));
    }
    const ahead = stops.map(stop => Math.min(stop, max)).filter(stop => direction > 0 ? stop > y + 2 : stop < y - 2);
    if (ahead.length) {
      this.animateTo(direction > 0 ? Math.min(...ahead) : Math.max(...ahead));
    }
  }

  private animateTo(target: number) {
    const from = window.scrollY;
    if (Math.abs(target - from) < 1) {
      return;
    }
    cancelAnimationFrame(this.animation);
    let start: number | null = null;
    const tick = (time: number) => {
      start ??= time;
      const progress = Math.min(1, (time - start) / DURATION);
      window.scrollTo(0, Math.round(from + (target - from) * easeInOutCubic(progress)));
      this.animation = progress < 1 ? requestAnimationFrame(tick) : 0;
    };
    this.animation = requestAnimationFrame(tick);
  }
}
