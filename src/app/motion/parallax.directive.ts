import { AfterViewInit, Directive, ElementRef, NgZone, OnDestroy, inject } from '@angular/core';

import { damp, FINE_POINTER, matchesMedia, prefersReducedMotion } from './motion';

// data-depth="1" の層を、カーソルが画面の端にあるときにずらす距離 (px) です。
export const MAX_SHIFT = 28;
// カーソルを追いかける速さです。大きいほどゆっくり、なめらかに追います。
const TAU = 180;
// これより目標に近づいたら止めます。
const SETTLE = 0.01;
// タブの切り替えなどでフレームが空いたときに、一度に大きく動かないようにします。
const MAX_FRAME = 64;

interface Point {
  x: number;
  y: number;
}

/**
 * カーソルの位置に合わせて、中にある data-depth 付きの層をずらします。
 * ずらす量は CSS 変数 --parallax-x と --parallax-y で渡します。
 * 画面に見えている間だけ動かし、目標に追いついたら次のフレームを求めません。
 */
@Directive({
  selector: '[appParallax]',
  standalone: false
})
export class ParallaxDirective implements AfterViewInit, OnDestroy {

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly zone = inject(NgZone);

  private layers: { element: HTMLElement; depth: number }[] = [];
  private observer: IntersectionObserver;
  private visible = false;
  private frame = 0;
  private lastTime: number | null = null;
  private readonly target: Point = { x: 0, y: 0 };
  private readonly current: Point = { x: 0, y: 0 };

  private readonly onPointerMove = (event: PointerEvent) => {
    this.target.x = (event.clientX / window.innerWidth) * 2 - 1;
    this.target.y = (event.clientY / window.innerHeight) * 2 - 1;
    this.start();
  };

  // カーソルがウィンドウの外へ出たら、中央へ戻します。
  private readonly onPointerOut = (event: PointerEvent) => {
    if (event.relatedTarget === null) {
      this.target.x = this.target.y = 0;
      this.start();
    }
  };

  ngAfterViewInit() {
    if (prefersReducedMotion() || !matchesMedia(FINE_POINTER)) {
      return;
    }
    this.layers = Array.from(this.host.querySelectorAll<HTMLElement>('[data-depth]'), element => ({
      element,
      depth: Number(element.dataset['depth']),
    }));
    this.zone.runOutsideAngular(() => {
      this.observer = new IntersectionObserver(entries => {
        this.visible = entries.at(-1).isIntersecting;
        if (this.visible) {
          this.start();
        } else {
          this.stop();
        }
      });
      this.observer.observe(this.host);
      window.addEventListener('pointermove', this.onPointerMove, { passive: true });
      window.addEventListener('pointerout', this.onPointerOut, { passive: true });
    });
  }

  ngOnDestroy() {
    this.stop();
    this.observer?.disconnect();
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerout', this.onPointerOut);
  }

  private start() {
    if (this.visible && !this.frame) {
      this.frame = requestAnimationFrame(this.tick);
    }
  }

  private stop() {
    if (this.frame) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
    this.lastTime = null;
  }

  private readonly tick = (time: number) => {
    const dt = this.lastTime === null ? 0 : Math.min(time - this.lastTime, MAX_FRAME);
    this.lastTime = time;
    this.current.x = damp(this.current.x, this.target.x, dt, TAU);
    this.current.y = damp(this.current.y, this.target.y, dt, TAU);

    const settled = Math.abs(this.current.x - this.target.x) * MAX_SHIFT < SETTLE
      && Math.abs(this.current.y - this.target.y) * MAX_SHIFT < SETTLE;
    if (settled) {
      this.current.x = this.target.x;
      this.current.y = this.target.y;
    }
    this.render();

    this.frame = 0;
    if (settled) {
      this.lastTime = null;
    } else {
      this.start();
    }
  };

  private render() {
    for (const { element, depth } of this.layers) {
      // カーソルと反対の向きへずらすと、手前の層ほど大きく動いて奥行きが出ます。
      element.style.setProperty('--parallax-x', `${round(-this.current.x * depth * MAX_SHIFT)}px`);
      element.style.setProperty('--parallax-y', `${round(-this.current.y * depth * MAX_SHIFT)}px`);
    }
  }
}

const round = (value: number) => Math.round(value * 100) / 100 || 0;
